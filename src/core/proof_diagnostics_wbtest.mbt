// Proof-diagnostic source positions: the error must point at the token or
// character that triggered it, not at the whole `$p` declaration.
//
// Every expected offset below is computed by hand from the literal fixture
// text. No helper added in this round is used to derive an expectation.

///|
/// `$c t $.\na $a t $.\np $p t $=\n  ` is 30 bytes; the proof starts at
/// offset 30 on line 4, column 3. Appending a proof and ` $.` completes it.
fn span_fixture(proof : String) -> String {
  "$c t $.\na $a t $.\np $p t $=\n  " + proof + " $.\n"
}

///|
fn span_diagnostic(report : MMReport) -> MMError {
  report.diagnostics[0]
}

///|
fn span_check(
  text : String,
  code : String,
  start : Int32,
  end : Int32,
  line : Int32,
  column : Int32,
) -> Unit raise {
  let db = proof_fixture(text)
  let report = verify_database(db, default_limits())
  assert_eq(report.outcome, "invalid")
  let err = span_diagnostic(report)
  assert_eq(err.code, code)
  assert_eq(err.source, "test.mm")
  assert_eq(err.start, start)
  assert_eq(err.end, end)
  assert_eq(err.line, line)
  assert_eq(err.column, column)
}

///|
test "proof source span ordinary unknown label" {
  let db = proof_fixture(span_fixture("missing"))
  let report = verify_database(db, default_limits())
  assert_eq(report.outcome, "invalid")
  let err = span_diagnostic(report)
  assert_eq(err.code, "UnknownLabel")
  assert_eq(err.source, "test.mm")
  assert_eq(err.start, 30)
  assert_eq(err.end, 37)
  assert_eq(err.line, 4)
  assert_eq(err.column, 3)
}

///|
/// The failing reference is the second token, so a locator that always
/// reports the first proof token cannot pass.
test "proof source span ordinary unknown label after a valid step" {
  let db = proof_fixture(span_fixture("a missing"))
  let report = verify_database(db, default_limits())
  assert_eq(report.outcome, "invalid")
  let err = span_diagnostic(report)
  assert_eq(err.code, "UnknownLabel")
  assert_eq(err.source, "test.mm")
  assert_eq(err.start, 32)
  assert_eq(err.end, 39)
  assert_eq(err.line, 4)
  assert_eq(err.column, 5)
}

///|
/// Typecode failures are raised while applying the label, so the anchor is the
/// apply-label token `ax` (offset 87), not the theorem header at offset 81.
test "proof source span ordinary typecode mismatch" {
  span_check(
    "$c wff |- $.\n$v p $.\nwp $f wff p $.\nax $a |- p $.\nwrong $a |- $.\nth $p |- p $=\n  wrong ax $.\n",
    "TypecodeMismatch", 87, 89, 7, 9,
  )
}

///|
test "proof source span ordinary essential mismatch" {
  span_check(
    "$c wff |- $.\n$v p q $.\nwp $f wff p $.\nwq $f wff q $.\nax $a |- q $.\n${ ep $e |- p $.\ninfer $a |- p $.\nth $p |- p $=\n  wp wq ax infer $.\n$}\n",
    "EssentialMismatch", 126, 131, 9, 12,
  )
}

///|
test "proof source span ordinary disjoint violation" {
  span_check(
    "$c wff |- $.\n$v x y $.\nfx $f wff x $.\nfy $f wff y $.\n${ $d x y $.\nax $a |- x y $.\n$}\nbad $p |- x x $=\n  fx fy ax $.\n",
    "DisjointViolation", 110, 112, 9, 9,
  )
}

///|
test "proof source span ordinary stack underflow" {
  span_check(
    "$c wff |- $.\n$v p $.\nwp $f wff p $.\nax $a |- p $.\nth $p |- p $=\n  ax $.\n",
    "StackUnderflow", 66, 68, 6, 3,
  )
}

///|
test "proof source span ordinary forward reference" {
  span_check(
    "$c |- $.\nbad $p |- $=\n  later $.\nlater $p |- $= bad $.\n", "ForwardReference",
    24, 29, 3, 3,
  )
}

///|
test "proof source span ordinary self reference" {
  span_check(
    "$c |- $.\nbad $p |- $=\n  bad $.\n", "ForwardReference", 24, 27, 3, 3,
  )
}

