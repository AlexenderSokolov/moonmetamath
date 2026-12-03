// Versioned wire adapter. All semantic operations below call the native core.

///|
pub struct Engine {
  priv databases : Map[String, MMDatabase]
  priv sessions : Map[String, (String, MMSession)]
  priv repairs : Map[String, (String, MMRepair)]
}

///|
pub fn new_engine() -> Engine {
  { databases: Map([]), sessions: Map([]), repairs: Map([]), }
}

///|
let default_engine : Engine = new_engine()

///|
let wire_serial : Array[Int32] = [0]

///|
// Decimal digits avoid bounded integer wraparound reviving an expired handle.
fn next_wire_id(prefix : String) -> String {
  let mut digit = 0
  while digit < wire_serial.length() && wire_serial[digit] == 9 {
    wire_serial[digit] = 0
    digit = digit + 1
  }
  if digit == wire_serial.length() {
    wire_serial.push(1)
  } else {
    wire_serial[digit] = wire_serial[digit] + 1
  }
  let characters : Array[String] = []
  for i = wire_serial.length() - 1; i >= 0; i = i - 1 {
    characters.push(wire_serial[i].to_string())
  }
  prefix + characters.join("")
}

///|
fn exact_rules_json(
  db : MMDatabase,
  target : String,
  labels : Array[String],
) -> Result[Json, MMError] {
  let resolved = match resolve_exact_rules(db, target, labels) {
    Ok(value) => value
    Err(error) => return Err(error)
  }
  let mandatory : Array[String] = []
  let missing : Array[String] = []
  let oversized : Array[String] = []
  let rules : Array[Json] = []
  if labels.is_empty() {
    let mut bytes = WIRE_MAX_EXACT_BYTES - 2
    for label in resolved.target_hypotheses {
      let size = jstring(label).stringify().length() + 1
      if size <= bytes {
        mandatory.push(label)
        bytes -= size
      }
    }
  } else {
    mandatory.append(resolved.mandatory)
  }
  let mut remaining = WIRE_MAX_EXACT_BYTES - 2
  for entry in resolved.entries {
    let (label, rule) = entry
    match rule {
      None => missing.push(label)
      Some(described) => {
        let encoded = rule_json(described)
        let bytes = encoded.stringify().length() + 1
        if bytes <= remaining {
          rules.push(encoded)
          remaining -= bytes
        } else {
          oversized.push(label)
        }
      }
    }
  }
  Ok(
    jobject([
      ("rules", Json::array(rules)),
      ("missing", jstrings(missing)),
      ("oversized", jstrings(oversized)),
      ("mandatory", jstrings(mandatory)),
    ]),
  )
}

///|
fn dispatch_load(
  engine : Engine,
  req : Json,
  limits : Limits,
) -> Result[(Json, Json, Array[MMError]), MMError] {
  if engine.databases.length() >= WIRE_MAX_DATABASE_HANDLES {
    return Err(
      wire_error(
        "ResourceLimit", "Database handle limit reached; reset context",
      ),
    )
  }
  let entry = match field_string(req, "entry") {
    Ok(v) => v
    Err(e) => return Err(e)
  }
  let items = match json_field(req, "sources") {
    Some(Array(a)) => a
    _ => return Err(wire_error("InputError", "sources must be an array"))
  }
  let sources : Array[(String, String)] = []
  for item in items {
    match item {
      Object(fields) =>
        for key, _ in fields {
          if key != "source_id" && key != "text" {
            return Err(wire_error("InputError", "Unknown source field: " + key))
          }
        }
      _ => return Err(wire_error("InputError", "Each source must be an object"))
    }
    let source = match field_string(item, "source_id") {
      Ok(v) => v
      Err(e) => return Err(e)
    }
    let text = match field_string(item, "text") {
      Ok(v) => v
      Err(e) => return Err(e)
    }
    sources.push((source, text))
  }
  let db = match parse_sources_with_limits(entry, sources, limits) {
    Ok(v) => v
    Err(e) => return Err(e)
  }
  let id = next_wire_id("db-")
  engine.databases[id] = db
  Ok(
    (
      jobject([
        ("database_id", jstring(id)),
        ("declaration_count", jnumber(db.statements.length())),
        ("verified_count", jnumber(0)),
      ]),
      Json::null(),
      [],
    ),
  )
}

