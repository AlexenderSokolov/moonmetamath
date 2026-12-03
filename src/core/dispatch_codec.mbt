// Schema 1 JSON encoding and request field validation helpers.

///|
fn jstring(value : String) -> Json {
  Json::string(value)
}

///|
fn jnumber(value : Int32) -> Json {
  Json::number(value.to_double())
}

///|
fn jbool(value : Bool) -> Json {
  Json::boolean(value)
}

///|
fn jstrings(values : Array[String]) -> Json {
  Json::array(values.map(jstring))
}

///|
fn jobject(fields : Array[(String, Json)]) -> Json {
  Json::object(Map(fields))
}

///|
fn wire_error(code : String, message : String) -> MMError {
  { code, message, source: "request", start: 0, end: 0, line: 1, column: 1, }
}

///|
fn is_resource_limit(code : String) -> Bool {
  code == "resource_limit" || code == "ResourceLimit"
}

///|
fn diagnostic_json(err : MMError) -> Json {
  jobject([
    ("code", jstring(err.code)),
    ("message", jstring(err.message)),
    ("source", jstring(err.source)),
    ("start", jnumber(err.start)),
    ("end", jnumber(err.end)),
    ("line", jnumber(err.line)),
    ("column", jnumber(err.column)),
  ])
}

///|
fn wire_response(
  op : String,
  request_id : String,
  data : Json,
  outcome : Json,
  diagnostics : Array[MMError],
  ok : Bool,
) -> Json {
  jobject([
    ("schema_version", jnumber(1)),
    ("request_id", jstring(request_id)),
    ("operation", jstring(op)),
    ("status", jstring(if ok { "ok" } else { "error" })),
    ("outcome", outcome),
    ("data", data),
    ("diagnostics", Json::array(diagnostics.map(diagnostic_json))),
  ])
}

///|
fn json_field(value : Json, key : String) -> Json? {
  match value {
    Object(obj) => obj.get(key)
    _ => None
  }
}

///|
fn field_string(value : Json, key : String) -> Result[String, MMError] {
  match json_field(value, key) {
    Some(String(s)) => Ok(s)
    _ => Err(wire_error("InputError", "Expected string field: " + key))
  }
}

///|
fn field_int(value : Json, key : String) -> Result[Int32, MMError] {
  match json_field(value, key) {
    Some(Number(n, ..)) if n >= 0.0 &&
      n <= 2147483647.0 &&
      n.to_int().to_double() == n => Ok(n.to_int())
    _ =>
      Err(
        wire_error("InputError", "Expected nonnegative integer field: " + key),
      )
  }
}

///|
fn opt_string(
  value : Json,
  key : String,
  fallback : String,
) -> Result[String, MMError] {
  match json_field(value, key) {
    None => Ok(fallback)
    Some(_) => field_string(value, key)
  }
}

///|
fn opt_int(
  value : Json,
  key : String,
  fallback : Int32,
) -> Result[Int32, MMError] {
  match json_field(value, key) {
    None => Ok(fallback)
    Some(_) => field_int(value, key)
  }
}

///|
fn opt_bool(
  value : Json,
  key : String,
  fallback : Bool,
) -> Result[Bool, MMError] {
  match json_field(value, key) {
    None => Ok(fallback)
    Some(True) => Ok(true)
    Some(False) => Ok(false)
    Some(_) => Err(wire_error("InputError", key + " must be a boolean"))
  }
}

