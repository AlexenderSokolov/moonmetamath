///|
priv struct MMEnv {
  constants : Map[String, Int32]
  ever_variables : Map[String, Bool]
  variable_types : Map[String, String]
  variables : Array[String]
  active_variables_set : Map[String, Bool]
  hypotheses : Array[Int32]
  active_f_map : Map[String, Int32]
  disjoint : Array[(String, String)]
  disjoint_set : Map[(String, String), Bool]
  // Snapshots are private, immutable after publication, and independent of the
  // mutable environment arrays. Only the changed component is invalidated.
  mut variables_snapshot : Array[String]?
  mut variables_map_snapshot : Map[String, Bool]?
  mut hypotheses_snapshot : Array[String]?
  mut hypotheses_map_snapshot : Map[String, Bool]?
  mut disjoint_snapshot : Array[(String, String)]?
  mut disjoint_map_snapshot : Map[(String, String), Bool]?
  statements : Array[MMDecl]
  labels : Map[String, Int32]
}

///|
fn new_env() -> MMEnv {
  {
    constants: Map([]),
    ever_variables: Map([]),
    variable_types: Map([]),
    variables: [],
    active_variables_set: Map([]),
    hypotheses: [],
    active_f_map: Map([]),
    disjoint: [],
    disjoint_set: Map([]),
    variables_snapshot: None,
    variables_map_snapshot: None,
    hypotheses_snapshot: None,
    hypotheses_map_snapshot: None,
    disjoint_snapshot: None,
    disjoint_map_snapshot: None,
    statements: [],
    labels: Map([]),
  }
}

///|
fn snapshot_variables(env : MMEnv) -> Array[String] {
  match env.variables_snapshot {
    Some(snapshot) => snapshot
    None => {
      let snapshot = env.variables.copy()
      env.variables_snapshot = Some(snapshot)
      snapshot
    }
  }
}

///|
fn snapshot_variables_map(env : MMEnv) -> Map[String, Bool] {
  match env.variables_map_snapshot {
    Some(snapshot) => snapshot
    None => {
      let snapshot : Map[String, Bool] = Map([])
      for variable in env.variables {
        snapshot.set(variable, true)
      }
      env.variables_map_snapshot = Some(snapshot)
      snapshot
    }
  }
}

///|
fn snapshot_hypotheses(env : MMEnv) -> Array[String] {
  match env.hypotheses_snapshot {
    Some(snapshot) => snapshot
    None => {
      let snapshot = env.hypotheses.map(idx => env.statements[idx].label)
      env.hypotheses_snapshot = Some(snapshot)
      snapshot
    }
  }
}

///|
fn snapshot_hypotheses_map(env : MMEnv) -> Map[String, Bool] {
  match env.hypotheses_map_snapshot {
    Some(snapshot) => snapshot
    None => {
      let snapshot : Map[String, Bool] = Map([])
      for idx in env.hypotheses {
        snapshot.set(env.statements[idx].label, true)
      }
      env.hypotheses_map_snapshot = Some(snapshot)
      snapshot
    }
  }
}

///|
fn snapshot_disjoint(env : MMEnv) -> Array[(String, String)] {
  match env.disjoint_snapshot {
    Some(snapshot) => snapshot
    None => {
      let snapshot = env.disjoint.copy()
      env.disjoint_snapshot = Some(snapshot)
      snapshot
    }
  }
}

///|
fn snapshot_disjoint_map(env : MMEnv) -> Map[(String, String), Bool] {
  match env.disjoint_map_snapshot {
    Some(snapshot) => snapshot
    None => {
      let snapshot : Map[(String, String), Bool] = Map([])
      for pair in env.disjoint {
        snapshot.set(pair, true)
      }
      env.disjoint_map_snapshot = Some(snapshot)
      snapshot
    }
  }
}

///|
fn valid_label(label : String) -> Bool {
  if label == "" {
    return false
  }
  for c in label.iter() {
    if !((c >= 'A' && c <= 'Z') ||
      (c >= 'a' && c <= 'z') ||
      (c >= '0' && c <= '9') ||
      c == '-' ||
      c == '_' ||
      c == '.') {
      return false
    }
  }
  true
}

///|
fn pair_canonical(a : String, b : String) -> (String, String) {
  if a < b {
    (a, b)
  } else {
    (b, a)
  }
}

///|
fn active_f(env : MMEnv, variable : String) -> Int32? {
  env.active_f_map.get(variable)
}

