// Prioritize an inner alternative only after its missing premises have proofs.

///|
const GOAL_HOP_PLAN_CHECKS : Int32 = 128

///|
const GOAL_HOP_PLAN_MATCHES : Int32 = 8192

///|
const GOAL_HOP_PREMISE_CHECKS : Int32 = 24

///|
const GOAL_HOP_PARENT_PREMISES : Int32 = 12

///|
priv struct GoalHopChoice {
  index : Int32
  support : Int32
  missing : Array[Array[String]]
}

///|
fn goal_one_hop_rules(
  rules : Array[GoalRule],
  typecode : String,
) -> Array[(GoalRule, MMDecl)] {
  let result = []
  for rule in rules {
    if rule.decl.expression[0] != typecode {
      continue
    }
    let essential = rule.premises.filter(premise => premise.kind == "$e")
    if essential.length() == 1 {
      result.push((rule, essential[0]))
    }
  }
  result.sort_by((left, right) => {
    let literals = right.0.anchors.length() - left.0.anchors.length()
    if literals == 0 {
      left.0.decl.order - right.0.decl.order
    } else {
      literals
    }
  })
  result
}

///|
fn goal_hop_rule_proof(
  search : GoalSearch,
  rule : GoalRule,
  essential : MMDecl,
  binding : Array[(String, Array[String])],
  fact_proof : Array[String],
  limit : Int32,
  match_limit : Int32,
) -> (Array[String]?, Bool) {
  if binding.length() != rule.variables.length() ||
    !goal_disjoint(search, rule, binding) {
    return (None, true)
  }
  let labels : Array[String] = []
  for premise in rule.premises {
    let proof = if premise.label == essential.label {
      fact_proof
    } else {
      guard goal_binding(binding, premise.expression[1]) is Some(body) else {
        return (None, true)
      }
      let required = [premise.expression[0]]
      required.append(body)
      let (proof, complete) = goal_syntax_step(
        search,
        required,
        6,
        rule_limit=limit,
        match_limit~,
      )
      guard proof is Some(proof) else { return (None, complete) }
      proof
    }
    if proof.length() > 64 - labels.length() {
      return (None, true)
    }
    labels.append(proof)
  }
  if labels.length() == 64 {
    return (None, true)
  }
  labels.push(rule.decl.label)
  (Some(labels), true)
}

///|
fn goal_hop_try(
  search : GoalSearch,
  goal : Array[String],
  facts : Map[String, Array[String]],
  limit : Int32,
  match_limit~ : Int32 = GOAL_PATTERN_LIMIT,
  use_solved_premises~ : Bool = true,
) -> (Array[String]?, Bool) {
  let available = if use_solved_premises {
    let known = search.solved.copy()
    for key, proof in facts {
      known[key] = proof
    }
    known
  } else {
    facts
  }
  let mut complete = true
  for entry in search.one_hop_rules {
    if search.rule_checks >= limit || search.matches >= match_limit {
      break
    }
    let (rule, essential) = entry
    search.matches += 1
    if !goal_anchors_in_order(rule.anchors, goal) {
      continue
    }
    count_goal_rule(search, rule)
    for
      binding in match_goal(
        search,
        rule,
        rule.decl.expression,
        goal,
        [],
        match_limit~,
      ) {
      if binding.length() == rule.variables.length() {
        if search.matches >= match_limit {
          break
        }
        search.matches += 1
        guard bounded_substitute(
            essential.expression,
            Map(binding),
            128,
            search.target,
          )
          is Ok(required) else {
          continue
        }
        let key = expr_key(required)
        let ready = match facts.get(key) {
          Some(proof) => Some(proof)
          None if use_solved_premises => search.solved.get(key)
          None => None
        }
        if ready is Some(proof) {
          let (result, sub_complete) = goal_hop_rule_proof(
            search, rule, essential, binding, proof, limit, match_limit,
          )
          if result is Some(_) {
            return (result, true)
          }
          complete = complete && sub_complete
        }
      } else {
        for key, proof in available {
          if search.matches >= match_limit || search.rule_checks >= limit {
            break
          }
          search.matches += 1
          let required = key.split(" ").map(word => word.to_owned()).collect()
          if required[0] != essential.expression[0] {
            continue
          }
          for
            completed in match_goal(
              search,
              rule,
              essential.expression,
              required,
              binding,
              match_limit~,
            ) {
            let (result, sub_complete) = goal_hop_rule_proof(
              search, rule, essential, completed, proof, limit, match_limit,
            )
            if result is Some(_) {
              return (result, true)
            }
            complete = complete && sub_complete
          }
        }
      }
    }
  }
  (None, complete && search.rule_checks < limit && search.matches < match_limit)
}