///|
test "proof source span ordinary inactive hypothesis" {
  span_check(
    "$c |- $.\n${ e $e |- $. $}\nth $p |- $=\n  e $.\n", "InactiveHypothesis", 40,
    41, 4, 3,
  )
}

///|
/// An unverified dependency makes the report `incomplete`, but the diagnostic
/// still points at the offending reference inside the second theorem. The
/// first diagnostic belongs to the incomplete `gap` declaration itself.
test "proof source span ordinary unverified dependency" {
  let db = proof_fixture(
    "$c |- $.\ngap $p |- $= ? $.\nblocked $p |- $=\n  gap $.\n",
  )
  let report = verify_database(db, default_limits())
  assert_eq(report.outcome, "incomplete")
  assert_eq(report.diagnostics.length(), 2)
  assert_eq(report.diagnostics[0].code, "IncompleteProof")
  let err = report.diagnostics[1]
  assert_eq(err.code, "UnverifiedDependency")
  assert_eq(err.source, "test.mm")
  assert_eq(err.start, 46)
  assert_eq(err.end, 49)
  assert_eq(err.line, 4)
  assert_eq(err.column, 3)
}

///|
/// The proof starts at offset 30; `a` occupies 31 and `?` occupies 32. The
/// report is `incomplete`, and the position is the `?` token itself.
test "proof source span ordinary unknown marker" {
  let db = proof_fixture(span_fixture("a ?"))
  let report = verify_database(db, default_limits())
  assert_eq(report.outcome, "incomplete")
  let err = span_diagnostic(report)
  assert_eq(err.code, "IncompleteProof")
  assert_eq(err.source, "test.mm")
  assert_eq(err.start, 32)
  assert_eq(err.end, 33)
  assert_eq(err.line, 4)
  assert_eq(err.column, 5)
}

///|
/// An unknown marker does not short-circuit the label pre-check: the invalid
/// label later in the same proof is still reported, with its own span.
test "proof source span unknown marker does not hide a later unknown label" {
  let db = proof_fixture(span_fixture("? missing"))
  let report = verify_database(db, default_limits())
  assert_eq(report.outcome, "invalid")
  let err = span_diagnostic(report)
  assert_eq(err.code, "UnknownLabel")
  assert_eq(err.start, 32)
  assert_eq(err.end, 39)
  assert_eq(err.line, 4)
  assert_eq(err.column, 5)
}

///|
/// `ax` is declared at offset 36 and applied successfully at offset 69. The
/// failing reference is the third proof token at offset 72, so neither the
/// declaration nor the first application can pass this test.
test "proof source span repeated label uses the failing occurrence" {
  span_check(
    "$c wff |- $.\n$v p $.\nwp $f wff p $.\nax $a |- p $.\nth $p |- p $=\n  wp ax ax $.\n",
    "TypecodeMismatch", 72, 74, 6, 9,
  )
}

///|
/// A declaration that follows a scope still resolves its own line numbers from
/// its first token, not from the top of the file.
test "proof source span after a closed scope" {
  span_check(
    "$c t $.\n${\na $a t $.\n$}\np $p t $=\n  a missing $.\n", "UnknownLabel", 38,
    45, 6, 5,
  )
}

///|
/// CR alone starts a new line; the proof begins on the fourth line.
test "proof source span carriage return line endings" {
  span_check(
    "$c t $.\ra $a t $.\rp $p t $=\r  a missing $.\r", "UnknownLabel", 32, 39, 4,
    5,
  )
}

///|
/// Tab and form feed advance one column each, exactly as the lexer counts them.
test "proof source span tabs count one column" {
  span_check(
    "$c t $.\na $a t $.\np $p t $=\n\t\t a missing $.\n", "UnknownLabel", 33, 40,
    4, 6,
  )
}

///|
/// CRLF counts as a single line break, and the leading tab still occupies one
/// column.
test "proof source span crlf with tab indentation" {
  span_check(
    "$c t $.\r\na $a t $.\r\np $p t $=\r\n\t  missing $.\r\n", "UnknownLabel", 34,
    41, 4, 4,
  )
}

