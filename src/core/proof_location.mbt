// Source positions for proof diagnostics.
//
// The shared executor reports failures against the whole `$p` declaration
// (`proof_error`). These helpers re-anchor such an error on the token or the
// compressed character that actually triggered it, and leave code/message and
// every other semantic field untouched. They are private to the core package
// and never exported.
//
// No offsets are stored while loading. A failure rescans the target declaration
// with the lexer's own rules, bounded by the declaration's own span, so memory
// does not grow with the number of proof tokens in the database.
//
// The scan starts at the target's first token with `previous_cr = false`,
// because a declaration always starts on a token, never on a line break. Line
// and column therefore come from the same single bounded scan that finds the
// token, using exactly the lexer's rules (`src/core/lexer.mbt`).

///|
fn declaration_source_text(db : MMDatabase, source : String) -> String? {
  for pair in db.sources {
    if pair.0 == source {
      return Some(pair.1)
    }
  }
  None
}

///|
/// Resolve proof token `proof_index` to the token the lexer produced for it,
/// by skipping to the declaration's `$=` and counting non-comment tokens.
///
/// Every failure returns `None`, which makes the caller keep the original
/// declaration-level error instead of inventing a position: an index outside
/// the proof, a missing source text, a rewind failure, a token that does not
/// match `proof[proof_index]`, or a span outside the declaration.
fn find_proof_token(session : MMSession, proof_index : Int32) -> MMToken? {
  let target = session.db.statements[session.target_index]
  if proof_index < 0 || proof_index >= target.proof.length() {
    return None
  }
  let text = match declaration_source_text(session.db, target.source) {
    Some(value) => value
    None => return None
  }
  let scanner = match
    scanner_for_diagnostic(
      target.source,
      text,
      target.start,
      target.end,
      target.line,
      target.column,
    ) {
    Some(value) => value
    None => return None
  }
  // `scan_next` already hides comment contents, so the non-comment tokens
  // inside the declaration are exactly the expression, `$=`, the proof and
  // `$.`. Counting therefore lines up with `target.proof` without searching
  // for label text.
  let mut in_proof = false
  let mut seen = 0
  let mut found : MMToken? = None
  let mut scanning = true
  while scanning {
    match scan_next(scanner) {
      Ok(Some(token)) =>
        if !in_proof {
          if token.text == "$=" {
            in_proof = true
          }
        } else if token.text == "$." {
          scanning = false
        } else if seen == proof_index {
          scanning = false
          let expected = target.proof[proof_index]
          if token.start >= target.start &&
            token.start < token.end &&
            token.end <= target.end &&
            text[token.start:token.end] == expected {
            found = Some(token)
          }
        } else {
          seen = seen + 1
        }
      _ => scanning = false
    }
  }
  found
}

///|
/// Anchor an error on proof token `proof_index`, using its full token span.
fn proof_token_error(
  session : MMSession,
  error : MMError,
  proof_index : Int32,
) -> MMError {
  let token = match find_proof_token(session, proof_index) {
    Some(value) => value
    None => return error
  }
  let target = session.db.statements[session.target_index]
  {
    code: error.code,
    message: error.message,
    source: target.source,
    start: token.start,
    end: token.end,
    line: token.line,
    column: token.column,
  }
}

///|
/// Anchor an error on a single byte of compressed token `proof_index`. The
/// character offset is a byte index inside that token, which is safe because the
/// lexer admits ASCII only; the resulting span is exactly one byte.
fn proof_character_error(
  session : MMSession,
  error : MMError,
  proof_index : Int32,
  character_index : Int32,
) -> MMError {
  let token = match find_proof_token(session, proof_index) {
    Some(value) => value
    None => return error
  }
  if character_index < 0 || character_index >= token.text.length() {
    return error
  }
  let target = session.db.statements[session.target_index]
  {
    code: error.code,
    message: error.message,
    source: target.source,
    start: token.start + character_index,
    end: token.start + character_index + 1,
    line: token.line,
    // A token never contains whitespace, so no line break can intervene.
    column: token.column + character_index,
  }
}
