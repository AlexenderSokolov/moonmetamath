///|
priv struct MMParseState {
  env : MMEnv
  sources : Map[String, String]
  visited : Map[String, Bool]
  limits : Limits
  mut token_count : Int32
  mut disjoint_operations : Int32
}

///|
/// Normalize logical relative source names; return None for paths escaping the bundle root.
fn normalize_source_id(name : String) -> String? {
  if name == "" ||
    name.has_prefix("/") ||
    name.contains("\\") ||
    name.contains(":") {
    return None
  }
  let parts : Array[String] = []
  for item in name.split("/") {
    let part = item.to_owned()
    if part == "." || part == "" {
      continue
    }
    if part == ".." {
      if parts.length() == 0 {
        return None
      }
      ignore(parts.pop())
    } else {
      parts.push(part)
    }
  }
  if parts.length() == 0 {
    None
  } else {
    Some(parts.join("/"))
  }
}

///|
fn resolve_source_id(source : String, included : String) -> String? {
  if included.has_prefix("/") ||
    included.contains("\\") ||
    included.contains(":") {
    return None
  }
  let parts = source.split("/").map(p => p.to_owned()).collect()
  ignore(parts.pop())
  normalize_source_id(
    if parts.length() == 0 {
      included
    } else {
      parts.join("/") + "/" + included
    },
  )
}

///|
fn source_start(source : String) -> MMToken {
  { text: "", source, start: 0, end: 0, line: 1, column: 1, }
}

///|
fn next_parse_chunk(scanner : MMScanner) -> Result[Array[MMToken], MMError] {
  let first = match scan_next(scanner) {
    Ok(Some(token)) => token
    Ok(None) => return Ok([])
    Err(error) => return Err(error)
  }
  let tokens = [first]
  if first.text == "${" || first.text == "$}" {
    return Ok(tokens)
  }
  // An include needs exactly two tokens of lookahead. Other declarations end at
  // $.; scopes, comments and error positions still belong to the original file.
  let is_include = first.text == "$["
  if first.text == "$." {
    return Ok(tokens)
  }
  while true {
    match scan_next(scanner) {
      Ok(Some(token)) => {
        tokens.push(token)
        if (is_include && tokens.length() == 3) ||
          (!is_include && token.text == "$.") {
          break
        }
      }
      Ok(None) => break
      Err(error) => return Err(error)
    }
  }
  Ok(tokens)
}

///|
priv struct ParseScopeFrame {
  variables_len : Int32
  hypotheses_len : Int32
  disjoint_len : Int32
  variables_snapshot : Array[String]?
  hypotheses_snapshot : Array[String]?
  disjoint_snapshot : Array[(String, String)]?
  opener : MMToken
}

///|
fn pop_scope(env : MMEnv, frame : ParseScopeFrame) -> Unit {
  if env.variables.length() > frame.variables_len {
    env.variables_snapshot = frame.variables_snapshot
  }
  while env.variables.length() > frame.variables_len {
    match env.variables.pop() {
      Some(variable) => env.active_variables_set.remove(variable)
      None => ()
    }
  }
  if env.hypotheses.length() > frame.hypotheses_len {
    env.hypotheses_snapshot = frame.hypotheses_snapshot
  }
  while env.hypotheses.length() > frame.hypotheses_len {
    match env.hypotheses.pop() {
      Some(idx) => {
        let hyp = env.statements[idx]
        if hyp.kind == "$f" {
          env.active_f_map.remove(hyp.expression[1])
        }
      }
      None => ()
    }
  }
  if env.disjoint.length() > frame.disjoint_len {
    env.disjoint_snapshot = frame.disjoint_snapshot
  }
  while env.disjoint.length() > frame.disjoint_len {
    match env.disjoint.pop() {
      Some(pair) => env.disjoint_set.remove(pair)
      None => ()
    }
  }
}

