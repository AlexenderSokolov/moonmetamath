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
fn complete_repair_tokens(witness : Json, field : String) -> Array[String]? {
  guard json_field(witness, field) is Some(value) else { return None }
  guard json_field(value, "truncated") is Some(False) else { return None }
  guard json_field(value, "tokens") is Some(Array(items)) else { return None }
  guard field_int(value, "token_count") == Ok(items.length()) else {
    return None
  }
  let tokens : Array[String] = []
  for item in items {
    guard item is String(token) else { return None }
    tokens.push(token)
  }
  Some(tokens)
}

///|
fn repair_obligation(failure : Json) -> RepairObligation? {
  guard json_field(failure, "rule_truncated") is Some(False) else {
    return None
  }
  guard field_string(failure, "rule") is Ok(rule) else { return None }
  guard json_field(failure, "witness") is Some(witness) else { return None }
  let condition = match field_string(failure, "code") {
    Ok("StackUnderflow") => {
      guard field_int(witness, "required_stack_depth") is Ok(depth) else {
        return None
      }
      guard field_int(witness, "actual_stack_depth") is Ok(_) else {
        return None
      }
      StackDepth(depth)
    }
    Ok("EssentialMismatch" | "TypecodeMismatch" as code) => {
      guard json_field(witness, "hypothesis_truncated") is Some(False) else {
        return None
      }
      guard field_string(witness, "hypothesis") is Ok(hypothesis) else {
        return None
      }
      guard complete_repair_tokens(witness, "actual") is Some(_) else {
        return None
      }
      guard complete_repair_tokens(witness, "expected") is Some(expected) else {
        return None
      }
      if code == "EssentialMismatch" {
        EssentialExpression(hypothesis, expected)
      } else {
        guard expected is [typecode] else { return None }
        FloatingType(hypothesis, typecode)
      }
    }
    Ok("DisjointViolation") => {
      guard complete_repair_tokens(witness, "expected") is Some([left, right]) else {
        return None
      }
      guard complete_repair_tokens(witness, "actual") is Some([x, y]) else {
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
  failure : Json,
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
