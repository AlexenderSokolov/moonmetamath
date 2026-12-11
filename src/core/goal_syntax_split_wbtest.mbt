///|
fn syntax_split_fixture(
  disjoint~ : Bool = false,
  late~ : Bool = false,
) -> GoalSearch {
  let text = [
    "$c term var type |- ( ) \\ : . ok $. $v x al be A B $. ",
    "vx $f var x $. val $f type al $. vbe $f type be $. ",
    "ta $f term A $. tb $f term B $. ",
    "validate $a term x : al $. ",
    "bind $a term \\ x : al . A $. ",
    if disjoint {
      "${ $d A B $. app $a term ( A B ) $. $} "
    } else {
      "app $a term ( A B ) $. "
    },
    if late {
      "late $a term ( \\ x : al . \\ x : be . A B ) $. "
    } else {
      ""
    },
    "target $p |- ok $= ? $.",
  ].join("")
  goal_search(session_fixture(text, "target"))
}

///|
test "adjacent syntax variables retain long left and right operands" {
  let lambda = ["\\", "x", ":", "al", ".", "\\", "x", ":", "be", ".", "A"]
  let left = ["term", "("]
  left.append(lambda)
  left.append(["B", ")"])
  let right = ["term", "(", "B"]
  right.append(lambda)
  right.push(")")
  let abstraction = ["vx", "val", "vx", "vbe", "ta", "bind", "bind"]
  let left_labels = abstraction.copy()
  left_labels.append(["tb", "app"])
  let right_labels = ["tb"]
  right_labels.append(abstraction)
  right_labels.push("app")
  assert_eq(
    goal_syntax_step(syntax_split_fixture(), left, 6).0,
    Some(left_labels),
  )
  assert_eq(
    goal_syntax_step(syntax_split_fixture(), right, 6).0,
    Some(right_labels),
  )
}

///|
test "syntax split limits leave a subsequent ordinary search available" {
  let search = syntax_split_fixture()
  let expression = [
    "term", "(", "\\", "x", ":", "al", ".", "\\", "x", ":", "be", ".", "A", "B",
    ")",
  ]
  let rule_limit = search.rule_checks + 2
  let (proof, complete) = goal_syntax_step(search, expression, 6, rule_limit~)
  assert_eq(proof, None)
  assert_false(complete)
  assert_true(search.rule_checks <= rule_limit)
  assert_false(search.syntax_failed.contains(expr_key(expression) + "\n6"))
  assert_true(goal_syntax_step(search, expression, 6).0 is Some(_))
  let ordinary = syntax_split_fixture()
  let right = [
    "term", "(", "B", "\\", "x", ":", "al", ".", "\\", "x", ":", "be", ".", "A",
    ")",
  ]
  let rule_limit = ordinary.rule_checks + 8
  let (proof, _) = goal_syntax_step(ordinary, right, 6, rule_limit~)
  assert_true(proof is Some(_))
  assert_true(ordinary.rule_checks <= rule_limit)
  let ordinary = syntax_split_fixture()
  let match_limit = ordinary.matches + 39
  let expected = ["tb", "vx", "val", "vx", "vbe", "ta", "bind", "bind", "app"]
  assert_eq(
    goal_syntax_step(ordinary, right, 6, match_limit~).0,
    Some(expected),
  )
  assert_true(ordinary.matches <= match_limit)
}

///|
test "a later ordinary syntax rule keeps the matches it needs" {
  let search = syntax_split_fixture(late=true)
  let expression = [
    "term", "(", "\\", "x", ":", "al", ".", "\\", "x", ":", "be", ".", "A", "B",
    ")",
  ]
  let match_limit = search.matches + 57
  assert_eq(
    goal_syntax_step(search, expression, 6, match_limit~).0,
    Some(["vx", "val", "vbe", "ta", "tb", "late"]),
  )
  assert_true(search.matches <= match_limit)
}

///|
test "syntax splitting respects disjoint variables" {
  let search = syntax_split_fixture(disjoint=true)
  let expression = [
    "term", "(", "\\", "x", ":", "al", ".", "\\", "x", ":", "be", ".", "A", "A",
    ")",
  ]
  let app = search.rules.filter(rule => rule.decl.label == "app")[0]
  assert_eq(
    match_goal(search, app, app.decl.expression, expression, []).length(),
    4,
  )
  assert_false(goal_syntax_step(search, expression, 6).0 is Some(_))
}
