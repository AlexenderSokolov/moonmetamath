///|
fn goal_plan_fixture(text : String, target : String) -> Json {
  let session = session_fixture(text, target)
  let repair : MMRepair = {
    session,
    mode: Linear,
    rounds: 0,
    work: 0,
    checkpoint: None,
    failure: None,
    stop_reason: None,
  }
  goal_plan_json(repair)
}

///|
test "goal_alternatives preserves literal order and multiplicity before matching" {
  let text = "$c t a b $. swapped $a t b a $. repeated $a t a b a $. " +
    "exact $a t a b $. target $p t a b $= ? $."
  let search = goal_search(session_fixture(text, "target"))
  let options = goal_alternatives(search, ["t", "a", "b"], [])
  assert_eq(options.map(option => option.label), ["exact"])
  assert_eq(search.rule_checks, 1)
}

///|
test "goal alternatives skip anchors that only match inside a substitution" {
  let text = "$c wff |- ( ) -> and $. $v p q $. " +
    "wp $f wff p $. wq $f wff q $. " +
    "wi $a wff ( p -> q ) $. wa $a wff ( p and q ) $. " +
    "conjunction $a |- ( p and q ) $. " +
    "nested $a |- ( p -> ( q and q ) ) $. " +
    "target $p |- ( p -> ( q and q ) ) $= ? $."
  let search = goal_search(session_fixture(text, "target"))
  let alternatives = goal_alternatives(search, search.target.expression, [])
  assert_eq(alternatives.map(option => option.label), ["nested"])
  assert_false(search.inspected.contains("conjunction"))
}

///|
test "goal alternatives preserve substitutions without a delimiter constraint" {
  let text = "$c t ( a b $. $v x $. fx $f t x $. open $a t ( $. " +
    "square $a t a x b $. target $p t a ( b $= ? $."
  let search = goal_search(session_fixture(text, "target"))
  assert_eq(
    find_goal_proof(search, search.target.expression, [], 2, root=true),
    Some(["open", "square"]),
  )
}

///|
test "goal_search activates syntax grammar and closed typing hints on HOL corpora without wff" {
  let hol_mini = "$c var type term |- : . |= bool -> ( ) , \\ = T. $. " +
    "$v al be x A B F R S T $. " +
    "hal $f type al $. hbe $f type be $. vx $f var x $. " +
    "ta $f term A $. tb $f term B $. tf $f term F $. tr $f term R $. ts $f term S $. tt $f term T $. " +
    "tv $a term x : al $. ht $a type ( al -> be ) $. hb $a type bool $. " +
    "kc $a term ( F T ) $. kl $a term \\ x : al . T $. ke $a term = $. kt $a term T. $. kct $a term ( A , B ) $. " +
    "weq $a |- = : ( al -> ( al -> bool ) ) $. " +
    "wtru $a |- T. : bool $. " +
    "${ ax-id.1 $e |- R : bool $. ax-id $a |- R |= R $. $} " +
    "${ ax-wl.1 $e |- T : be $. ax-wl $a |- \\ x : al . T : ( al -> be ) $. $} " +
    "${ ax-wc.1 $e |- F : ( al -> be ) $. ax-wc.2 $e |- T : al $. ax-wc $a |- ( F T ) : be $. $} " +
    "target $p |- ( \\ x : bool . T. T. ) |= ( \\ x : bool . T. T. ) $= ? $."
  let session = session_fixture(hol_mini, "target")
  let search = goal_search(session)
  assert_true(search.formula_grammar)
  // `var` has no syntax constructors, so matching `var` only admits active `$f var` leaves (single token `x`).
  let tv_rule = search.rules.filter(rule => rule.decl.label == "tv")[0]
  let bad_var = match_goal(
    search,
    tv_rule,
    tv_rule.decl.expression,
    ["term", "(", "A", ",", "B", ")", ":", "bool"],
    [],
  )
  assert_eq(bad_var.length(), 0)
  let plan = goal_plan_fixture(hol_mini, "target")
  guard json_field(plan, "candidates") is Some(Array(candidates)) else {
    fail(plan.stringify())
  }
  assert_true(candidates.length() >= 1)
}

