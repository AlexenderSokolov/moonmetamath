// Goal-directed proof search, bounded forward elimination, and schema 1 plan export.

///|
fn goal_anchors_in_order(
  anchors : Array[String],
  expression : Array[String],
) -> Bool {
  let mut next = 0
  for token in expression {
    if next < anchors.length() && anchors[next] == token {
      next += 1
    }
  }
  next == anchors.length()
}

///|
fn goal_delimiter_depth_change(token : String) -> Int32 {
  match token {
    "(" | "[" | "{" => 1
    ")" | "]" | "}" => -1
    _ => 0
  }
}

///|
fn goal_token_depths(
  goal : Array[String],
  bracket_mode : Int32,
) -> Array[Int32] {
  if bracket_mode == 0 {
    return []
  }
  let mut depth = 0
  goal.map(token => {
    let before = depth
    depth += goal_delimiter_depth_change(token)
    before
  })
}

///|
fn goal_conclusion_anchors_in_order(
  search : GoalSearch,
  rule : GoalRule,
  goal : Array[String],
  depths : Array[Int32],
) -> Bool {
  let anchors = rule.anchors
  if anchors.length() <= 1 {
    return true
  }
  if depths.is_empty() ||
    rule.variables.any(pair => {
      pair.1 == search.target.expression[0] ||
      search.non_syntax_types.contains(pair.1)
    }) {
    return goal_anchors_in_order(anchors, goal)
  }
  // These calls match a conclusion with no prebindings. Each syntax
  // substitution has zero net delimiter depth and cannot move a literal.
  let mut next = 0
  let mut depth = 0
  for i, token in goal {
    if token == anchors[next] && depths[i] == depth {
      depth += goal_delimiter_depth_change(token)
      next += 1
      if next == anchors.length() {
        return true
      }
    }
  }
  false
}

///|
fn goal_search(session : MMSession) -> GoalSearch {
  let db = session.db
  let target = db.statements[session.target_index]
  let target_type = target.expression[0]
  let active = target.active_hypotheses.map(label => {
    db.statements[db.labels[label]]
  })
  let priority : Array[GoalRule] = []
  let front : Array[GoalRule] = []
  let late_syntax : Array[GoalRule] = []
  let tail_indices : Array[Int32] = []
  let non_syntax_types : Map[String, Bool] = Map([])
  for index in 0..<session.target_index {
    let decl = db.statements[index]
    if decl.kind != "$p" && decl.kind != "$a" {
      continue
    }
    if decl.hypotheses.length() > 32 || decl.expression.length() > 128 {
      continue
    }
    if checked_label(session, decl.label) is Err(_) {
      continue
    }
    let exact = decl.expression == target.expression
    if exact {
      if priority.length() < GOAL_RULE_LIMIT {
        if build_goal_rule(db, decl) is Some(rule) {
          if !rule.syntax {
            non_syntax_types[decl.expression[0]] = true
          }
          priority.push(rule)
        }
      }
      continue
    }
    let has_essential = decl.hypotheses.any(label => {
      db.statements[db.labels[label]].kind != "$f"
    })
    if has_essential {
      non_syntax_types[decl.expression[0]] = true
    }
    if front.length() < GOAL_FRONT_RULE_CAP {
      if build_goal_rule(db, decl) is Some(rule) {
        front.push(rule)
      }
    } else if !has_essential &&
      decl.expression[0] != target_type &&
      late_syntax.length() < GOAL_FRONT_RULE_CAP {
      if build_goal_rule(db, decl) is Some(rule) {
        late_syntax.push(rule)
      }
    } else {
      tail_indices.push(index)
    }
  }
  let selected : Array[GoalRule] = []
  selected.append(priority)
  let remaining_after_priority = (GOAL_RULE_LIMIT - selected.length()).max(0)
  // Always keep syntax formation rules declared beyond the front window while
  // reserving room for both foundational assertions and trailing recent lemmas.
  let syntax_keep = if tail_indices.is_empty() {
    late_syntax.length().min(remaining_after_priority)
  } else {
    late_syntax.length().min(remaining_after_priority / 2)
  }
  let non_syntax_budget = remaining_after_priority - syntax_keep
  let tail_reserve = if tail_indices.is_empty() {
    0
  } else {
    tail_indices.length().min(non_syntax_budget / 2)
  }
  let front_keep = front.length().min(non_syntax_budget - tail_reserve)
  selected.append(front[:front_keep])
  selected.append(late_syntax[:syntax_keep])
  let tail_budget = (GOAL_RULE_LIMIT - selected.length()).max(0)
  if tail_budget > 0 && !tail_indices.is_empty() {
    let start = (tail_indices.length() - tail_budget).max(0)
    for i in start..<tail_indices.length() {
      let decl = db.statements[tail_indices[i]]
      if build_goal_rule(db, decl) is Some(rule) {
        selected.push(rule)
      }
    }
  }
  let grammars : Map[String, Array[GoalRule]] = Map([])
  let short_facts : Array[Array[String]] = []
  let mut bracket_mode : Int32 = 2
  for rule in selected {
    let expression = rule.decl.expression
    if short_facts.length() < 32 &&
      rule.premises.is_empty() &&
      expression[0] == target_type &&
      expression.length() > 1 &&
      expression.length() <= 5 {
      let body = expression[1:].to_owned()
      if !short_facts.contains(body) {
        short_facts.push(body)
      }
    }
    if rule.syntax {
      let key = rule.decl.expression[0]
      let productions = grammars.get(key).unwrap_or([])
      productions.push(rule)
      grammars[key] = productions
      if key != target_type && bracket_mode > 0 {
        let body = rule.decl.expression[1:].to_owned()
        if bracket_mode == 2 && !strict_balanced_goal_body(body) {
          bracket_mode = if depth_balanced_goal_body(body) { 1 } else { 0 }
        } else if bracket_mode == 1 && !depth_balanced_goal_body(body) {
          bracket_mode = 0
        }
      }
    }
  }
  let profile = default_grammar_profile()
  let formula_grammar = active.any(hyp => {
    hyp.kind == "$f" && hyp.expression[0] != target_type
  })
  let context_terms = build_context_terms(
    target, active, grammars, bracket_mode,
  )
  let binding_facts = active
    .filter(hyp => hyp.kind == "$e")
    .map(hyp => hyp.expression)
  let search : GoalSearch = {
    rules: selected,
    active,
    binding_facts,
    active_fact_count: binding_facts.length(),
    short_facts,
    short_priority_tried: false,
    target,
    profile,
    visiting: Map([]),
    solved: Map([]),
    alternatives: Map([]),
    syntax_failed: Map([]),
    failed: Map([]),
    grammars,
    non_syntax_types,
    bracket_mode,
    formula_grammar,
    closed: Map([]),
    expanded_states: Map([]),
    inspected: Map([]),
    rule_checks: 0,
    expanded: 0,
    expansion_limit: 1536,
    matches: 0,
    root_alternatives: [],
    definitions: Map([]),
    bridge_equations: [],
    typed_definitions: [],
    bridge_scans: 0,
    bridge_previews: 0,
    bridge_cutoffs: 0,
    context_terms,
    active_variables_map: session_active_variables_map(session),
    active_disjoint_map: session_active_disjoint_map(session),
    one_hop_rules: goal_one_hop_rules(selected, target_type),
    one_hop_priorities: Map([]),
    one_hop_checks: 0,
    one_hop_matches: 0,
  }
  collect_goal_equation_witnesses(search)
  seed_forward_eliminations(search)
  collect_goal_typed_definitions(search)
  search
}

