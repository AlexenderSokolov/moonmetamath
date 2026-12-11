// Bounded candidates for a shared term in a judgment chain.

///|
const GOAL_BRIDGE_PLAN_SCANS : Int32 = 8192

///|
const GOAL_BRIDGE_PLAN_PREVIEWS : Int32 = 4

///|
fn goal_bridge_scan_limit(search : GoalSearch, limit : Int32) -> Int32 {
  search.matches + (limit - search.matches).max(0) / 4
}

///|
fn count_goal_bridge_scan(search : GoalSearch, limit : Int32) -> Bool {
  if search.matches >= limit || search.bridge_scans >= GOAL_BRIDGE_PLAN_SCANS {
    search.bridge_cutoffs += 1
    return false
  }
  search.matches += 1
  search.bridge_scans += 1
  true
}

///|
fn reserve_goal_bridge_preview(
  search : GoalSearch,
  rule_limit : Int32,
  match_limit : Int32,
) -> (Int32, Int32, Int32)? {
  let checks = ((rule_limit - search.rule_checks).max(0) / 4).min(256)
  let patterns = ((match_limit - search.matches).max(0) / 4).min(2048)
  let visits = goal_optional_visit_limit(search)
  if search.bridge_previews >= GOAL_BRIDGE_PLAN_PREVIEWS ||
    checks == 0 ||
    patterns == 0 ||
    visits <= search.expanded {
    search.bridge_cutoffs += 1
    return None
  }
  search.bridge_previews += 1
  Some((search.rule_checks + checks, search.matches + patterns, visits))
}

///|
priv struct GoalEquationWitness {
  left : Array[String]
  right : Array[String]
  fact : Array[String]
}

///|
fn goal_judgment_sides(
  search : GoalSearch,
  expr : Array[String],
) -> (Array[String], Array[String])? {
  guard last_top_level_index(
      expr,
      search.profile.judgment_exclusion,
      profile=search.profile,
    )
    is Some(index) else {
    return None
  }
  if index <= 1 || index + 1 >= expr.length() {
    return None
  }
  Some((expr[1:index].to_owned(), expr[index + 1:].to_owned()))
}

///|
fn goal_equation_sides(
  search : GoalSearch,
  body : Array[String],
) -> (Array[String], Array[String])? {
  if body.length() < 5 || body[0] != "[" || body[body.length() - 1] != "]" {
    return None
  }
  let inner = [search.target.expression[0]]
  inner.append(body[1:body.length() - 1])
  guard last_top_level_index(inner, "=", profile=search.profile) is Some(cut) else {
    return None
  }
  if cut <= 1 || cut + 1 >= inner.length() {
    return None
  }
  Some((inner[1:cut].to_owned(), inner[cut + 1:].to_owned()))
}

///|
fn collect_goal_equation_witnesses(search : GoalSearch) -> Unit {
  guard goal_judgment_sides(search, search.target.expression)
    is Some((left, right)) else {
    return
  }
  let inspection_limit = (search.rule_checks + 512).min(GOAL_RULE_CHECK_LIMIT)
  for rule in search.rules {
    if search.rule_checks >= inspection_limit ||
      search.bridge_equations.length() >= 2 {
      break
    }
    count_goal_rule(search, rule)
    if !rule.syntax || rule.decl.expression[0] != search.target.expression[0] {
      continue
    }
    guard goal_judgment_sides(search, rule.decl.expression) is Some((_, body)) else {
      continue
    }
    guard goal_equation_sides(search, body) is Some((first, second)) else {
      continue
    }
    if first == second ||
      (first != left && first != right && second != left && second != right) {
      continue
    }
    let identity : Array[(String, Array[String])] = []
    let proof : Array[String] = []
    for premise in rule.premises {
      if search.active.search_by(active => {
          active.kind == "$f" && active.expression == premise.expression
        })
        is Some(index) {
        identity.push((premise.expression[1], [premise.expression[1]]))
        proof.push(search.active[index].label)
      }
    }
    if identity.length() == rule.premises.length() &&
      goal_disjoint(search, rule, identity) {
      search.bridge_equations.push({
        left: first,
        right: second,
        fact: rule.decl.expression,
      })
      proof.push(rule.decl.label)
      search.solved[expr_key(rule.decl.expression)] = proof
    }
  }
}

