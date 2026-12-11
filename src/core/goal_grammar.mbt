// Goal-directed search state, grammar profiles, bracket checks, and context term extraction.

///|
priv struct GrammarProfile {
  primary_anchor : String
  equivalence_anchor : String
  judgment_exclusion : String
  binder_open : String
  binder_close : String
}

///|
fn default_grammar_profile() -> GrammarProfile {
  {
    primary_anchor: ":",
    equivalence_anchor: "<->",
    judgment_exclusion: "|=",
    binder_open: "\\",
    binder_close: ".",
  }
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
  essential : Array[Array[String]]
  mut cost : Int32
  order : Int32
}

///|
priv struct GoalSearch {
  rules : Array[GoalRule]
  active : Array[MMDecl]
  binding_facts : Array[Array[String]]
  active_fact_count : Int32
  short_facts : Array[Array[String]]
  mut short_priority_tried : Bool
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
  bridge_equations : Array[GoalEquationWitness]
  typed_definitions : Array[GoalEquationWitness]
  mut bridge_scans : Int32
  mut bridge_previews : Int32
  mut bridge_cutoffs : Int32
  context_terms : Map[String, Array[Array[String]]]
  active_variables_map : Map[String, Bool]
  active_disjoint_map : Map[(String, String), Bool]
  one_hop_rules : Array[(GoalRule, MMDecl)]
  one_hop_priorities : Map[String, ((Int32, GoalAlternative)?, Bool)]
  mut one_hop_checks : Int32
  mut one_hop_matches : Int32
}

///|
const GOAL_PATTERN_LIMIT : Int32 = 131072

///|
const GOAL_RULE_CHECK_LIMIT : Int32 = 16384

///|
const GOAL_RULE_LIMIT : Int32 = 4096

///|
const GOAL_STATE_LIMIT : Int32 = 512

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
fn is_context_boundary_start(
  token : String,
  active_f_type : Map[String, String],
  all_zero_ary : Map[String, Bool],
) -> Bool {
  token == "(" ||
  token == "[" ||
  token == "{" ||
  active_f_type.contains(token) ||
  all_zero_ary.contains(token)
}

///|
fn is_context_boundary_end(
  token : String,
  active_f_type : Map[String, String],
  all_zero_ary : Map[String, Bool],
) -> Bool {
  token == ")" ||
  token == "]" ||
  token == "}" ||
  active_f_type.contains(token) ||
  all_zero_ary.contains(token)
}

///|
fn context_subterm_matches_grammar(
  grammars : Map[String, Array[GoalRule]],
  typecode : String,
  body : Array[String],
  active_f_type : Map[String, String],
  all_zero_ary : Map[String, Bool],
) -> Bool {
  let rules = grammars.get(typecode).unwrap_or([])
  rules.any(rule => {
    let expression = rule.decl.expression
    if expression.length() <= 1 {
      return false
    }
    if rule.variables.is_empty() {
      return expression.length() == body.length() + 1 &&
        expression[1:] == body[:]
    }
    let first = expression[1]
    let last = expression[expression.length() - 1]
    let first_variable = rule.variables.any(pair => pair.0 == first)
    let last_variable = rule.variables.any(pair => pair.0 == last)
    if first_variable && last_variable && rule.anchors.length() <= 1 {
      return false
    }
    if first_variable &&
      !is_context_boundary_start(body[0], active_f_type, all_zero_ary) {
      return false
    }
    if last_variable &&
      !is_context_boundary_end(
        body[body.length() - 1],
        active_f_type,
        all_zero_ary,
      ) {
      return false
    }
    (first_variable || body[0] == first) &&
    (last_variable || body[body.length() - 1] == last) &&
    rule.anchors[1:].all(token => body.contains(token))
  })
}