///|
fn goal_has_span(
  search : GoalSearch,
  expression : ArrayView[String],
  body : ArrayView[String],
  match_limit~ : Int32 = GOAL_PATTERN_LIMIT,
) -> Bool {
  for start in 0..<=(expression.length() - body.length()) {
    let mut offset = 0
    while offset < body.length() {
      if search.matches >= match_limit {
        return false
      }
      search.matches += 1
      if expression[start + offset] != body[offset] {
        break
      }
      offset += 1
    }
    if offset == body.length() {
      return true
    }
  }
  false
}

///|
fn seed_forward_eliminations(search : GoalSearch) -> Unit {
  let target_type = search.target.expression[0]
  let frontier : Array[(Array[String], Array[String])] = []
  let known : Map[String, Bool] = Map([])
  for leaf in search.active {
    if frontier.length() >= 24 {
      break
    }
    if leaf.kind == "$e" &&
      leaf.expression.length() <= 128 &&
      leaf.expression[0] == target_type {
      let key = expr_key(leaf.expression)
      if !known.contains(key) {
        known[key] = true
        frontier.push((leaf.expression, [leaf.label]))
      }
    }
  }
  if frontier.is_empty() {
    return
  }
  let body = search.target.expression[1:]
  let operators : Map[String, Bool] = Map([])
  for token in body {
    if !search.active_variables_map.contains(token) &&
      !["(", ")", "[", "]", "{", "}"].contains(token) {
      operators[token] = true
    }
  }
  let forward_rules : Array[(GoalRule, MMDecl, Array[String], Int32)] = []
  for rule in search.rules {
    if rule.syntax || rule.decl.expression[0] != target_type {
      continue
    }
    let mut e_hyp : MMDecl? = None
    let mut e_count : Int32 = 0
    for hyp in rule.premises {
      if hyp.kind == "$e" {
        e_count += 1
        e_hyp = Some(hyp)
      }
    }
    if e_count != 1 {
      continue
    }
    let hyp = e_hyp.unwrap()
    if hyp.expression[0] != target_type {
      continue
    }
    if !rule.variables.all(pair => hyp.expression.contains(pair.0)) {
      continue
    }
    let hyp_anchors = hyp.expression.filter(token => {
      !rule.variables.any(pair => pair.0 == token)
    })
    let score = rule.anchors.filter(token => operators.contains(token)).length()
    forward_rules.push((rule, hyp, hyp_anchors, score))
  }
  if forward_rules.is_empty() {
    return
  }
  if body.length() >= 3 {
    forward_rules.sort_by((left, right) => {
      let difference = right.3 - left.3
      if difference == 0 {
        left.0.decl.order - right.0.decl.order
      } else {
        difference
      }
    })
  }
  let anchor = search.profile.primary_anchor
  let saved_limit = search.expansion_limit
  let seed_expansion_cap = (search.expanded + 192).min(saved_limit)
  search.expansion_limit = seed_expansion_cap
  let mut derived : Int32 = 0
  let mut checks : Int32 = 0
  let mut current = frontier
  for _round in 0..<3 {
    if current.is_empty() ||
      derived >= 24 ||
      checks >= 512 ||
      search.expanded >= seed_expansion_cap ||
      search.expanded_states.length() >= 64 {
      break
    }
    let next_frontier : Array[(Array[String], Array[String])] = []
    for item in current {
      if derived >= 24 ||
        checks >= 512 ||
        search.expanded >= seed_expansion_cap ||
        search.expanded_states.length() >= 64 {
        break
      }
      let (fact, fact_proof) = item
      let fact_has_anchor = fact.contains(anchor)
      for entry in forward_rules {
        if derived >= 24 ||
          checks >= 512 ||
          search.expanded >= seed_expansion_cap ||
          search.expanded_states.length() >= 64 ||
          search.rule_checks >= GOAL_RULE_CHECK_LIMIT ||
          search.matches >= GOAL_PATTERN_LIMIT {
          break
        }
        let (rule, hyp, hyp_anchors, _) = entry
        if !goal_anchors_in_order(hyp_anchors, fact) {
          continue
        }
        checks += 1
        count_goal_rule(search, rule)
        let matches = match_goal(search, rule, hyp.expression, fact, [])
        for binding in matches {
          if binding.length() != rule.variables.length() ||
            !goal_disjoint(search, rule, binding) {
            continue
          }
          let subst : Map[String, Array[String]] = Map(binding)
          guard bounded_substitute(
              rule.decl.expression,
              subst,
              128,
              search.target,
            )
            is Ok(conclusion) else {
            continue
          }
          if conclusion.is_empty() || conclusion[0] != target_type {
            continue
          }
          let shrinks = conclusion.length() < fact.length()
          let typing_extract = search.formula_grammar &&
            conclusion.length() <= fact.length() &&
            !fact_has_anchor &&
            conclusion.contains(anchor)
          if !shrinks && !typing_extract {
            if body.length() < 3 ||
              conclusion.length() <= body.length() + 1 ||
              conclusion.length() > fact.length() ||
              !goal_has_span(search, conclusion[1:], body) ||
              goal_has_span(search, fact[1:], body) ||
              search.matches >= GOAL_PATTERN_LIMIT {
              continue
            }
          }
          let key = expr_key(conclusion)
          if known.contains(key) {
            continue
          }
          let labels : Array[String] = []
          let mut ready = true
          for prem in rule.premises {
            if prem.kind == "$e" {
              if fact_proof.length() > 64 - labels.length() {
                ready = false
                break
              }
              labels.append(fact_proof)
            } else {
              if search.expanded >= seed_expansion_cap ||
                search.expanded_states.length() >= 64 {
                ready = false
                break
              }
              let body = goal_binding(binding, prem.expression[1]).unwrap_or([])
              let required = [prem.expression[0]]
              required.append(body)
              let (subproof, _) = goal_syntax_step(search, required, 6)
              match subproof {
                Some(proof) if proof.length() <= 64 - labels.length() =>
                  labels.append(proof)
                _ => {
                  ready = false
                  break
                }
              }
            }
          }
          if ready && labels.length() < 64 {
            labels.push(rule.decl.label)
            known[key] = true
            search.solved[key] = labels
            search.binding_facts.push(conclusion)
            next_frontier.push((conclusion, labels))
            derived += 1
            if derived >= 24 {
              break
            }
          }
        }
      }
    }
    current = next_frontier
  }
  search.expansion_limit = saved_limit
}

