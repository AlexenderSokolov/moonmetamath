///|
fn repair_labels(value : Json, limit : Int32) -> Result[Array[String], MMError] {
  let items = match value {
    Array(items) if items.length() <= limit => items
    _ =>
      return Err(wire_error("InputError", "Expected a bounded array of labels"))
  }
  let labels : Array[String] = []
  for item in items {
    match item {
      String(label) => labels.push(label)
      _ => return Err(wire_error("InputError", "Expected a string label"))
    }
  }
  Ok(labels)
}

///|
fn repair_candidates(
  value : Json,
  paired : Bool,
) -> Result[Array[MMRepairCandidate], MMError] {
  let items = match value {
    Array(items) if items.length() >= 1 && items.length() <= 2 => items
    _ =>
      return Err(
        wire_error("InputError", "Expected one or two repair candidates"),
      )
  }
  let candidates : Array[MMRepairCandidate] = []
  let mut remaining = repair_batch_limit
  for item in items {
    match item {
      Object(fields) =>
        for key, _ in fields {
          if key != "base" && key != "labels" && !(paired && key == "path_id") {
            return Err(
              wire_error("InputError", "Unknown candidate field: " + key),
            )
          }
        }
      _ =>
        return Err(
          wire_error("InputError", "Expected a repair candidate object"),
        )
    }
    let base = match field_string(item, "base") {
      Ok(base) => base
      Err(err) => return Err(err)
    }
    let path_id = if paired {
      match field_string(item, "path_id") {
        Ok(id) => Some(id)
        Err(err) => return Err(err)
      }
    } else {
      None
    }
    let labels = match
      repair_labels(
        json_field(item, "labels").unwrap_or(Json::null()),
        remaining,
      ) {
      Ok(labels) if !labels.is_empty() => labels
      Ok(_) =>
        return Err(
          wire_error(
            "InputError", "Repair candidates must contain at least one label",
          ),
        )
      Err(err) => return Err(err)
    }
    remaining = remaining - labels.length()
    candidates.push({ base, labels, path_id, })
  }
  Ok(candidates)
}

///|
fn repair_optional_string(value : String?) -> Json {
  match value {
    Some(text) => jstring(text)
    None => Json::null()
  }
}

///|
fn repair_optional_int(value : Int32?) -> Json {
  match value {
    Some(number) => jnumber(number)
    None => Json::null()
  }
}

///|
fn repair_stack_json(summary : RepairStackSummary) -> Json {
  jobject([
    ("depth", jnumber(summary.depth)),
    ("start_index", jnumber(summary.depth - summary.entries.length())),
    (
      "truncated",
      jbool(
        summary.depth > summary.entries.length() ||
        summary.entries.any(entry => entry.truncated),
      ),
    ),
    (
      "entries",
      Json::array(
        summary.entries.map(entry => {
          jobject([
            ("tokens", jstrings(entry.tokens)),
            ("token_count", jnumber(entry.token_count)),
            ("truncated", jbool(entry.truncated)),
          ])
        }),
      ),
    ),
  ])
}

///|
fn repair_tokens_json(values : Array[String]) -> Json {
  let tokens : Array[String] = []
  let mut truncated = values.length() > WIRE_MAX_EXPRESSION_TOKENS
  for i in 0..<values.length().min(WIRE_MAX_EXPRESSION_TOKENS) {
    let token = values[i]
    if token.length() > WIRE_MAX_TOKEN_BYTES {
      // The Metamath input alphabet is ASCII, so this is also a byte limit.
      tokens.push(token[:WIRE_MAX_TOKEN_BYTES].to_owned())
      truncated = true
    } else {
      tokens.push(token)
    }
  }
  jobject([
    ("tokens", jstrings(tokens)),
    ("token_count", jnumber(values.length())),
    ("truncated", jbool(truncated)),
  ])
}