///|
/// Errors inside an included source keep the child source id and child-local
/// offsets. The child text is 32 bytes before `missing`.
test "proof source span include child source" {
  let child = "$c t $.\r\na $a t $.\r\np $p t $=\r\n\tmissing $.\r\n"
  let db = match
    parse_sources("main.mm", [
      ("main.mm", "$[ child.mm $]\n"),
      ("child.mm", child),
    ]) {
    Ok(db) => db
    Err(err) => abort("fixture parse: " + err.message)
  }
  let report = verify_database(db, default_limits())
  assert_eq(report.outcome, "invalid")
  let err = span_diagnostic(report)
  assert_eq(err.code, "UnknownLabel")
  assert_eq(err.source, "child.mm")
  assert_eq(err.start, 32)
  assert_eq(err.end, 39)
  assert_eq(err.line, 4)
  assert_eq(err.column, 2)
}

///|
/// `replay_proof` shares the executor, so it reports the same span as verify.
test "proof source span replay uses the same position" {
  let db = proof_fixture(span_fixture("a missing"))
  match replay_proof(db, "p", default_limits()) {
    Ok(_) => abort("replay of an invalid proof must fail")
    Err(err) => {
      assert_eq(err.code, "UnknownLabel")
      assert_eq(err.source, "test.mm")
      assert_eq(err.start, 32)
      assert_eq(err.end, 39)
      assert_eq(err.line, 4)
      assert_eq(err.column, 5)
    }
  }
}

///|
/// A generated goal lives in a freshly parsed `goal.mm`; its positions belong
/// to that text, never to the original theorem.
test "proof source span generated goal source" {
  let db = proof_fixture("$c t $.\na $a t $.\ntarget $p t $= a $.\n")
  let report = verify_database(db, default_limits())
  assert_eq(report.outcome, "valid")
  let created = match
    create_goal(db, "target", "fresh", ["t"], default_limits()) {
    Ok(created) => created
    Err(err) => abort("create_goal: " + err.message)
  }
  assert_eq(created.sources.length(), 1)
  assert_eq(
    created.sources[0].1,
    "$( Generated by MoonMetamath from a verified original declaration prefix. $)\n$c t $.\na $a t $.\nfresh $p t $= ? $.\n",
  )
  let generated = verify_database(created.database, default_limits())
  assert_eq(generated.outcome, "incomplete")
  let err = span_diagnostic(generated)
  assert_eq(err.code, "IncompleteProof")
  assert_eq(err.source, "goal.mm")
  assert_eq(err.start, 109)
  assert_eq(err.end, 110)
  assert_eq(err.line, 4)
  assert_eq(err.column, 15)
}

///|
/// Nothing is stored while loading, so each proof token is resolved on demand.
/// Every index of a real proof must resolve to the token at that index, and the
/// resolved span must sit inside the declaration and spell that exact text.
test "proof source span resolves each proof token on demand" {
  let text = span_fixture("a a missing")
  let db = proof_fixture(text)
  let source = db.sources[0].1
  let index = db.labels["p"]
  let target = db.statements[index]
  assert_eq(target.proof.length(), 3)
  let session = new_session(db, index, default_limits(), "verify")
  for i = 0; i < target.proof.length(); i = i + 1 {
    let token = match find_proof_token(session, i) {
      Some(value) => value
      None => abort("proof token " + i.to_string() + " did not resolve")
    }
    assert_true(target.start <= token.start)
    assert_true(token.start < token.end)
    assert_true(token.end <= target.end)
    assert_eq(source[token.start:token.end], target.proof[i])
  }
  // The three tokens are distinct positions, not the same text found three
  // times: the last one is the unknown label on the fourth line.
  let last = match find_proof_token(session, 2) {
    Some(value) => value
    None => abort("last proof token did not resolve")
  }
  assert_eq((last.start, last.end, last.line, last.column), (34, 41, 4, 7))
}

///|
/// Declarations without a proof resolve nothing, and so do out-of-range
/// indices on a theorem that does have one.
test "proof source span only $p proofs resolve tokens" {
  let text = span_fixture("a a missing")
  let db = proof_fixture(text)
  for decl in db.statements {
    if decl.kind == "$c" ||
      decl.kind == "$v" ||
      decl.kind == "$a" ||
      decl.kind == "${" ||
      decl.kind == "$}" {
      assert_true(decl.proof.is_empty())
    }
  }
  // `a` is an axiom, so its declaration has no `$=` and resolves nothing.
  let axiom = new_session(db, db.labels["a"], default_limits(), "verify")
  assert_eq(find_proof_token(axiom, 0), None)
  // A theorem resolves nothing outside its own proof.
  let theorem = new_session(db, db.labels["p"], default_limits(), "verify")
  assert_eq(find_proof_token(theorem, -1), None)
  assert_eq(find_proof_token(theorem, 3), None)
}