///|
fn open_goal_state(search : GoalSearch, key : String) -> Bool {
  if search.expanded >= search.expansion_limit {
    return false
  }
  if !search.expanded_states.contains(key) {
    if search.expanded_states.length() == GOAL_STATE_LIMIT {
      return false
    }
    search.expanded_states[key] = true
  }
  search.expanded += 1
  true
}

///|
fn goal_optional_visit_limit(search : GoalSearch) -> Int32 {
  let visits = (search.expansion_limit - search.expanded) / 4
  let states = (GOAL_STATE_LIMIT - search.expanded_states.length()) / 4
  search.expanded + visits.min(states)
}

///|
fn goal_syntax_binding_proof(
  search : GoalSearch,
  rule : GoalRule,
  binding : Array[(String, Array[String])],
  depth : Int32,
  rule_limit : Int32,
  match_limit : Int32,
) -> (Array[String]?, Bool) {
  if binding.length() != rule.variables.length() ||
    !goal_disjoint(search, rule, binding) {
    return (None, true)
  }
  let labels : Array[String] = []
  let mut complete = true
  for hyp in rule.premises {
    let body = goal_binding(binding, hyp.expression[1]).unwrap_or([])
    let required = [hyp.expression[0]]
    required.append(body)
    let (subproof, sub_complete) = goal_syntax_step(
      search,
      required,
      depth - 1,
      rule_limit~,
      match_limit~,
    )
    if !sub_complete {
      complete = false
    }
    match subproof {
      Some(proof) if proof.length() <= 128 - labels.length() =>
        labels.append(proof)
      _ => return (None, complete)
    }
  }
  labels.push(rule.decl.label)
  (Some(labels), complete)
}

