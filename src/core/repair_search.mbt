///|
let repair_search_round_limit = 4

///|
priv struct RepairStackEntry {
  tokens : Array[String]
  token_count : Int32
  truncated : Bool
}

///|
priv struct RepairStackSummary {
  depth : Int32
  entries : Array[RepairStackEntry]
}

///|
fn summarize_repair_stack(session : MMSession) -> RepairStackSummary {
  let depth = session.stack.length()
  let shown = depth.min(WIRE_MAX_STACK_PREVIEW_ITEMS)
  let entries : Array[RepairStackEntry] = []
  // Reserve space for summary fields and each entry's keys, delimiters, and count.
  // Tokens are printable ASCII, so the JSON string length is its byte size.
  let mut bytes = WIRE_MAX_STACK_SUMMARY_BYTES - 128 - shown * 64
  for offset in 0..<shown {
    let expression = session.stack[depth - offset - 1]
    let tokens : Array[String] = []
    let mut truncated = expression.length() > WIRE_MAX_EXPRESSION_TOKENS
    for index in 0..<expression.length().min(WIRE_MAX_EXPRESSION_TOKENS) {
      let (clipped, token_truncated) = clip_wire_token(expression[index])
      if token_truncated {
        truncated = true
      }
      let cost = Json::string(clipped).stringify().length() + 1
      if cost > bytes {
        truncated = true
        break
      }
      tokens.push(clipped)
      bytes = bytes - cost
    }
    entries.push({ tokens, token_count: expression.length(), truncated, })
  }
  { depth, entries: entries.rev(), }
}

///|
priv struct MMRepairCandidate {
  base : String
  labels : Array[String]
  path_id : String?
}

///|
priv struct MMRepairAttempt {
  base : String
  mut status : String
  mut attempted : Int32
  mut applied : Int32
  mut replay_calls : Int32
  mut failure : MMRepairFailure?
  mut finish_reason : String?
  mut skip_reason : String?
}

///|
fn new_repair_attempt(base : String) -> MMRepairAttempt {
  {
    base,
    status: "skipped",
    attempted: 0,
    applied: 0,
    replay_calls: 0,
    failure: None,
    finish_reason: None,
    skip_reason: None,
  }
}

///|
priv struct MMRepairSearch {
  mut checkpoint_stack : RepairStackSummary?
  mut attempts : Array[MMRepairAttempt]
  mut selected_candidate : Int32?
  // Transient native plan from the empty stack. Only accepted labels authorize reuse.
  mut empty_goal_proof : Array[String]?
}

///|
fn repair_finish_reason(session : MMSession) -> String? {
  match check_final_stack(session) {
    Ok(_) => None
    Err(err) => Some(err.code)
  }
}

///|
priv struct RepairChoice {
  session : MMSession
  checkpoint : Int32
  checkpoint_stack : RepairStackSummary
  rank : Int32
}

///|
fn run_repair_candidate(
  repair : MMRepair,
  original : MMSession,
  candidate : MMRepairCandidate,
  attempt : MMRepairAttempt,
  prefix : Int32?,
  reserve~ : Int32 = 0,
  keep_partial~ : Bool = false,
  observed? : (MMSession, String, MMStepEvent?, MMRepairFailure?) -> Unit,
) -> RepairChoice? {
  let ceiling = repair_work_limit - reserve
  let needed = prefix.unwrap_or(0) + 1
  if !@proof_budget.can_append_tokens(repair.work, needed, ceiling) {
    attempt.skip_reason = Some("work_limit")
    return None
  }
  let trial = match prefix {
    Some(step) =>
      match
        replay_prefix(original, step, before_step=fn() {
          repair.work = @proof_budget.charge_work(repair.work, 1, ceiling)
          attempt.replay_calls = attempt.replay_calls + 1
        }) {
        Ok(session) => session
        Err(err) => {
          attempt.status = "replay_failed"
          attempt.failure = Some(ReplayDiagnostic(err))
          return None
        }
      }
    None => copy_session(original)
  }
  let baseline = summarize_repair_stack(trial)
  let step = trial.labels.length()
  attempt.status = "incomplete"
  for index in 0..<candidate.labels.length() {
    if repair.work == ceiling {
      attempt.status = "work_limit"
      break
    }
    attempt.attempted = attempt.attempted + 1
    repair.work = @proof_budget.charge_work(repair.work, 1, ceiling)
    let label = candidate.labels[index]
    match apply_repair_label(trial, label, index) {
      Ok(event) => {
        if observed is Some(record) {
          record(trial, label, Some(event), None)
        }
        attempt.applied = attempt.applied + 1
        if finish_repair_candidate(trial) {
          attempt.status = "candidate"
          break
        }
      }
      Err((err, failure)) => {
        if observed is Some(record) {
          record(trial, label, None, Some(failure))
        }
        attempt.failure = Some(failure)
        attempt.status = if is_resource_limit(err.code) {
          "resource_limit"
        } else {
          "failed"
        }
        break
      }
    }
  }
  attempt.finish_reason = repair_finish_reason(trial)
  let rank = match attempt.status {
    "candidate" => 3
    "incomplete" => 2
    "failed" => 1
    "work_limit" | "resource_limit" if keep_partial => 1
    _ => 0
  }
  if rank == 0 || attempt.applied == 0 || trial.labels == original.labels {
    return None
  }
  Some({ session: trial, checkpoint: step, checkpoint_stack: baseline, rank, })
}

