///|
pub(all) struct MMRuleHypothesis {
  label : String
  kind : String
  expression : Array[String]
}

///|
pub(all) struct MMRule {
  label : String
  kind : String
  conclusion : Array[String]
  mandatory_hypotheses : Array[MMRuleHypothesis]
  disjoint : Array[(String, String)]
}

///|
pub(all) struct MMRulePage {
  rules : Array[MMRule]
  total : Int32
  offset : Int32
}

///|
fn describe_rule(db : MMDatabase, decl : MMDecl) -> MMRule {
  let assertion = decl.kind == "$a" || decl.kind == "$p"
  let hypotheses : Array[MMRuleHypothesis] = []
  if assertion {
    for idx in decl.hypothesis_indices {
      let hyp = db.statements[idx]
      hypotheses.push({
        label: hyp.label,
        kind: hyp.kind,
        expression: hyp.expression.copy(),
      })
    }
  }
  {
    label: decl.label,
    kind: decl.kind,
    conclusion: decl.expression.copy(),
    mandatory_hypotheses: hypotheses,
    disjoint: if assertion {
      decl.disjoint.copy()
    } else {
      []
    },
  }
}

///|
/// Discover only labels accepted by the same trust/context checks as proof steps.
pub fn search_rules(
  db : MMDatabase,
  target_label : String,
  query : String,
  typecode : String,
  offset : Int32,
  limit : Int32,
) -> Result[MMRulePage, MMError] {
  if offset < 0 || limit < 0 || limit > 100 {
    return Err(
      wire_error(
        "InputError", "Rule offset must be nonnegative and limit must be 0..100",
      ),
    )
  }
  let session = match start_proof(db, target_label, default_limits()) {
    Ok(s) => s
    Err(e) => return Err(e)
  }
  let target = db.statements[session.target_index]
  let rules : Array[MMRule] = []
  let mut total = 0
  for decl in db.statements {
    if decl.order >= target.order {
      break
    }
    if decl.label.is_empty() {
      continue
    }
    if !typecode.is_empty() &&
      (decl.expression.is_empty() || decl.expression[0] != typecode) {
      continue
    }
    match checked_label(session, decl.label) {
      Err(_) => continue
      Ok(_) => ()
    }
    if !query.is_empty() &&
      !decl.label.contains(query) &&
      !decl.expression.join(" ").contains(query) {
      continue
    }
    if total >= offset && rules.length() < limit {
      rules.push(describe_rule(db, decl))
    }
    total = total + 1
  }
  Ok({ rules, total, offset, })
}

///|
priv struct MMExactRulesResolution {
  target_hypotheses : Array[String]
  entries : Array[(String, MMRule?)]
  mandatory : Array[String]
}

///|
fn resolve_exact_rules(
  db : MMDatabase,
  target_label : String,
  labels : Array[String],
) -> Result[MMExactRulesResolution, MMError] {
  if labels.any(label => label.is_empty()) ||
    labels.fold(init=0, (bytes, label) => bytes + label.length()) >
    WIRE_MAX_EXACT_BYTES {
    return Err(
      wire_error("InputError", "Expected bounded nonempty rule labels"),
    )
  }
  let session = match start_proof(db, target_label, default_limits()) {
    Ok(value) => value
    Err(error) => return Err(error)
  }
  let target = db.statements[session.target_index]
  let entries : Array[(String, MMRule?)] = []
  let mandatory : Array[String] = []
  let seen : Map[String, Bool] = Map([])
  for label in labels {
    if seen.contains(label) {
      continue
    }
    seen[label] = true
    if target.hypotheses.contains(label) {
      mandatory.push(label)
    }
    let resolved = match checked_label(session, label) {
      Err(_) => None
      Ok(decl) => Some(describe_rule(db, decl))
    }
    entries.push((label, resolved))
  }
  Ok({ target_hypotheses: target.hypotheses, entries, mandatory, })
}