///|
fn goal_prove_syntax_split(
  search : GoalSearch,
  rule : GoalRule,
  goal : Array[String],
  depth : Int32,
  rule_limit : Int32,
  match_limit : Int32,
) -> (Array[String]?, Bool) {
  let saved_limit = search.expansion_limit
  let visit_limit = goal_optional_visit_limit(search)
  let rule_limit = search.rule_checks + (rule_limit - search.rule_checks) / 4
  let match_limit = search.matches + (match_limit - search.matches) / 4
  if search.expanded >= visit_limit ||
    search.rule_checks >= rule_limit ||
    search.matches >= match_limit {
    return (None, false)
  }
  search.expansion_limit = visit_limit
  let mut result : Array[String]? = None
  let mut complete = true
  let mut already_tried = 4
  // Reject unproved partitions before they occupy a matcher slot.
  ignore(
    match_goal(
      search,
      rule,
      rule.decl.expression,
      goal,
      [],
      match_limit~,
      binding_limit=1,
      accept=binding => {
        if already_tried > 0 {
          already_tried -= 1
          return false
        }
        let (proof, sub_complete) = goal_syntax_binding_proof(
          search, rule, binding, depth, rule_limit, match_limit,
        )
        if !sub_complete {
          complete = false
        }
        result = proof
        proof is Some(_)
      },
    ),
  )
  search.expansion_limit = saved_limit
  let complete = complete &&
    search.rule_checks < rule_limit &&
    search.matches < match_limit &&
    search.expanded < visit_limit
  (result, complete)
}

///|
fn goal_syntax_step(
  search : GoalSearch,
  goal : Array[String],
  depth : Int32,
  rule_limit~ : Int32 = GOAL_RULE_CHECK_LIMIT,
  match_limit~ : Int32 = GOAL_PATTERN_LIMIT,
) -> (Array[String]?, Bool) {
  for leaf in search.active {
    if leaf.expression == goal {
      return (Some([leaf.label]), true)
    }
  }
  let key = expr_key(goal)
  if search.solved.get(key) is Some(proof) {
    return (Some(proof), true)
  }
  if depth == 0 {
    return (None, true)
  }
  if search.rule_checks >= rule_limit ||
    search.matches >= match_limit ||
    search.expanded >= search.expansion_limit {
    return (None, false)
  }
  let bounded_key = key + "\n" + depth.to_string()
  if search.syntax_failed.contains(bounded_key) {
    return (None, true)
  }
  if search.visiting.contains(key) {
    return (None, false)
  }
  if !open_goal_state(search, key) {
    return (None, false)
  }
  search.visiting[key] = true
  let mut result : Array[String]? = None
  let mut complete = true
  let split_rules : Array[GoalRule] = []
  let rules = search.grammars.get(goal[0]).unwrap_or([])
  let depths = goal_token_depths(goal, search.bracket_mode)
  let preferred = search.closed.get(key)
  let start = if preferred is Some(_) { -1 } else { 0 }
  for index in start..<rules.length() {
    let rule = if index < 0 { preferred.unwrap() } else { rules[index] }
    if search.rule_checks >= rule_limit || search.matches >= match_limit {
      complete = false
      break
    }
    if !rule.syntax ||
      rule.decl.expression[0] != goal[0] ||
      !goal_conclusion_anchors_in_order(search, rule, goal, depths) {
      continue
    }
    count_goal_rule(search, rule)
    let matches = match_goal(
      search,
      rule,
      rule.decl.expression,
      goal,
      [],
      match_limit~,
    )
    if search.matches >= match_limit {
      complete = false
    }
    for binding in matches {
      let (proof, sub_complete) = goal_syntax_binding_proof(
        search, rule, binding, depth, rule_limit, match_limit,
      )
      if !sub_complete {
        complete = false
      }
      if proof is Some(labels) {
        result = proof
        search.solved[key] = labels
        break
      }
    }
    if result is Some(_) {
      break
    }
    if matches.length() == 4 && goal_has_adjacent_unbound_variables(rule) {
      split_rules.push(rule)
    }
  }
  // Give every ordinary rule the original budget before extending any split.
  if result is None {
    for rule in split_rules {
      if search.rule_checks >= rule_limit ||
        search.matches >= match_limit ||
        search.expanded >= search.expansion_limit {
        complete = false
        break
      }
      let (proof, sub_complete) = goal_prove_syntax_split(
        search, rule, goal, depth, rule_limit, match_limit,
      )
      if !sub_complete {
        complete = false
      }
      if proof is Some(labels) {
        result = proof
        search.solved[key] = labels
        break
      }
    }
  }
  search.visiting.remove(key)
  if result is None && complete && search.expanded < search.expansion_limit {
    search.syntax_failed[bounded_key] = true
  }
  (result, complete)
}