///|
fn export_result_json(result : MMExport) -> Json {
  jobject([
    ("text", jstring(result.text)),
    ("new_label", jstring(result.new_label)),
    ("source_ids", jstrings(result.source_ids)),
  ])
}

///|
fn dispatch_unload_database(
  engine : Engine,
  id : String,
) -> Result[(Json, Json, Array[MMError]), MMError] {
  for _, (owner, _) in engine.sessions {
    if owner == id {
      return Err(
        wire_error(
          "DatabaseInUse", "Close all sessions before unloading their database",
        ),
      )
    }
  }
  for _, (owner, _) in engine.repairs {
    if owner == id {
      return Err(
        wire_error(
          "DatabaseInUse", "Close all sessions before unloading their database",
        ),
      )
    }
  }
  engine.databases.remove(id)
  Ok((Json::null(), Json::null(), []))
}

///|
fn dispatch_create_goal(
  engine : Engine,
  db : MMDatabase,
  req : Json,
  limits : Limits,
) -> Result[(Json, Json, Array[MMError]), MMError] {
  let include_report = match opt_bool(req, "include_report", false) {
    Ok(v) => v
    Err(e) => return Err(e)
  }
  if engine.databases.length() >= WIRE_MAX_DATABASE_HANDLES {
    return Err(
      wire_error(
        "ResourceLimit", "Database handle limit reached; reset context",
      ),
    )
  }
  let context = match field_string(req, "context_label") {
    Ok(v) => v
    Err(e) => return Err(e)
  }
  let label = match field_string(req, "new_label") {
    Ok(v) => v
    Err(e) => return Err(e)
  }
  let goal : Array[String] = []
  match json_field(req, "goal") {
    Some(Array(tokens)) =>
      for token in tokens {
        match token {
          String(s) => goal.push(s)
          _ =>
            return Err(
              wire_error("InputError", "goal must be an array of strings"),
            )
        }
      }
    _ =>
      return Err(wire_error("InputError", "goal must be an array of strings"))
  }
  let (created, report) = match
    create_goal_with_report(db, context, label, goal, limits) {
    Ok(c) => c
    Err(e) => return Err(e)
  }
  let created_id = next_wire_id("db-")
  engine.databases[created_id] = created.database
  let fields = [
    ("database_id", jstring(created_id)),
    ("target_label", jstring(created.target_label)),
    ("entry", jstring(created.entry)),
    (
      "sources",
      Json::array(
        created.sources.map(p => {
          jobject([("source_id", jstring(p.0)), ("text", jstring(p.1))])
        }),
      ),
    ),
    ("goal", jstrings(created.goal)),
    (
      "active_hypotheses",
      Json::array(
        created.active_hypotheses.map(p => {
          jobject([("label", jstring(p.0)), ("expression", jstrings(p.1))])
        }),
      ),
    ),
    ("disjoint", Json::array(created.disjoint.map(p => jstrings([p.0, p.1])))),
  ]
  if include_report {
    fields.push(("report", goal_report_json(report)))
  }
  Ok((jobject(fields), Json::null(), []))
}

