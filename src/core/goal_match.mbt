// Pattern unification, disjoint-variable filtering, and definition hole inference.

///|
fn goal_binding(
  subst : Array[(String, Array[String])],
  variable : String,
) -> Array[String]? {
  subst.search_by(item => item.0 == variable).map(i => subst[i].1)
}

///|
fn goal_has_adjacent_unbound_variables(rule : GoalRule) -> Bool {
  let pattern = rule.decl.expression
  for index in 1..<(pattern.length() - 1) {
    let left = pattern[index]
    let right = pattern[index + 1]
    if left != right &&
      rule.variables.any(variable => variable.0 == left) &&
      rule.variables.any(variable => variable.0 == right) &&
      !pattern[1:index].contains(left) &&
      !pattern[1:index].contains(right) {
      return true
    }
  }
  false
}

///|
fn match_goal(
  search : GoalSearch,
  rule : GoalRule,
  pattern : Array[String],
  value : Array[String],
  subst : Array[(String, Array[String])],
  typed~ : Bool = true,
  match_limit~ : Int32 = GOAL_PATTERN_LIMIT,
  binding_limit~ : Int32 = 4,
  accept? : (Array[(String, Array[String])]) -> Bool,
) -> Array[Array[(String, Array[String])]] {
  let found : Array[Array[(String, Array[String])]] = []
  let bindings = subst.copy()
  fn walk(pi : Int32, vi : Int32) -> Unit {
    if found.length() >= binding_limit || search.matches >= match_limit {
      return
    }
    search.matches += 1
    if pi == pattern.length() {
      if vi == value.length() && accept.map(f => f(bindings)).unwrap_or(true) {
        found.push(bindings.copy())
      }
      return
    }
    let token = pattern[pi]
    let variable = rule.variables.search_by(item => item.0 == token)
    if pi == 0 || variable is None {
      if vi < value.length() && value[vi] == token {
        walk(pi + 1, vi + 1)
      }
      return
    }
    let typecode = rule.variables[variable.unwrap()].1
    let is_syntax_type = typecode != search.target.expression[0] &&
      !search.non_syntax_types.contains(typecode)
    let has_grammar = typed && is_syntax_type
    if goal_binding(bindings, token) is Some(bound) {
      let end = vi + bound.length()
      if end <= value.length() && value[vi:end] == bound[:] {
        walk(pi + 1, end)
      }
      return
    }
    let first = if pi + 1 == pattern.length() { value.length() } else { vi + 1 }
    for end in first..<=value.length() {
      if pi + 1 < pattern.length() &&
        !rule.variables.any(variable => variable.0 == pattern[pi + 1]) &&
        (end == value.length() || value[end] != pattern[pi + 1]) {
        continue
      }
      let body = value[vi:end].to_owned()
      if has_grammar &&
        (
          !grammar_shape(search, typecode, body) ||
          !balanced_for_mode(body, search.bracket_mode)
        ) {
        continue
      }
      bindings.push((token, body))
      walk(pi + 1, end)
      ignore(bindings.pop())
      if found.length() >= binding_limit || search.matches >= match_limit {
        break
      }
    }
    if first > vi &&
      found.length() < binding_limit &&
      (!has_grammar || grammar_shape(search, typecode, [])) {
      bindings.push((token, []))
      walk(pi + 1, vi)
      ignore(bindings.pop())
    }
  }
  walk(0, 0)
  found
}

///|
fn goal_disjoint(
  search : GoalSearch,
  rule : GoalRule,
  subst : Array[(String, Array[String])],
) -> Bool {
  for pair in rule.decl.disjoint {
    let left = goal_binding(subst, pair.0).unwrap_or([])
    let right = goal_binding(subst, pair.1).unwrap_or([])
    for x in expr_variables_map(left, search.active_variables_map) {
      for y in expr_variables_map(right, search.active_variables_map) {
        if x == y || !has_disjoint_map(search.active_disjoint_map, x, y) {
          return false
        }
      }
    }
  }
  true
}