///|
fn parse_include_directive(
  state : MMParseState,
  source : String,
  depth : Int32,
  scopes : Array[ParseScopeFrame],
  tokens : Array[MMToken],
  first : MMToken,
) -> Result[Unit, MMError] {
  if scopes.length() != 0 {
    return Err(
      token_error(
        first, "include_in_scope", "Includes are allowed only at top level",
      ),
    )
  }
  if 2 >= tokens.length() ||
    tokens[2].text != "$]" ||
    tokens[1].text.contains("$") {
    return Err(
      token_error(
        first, "invalid_include", "Include requires one filename followed by $] in the same source",
      ),
    )
  }
  let included = match resolve_source_id(source, tokens[1].text) {
    Some(name) => name
    None =>
      return Err(
        token_error(
          tokens[1],
          "invalid_source_id",
          "Include path must remain inside the logical bundle root",
        ),
      )
  }
  parse_file(state, included, depth + 1, tokens[1])
}

///|
fn collect_statement_body(
  tokens : Array[MMToken],
  start_index : Int32,
  first : MMToken,
  kind : String,
  max_expression_tokens : Int32,
) -> Result[(Array[String], Array[String], Bool, MMToken), MMError] {
  let expression : Array[String] = []
  let proof : Array[String] = []
  let mut in_proof = false
  let mut i = start_index
  while i < tokens.length() && tokens[i].text != "$." {
    let token = tokens[i]
    if token.text == "$=" && kind == "$p" && !in_proof {
      in_proof = true
    } else if token.text.has_prefix("$") {
      return Err(
        token_error(
          token,
          if token.text == "$[" {
            "include_in_statement"
          } else {
            "invalid_declaration"
          },
          "Unexpected keyword within declaration",
        ),
      )
    } else if in_proof {
      proof.push(token.text)
    } else {
      expression.push(token.text)
    }
    if expression.length() > max_expression_tokens {
      return Err(
        token_error(
          token, "resource_limit", "Declaration exceeds max_expression_tokens",
        ),
      )
    }
    i = i + 1
  }
  if i >= tokens.length() {
    return Err(
      token_error(
        first, "unclosed_declaration", "Declaration is not terminated in this source",
      ),
    )
  }
  Ok((expression, proof, in_proof, tokens[i]))
}

///|
fn declare_symbols(
  env : MMEnv,
  kind : String,
  expression : Array[String],
  scope_depth : Int32,
  first : MMToken,
) -> Result[Unit, MMError] {
  if expression.length() == 0 {
    return Err(
      token_error(
        first, "empty_declaration", "Symbol declaration cannot be empty",
      ),
    )
  }
  if kind == "$c" && scope_depth != 0 {
    return Err(
      token_error(
        first, "constant_in_scope", "Constants are declared only at top level",
      ),
    )
  }
  for symbol in expression {
    if env.labels.contains(symbol) {
      return Err(
        token_error(
          first, "namespace_collision", "Mathematical symbol is already a label",
        ),
      )
    }
    if kind == "$c" {
      if env.constants.contains(symbol) || env.ever_variables.contains(symbol) {
        return Err(
          token_error(
            first, "duplicate_symbol", "Constant conflicts with an existing mathematical symbol",
          ),
        )
      }
      env.constants.set(symbol, env.statements.length())
    } else {
      if env.constants.contains(symbol) ||
        env.active_variables_set.contains(symbol) {
        return Err(
          token_error(
            first, "duplicate_symbol", "Variable conflicts with an active mathematical symbol",
          ),
        )
      }
      env.ever_variables.set(symbol, true)
      env.active_variables_set.set(symbol, true)
      env.variables.push(symbol)
      env.variables_snapshot = None
    }
  }
  Ok(())
}

///|
fn declare_disjoint(
  state : MMParseState,
  expression : Array[String],
  first : MMToken,
) -> Result[Unit, MMError] {
  let env = state.env
  if expression.length() < 2 {
    return Err(
      token_error(
        first, "invalid_disjoint", "$d requires at least two distinct active variables",
      ),
    )
  }
  let seen : Map[String, Bool] = Map([])
  for symbol in expression {
    if !env.active_variables_set.contains(symbol) {
      return Err(
        token_error(first, "invalid_disjoint", "$d requires active variables"),
      )
    }
    if seen.contains(symbol) {
      return Err(
        token_error(first, "invalid_disjoint", "$d variables must be distinct"),
      )
    }
    seen.set(symbol, true)
  }
  for a in 0..<expression.length() {
    for b in (a + 1)..<expression.length() {
      if state.disjoint_operations >= state.limits.max_operations {
        return Err(
          token_error(
            first, "resource_limit", "Disjoint expansion exceeds max_operations",
          ),
        )
      }
      state.disjoint_operations = state.disjoint_operations + 1
      let pair = pair_canonical(expression[a], expression[b])
      if !env.disjoint_set.contains(pair) {
        env.disjoint_set.set(pair, true)
        env.disjoint.push(pair)
        env.disjoint_snapshot = None
      }
    }
  }
  Ok(())
}

