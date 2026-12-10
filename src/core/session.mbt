///|
pub struct MMSession {
  priv db : MMDatabase
  priv target_index : Int32
  priv limits : Limits
  priv mode : String
  priv mut state : String
  priv mut stack : Array[Array[String]]
  priv mut saved : Array[Array[String]]
  priv mut events : Array[MMStepEvent]
  priv mut labels : Array[String]
  priv mut operations : Int32
  priv mut retained_tokens : Int32
  priv mut active_variables_map : Map[String, Bool]?
  priv mut active_hypotheses_map : Map[String, Bool]?
  priv mut active_disjoint_map : Map[(String, String), Bool]?
}

///|
pub(all) struct MMSessionView {
  target_label : String
  goal : Array[String]
  active_hypotheses : Array[(String, Array[String])]
  state : String
  mode : String
  successful_step_count : Int32
  stack : Array[Array[String]]
}

///|
fn new_session(
  db : MMDatabase,
  index : Int32,
  limits : Limits,
  mode : String,
) -> MMSession {
  {
    db,
    target_index: index,
    limits,
    mode,
    state: "open",
    stack: [],
    saved: [],
    events: [],
    labels: [],
    operations: 0,
    retained_tokens: 0,
    active_variables_map: None,
    active_hypotheses_map: None,
    active_disjoint_map: None,
  }
}

///|
fn session_active_variables_map(session : MMSession) -> Map[String, Bool] {
  match session.active_variables_map {
    Some(map) => map
    None => {
      let target = session.db.statements[session.target_index]
      let map : Map[String, Bool] = Map([])
      for variable in target.active_variables {
        map.set(variable, true)
      }
      session.active_variables_map = Some(map)
      map
    }
  }
}

///|
fn session_active_hypotheses_map(session : MMSession) -> Map[String, Bool] {
  match session.active_hypotheses_map {
    Some(map) => map
    None => {
      let target = session.db.statements[session.target_index]
      let map : Map[String, Bool] = Map([])
      for label in target.active_hypotheses {
        map.set(label, true)
      }
      session.active_hypotheses_map = Some(map)
      map
    }
  }
}

///|
fn session_active_disjoint_map(
  session : MMSession,
) -> Map[(String, String), Bool] {
  match session.active_disjoint_map {
    Some(map) => map
    None => {
      let target = session.db.statements[session.target_index]
      let map : Map[(String, String), Bool] = Map([])
      for pair in target.active_disjoint {
        map.set(pair, true)
      }
      session.active_disjoint_map = Some(map)
      map
    }
  }
}

///|
pub fn start_proof(
  db : MMDatabase,
  target_label : String,
  limits : Limits,
) -> Result[MMSession, MMError] {
  if !valid_limits(limits) {
    return Err({
      code: "invalid_limits",
      message: "Limits must be nonnegative Int values",
      source: db.entry,
      start: 0,
      end: 0,
      line: 1,
      column: 1,
    })
  }
  let index = match db.labels.get(target_label) {
    Some(index) => index
    None =>
      return Err({
        code: "UnknownTarget",
        message: "Unknown target " + target_label,
        source: db.entry,
        start: 0,
        end: 0,
        line: 1,
        column: 1,
      })
  }
  let target = db.statements[index]
  if target.kind != "$p" {
    return Err(
      proof_error(
        target, "NotTheorem", "Only existing $p targets can be reproved",
      ),
    )
  }
  for decl in db.statements {
    if decl.order >= target.order {
      break
    }
    if decl.kind == "$p" && decl.status != "verified" {
      if db.verification_cutoff is Some((order, error)) && order <= decl.order {
        return Err(error)
      }
      return Err(
        proof_error(
          target,
          "UnverifiedPrefix",
          "Theorem prefix contains an unverified theorem: " + decl.label,
        ),
      )
    }
  }
  Ok(new_session(db, index, limits, "construct"))
}

///|
pub fn inspect_session(session : MMSession) -> MMSessionView {
  inspect_session_with_stack(session, session.stack.map(expr => expr.copy()))
}

///|
fn inspect_session_with_stack(
  session : MMSession,
  stack : Array[Array[String]],
) -> MMSessionView {
  let target = session.db.statements[session.target_index]
  let hypotheses : Array[(String, Array[String])] = []
  for label in target.active_hypotheses {
    let decl = session.db.statements[session.db.labels[label]]
    hypotheses.push((label, decl.expression.copy()))
  }
  {
    target_label: target.label,
    goal: target.expression.copy(),
    active_hypotheses: hypotheses,
    state: session.state,
    mode: session.mode,
    successful_step_count: session.events.length(),
    stack,
  }
}

///|
pub fn apply_label(
  session : MMSession,
  label : String,
) -> Result[MMStepEvent, MMError] {
  apply_label_with_witness(session, label)
}

