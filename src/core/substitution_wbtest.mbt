///|
test "bounded substitution preserves order across bound and unbound tokens" {
  let db = proof_fixture("$c t a $. test $p t a $= ? $.")
  let target = db.statements[db.labels["test"]]
  let expression = ["t", "x", "y", "a"]
  let substitutions = Map([("x", ["a", "t"]), ("y", [])])
  let flattened : Array[String] = []
  for token in expression {
    for item in substitutions.get(token).unwrap_or([token]) {
      flattened.push(item)
    }
  }
  assert_eq(flattened, ["t", "a", "t", "a"])
  match
    bounded_substitute(expression, substitutions, flattened.length(), target) {
    Ok(actual) => assert_eq(actual, flattened)
    Err(err) => fail(err.message)
  }
  match
    bounded_substitute(
      expression,
      substitutions,
      flattened.length() - 1,
      target,
    ) {
    Ok(_) => fail("accepted an expression above the token limit")
    Err(err) => assert_eq(err.code, "ResourceLimit")
  }
  match bounded_substitute(["y"], substitutions, 0, target) {
    Ok(actual) => assert_eq(actual, [])
    Err(err) => fail(err.message)
  }
}

///|
test "over-limit substitution leaves stack step budget and events intact" {
  let db = proof_fixture(
    "$c t a $. $v x $. fx $f t x $. dup $a t x x $. seed $a t a $. goal $p t a a $= ? $.",
  )
  let limits = { ..default_limits(), max_expression_tokens: 2, }
  let session = match start_proof(db, "goal", limits) {
    Ok(value) => value
    Err(err) => fail(err.message)
  }
  assert_applied(session, "seed")
  let before = inspect_session(session)
  let event_before = session.events[0]
  let retained_before = session.retained_tokens
  match apply_label(session, "dup") {
    Ok(_) => fail("accepted an expression above the token limit")
    Err(err) => assert_eq(err.code, "ResourceLimit")
  }
  let after = inspect_session(session)
  assert_eq(after.stack, before.stack)
  assert_eq(after.successful_step_count, 1)
  assert_eq(session.labels, ["seed"])
  assert_eq(session.operations, 1)
  assert_eq(session.events.length(), 1)
  assert_eq(session.events[0].label, event_before.label)
  assert_eq(session.events[0].result, event_before.result)
  assert_eq(session.retained_tokens, retained_before)
  assert_eq(session.saved.length(), 0)
}
