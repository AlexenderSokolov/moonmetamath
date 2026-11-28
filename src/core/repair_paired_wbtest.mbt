///|
test "paired candidate completion still tries its sibling on the shared budget" {
  let session = session_fixture(
    "$c t a b $. axa $a t a $. axb $a t b $. target $p t a $= axa $.", "target",
  )
  let paired = new_paired_repair(session, "progress", 2)
  let repair : MMRepair = {
    session,
    search: None,
    paired: Some(paired),
    rounds: 0,
    work: 0,
    checkpoint: None,
    failure: Json::null(),
    stop_reason: None,
  }
  let batch : Array[MMRepairCandidate] = [
    { base: "current", path_id: Some("p0"), labels: ["axa"], },
    { base: "current", path_id: Some("p0"), labels: ["axb"], },
  ]
  assert_true(try_paired_repair(repair, paired, 1, batch) is Ok(_))
  assert_eq(paired.selected_candidate, Some(0))
  assert_eq(repair.work, 2)
  assert_eq(repair.session.labels, ["axa"])
  assert_eq(paired.attempts.map(item => item.attempt.status), [
    "candidate", "incomplete",
  ])
}

///|
test "paired wire retains a usable second path across rounds" {
  let engine = new_engine()
  let database_id = lifecycle_id(
    lifecycle_call(engine, "load", [
      ("entry", jstring("paired.mm")),
      (
        "sources",
        Json::array([
          jobject([
            ("source_id", jstring("paired.mm")),
            (
              "text",
              jstring(
                "$c t a b c $. axa $a t a $. axb $a t b $. ${ h $e t a $. keep $a t a $. rule $a t c $. $} target $p t c $= ? $.",
              ),
            ),
          ]),
        ]),
      ),
    ]),
    "database_id",
  )
  let repair_id = lifecycle_id(
    lifecycle_call(engine, "repair_start", [
      ("database_id", jstring(database_id)),
      ("target_label", jstring("target")),
      ("mode", jstring("paired_search")),
      ("selection", jstring("progress")),
      ("path_limit", jnumber(2)),
    ]),
    "repair_id",
  )
  let trial = fn(path_id : String, labels : Array[String]) {
    jobject([
      ("path_id", jstring(path_id)),
      ("base", jstring("current")),
      ("labels", jstrings(labels)),
    ])
  }
  let round_one = lifecycle_call(engine, "repair_try", [
    ("repair_id", jstring(repair_id)),
    ("expected_round", jnumber(1)),
    (
      "candidates",
      Json::array([trial("p0", ["axb"]), trial("p0", ["axa", "keep"])]),
    ),
  ])
  guard json_field(round_one, "data") is Some(first) &&
    json_field(first, "paths") is Some(Array([_, sibling])) else {
    fail(round_one.stringify())
  }
  assert_true(field_int(sibling, "checkpoint") is Ok(0))
  guard field_string(sibling, "path_id") is Ok(path_id) else {
    fail(sibling.stringify())
  }
  let round_two = lifecycle_call(engine, "repair_try", [
    ("repair_id", jstring(repair_id)),
    ("expected_round", jnumber(2)),
    ("candidates", Json::array([trial(path_id, ["rule"])])),
  ])
  guard json_field(round_two, "data") is Some(second) else {
    fail(round_two.stringify())
  }
  assert_true(field_string(second, "state") is Ok("candidate"))
  assert_true(field_int(second, "work_used") is Ok(4))
}
