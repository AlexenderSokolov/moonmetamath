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
