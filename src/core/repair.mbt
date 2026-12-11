///|
let repair_work_limit = 1024

///|
let repair_batch_limit = 64

///|
let repair_round_limit = 2

///|
priv enum MMRepairWitness {
  StackUnderflowWitness(Int32, Int32)
  MismatchWitness(String, Int32, Array[String], Array[String])
  DisjointWitness(String, String, String, String, String)
}

///|
priv enum MMRepairFailure {
  StepFailure(String, String, Int32, Int32, MMRepairWitness?)
  ReplayDiagnostic(MMError)
}

///|
priv enum MMRepairModeConfig {
  LinearMode
  SearchMode
  PairedMode(String, Int32)
}

///|
priv enum MMRepairMode {
  Linear
  Search(MMRepairSearch)
  Paired(MMPairedRepair)
}

///|
struct MMRepair {
  mut session : MMSession
  mode : MMRepairMode
  mut rounds : Int32
  mut work : Int32
  mut checkpoint : Int32?
  mut failure : MMRepairFailure?
  mut stop_reason : String?
}

///|
fn finish_repair_candidate(session : MMSession) -> Bool {
  let target = session.db.statements[session.target_index]
  if session.stack.length() == 1 && session.stack[0] == target.expression {
    session.state = "complete"
    return true
  }
  false
}

///|
fn apply_repair_label(
  session : MMSession,
  label : String,
  index : Int32,
) -> Result[MMStepEvent, (MMError, MMRepairFailure)] {
  let mut witness : MMRepairWitness? = None
  match
    apply_label_with_witness(session, label, witness=fn(payload) {
      witness = Some(payload)
    }) {
    Ok(event) => Ok(event)
    Err(err) =>
      Err(
        (
          err,
          StepFailure(err.code, label, index, session.labels.length(), witness),
        ),
      )
  }
}

///|
fn validate_repair_labels(
  session : MMSession,
  labels : Array[String],
) -> Result[Unit, MMError] {
  for label in labels {
    match checked_label(session, label) {
      Ok(_) => ()
      Err(e) => return Err(e)
    }
  }
  Ok(())
}

///|
fn start_repair(
  database : MMDatabase,
  target : String,
  limits : Limits,
  labels : Array[String],
  mode_config : MMRepairModeConfig,
) -> Result[MMRepair, MMError] {
  if labels.length() > repair_work_limit {
    return Err(wire_error("InputError", "Repair prefix exceeds work budget"))
  }
  let session = match start_proof(database, target, limits) {
    Ok(v) => v
    Err(e) => return Err(e)
  }
  match validate_repair_labels(session, labels) {
    Ok(_) => ()
    Err(e) => return Err(e)
  }
  for label in labels {
    match apply_label(session, label) {
      Ok(_) => ()
      Err(e) => return Err(e)
    }
  }
  let complete = finish_repair_candidate(session)
  let mode = match mode_config {
    LinearMode => Linear
    SearchMode =>
      Search({
        checkpoint_stack: None,
        attempts: [],
        selected_candidate: None,
        empty_goal_proof: None,
      })
    PairedMode(selection, path_limit) =>
      Paired(new_paired_repair(session, selection, path_limit))
  }
  Ok({
    session,
    mode,
    rounds: 0,
    work: labels.length(),
    checkpoint: None,
    failure: None,
    stop_reason: if !complete && labels.length() == repair_work_limit {
      Some("work_limit")
    } else {
      None
    },
  })
}

///|
fn repair_state(repair : MMRepair) -> String {
  if repair.session.state == "complete" {
    "candidate"
  } else if repair.stop_reason is Some(_) {
    "exhausted"
  } else {
    "open"
  }
}

///|
fn submit_repair(
  repair : MMRepair,
  expected_round : Int32,
  base : String,
  labels : Array[String],
) -> Result[Unit, MMError] {
  if !(repair.mode is Linear) {
    return Err(wire_error("InputError", "Search mode requires repair_try"))
  }
  if expected_round != repair.rounds + 1 || repair_state(repair) != "open" {
    return Err(
      wire_error("InvalidRepairRound", "Repair round is stale or closed"),
    )
  }
  let rewind_to = match base {
    "current" => None
    "checkpoint" =>
      match repair.checkpoint {
        Some(step) => Some(step)
        None =>
          return Err(wire_error("InvalidCheckpoint", "No repair checkpoint"))
      }
    _ => return Err(wire_error("InputError", "Expected current or checkpoint"))
  }
  if labels.length() > repair_batch_limit {
    return Err(wire_error("InputError", "Repair batch exceeds action limit"))
  }
  let session = repair.session
  match validate_repair_labels(session, labels) {
    Ok(_) => ()
    Err(e) => return Err(e)
  }
  repair.rounds = repair.rounds + 1
  repair.checkpoint = None
  if rewind_to is Some(step) {
    if step > repair_work_limit - repair.work {
      repair.stop_reason = Some("work_limit")
      return Ok(())
    }
    match
      rewind_prefix(session, step, before_step=fn() {
        repair.work = @proof_budget.charge_work(
          repair.work,
          1,
          repair_work_limit,
        )
      }) {
      Ok(_) => ()
      Err(e) => {
        repair.stop_reason = Some("replay_failed")
        return Err(e)
      }
    }
  }
  repair.failure = None
  let batch_start = session.labels.length()
  for index in 0..<labels.length() {
    if repair.work == repair_work_limit {
      repair.stop_reason = Some("work_limit")
      break
    }
    let label = labels[index]
    repair.work = @proof_budget.charge_work(repair.work, 1, repair_work_limit)
    match apply_repair_label(session, label, index) {
      Ok(_) => if finish_repair_candidate(session) { break }
      Err((e, failure)) => {
        repair.failure = Some(failure)
        if is_resource_limit(e.code) {
          repair.stop_reason = Some("resource_limit")
        } else if session.labels.length() > batch_start {
          repair.checkpoint = Some(batch_start)
        }
        break
      }
    }
  }
  if session.state != "complete" && repair.stop_reason is None {
    if repair.work == repair_work_limit {
      repair.stop_reason = Some("work_limit")
    } else if repair.rounds == repair_round_limit {
      repair.stop_reason = Some("round_limit")
    }
  }
  if repair_state(repair) != "open" {
    repair.checkpoint = None
  }
  Ok(())
}