///|
fn apply_label_with_witness(
  session : MMSession,
  label : String,
  witness? : (MMRepairWitness) -> Unit,
) -> Result[MMStepEvent, MMError] {
  if session.mode != "construct" {
    return Err(
      proof_error(
        session.db.statements[session.target_index],
        "ReadOnlyReplay",
        "Replay is read-only",
      ),
    )
  }
  match execute_op(session, ApplyLabel(label), witness?) {
    Ok(event) => {
      session.labels.push(label)
      Ok(event)
    }
    Err(err) => Err(err)
  }
}

///|
/// Apply a hypothetical label to a private session copy, including copied budgets.
pub fn preview_label(
  session : MMSession,
  label : String,
) -> Result[(MMStepEvent, MMSessionView), MMError] {
  let copy = copy_session(session)
  match apply_label(copy, label) {
    Ok(event) => Ok((event, inspect_session(copy)))
    Err(err) => Err(err)
  }
}

///|
fn copy_session(session : MMSession) -> MMSession {
  {
    db: session.db,
    target_index: session.target_index,
    limits: session.limits,
    mode: session.mode,
    state: session.state,
    stack: session.stack.map(expr => expr.copy()),
    saved: session.saved.map(expr => expr.copy()),
    events: session.events.copy(),
    labels: session.labels.copy(),
    operations: session.operations,
    retained_tokens: session.retained_tokens,
    active_variables_map: session.active_variables_map,
    active_hypotheses_map: session.active_hypotheses_map,
    active_disjoint_map: session.active_disjoint_map,
  }
}

///|
pub fn rewind(
  session : MMSession,
  successful_step_count : Int32,
) -> Result[MMSessionView, MMError] {
  match rewind_prefix(session, successful_step_count) {
    Ok(_) => Ok(inspect_session(session))
    Err(err) => Err(err)
  }
}

///|
fn rewind_prefix(
  session : MMSession,
  successful_step_count : Int32,
  before_step? : () -> Unit,
) -> Result[Unit, MMError] {
  let replay = match
    replay_prefix(session, successful_step_count, before_step?) {
    Ok(replay) => replay
    Err(err) => return Err(err)
  }
  session.state = replay.state
  session.stack = replay.stack
  session.saved = replay.saved
  session.events = replay.events
  session.labels = replay.labels
  session.operations = replay.operations
  session.retained_tokens = replay.retained_tokens
  Ok(())
}

///|
fn replay_prefix(
  session : MMSession,
  successful_step_count : Int32,
  before_step? : () -> Unit,
) -> Result[MMSession, MMError] {
  let target = session.db.statements[session.target_index]
  if session.mode != "construct" {
    return Err(proof_error(target, "ReadOnlyReplay", "Replay is read-only"))
  }
  if successful_step_count < 0 ||
    successful_step_count > session.labels.length() {
    return Err(
      proof_error(
        target, "InvalidRewind", "Rewind index is outside the successful action prefix",
      ),
    )
  }
  let replay = new_session(
    session.db,
    session.target_index,
    session.limits,
    "construct",
  )
  replay.active_variables_map = session.active_variables_map
  replay.active_hypotheses_map = session.active_hypotheses_map
  replay.active_disjoint_map = session.active_disjoint_map
  for i = 0; i < successful_step_count; i = i + 1 {
    if before_step is Some(count) {
      count()
    }
    match apply_label(replay, session.labels[i]) {
      Ok(_) => ()
      Err(err) => return Err(err)
    }
  }
  Ok(replay)
}

///|
fn check_final_stack(session : MMSession) -> Result[Unit, MMError] {
  let target = session.db.statements[session.target_index]
  if session.stack.is_empty() {
    return Err(
      proof_error(target, "EmptyFinalStack", "The final proof stack is empty"),
    )
  }
  if session.stack.length() != 1 {
    return Err(
      proof_error(
        target, "ExtraFinalStack", "The final proof stack must have exactly one expression",
      ),
    )
  }
  if session.stack[0] != target.expression {
    return Err(
      proof_error(
        target, "GoalMismatch", "Final expression differs from the theorem goal",
      ),
    )
  }
  Ok(())
}

///|
pub fn finish(session : MMSession) -> Result[MMSessionView, MMError] {
  match check_final_stack(session) {
    Ok(_) => {
      session.state = "complete"
      Ok(inspect_session(session))
    }
    Err(err) => Err(err)
  }
}

///|
pub fn replay_proof(
  db : MMDatabase,
  target_label : String,
  limits : Limits,
) -> Result[MMSession, MMError] {
  let session = match start_proof(db, target_label, limits) {
    Ok(value) => value
    Err(err) => return Err(err)
  }
  let replay = new_session(db, session.target_index, limits, "replay")
  match execute_proof(replay) {
    Ok(_) => ()
    Err(err) => return Err(err)
  }
  match finish(replay) {
    Ok(_) => Ok(replay)
    Err(err) => Err(err)
  }
}
