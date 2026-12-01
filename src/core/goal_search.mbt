///|
priv struct GrammarProfile {
  primary_anchor : String
  equivalence_anchor : String
}

///|
fn default_grammar_profile() -> GrammarProfile {
  { primary_anchor: ":", equivalence_anchor: "<->", }
}

///|
fn expr_key(expr : Array[String]) -> String {
  // Metamath tokens are printable ASCII excluding whitespace, so space-joined
  // strings are injective and avoid JSON array serialization in hot loops.
  expr.join(" ")
}

///|
fn stack_key(goal : Array[String], stack : Array[Array[String]]) -> String {
  let parts : Array[String] = [expr_key(goal), stack.length().to_string()]
  for entry in stack {
    parts.push(expr_key(entry))
  }
  parts.join("\n")
}

///|
priv struct GoalRule {
  decl : MMDecl
  premises : Array[MMDecl]
  variables : Array[(String, String)]
  anchors : Array[String]
  syntax : Bool
}

///|
priv struct GoalAlternative {
  label : String
  premises : Array[Array[String]]
  mut cost : Int32
  order : Int32
}

///|
priv struct GoalSearch {
  rules : Array[GoalRule]
  active : Array[MMDecl]
  target : MMDecl
  profile : GrammarProfile
  visiting : Map[String, Bool]
  solved : Map[String, Array[String]]
  alternatives : Map[String, Array[GoalAlternative]]
  syntax_failed : Map[String, Bool]
  failed : Map[String, Bool]
  grammars : Map[String, Array[GoalRule]]
  non_syntax_types : Map[String, Bool]
  bracket_mode : Int32
  formula_grammar : Bool
  closed : Map[String, GoalRule]
  expanded_states : Map[String, Bool]
  inspected : Map[String, Bool]
  mut rule_checks : Int32
  mut expanded : Int32
  mut expansion_limit : Int32
  mut matches : Int32
  mut root_alternatives : Array[GoalAlternative]
  definitions : Map[String, Array[Array[String]]]
}

///|
const GOAL_PATTERN_LIMIT : Int32 = 131072

///|
const GOAL_RULE_CHECK_LIMIT : Int32 = 16384

///|
const GOAL_RULE_LIMIT : Int32 = 4096

///|
const GOAL_FRONT_RULE_CAP : Int32 = 2048

///|
fn count_goal_rule(search : GoalSearch, rule : GoalRule) -> Unit {
  search.inspected[rule.decl.label] = true
  search.rule_checks += 1
}

