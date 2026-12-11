///|
fn typed_definition_fixture(
  term_type~ : Bool,
  context_type~ : Bool,
  derive_type~ : Bool = false,
) -> GoalSearch {
  let text = [
    "$c term kind |- : bool |= T. [ ] = ( ) f h $. $v A B R t $. ",
    "ta $f term A $. tb $f term B $. tr $f term R $. kt $f kind t $. ",
    "bool-kind $a kind bool $. ",
    "formf $a term ( f A ) $. formh $a term ( h A ) $. ",
    "eq $a term [ A = B ] $. tru $a term T. $. ",
    "${ type.a $e |- A : bool $. def $a |- T. |= [ ( f A ) = ( h A ) ] $. $} ",
    "${ type.r $e |- R : bool $. local $e |- T. |= A $. weaken $a |- R |= A $. $} ",
    "${ other $e |- R |= A $. equal $e |- R |= [ B = A ] $. elim $a |- R |= B $. $} ",
    "${ premise $e |- R |= A $. extract $a |- A : bool $. $} ",
    "${ floating-type $e |- A : t $. inner $e |- R |= [ A = T. ] $. ",
    "lift-eq $a |- R |= [ ( h A ) = ( h T. ) ] $. $} ",
    "${ ",
    if term_type {
      "typed.a $e |- A : bool $. "
    } else {
      ""
    },
    if context_type {
      "typed.r $e |- R : bool $. "
    } else {
      ""
    },
    if derive_type {
      "known.a $e |- R |= A $. "
    } else {
      ""
    },
    "known $e |- R |= ( h A ) $. target $p |- R |= ( f A ) $= ? $. $}",
  ].join("")
  goal_search(session_fixture(text, "target"))
}

///|
test "a definition fills a hole only after its type and contextual proof are ready" {
  let equality = [
    "|-", "R", "|=", "[", "(", "f", "A", ")", "=", "(", "h", "A", ")", "]",
  ]
  let search = typed_definition_fixture(term_type=true, context_type=true)
  assert_eq(search.typed_definitions.length(), 1)
  assert_eq(search.typed_definitions[0].fact, equality)
  let proof = search.solved.get(expr_key(equality)).unwrap()
  assert_true(proof.contains("typed.a"))
  assert_true(proof.contains("typed.r"))
  assert_true(proof.contains("def"))
  assert_eq(proof.last(), Some("weaken"))
  let target = search.target.expression
  let options = goal_alternatives(search, target, [])
  let index = goal_typed_definition_priority(
    search,
    target,
    options,
    GOAL_PATTERN_LIMIT,
  ).unwrap()
  assert_eq(options[index].label, "elim")
  assert_eq(options[index].essential, [
    ["|-", "R", "|=", "(", "h", "A", ")"],
    equality,
  ])
  let typeless = typed_definition_fixture(term_type=false, context_type=true)
  assert_true(typeless.typed_definitions.is_empty())
  assert_false(typeless.solved.contains(expr_key(equality)))
  let wrong_context = typed_definition_fixture(
    term_type=true,
    context_type=false,
  )
  assert_true(wrong_context.typed_definitions.is_empty())
  assert_false(wrong_context.solved.contains(expr_key(equality)))
}

///|
test "a single typing premise fills an existing binding slot only from proved facts" {
  let search = typed_definition_fixture(
    term_type=false,
    context_type=true,
    derive_type=true,
  )
  let fact = ["|-", "A", ":", "bool"]
  assert_eq(
    search.solved.get(expr_key(fact)),
    Some(["ta", "tr", "known.a", "extract"]),
  )
  assert_true(search.binding_facts.contains(fact))
  assert_eq(search.typed_definitions.length(), 1)
  search.context_terms["kind"] = []
  let index = search.rules
    .search_by(rule => rule.decl.label == "lift-eq")
    .unwrap()
  let rule = search.rules[index]
  let base = [("R", ["R"]), ("A", ["A"])]
  let grounded = fn() {
    let complete : Array[Array[(String, Array[String])]] = []
    goal_complete_bindings(search, rule, base, complete, [])
    complete
  }
  let complete = grounded()
  assert_true(complete.length() <= 8)
  assert_eq(goal_binding(complete[0], "t"), Some(["bool"]))
  search.solved.remove(expr_key(fact))
  assert_true(grounded().is_empty())
}

///|
fn disjoint_definition_fixture(
  left : String,
  right : String,
  active_disjoint~ : Bool,
) -> GoalSearch {
  let text = [
    "$c term |- : bool |= T. [ ] = ( ) f h $. $v A B $. ",
    "ta $f term A $. tb $f term B $. formf $a term ( f A B ) $. formh $a term ( h A ) $. ",
    "${ $d A B $. type.a $e |- A : bool $. def $a |- T. |= [ ( f A B ) = ( h A ) ] $. $} ",
    "${ ",
    if active_disjoint {
      "$d A B $. "
    } else {
      ""
    },
    "typed.a $e |- A : bool $. target $p |- T. |= ( f ",
    left,
    " ",
    right,
    " ) $= ? $. $}",
  ].join("")
  goal_search(session_fixture(text, "target"))
}

///|
test "a typed definition still requires disjoint substitutions in the active context" {
  let enabled = disjoint_definition_fixture("A", "B", active_disjoint=true)
  assert_eq(enabled.typed_definitions.length(), 1)
  let repeated = disjoint_definition_fixture("A", "A", active_disjoint=true)
  assert_true(repeated.typed_definitions.is_empty())
  let unavailable = disjoint_definition_fixture("A", "B", active_disjoint=false)
  assert_true(unavailable.typed_definitions.is_empty())
}

///|
test "a newly proved type makes a definition binding available on retry" {
  let text = "$c term |- ( ) : |= [ ] = T J K G bool $. $v A X Y C $. " +
    "tA $f term A $. tX $f term X $. tY $f term Y $. tC $f term C $. " +
    "tT $a term T $. tJ $a term J $. tK $a term K $. tG $a term G $. " +
    "pair $a term ( X Y ) $. " +
    "${ ready.d $e |- A : bool $. df $a |- T |= [ ( J A ) = ( K G ) ] $. $} " +
    "${ cond1 $e |- C |= [ ( J X ) = Y ] $. cond2 $e |- C |= Y $. " +
    "finish $a |- C |= ( J X ) $. $} middle $a |- T |= ( K G ) $. " +
    "${ h $e |- A : bool $. target $p |- T |= ( J A ) $= ? $. $}"
  let search = goal_search(session_fixture(text, "target"))
  let goal = search.target.expression
  assert_eq(find_goal_proof_step(search, goal, [], 1, root=true).0, None)
  assert_eq(
    goal_syntax_step(search, ["term", "(", "K", "G", ")"], 6).0,
    Some(["tK", "tG", "pair"]),
  )
  let (proof, _) = find_goal_proof_step(search, goal, [], 2, root=true)
  assert_eq(proof.bind(labels => labels.last()), Some("finish"))
}