///|
fn goal_bridge_terms(
  search : GoalSearch,
  rule : GoalRule,
  variable : (String, String),
  subst : Array[(String, Array[String])],
  rule_limit : Int32,
  match_limit : Int32,
) -> Array[Array[String]] {
  let result : Array[Array[String]] = []
  if search.bridge_equations.is_empty() || search.matches >= match_limit {
    return result
  }
  let scan_limit = goal_bridge_scan_limit(search, match_limit)
  let map : Map[String, Array[String]] = Map(subst)
  let mut left : Array[String]? = None
  let mut right : Array[String]? = None
  for premise in rule.premises {
    if premise.kind != "$e" || !premise.expression.contains(variable.0) {
      continue
    }
    if !count_goal_bridge_scan(search, scan_limit) {
      return result
    }
    guard goal_judgment_sides(search, premise.expression)
      is Some((before, after)) else {
      continue
    }
    if rule.variables.any(pair => {
        pair.0 != variable.0 &&
        premise.expression.contains(pair.0) &&
        goal_binding(subst, pair.0) is None
      }) {
      continue
    }
    if before == [variable.0] && !after.contains(variable.0) && right is None {
      if bounded_substitute(after, map, 128, search.target) is Ok(endpoint) {
        right = Some(endpoint)
      }
    } else if after == [variable.0] &&
      !before.contains(variable.0) &&
      left is None {
      if bounded_substitute(before, map, 128, search.target) is Ok(endpoint) {
        left = Some(endpoint)
      }
    }
  }
  guard (left, right) is (Some(left), Some(right)) else { return result }
  if left == right {
    return result
  }
  for witness in search.bridge_equations {
    if !count_goal_bridge_scan(search, scan_limit) {
      break
    }
    let other = if witness.left == left || witness.left == right {
      witness.right
    } else if witness.right == left || witness.right == right {
      witness.left
    } else {
      continue
    }
    if other == left || other == right || result.contains(other) {
      continue
    }
    let next = subst.copy()
    next.push((variable.0, other))
    if !goal_disjoint(search, rule, next) {
      continue
    }
    let typed = [variable.1]
    typed.append(other)
    if search.solved.contains(expr_key(typed)) ||
      search.active.any(premise => premise.expression == typed) {
      result.push(other)
    } else if reserve_goal_bridge_preview(search, rule_limit, match_limit)
      is Some((preview_rules, preview_matches, preview_visits)) {
      let saved_limit = search.expansion_limit
      search.expansion_limit = preview_visits
      let (proof, complete) = goal_syntax_step(
        search,
        typed,
        6,
        rule_limit=preview_rules,
        match_limit=preview_matches,
      )
      search.expansion_limit = saved_limit
      if proof is Some(_) {
        result.push(other)
      } else if !complete {
        search.bridge_cutoffs += 1
      }
    }
  }
  result
}

///|
fn goal_judgment_expression(
  search : GoalSearch,
  left : Array[String],
  right : Array[String],
) -> Array[String] {
  let expr = [search.target.expression[0]]
  expr.append(left)
  expr.push(search.profile.judgment_exclusion)
  expr.append(right)
  expr
}