///|
/// An unresolved token keeps the original declaration-level error instead of
/// inventing a position, and a locator that cannot find the index must not fall
/// back to a later declaration that happens to contain the same text.
test "proof source span unresolved token keeps the declaration span" {
  let db = proof_fixture(
    "$c t $.\na $a t $.\np $p t $=\n  a a $.\nq $p t $=\n  a a $.\n",
  )
  let p = db.statements[db.labels["p"]]
  let q = db.statements[db.labels["q"]]
  let session = new_session(db, db.labels["p"], default_limits(), "verify")
  // The first declaration resolves within its own span only.
  let first = match find_proof_token(session, 0) {
    Some(value) => value
    None => abort("first token did not resolve")
  }
  assert_true(first.start >= p.start && first.end <= p.end)
  // The second declaration resolves against its own span, never `p`'s.
  let later = new_session(db, db.labels["q"], default_limits(), "verify")
  let second = match find_proof_token(later, 0) {
    Some(value) => value
    None => abort("second declaration token did not resolve")
  }
  assert_true(second.start >= q.start && second.end <= q.end)
  assert_true(second.start > p.end)
  // The declaration-level error survives when the index is outside the proof.
  let error : MMError = {
    code: "UnknownLabel",
    message: p.label + ": unknown",
    source: p.source,
    start: p.start,
    end: p.end,
    line: p.line,
    column: p.column,
  }
  assert_eq(proof_token_error(session, error, 2), error)
}

///|
fn span_assert_unresolved(db : MMDatabase) -> Unit raise {
  let index = db.labels["p"]
  let session = new_session(db, index, default_limits(), "verify")
  let error = proof_error(db.statements[index], "UnknownLabel", "unknown")
  assert_eq(find_proof_token(session, 0), None)
  assert_eq(proof_token_error(session, error, 0), error)
  assert_eq(proof_character_error(session, error, 0, 0), error)
}

///|
test "proof source span missing source preserves original error" {
  let db = proof_fixture(span_fixture("missing"))
  span_assert_unresolved({ ..db, sources: [], })
}

///|
test "proof source span mismatched token preserves original error" {
  let db = proof_fixture(span_fixture("missing"))
  let index = db.labels["p"]
  db.statements[index] = { ..db.statements[index], proof: ["another"], }
  span_assert_unresolved(db)
}

///|
test "proof source span truncated declaration cannot find a later token" {
  let db = proof_fixture(span_fixture("missing") + "q $p t $= missing $.\n")
  let index = db.labels["p"]
  // End in the middle of `missing`; the identical token in q is out of bounds.
  db.statements[index] = { ..db.statements[index], end: 34, }
  span_assert_unresolved(db)
}

///|
test "proof source span localization preserves an active session" {
  let db = proof_fixture(span_fixture("a a"))
  let session = new_session(db, db.labels["p"], default_limits(), "replay")
  assert_true(execute_op(session, ApplyLabel("a")) is Ok(_))
  let before = inspect_session(session)
  let operations = session.operations
  let retained = session.retained_tokens
  let event_count = session.events.length()
  let labels = session.labels.copy()
  let saved = session.saved.copy()
  let error = proof_error(
    db.statements[db.labels["p"]],
    "ResourceLimit",
    "limit",
  )
  let located = proof_token_error(session, error, 1)
  assert_eq(
    (located.start, located.end, located.line, located.column),
    (32, 33, 4, 5),
  )
  assert_eq(proof_character_error(session, error, 1, 0), located)
  assert_eq(session.operations, operations)
  assert_eq(session.retained_tokens, retained)
  assert_eq(session.events.length(), event_count)
  assert_eq(session.stack, before.stack)
  assert_eq(session.state, before.state)
  assert_eq(session.labels, labels)
  assert_eq(session.saved, saved)
}

