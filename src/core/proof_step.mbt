// Shared execution engine for ordinary proofs, compressed proofs, and sessions.
// Adapted from mmverify.py (MIT), Copyright (C) 2002 Raph Levien;
// David A. Wheeler and mmverify.py contributors. See THIRD_PARTY notices.

///|
priv enum ProofOp {
  ApplyLabel(String)
  ApplyDecl(MMDecl)
  SaveTop
  ReuseSaved(Int32)
}

///|
pub(all) struct MMStepEvent {
  label : String
  hypotheses : Array[String]
  substitutions : Array[(String, Array[String])]
  popped : Int32
  pushed : Int32
  result : Array[String]
}

///|
fn proof_error(target : MMDecl, code : String, message : String) -> MMError {
  {
    code,
    message: target.label + ": " + message,
    source: target.source,
    start: target.start,
    end: target.end,
    line: target.line,
    column: target.column,
  }
}

///|
fn checked_label(
  session : MMSession,
  label : String,
) -> Result[MMDecl, MMError] {
  let target = session.db.statements[session.target_index]
  let index = match session.db.labels.get(label) {
    Some(index) => index
    None =>
      return Err(
        proof_error(target, "UnknownLabel", "Unknown proof label " + label),
      )
  }
  let decl = session.db.statements[index]
  if decl.order >= target.order {
    return Err(
      proof_error(
        target,
        "ForwardReference",
        "A proof cannot use itself or a future label: " + label,
      ),
    )
  }
  if decl.kind == "$f" || decl.kind == "$e" {
    if !target.active_hypotheses_map.contains(label) {
      return Err(
        proof_error(
          target,
          "InactiveHypothesis",
          "Hypothesis is not active: " + label,
        ),
      )
    }
  } else if decl.kind == "$p" {
    if decl.status != "verified" {
      return Err(
        proof_error(
          target,
          "UnverifiedDependency",
          "Prior theorem is not verified: " + label,
        ),
      )
    }
  } else if decl.kind != "$a" {
    return Err(
      proof_error(
        target,
        "InvalidLabelKind",
        "Label is not a proof step: " + label,
      ),
    )
  }
  Ok(decl)
}

// Retained trace metadata is separately bounded. Verification never needs a trace.
// Count each event label, hypothesis label, substitution variable/value, and result
// token against max_tokens; use subtraction to avoid signed integer overflow.

///|
fn event_retention_budget(
  session : MMSession,
  result : Array[String],
  substitutions : Array[(String, Array[String])],
  hypotheses : Int32,
) -> Result[Int32, MMError] {
  if session.mode == "verify" {
    return Ok(session.retained_tokens)
  }
  let target = session.db.statements[session.target_index]
  let mut remaining = session.limits.max_tokens - session.retained_tokens
  if remaining < 1 {
    return Err(
      proof_error(
        target, "ResourceLimit", "Retained proof-event token limit exceeded",
      ),
    )
  }
  remaining = remaining - 1
  if hypotheses > remaining {
    return Err(
      proof_error(
        target, "ResourceLimit", "Retained proof-event token limit exceeded",
      ),
    )
  }
  remaining = remaining - hypotheses
  for pair in substitutions {
    if remaining < 1 {
      return Err(
        proof_error(
          target, "ResourceLimit", "Retained proof-event token limit exceeded",
        ),
      )
    }
    remaining = remaining - 1
    if pair.1.length() > remaining {
      return Err(
        proof_error(
          target, "ResourceLimit", "Retained proof-event token limit exceeded",
        ),
      )
    }
    remaining = remaining - pair.1.length()
  }
  if result.length() > remaining {
    return Err(
      proof_error(
        target, "ResourceLimit", "Retained proof-event token limit exceeded",
      ),
    )
  }
  remaining = remaining - result.length()
  Ok(session.limits.max_tokens - remaining)
}

// All validation, allocation bounds, substitution, and DV checks precede mutation.