///|
fn goal_close_typed_reflexive(
  search : GoalSearch,
  goal : Array[String],
  rule_limit : Int32,
  match_limit : Int32,
) -> (Array[String]?, Bool) {
  guard goal_judgment_sides(search, goal) is Some((left, right)) &&
    left == right else {
    return (None, true)
  }
  let visit_limit = goal_optional_visit_limit(search)
  let checks = ((rule_limit - search.rule_checks) / 4).min(
    (GOAL_HOP_PLAN_CHECKS - search.one_hop_checks).min(GOAL_HOP_PREMISE_CHECKS),
  )
  let patterns = ((match_limit - search.matches) / 4).min(
    GOAL_HOP_PLAN_MATCHES - search.one_hop_matches,
  )
  if visit_limit <= search.expanded || checks <= 0 || patterns <= 0 {
    return (None, false)
  }
  let before_checks = search.rule_checks
  let before_matches = search.matches
  let probe_checks = before_checks + checks
  let probe_matches = before_matches + patterns
  let facts : Map[String, Array[String]] = Map([])
  for leaf in search.active {
    if search.matches >= probe_matches {
      break
    }
    search.matches += 1
    if leaf.kind != "$e" || leaf.expression[0] != goal[0] {
      continue
    }
    let expression = leaf.expression
    if expression.length() > left.length() + 2 &&
      expression[1:1 + left.length()] == left[:] &&
      expression[1 + left.length()] == search.profile.primary_anchor {
      facts[expr_key(expression)] = [leaf.label]
    }
  }
  if facts.is_empty() {
    search.one_hop_matches += search.matches - before_matches
    return (None, search.matches < probe_matches)
  }
  let saved_limit = search.expansion_limit
  search.expansion_limit = visit_limit
  let (proof, complete) = goal_hop_try(
    search,
    goal,
    facts,
    probe_checks,
    match_limit=probe_matches,
    use_solved_premises=false,
  )
  search.expansion_limit = saved_limit
  search.one_hop_checks += search.rule_checks - before_checks
  search.one_hop_matches += search.matches - before_matches
  if proof is Some(labels) {
    search.solved[expr_key(goal)] = labels
    return (proof, true)
  }
  (None, complete && search.expanded < visit_limit)
}

///|
fn goal_one_hop_priority(
  search : GoalSearch,
  goal : Array[String],
  ordered : Array[GoalAlternative],
  width : Int32,
) -> (Int32?, Bool) {
  let visit_limit = goal_optional_visit_limit(search)
  if visit_limit <= search.expanded {
    return (None, false)
  }
  let saved_limit = search.expansion_limit
  let before = search.matches
  search.expansion_limit = visit_limit
  let selection = goal_one_hop_probe(search, goal, ordered, width)
  search.expansion_limit = saved_limit
  search.one_hop_matches += search.matches - before
  selection
}