///|
test "goal_search keeps recent lemmas beyond index 4096 within the 4096 rule budget" {
  let parts : Array[String] = [
    "$c wff |- a b c $. $v x $. fx $f wff x $. wa $a wff a $. wb $a wff b $. wc $a wff c $. ",
  ]
  for i in 0..<4150 {
    parts.push("pad\{i} $a |- a $. ")
  }
  parts.push("${ h $e |- a $. recent_step $a |- b $. $} ")
  parts.push("${ g $e |- b $. finish_step $a |- c $. $} ")
  parts.push("target $p |- c $= ? $.")
  let plan = goal_plan_fixture(parts.join(""), "target")
  guard json_field(plan, "candidates") is Some(Array(candidates)) else {
    fail(plan.stringify())
  }
  assert_true(candidates.length() >= 1)
  guard field_int(plan, "inspected_rules") is Ok(inspected) else {
    fail(plan.stringify())
  }
  assert_true(inspected <= 4096)
}

///|
test "goal_search accepts corpus half-open interval syntax without false bracket rejection" {
  let text = "$c wff class |- ( ) [ ] , e. -> a b c $. $v ph A B $. " +
    "wph $f wff ph $. ca $f class A $. cb $f class B $. " +
    "coi $a class ( A , B ] $. wcel $a wff A e. B $. wi $a wff ( ph -> ph ) $. " +
    "ka $a class a $. kb $a class b $. kc $a class c $. " +
    "axid $a |- ( ph -> ph ) $. " +
    "target $p |- ( a e. ( b , c ] -> a e. ( b , c ] ) $= ? $."
  let plan = goal_plan_fixture(text, "target")
  guard json_field(plan, "candidates") is Some(Array(candidates)) else {
    fail(plan.stringify())
  }
  assert_true(candidates.length() >= 1)
}

///|
test "goal_search returns solved cache entries even when expansion_limit is reached" {
  let text = "$c wff |- a b $. $v x $. fx $f wff x $. wa $a wff a $. pa $a |- a $. " +
    "target $p |- a $= ? $."
  let session = session_fixture(text, "target")
  let search = goal_search(session)
  search.solved["|- a"] = ["pa"]
  search.solved["wff a"] = ["wa"]
  search.expanded = search.expansion_limit
  assert_eq(find_goal_proof(search, ["|-", "a"], [], 1), Some(["pa"]))
  assert_eq(goal_syntax_step(search, ["wff", "a"], 1).0, Some(["wa"]))
}

///|
test "goal_search does not poison negative caches when a search aborts from visiting cycles or rule limits" {
  let text = "$c wff |- a b $. $v x $. fx $f wff x $. wa $a wff a $. wb $a wff b $. " +
    "pa $a |- a $. ${ h $e |- a $. step $a |- b $. $} " +
    "target $p |- b $= ? $."
  let session = session_fixture(text, "target")
  let search = goal_search(session)
  // Simulate hitting a cycle on `|- a` while solving `|- b`: `|- b` must NOT be permanently marked failed!
  search.visiting["|- a"] = true
  assert_eq(find_goal_proof(search, ["|-", "b"], [], 2), None)
  search.visiting.remove("|- a")
  assert_true(find_goal_proof(search, ["|-", "b"], [], 2) is Some(_))
}

///|
test "last_top_level_index ignores set-difference backslash inside parentheses" {
  assert_eq(
    last_top_level_index(["|-", "(", "A", "\\", "B", ")", ":", "X"], ":"),
    Some(6),
  )
  assert_eq(
    last_top_level_index(
      ["|-", "\\", "x", ":", "(", "A", ".", "B", ")", ".", "T", ":", "U"],
      ":",
    ),
    Some(11),
  )
}