///|
test "proof source span zero replay retention budget keeps execution failure" {
  let strict : Limits = {
    ..default_limits(),
    max_file_bytes: 0,
    max_total_bytes: 0,
    max_tokens: 0,
  }
  for sample in [("a", 30, 3), ("( a ) A", 36, 9)] {
    let (proof, start, column) = sample
    let db = proof_fixture(span_fixture(proof))
    assert_eq(verify_database(db, strict).outcome, "valid")
    let session = new_session(db, db.labels["p"], strict, "replay")
    let error = match execute_proof(session) {
      Err(error) => error
      Ok(_) => fail("zero retained-token budget accepted a replay event")
    }
    assert_eq(error.code, "ResourceLimit")
    assert_eq(error.message, "p: Retained proof-event token limit exceeded")
    assert_eq(
      (error.start, error.end, error.line, error.column),
      (start, start + 1, 4, column),
    )
    match replay_proof(db, "p", strict) {
      Err(replayed) => assert_eq(replayed, error)
      Ok(_) => fail("public replay ignored its retained-token budget")
    }
    assert_eq(session.operations, 0)
    assert_eq(session.retained_tokens, 0)
    assert_eq(session.events.length(), 0)
    assert_eq(session.stack, [])
    assert_eq(session.saved, [])
    assert_eq(session.labels, [])
    assert_eq(session.state, "open")
  }
}

// Compressed proofs. The fixture prefix is the same as above, but the source id
// is `probe.mm`, as the plan's fixed acceptance table specifies. Every expected
// offset below is computed from the literal text, not from the new helpers.

///|
fn span_probe(proof : String) -> MMDatabase {
  match parse_sources("probe.mm", [("probe.mm", span_fixture(proof))]) {
    Ok(db) => db
    Err(err) => abort("fixture parse: " + err.message)
  }
}

///|
fn span_expect(
  err : MMError,
  code : String,
  start : Int32,
  end : Int32,
  line : Int32,
  column : Int32,
) -> Unit raise {
  assert_eq(err.code, code)
  assert_eq(err.source, "probe.mm")
  assert_eq(err.start, start)
  assert_eq(err.end, end)
  assert_eq(err.line, line)
  assert_eq(err.column, column)
}

///|
/// Verify a compressed fixture whose first diagnostic must be `code` at the
/// given span, with the expected overall outcome.
fn span_probe_check(
  proof : String,
  outcome : String,
  code : String,
  start : Int32,
  end : Int32,
  line : Int32,
  column : Int32,
) -> Unit raise {
  let report = verify_database(span_probe(proof), default_limits())
  assert_eq(report.outcome, outcome)
  span_expect(report.diagnostics[0], code, start, end, line, column)
}

///|
/// A compressed proof error inside the label table points at the table entry,
/// not at the theorem header or the opening parenthesis.
test "proof source span compressed unknown label in table" {
  span_probe_check("( missing ) A", "invalid", "UnknownLabel", 32, 39, 4, 5)
}

///|
/// The interrupted prefix opens on the fourth line and the `?` that interrupts
/// it sits on the fifth, so the anchor must survive both the chunk boundary and
/// the line break.
test "proof source span compressed line feed probe" {
  span_probe_check(
    "( a ) U\n V ?", "invalid", "DanglingCompressedPrefix", 41, 42, 5, 4,
  )
}

///|
/// The ordinary row of the acceptance table, restated on the probe source so
/// the ordinary and compressed cases are anchored on the same literal text.
test "proof source span probe ordinary unknown label" {
  span_probe_check("missing", "invalid", "UnknownLabel", 30, 37, 4, 3)
}

///|
test "proof source span compressed illegal character" {
  span_probe_check(
    "( a ) A!", "invalid", "InvalidCompressedCharacter", 37, 38, 4, 10,
  )
}

///|
/// `Z` saves the top of an empty stack, so the anchor is the `Z` itself.
test "proof source span compressed save on empty stack" {
  span_probe_check("( a ) Z", "invalid", "EmptySave", 36, 37, 4, 9)
}

///|
test "proof source span compressed invalid saved reference" {
  span_probe_check("( a ) B", "invalid", "InvalidSavedReference", 36, 37, 4, 9)
}

///|
test "proof source span compressed interrupted prefix" {
  span_probe_check(
    "( a ) U?", "invalid", "DanglingCompressedPrefix", 37, 38, 4, 10,
  )
}

///|
/// An unfinished prefix at the end of the stream is reported where it starts,
/// not where the stream ends.
test "proof source span compressed trailing prefix" {
  span_probe_check(
    "( a ) U\n V", "invalid", "DanglingCompressedPrefix", 36, 37, 4, 9,
  )
}

///|
test "proof source span compressed marker after prefix" {
  span_probe_check(
    "( a ) UZ", "invalid", "DanglingCompressedPrefix", 37, 38, 4, 10,
  )
}

