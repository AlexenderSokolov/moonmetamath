///|
fn lexer_ok(text : String) -> Array[MMToken] raise {
  match scan_source("test.mm", text, default_limits()) {
    Ok(tokens) => tokens
    Err(error) => fail(error.code + ": " + error.message)
  }
}

///|
fn lexer_code(text : String) -> String {
  match scan_source("test.mm", text, default_limits()) {
    Ok(_) => "accepted"
    Err(error) => error.code
  }
}

///|
test "lex_ascii_whitespace and CRLF spans" {
  let tokens = lexer_ok("a \tb\r\nc\u{000C}d")
  assert_eq(tokens.map(t => t.text), ["a", "b", "c", "d"])
  assert_eq(tokens[2].line, 2)
  assert_eq(tokens[2].column, 1)
  assert_eq(tokens[2].start, 6)
}

///|
test "comments suppress include and reject nested or unfinished comments" {
  assert_eq(lexer_ok("a $( $[ nope $] $) b").map(t => t.text), ["a", "b"])
  assert_eq(lexer_code("$( unfinished"), "unclosed_comment")
  assert_eq(lexer_code("$( $( $) $)"), "nested_comment")
}

///|
test "ASCII and keywords are checked" {
  assert_eq(lexer_code("é"), "invalid_ascii")
  assert_eq(lexer_code("\u{FEFF}a"), "invalid_ascii")
  assert_eq(lexer_code("\u{000B}"), "invalid_ascii")
  assert_eq(lexer_code("$z"), "invalid_keyword")
  assert_eq(lexer_code("a$b"), "invalid_keyword")
}

///|
test "scanner enforces file and token bounds" {
  let limits = { ..default_limits(), max_file_bytes: 2, }
  match scan_source("t", "abc", limits) {
    Err(error) => assert_eq(error.code, "resource_limit")
    Ok(_) => fail("oversized input accepted")
  }
  let limits = { ..default_limits(), max_tokens: 1, }
  match scan_source("t", "a b", limits) {
    Err(error) => assert_eq(error.code, "resource_limit")
    Ok(_) => fail("too many tokens accepted")
  }
}

///|
test "comment contents cannot contain embedded delimiter substrings" {
  assert_eq(lexer_code("$( text$(nested $)"), "nested_comment")
  assert_eq(lexer_code("$( text$)tail $)"), "invalid_comment")
}

///|
test "ASCII prevalidation keeps diagnostic priority and positions" {
  let limits = { ..default_limits(), max_tokens: 0, }
  for text in ["$z\r\n$( é $)", "a\r\n$( é $)"] {
    match scan_source("priority.mm", text, limits) {
      Err(error) => {
        assert_eq(error.code, "invalid_ascii")
        assert_eq(error.line, 2)
        assert_eq(error.column, 4)
        assert_eq(error.start, if text.has_prefix("$z") { 7 } else { 6 })
        assert_eq(error.end, error.start + 1)
      }
      Ok(_) => fail("invalid ASCII hidden by earlier lexical failure")
    }
  }
  match scan_source("unicode.mm", "$z 😀", default_limits()) {
    Err(error) => {
      assert_eq(error.code, "invalid_ascii")
      assert_eq(
        (error.start, error.end, error.line, error.column),
        (3, 4, 1, 4),
      )
    }
    Ok(_) => fail("non-BMP character accepted")
  }
}

///|
/// The diagnostic cursor shares the loaded text but never reads past the
/// declaration's end: after the last token inside the span it reports the end
/// of input even though the file continues.
test "diagnostic scanner stops at the declaration end" {
  let text = "a b c\nd e f"
  let scanner = match scanner_for_diagnostic("diag.mm", text, 6, 9, 2, 1) {
    Some(value) => value
    None => fail("bounded scanner rejected a valid span")
  }
  assert_eq(scanner.end_offset, 9)
  // Only a local stop is installed; the caller's budgets are not inherited.
  let expected : Limits = { ..default_limits(), max_tokens: 3, }
  assert_eq(scanner.limits, expected)
  let tokens : Array[MMToken] = []
  while true {
    match scan_next(scanner) {
      Ok(Some(token)) => tokens.push(token)
      Ok(None) => break
      Err(error) => fail(error.code + ": " + error.message)
    }
  }
  assert_eq(tokens.map(t => (t.text, t.start, t.end, t.line, t.column)), [
    ("d", 6, 7, 2, 1),
    ("e", 8, 9, 2, 3),
  ])
  assert_eq(scanner.token_count, 2)
  assert_eq(scanner.offset, 9)
}

///|
/// The cursor keeps the exact end it was given, so a rescan never materializes
/// tokens for the rest of the file.
test "diagnostic scanner keeps its exact bound" {
  let text = "a b c\nd e f"
  let full = match scanner_for_diagnostic("diag.mm", text, 0, 11, 1, 1) {
    Some(value) => value
    None => fail("bounded scanner rejected a valid span")
  }
  assert_eq(full.end_offset, 11)
  let partial = match scanner_for_diagnostic("diag.mm", text, 2, 5, 1, 3) {
    Some(value) => value
    None => fail("bounded scanner rejected a valid span")
  }
  assert_eq(partial.end_offset, 5)
  assert_eq(partial.offset, 2)
  assert_eq(partial.line, 1)
  assert_eq(partial.column, 3)
  assert_eq(partial.token_count, 0)
}

///|
test "diagnostic scanner rejects impossible spans" {
  let text = "abc"
  match scanner_for_diagnostic("diag.mm", text, -1, 2, 1, 1) {
    Some(_) => fail("negative start accepted")
    None => ()
  }
  match scanner_for_diagnostic("diag.mm", text, 2, 2, 1, 1) {
    Some(_) => fail("empty span accepted")
    None => ()
  }
  match scanner_for_diagnostic("diag.mm", text, 3, 2, 1, 1) {
    Some(_) => fail("reversed span accepted")
    None => ()
  }
  match scanner_for_diagnostic("diag.mm", text, 0, 4, 1, 1) {
    Some(_) => fail("span past the text accepted")
    None => ()
  }
  match scanner_for_diagnostic("diag.mm", text, 0, 3, 0, 1) {
    Some(_) => fail("zero line accepted")
    None => ()
  }
  match scanner_for_diagnostic("diag.mm", text, 0, 3, 1, 0) {
    Some(_) => fail("zero column accepted")
    None => ()
  }
}

///|
test "ASCII scanner preserves all whitespace spans and exact token bounds" {
  let text = "a\r\nb\rc\n\td\u{000C}e"
  let tokens = lexer_ok(text)
  assert_eq(tokens.map(t => (t.text, t.start, t.end, t.line, t.column)), [
    ("a", 0, 1, 1, 1),
    ("b", 3, 4, 2, 1),
    ("c", 5, 6, 3, 1),
    ("d", 8, 9, 4, 2),
    ("e", 10, 11, 4, 4),
  ])
  assert_eq(lexer_ok(""), [])
  let limits = { ..default_limits(), max_tokens: 5, }
  assert_eq(scan_source("test.mm", text, limits), Ok(tokens))
  let limits = { ..default_limits(), max_tokens: 4, }
  match scan_source("test.mm", text, limits) {
    Err(error) => assert_eq((error.code, error.start), ("resource_limit", 10))
    Ok(_) => fail("token bound ignored")
  }
}