///|
fn limits_from_json(value : Json) -> Result[Limits, MMError] {
  let defaults = default_limits()
  let obj = match value {
    Object(o) => o
    _ => return Err(wire_error("InputError", "limits must be an object"))
  }
  let known = [
    "max_file_bytes", "max_total_bytes", "max_include_depth", "max_tokens", "max_operations",
    "max_stack_items", "max_expression_tokens",
  ]
  for key, _ in obj {
    if !known.contains(key) {
      return Err(wire_error("InputError", "Unknown limit: " + key))
    }
  }
  let numbers = [
    defaults.max_file_bytes,
    defaults.max_total_bytes,
    defaults.max_include_depth,
    defaults.max_tokens,
    defaults.max_operations,
    defaults.max_stack_items,
    defaults.max_expression_tokens,
  ]
  for i = 0; i < known.length(); i = i + 1 {
    if obj.contains(known[i]) {
      match field_int(value, known[i]) {
        Ok(n) => numbers[i] = n
        Err(e) => return Err(e)
      }
    }
  }
  Ok({
    max_file_bytes: numbers[0],
    max_total_bytes: numbers[1],
    max_include_depth: numbers[2],
    max_tokens: numbers[3],
    max_operations: numbers[4],
    max_stack_items: numbers[5],
    max_expression_tokens: numbers[6],
  })
}

///|
fn report_json(report : MMReport) -> Json {
  jobject([
    ("complete", jbool(report.complete)),
    ("declaration_count", jnumber(report.declaration_count)),
    ("proof_count", jnumber(report.proof_count)),
    ("verified_count", jnumber(report.verified_count)),
    ("invalid_count", jnumber(report.invalid_count)),
    ("incomplete_count", jnumber(report.incomplete_count)),
    ("not_checked_count", jnumber(report.not_checked_count)),
  ])
}

///|
fn goal_report_json(report : MMReport) -> Json {
  match report_json(report) {
    Object(fields) => {
      fields["outcome"] = jstring(report.outcome)
      fields["diagnostics"] = Json::array(
        report.diagnostics.map(diagnostic_json),
      )
      Json::object(fields)
    }
    _ => abort("report_json must return an object")
  }
}

///|
fn theorem_summary_json(decl : MMDecl) -> Json {
  jobject([
    ("label", jstring(decl.label)),
    ("decl_id", jnumber(decl.order)),
    ("status", jstring(decl.status)),
    ("goal", jstrings(decl.expression)),
  ])
}

///|
fn event_json(event : MMStepEvent) -> Json {
  jobject([
    ("label", jstring(event.label)),
    ("hypotheses", jstrings(event.hypotheses)),
    (
      "substitutions",
      Json::array(
        event.substitutions.map(pair => {
          jobject([
            ("variable", jstring(pair.0)),
            ("expression", jstrings(pair.1)),
          ])
        }),
      ),
    ),
    ("popped", jnumber(event.popped)),
    ("pushed", jnumber(event.pushed)),
    ("result", jstrings(event.result)),
  ])
}

///|
fn view_json(session : MMSession) -> Json {
  session_view_json(inspect_session(session))
}

///|
fn session_view_json(v : MMSessionView) -> Json {
  jobject([
    ("target_label", jstring(v.target_label)),
    ("goal", jstrings(v.goal)),
    ("state", jstring(v.state)),
    ("mode", jstring(v.mode)),
    (
      "active_hypotheses",
      Json::array(
        v.active_hypotheses.map(pair => {
          jobject([("label", jstring(pair.0)), ("expression", jstrings(pair.1))])
        }),
      ),
    ),
    ("successful_step_count", jnumber(v.successful_step_count)),
    ("stack", Json::array(v.stack.map(jstrings))),
  ])
}

///|
fn rule_json(rule : MMRule) -> Json {
  jobject([
    ("label", jstring(rule.label)),
    ("kind", jstring(rule.kind)),
    ("conclusion", jstrings(rule.conclusion)),
    (
      "mandatory_hypotheses",
      Json::array(
        rule.mandatory_hypotheses.map(h => {
          jobject([
            ("label", jstring(h.label)),
            ("kind", jstring(h.kind)),
            ("expression", jstrings(h.expression)),
          ])
        }),
      ),
    ),
    ("disjoint", Json::array(rule.disjoint.map(p => jstrings([p.0, p.1])))),
  ])
}

///|
fn rules_json(page : MMRulePage) -> Json {
  jobject([
    ("rules", Json::array(page.rules.map(rule_json))),
    ("total", jnumber(page.total)),
    ("offset", jnumber(page.offset)),
  ])
}