///|
/// `U` and `A` are separate lexer tokens, so the number completes in the next
/// chunk. The anchor is the A—T character that completes it.
test "proof source span compressed number completes across chunks" {
  span_probe_check(
    "( a ) U\n A", "invalid", "InvalidSavedReference", 39, 40, 5, 2,
  )
}

///|
test "proof source span compressed unknown marker" {
  span_probe_check("( a ) ?", "incomplete", "IncompleteProof", 36, 37, 4, 9)
}

///|
test "proof source span compressed marker first" {
  span_probe_check("( a ) ?A", "incomplete", "IncompleteProof", 36, 37, 4, 9)
}

///|
test "proof source span compressed marker after step" {
  span_probe_check("( a ) A?", "incomplete", "IncompleteProof", 37, 38, 4, 10)
}

///|
test "proof source span compressed unclosed label table" {
  span_probe_check("( a", "invalid", "UnclosedCompressedLabels", 30, 31, 4, 3)
}

///|
/// Sixteen `Y` digits overflow the 31-bit accumulator; the seventeenth
/// character is the one that overflows it.
test "proof source span compressed integer overflow" {
  span_probe_check(
    "( a ) YYYYYYYYYYYYYYYYA", "invalid", "CompressedIntegerOverflow", 49, 50, 4,
    22,
  )
}

///|
/// The whole stream is syntax-checked before any marker stops replay, so `?!`
/// still reports the illegal character...
test "proof source span compressed illegal character before marker" {
  span_probe_check(
    "( a ) ?!", "invalid", "InvalidCompressedCharacter", 37, 38, 4, 10,
  )
}

///|
/// ...and `? U` still reports the dangling prefix.
test "proof source span compressed prefix after marker" {
  span_probe_check(
    "( a ) ? U", "invalid", "DanglingCompressedPrefix", 38, 39, 4, 11,
  )
}

///|
/// The character budget pays for the first three `A` characters; the fourth is
/// the first character that never receives a budget.
test "proof source span compressed character budget" {
  let report = verify_database(span_probe("( a ) AAAA"), {
    ..default_limits(),
    max_operations: 3,
  })
  assert_eq(report.outcome, "resource_limit")
  span_expect(report.diagnostics[0], "ResourceLimit", 39, 40, 4, 12)
}

///|
/// A bad label in the table is rejected even when no opcode references it.
test "proof source span compressed unused bad label in table" {
  span_probe_check("( a nosuch ) A", "invalid", "UnknownLabel", 34, 40, 4, 7)
}

///|
/// A table entry that names a future theorem is anchored on that entry, three
/// lines above the declaration that uses it.
test "proof source span compressed forward label in table" {
  let db = match
    parse_sources("probe.mm", [
      (
        "probe.mm", "$c t $.\na $a t $.\np $p t $= ( a later ) A $.\nlater $p t $= a $.\n",
      ),
    ]) {
    Ok(db) => db
    Err(err) => abort("fixture parse: " + err.message)
  }
  let report = verify_database(db, default_limits())
  assert_eq(report.outcome, "invalid")
  span_expect(report.diagnostics[0], "ForwardReference", 32, 37, 3, 15)
}

///|
/// A mandatory hypothesis listed in the table is still rejected, anchored on
/// the table entry rather than the theorem header.
test "proof source span compressed mandatory label in table" {
  let db = match
    parse_sources("probe.mm", [
      ("probe.mm", "$c t $.\nc $e t $.\np $p t $= ( c ) A $.\n"),
    ]) {
    Ok(db) => db
    Err(err) => abort("fixture parse: " + err.message)
  }
  let report = verify_database(db, default_limits())
  assert_eq(report.outcome, "invalid")
  span_expect(
    report.diagnostics[0],
    "MandatoryLabelInCompressedTable",
    30,
    31,
    3,
    13,
  )
}

///|
/// `finish` errors keep the whole-declaration span: the executor cannot tell
/// which step left the extra expression, so it must not invent one.
test "proof source span extra final stack keeps the theorem span" {
  span_probe_check("a a", "invalid", "ExtraFinalStack", 18, 36, 3, 1)
}

