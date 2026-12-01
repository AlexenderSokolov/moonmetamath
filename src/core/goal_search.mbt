///|
priv struct GrammarProfile {
  formula_typecode : String
  primary_anchor : String
  equivalence_anchor : String
}

///|
fn default_grammar_profile() -> GrammarProfile {
  { formula_typecode: "wff", primary_anchor: ":", equivalence_anchor: "<->", }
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
fn count_goal_rule(search : GoalSearch, rule : GoalRule) -> Unit {
  search.inspected[rule.decl.label] = true
  search.rule_checks += 1
}

///|
fn goal_search(session : MMSession) -> GoalSearch {
  let db = session.db
  let target = db.statements[session.target_index]
  let active = target.active_hypotheses.map(label => {
    db.statements[db.labels[label]]
  })
  let rules : Array[GoalRule] = []
  let priority : Array[GoalRule] = []
  for index in 0..<session.target_index {
    let decl = db.statements[index]
    if decl.kind != "$p" && decl.kind != "$a" {
      continue
    }
    let exact = decl.expression == target.expression
    let full = if exact {
      priority.length() == 4096
    } else {
      rules.length() == 4096
    }
    if full {
      continue
    }
    if checked_label(session, decl.label) is Err(_) {
      continue
    }
    let premises = decl.hypotheses.map(label => db.statements[db.labels[label]])
    let variables : Array[(String, String)] = []
    for hyp in premises {
      if hyp.kind == "$f" {
        variables.push((hyp.expression[1], hyp.expression[0]))
      }
    }
    if variables.length() > 32 ||
      premises.length() > 32 ||
      decl.expression.length() > 128 {
      continue
    }
    let anchors = decl.expression.filter(token => {
      !variables.any(pair => pair.0 == token)
    })
    let rule = {
      decl,
      premises,
      variables,
      anchors,
      syntax: premises.all(hyp => hyp.kind == "$f"),
    }
    if exact {
      priority.push(rule)
    } else {
      rules.push(rule)
    }
  }
  priority.append(rules[:(4096 - priority.length()).min(rules.length())])
  let grammars : Map[String, Array[GoalRule]] = Map([])
  for rule in priority {
    if rule.syntax {
      let key = rule.decl.expression[0]
      let productions = grammars.get(key).unwrap_or([])
      productions.push(rule)
      grammars[key] = productions
    }
  }
  let profile = default_grammar_profile()
  {
    rules: priority,
    active,
    target,
    profile,
    visiting: Map([]),
    solved: Map([]),
    alternatives: Map([]),
    syntax_failed: Map([]),
    failed: Map([]),
    grammars,
    formula_grammar: active.any(hyp => {
      hyp.kind == "$f" && hyp.expression[0] == profile.formula_typecode
    }),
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
fn balanced_goal_body(body : Array[String]) -> Bool {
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
    let is_formula = typecode == search.profile.formula_typecode
    let has_grammar = typed && is_formula && search.grammars.contains(typecode)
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
          (is_formula && !balanced_goal_body(body))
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
    for x in expr_variables(left, search.target.active_variables) {
      for y in expr_variables(right, search.target.active_variables) {
        if x == y || !has_disjoint(search.target.active_disjoint, x, y) {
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
  if !prefix.contains(equiv) &&
    !suffix.contains(equiv) &&
    !prefix.contains(primary) {
    return result
  }
  if prefix.length() + suffix.length() <= 4 {
    return result
  }
  let key = expr_key(prefix) + "\n" + expr_key(suffix)
  if search.definitions.get(key) is Some(previous) {
    return previous
  }
  let anchor = if prefix.contains(primary) { primary } else { equiv }
  let forward = prefix.contains(anchor)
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
    if !rule.syntax ||
      expression[0] != prefix[0] ||
      !expression.contains(anchor) {
      continue
    }
    if anchor == equiv && rule.decl.kind != "$a" {
      continue
    }
    let split = expression.search(anchor).unwrap()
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
      if fixed.length() < 4 ||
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
fn goal_syntax(
  search : GoalSearch,
  goal : Array[String],
  depth : Int32,
) -> Array[String]? {
  for leaf in search.active {
    if leaf.expression == goal {
      return Some([leaf.label])
    }
  }
  if depth == 0 ||
    search.rule_checks >= GOAL_RULE_CHECK_LIMIT ||
    search.expanded >= search.expansion_limit {
    return None
  }
  let key = expr_key(goal)
  if search.solved.get(key) is Some(proof) {
    return Some(proof)
  }
  let bounded_key = key + "\n" + depth.to_string()
  if search.syntax_failed.contains(bounded_key) || search.visiting.contains(key) {
    return None
  }
  if !open_goal_state(search, key) {
    return None
  }
  search.visiting[key] = true
  let mut result : Array[String]? = None
  let rules = search.grammars.get(goal[0]).unwrap_or([])
  let preferred = if search.formula_grammar {
    search.closed.get(key)
  } else {
    None
  }
  let start = if preferred is Some(_) { -1 } else { 0 }
  for index in start..<rules.length() {
    let rule = if index < 0 { preferred.unwrap() } else { rules[index] }
    if search.rule_checks >= GOAL_RULE_CHECK_LIMIT ||
      search.matches >= GOAL_PATTERN_LIMIT {
      break
    }
    if !rule.syntax ||
      rule.decl.expression[0] != goal[0] ||
      !rule.anchors.all(token => goal.contains(token)) {
      continue
    }
    count_goal_rule(search, rule)
    for binding in match_goal(search, rule, rule.decl.expression, goal, []) {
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
        match goal_syntax(search, required, depth - 1) {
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
  if result is None && search.expanded < search.expansion_limit {
    search.syntax_failed[bounded_key] = true
  }
  result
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
  if search.formula_grammar {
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
fn find_goal_proof(
  search : GoalSearch,
  goal : Array[String],
  stack : Array[Array[String]],
  depth : Int32,
  root~ : Bool = false,
) -> Array[String]? {
  if stack == [goal] {
    return Some([])
  }
  if stack.is_empty() {
    for active in search.active {
      if active.expression == goal {
        return Some([active.label])
      }
    }
    let syntax_depth = if search.formula_grammar {
      (depth + 2).min(8)
    } else {
      depth
    }
    if goal.length() > 0 && goal[0] != search.target.expression[0] {
      return goal_syntax(search, goal, syntax_depth)
    }
    if search.formula_grammar &&
      !root &&
      goal.length() > 0 &&
      goal_syntax(search, goal, syntax_depth) is Some(proof) {
      return Some(proof)
    }
  }
  if depth == 0 ||
    search.expanded >= search.expansion_limit ||
    goal.is_empty() ||
    goal.length() > 128 {
    return None
  }
  let key = expr_key(goal)
  if stack.is_empty() && search.solved.get(key) is Some(proof) {
    return Some(proof)
  }
  if search.visiting.contains(key) {
    return None
  }
  let failure_key = key + "\n" + depth.to_string()
  if stack.is_empty() && search.failed.contains(failure_key) {
    return None
  }
  let options_key = stack_key(goal, stack)
  if !open_goal_state(search, if stack.is_empty() { key } else { options_key }) {
    return None
  }
  search.visiting[key] = true
  let options = match search.alternatives.get(options_key) {
    Some(value) => value
    None => {
      let value = goal_alternatives(search, goal, stack)
      search.alternatives[options_key] = value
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
  for option in ordered[:ordered.length().min(width)] {
    if root {
      search.expansion_limit = (search.expanded + allowance).min(1536)
    }
    let labels : Array[String] = []
    let mut consumed = 0
    let mut valid = true
    if search.formula_grammar && stack.is_empty() {
      // Solve provability premises before assembling the ordered label sequence.
      // Type derivations often recur across alternatives even when a premise fails.
      for premise in option.premises {
        if premise[0] == search.target.expression[0] &&
          find_goal_proof(search, premise, [], depth - 1) is None {
          valid = false
          break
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
      match find_goal_proof(search, premise, remaining, depth - 1) {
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
      search.expansion_limit = 1536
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
      break
    }
  }
  search.visiting.remove(key)
  if stack.is_empty() &&
    found is None &&
    search.expanded < search.expansion_limit {
    search.failed[failure_key] = true
  }
  found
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
  for (path_id, base, stack) in bases {
    if candidates.length() == 2 || labels_left == 0 {
      break
    }
    let mut found : Array[String]? = None
    for depth in depths {
      found = find_goal_proof(search, goal, stack, depth, root=true)
      if found is Some(_) || search.expanded >= search.expansion_limit {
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