///|
fn goal_complete_bindings(
  search : GoalSearch,
  rule : GoalRule,
  subst : Array[(String, Array[String])],
  result : Array[Array[(String, Array[String])]],
  stack : Array[Array[String]],
  rule_limit~ : Int32 = GOAL_RULE_CHECK_LIMIT,
  match_limit~ : Int32 = GOAL_PATTERN_LIMIT,
) -> Unit {
  if result.length() >= 8 || search.matches >= match_limit {
    return
  }
  search.matches += 1
  // A conflict between bound variables cannot be repaired by filling more slots.
  if !goal_disjoint(search, rule, subst) {
    return
  }
  let variable = match
    rule.variables.search_by(pair => goal_binding(subst, pair.0) is None) {
    Some(index) => rule.variables[index]
    None => {
      if !result.any(previous => previous == subst) {
        result.push(subst)
      }
      return
    }
  }
  // Derive missing values from already available essential input before trying atoms.
  let essentials = rule.premises.filter(hyp => {
    hyp.kind == "$e" && hyp.expression.contains(variable.0)
  })
  fn bind_facts(
    facts : ArrayView[Array[String]],
    require_proof : Bool,
  ) -> Unit {
    for hyp in essentials {
      for fact in facts {
        if search.matches >= match_limit {
          return
        }
        if fact[0] != hyp.expression[0] ||
          (require_proof && !search.solved.contains(expr_key(fact))) {
          continue
        }
        for
          inferred in match_goal(
            search,
            rule,
            hyp.expression,
            fact,
            subst,
            match_limit~,
          ) {
          if goal_binding(inferred, variable.0) is Some(_) {
            goal_complete_bindings(
              search,
              rule,
              inferred,
              result,
              stack,
              rule_limit~,
              match_limit~,
            )
            if result.length() >= 8 {
              return
            }
          }
        }
      }
    }
  }
  bind_facts(search.binding_facts[:search.active_fact_count], false)
  if result.length() >= 8 || search.matches >= match_limit {
    return
  }
  for hyp in rule.premises {
    if !hyp.expression.contains(variable.0) {
      continue
    }
    for entry in stack {
      if entry[0] != hyp.expression[0] {
        continue
      }
      for
        inferred in match_goal(
          search,
          rule,
          hyp.expression,
          entry,
          subst,
          typed=false,
          match_limit~,
        ) {
        if goal_binding(inferred, variable.0) is Some(_) {
          goal_complete_bindings(
            search,
            rule,
            inferred,
            result,
            stack,
            rule_limit~,
            match_limit~,
          )
          if result.length() >= 8 {
            return
          }
        }
      }
    }
    if hyp.kind == "$e" {
      let inferred = goal_typed_definition_terms(
        search, rule, hyp, variable, subst, match_limit,
      )
      inferred.append(
        goal_definition_bindings(
          search,
          rule,
          hyp.expression,
          variable.0,
          subst,
          rule_limit~,
          match_limit~,
        ),
      )
      for body in inferred {
        let next = subst.copy()
        next.push((variable.0, body))
        goal_complete_bindings(
          search,
          rule,
          next,
          result,
          stack,
          rule_limit~,
          match_limit~,
        )
        if result.length() >= 8 {
          return
        }
      }
    }
  }
  // Derived facts may fill unused slots after active, stack and definition matches.
  let typed_side = !search.typed_definitions.is_empty() &&
    essentials.length() == 1 &&
    goal_is_type_assertion(search, essentials[0].expression)
  if essentials.length() > 1 || typed_side {
    bind_facts(search.binding_facts[search.active_fact_count:], typed_side)
    if result.length() >= 8 || search.matches >= match_limit {
      return
    }
  }
  let has_disjoint = rule.decl.disjoint.any(pair => {
    pair.0 == variable.0 || pair.1 == variable.0
  })
  let tried_keys : Map[String, Bool] = Map([])
  for
    candidate in goal_bridge_terms(
      search, rule, variable, subst, rule_limit, match_limit,
    ) {
    let next = subst.copy()
    next.push((variable.0, candidate))
    tried_keys[expr_key(candidate)] = true
    goal_complete_bindings(
      search,
      rule,
      next,
      result,
      stack,
      rule_limit~,
      match_limit~,
    )
    if result.length() >= 8 {
      return
    }
  }
  for candidate in search.context_terms.get(variable.1).unwrap_or([]) {
    if tried_keys.contains(expr_key(candidate)) {
      continue
    }
    tried_keys[expr_key(candidate)] = true
    let next = subst.copy()
    next.push((variable.0, candidate))
    if has_disjoint && !goal_disjoint(search, rule, next) {
      continue
    }
    goal_complete_bindings(
      search,
      rule,
      next,
      result,
      stack,
      rule_limit~,
      match_limit~,
    )
    if result.length() >= 8 {
      return
    }
  }
  if has_disjoint {
    // Allow disjoint active $f witnesses beyond the 2-item fallback cap when $d requires one.
    let mut extra : Int32 = 0
    for leaf in search.active {
      if leaf.kind != "$f" || leaf.expression[0] != variable.1 {
        continue
      }
      let body = leaf.expression[1:].to_owned()
      if tried_keys.contains(expr_key(body)) {
        continue
      }
      let next = subst.copy()
      next.push((variable.0, body))
      if !goal_disjoint(search, rule, next) {
        continue
      }
      goal_complete_bindings(
        search,
        rule,
        next,
        result,
        stack,
        rule_limit~,
        match_limit~,
      )
      extra += 1
      if result.length() >= 8 || extra >= 2 {
        return
      }
    }
  }
}