///|
/// Saving and reusing inside a compressed proof still verifies, so the
/// location work changed no step semantics.
test "proof source span compressed save and reuse stays valid" {
  let db = match
    parse_sources("probe.mm", [
      (
        "probe.mm", "$c wff |- $. $v p $. wp $f wff p $. ${ e1 $e |- p $. e2 $e |- p $. join $a |- p $. $} ax $a |- p $. th $p |- p $= ( ax join ) AABZDC $.",
      ),
    ]) {
    Ok(db) => db
    Err(err) => abort("fixture parse: " + err.message)
  }
  let report = verify_database(db, default_limits())
  assert_eq(report.outcome, "valid")
  assert_eq(report.diagnostics.length(), 0)
}

// R2 boundary cases that exist only because a position is resolved lazily, by
// rescanning the declaration. Every expected offset below is computed from the
// literal fixture text alone; no helper added in this round derives it.

///|
/// A comment before the failing label repeats the same text. Only real tokens
/// may be counted, so the error points at the label after the comment.
test "proof source span ignores a decoy comment" {
  span_check(
    "$c t $.\na $a t $.\np $p t $=\n  $( missing $) missing $.\n", "UnknownLabel",
    44, 51, 4, 17,
  )
}

///|
/// `x` is a mathematical variable, not a label, and the header expression also
/// contains it. The error must be anchored on the proof token that uses it, not
/// on the identical text in the declaration header.
test "proof source span math symbol used as unknown label" {
  span_check(
    "$c t $.\n$v x $.\nxf $f t x $.\np $p t x $=\n  x $.\n", "UnknownLabel", 43,
    44, 5, 3,
  )
}

///|
/// Comments may contain `$=`, `$.` and label text. None of them may open the
/// proof early or advance the token counter.
test "proof source span fake keywords in comments" {
  span_check(
    "$c t $.\na $a t $.\np $( fake $= and $. here $) $p t $= a $( a $. $) a missing $.\n",
    "UnknownLabel", 69, 76, 3, 52,
  )
}

///|
/// A form feed is whitespace and occupies one column, exactly like a space.
test "proof source span form feed indentation" {
  span_check(
    "$c t $.\na $a t $.\np $p t $=\n\u{000C} missing $.\n", "UnknownLabel", 30, 37,
    4, 3,
  )
}

///|
/// The declaration is loaded under the default limits, then verified and
/// replayed with the load-time budgets set to zero. The rescan reuses the
/// already-validated text, so it reports the identical span instead of a
/// resource error, and it consumes no execution budget.
test "proof source span does not re-apply load budgets" {
  let text = span_fixture("a missing")
  let strict : Limits = {
    ..default_limits(),
    max_file_bytes: 0,
    max_total_bytes: 0,
    max_tokens: 0,
  }
  let report = verify_database(proof_fixture(text), strict)
  assert_eq(report.outcome, "invalid")
  assert_eq(report.proof_count, 1)
  assert_eq(report.verified_count, 0)
  let err = span_diagnostic(report)
  assert_eq(
    (err.code, err.start, err.end, err.line, err.column),
    ("UnknownLabel", 32, 39, 4, 5),
  )
  // Unknown labels are rejected during prescan, before replay retains events.
  match replay_proof(proof_fixture(text), "p", strict) {
    Ok(_) => abort("replay of an invalid proof must fail")
    Err(err) =>
      assert_eq(
        (err.code, err.start, err.end, err.line, err.column),
        ("UnknownLabel", 32, 39, 4, 5),
      )
  }
}

///|
/// A repeated label applies once, then fails on the second application. The
/// same text also sits in a comment, so neither the declaration nor the decoy
/// may take the blame for the third proof token.
test "proof source span repeated label after a decoy comment" {
  span_check(
    "$c wff |- $.\n$v p $.\nwp $f wff p $.\nax $a |- p $.\nth $p |- p $=\n  wp $( ax $) ax ax $.\n",
    "TypecodeMismatch", 81, 83, 6, 18,
  )
}

///|
/// An include path is normalized before the bundle lookup. The child source id
/// stored on the declaration must still resolve to the child text, with
/// child-local offsets.
test "proof source span include with a normalized child id" {
  let child = "$c t $.\r\na $a t $.\r\np $p t $=\r\n\tmissing $.\r\n"
  assert_eq(child.length(), 44)
  let db = match
    parse_sources("main.mm", [
      ("main.mm", "$[ ./sub/../child.mm $]\n"),
      ("child.mm", child),
    ]) {
    Ok(db) => db
    Err(err) => abort("fixture parse: " + err.message)
  }
  let report = verify_database(db, default_limits())
  assert_eq(report.outcome, "invalid")
  let err = span_diagnostic(report)
  assert_eq(err.source, "child.mm")
  assert_eq(
    (err.code, err.start, err.end, err.line, err.column),
    ("UnknownLabel", 32, 39, 4, 2),
  )
}

