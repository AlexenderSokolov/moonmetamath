///|
fn one_hop_fixture(right~ : Bool = true) -> GoalSearch {
  let text = [
    "$c wff |- ( ) -> -. $. $v ph ps ch th $. ",
    "wph $f wff ph $. wps $f wff ps $. wch $f wff ch $. wth $f wff th $. ",
    "wi $a wff ( ph -> ps ) $. wn $a wff -. ph $. ",
    "${ lift.1 $e |- ( ph -> ps ) $. lift $a |- ( ph -> ( ch -> ps ) ) $. $} ",
    "${ major $e |- ( -. ph -> ( -. ps -> ch ) ) $. ",
    "minor.a $e |- ( ph -> ch ) $. minor.b $e |- ( ps -> ch ) $. combine $a |- ch $. $} ",
    "${ context $e |- ( -. ph -> ( -. ps -> ( -. ch -> th ) ) ) $. ",
    "left $e |- ( ph -> th ) $. ",
    if right {
      "right $e |- ( ps -> th ) $. "
    } else {
      ""
    },
    "target $p |- th $= ? $. $}",
  ].join("")
  goal_search(session_fixture(text, "target"))
}

///|
test "goal_one_hop_priority moves one alternative after proving both missing premises" {
  let goal = ["|-", "(", "-.", "ch", "->", "th", ")"]
  let expected = [
    [
      "|-", "(", "-.", "ph", "->", "(", "-.", "ps", "->", "(", "-.", "ch", "->",
      "th", ")", ")", ")",
    ],
    ["|-", "(", "ph", "->", "(", "-.", "ch", "->", "th", ")", ")"],
    ["|-", "(", "ps", "->", "(", "-.", "ch", "->", "th", ")", ")"],
  ]
  let search = one_hop_fixture()
  let options = goal_alternatives(search, goal, [])
  let index = options.search_by(option => option.essential == expected).unwrap()
  let ordered = Array::make(8, options[0])
  ordered.push(options[index])
  let before = search.rule_checks
  assert_eq(goal_one_hop_priority(search, goal, ordered, 8).0, Some(8))
  assert_eq(
    search.solved.get(expr_key(expected[1])),
    Some(["wph", "wth", "wch", "wn", "left", "lift"]),
  )
  assert_eq(
    search.solved.get(expr_key(expected[2])),
    Some(["wps", "wth", "wch", "wn", "right", "lift"]),
  )
  assert_eq(search.rule_checks - before, search.one_hop_checks)
  let after = search.rule_checks
  assert_eq(goal_one_hop_priority(search, goal, ordered, 8).0, Some(8))
  assert_eq(search.rule_checks, after)
  let shorter = ordered[:8].to_owned()
  assert_eq(goal_one_hop_priority(search, goal, shorter, 8), (None, true))
  let missing_right = one_hop_fixture(right=false)
  assert_eq(
    goal_one_hop_priority(missing_right, goal, ordered, 8),
    (None, true),
  )
  assert_false(missing_right.solved.contains(expr_key(expected[2])))
  let near_limit = one_hop_fixture()
  near_limit.rule_checks = GOAL_RULE_CHECK_LIMIT - 1
  assert_eq(goal_one_hop_priority(near_limit, goal, ordered, 8).0, None)
  assert_eq(near_limit.rule_checks, GOAL_RULE_CHECK_LIMIT - 1)
  near_limit.rule_checks = 0
  near_limit.expanded = near_limit.expansion_limit - 1
  assert_eq(goal_one_hop_priority(near_limit, goal, ordered, 8).0, None)
  assert_eq(near_limit.expanded, near_limit.expansion_limit - 1)
}

///|
test "goal_hop_try stops at its probe limits without losing later syntax proofs" {
  let search = one_hop_fixture()
  let goal = ["|-", "(", "ph", "->", "(", "-.", "ch", "->", "th", ")", ")"]
  let facts = Map([("|- ( ph -> th )", ["left"])])
  let cap = search.rule_checks + 1
  assert_eq(goal_hop_try(search, goal, facts, cap), (None, false))
  assert_eq(search.rule_checks, cap)
  let match_limit = search.matches + 1
  assert_eq(
    goal_hop_try(search, goal, facts, cap + 24, match_limit~),
    (None, false),
  )
  assert_eq(search.matches, match_limit)
  assert_eq(
    goal_hop_try(search, goal, facts, cap + 24),
    (Some(["wph", "wth", "wch", "wn", "left", "lift"]), true),
  )
}

///|
test "goal_hop_try rejects an otherwise matching substitute that violates disjointness" {
  let text = "$c wff |- ( ) -> $. $v ph ps $. wph $f wff ph $. wps $f wff ps $. " +
    "${ $d ph ps $. h $e |- ph $. impl $a |- ( ph -> ps ) $. $} " +
    "${ active $e |- ph $. target $p |- ( ph -> ph ) $= ? $. $}"
  let search = goal_search(session_fixture(text, "target"))
  let goal = ["|-", "(", "ph", "->", "ph", ")"]
  let facts = Map([("|- ph", ["active"])])
  assert_eq(goal_hop_try(search, goal, facts, search.rule_checks + 24).0, None)
  assert_false(search.solved.contains(expr_key(goal)))
}

///|
fn typed_reflexive_fixture(typed~ : Bool) -> GoalSearch {
  let prefix = "$c term |- bool : |= $. $v A B $. ta $f term A $. tb $f term B $. " +
    "${ typ $e |- A : bool $. reflex $a |- A |= A $. $} ${ "
  let active = if typed { "available $e |- A : bool $. " } else { "" }
  goal_search(
    session_fixture(
      prefix + active + "target $p |- A |= A $= ? $. $}",
      "target",
    ),
  )
}

///|
test "goal depth boundary closes and caches a genuinely typed reflexive premise" {
  let goal = ["|-", "A", "|=", "A"]
  let search = typed_reflexive_fixture(typed=true)
  let checks = search.rule_checks
  assert_eq(
    find_goal_proof_step(search, goal, [], 0).0,
    Some(["ta", "available", "reflex"]),
  )
  assert_true(search.rule_checks > checks)
  assert_eq(
    search.solved.get(expr_key(goal)),
    Some(["ta", "available", "reflex"]),
  )
  let limited = typed_reflexive_fixture(typed=true)
  limited.expanded = limited.expansion_limit - 1
  assert_eq(find_goal_proof_step(limited, goal, [], 0), (None, false))
  assert_false(limited.solved.contains(expr_key(goal)))
  let untyped = typed_reflexive_fixture(typed=false)
  assert_eq(find_goal_proof_step(untyped, goal, [], 0).0, None)
  assert_false(untyped.solved.contains(expr_key(goal)))
}

///|
test "goal depth boundary consumes an active typing premise" {
  let search = goal_search(
    session_fixture(
      "$c term |- bool other : |= $. $v A $. ta $f term A $. " +
      "derived $a |- A : other $. ${ typ $e |- A : other $. " +
      "reflex $a |- A |= A $. $} ${ live_type $e |- A : bool $. " +
      "target $p |- A |= A $= ? $. $}",
      "target",
    ),
  )
  assert_eq(
    goal_syntax_step(search, ["|-", "A", ":", "other"], 2).0,
    Some(["ta", "derived"]),
  )
  let goal = ["|-", "A", "|=", "A"]
  assert_eq(find_goal_proof_step(search, goal, [], 0).0, None)
  assert_false(search.solved.contains(expr_key(goal)))
}