///|
fn goal_alternatives(
  search : GoalSearch,
  goal : Array[String],
  stack : Array[Array[String]],
  rule_limit~ : Int32 = GOAL_RULE_CHECK_LIMIT,
  match_limit~ : Int32 = GOAL_PATTERN_LIMIT,
) -> Array[GoalAlternative] {
  let options : Array[GoalAlternative] = []
  let depths = goal_token_depths(goal, search.bracket_mode)
  // Prefer rules with concrete conclusions and already available essential inputs.
  for rule in search.rules {
    if search.rule_checks >= rule_limit || search.matches >= match_limit {
      break
    }
    if rule.decl.expression[0] != goal[0] ||
      !goal_conclusion_anchors_in_order(search, rule, goal, depths) {
      continue
    }
    count_goal_rule(search, rule)
    let matches = match_goal(
      search,
      rule,
      rule.decl.expression,
      goal,
      [],
      match_limit~,
    )
    for base in matches {
      let complete : Array[Array[(String, Array[String])]] = []
      goal_complete_bindings(
        search,
        rule,
        base,
        complete,
        stack,
        rule_limit~,
        match_limit~,
      )
      for binding in complete {
        if !goal_disjoint(search, rule, binding) {
          continue
        }
        let mut cost = -rule.anchors.length() * 12
        let premises : Array[Array[String]] = []
        let essential : Array[Array[String]] = []
        let subst : Map[String, Array[String]] = Map(binding)
        let mut valid = true
        for hyp in rule.premises {
          match bounded_substitute(hyp.expression, subst, 128, search.target) {
            Err(_) => {
              valid = false
              break
            }
            Ok(expression) => {
              if hyp.kind == "$e" {
                essential.push(expression)
              }
              if stack.contains(expression) {
                cost -= 20
              } else if hyp.kind == "$f" {
                let grammar = !search.formula_grammar ||
                  expression[0] == search.target.expression[0] ||
                  search.non_syntax_types.contains(expression[0]) ||
                  grammar_shape(
                    search,
                    expression[0],
                    expression[1:].to_owned(),
                  )
                cost += if grammar { expression.length() / 3 } else { 1000 }
              } else if search.active.any(item => item.expression == expression) ||
                search.solved.contains(expr_key(expression)) {
                cost -= if premises.contains(expression) { 0 } else { 32 }
              } else {
                cost += 22 +
                  expression.length() +
                  3 * (expression.length() - goal.length()).max(0)
              }
              premises.push(expression)
            }
          }
        }
        if valid && !(stack.is_empty() && premises.contains(goal)) {
          options.push({
            label: rule.decl.label,
            premises,
            essential,
            cost,
            order: rule.decl.order,
          })
        }
      }
    }
  }
  if !search.closed.is_empty() {
    let scores : Map[String, Int32] = Map([])
    for option in options {
      for premise in option.premises {
        if premise[0] != search.target.expression[0] {
          continue
        }
        let key = expr_key(premise)
        let adjustment = match scores.get(key) {
          Some(value) => value
          None => {
            let value = match search.closed.get(key) {
              Some(rule) => if rule.decl.kind == "$a" { 200 } else { 40 }
              None => 0
            }
            scores[key] = value
            value
          }
        }
        option.cost -= adjustment
      }
    }
  }
  options.sort_by((left, right) => {
    let difference = left.cost - right.cost
    if difference == 0 {
      left.order - right.order
    } else {
      difference
    }
  })
  let deduped : Array[GoalAlternative] = []
  let seen_premises : Map[String, Bool] = Map([])
  for option in options {
    let signature = option.premises.map(expr_key).join("\n")
    if !seen_premises.contains(signature) {
      seen_premises[signature] = true
      deduped.push(option)
    }
  }
  deduped
}

///|
fn goal_short_fact_priority(
  search : GoalSearch,
  goal : Array[String],
  options : Array[GoalAlternative],
) -> (Int32?, Bool) {
  if search.short_facts.is_empty() || goal.length() <= 1 {
    return (None, false)
  }
  // Reserve most of the remaining work for the ordinary branches.
  let rule_limit = search.rule_checks +
    ((GOAL_RULE_CHECK_LIMIT - search.rule_checks) / 4).min(512)
  let match_limit = search.matches +
    ((GOAL_PATTERN_LIMIT - search.matches) / 4).min(4096)
  let body = goal[1:]
  for index, option in options {
    if search.rule_checks >= rule_limit || search.matches >= match_limit {
      return (None, true)
    }
    // The option's rule is already in inspected, but this is another check.
    search.rule_checks += 1
    let proof_premises = option.premises.filter(premise => premise[0] == goal[0])
    if proof_premises.length() != 1 {
      continue
    }
    let extension = proof_premises[0][1:]
    let extra = extension.length() - body.length()
    if extra < 2 || extra > 8 {
      continue
    }
    for offset in 0..<=extra {
      let end = offset + body.length()
      if goal_has_span(search, extension[offset:end], body, match_limit~) &&
        search.short_facts.any(fact => {
          goal_has_span(search, extension[:offset], fact[:], match_limit~) ||
          goal_has_span(search, extension[end:], fact[:], match_limit~)
        }) {
        return (Some(index), false)
      }
    }
  }
  (None, search.matches >= match_limit)
}