///|
fn goal_definition_bindings(
  search : GoalSearch,
  owner : GoalRule,
  pattern : Array[String],
  hole : String,
  subst : Array[(String, Array[String])],
  rule_limit~ : Int32 = GOAL_RULE_CHECK_LIMIT,
  match_limit~ : Int32 = GOAL_PATTERN_LIMIT,
) -> Array[Array[String]] {
  let result : Array[Array[String]] = []
  guard pattern.search(hole) is Some(position) else { return result }
  let prefix : Array[String] = []
  let suffix : Array[String] = []
  for i, token in pattern {
    if i == position {
      continue
    }
    let part = if i < position { prefix } else { suffix }
    if owner.variables.any(pair => pair.0 == token) {
      guard goal_binding(subst, token) is Some(value) else { return result }
      part.append(value)
    } else {
      part.push(token)
    }
  }
  let primary = search.profile.primary_anchor
  let equiv = search.profile.equivalence_anchor
  let has_primary = !prefix.contains(search.profile.judgment_exclusion) &&
    last_top_level_index(prefix, primary, profile=search.profile) is Some(_)
  if !prefix.contains(equiv) && !suffix.contains(equiv) && !has_primary {
    return result
  }
  let anchor = if has_primary { primary } else { equiv }
  let min_fixed = if anchor == primary { 3 } else { 4 }
  if prefix.length() + suffix.length() < min_fixed {
    return result
  }
  let key = expr_key(prefix) + "\n" + expr_key(suffix)
  if search.definitions.get(key) is Some(previous) {
    return previous
  }
  let forward = if anchor == primary { true } else { prefix.contains(anchor) }
  let mut tried = 0
  // Prefer a definition or a rule with a concrete side over generic identities.
  for rule in search.rules {
    if result.length() == 3 ||
      tried == 24 ||
      search.rule_checks >= rule_limit ||
      search.matches >= match_limit {
      break
    }
    let expression = rule.decl.expression
    if !rule.syntax || expression[0] != prefix[0] {
      continue
    }
    if anchor == equiv && rule.decl.kind != "$a" {
      continue
    }
    let split = match
      (if anchor == primary {
        last_top_level_index(expression, anchor, profile=search.profile)
      } else {
        expression.search(anchor)
      }) {
      Some(pos) => pos
      None => continue
    }
    let actual = if forward {
      prefix
    } else {
      let part = [prefix[0]]
      part.append(suffix)
      part
    }
    for cut in (split + 1)..<expression.length() {
      if result.length() == 3 ||
        tried == 24 ||
        search.rule_checks >= rule_limit ||
        search.matches >= match_limit {
        break
      }
      if anchor == equiv && cut != split + 1 {
        break
      }
      let fixed : Array[String] = if forward {
        expression[:cut].to_owned()
      } else {
        let part = [expression[0]]
        part.append(expression[split:])
        part
      }
      if fixed.any(token => {
          !rule.variables.any(pair => pair.0 == token) &&
          !actual.contains(token)
        }) {
        continue
      }
      if fixed.length() < min_fixed ||
        fixed.all(token => {
          token == anchor ||
          token == expression[0] ||
          token == "(" ||
          token == ")" ||
          rule.variables.any(pair => pair.0 == token)
        }) {
        continue
      }
      tried += 1
      count_goal_rule(search, rule)
      for binding in match_goal(search, rule, fixed, actual, [], match_limit~) {
        if binding.length() != rule.variables.length() ||
          !goal_disjoint(search, rule, binding) {
          continue
        }
        let subst : Map[String, Array[String]] = Map(binding)
        guard bounded_substitute(expression, subst, 128, search.target)
          is Ok(full) else {
          continue
        }
        let ending = full.length() - suffix.length()
        if prefix.length() < ending &&
          full[:prefix.length()] == prefix[:] &&
          full[ending:] == suffix[:] {
          let tokens = full[prefix.length():ending].to_owned()
          if !result.contains(tokens) {
            result.push(tokens)
            let closed_key = expr_key(full)
            if !search.closed.contains(closed_key) {
              search.closed[closed_key] = rule
            }
          }
        }
      }
    }
  }
  if search.rule_checks < rule_limit && search.matches < match_limit {
    search.definitions[key] = result
  }
  result
}