///|
fn dispatch_theorems(
  db : MMDatabase,
  req : Json,
) -> Result[(Json, Json, Array[MMError]), MMError] {
  let query = match opt_string(req, "query", "") {
    Ok(v) => v
    Err(e) => return Err(e)
  }
  let offset = match opt_int(req, "offset", 0) {
    Ok(v) => v
    Err(e) => return Err(e)
  }
  let limit = match opt_int(req, "limit", 20) {
    Ok(v) => v
    Err(e) => return Err(e)
  }
  if limit > 100 {
    return Err(wire_error("InputError", "Theorem limit must be 0..100"))
  }
  let theorems : Array[Json] = []
  let mut total = 0
  if query.is_empty() {
    total = db.theorem_indices.length()
    if offset < total {
      let count = if limit < total - offset { limit } else { total - offset }
      for index = 0; index < count; index = index + 1 {
        let decl = db.statements[db.theorem_indices[offset + index]]
        theorems.push(theorem_summary_json(decl))
      }
    }
  } else {
    for index in db.theorem_indices {
      let decl = db.statements[index]
      if !decl.label.contains(query) &&
        !decl.expression.join(" ").contains(query) {
        continue
      }
      if total >= offset && theorems.length() < limit {
        theorems.push(theorem_summary_json(decl))
      }
      total = total + 1
    }
  }
  Ok(
    (
      jobject([
        ("theorems", Json::array(theorems)),
        ("total", jnumber(total)),
        ("offset", jnumber(offset)),
      ]),
      Json::null(),
      [],
    ),
  )
}

///|
fn dispatch_rules(
  db : MMDatabase,
  req : Json,
) -> Result[(Json, Json, Array[MMError]), MMError] {
  let target = match field_string(req, "target_label") {
    Ok(v) => v
    Err(e) => return Err(e)
  }
  let query = match opt_string(req, "query", "") {
    Ok(v) => v
    Err(e) => return Err(e)
  }
  let typecode = match opt_string(req, "typecode", "") {
    Ok(v) => v
    Err(e) => return Err(e)
  }
  let offset = match opt_int(req, "offset", 0) {
    Ok(v) => v
    Err(e) => return Err(e)
  }
  let limit = match opt_int(req, "limit", 20) {
    Ok(v) => v
    Err(e) => return Err(e)
  }
  let page = match search_rules(db, target, query, typecode, offset, limit) {
    Ok(p) => p
    Err(e) => return Err(e)
  }
  Ok((rules_json(page), Json::null(), []))
}

///|
fn dispatch_database_op(
  engine : Engine,
  req : Json,
  op : String,
  limits : Limits,
) -> Result[(Json, Json, Array[MMError]), MMError] {
  let id = match field_string(req, "database_id") {
    Ok(v) => v
    Err(e) => return Err(e)
  }
  let db = match engine.databases.get(id) {
    Some(v) => v
    None =>
      return Err(
        wire_error("UnknownDatabase", "Unknown or expired database handle"),
      )
  }
  match op {
    "unload_database" => dispatch_unload_database(engine, id)
    "rules_exact" => {
      let target = match field_string(req, "target_label") {
        Ok(value) => value
        Err(error) => return Err(error)
      }
      let labels = match
        repair_labels(
          json_field(req, "labels").unwrap_or(Json::null()),
          WIRE_MAX_EXACT_LABELS,
        ) {
        Ok(value) => value
        Err(error) => return Err(error)
      }
      exact_rules_json(db, target, labels).map(value => {
        (value, Json::null(), [])
      })
    }
    "rules" => dispatch_rules(db, req)
    "create_goal" => dispatch_create_goal(engine, db, req, limits)
    "verify" => {
      let report = verify_database(db, limits)
      Ok((report_json(report), jstring(report.outcome), report.diagnostics))
    }
    "theorems" => dispatch_theorems(db, req)
    "list" => {
      let theorems : Array[Json] = []
      for index in db.theorem_indices {
        let decl = db.statements[index]
        theorems.push(
          jobject([
            ("label", jstring(decl.label)),
            ("decl_id", jnumber(decl.order)),
            ("status", jstring(decl.status)),
            ("goal", jstrings(decl.expression)),
            ("proof", jstrings(decl.proof)),
          ]),
        )
      }
      Ok((jobject([("theorems", Json::array(theorems))]), Json::null(), []))
    }
    _ => {
      let target = match field_string(req, "target_label") {
        Ok(v) => v
        Err(e) => return Err(e)
      }
      if op == "replay" {
        let session = match replay_proof(db, target, limits) {
          Ok(v) => v
          Err(e) => return Err(e)
        }
        return Ok(
          (
            jobject([
              ("view", view_json(session)),
              ("events", Json::array(session.events.map(event_json))),
              ("mode", jstring("replay")),
            ]),
            jstring("valid"),
            [],
          ),
        )
      }
      if engine.sessions.length() + engine.repairs.length() >=
        WIRE_MAX_SESSION_HANDLES {
        return Err(
          wire_error(
            "ResourceLimit", "Session handle limit reached; reset context",
          ),
        )
      }
      let session = match start_proof(db, target, limits) {
        Ok(v) => v
        Err(e) => return Err(e)
      }
      let sid = next_wire_id("session-")
      engine.sessions[sid] = (id, session)
      Ok(
        (
          jobject([("session_id", jstring(sid)), ("view", view_json(session))]),
          Json::null(),
          [],
        ),
      )
    }
  }
}

