///|
priv struct MMPairedPath {
  id : String
  retained_from_path_id : String?
  session : MMSession
  checkpoint : Int32?
  checkpoint_stack : RepairStackSummary?
  failure : MMRepairFailure?
  failure_base : String?
  obligation : RepairObligation?
}

///|
priv struct MMPairedAttempt {
  parent_id : String
  base_id : String
  attempt : MMRepairAttempt
  evidence_rule : String?
  mut result_path_id : String?
  mut evidence : String
  mut rank : Int32
}

///|
priv struct MMPairedRepair {
  selection : String
  path_limit : Int32
  mut paths : Array[MMPairedPath]
  mut attempts : Array[MMPairedAttempt]
  mut selected_candidate : Int32?
}

///|
fn new_paired_repair(
  session : MMSession,
  selection : String,
  path_limit : Int32,
) -> MMPairedRepair {
  {
    selection,
    path_limit,
    paths: [
      {
        id: "p0",
        retained_from_path_id: None,
        session,
        checkpoint: None,
        checkpoint_stack: None,
        failure: None,
        failure_base: None,
        obligation: None,
      },
    ],
    attempts: [],
    selected_candidate: None,
  }
}

///|
fn paired_checkpoint(parent : MMPairedPath, base : String) -> Int32? {
  if base == "checkpoint" {
    parent.checkpoint
  } else {
    None
  }
}

///|
fn paired_base_labels(path : MMPairedPath, base : String) -> ArrayView[String] {
  let labels = path.session.labels
  let length = paired_checkpoint(path, base).unwrap_or(labels.length())
  labels[:length]
}

///|
fn paired_bases(paths : Array[MMPairedPath]) -> Array[ArrayView[String]] {
  let bases : Array[ArrayView[String]] = []
  for path in paths {
    let current = paired_base_labels(path, "current")
    if !bases.contains(current) {
      bases.push(current)
    }
    if path.checkpoint is Some(_) {
      let checkpoint = paired_base_labels(path, "checkpoint")
      if !bases.contains(checkpoint) {
        bases.push(checkpoint)
      }
    }
  }
  bases
}

///|
fn paired_base_id(
  bases : Array[ArrayView[String]],
  path : MMPairedPath,
  base : String,
) -> String {
  let index = bases.search(paired_base_labels(path, base)).unwrap()
  "b\{index}"
}

///|
fn paired_parents(
  paired : MMPairedRepair,
  candidates : Array[MMRepairCandidate],
) -> Result[Array[MMPairedPath], MMError] {
  let parents : Array[MMPairedPath] = []
  for candidate in candidates {
    let parent = match
      paired.paths.search_by(path => Some(path.id) == candidate.path_id) {
      Some(index) => paired.paths[index]
      None =>
        return Err(
          wire_error("UnknownRepairPath", "Unknown or expired repair path"),
        )
    }
    match candidate.base {
      "current" => ()
      "checkpoint" =>
        if paired_checkpoint(parent, candidate.base) is None {
          return Err(
            wire_error("InvalidCheckpoint", "No checkpoint on repair path"),
          )
        }
      _ =>
        return Err(wire_error("InputError", "Expected current or checkpoint"))
    }
    match validate_repair_labels(parent.session, candidate.labels) {
      Ok(_) => ()
      Err(err) => return Err(err)
    }
    parents.push(parent)
  }
  if candidates.length() == 2 {
    let first = candidates[0]
    let second = candidates[1]
    if paired_base_labels(parents[0], first.base) ==
      paired_base_labels(parents[1], second.base) {
      let shared = first.labels.length().min(second.labels.length())
      if first.labels[:shared] == second.labels[:shared] {
        return Err(wire_error("InputError", "Paired candidates must diverge"))
      }
    }
  }
  Ok(parents)
}

///|
fn paired_reserve(
  repair : MMRepair,
  candidates : Array[MMRepairCandidate],
  parents : Array[MMPairedPath],
) -> Int32 {
  if candidates.length() != 2 {
    return 0
  }
  let first = paired_checkpoint(parents[0], candidates[0].base).unwrap_or(0) + 1
  let second = paired_checkpoint(parents[1], candidates[1].base).unwrap_or(0) +
    1
  if first + second <= repair_work_limit - repair.work {
    second
  } else {
    0
  }
}

///|
fn paired_evidence_rank(evidence : String) -> Int32 {
  match evidence {
    "resolved" => 2
    "repeated" => 0
    _ => 1
  }
}

///|
fn paired_choice_rank(
  selection : String,
  progress : Int32,
  evidence : String,
) -> Int32 {
  if progress == 3 {
    10
  } else if selection == "evidence" {
    paired_evidence_rank(evidence) * 3 + progress
  } else {
    progress
  }
}

///|
fn paired_child(
  id : String,
  choice : RepairChoice,
  result : MMPairedAttempt,
  parent : MMPairedPath,
) -> MMPairedPath {
  let attempt = result.attempt
  let obligation = match repair_obligation(attempt.failure) {
    Some(value) => Some(value)
    None => if result.evidence == "resolved" { None } else { parent.obligation }
  }
  {
    id,
    retained_from_path_id: None,
    session: choice.session,
    checkpoint: Some(choice.checkpoint),
    checkpoint_stack: Some(choice.checkpoint_stack),
    failure: attempt.failure,
    failure_base: if attempt.failure is None {
      None
    } else {
      Some(attempt.base)
    },
    obligation,
  }
}

