///|
fn judgment_bridge_fixture(definition : String, before_target : Bool) -> String {
  let prefix = "$c term |- |= = [ ] ( ) A B K T $. $v R S Z x y $. " +
    "fr $f term R $. fs $f term S $. fz $f term Z $. fx $f term x $. fy $f term y $. " +
    "ta $a term A $. tb $a term B $. tk $a term K $. tt $a term T $. tp $a term ( x y ) $. " +
    "${ left.1 $e |- R |= S $. right.1 $e |- S |= Z $. join $a |- R |= Z $. $} " +
    "left $a |- A |= K $. right $a |- K |= B $. "
  let target = "target $p |- A |= B $= ? $. "
  prefix +
  (if before_target { definition + target } else { target + definition })
}

///|
test "a visible typed definition supplies a shared term in a judgment" {
  let text = judgment_bridge_fixture("def $a |- T |= [ A = K ] $. ", true)
  let search = goal_search(session_fixture(text, "target"))
  assert_eq(search.bridge_equations.length(), 1)
  assert_eq(search.solved.get("|- T |= [ A = K ]"), Some(["def"]))
  let plan = goal_plan_fixture(text, "target")
  guard json_field(plan, "candidates") is Some(Array(candidates)) else {
    fail(plan.stringify())
  }
  assert_eq(candidates.length(), 1)
  assert_eq(
    json_field(candidates[0], "labels"),
    Some(jstrings(["ta", "tk", "tb", "left", "right", "join"])),
  )
}

///|
test "a future or disjoint-inapplicable definition supplies no witness" {
  let future = judgment_bridge_fixture("def $a |- T |= [ A = K ] $. ", false)
  let future_search = goal_search(session_fixture(future, "target"))
  assert_true(future_search.bridge_equations.is_empty())
  let invalid = judgment_bridge_fixture(
    "${ $d x y $. def $a |- T |= [ A = ( x y ) ] $. $} ", true,
  )
  let invalid_search = goal_search(session_fixture(invalid, "target"))
  assert_true(invalid_search.bridge_equations.is_empty())
  assert_false(invalid_search.solved.contains("|- T |= [ A = ( x y ) ]"))
}

///|
test "cutting off a judgment preview leaves matching work for the ordinary search" {
  let text = judgment_bridge_fixture("def $a |- T |= [ A = K ] $. ", true)
  let search = goal_search(session_fixture(text, "target"))
  search.matches = GOAL_PATTERN_LIMIT - 16
  search.rule_checks = GOAL_RULE_CHECK_LIMIT - 32
  guard reserve_goal_bridge_preview(
      search,
      GOAL_RULE_CHECK_LIMIT,
      GOAL_PATTERN_LIMIT,
    )
    is Some((rule_limit, match_limit, visit_limit)) else {
    fail("preview receives a bounded share")
  }
  assert_eq(match_limit, GOAL_PATTERN_LIMIT - 12)
  assert_eq(rule_limit, GOAL_RULE_CHECK_LIMIT - 24)
  let term = ["term", "(", "x", "y", ")"]
  let saved_limit = search.expansion_limit
  search.expansion_limit = visit_limit
  let (probe, complete) = goal_syntax_step(
    search,
    term,
    4,
    rule_limit~,
    match_limit~,
  )
  assert_eq(probe, None)
  assert_false(complete)
  assert_eq(search.matches, match_limit)
  search.expansion_limit = saved_limit
  let (normal, _) = goal_syntax_step(search, term, 4)
  assert_eq(normal, Some(["fx", "fy", "tp"]))
}

///|
test "judgment scan exhaustion does not cache a partial set of alternatives" {
  let text = judgment_bridge_fixture("def $a |- T |= [ A = K ] $. ", true)
  let search = goal_search(session_fixture(text, "target"))
  search.bridge_scans = GOAL_BRIDGE_PLAN_SCANS
  let goal = search.target.expression
  ignore(find_goal_proof_step(search, goal, [], 3, root=true))
  assert_false(search.alternatives.contains(stack_key(goal, [])))
}

///|
test "checkpoint suffix requires the exact accepted prefix even when stacks coincide" {
  let text = "$c t seed done $. seed-step $a t seed $. " +
    "${ h $e t seed $. keep $a t seed $. alternate $a t seed $. finish-step $a t done $. $} " +
    "target $p t done $= ? $."
  let session = session_fixture(text, "target")
  let prefix = ["seed-step"]
  for _ in 1..<repair_batch_limit {
    prefix.push("keep")
  }
  let other = prefix.copy()
  other[repair_batch_limit - 1] = "alternate"
  let repairs = [prefix, other].map(labels => {
    guard start_repair(session.db, "target", session.limits, [], SearchMode)
      is Ok(repair) else {
      fail("could not start repair")
    }
    assert_true(
      try_repair(repair, 1, [{ base: "current", labels, path_id: None, }])
      is Ok(_),
    )
    assert_eq(repair.session.labels, labels)
    repair
  })
  let full = prefix.copy()
  full.push("finish-step")
  assert_eq(repairs[0].session.stack, repairs[1].session.stack)
  assert_eq(goal_checkpoint_suffix(repairs[0], full), Some(["finish-step"]))
  assert_eq(goal_checkpoint_suffix(repairs[1], full), None)
}