///|
fn dispatch_session_op(
  engine : Engine,
  req : Json,
  op : String,
) -> Result[(Json, Json, Array[MMError]), MMError] {
  let sid = match field_string(req, "session_id") {
    Ok(v) => v
    Err(e) => return Err(e)
  }
  let session = match engine.sessions.get(sid) {
    Some((_, v)) => v
    None =>
      return Err(
        wire_error("UnknownSession", "Unknown or expired session handle"),
      )
  }
  if op == "close_session" {
    engine.sessions.remove(sid)
    return Ok((Json::null(), Json::null(), []))
  }
  if op == "apply_label" || op == "preview" {
    let label = match field_string(req, "label") {
      Ok(v) => v
      Err(e) => return Err(e)
    }
    if op == "preview" {
      let (event, view) = match preview_label(session, label) {
        Ok(p) => p
        Err(e) => return Err(e)
      }
      return Ok(
        (
          jobject([
            ("event", event_json(event)),
            ("view", session_view_json(view)),
          ]),
          Json::null(),
          [],
        ),
      )
    }
    let event = match apply_label(session, label) {
      Ok(v) => v
      Err(e) => return Err(e)
    }
    return Ok(
      (
        jobject([("event", event_json(event)), ("view", view_json(session))]),
        Json::null(),
        [],
      ),
    )
  }
  if op == "rewind" {
    let n = match field_int(req, "successful_step_count") {
      Ok(v) => v
      Err(e) => return Err(e)
    }
    match rewind(session, n) {
      Ok(_) => ()
      Err(e) => return Err(e)
    }
    return Ok((jobject([("view", view_json(session))]), Json::null(), []))
  }
  if op == "finish" {
    match finish(session) {
      Ok(_) => ()
      Err(e) => return Err(e)
    }
    return Ok((jobject([("view", view_json(session))]), jstring("valid"), []))
  }
  if op == "export" {
    let label = match field_string(req, "new_label") {
      Ok(v) => v
      Err(e) => return Err(e)
    }
    let result = match export_normal_proof(session, label) {
      Ok(v) => v
      Err(e) => return Err(e)
    }
    return Ok((export_result_json(result), jstring("valid"), []))
  }
  Ok((jobject([("view", view_json(session))]), Json::null(), []))
}

///|
priv enum DispatchRoute {
  ResetOp
  LoadOp
  DatabaseOp
  SessionOp
  RepairOp
}

