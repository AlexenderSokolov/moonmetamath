///|
test "paired candidate completion still tries its sibling on the shared budget" {
  let session = session_fixture(
    "$c t a b $. axa $a t a $. axb $a t b $. target $p t a $= axa $.", "target",
  )
  let paired = new_paired_repair(session, "progress", 2)
  let repair : MMRepair = {
    session,
    mode: Paired(paired),
    rounds: 0,
    work: 0,
    checkpoint: None,
    failure: None,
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

///|
test "paired obligation evidence upgrades from different_instance to resolved or repeated in the same batch" {
  let text = "$c wff |- a b c $. $v x $. fx $f wff x $. " +
    "wa $a wff a $. wb $a wff b $. " +
    "pa $a |- a $. pb $a |- b $. " +
    "${ h $e |- x $. use $a |- x $. $} " +
    "${ g1 $e |- b $. g2 $e |- a $. finish $a |- c $. $} " +
    "target $p |- c $= ? $."
  let session = session_fixture(text, "target")
  let paired = new_paired_repair(session, "evidence", 2)
  let repair : MMRepair = {
    session,
    mode: Paired(paired),
    rounds: 0,
    work: 0,
    checkpoint: None,
    failure: None,
    stop_reason: None,
  }
  // Round 1 seeds EssentialMismatch on `use` expecting `|- a` (with `x = a`, stack top `|- b`).
  assert_true(
    try_paired_repair(repair, paired, 1, [
      { base: "current", path_id: Some("p0"), labels: ["wa", "pb", "use"], },
    ])
    is Ok(_),
  )
  let root_id = paired.paths[0].id
  assert_true(paired.paths[0].obligation is Some(_))
  // Round 2 from checkpoint (empty stack):
  // Candidate 0 invokes `use` first on `x = b` (different_instance), then on `x = a` (resolved) and completes.
  // Candidate 1 invokes `use` first on `x = b` (different_instance), then fails `use` on `x = a` with `pb` (repeated).
  assert_true(
    try_paired_repair(repair, paired, 2, [
      {
        base: "checkpoint",
        path_id: Some(root_id),
        labels: ["wb", "pb", "use", "wa", "pa", "use", "finish"],
      },
      {
        base: "checkpoint",
        path_id: Some(root_id),
        labels: ["wb", "pb", "use", "wa", "pb", "use"],
      },
    ])
    is Ok(_),
  )
  assert_eq(paired.attempts[0].evidence, "resolved")
  assert_eq(paired.attempts[1].evidence, "repeated")
}