///|
fn build_goal_rule(db : MMDatabase, decl : MMDecl) -> GoalRule? {
  if decl.hypotheses.length() > 32 || decl.expression.length() > 128 {
    return None
  }
  let premises = decl.hypotheses.map(label => db.statements[db.labels[label]])
  let variables : Array[(String, String)] = []
  for hyp in premises {
    if hyp.kind == "$f" {
      variables.push((hyp.expression[1], hyp.expression[0]))
    }
  }
  if variables.length() > 32 {
    return None
  }
  let anchors = decl.expression.filter(token => {
    !variables.any(pair => pair.0 == token)
  })
  Some({
    decl,
    premises,
    variables,
    anchors,
    syntax: premises.all(hyp => hyp.kind == "$f"),
  })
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
  let mut bracket_mode : Int32 = 2
  for rule in selected {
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
  {
    rules: selected,
    active,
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
  }
}

///|
fn goal_binding(
  subst : Array[(String, Array[String])],
  variable : String,
) -> Array[String]? {
  subst.search_by(item => item.0 == variable).map(i => subst[i].1)
}

///|
fn grammar_shape(
  search : GoalSearch,
  typecode : String,
  body : Array[String],
) -> Bool {
  if search.active.any(leaf => {
      leaf.kind == "$f" &&
      leaf.expression[0] == typecode &&
      leaf.expression[1:] == body[:]
    }) {
    return true
  }
  let rules = search.grammars.get(typecode).unwrap_or([])
  rules.any(rule => {
    let expression = rule.decl.expression
    if expression.length() == 1 {
      return body.is_empty()
    }
    let first = expression[1]
    let last = expression[expression.length() - 1]
    let first_variable = rule.variables.any(pair => pair.0 == first)
    let last_variable = rule.variables.any(pair => pair.0 == last)
    (first_variable || (!body.is_empty() && body[0] == first)) &&
    (last_variable || (!body.is_empty() && body[body.length() - 1] == last)) &&
    rule.anchors[1:].all(token => body.contains(token))
  })
}

///|
fn strict_balanced_goal_body(body : Array[String]) -> Bool {
  let pending : Array[String] = []
  for token in body {
    match token {
      "(" => pending.push(")")
      "[" => pending.push("]")
      "{" => pending.push("}")
      ")" | "]" | "}" => if pending.pop() != Some(token) { return false }
      _ => ()
    }
  }
  pending.is_empty()
}

///|
fn depth_balanced_goal_body(body : Array[String]) -> Bool {
  let mut depth : Int32 = 0
  for token in body {
    match token {
      "(" | "[" | "{" => depth += 1
      ")" | "]" | "}" => {
        depth -= 1
        if depth < 0 {
          return false
        }
      }
      _ => ()
    }
  }
  depth == 0
}

///|
fn balanced_for_mode(body : Array[String], mode : Int32) -> Bool {
  match mode {
    2 => strict_balanced_goal_body(body)
    1 => depth_balanced_goal_body(body)
    _ => true
  }
}

///|
fn last_top_level_index(tokens : Array[String], target : String) -> Int32? {
  let mut depth : Int32 = 0
  let mut in_binder = false
  let mut found : Int32? = None
  for i, token in tokens {
    if i == 0 {
      continue
    }
    match token {
      "(" | "[" | "{" => depth += 1
      ")" | "]" | "}" => if depth > 0 { depth -= 1 }
      "\\" => if depth == 0 { in_binder = true }
      "." => if depth == 0 { in_binder = false }
      _ => if depth == 0 && !in_binder && token == target { found = Some(i) }
    }
  }
  found
}

///|
fn open_goal_state(search : GoalSearch, key : String) -> Bool {
  if search.expanded >= search.expansion_limit {
    return false
  }
  if !search.expanded_states.contains(key) {
    if search.expanded_states.length() == 512 {
      return false
    }
    search.expanded_states[key] = true
  }
  search.expanded += 1
  true
}

///|
fn match_goal(
  search : GoalSearch,
  rule : GoalRule,
  pattern : Array[String],
  value : Array[String],
  subst : Array[(String, Array[String])],
  typed~ : Bool = true,
) -> Array[Array[(String, Array[String])]] {
  let found : Array[Array[(String, Array[String])]] = []
  let bindings = subst.copy()
  fn walk(pi : Int32, vi : Int32) -> Unit {
    if found.length() >= 4 || search.matches >= GOAL_PATTERN_LIMIT {
      return
    }
    search.matches += 1
    if pi == pattern.length() {
      if vi == value.length() {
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
      if found.length() >= 4 || search.matches >= GOAL_PATTERN_LIMIT {
        break
      }
    }
    if first > vi &&
      found.length() < 4 &&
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
    for x in expr_variables_map(left, search.target.active_variables_map) {
      for y in expr_variables_map(right, search.target.active_variables_map) {
        if x == y || !has_disjoint_map(search.target.active_disjoint_map, x, y) {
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
) -> Unit {
  if result.length() >= 8 || search.matches >= GOAL_PATTERN_LIMIT {
    return
  }
  search.matches += 1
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
  for hyp in rule.premises {
    if hyp.kind != "$e" || !hyp.expression.contains(variable.0) {
      continue
    }
    for leaf in search.active {
      if leaf.kind != "$e" || leaf.expression[0] != hyp.expression[0] {
        continue
      }
      for
        inferred in match_goal(
          search,
          rule,
          hyp.expression,
          leaf.expression,
          subst,
        ) {
        if goal_binding(inferred, variable.0) is Some(_) {
          goal_complete_bindings(search, rule, inferred, result, stack)
          if result.length() >= 8 {
            return
          }
        }
      }
    }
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
        ) {
        if goal_binding(inferred, variable.0) is Some(_) {
          goal_complete_bindings(search, rule, inferred, result, stack)
          if result.length() >= 8 {
            return
          }
        }
      }
    }
    if hyp.kind == "$e" {
      for
        body in goal_definition_bindings(
          search,
          rule,
          hyp.expression,
          variable.0,
          subst,
        ) {
        let next = subst.copy()
        next.push((variable.0, body))
        goal_complete_bindings(search, rule, next, result, stack)
        if result.length() >= 8 {
          return
        }
      }
    }
  }
  for leaf in search.active {
    if leaf.kind != "$f" || leaf.expression[0] != variable.1 {
      continue
    }
    let next = subst.copy()
    next.push((variable.0, leaf.expression[1:].to_owned()))
    goal_complete_bindings(search, rule, next, result, stack)
    if result.length() >= 8 {
      return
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
  let has_primary = !prefix.contains("|=") &&
    last_top_level_index(prefix, primary) is Some(_)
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
      search.rule_checks >= GOAL_RULE_CHECK_LIMIT ||
      search.matches >= GOAL_PATTERN_LIMIT {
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
        last_top_level_index(expression, anchor)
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
        search.rule_checks >= GOAL_RULE_CHECK_LIMIT ||
        search.matches >= GOAL_PATTERN_LIMIT {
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
      for binding in match_goal(search, rule, fixed, actual, []) {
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
  search.definitions[key] = result
  result
}

///|
fn goal_syntax_step(
  search : GoalSearch,
  goal : Array[String],
  depth : Int32,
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
  if search.rule_checks >= GOAL_RULE_CHECK_LIMIT ||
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
  let rules = search.grammars.get(goal[0]).unwrap_or([])
  let preferred = search.closed.get(key)
  let start = if preferred is Some(_) { -1 } else { 0 }
  for index in start..<rules.length() {
    let rule = if index < 0 { preferred.unwrap() } else { rules[index] }
    if search.rule_checks >= GOAL_RULE_CHECK_LIMIT ||
      search.matches >= GOAL_PATTERN_LIMIT {
      complete = false
      break
    }
    if !rule.syntax ||
      rule.decl.expression[0] != goal[0] ||
      !rule.anchors.all(token => goal.contains(token)) {
      continue
    }
    count_goal_rule(search, rule)
    let matches = match_goal(search, rule, rule.decl.expression, goal, [])
    if search.matches >= GOAL_PATTERN_LIMIT {
      complete = false
    }
    for binding in matches {
      if binding.length() != rule.variables.length() ||
        !goal_disjoint(search, rule, binding) {
        continue
      }
      let labels : Array[String] = []
      let mut ready = true
      for hyp in rule.premises {
        let body = goal_binding(binding, hyp.expression[1]).unwrap_or([])
        let required = [hyp.expression[0]]
        required.append(body)
        let (subproof, sub_complete) = goal_syntax_step(
          search,
          required,
          depth - 1,
        )
        if !sub_complete {
          complete = false
        }
        match subproof {
          Some(proof) if proof.length() <= 128 - labels.length() =>
            labels.append(proof)
          _ => {
            ready = false
            break
          }
        }
      }
      if ready {
        labels.push(rule.decl.label)
        result = Some(labels)
        search.solved[key] = labels
        break
      }
    }
    if result is Some(_) {
      break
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
) -> Array[GoalAlternative] {
  let options : Array[GoalAlternative] = []
  // Prefer rules with concrete conclusions and already available essential inputs.
  for rule in search.rules {
    if search.rule_checks >= GOAL_RULE_CHECK_LIMIT ||
      search.matches >= GOAL_PATTERN_LIMIT {
      break
    }
    if rule.decl.expression[0] != goal[0] ||
      !rule.anchors.all(token => goal.contains(token)) {
      continue
    }
    count_goal_rule(search, rule)
    let matches = match_goal(search, rule, rule.decl.expression, goal, [])
    for base in matches {
      let complete : Array[Array[(String, Array[String])]] = []
      goal_complete_bindings(search, rule, base, complete, stack)
      for binding in complete {
        if !goal_disjoint(search, rule, binding) {
          continue
        }
        let mut cost = -rule.anchors.length() * 12
        let premises : Array[Array[String]] = []
        let subst : Map[String, Array[String]] = Map(binding)
        let mut valid = true
        for hyp in rule.premises {
          match bounded_substitute(hyp.expression, subst, 128, search.target) {
            Err(_) => {
              valid = false
              break
            }
            Ok(expression) => {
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
              } else if search.active.any(item => item.expression == expression) {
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
  options
}

///|
fn find_goal_proof_step(
  search : GoalSearch,
  goal : Array[String],
  stack : Array[Array[String]],
  depth : Int32,
  root~ : Bool = false,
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
      return goal_syntax_step(search, goal, syntax_depth)
    }
    if search.formula_grammar && !root && goal.length() > 0 {
      let (proof, sub_complete) = goal_syntax_step(search, goal, syntax_depth)
      if proof is Some(_) {
        return (proof, true)
      }
      syntax_complete = sub_complete
    }
  }
  if depth == 0 || goal.is_empty() || goal.length() > 128 {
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
  let options = match search.alternatives.get(options_key) {
    Some(value) => value
    None => {
      let value = goal_alternatives(search, goal, stack)
      if search.rule_checks < GOAL_RULE_CHECK_LIMIT &&
        search.matches < GOAL_PATTERN_LIMIT {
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
  let width = if root { 64 } else if search.formula_grammar { 8 } else { 20 }
  let allowance = if search.formula_grammar {
    10 + depth * 3
  } else {
    20 + depth * 2
  }
  let saved_limit = search.expansion_limit
  for option in ordered[:ordered.length().min(width)] {
    if root {
      search.expansion_limit = (search.expanded + allowance).min(saved_limit)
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
            depth - 1,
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
        depth - 1,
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
fn goal_plan_json(repair : MMRepair) -> Json {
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
  let mut labels_left = 64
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
      let used = labels.length().min(labels_left)
      let fields = [
        ("base", jstring(base)),
        ("labels", jstrings(labels[:used].to_owned())),
      ]
      if path_id is Some(id) {
        fields.push(("path_id", jstring(id)))
      }
      candidates.push(jobject(fields))
      labels_left -= used
    }
  }
  jobject([
    ("candidates", Json::array(candidates)),
    ("subgoals", Json::array(hints)),
    ("inspected_rules", jnumber(search.inspected.length())),
    ("rule_checks", jnumber(search.rule_checks)),
    ("expanded_goals", jnumber(search.expanded_states.length())),
    ("goal_visits", jnumber(search.expanded)),
    ("pattern_steps", jnumber(search.matches)),
    (
      "finish_reason",
      repair_optional_string(repair_finish_reason(repair.session)),
    ),
  ])
}