///|
fn execute_op(
  session : MMSession,
  op : ProofOp,
  witness? : (MMRepairWitness) -> Unit,
) -> Result[MMStepEvent, MMError] {
  let target = session.db.statements[session.target_index]
  if session.state != "open" {
    return Err(
      proof_error(
        target, "SessionClosed", "Rewind before editing a completed session",
      ),
    )
  }
  if session.operations >= session.limits.max_operations {
    return Err(
      proof_error(target, "ResourceLimit", "Proof operation limit exceeded"),
    )
  }
  let is_verify = session.mode == "verify"
  let mut retained_tokens = session.retained_tokens
  let event = match op {
    SaveTop => {
      if session.stack.is_empty() {
        return Err(
          proof_error(target, "EmptySave", "Z requires a nonempty proof stack"),
        )
      }
      if session.saved.length() >= session.limits.max_stack_items {
        return Err(
          proof_error(
            target, "ResourceLimit", "Saved-expression limit exceeded",
          ),
        )
      }
      let top = session.stack[session.stack.length() - 1]
      if is_verify {
        session.saved.push(top)
        {
          label: "save_top",
          hypotheses: [],
          substitutions: [],
          popped: 0,
          pushed: 0,
          result: [],
        }
      } else {
        let expr = top.copy()
        retained_tokens = match event_retention_budget(session, expr, [], 0) {
          Ok(value) => value
          Err(err) => return Err(err)
        }
        session.saved.push(expr)
        {
          label: "save_top",
          hypotheses: [],
          substitutions: [],
          popped: 0,
          pushed: 0,
          result: expr.copy(),
        }
      }
    }
    ReuseSaved(index) => {
      if index < 0 || index >= session.saved.length() {
        return Err(
          proof_error(
            target, "InvalidSavedReference", "Compressed proof references an unavailable saved expression",
          ),
        )
      }
      if session.stack.length() >= session.limits.max_stack_items {
        return Err(
          proof_error(target, "ResourceLimit", "Proof stack limit exceeded"),
        )
      }
      let saved_expr = session.saved[index]
      if is_verify {
        session.stack.push(saved_expr)
        {
          label: "reuse_saved",
          hypotheses: [],
          substitutions: [],
          popped: 0,
          pushed: 1,
          result: [],
        }
      } else {
        let expr = saved_expr.copy()
        retained_tokens = match event_retention_budget(session, expr, [], 0) {
          Ok(value) => value
          Err(err) => return Err(err)
        }
        session.stack.push(expr)
        {
          label: "reuse_saved",
          hypotheses: [],
          substitutions: [],
          popped: 0,
          pushed: 1,
          result: expr.copy(),
        }
      }
    }
    ApplyLabel(_) | ApplyDecl(_) => {
      let decl = match op {
        ApplyDecl(checked) => checked
        ApplyLabel(label) =>
          match checked_label(session, label) {
            Ok(decl) => decl
            Err(err) => return Err(err)
          }
        _ => abort("unreachable")
      }
      let label = decl.label
      if decl.kind == "$f" || decl.kind == "$e" {
        if session.stack.length() >= session.limits.max_stack_items ||
          decl.expression.length() > session.limits.max_expression_tokens {
          return Err(
            proof_error(
              target, "ResourceLimit", "Proof stack or expression limit exceeded",
            ),
          )
        }
        if is_verify {
          session.stack.push(decl.expression)
          {
            label,
            hypotheses: [],
            substitutions: [],
            popped: 0,
            pushed: 1,
            result: [],
          }
        } else {
          retained_tokens = match
            event_retention_budget(session, decl.expression, [], 0) {
            Ok(value) => value
            Err(err) => return Err(err)
          }
          session.stack.push(decl.expression.copy())
          {
            label,
            hypotheses: [],
            substitutions: [],
            popped: 0,
            pushed: 1,
            result: decl.expression.copy(),
          }
        }
      } else {
        let count = decl.hypothesis_indices.length()
        let base = session.stack.length() - count
        if base < 0 {
          if witness is Some(record) {
            record(StackUnderflowWitness(count, session.stack.length()))
          }
          return Err(
            proof_error(
              target,
              "StackUnderflow",
              "Not enough mandatory hypotheses for " + label,
            ),
          )
        }
        let subst : Map[String, Array[String]] = Map([])
        let substitutions : Array[(String, Array[String])] = []
        // Construct all floating substitutions before checking any essential.
        // Stack positions still follow the original interleaved declaration order.
        for i = 0; i < count; i = i + 1 {
          let hyp = session.db.statements[decl.hypothesis_indices[i]]
          if hyp.kind == "$f" {
            let entry = session.stack[base + i]
            if entry.is_empty() || entry[0] != hyp.expression[0] {
              if witness is Some(record) {
                record(
                  MismatchWitness(
                    hyp.label,
                    base + i,
                    [hyp.expression[0]],
                    if entry.is_empty() {
                      []
                    } else {
                      [entry[0]]
                    },
                  ),
                )
              }
              return Err(
                proof_error(
                  target,
                  "TypecodeMismatch",
                  "Floating hypothesis typecode mismatch for " + hyp.label,
                ),
              )
            }
            let replacement = Array::makei(entry.length() - 1, j => entry[j + 1])
            subst[hyp.expression[1]] = replacement
            if !is_verify {
              substitutions.push((hyp.expression[1], replacement.copy()))
            }
          }
        }
        for i = 0; i < count; i = i + 1 {
          let hyp = session.db.statements[decl.hypothesis_indices[i]]
          if hyp.kind == "$e" {
            let expected = match
              bounded_substitute(
                hyp.expression,
                subst,
                session.limits.max_expression_tokens,
                target,
              ) {
              Ok(value) => value
              Err(err) => return Err(err)
            }
            if session.stack[base + i] != expected {
              if witness is Some(record) {
                record(
                  MismatchWitness(
                    hyp.label,
                    base + i,
                    expected,
                    session.stack[base + i].copy(),
                  ),
                )
              }
              return Err(
                proof_error(
                  target,
                  "EssentialMismatch",
                  "Essential hypothesis mismatch for " + hyp.label,
                ),
              )
            }
          }
        }
        if !decl.disjoint.is_empty() {
          let use_cache = decl.disjoint.length() > 1
          let dv_cache : Map[String, Array[String]]? = if use_cache {
            Some(Map([]))
          } else {
            None
          }
          for pair in decl.disjoint {
            let left_vars = match dv_cache {
              Some(cache) =>
                match cache.get(pair.0) {
                  Some(cached) => cached
                  None =>
                    match subst.get(pair.0) {
                      Some(expr) => {
                        let vars = expr_variables_map(
                          expr,
                          target.active_variables_map,
                        )
                        cache.set(pair.0, vars)
                        vars
                      }
                      None =>
                        return Err(
                          proof_error(
                            target, "MissingSubstitution", "Missing mandatory variable substitution",
                          ),
                        )
                    }
                }
              None =>
                match subst.get(pair.0) {
                  Some(expr) =>
                    expr_variables_map(expr, target.active_variables_map)
                  None =>
                    return Err(
                      proof_error(
                        target, "MissingSubstitution", "Missing mandatory variable substitution",
                      ),
                    )
                }
            }
            let right_vars = match dv_cache {
              Some(cache) =>
                match cache.get(pair.1) {
                  Some(cached) => cached
                  None =>
                    match subst.get(pair.1) {
                      Some(expr) => {
                        let vars = expr_variables_map(
                          expr,
                          target.active_variables_map,
                        )
                        cache.set(pair.1, vars)
                        vars
                      }
                      None =>
                        return Err(
                          proof_error(
                            target, "MissingSubstitution", "Missing mandatory variable substitution",
                          ),
                        )
                    }
                }
              None =>
                match subst.get(pair.1) {
                  Some(expr) =>
                    expr_variables_map(expr, target.active_variables_map)
                  None =>
                    return Err(
                      proof_error(
                        target, "MissingSubstitution", "Missing mandatory variable substitution",
                      ),
                    )
                }
            }
            for x in left_vars {
              for y in right_vars {
                if x == y || !has_disjoint_map(target.active_disjoint_map, x, y) {
                  if witness is Some(record) {
                    record(
                      DisjointWitness(
                        pair.0,
                        pair.1,
                        x,
                        y,
                        if x == y {
                          "same_variable"
                        } else {
                          "missing_active_disjoint_pair"
                        },
                      ),
                    )
                  }
                  return Err(
                    proof_error(
                      target,
                      "DisjointViolation",
                      "Disjoint variable condition violated for " + x + ", " + y,
                    ),
                  )
                }
              }
            }
          }
        }
        let result = match
          bounded_substitute(
            decl.expression,
            subst,
            session.limits.max_expression_tokens,
            target,
          ) {
          Ok(value) => value
          Err(err) => return Err(err)
        }
        if base >= session.limits.max_stack_items {
          return Err(
            proof_error(target, "ResourceLimit", "Proof stack limit exceeded"),
          )
        }
        if !is_verify {
          retained_tokens = match
            event_retention_budget(session, result, substitutions, count) {
            Ok(value) => value
            Err(err) => return Err(err)
          }
        }
        while session.stack.length() > base {
          let _ = session.stack.pop()
        }
        session.stack.push(result)
        if is_verify {
          {
            label,
            hypotheses: [],
            substitutions: [],
            popped: count,
            pushed: 1,
            result: [],
          }
        } else {
          {
            label,
            hypotheses: decl.hypotheses.copy(),
            substitutions,
            popped: count,
            pushed: 1,
            result: result.copy(),
          }
        }
      }
    }
  }
  session.operations = session.operations + 1
  if session.mode != "verify" {
    session.retained_tokens = retained_tokens
    session.events.push({
      label: event.label,
      hypotheses: event.hypotheses.copy(),
      substitutions: event.substitutions.map(pair => (pair.0, pair.1.copy())),
      popped: event.popped,
      pushed: event.pushed,
      result: event.result.copy(),
    })
  }
  Ok(event)
}