///|
fn find_goal_proof_step(
  search : GoalSearch,
  goal : Array[String],
  stack : Array[Array[String]],
  depth : Int32,
  root~ : Bool = false,
  rule_limit~ : Int32 = GOAL_RULE_CHECK_LIMIT,
  match_limit~ : Int32 = GOAL_PATTERN_LIMIT,
) -> (Array[String]?, Bool) {
  if stack == [goal] {
    return (Some([]), true)
  }
  let key = expr_key(goal)
  let mut syntax_complete = true
  if stack.is_empty() {
    for active in search.active {
      if active.expression == goal {
        return (Some([active.label]), true)
      }
    }
    if search.solved.get(key) is Some(proof) {
      return (Some(proof), true)
    }
    let syntax_depth = if search.formula_grammar {
      (depth + 2).min(8)
    } else {
      depth
    }
    if goal.length() > 0 && goal[0] != search.target.expression[0] {
      return goal_syntax_step(
        search,
        goal,
        syntax_depth,
        rule_limit~,
        match_limit~,
      )
    }
    if search.formula_grammar && !root && goal.length() > 0 {
      let (proof, sub_complete) = goal_syntax_step(
        search,
        goal,
        syntax_depth,
        rule_limit~,
        match_limit~,
      )
      if proof is Some(_) {
        return (proof, true)
      }
      syntax_complete = sub_complete
    }
  }
  if depth == 0 || goal.is_empty() || goal.length() > 128 {
    if depth == 0 &&
      !root &&
      stack.is_empty() &&
      search.formula_grammar &&
      goal.length() <= 128 {
      let (proof, complete) = goal_close_typed_reflexive(
        search, goal, rule_limit, match_limit,
      )
      return (proof, complete && syntax_complete)
    }
    return (None, syntax_complete)
  }
  if search.expanded >= search.expansion_limit {
    return (None, false)
  }
  let options_key = stack_key(goal, stack)
  let state_key = if stack.is_empty() { key } else { options_key }
  if search.visiting.contains(state_key) {
    return (None, false)
  }
  let failure_key = key + "\n" + depth.to_string()
  if stack.is_empty() && search.failed.contains(failure_key) {
    return (None, true)
  }
  if !open_goal_state(search, state_key) {
    return (None, false)
  }
  search.visiting[state_key] = true
  let mut complete = syntax_complete
  let bridge_cutoffs = search.bridge_cutoffs
  let options = match search.alternatives.get(options_key) {
    Some(value) => value
    None => {
      let value = goal_alternatives(
        search,
        goal,
        stack,
        rule_limit~,
        match_limit~,
      )
      if search.rule_checks < rule_limit &&
        search.matches < match_limit &&
        search.bridge_cutoffs == bridge_cutoffs {
        search.alternatives[options_key] = value
      } else {
        complete = false
      }
      value
    }
  }
  if root {
    search.root_alternatives = options[:options.length().min(8)].to_owned()
  }
  let mut found : Array[String]? = None
  let ordered : Array[GoalAlternative] = []
  let deferred : Array[GoalAlternative] = []
  let seen_labels : Map[String, Int32] = Map([])
  for option in options {
    let count = seen_labels.get(option.label).unwrap_or(0)
    if count >= (if search.formula_grammar { 3 } else { 1 }) {
      deferred.push(option)
    } else {
      seen_labels[option.label] = count + 1
      ordered.push(option)
    }
  }
  ordered.append(deferred)
  let ordered = goal_judgment_priority(
    search, goal, ordered, stack, depth, rule_limit, match_limit,
  )
  let width = if root { 64 } else if search.formula_grammar { 8 } else { 20 }
  let (preferred, priority_limited) = if root &&
    stack.is_empty() &&
    depth == 3 &&
    search.formula_grammar &&
    !search.short_priority_tried {
    search.short_priority_tried = true
    goal_short_fact_priority(search, goal, ordered)
  } else if !root &&
    search.formula_grammar &&
    stack.is_empty() &&
    depth >= 2 &&
    rule_limit == GOAL_RULE_CHECK_LIMIT &&
    match_limit == GOAL_PATTERN_LIMIT {
    goal_one_hop_priority(search, goal, ordered, width)
  } else {
    (None, false)
  }
  if preferred is Some(index) {
    let option = ordered[index]
    let mut position = index
    while position > 0 {
      ordered[position] = ordered[position - 1]
      position -= 1
    }
    ordered[0] = option
  }
  if priority_limited ||
    search.rule_checks >= rule_limit ||
    search.matches >= match_limit {
    complete = false
  }
  let allowance = if search.formula_grammar {
    10 + depth * 3
  } else {
    20 + depth * 2
  }
  let saved_limit = search.expansion_limit
  for index, option in ordered[:ordered.length().min(width)] {
    if root {
      search.expansion_limit = (search.expanded + allowance).min(saved_limit)
    }
    let child_depth = if root && index == 0 && preferred is Some(_) {
      4
    } else {
      depth - 1
    }
    let labels : Array[String] = []
    let mut consumed = 0
    let mut valid = true
    if search.formula_grammar && stack.is_empty() {
      // Solve provability premises before assembling the ordered label sequence.
      // Type derivations often recur across alternatives even when a premise fails.
      for premise in option.premises {
        if premise[0] == search.target.expression[0] {
          let (pre_proof, pre_complete) = find_goal_proof_step(
            search,
            premise,
            [],
            child_depth,
            rule_limit~,
            match_limit~,
          )
          if !pre_complete {
            complete = false
          }
          if pre_proof is None {
            valid = false
            break
          }
        }
      }
    }
    for premise in option.premises {
      if !valid {
        break
      }
      if consumed < stack.length() && stack[consumed] == premise {
        consumed += 1
        continue
      }
      let remaining = stack[consumed:].to_owned()
      let (sub_proof, sub_complete) = find_goal_proof_step(
        search,
        premise,
        remaining,
        child_depth,
        rule_limit~,
        match_limit~,
      )
      if !sub_complete {
        complete = false
      }
      match sub_proof {
        None => {
          valid = false
          break
        }
        Some(proof) => {
          if proof.length() > 256 - labels.length() {
            valid = false
            break
          }
          labels.append(proof)
          consumed = stack.length()
        }
      }
    }
    if root {
      search.expansion_limit = saved_limit
    }
    if valid && consumed == stack.length() {
      labels.push(option.label)
      found = Some(labels)
      if stack.is_empty() {
        search.solved[key] = labels
      }
      break
    }
    if search.expanded >= search.expansion_limit {
      complete = false
      break
    }
  }
  search.visiting.remove(state_key)
  complete = complete && search.bridge_cutoffs == bridge_cutoffs
  if stack.is_empty() &&
    found is None &&
    complete &&
    search.expanded < search.expansion_limit {
    search.failed[failure_key] = true
  }
  (found, complete)
}