///|
fn goal_judgment_priority(
  search : GoalSearch,
  goal : Array[String],
  ordered : Array[GoalAlternative],
  stack : Array[Array[String]],
  depth : Int32,
  rule_limit : Int32,
  match_limit : Int32,
) -> Array[GoalAlternative] {
  if stack.is_empty() && goal == search.target.expression {
    if goal_typed_definition_priority(search, goal, ordered, match_limit)
      is Some(index) &&
      index > 0 {
      let prioritized = [ordered[index]]
      prioritized.append(ordered[:index])
      prioritized.append(ordered[index + 1:])
      return prioritized
    }
  }
  if search.bridge_equations.is_empty() || ordered.is_empty() {
    return ordered
  }
  guard goal_judgment_sides(search, goal) is Some((left, right)) else {
    return ordered
  }
  let required : Array[(Array[String], Array[String]?)] = []
  let scan_limit = goal_bridge_scan_limit(search, match_limit)
  let equality = ["["]
  equality.append(left)
  equality.push("=")
  equality.append(right)
  equality.push("]")
  for witness in search.bridge_equations {
    if !count_goal_bridge_scan(search, scan_limit) {
      break
    }
    let middle = if witness.left == left {
      witness.right
    } else if witness.left == right {
      witness.right
    } else {
      []
    }
    if middle == right && witness.left == left {
      required.push(
        (
          goal_judgment_expression(search, left, left),
          Some(goal_judgment_expression(search, left, equality)),
        ),
      )
    } else if !middle.is_empty() && middle != right && middle != left {
      required.push(
        (
          goal_judgment_expression(search, left, middle),
          Some(goal_judgment_expression(search, middle, right)),
        ),
      )
    }
    if goal_equation_sides(search, right) is Some((one, other)) &&
      one == witness.left &&
      other == witness.right {
      required.push((witness.fact, None))
    }
  }
  let check_reflexive_obligation = depth >= 3 &&
    stack.is_empty() &&
    left != right &&
    search.bridge_equations.any(witness => witness.right == left)
  if required.is_empty() && left != right && !check_reflexive_obligation {
    return ordered
  }
  let mut tried_reflexive = false
  for index, option in ordered {
    if !count_goal_bridge_scan(search, scan_limit) {
      break
    }
    let supported = required.any(entry => {
      option.premises.contains(entry.0) &&
      (entry.1 is None || option.premises.contains(entry.1.unwrap()))
    })
    let reflexive = left == right &&
      goal_typing_premises(search, option, left, scan_limit)
    let mut proved_obligations = false
    if check_reflexive_obligation &&
      !tried_reflexive &&
      has_one_reflexive_obligation(search, option, scan_limit) {
      tried_reflexive = true
      if reserve_goal_bridge_preview(search, rule_limit, match_limit)
        is Some((preview_rules, preview_matches, preview_visits)) {
        let saved_limit = search.expansion_limit
        search.expansion_limit = preview_visits
        proved_obligations = option.premises.all(premise => {
          if premise[0] != goal[0] {
            return true
          }
          let (proof, complete) = find_goal_proof_step(
            search,
            premise,
            [],
            depth - 1,
            rule_limit=preview_rules,
            match_limit=preview_matches,
          )
          if proof is None && !complete {
            search.bridge_cutoffs += 1
          }
          proof is Some(_)
        })
        search.expansion_limit = saved_limit
      }
    }
    if supported || reflexive || proved_obligations {
      if index == 0 {
        return ordered
      }
      let prioritized = [option]
      prioritized.append(ordered[:index])
      prioritized.append(ordered[index + 1:])
      return prioritized
    }
  }
  ordered
}

///|
fn has_one_reflexive_obligation(
  search : GoalSearch,
  option : GoalAlternative,
  scan_limit : Int32,
) -> Bool {
  let mut found = false
  for premise in option.premises {
    if premise[0] != search.target.expression[0] {
      continue
    }
    if !count_goal_bridge_scan(search, scan_limit) {
      return false
    }
    if goal_judgment_sides(search, premise) is Some((left, right)) {
      if left != right || found {
        return false
      }
      found = true
    }
  }
  found
}

///|
fn goal_typing_premises(
  search : GoalSearch,
  option : GoalAlternative,
  subject : Array[String],
  scan_limit : Int32,
) -> Bool {
  let mut found = false
  for premise in option.premises {
    if premise[0] != search.target.expression[0] {
      continue
    }
    if !count_goal_bridge_scan(search, scan_limit) {
      return false
    }
    guard last_top_level_index(
        premise,
        search.profile.primary_anchor,
        profile=search.profile,
      )
      is Some(cut) else {
      return false
    }
    if premise[1:cut] != subject[:] {
      return false
    }
    found = true
  }
  found
}