///|
test "goal_search prioritizes target and hypothesis variables ahead of unused floating variables" {
  let text = "$c term |- : |= bool ( ) , $. " +
    "$v d0 d1 d2 d3 d4 d5 d6 d7 d8 R S T $. " +
    "td0 $f term d0 $. td1 $f term d1 $. td2 $f term d2 $. td3 $f term d3 $. " +
    "td4 $f term d4 $. td5 $f term d5 $. td6 $f term d6 $. td7 $f term d7 $. " +
    "td8 $f term d8 $. tr $f term R $. ts $f term S $. tt $f term T $. " +
    "kct $a term ( R , S ) $. " +
    "${ mkp.1 $e |- R |= T $. mkp $a |- ( R , T ) : bool $. $} " +
    "${ wctl.1 $e |- ( R , S ) : bool $. wctl $a |- R : bool $. $} " +
    "${ h1 $e |- R |= T $. " +
    "target $p |- R : bool $= ? $. $}"
  let plan = goal_plan_fixture(text, "target")
  guard json_field(plan, "candidates") is Some(Array(candidates)) else {
    fail(plan.stringify())
  }
  assert_true(candidates.length() >= 1)
}

///|
test "goal_search extracts context constants and subterms from active essential hypotheses" {
  let text = "$c term |- : |= bool ( ) , T. $. " +
    "$v d0 d1 d2 d3 d4 d5 d6 d7 R S $. " +
    "td0 $f term d0 $. td1 $f term d1 $. td2 $f term d2 $. td3 $f term d3 $. " +
    "td4 $f term d4 $. td5 $f term d5 $. td6 $f term d6 $. td7 $f term d7 $. " +
    "tr $f term R $. ts $f term S $. " +
    "kt $a term T. $. kct $a term ( R , S ) $. " +
    "${ mkp.1 $e |- ( R , S ) |= S $. mkp $a |- ( R , S ) : bool $. $} " +
    "${ wctr.1 $e |- ( R , S ) : bool $. wctr $a |- S : bool $. $} " +
    "${ h1 $e |- ( T. , R ) |= R $. " +
    "target $p |- R : bool $= ? $. $}"
  let plan = goal_plan_fixture(text, "target")
  guard json_field(plan, "candidates") is Some(Array(candidates)) else {
    fail(plan.stringify())
  }
  assert_true(candidates.length() >= 1)
}

///|
test "goal_alternatives deduplicates wrapper rules with identical premises" {
  let text = "$c wff |- a b c $. $v ph ps $. " +
    "wph $f wff ph $. wps $f wff ps $. wa $a wff a $. wb $a wff b $. wc $a wff c $. " +
    "${ ax-step.1 $e |- ph $. ax-step $a |- ps $. $} " +
    "${ step.1 $e |- ph $. step $a |- ps $. $} " +
    "${ h $e |- a $. target $p |- b $= ? $. $}"
  let session = session_fixture(text, "target")
  let search = goal_search(session)
  let alts = goal_alternatives(search, ["|-", "b"], [])
  let same_premise_count = alts
    .filter(alt => alt.premises == [["wff", "a"], ["wff", "b"], ["|-", "a"]])
    .length()
  assert_eq(same_premise_count, 1)
  assert_eq(alts[0].label, "ax-step")
}

///|
test "goal_search derives multi-step typing eliminations from active hypotheses" {
  let text = "$c term |- : |= bool ( ) , $. " +
    "$v R S T $. tr $f term R $. ts $f term S $. tt $f term T $. " +
    "kct $a term ( R , S ) $. " +
    "${ ax-syl.1 $e |- R |= S $. ax-syl.2 $e |- S |= T $. ax-syl $a |- R |= T $. $} " +
    "${ ax-simpl.1 $e |- R : bool $. ax-simpl.2 $e |- S : bool $. ax-simpl $a |- ( R , S ) |= R $. $} " +
    "${ ax-cb.1 $e |- R |= S $. ax-cb2 $a |- S : bool $. $} " +
    "${ wctl.1 $e |- ( S , T ) : bool $. ax-wctl $a |- S : bool $. ax-wctr $a |- T : bool $. $} " +
    "${ h1 $e |- R |= ( S , T ) $. target $p |- R |= S $= ? $. $}"
  let plan = goal_plan_fixture(text, "target")
  guard json_field(plan, "candidates") is Some(Array(candidates)) else {
    fail(plan.stringify())
  }
  assert_eq(candidates.length(), 1)
}