///|
fn find_goal_proof(
  search : GoalSearch,
  goal : Array[String],
  stack : Array[Array[String]],
  depth : Int32,
  root~ : Bool = false,
) -> Array[String]? {
  find_goal_proof_step(search, goal, stack, depth, root~).0
}

///|
fn exact_summary_stack(summary : RepairStackSummary?) -> Array[Array[String]]? {
  guard summary is Some(value) else { return None }
  guard value.depth == value.entries.length() else { return None }
  guard value.entries.all(entry => !entry.truncated) else { return None }
  Some(value.entries.map(entry => entry.tokens))
}

///|
fn goal_checkpoint_suffix(
  repair : MMRepair,
  labels : Array[String],
) -> Array[String]? {
  guard repair.mode is Search(_) else { return None }
  let accepted = repair.session.labels
  if repair.checkpoint != Some(0) || accepted.length() != repair_batch_limit {
    return None
  }
  goal_suffix_after_prefix(labels, accepted)
}

///|
fn goal_suffix_after_prefix(
  labels : Array[String],
  accepted : Array[String],
) -> Array[String]? {
  if labels.length() <= accepted.length() ||
    labels[:accepted.length()] != accepted[:] {
    return None
  }
  Some(labels[accepted.length():].to_owned())
}

///|
fn goal_remaining_labels(repair : MMRepair) -> Int32 {
  let work = repair_work_limit - repair.work
  let batches = repair_batch_limit * (repair_search_round_limit - repair.rounds)
  let operations = repair.session.limits.max_operations -
    repair.session.operations
  work.min(batches).min(operations)
}

///|
fn goal_can_cache_empty_proof(limits : Limits) -> Bool {
  // Planning does not simulate the executor's peak stack or retained tokens.
  let defaults = default_limits()
  limits.max_stack_items >= defaults.max_stack_items &&
  limits.max_expression_tokens >= defaults.max_expression_tokens &&
  limits.max_tokens >= defaults.max_tokens
}

///|
fn goal_cached_continuation(repair : MMRepair) -> Array[String]? {
  guard repair.mode is Search(state) &&
    state.empty_goal_proof is Some(proof) &&
    !repair.session.labels.is_empty() &&
    goal_suffix_after_prefix(proof, repair.session.labels) is Some(suffix) &&
    suffix.length() <= goal_remaining_labels(repair) else {
    return None
  }
  Some(suffix[:suffix.length().min(repair_batch_limit)].to_owned())
}