///|
fn declare_floating(
  env : MMEnv,
  expression : Array[String],
  first : MMToken,
) -> Result[Unit, MMError] {
  if expression.length() != 2 {
    return Err(
      token_error(
        first, "invalid_floating", "$f requires a typecode and one variable",
      ),
    )
  }
  if !env.constants.contains(expression[0]) {
    return Err(
      token_error(first, "invalid_typecode", "$f typecode must be a constant"),
    )
  }
  let variable = expression[1]
  if !env.active_variables_set.contains(variable) {
    return Err(
      token_error(first, "undeclared_symbol", "$f requires an active variable"),
    )
  }
  if active_f(env, variable) is Some(_) {
    return Err(
      token_error(
        first, "duplicate_floating", "Variable already has an active $f",
      ),
    )
  }
  match env.variable_types.get(variable) {
    Some(previous) =>
      if previous != expression[0] {
        return Err(
          token_error(
            first, "variable_type_conflict", "A variable cannot change its global typecode",
          ),
        )
      }
    None => env.variable_types.set(variable, expression[0])
  }
  Ok(())
}

///|
fn parse_file(
  state : MMParseState,
  source : String,
  depth : Int32,
  include_at : MMToken,
) -> Result[Unit, MMError] {
  if state.visited.contains(source) {
    return Ok(())
  }
  if depth > state.limits.max_include_depth {
    return Err(
      token_error(
        include_at, "resource_limit", "Include depth exceeds max_include_depth",
      ),
    )
  }
  let text = match state.sources.get(source) {
    Some(text) => text
    None =>
      return Err(
        token_error(
          include_at,
          "missing_source",
          "Source is absent from bundle: " + source,
        ),
      )
  }
  state.visited.set(source, true)
  let (scanner, token_count) = match
    prepare_scanner(source, text, state.limits, validated=true) {
    Ok(value) => value
    Err(error) => return Err(error)
  }
  if token_count > state.limits.max_tokens - state.token_count {
    return Err(
      token_error(include_at, "resource_limit", "Bundle exceeds max_tokens"),
    )
  }
  state.token_count = state.token_count + token_count
  let env = state.env
  let scopes : Array[ParseScopeFrame] = []
  while true {
    let tokens = match next_parse_chunk(scanner) {
      Ok(tokens) => tokens
      Err(error) => return Err(error)
    }
    if tokens.is_empty() {
      break
    }
    let first = tokens[0]
    let mut kind = first.text
    let mut label = ""
    let mut i = 1
    if kind == "$[" {
      match
        parse_include_directive(state, source, depth, scopes, tokens, first) {
        Ok(_) => ()
        Err(error) => return Err(error)
      }
      continue
    }
    if kind == "${" {
      match add_decl(env, "", kind, [], [], first, first) {
        Err(e) => return Err(e)
        Ok(_) => ()
      }
      scopes.push({
        variables_len: env.variables.length(),
        hypotheses_len: env.hypotheses.length(),
        disjoint_len: env.disjoint.length(),
        variables_snapshot: env.variables_snapshot,
        hypotheses_snapshot: env.hypotheses_snapshot,
        disjoint_snapshot: env.disjoint_snapshot,
        opener: first,
      })
      continue
    }
    if kind == "$}" {
      match scopes.pop() {
        None =>
          return Err(
            token_error(
              first, "unexpected_scope_end", "Scope closes outside this source",
            ),
          )
        Some(frame) => pop_scope(env, frame)
      }
      match add_decl(env, "", kind, [], [], first, first) {
        Err(e) => return Err(e)
        Ok(_) => ()
      }
      continue
    }
    if !kind.has_prefix("$") {
      label = kind
      if i >= tokens.length() {
        return Err(
          token_error(
            first, "unclosed_declaration", "Label must precede a declaration in the same source",
          ),
        )
      }
      kind = tokens[i].text
      i = i + 1
      if kind != "$f" && kind != "$e" && kind != "$a" && kind != "$p" {
        return Err(
          token_error(
            first, "invalid_declaration", "Labels precede $f, $e, $a, or $p",
          ),
        )
      }
    } else if kind != "$c" && kind != "$v" && kind != "$d" {
      return Err(
        token_error(first, "unexpected_keyword", "Unexpected keyword: " + kind),
      )
    }
    let (expression, proof, in_proof, last) = match
      collect_statement_body(
        tokens,
        i,
        first,
        kind,
        state.limits.max_expression_tokens,
      ) {
      Ok(body) => body
      Err(error) => return Err(error)
    }
    if kind == "$p" && (!in_proof || proof.length() == 0) {
      return Err(
        token_error(
          first, "missing_proof", "$p requires $= and a nonempty proof",
        ),
      )
    }
    let validated = match kind {
      "$c" | "$v" =>
        declare_symbols(env, kind, expression, scopes.length(), first)
      "$d" => declare_disjoint(state, expression, first)
      "$f" => declare_floating(env, expression, first)
      _ => check_expression(env, expression, first)
    }
    match validated {
      Err(e) => return Err(e)
      Ok(_) => ()
    }
    match add_decl(env, label, kind, expression, proof, first, last) {
      Err(e) => return Err(e)
      Ok(_) => ()
    }
  }
  if scopes.length() != 0 {
    return Err(
      token_error(
        scopes[scopes.length() - 1].opener,
        "unclosed_scope",
        "Scope is not terminated within this source",
      ),
    )
  }
  Ok(())
}