///|
test "goal binding prefers a proved shared term and falls back without the fact" {
  let terms = "$c wff |- ( ) a b z $. $v p q r $. " +
    "wp $f wff p $. wq $f wff q $. wr $f wff r $. " +
    "wa $a wff a $. wb $a wff b $. wz $a wff z $. pair $a wff ( p q ) $. "
  let forward = "${ input $e |- ( ( p q ) r ) $. assoc $a |- ( p ( q r ) ) $. $} "
  let goal = "${ l $e |- ( p ( a b ) ) $. rgt $e |- ( p ( a b ) ) $. join $a |- ( a b ) $. $} " +
    "${ hyp $e |- ( ( z a ) b ) $. target $p |- ( a b ) $= ? $. $}"
  let chosen = [terms + forward + goal, terms + goal].map(text => {
    let search = goal_search(session_fixture(text, "target"))
    let rule = search.rules.filter(rule => rule.decl.label == "join")[0]
    let bindings : Array[Array[(String, Array[String])]] = []
    goal_complete_bindings(search, rule, [], bindings, [])
    guard !bindings.is_empty() else { fail("missing fallback") }
    goal_binding(bindings[0], "p")
  })
  assert_eq(chosen[0], Some(["z"]))
  assert_true(chosen[1] != Some(["z"]))
}

///|
test "derived bindings leave room for direct matches from later premises" {
  let atoms = ["a0", "a1", "a2", "a3", "a4", "a5", "a6", "a7"]
  let text = [
    "$c wff |- ( ) first second marker tag goal z " + atoms.join(" ") + " $.",
    "$v p $. wp $f wff p $. wg $a wff goal $. wz $a wff z $.",
    atoms.map(atom => "w" + atom + " $a wff " + atom + " $.").join(" "),
    "${ source $e |- ( marker p tag ) $. transform $a |- ( first p ) $. $}",
    "first-z $a |- ( first z ) $. second-z $a |- ( second z ) $.",
    "${ first-premise $e |- ( first p ) $. second-premise $e |- ( second p ) $. join $a |- goal $. $}",
    "${",
    atoms
    .map(atom => "h" + atom + " $e |- ( marker " + atom + " tag ) $.")
    .join(" "),
  ].join(" ")
  let declaration = " target $p |- goal $= ? $. $}"
  let search = goal_search(
    session_fixture(text + " hz $e |- ( second z ) $." + declaration, "target"),
  )
  assert_eq(
    find_goal_proof(search, ["|-", "goal"], [], 3, root=true),
    Some(["wz", "first-z", "hz", "join"]),
  )
  let session = session_fixture(text + declaration, "target")
  for label in ["wz", "first-z", "second-z"] {
    assert_true(apply_label(session, label) is Ok(_))
  }
  assert_eq(
    find_goal_proof(
      goal_search(session),
      ["|-", "goal"],
      session.stack,
      3,
      root=true,
    ),
    Some(["join"]),
  )
}

///|
test "forward seed excludes inactive facts and disjoint violations" {
  let text = "$c wff |- ( ) b $. $v p q r z $. " +
    "wp $f wff p $. wq $f wff q $. wr $f wff r $. wz $f wff z $. " +
    "wb $a wff b $. pair $a wff ( p q ) $. " +
    "${ $d p q $. seed $e |- ( ( p q ) r ) $. assoc $a |- ( p ( q r ) ) $. $} " +
    "${ outside $e |- ( z ( z b ) ) $. $} " +
    "${ hyp $e |- ( ( z z ) b ) $. target $p |- ( z b ) $= ? $. $}"
  let search = goal_search(session_fixture(text, "target"))
  let forbidden = ["|-", "(", "z", "(", "z", "b", ")", ")"]
  assert_false(search.solved.contains(expr_key(forbidden)))
  assert_false(search.binding_facts.contains(forbidden))
}

