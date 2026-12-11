// Search for a proved definition instance connecting the target term to another term.

///|
fn goal_is_type_assertion(
  search : GoalSearch,
  expression : Array[String],
) -> Bool {
  goal_judgment_sides(search, expression) is None &&
  last_top_level_index(
    expression,
    search.profile.primary_anchor,
    profile=search.profile,
  )
  is Some(_)
}

///|
fn goal_prove_definition_step(
  search : GoalSearch,
  rule : GoalRule,
  binding : Array[(String, Array[String])],
  facts : Map[String, Array[String]],
  rule_limit : Int32,
  match_limit : Int32,
  derive_types~ : Bool = false,
) -> Array[String]? {
  if binding.length() != rule.variables.length() ||
    !goal_disjoint(search, rule, binding) {
    return None
  }
  let subst = Map(binding)
  let labels : Array[String] = []
  for premise in rule.premises {
    guard bounded_substitute(premise.expression, subst, 128, search.target)
      is Ok(required) else {
      return None
    }
    let key = expr_key(required)
    let known = match facts.get(key) {
      Some(proof) => Some(proof)
      None => search.solved.get(key)
    }
    let proof = if premise.kind == "$f" {
      goal_syntax_step(search, required, 6, rule_limit~, match_limit~).0
    } else if known is Some(_) {
      known
    } else if derive_types {
      goal_hop_try(
        search,
        required,
        facts,
        rule_limit.min(search.rule_checks + 32),
        match_limit~,
      ).0
    } else {
      None
    }
    guard proof is Some(proof) && proof.length() < 64 - labels.length() else {
      return None
    }
    labels.append(proof)
  }
  labels.push(rule.decl.label)
  Some(labels)
}

///|
fn goal_transport_typed_definition(
  search : GoalSearch,
  goal : Array[String],
  facts : Map[String, Array[String]],
  rule_limit : Int32,
  match_limit : Int32,
) -> Array[String]? {
  for rule in search.rules {
    if search.rule_checks >= rule_limit || search.matches >= match_limit {
      break
    }
    search.matches += 1
    if rule.syntax ||
      rule.decl.expression[0] != goal[0] ||
      !goal_anchors_in_order(rule.anchors, goal) {
      continue
    }
    let essential = rule.premises.filter(item => item.kind == "$e")
    if essential.length() != 2 ||
      goal_is_type_assertion(search, essential[0].expression) ==
      goal_is_type_assertion(search, essential[1].expression) {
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
      if goal_prove_definition_step(
          search, rule, binding, facts, rule_limit, match_limit,
        )
        is Some(proof) {
        return Some(proof)
      }
    }
  }
  None
}

///|
fn goal_record_typed_definition(
  search : GoalSearch,
  rule : GoalRule,
  binding : Array[(String, Array[String])],
  context : Array[String],
  endpoint : Array[String],
  facts : Map[String, Array[String]],
  rule_limit : Int32,
  match_limit : Int32,
) -> Unit {
  guard bounded_substitute(
      rule.decl.expression,
      Map(binding),
      128,
      search.target,
    )
    is Ok(fact) &&
    goal_judgment_sides(search, fact) is Some((source, body)) &&
    goal_equation_sides(search, body) is Some((left, right)) else {
    return
  }
  if left == right ||
    (left != endpoint && right != endpoint) ||
    search.typed_definitions.any(previous => {
      previous.left == left && previous.right == right
    }) {
    return
  }
  guard goal_prove_definition_step(
      search,
      rule,
      binding,
      facts,
      rule_limit,
      match_limit,
      derive_types=true,
    )
    is Some(proof) else {
    return
  }
  let source_key = expr_key(fact)
  let available = facts.copy()
  available[source_key] = proof
  let contextual = goal_judgment_expression(search, context, body)
  let applicable = if context == source {
    Some(proof)
  } else {
    goal_transport_typed_definition(
      search, contextual, available, rule_limit, match_limit,
    )
  }
  guard applicable is Some(applicable) else { return }
  search.solved[source_key] = proof
  search.solved[expr_key(contextual)] = applicable
  search.typed_definitions.push({ left, right, fact: contextual, })
}

///|
fn goal_typed_definition_room(
  search : GoalSearch,
  rule_limit : Int32,
  match_limit : Int32,
) -> Bool {
  search.typed_definitions.length() < 2 &&
  search.rule_checks < rule_limit &&
  search.matches < match_limit &&
  search.expanded < search.expansion_limit
}

