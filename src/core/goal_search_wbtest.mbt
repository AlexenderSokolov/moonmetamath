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