///|
test "derived substitutions that violate the consuming rule do not occupy binding slots" {
  let variables = ["a0", "a1", "a2", "a3", "a4", "a5", "a6", "a7"]
  let text = [
    "$c wff |- ( ) first second marker tag goal safe $. $v p q " +
    variables.join(" ") +
    " $.",
    "wp $f wff p $. wq $f wff q $. wsafe $a wff safe $.",
    variables
    .map(variable => "w" + variable + " $f wff " + variable + " $.")
    .join(" "),
    "${ source $e |- ( marker p q tag ) $. transform $a |- ( first p q ) $. $}",
    "first-safe $a |- ( first safe q ) $. second-safe $a |- ( second safe ) $.",
    "${ $d p q $. first-premise $e |- ( first p q ) $. second-premise $e |- ( second p ) $. join $a |- ( goal q safe ) $. $}",
    "${",
    variables
    .map(variable => {
      "h" + variable + " $e |- ( marker " + variable + " q tag ) $."
    })
    .join(" "),
    "target $p |- ( goal q safe ) $= ? $. $}",
  ].join(" ")
  let search = goal_search(session_fixture(text, "target"))
  assert_eq(
    find_goal_proof(
      search,
      ["|-", "(", "goal", "q", "safe", ")"],
      [],
      3,
      root=true,
    ),
    Some(["wsafe", "wq", "wq", "first-safe", "second-safe", "join"]),
  )
}

///|
test "root short fact prioritizes a guarded path and keeps the fallback usable" {
  let rules = "$c wff |- ( ) -> truth atom $. $v ph ps $. " +
    "wph $f wff ph $. wps $f wff ps $. wtruth $a wff truth $. watom $a wff atom $. " +
    "wimp $a wff ( ph -> ps ) $. truth-proof $a |- truth $. " +
    "${ guarded-premise $e |- ( truth -> ph ) $. guarded $a |- ph $. $} " +
    "${ fallback-premise $e |- truth $. fallback $a |- atom $. $} "
  let goal = "goal $p |- atom $= ? $."
  let provided = goal_search(
    session_fixture(rules + "bridge $a |- ( truth -> atom ) $. " + goal, "goal"),
  )
  assert_eq(
    find_goal_proof(provided, ["|-", "atom"], [], 3, root=true),
    Some(["watom", "bridge", "guarded"]),
  )
  let missing = goal_search(session_fixture(rules + goal, "goal"))
  assert_eq(
    find_goal_proof(missing, ["|-", "atom"], [], 3, root=true),
    Some(["truth-proof", "fallback"]),
  )
  assert_true(missing.expanded_states.contains("|- ( truth -> atom )"))
}

///|
test "an unproductive short fact scan leaves budget for ordinary search" {
  let slots : Array[String] = []
  let branches : Array[String] = []
  for index in 0..<1900 {
    let slot = "k\{index}"
    slots.push(slot)
    branches.push(
      "${ h\{index} $e |- ( \{slot} p q ) $. r\{index} $a |- atom $. $}",
    )
  }
  let types = ["a", "b", "c", "d", "e", "f", "g", "h"]
  let text = [
    "$c wff |- ( ) atom truth " +
    types.join(" ") +
    " " +
    slots.join(" ") +
    " $.",
    "$v p q $. wp $f wff p $. wq $f wff q $. watom $a wff atom $.",
    types.map(ty => "w" + ty + " $a wff " + ty + " $.").join(" "),
    "truth-proof $a |- truth $.",
    "${ fallback-premise $e |- truth $. fallback $a |- atom $. $}",
    branches.join(" "),
    "target $p |- atom $= ? $.",
  ].join(" ")
  let search = goal_search(session_fixture(text, "target"))
  assert_eq(
    find_goal_proof(search, ["|-", "atom"], [], 3, root=true),
    Some(["truth-proof", "fallback"]),
  )
}

///|
test "goal_search bounds context extraction and forward seeding on long hypotheses and 0-ary constants" {
  let long_tokens = Array::make(140, "a").join(" ")
  let parts = [
    "$c term |- : , T. a $. $v R $. tr $f term R $. kt $a term T. $.", "ka $a term a $. ok $a |- T. $.",
    "${ hlong $e |-", long_tokens, "$. h0 $e |- T. , T. $. target $p |- T. $= ? $. $}",
  ]
  let session = session_fixture(parts.join(" "), "target")
  let search = goal_search(session)
  // 0-ary constant `T.` must not falsely match multi-token span `T. , T.`
  let terms = search.context_terms.get("term").unwrap_or([])
  assert_false(terms.contains(["T.", ",", "T."]))
  assert_true(terms.contains(["T."]))
  assert_true(search.expanded <= 192)
  assert_true(search.expanded_states.length() <= 64)
}