///|
fn operation_spec(op : String) -> (DispatchRoute, Array[String])? {
  match op {
    "reset" => Some((ResetOp, []))
    "load" => Some((LoadOp, ["entry", "sources", "limits"]))
    "verify" | "list" => Some((DatabaseOp, ["database_id", "limits"]))
    "theorems" =>
      Some((DatabaseOp, ["database_id", "query", "offset", "limit"]))
    "unload_database" => Some((DatabaseOp, ["database_id"]))
    "start" | "replay" =>
      Some((DatabaseOp, ["database_id", "target_label", "limits"]))
    "rules" =>
      Some(
        (
          DatabaseOp,
          [
            "database_id", "target_label", "query", "typecode", "offset", "limit",
          ],
        ),
      )
    "rules_exact" =>
      Some((DatabaseOp, ["database_id", "target_label", "labels"]))
    "create_goal" =>
      Some(
        (
          DatabaseOp,
          [
            "database_id", "context_label", "new_label", "goal", "limits", "include_report",
          ],
        ),
      )
    "apply_label" | "preview" => Some((SessionOp, ["session_id", "label"]))
    "rewind" => Some((SessionOp, ["session_id", "successful_step_count"]))
    "export" => Some((SessionOp, ["session_id", "new_label"]))
    "inspect" | "finish" | "close_session" => Some((SessionOp, ["session_id"]))
    "repair_start" =>
      Some(
        (
          RepairOp,
          [
            "database_id", "target_label", "initial_labels", "limits", "mode", "selection",
            "path_limit",
          ],
        ),
      )
    "repair_submit" =>
      Some((RepairOp, ["repair_id", "expected_round", "base", "labels"]))
    "repair_try" =>
      Some((RepairOp, ["repair_id", "expected_round", "candidates"]))
    "repair_export" => Some((RepairOp, ["repair_id", "new_label"]))
    "repair_inspect" | "repair_close" | "goal_plan" =>
      Some((RepairOp, ["repair_id"]))
    _ => None
  }
}

///|
fn dispatch_request(
  engine : Engine,
  req : Json,
) -> Result[(Json, Json, Array[MMError]), MMError] {
  let op = match field_string(req, "operation") {
    Ok(v) => v
    Err(e) => return Err(e)
  }
  let (route, allowed) = match operation_spec(op) {
    Some(spec) => spec
    None => return Err(wire_error("InputError", "Unknown operation: " + op))
  }
  let object = match req {
    Object(o) => o
    _ => return Err(wire_error("InputError", "Request must be object"))
  }
  for key, _ in object {
    if key != "schema_version" &&
      key != "request_id" &&
      key != "operation" &&
      !allowed.contains(key) {
      return Err(wire_error("InputError", "Unknown field: " + key))
    }
  }
  let limits = match json_field(req, "limits") {
    None => default_limits()
    Some(v) =>
      match limits_from_json(v) {
        Ok(l) => l
        Err(e) => return Err(e)
      }
  }
  match route {
    ResetOp => {
      engine.databases.clear()
      engine.sessions.clear()
      engine.repairs.clear()
      Ok((Json::null(), Json::null(), []))
    }
    RepairOp => dispatch_repair(engine, req, op, limits)
    LoadOp => dispatch_load(engine, req, limits)
    DatabaseOp => dispatch_database_op(engine, req, op, limits)
    SessionOp => dispatch_session_op(engine, req, op)
  }
}

///|
/// Process one schema-version-1 request; contexts are local to this instance.
pub fn dispatch_json(request : String) -> String {
  dispatch_engine(default_engine, request)
}

///|
/// Process one schema-version-1 request in an explicitly owned context.
pub fn dispatch_engine(engine : Engine, request : String) -> String {
  let req = @json.parse(request) catch {
    _ =>
      return wire_response(
          "unknown",
          "",
          Json::null(),
          Json::null(),
          [wire_error("InputError", "Malformed JSON")],
          false,
        )
        |> wire_stringify
  }
  let op = match json_field(req, "operation") {
    Some(String(v)) => v
    _ => "unknown"
  }
  let id = match json_field(req, "request_id") {
    Some(String(v)) => v
    _ =>
      return wire_response(
          op,
          "",
          Json::null(),
          Json::null(),
          [wire_error("InputError", "request_id must be a string")],
          false,
        )
        |> wire_stringify
  }
  if json_field(req, "schema_version") != Some(Json::number(1.0)) {
    return wire_response(
        op,
        id,
        Json::null(),
        Json::null(),
        [wire_error("InputError", "schema_version must equal 1")],
        false,
      )
      |> wire_stringify
  }
  match dispatch_request(engine, req) {
    Ok((data, outcome, diagnostics)) =>
      wire_response(op, id, data, outcome, diagnostics, true) |> wire_stringify
    Err(e) =>
      wire_response(
        op,
        id,
        Json::null(),
        if is_resource_limit(e.code) {
          jstring("resource_limit")
        } else {
          Json::null()
        },
        [e],
        false,
      )
      |> wire_stringify
  }
}