///|
fn repair_mismatch_json(
  hypothesis : String,
  stack_index : Int32,
  expected : Array[String],
  actual : Array[String],
) -> Json {
  let hypothesis_label = if hypothesis.length() > WIRE_MAX_TOKEN_BYTES {
    hypothesis[:WIRE_MAX_TOKEN_BYTES].to_owned()
  } else {
    hypothesis
  }
  jobject([
    ("hypothesis", jstring(hypothesis_label)),
    ("hypothesis_truncated", jbool(hypothesis.length() > WIRE_MAX_TOKEN_BYTES)),
    ("stack_index", jnumber(stack_index)),
    ("expected", repair_tokens_json(expected)),
    ("actual", repair_tokens_json(actual)),
  ])
}

///|
fn repair_witness_json(witness : MMRepairWitness?) -> Json {
  match witness {
    None => Json::null()
    Some(StackUnderflowWitness(required, actual)) =>
      jobject([
        ("required_stack_depth", jnumber(required)),
        ("actual_stack_depth", jnumber(actual)),
      ])
    Some(MismatchWitness(hypothesis, stack_index, expected, actual)) =>
      repair_mismatch_json(hypothesis, stack_index, expected, actual)
    Some(DisjointWitness(left, right, x, y, reason)) =>
      jobject([
        ("expected", repair_tokens_json([left, right])),
        ("actual", repair_tokens_json([x, y])),
        ("reason", jstring(reason)),
      ])
  }
}

///|
fn repair_failure_json(failure : MMRepairFailure?) -> Json {
  match failure {
    None => Json::null()
    Some(ReplayDiagnostic(err)) => diagnostic_json(err)
    Some(StepFailure(code, label, index, successful_step_count, witness)) => {
      let rule = if label.length() > 256 {
        label[:256].to_owned()
      } else {
        label
      }
      jobject([
        ("code", jstring(code)),
        ("rule", jstring(rule)),
        ("rule_truncated", jbool(label.length() > 256)),
        ("action_index", jnumber(index)),
        ("successful_step_count", jnumber(successful_step_count)),
        ("witness", repair_witness_json(witness)),
      ])
    }
  }
}

///|
fn repair_attempt_fields(attempt : MMRepairAttempt) -> Array[(String, Json)] {
  [
    ("base", jstring(attempt.base)),
    ("status", jstring(attempt.status)),
    ("attempted", jnumber(attempt.attempted)),
    ("applied", jnumber(attempt.applied)),
    ("replay_calls", jnumber(attempt.replay_calls)),
    ("failure", repair_failure_json(attempt.failure)),
    ("finish_reason", repair_optional_string(attempt.finish_reason)),
    ("skip_reason", repair_optional_string(attempt.skip_reason)),
  ]
}

///|
fn repair_view_json(id : String, repair : MMRepair) -> Json {
  let state = repair_state(repair)
  let summary = match repair.mode {
    Linear => None
    Search(_) | Paired(_) => Some(summarize_repair_stack(repair.session))
  }
  let view = match summary {
    Some(summary) =>
      session_view_json(
        inspect_session_with_stack(
          repair.session,
          summary.entries.map(entry => entry.tokens),
        ),
      )
    None => view_json(repair.session)
  }
  let fields = [
    ("repair_id", jstring(id)),
    ("view", view),
    ("state", jstring(state)),
    (
      "next_round",
      if state == "open" {
        jnumber(repair.rounds + 1)
      } else {
        Json::null()
      },
    ),
    ("checkpoint", repair_optional_int(repair.checkpoint)),
    ("failure", repair_failure_json(repair.failure)),
    ("work_used", jnumber(repair.work)),
    ("work_limit", jnumber(repair_work_limit)),
    ("stop_reason", repair_optional_string(repair.stop_reason)),
  ]
  match (repair.mode, summary) {
    (Search(search), Some(summary)) => {
      fields.push(("mode", jstring("search")))
      fields.push(("round_limit", jnumber(repair_search_round_limit)))
      fields.push(("current_stack", repair_stack_json(summary)))
      fields.push(
        (
          "checkpoint_stack",
          search.checkpoint_stack.map(repair_stack_json).unwrap_or(Json::null()),
        ),
      )
      fields.push(
        (
          "finish_reason",
          repair_optional_string(repair_finish_reason(repair.session)),
        ),
      )
      fields.push(
        ("selected_candidate", repair_optional_int(search.selected_candidate)),
      )
      fields.push(
        (
          "attempts",
          Json::array(
            search.attempts.map(attempt => {
              jobject(repair_attempt_fields(attempt))
            }),
          ),
        ),
      )
    }
    (Paired(paired), Some(summary)) =>
      repair_paired_fields(fields, paired, summary, state == "open")
    _ => ()
  }
  jobject(fields)
}