///|
fn try_repair(
  repair : MMRepair,
  expected_round : Int32,
  candidates : Array[MMRepairCandidate],
) -> Result[Unit, MMError] {
  let search = match repair.mode {
    Search(search) => search
    _ => return Err(wire_error("InputError", "repair_try requires search mode"))
  }
  if expected_round != repair.rounds + 1 || repair_state(repair) != "open" {
    return Err(
      wire_error("InvalidRepairRound", "Repair round is stale or closed"),
    )
  }
  let checkpoint = repair.checkpoint
  for candidate in candidates {
    match candidate.base {
      "current" => ()
      "checkpoint" =>
        if checkpoint is None {
          return Err(wire_error("InvalidCheckpoint", "No repair checkpoint"))
        }
      _ =>
        return Err(wire_error("InputError", "Expected current or checkpoint"))
    }
    match validate_repair_labels(repair.session, candidate.labels) {
      Ok(_) => ()
      Err(err) => return Err(err)
    }
  }
  repair.rounds = repair.rounds + 1
  repair.checkpoint = None
  repair.failure = None
  search.checkpoint_stack = None
  search.selected_candidate = None
  search.attempts = candidates.map(candidate => {
    new_repair_attempt(candidate.base)
  })
  let mut selected : (Int32, RepairChoice)? = None
  let mut best_rank = 0
  for index in 0..<candidates.length() {
    let attempt = search.attempts[index]
    if best_rank == 3 || repair.stop_reason is Some(_) {
      attempt.skip_reason = Some("round_stopped")
      continue
    }
    let candidate = candidates[index]
    let prefix = if candidate.base == "checkpoint" { checkpoint } else { None }
    let choice = run_repair_candidate(
      repair,
      repair.session,
      candidate,
      attempt,
      prefix,
    )
    if search.empty_goal_proof is Some(proof) &&
      attempt.attempted > 0 &&
      attempt.failure is Some(_) {
      let history = repair.session.labels
      let start = prefix.unwrap_or(history.length())
      let end = start + attempt.attempted
      if end <= proof.length() &&
        proof[:start] == history[:start] &&
        proof[start:end] == candidate.labels[:attempt.attempted] {
        search.empty_goal_proof = None
      }
    }
    if repair.failure is None {
      repair.failure = attempt.failure
    }
    if attempt.status == "replay_failed" {
      repair.stop_reason = Some("replay_failed")
      selected = None
    }
    if choice is Some(choice) && choice.rank > best_rank {
      best_rank = choice.rank
      selected = Some((index, choice))
    }
  }
  if selected is Some((index, choice)) {
    repair.session = choice.session
    repair.failure = search.attempts[index].failure
    search.selected_candidate = Some(index)
  }
  if repair.session.state != "complete" && repair.stop_reason is None {
    if repair.work == repair_work_limit {
      repair.stop_reason = Some("work_limit")
    } else if repair.rounds == repair_search_round_limit {
      repair.stop_reason = Some("round_limit")
    }
  }
  if repair_state(repair) == "open" && selected is Some((_, choice)) {
    repair.checkpoint = Some(choice.checkpoint)
    search.checkpoint_stack = Some(choice.checkpoint_stack)
  }
  Ok(())
}