///|
fn goal_plan_candidate(
  labels : Array[String],
  base : String,
  path_id : String?,
) -> Json {
  let fields = [("base", jstring(base)), ("labels", jstrings(labels))]
  if path_id is Some(id) {
    fields.push(("path_id", jstring(id)))
  }
  jobject(fields)
}

///|
fn goal_plan_response(
  repair : MMRepair,
  candidates : Array[Json],
  hints : Array[Json],
  search : GoalSearch?,
) -> Json {
  let (inspected, checks, states, visits, matches) = match search {
    Some(search) =>
      (
        search.inspected.length(),
        search.rule_checks,
        search.expanded_states.length(),
        search.expanded,
        search.matches,
      )
    None => (0, 0, 0, 0, 0)
  }
  jobject([
    ("candidates", Json::array(candidates)),
    ("subgoals", Json::array(hints)),
    ("inspected_rules", jnumber(inspected)),
    ("rule_checks", jnumber(checks)),
    ("expanded_goals", jnumber(states)),
    ("goal_visits", jnumber(visits)),
    ("pattern_steps", jnumber(matches)),
    (
      "finish_reason",
      repair_optional_string(repair_finish_reason(repair.session)),
    ),
  ])
}

///|
fn goal_plan_json(repair : MMRepair) -> Json {
  if goal_cached_continuation(repair) is Some(labels) {
    return goal_plan_response(
      repair,
      [goal_plan_candidate(labels, "current", None)],
      [],
      None,
    )
  }
  let search = goal_search(repair.session)
  let bases : Array[(String?, String, Array[Array[String]])] = []
  match repair.mode {
    Paired(paired) => {
      let known = paired_bases(paired.paths)
      let seen : Map[String, Bool] = Map([])
      for path in paired.paths {
        let current = paired_base_id(known, path, "current")
        if !seen.contains(current) {
          seen[current] = true
          bases.push((Some(path.id), "current", path.session.stack))
        }
        if exact_summary_stack(path.checkpoint_stack) is Some(stack) {
          let checkpoint = paired_base_id(known, path, "checkpoint")
          if !seen.contains(checkpoint) {
            seen[checkpoint] = true
            bases.push((Some(path.id), "checkpoint", stack))
          }
        }
      }
    }
    Search(search_state) => {
      bases.push((None, "current", repair.session.stack))
      if exact_summary_stack(search_state.checkpoint_stack) is Some(stack) {
        bases.push((None, "checkpoint", stack))
      }
    }
    Linear => bases.push((None, "current", repair.session.stack))
  }
  let candidates : Array[Json] = []
  let hints : Array[Json] = []
  let mut labels_left = repair_batch_limit
  let goal = search.target.expression
  let depths = if search.formula_grammar {
    [3, 5, 8]
  } else {
    [2, 3, 4, 5, 6, 7, 8]
  }
  let total_bases = bases.length()
  let depth_count = depths.length()
  for base_index, item in bases {
    let (path_id, base, stack) = item
    if candidates.length() == 2 || labels_left == 0 {
      break
    }
    let base_limit = (base_index + 1) * 1536 / total_bases
    search.expansion_limit = base_limit
    let mut found : Array[String]? = None
    for depth_index, depth in depths {
      let remaining_budget = base_limit - search.expanded
      if remaining_budget <= 0 {
        break
      }
      let depth_limit = if depth_index + 1 == depth_count {
        base_limit
      } else {
        let share = remaining_budget / (depth_count - depth_index)
        (search.expanded + share.max(1)).min(base_limit)
      }
      search.expansion_limit = depth_limit
      found = find_goal_proof(search, goal, stack, depth, root=true)
      search.expansion_limit = base_limit
      if found is Some(_) {
        break
      }
    }
    for option in search.root_alternatives {
      if hints.length() == 8 {
        break
      }
      if option.premises.any(premise => premise.length() > 64) {
        continue
      }
      let hint = jobject([
        ("rule", jstring(option.label)),
        ("premises", Json::array(option.premises.map(jstrings))),
      ])
      if !hints.contains(hint) {
        hints.push(hint)
      }
    }
    if found is Some(labels) && !labels.is_empty() {
      if base == "current" &&
        stack.is_empty() &&
        repair.session.labels.is_empty() &&
        repair.mode is Search(state) &&
        labels.length() > repair_batch_limit &&
        labels.length() <= goal_remaining_labels(repair) &&
        goal_can_cache_empty_proof(repair.session.limits) {
        state.empty_goal_proof = Some(labels)
      }
      let (base, labels) = if candidates.is_empty() &&
        base == "checkpoint" &&
        stack.is_empty() {
        // These labels have already been accepted on the current session.
        match goal_checkpoint_suffix(repair, labels) {
          Some(suffix) => ("current", suffix)
          None => (base, labels)
        }
      } else {
        (base, labels)
      }
      let used = labels.length().min(labels_left)
      candidates.push(
        goal_plan_candidate(labels[:used].to_owned(), base, path_id),
      )
      labels_left -= used
    }
  }
  goal_plan_response(repair, candidates, hints, Some(search))
}