///|
fn repair_paired_path_json(
  path : MMPairedPath,
  open : Bool,
  bases : Array[ArrayView[String]],
) -> Json {
  let checkpoint = if open { path.checkpoint } else { None }
  let checkpoint_stack = if open { path.checkpoint_stack } else { None }
  let fields = [
    ("path_id", jstring(path.id)),
    ("current_base_id", jstring(paired_base_id(bases, path, "current"))),
    (
      "checkpoint_base_id",
      repair_optional_string(
        checkpoint.map(_ => paired_base_id(bases, path, "checkpoint")),
      ),
    ),
    ("current_stack", repair_stack_json(summarize_repair_stack(path.session))),
    ("checkpoint", repair_optional_int(checkpoint)),
    (
      "checkpoint_stack",
      checkpoint_stack.map(repair_stack_json).unwrap_or(Json::null()),
    ),
    (
      "finish_reason",
      repair_optional_string(repair_finish_reason(path.session)),
    ),
    ("failure", repair_failure_json(path.failure)),
    ("failure_base", repair_optional_string(path.failure_base)),
    ("successful_step_count", jnumber(path.session.labels.length())),
  ]
  if path.retained_from_path_id is Some(id) {
    fields.push(("retained_from_path_id", jstring(id)))
  }
  jobject(fields)
}

///|
fn repair_paired_fields(
  fields : Array[(String, Json)],
  paired : MMPairedRepair,
  summary : RepairStackSummary,
  open : Bool,
) -> Unit {
  let first = paired.paths[0]
  let bases = paired_bases(paired.paths)
  let checkpoint_stack = if open { first.checkpoint_stack } else { None }
  fields.push(("mode", jstring("paired_search")))
  fields.push(("selection", jstring(paired.selection)))
  fields.push(("path_limit", jnumber(paired.path_limit)))
  fields.push(("round_limit", jnumber(repair_search_round_limit)))
  fields.push(("current_stack", repair_stack_json(summary)))
  fields.push(
    (
      "checkpoint_stack",
      checkpoint_stack.map(repair_stack_json).unwrap_or(Json::null()),
    ),
  )
  fields.push(
    (
      "finish_reason",
      repair_optional_string(repair_finish_reason(first.session)),
    ),
  )
  fields.push(
    ("selected_candidate", repair_optional_int(paired.selected_candidate)),
  )
  fields.push(
    (
      "paths",
      Json::array(
        paired.paths.map(path => repair_paired_path_json(path, open, bases)),
      ),
    ),
  )
  fields.push(
    (
      "attempts",
      Json::array(
        paired.attempts.map(result => {
          let fields = repair_attempt_fields(result.attempt)
          fields.push(("path_id", jstring(result.parent_id)))
          fields.push(("base_id", jstring(result.base_id)))
          fields.push(
            ("result_path_id", repair_optional_string(result.result_path_id)),
          )
          fields.push(
            ("evidence_rule", repair_optional_string(result.evidence_rule)),
          )
          fields.push(("evidence", jstring(result.evidence)))
          fields.push(("rank", jnumber(result.rank)))
          jobject(fields)
        }),
      ),
    ),
  )
}