///|
fn goal_one_hop_probe(
  search : GoalSearch,
  goal : Array[String],
  ordered : Array[GoalAlternative],
  width : Int32,
) -> (Int32?, Bool) {
  let parent = expr_key(goal)
  if search.one_hop_priorities.get(parent) is Some((cached, incomplete)) {
    guard cached is Some((index, previous)) else { return (None, incomplete) }
    if index < ordered.length() &&
      ordered[index].label == previous.label &&
      ordered[index].premises == previous.premises {
      return (Some(index), incomplete)
    }
    return (None, true)
  }
  if goal.length() <= 2 ||
    ordered.length() <= width ||
    search.one_hop_checks >= GOAL_HOP_PLAN_CHECKS ||
    search.one_hop_matches >= GOAL_HOP_PLAN_MATCHES {
    return (None, false)
  }
  let rule_limit = search.rule_checks +
    ((GOAL_RULE_CHECK_LIMIT - search.rule_checks) / 4).min(
      GOAL_HOP_PLAN_CHECKS - search.one_hop_checks,
    )
  if search.rule_checks >= rule_limit {
    return (None, true)
  }
  let match_limit = search.matches +
    ((GOAL_PATTERN_LIMIT - search.matches) / 4).min(
      GOAL_HOP_PLAN_MATCHES - search.one_hop_matches,
    )
  let anchors : Map[String, Int32] = Map([])
  let facts : Map[String, Array[String]] = Map([])
  // A known larger premise containing this goal gives first claim on the probe.
  for leaf in search.active {
    if search.matches >= match_limit {
      break
    }
    if leaf.kind != "$e" {
      continue
    }
    let key = expr_key(leaf.expression)
    facts[key] = [leaf.label]
    if leaf.expression[0] == goal[0] &&
      leaf.expression.length() > goal.length() &&
      goal_has_span(search, leaf.expression[1:], goal[1:], match_limit~) {
      anchors[key] = leaf.expression.length()
    }
  }
  if anchors.is_empty() {
    let incomplete = search.matches >= match_limit
    search.one_hop_priorities[parent] = (None, incomplete)
    return (None, incomplete)
  }
  let choices : Array[GoalHopChoice] = []
  for index in width..<ordered.length() {
    let missing : Array[Array[String]] = []
    let mut support = 0
    for premise in ordered[index].essential {
      if search.matches >= match_limit {
        break
      }
      search.matches += 1
      let key = expr_key(premise)
      if facts.contains(key) || search.solved.contains(key) {
        support = support.max(anchors.get(key).unwrap_or(0))
      } else {
        missing.push(premise)
      }
    }
    if search.matches >= match_limit {
      break
    }
    if support > 0 && missing.length() <= 2 {
      choices.push({ index, support, missing, })
    }
  }
  choices.sort_by((left, right) => {
    let support = right.support - left.support
    if support == 0 {
      left.index - right.index
    } else {
      support
    }
  })
  let attempted : Map[String, Bool] = Map([])
  for choice in choices {
    if search.rule_checks >= rule_limit || search.matches >= match_limit {
      break
    }
    search.rule_checks += 1
    search.one_hop_checks += 1
    let mut ready = true
    for premise in choice.missing {
      let key = expr_key(premise)
      if search.solved.contains(key) {
        continue
      }
      if attempted.contains(key) ||
        attempted.length() >= GOAL_HOP_PARENT_PREMISES {
        ready = false
        break
      }
      attempted[key] = true
      let before = search.rule_checks
      let limit = rule_limit.min(before + GOAL_HOP_PREMISE_CHECKS)
      let (proof, _) = goal_hop_try(search, premise, facts, limit, match_limit~)
      search.one_hop_checks += search.rule_checks - before
      guard proof is Some(proof) else {
        ready = false
        break
      }
      search.solved[key] = proof
    }
    if ready {
      search.one_hop_priorities[parent] = (
        Some((choice.index, ordered[choice.index])),
        true,
      )
      return (Some(choice.index), true)
    }
  }
  let incomplete = !choices.is_empty() || search.matches >= match_limit
  search.one_hop_priorities[parent] = (None, incomplete)
  (None, incomplete)
}