///|
fn retain_paired_paths(
  paired : MMPairedRepair,
  choices : Array[(Int32, MMPairedPath)],
  round : Int32,
) -> Array[MMPairedPath] {
  let retained : Array[MMPairedPath] = []
  for (_, path) in choices {
    if retained.length() == paired.path_limit ||
      path.session.state == "complete" {
      if retained.is_empty() {
        retained.push(path)
      }
      return retained
    }
    if !retained.any(existing => existing.session.labels == path.session.labels) {
      retained.push(path)
    }
  }
  for index in 0..<paired.paths.length() {
    let parent = paired.paths[index]
    if retained.length() == paired.path_limit {
      break
    }
    if choices.any(choice => paired.attempts[choice.0].parent_id == parent.id) ||
      retained.any(path => path.session.labels == parent.session.labels) {
      continue
    }
    let mut last_failure : MMRepairAttempt? = None
    let mut obligation = parent.obligation
    for result in paired.attempts {
      if result.parent_id == parent.id && result.attempt.status == "failed" {
        last_failure = Some(result.attempt)
        if repair_obligation(result.attempt.failure) is Some(value) {
          obligation = Some(value)
        }
      }
    }
    retained.push({
      id: "p\{round}-hold-\{index}",
      retained_from_path_id: Some(parent.id),
      session: parent.session,
      checkpoint: parent.checkpoint,
      checkpoint_stack: parent.checkpoint_stack,
      failure: match last_failure {
        Some(attempt) => attempt.failure
        None => parent.failure
      },
      failure_base: last_failure.map_or(parent.failure_base, attempt => {
        Some(attempt.base)
      }),
      obligation,
    })
  }
  retained
}

///|
fn try_paired_repair(
  repair : MMRepair,
  paired : MMPairedRepair,
  expected_round : Int32,
  candidates : Array[MMRepairCandidate],
) -> Result[Unit, MMError] {
  if expected_round != repair.rounds + 1 || repair_state(repair) != "open" {
    return Err(
      wire_error("InvalidRepairRound", "Repair round is stale or closed"),
    )
  }
  let parents = match paired_parents(paired, candidates) {
    Ok(value) => value
    Err(err) => return Err(err)
  }
  let reserve = paired_reserve(repair, candidates, parents)
  let bases = paired_bases(paired.paths)
  paired.selected_candidate = None
  paired.attempts = []
  repair.rounds = expected_round
  let choices : Array[(Int32, MMPairedPath)] = []
  for index in 0..<candidates.length() {
    let candidate = candidates[index]
    let parent = parents[index]
    let result = {
      parent_id: parent.id,
      base_id: paired_base_id(bases, parent, candidate.base),
      attempt: new_repair_attempt(candidate.base),
      evidence_rule: parent.obligation.map(value => value.rule),
      result_path_id: None,
      evidence: if parent.obligation is Some(_) {
        "not_attempted"
      } else {
        "unavailable"
      },
      rank: 0,
    }
    paired.attempts.push(result)
    if repair.stop_reason is Some(_) {
      result.attempt.skip_reason = Some("round_stopped")
      continue
    }
    let choice = run_repair_candidate(
      repair,
      parent.session,
      candidate,
      result.attempt,
      paired_checkpoint(parent, candidate.base),
      reserve=if index == 0 { reserve } else { 0 },
      keep_partial=true,
      observed=fn(session, label, event, failure) {
        if (
            result.evidence == "not_attempted" ||
            result.evidence == "different_instance"
          ) &&
          parent.obligation is Some(previous) &&
          label == previous.rule {
          let next_evidence = review_repair_obligation(
            previous, session, event, failure,
          )
          if result.evidence == "not_attempted" ||
            next_evidence == "resolved" ||
            next_evidence == "repeated" {
            result.evidence = next_evidence
          }
        }
      },
    )
    if result.attempt.status == "replay_failed" {
      repair.stop_reason = Some("replay_failed")
    }
    if choice is Some(value) {
      let id = "p\{expected_round}-\{index}"
      result.rank = paired_choice_rank(
        paired.selection,
        value.rank,
        result.evidence,
      )
      result.result_path_id = Some(id)
      choices.push((index, paired_child(id, value, result, parent)))
    }
  }
  choices.sort_by((left, right) => {
    let rank = paired.attempts[right.0].rank - paired.attempts[left.0].rank
    if rank == 0 {
      left.0 - right.0
    } else {
      rank
    }
  })
  if !choices.is_empty() {
    paired.selected_candidate = Some(choices[0].0)
  }
  paired.paths = retain_paired_paths(paired, choices, expected_round)
  let first = paired.paths[0]
  repair.session = first.session
  repair.failure = first.failure
  if repair.session.state != "complete" && repair.stop_reason is None {
    if repair.work == repair_work_limit {
      repair.stop_reason = Some("work_limit")
    } else if repair.rounds == repair_search_round_limit {
      repair.stop_reason = Some("round_limit")
    }
  }
  repair.checkpoint = if repair_state(repair) == "open" {
    first.checkpoint
  } else {
    None
  }
  Ok(())
}
