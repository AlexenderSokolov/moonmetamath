///|
pub(all) struct MMReport {
  outcome : String
  complete : Bool
  declaration_count : Int32
  proof_count : Int32
  verified_count : Int32
  invalid_count : Int32
  incomplete_count : Int32
  not_checked_count : Int32
  diagnostics : Array[MMError]
}

///|
fn execute_proof(session : MMSession) -> Result[Unit, MMError] {
  let target = session.db.statements[session.target_index]
  if !target.proof.is_empty() && target.proof[0] == "(" {
    return execute_compressed(session, target.proof)
  }
  // Validate every label before executing up to the first unknown step.
  // An unknown marker does not make malformed labels or forward references legal.
  let checked_decls : Array[MMDecl?] = Array::make(target.proof.length(), None)
  for index = 0; index < target.proof.length(); index = index + 1 {
    let label = target.proof[index]
    if label != "?" {
      match checked_label(session, label) {
        Ok(decl) => checked_decls[index] = Some(decl)
        Err(err) => return Err(proof_token_error(session, err, index))
      }
    }
  }
  for index = 0; index < target.proof.length(); index = index + 1 {
    match checked_decls[index] {
      None =>
        return Err(
          proof_token_error(
            session,
            proof_error(target, "IncompleteProof", "Proof contains ?"),
            index,
          ),
        )
      Some(decl) =>
        match execute_op(session, ApplyDecl(decl)) {
          Ok(_) => ()
          Err(err) => return Err(proof_token_error(session, err, index))
        }
    }
  }
  Ok(())
}

///|
pub fn verify_database(db : MMDatabase, limits : Limits) -> MMReport {
  if !valid_limits(limits) {
    let proof_count = db.theorem_indices.length()
    return {
      outcome: "resource_limit",
      complete: false,
      declaration_count: db.statements.length(),
      proof_count,
      verified_count: 0,
      invalid_count: 0,
      incomplete_count: 0,
      not_checked_count: proof_count,
      diagnostics: [
        {
          code: "invalid_limits",
          message: "Limits must be nonnegative Int values",
          source: db.entry,
          start: 0,
          end: 0,
          line: 1,
          column: 1,
        },
      ],
    }
  }
  db.verification_cutoff = None
  let diagnostics : Array[MMError] = []
  let mut verified_count = 0
  let mut invalid_count = 0
  let mut incomplete_count = 0
  let mut not_checked_count = 0
  let mut resource_limit = false
  let mut operations = 0
  // Reuse per-context lookup maps across theorems that share immutable snapshot
  // arrays so verify_database stays O(1) per lookup without retaining maps on MMDecl.
  let mut cached_vars_arr : Array[String]? = None
  let mut cached_vars_map : Map[String, Bool]? = None
  let mut cached_hyps_arr : Array[String]? = None
  let mut cached_hyps_map : Map[String, Bool]? = None
  let mut cached_dv_arr : Array[(String, String)]? = None
  let mut cached_dv_map : Map[(String, String), Bool]? = None
  for index in db.theorem_indices {
    let decl = db.statements[index]
    // Source and proof are immutable. A later bounded attempt cannot revoke
    // established evidence, but this report counts only the current attempt.
    let previously_verified = decl.status == "verified"
    if !previously_verified {
      decl.status = "not_checked"
    }
    if resource_limit {
      not_checked_count = not_checked_count + 1
      continue
    }
    let remaining = {
      ..limits,
      max_operations: limits.max_operations - operations,
    }
    let session = new_session(db, index, remaining, "verify")
    if cached_vars_arr is Some(arr) &&
      physical_equal(decl.active_variables, arr) {
      session.active_variables_map = cached_vars_map
    }
    if cached_hyps_arr is Some(arr) &&
      physical_equal(decl.active_hypotheses, arr) {
      session.active_hypotheses_map = cached_hyps_map
    }
    if cached_dv_arr is Some(arr) && physical_equal(decl.active_disjoint, arr) {
      session.active_disjoint_map = cached_dv_map
    }
    let result = match execute_proof(session) {
      Err(err) => Err(err)
      Ok(_) =>
        match finish(session) {
          Err(err) => Err(err)
          Ok(_) => Ok(())
        }
    }
    if session.active_variables_map is Some(map) {
      cached_vars_arr = Some(decl.active_variables)
      cached_vars_map = Some(map)
    }
    if session.active_hypotheses_map is Some(map) {
      cached_hyps_arr = Some(decl.active_hypotheses)
      cached_hyps_map = Some(map)
    }
    if session.active_disjoint_map is Some(map) {
      cached_dv_arr = Some(decl.active_disjoint)
      cached_dv_map = Some(map)
    }
    operations = operations + session.operations
    match result {
      Ok(_) => {
        decl.status = "verified"
        verified_count = verified_count + 1
      }
      Err(err) => {
        diagnostics.push(err)
        if is_resource_limit(err.code) {
          resource_limit = true
          db.verification_cutoff = Some((decl.order, err))
          not_checked_count = not_checked_count + 1
        } else if err.code == "IncompleteProof" {
          if !previously_verified {
            decl.status = "incomplete"
          }
          incomplete_count = incomplete_count + 1
        } else if err.code == "UnverifiedDependency" {
          not_checked_count = not_checked_count + 1
        } else {
          if !previously_verified {
            decl.status = "invalid"
          }
          invalid_count = invalid_count + 1
        }
      }
    }
  }
  let outcome = if resource_limit {
    "resource_limit"
  } else if invalid_count > 0 {
    "invalid"
  } else if incomplete_count > 0 || not_checked_count > 0 {
    "incomplete"
  } else {
    "valid"
  }
  {
    outcome,
    complete: outcome == "valid",
    declaration_count: db.statements.length(),
    proof_count: verified_count +
    invalid_count +
    incomplete_count +
    not_checked_count,
    verified_count,
    invalid_count,
    incomplete_count,
    not_checked_count,
    diagnostics,
  }
}
