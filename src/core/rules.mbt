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
    for label in decl.hypotheses {
      let hyp = db.statements[db.labels[label]]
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
    match checked_label(session, decl.label) {
      Err(_) => continue
      Ok(_) => ()
    }
    if !query.is_empty() &&
      !decl.label.contains(query) &&
      !decl.expression.join(" ").contains(query) {
      continue
    }
    if !typecode.is_empty() &&
      (decl.expression.is_empty() || decl.expression[0] != typecode) {
      continue
    }
    if total >= offset && rules.length() < limit {
      rules.push(describe_rule(db, decl))
    }
    total = total + 1
  }
  Ok({ rules, total, offset, })
}
