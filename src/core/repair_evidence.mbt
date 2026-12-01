///|
#derive(Eq)
priv enum RepairCondition {
  StackDepth(Int32)
  FloatingType(String, String)
  EssentialExpression(String, Array[String])
  DisjointPair(String, String, String, String)
}

///|
priv struct RepairObligation {
  rule : String
  condition : RepairCondition
}

///|
fn is_unclipped_tokens(values : Array[String]) -> Bool {
  values.length() <= WIRE_MAX_EXPRESSION_TOKENS &&
  !values.any(token => token.length() > WIRE_MAX_TOKEN_BYTES)
}

///|
fn repair_obligation(failure : MMRepairFailure?) -> RepairObligation? {
  guard failure is Some(StepFailure(code, rule, _, _, witness)) else {
    return None
  }
  if rule.length() > WIRE_MAX_TOKEN_BYTES {
    return None
  }
  let condition = match (code, witness) {
    ("StackUnderflow", Some(StackUnderflowWitness(depth, _))) =>
      StackDepth(depth)
    (
      "EssentialMismatch"
      | "TypecodeMismatch",
      Some(MismatchWitness(hypothesis, _, expected, actual)),
    ) => {
      guard hypothesis.length() <= WIRE_MAX_TOKEN_BYTES else { return None }
      guard is_unclipped_tokens(actual) && is_unclipped_tokens(expected) else {
        return None
      }
      if code == "EssentialMismatch" {
        EssentialExpression(hypothesis, expected)
      } else {
        guard expected is [typecode] else { return None }
        FloatingType(hypothesis, typecode)
      }
    }
    ("DisjointViolation", Some(DisjointWitness(left, right, x, y, _))) => {
      guard left.length() <= WIRE_MAX_TOKEN_BYTES &&
        right.length() <= WIRE_MAX_TOKEN_BYTES &&
        x.length() <= WIRE_MAX_TOKEN_BYTES &&
        y.length() <= WIRE_MAX_TOKEN_BYTES else {
        return None
      }
      DisjointPair(left, right, x, y)
    }
    _ => return None
  }
  Some({ rule, condition, })
}

///|
fn repair_obligation_passed(
  previous : RepairObligation,
  session : MMSession,
  event : MMStepEvent,
) -> Bool {
  match previous.condition {
    StackDepth(depth) => event.popped == depth
    FloatingType(hypothesis, typecode) => {
      guard event.hypotheses.contains(hypothesis) else { return false }
      let declaration = session.db.statements[session.db.labels[hypothesis]]
      declaration.kind == "$f" && declaration.expression[0] == typecode
    }
    EssentialExpression(hypothesis, expected) => {
      guard event.hypotheses.contains(hypothesis) else { return false }
      let declaration = session.db.statements[session.db.labels[hypothesis]]
      let target = session.db.statements[session.target_index]
      let subst : Map[String, Array[String]] = Map([])
      for (variable, replacement) in event.substitutions {
        subst[variable] = replacement
      }
      match
        bounded_substitute(
          declaration.expression,
          subst,
          expected.length(),
          target,
        ) {
        Ok(actual) => actual == expected
        Err(_) => false
      }
    }
    DisjointPair(left, right, _, _) => {
      let declaration = session.db.statements[session.db.labels[event.label]]
      let active = session.db.statements[session.target_index].active_variables
      // The rule already verified the cross product. Empty sides make the
      // obligation vacuous, so they cannot resolve the concrete failure.
      declaration.disjoint.contains((left, right)) &&
      event.substitutions.any(pair => {
        pair.0 == left && pair.1.any(token => active.contains(token))
      }) &&
      event.substitutions.any(pair => {
        pair.0 == right && pair.1.any(token => active.contains(token))
      })
    }
  }
}

///|
fn review_repair_obligation(
  previous : RepairObligation,
  session : MMSession,
  event : MMStepEvent?,
  failure : MMRepairFailure?,
) -> String {
  match event {
    Some(step) =>
      if repair_obligation_passed(previous, session, step) {
        "resolved"
      } else {
        "different_instance"
      }
    None =>
      match repair_obligation(failure) {
        Some(value) if value.condition == previous.condition => "repeated"
        Some(value) =>
          match (value.condition, previous.condition) {
            (EssentialExpression(_, _), EssentialExpression(_, _))
            | (DisjointPair(_, _, _, _), DisjointPair(_, _, _, _)) =>
              "different_instance"
            _ => "other_failure"
          }
        None => "other_failure"
      }
  }
}