///|
pub fn parse_sources(
  entry : String,
  sources : Array[(String, String)],
) -> Result[MMDatabase, MMError] {
  parse_sources_with_limits(entry, sources, default_limits())
}

///|
pub fn parse_sources_with_limits(
  entry : String,
  sources : Array[(String, String)],
  limits : Limits,
) -> Result[MMDatabase, MMError] {
  let entry_token = source_start(entry)
  if !valid_limits(limits) {
    return Err(
      token_error(
        entry_token, "invalid_limits", "Limits must be nonnegative integers",
      ),
    )
  }
  let entry = match normalize_source_id(entry) {
    Some(name) => name
    None =>
      return Err(
        token_error(
          entry_token, "invalid_source_id", "Invalid logical entry source",
        ),
      )
  }
  let files : Map[String, String] = Map([])
  let normalized : Array[(String, String)] = []
  let mut total = 0
  for pair in sources {
    let source = match normalize_source_id(pair.0) {
      Some(name) => name
      None =>
        return Err(
          token_error(
            source_start(pair.0),
            "invalid_source_id",
            "Invalid logical source name",
          ),
        )
    }
    if files.contains(source) {
      return Err(
        token_error(
          source_start(source),
          "duplicate_source",
          "Duplicate canonical source name",
        ),
      )
    }
    // All retained sources obey the same ASCII/size contract, even when unused.
    match new_scanner(source, pair.1, limits) {
      Err(e) => return Err(e)
      Ok(_) => ()
    }
    if pair.1.length() > limits.max_total_bytes - total {
      return Err(
        token_error(
          source_start(source),
          "resource_limit",
          "Bundle exceeds max_total_bytes",
        ),
      )
    }
    total = total + pair.1.length()
    files.set(source, pair.1)
    normalized.push((source, pair.1))
  }
  let env = new_env()
  let state : MMParseState = {
    env,
    sources: files,
    visited: Map([]),
    limits,
    token_count: 0,
    disjoint_operations: 0,
  }
  match parse_file(state, entry, 0, entry_token) {
    Err(error) => Err(error)
    Ok(_) => {
      let mut theorem_count = 0
      for decl in env.statements {
        if decl.kind == "$p" {
          theorem_count = theorem_count + 1
        }
      }
      let theorem_indices = Array::make(theorem_count, 0)
      let mut theorem_slot = 0
      for index, decl in env.statements {
        if decl.kind == "$p" {
          theorem_indices[theorem_slot] = index
          theorem_slot = theorem_slot + 1
        }
      }
      Ok({
        statements: env.statements,
        theorem_indices,
        labels: env.labels,
        constants: env.constants,
        ever_variables: env.ever_variables,
        entry,
        sources: normalized,
        verification_cutoff: None,
      })
    }
  }
}