///|
fn dispatch_repair(
  engine : Engine,
  req : Json,
  op : String,
  limits : Limits,
) -> Result[(Json, Json, Array[MMError]), MMError] {
  if op == "repair_start" {
    if engine.sessions.length() + engine.repairs.length() >=
      WIRE_MAX_SESSION_HANDLES {
      return Err(
        wire_error(
          "ResourceLimit", "Session handle limit reached; reset context",
        ),
      )
    }
    let owner = match field_string(req, "database_id") {
      Ok(id) => id
      Err(e) => return Err(e)
    }
    let db = match engine.databases.get(owner) {
      Some(db) => db
      None =>
        return Err(
          wire_error("UnknownDatabase", "Unknown or expired database handle"),
        )
    }
    let target = match field_string(req, "target_label") {
      Ok(label) => label
      Err(e) => return Err(e)
    }
    let prefix = match json_field(req, "initial_labels") {
      None => []
      Some(value) =>
        match repair_labels(value, repair_work_limit) {
          Ok(labels) => labels
          Err(e) => return Err(e)
        }
    }
    let mode_config = match json_field(req, "mode") {
      None => LinearMode
      Some(String("search")) => SearchMode
      Some(String("paired_search")) => {
        let selection = match field_string(req, "selection") {
          Ok(value) if value == "progress" || value == "evidence" => value
          _ =>
            return Err(
              wire_error(
                "InputError", "Expected progress or evidence selection",
              ),
            )
        }
        let path_limit = match field_int(req, "path_limit") {
          Ok(value) if value == 1 || value == 2 => value
          _ =>
            return Err(
              wire_error("InputError", "Expected a path limit of 1 or 2"),
            )
        }
        PairedMode(selection, path_limit)
      }
      _ =>
        return Err(
          wire_error(
            "InputError", "Expected search or paired_search repair mode",
          ),
        )
    }
    if !(mode_config is PairedMode(_, _)) &&
      (
        json_field(req, "selection") is Some(_) ||
        json_field(req, "path_limit") is Some(_)
      ) {
      return Err(
        wire_error(
          "InputError", "Selection and path limit require paired_search",
        ),
      )
    }
    let repair = match start_repair(db, target, limits, prefix, mode_config) {
      Ok(v) => v
      Err(e) => return Err(e)
    }
    let id = next_wire_id("repair-")
    engine.repairs[id] = (owner, repair)
    return Ok((repair_view_json(id, repair), Json::null(), []))
  }
  let id = match field_string(req, "repair_id") {
    Ok(id) => id
    Err(e) => return Err(e)
  }
  let repair = match engine.repairs.get(id) {
    Some((_, v)) => v
    None =>
      return Err(
        wire_error("UnknownRepair", "Unknown or expired repair handle"),
      )
  }
  if op == "goal_plan" {
    if repair_state(repair) != "open" {
      return Err(
        wire_error(
          "InvalidRepairRound", "Goal planning requires an open repair",
        ),
      )
    }
    return Ok((goal_plan_json(repair), Json::null(), []))
  }
  if op == "repair_close" {
    engine.repairs.remove(id)
    return Ok((Json::null(), Json::null(), []))
  }
  if op == "repair_export" {
    let label = match field_string(req, "new_label") {
      Ok(label) => label
      Err(e) => return Err(e)
    }
    let exported = match export_normal_proof(repair.session, label) {
      Ok(v) => v
      Err(e) => return Err(e)
    }
    return Ok(
      (
        jobject([
          ("text", jstring(exported.text)),
          ("new_label", jstring(exported.new_label)),
          ("source_ids", jstrings(exported.source_ids)),
        ]),
        Json::null(),
        [],
      ),
    )
  }
  if op == "repair_submit" {
    let round = match field_int(req, "expected_round") {
      Ok(v) => v
      Err(e) => return Err(e)
    }
    let base = match field_string(req, "base") {
      Ok(v) => v
      Err(e) => return Err(e)
    }
    let labels = match
      repair_labels(
        json_field(req, "labels").unwrap_or(Json::null()),
        repair_batch_limit,
      ) {
      Ok(v) => v
      Err(e) => return Err(e)
    }
    match submit_repair(repair, round, base, labels) {
      Ok(_) => ()
      Err(e) => return Err(e)
    }
  }
  if op == "repair_try" {
    let round = match field_int(req, "expected_round") {
      Ok(round) => round
      Err(err) => return Err(err)
    }
    let candidates = match
      repair_candidates(
        json_field(req, "candidates").unwrap_or(Json::null()),
        repair.mode is Paired(_),
      ) {
      Ok(candidates) => candidates
      Err(err) => return Err(err)
    }
    let result = match repair.mode {
      Paired(paired) => try_paired_repair(repair, paired, round, candidates)
      _ => try_repair(repair, round, candidates)
    }
    match result {
      Ok(_) => ()
      Err(err) => return Err(err)
    }
  }
  Ok((repair_view_json(id, repair), Json::null(), []))
}