///|
fn check_expression(
  env : MMEnv,
  expression : Array[String],
  token : MMToken,
) -> Result[Unit, MMError] {
  if expression.length() == 0 {
    return Err(
      token_error(
        token, "empty_expression", "Expression requires a constant typecode",
      ),
    )
  }
  if !env.constants.contains(expression[0]) {
    return Err(
      token_error(
        token, "invalid_typecode", "Expression must start with an active constant typecode",
      ),
    )
  }
  for symbol in expression {
    if env.constants.contains(symbol) {
      continue
    }
    if env.active_variables_set.contains(symbol) {
      if !env.active_f_map.contains(symbol) {
        return Err(
          token_error(
            token,
            "missing_floating",
            "Variable lacks an active floating hypothesis: " + symbol,
          ),
        )
      }
      continue
    }
    return Err(
      token_error(
        token,
        "undeclared_symbol",
        "Expression uses undeclared or inactive symbol: " + symbol,
      ),
    )
  }
  Ok(())
}

///|
fn add_decl(
  env : MMEnv,
  label : String,
  kind : String,
  expression : Array[String],
  proof : Array[String],
  first : MMToken,
  last : MMToken,
) -> Result[Unit, MMError] {
  if label != "" {
    if !valid_label(label) {
      return Err(
        token_error(
          first, "invalid_label", "Labels use letters, digits, hyphen, underscore, and period",
        ),
      )
    }
    if env.labels.contains(label) {
      return Err(
        token_error(
          first,
          "duplicate_label",
          "Label already declared: " + label,
        ),
      )
    }
    if env.constants.contains(label) || env.ever_variables.contains(label) {
      return Err(
        token_error(
          first, "namespace_collision", "Label is already a mathematical symbol",
        ),
      )
    }
  }
  let mandatory : Array[String] = []
  let mandatory_indices : Array[Int32] = []
  let mandatory_d : Array[(String, String)] = []
  if kind == "$a" || kind == "$p" {
    let variables : Array[String] = []
    let variable_set : Map[String, Bool] = Map([])
    for symbol in expression {
      if env.active_variables_set.contains(symbol) &&
        !variable_set.contains(symbol) {
        variable_set.set(symbol, true)
        variables.push(symbol)
      }
    }
    for idx in env.hypotheses {
      let h = env.statements[idx]
      if h.kind == "$e" {
        for symbol in h.expression {
          if env.active_variables_set.contains(symbol) &&
            !variable_set.contains(symbol) {
            variable_set.set(symbol, true)
            variables.push(symbol)
          }
        }
      }
    }
    for variable in variables {
      if !env.active_f_map.contains(variable) {
        return Err(
          token_error(
            first,
            "missing_floating",
            "Mandatory variable lacks active floating hypothesis: " + variable,
          ),
        )
      }
    }
    for idx in env.hypotheses {
      let h = env.statements[idx]
      if h.kind == "$e" ||
        (h.kind == "$f" && variable_set.contains(h.expression[1])) {
        mandatory.push(h.label)
        mandatory_indices.push(idx)
      }
    }
    for pair in env.disjoint {
      if variable_set.contains(pair.0) && variable_set.contains(pair.1) {
        mandatory_d.push(pair)
      }
    }
  }
  let index = env.statements.length()
  let declaration : MMDecl = {
    label,
    kind,
    expression,
    proof,
    order: index,
    hypotheses: mandatory,
    hypothesis_indices: mandatory_indices,
    disjoint: mandatory_d,
    active_disjoint: snapshot_disjoint(env),
    active_disjoint_map: snapshot_disjoint_map(env),
    active_variables: snapshot_variables(env),
    active_variables_map: snapshot_variables_map(env),
    active_hypotheses: snapshot_hypotheses(env),
    active_hypotheses_map: snapshot_hypotheses_map(env),
    status: if kind == "$p" {
      "not_checked"
    } else if kind == "$a" {
      "axiom"
    } else {
      "hypothesis"
    },
    source: first.source,
    start: first.start,
    end: last.end,
    line: first.line,
    column: first.column,
  }
  env.statements.push(declaration)
  if label != "" {
    env.labels.set(label, index)
  }
  if kind == "$f" || kind == "$e" {
    env.hypotheses.push(index)
    env.hypotheses_snapshot = None
    env.hypotheses_map_snapshot = None
    if kind == "$f" {
      env.active_f_map.set(expression[1], index)
    }
  }
  Ok(())
}