///|
fn collect_goal_typed_definitions(search : GoalSearch) -> Unit {
  guard search.formula_grammar &&
    goal_judgment_sides(search, search.target.expression)
    is Some((context, endpoint)) &&
    endpoint.length() >= 4 else {
    return
  }
  let saved_limit = search.expansion_limit
  let visits = goal_optional_visit_limit(search).min(search.expanded + 48)
  let rule_limit = search.rule_checks +
    ((GOAL_RULE_CHECK_LIMIT - search.rule_checks) / 4).min(192)
  let match_limit = search.matches +
    ((GOAL_PATTERN_LIMIT - search.matches) / 4).min(6144)
  if visits <= search.expanded {
    return
  }
  search.expansion_limit = visits
  let facts : Map[String, Array[String]] = Map([])
  for leaf in search.active {
    if search.matches >= match_limit {
      break
    }
    search.matches += 1
    if leaf.kind == "$e" {
      facts[expr_key(leaf.expression)] = [leaf.label]
    }
  }
  let actual = [search.target.expression[0]]
  actual.append(endpoint)
  for rule in search.rules {
    if !goal_typed_definition_room(search, rule_limit, match_limit) {
      break
    }
    search.matches += 1
    if rule.syntax ||
      rule.decl.expression[0] != actual[0] ||
      !rule.premises.all(item => {
        item.kind == "$f" || goal_is_type_assertion(search, item.expression)
      }) {
      continue
    }
    guard goal_judgment_sides(search, rule.decl.expression) is Some((_, expr)) &&
      goal_equation_sides(search, expr) is Some((one, other)) else {
      continue
    }
    for side in [one, other] {
      if !goal_typed_definition_room(search, rule_limit, match_limit) {
        break
      }
      let anchors = side.filter(token => {
        !rule.variables.any(item => item.0 == token)
      })
      if anchors.all(token => ["(", ")", "[", "]", "="].contains(token)) ||
        !goal_anchors_in_order(anchors, endpoint) {
        continue
      }
      let pattern = [actual[0]]
      pattern.append(side)
      count_goal_rule(search, rule)
      for base in match_goal(search, rule, pattern, actual, [], match_limit~) {
        let bindings : Array[Array[(String, Array[String])]] = []
        goal_complete_bindings(
          search,
          rule,
          base,
          bindings,
          [],
          rule_limit~,
          match_limit~,
        )
        for binding in bindings {
          if !goal_typed_definition_room(search, rule_limit, match_limit) {
            break
          }
          goal_record_typed_definition(
            search, rule, binding, context, endpoint, facts, rule_limit, match_limit,
          )
        }
      }
    }
  }
  search.expansion_limit = saved_limit
}

///|
fn goal_typed_definition_terms(
  search : GoalSearch,
  rule : GoalRule,
  premise : MMDecl,
  hole : (String, String),
  subst : Array[(String, Array[String])],
  match_limit : Int32,
) -> Array[Array[String]] {
  let result : Array[Array[String]] = []
  guard !search.typed_definitions.is_empty() &&
    goal_judgment_sides(search, premise.expression) is Some((context, body)) &&
    goal_equation_sides(search, body) is Some((left, right)) &&
    (left == [hole.0] || right == [hole.0]) else {
    return result
  }
  if !rule.premises.any(item => {
      item.kind == "$e" &&
      goal_judgment_sides(search, item.expression) == Some((context, [hole.0]))
    }) {
    return result
  }
  let forward = right == [hole.0]
  let fixed = if forward { left } else { right }
  if rule.variables.any(item => {
      (context.contains(item.0) || fixed.contains(item.0)) &&
      goal_binding(subst, item.0) is None
    }) {
    return result
  }
  let subst = Map(subst)
  guard bounded_substitute(context, subst, 128, search.target) is Ok(context) &&
    bounded_substitute(fixed, subst, 128, search.target) is Ok(fixed) else {
    return result
  }
  for definition in search.typed_definitions {
    if search.matches >= match_limit {
      break
    }
    search.matches += 1
    guard goal_judgment_sides(search, definition.fact)
      is Some((proof_context, _)) &&
      proof_context == context else {
      continue
    }
    let (endpoint, term) = if forward {
      (definition.left, definition.right)
    } else {
      (definition.right, definition.left)
    }
    if endpoint == fixed {
      let typegoal = [hole.1]
      typegoal.append(term)
      if search.solved.contains(expr_key(typegoal)) ||
        search.active.any(leaf => leaf.expression == typegoal) {
        result.push(term)
      } else {
        // A later syntax proof can make this substitution available.
        search.bridge_cutoffs += 1
      }
    }
  }
  result
}

///|
fn goal_typed_definition_priority(
  search : GoalSearch,
  goal : Array[String],
  options : Array[GoalAlternative],
  match_limit : Int32,
) -> Int32? {
  guard !search.typed_definitions.is_empty() &&
    goal_judgment_sides(search, goal) is Some((context, endpoint)) else {
    return None
  }
  let scan_limit = goal_bridge_scan_limit(search, match_limit)
  for definition in search.typed_definitions {
    let middle = if definition.left == endpoint {
      definition.right
    } else {
      definition.left
    }
    let bridge = goal_judgment_expression(search, context, middle)
    for index, option in options {
      if !count_goal_bridge_scan(search, scan_limit) {
        return None
      }
      if option.essential.contains(definition.fact) &&
        option.essential.contains(bridge) {
        return Some(index)
      }
    }
  }
  None
}