///|
/// The same theorem proved in the ordinary and in the compressed form, with
/// renaming, comments and different line breaks. Both must verify, and the
/// replayed mathematical result must agree; the event lists are not compared.
test "proof source span ordinary and compressed agree on the same result" {
  let ordinary = proof_fixture(
    "$c wff |- $.\n$v p $. $( a comment $) wp $f wff p $.\naxiom1 $a |- p $.\nthm $p |- p $=\n  wp $( axiom1 $= $. $) axiom1 $.\n",
  )
  let compressed = proof_fixture(
    "$c wff |- $.\r\n$v p $.\r\nwp $f wff p $.\r\n$( the axiom $) axiom1 $a |- p $.\r\nthm $p |- p $=\r\n  ( $( fake table item $) axiom1 ) A $( B $= $. $) B $.\r\n",
  )
  let plain = verify_database(ordinary, default_limits())
  let packed = verify_database(compressed, default_limits())
  assert_eq(plain.outcome, "valid")
  assert_eq(packed.outcome, "valid")
  assert_eq(plain.proof_count, 1)
  assert_eq(plain.verified_count, packed.verified_count)
  let plain_session = match replay_proof(ordinary, "thm", default_limits()) {
    Ok(session) => session
    Err(err) => abort("ordinary replay failed: " + err.message)
  }
  let packed_session = match replay_proof(compressed, "thm", default_limits()) {
    Ok(session) => session
    Err(err) => abort("compressed replay failed: " + err.message)
  }
  let plain_view = inspect_session(plain_session)
  let packed_view = inspect_session(packed_session)
  assert_eq(plain_view.state, "complete")
  assert_eq(packed_view.state, plain_view.state)
  assert_eq(packed_view.successful_step_count, plain_view.successful_step_count)
  assert_eq(packed_view.goal, plain_view.goal)
  assert_eq(
    packed_view.stack.map(expr => expr.join(" ")),
    plain_view.stack.map(expr => expr.join(" ")),
  )
}

///|
/// A long proof is located only at its tail, and the located span is the last
/// token, not the first one that happens to match. The 10,000-token proof makes
/// the fixture 20,039 bytes long.
test "proof source span locates the tail of a long proof" {
  let buf = StringBuilder()
  for i = 0; i < 9999; i = i + 1 {
    buf.write_string("a ")
  }
  buf.write_string("missing")
  let text = span_fixture(buf.to_string())
  assert_eq(text.length(), 20039)
  span_check(text, "UnknownLabel", 20028, 20035, 4, 20001)
}

///|
/// A comment between the label table and the compressed chunk stream is not a
/// token, so the chunk still starts at `B` and the failing character is the
/// `B` itself.
test "proof source span compressed comment inside the chunk stream" {
  span_probe_check(
    "( a ) $( B $) B", "invalid", "InvalidSavedReference", 44, 45, 4, 17,
  )
}

///|
/// A `U` prefix stays open across a comment, so the `A` that completes the
/// number is the character the error is anchored on.
test "proof source span compressed prefix across a comment" {
  span_probe_check(
    "( a ) U $( x $) A", "invalid", "InvalidSavedReference", 46, 47, 4, 19,
  )
}

///|
/// The same prefix across a CRLF: the completed number is still reported on the
/// completing character, on the following line.
test "proof source span compressed prefix across crlf" {
  span_probe_check(
    "( a ) U\r\n A", "invalid", "InvalidSavedReference", 40, 41, 5, 2,
  )
}

///|
/// An illegal character after a comment keeps the lexical priority: the `?`
/// alone would be a marker, but `!` is outside the compressed alphabet.
test "proof source span compressed illegal character after a comment" {
  span_probe_check(
    "( a ) ? $( c $) !", "invalid", "InvalidCompressedCharacter", 46, 47, 4, 19,
  )
}

///|
/// A prefix opened after the marker is still dangling, and it is reported where
/// the prefix starts, after the comment.
test "proof source span compressed dangling prefix after a comment" {
  span_probe_check(
    "( a ) ? $( c $) U", "invalid", "DanglingCompressedPrefix", 46, 47, 4, 19,
  )
}