///|
fn build_context_terms(
  target : MMDecl,
  active : Array[MMDecl],
  grammars : Map[String, Array[GoalRule]],
  bracket_mode : Int32,
) -> Map[String, Array[Array[String]]] {
  let active_f_by_type : Map[String, Array[String]] = Map([])
  let active_f_type : Map[String, String] = Map([])
  let type_order : Array[String] = []
  for leaf in active {
    if leaf.kind == "$f" && leaf.expression.length() == 2 {
      let tc = leaf.expression[0]
      let name = leaf.expression[1]
      if !active_f_by_type.contains(tc) {
        active_f_by_type[tc] = []
        type_order.push(tc)
      }
      active_f_by_type[tc].push(name)
      active_f_type[name] = tc
    }
  }
  let zero_ary : Map[String, Map[String, Bool]] = Map([])
  let all_zero_ary : Map[String, Bool] = Map([])
  for tc in type_order {
    let constants : Map[String, Bool] = Map([])
    for rule in grammars.get(tc).unwrap_or([]) {
      if rule.variables.is_empty() && rule.decl.expression.length() == 2 {
        let tok = rule.decl.expression[1]
        constants[tok] = true
        all_zero_ary[tok] = true
      }
    }
    zero_ary[tc] = constants
  }
  let result : Map[String, Array[Array[String]]] = Map([])
  let seen : Map[String, Bool] = Map([])
  let tier2_count : Map[String, Int32] = Map([])
  for tc in type_order {
    result[tc] = []
    tier2_count[tc] = 0
  }
  fn add_term(tc : String, tokens : Array[String]) -> Bool {
    let key = tc + "\n" + expr_key(tokens)
    if seen.contains(key) {
      return false
    }
    seen[key] = true
    result[tc].push(tokens)
    true
  }
  let context_exprs : Array[Array[String]] = []
  if target.expression.length() <= 128 {
    context_exprs.push(target.expression)
  }
  for leaf in active {
    if context_exprs.length() >= 32 {
      break
    }
    if leaf.kind == "$e" && leaf.expression.length() <= 128 {
      context_exprs.push(leaf.expression)
    }
  }
  // Priority 1: active $f variables occurring in target or active $e hypotheses.
  for expr in context_exprs {
    for i in 1..<expr.length() {
      let tok = expr[i]
      if active_f_type.get(tok) is Some(tc) {
        ignore(add_term(tc, [tok]))
      }
    }
  }
  // Priority 2a: 0-ary syntax constants occurring in target or active $e hypotheses.
  for expr in context_exprs {
    for i in 1..<expr.length() {
      let tok = expr[i]
      if !all_zero_ary.contains(tok) {
        continue
      }
      for tc in type_order {
        if tier2_count[tc] < 8 && zero_ary[tc].contains(tok) {
          if add_term(tc, [tok]) {
            tier2_count[tc] = tier2_count[tc] + 1
          }
        }
      }
    }
  }
  // Priority 2b: short balanced compound subterms from target and active $e hypotheses.
  let grammar_types = type_order.filter(tc => {
    !grammars.get(tc).unwrap_or([]).is_empty()
  })
  for expr in context_exprs {
    if !grammar_types.any(tc => tier2_count[tc] < 8) {
      break
    }
    let max_len = (expr.length() - 1).min(16)
    for len in 2..<=max_len {
      if !grammar_types.any(tc => tier2_count[tc] < 8) {
        break
      }
      for start in 1..<(expr.length() - len + 1) {
        if !grammar_types.any(tc => tier2_count[tc] < 8) {
          break
        }
        let body = expr[start:start + len].to_owned()
        if !balanced_for_mode(body, bracket_mode) {
          continue
        }
        for tc in grammar_types {
          if tier2_count[tc] < 8 &&
            context_subterm_matches_grammar(
              grammars, tc, body, active_f_type, all_zero_ary,
            ) {
            if add_term(tc, body) {
              tier2_count[tc] = tier2_count[tc] + 1
            }
          }
        }
      }
    }
  }
  // Priority 3: at most 2 fallback unused $f variables per typecode.
  for tc in type_order {
    let mut fallback : Int32 = 0
    for name in active_f_by_type[tc] {
      if fallback >= 2 {
        break
      }
      if add_term(tc, [name]) {
        fallback += 1
      }
    }
  }
  result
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
fn last_top_level_index(
  tokens : Array[String],
  target : String,
  profile~ : GrammarProfile = default_grammar_profile(),
) -> Int32? {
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
      _ if token == profile.binder_open => if depth == 0 { in_binder = true }
      _ if token == profile.binder_close => if depth == 0 { in_binder = false }
      _ => if depth == 0 && !in_binder && token == target { found = Some(i) }
    }
  }
  found
}
