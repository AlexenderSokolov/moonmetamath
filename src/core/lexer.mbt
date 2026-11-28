///|
fn is_mm_space(c : Char) -> Bool {
  c == ' ' || c == '\t' || c == '\r' || c == '\n' || c == '\u{000C}'
}

///|
priv struct MMScanner {
  source : String
  text : String
  limits : Limits
  end_offset : Int32
  mut offset : Int32
  mut line : Int32
  mut column : Int32
  mut previous_cr : Bool
  mut comment : MMToken?
  mut token_count : Int32
}

///|
fn new_scanner(
  source : String,
  text : String,
  limits : Limits,
) -> Result[MMScanner, MMError] {
  let eof : MMToken = {
    text: "",
    source,
    start: 0,
    end: 0,
    line: 1,
    column: 1,
  }
  if !valid_limits(limits) {
    return Err(
      token_error(eof, "invalid_limits", "Limits must be nonnegative integers"),
    )
  }
  if text.length() > limits.max_file_bytes {
    return Err(
      token_error(eof, "resource_limit", "Source exceeds max_file_bytes"),
    )
  }
  let mut line = 1
  let mut column = 1
  let mut previous_cr = false
  let mut offset = 0
  // Validate before tokenization, including comments. Accepted characters are ASCII.
  for c in text.iter() {
    if (c.to_int() < 32 && !is_mm_space(c)) || c.to_int() > 126 {
      return Err({
        code: "invalid_ascii",
        message: "Expected printable ASCII or standard whitespace",
        source,
        start: offset,
        end: offset + 1,
        line,
        column,
      })
    }
    if c == '\r' {
      line = line + 1
      column = 1
    } else if c == '\n' {
      if !previous_cr {
        line = line + 1
      }
      column = 1
    } else {
      column = column + 1
    }
    previous_cr = c == '\r'
    offset = offset + 1
  }
  Ok({
    source,
    text,
    limits,
    end_offset: text.length(),
    offset: 0,
    line: 1,
    column: 1,
    previous_cr: false,
    comment: None,
    token_count: 0,
  })
}

///|
fn scan_next(scanner : MMScanner) -> Result[MMToken?, MMError] {
  let source = scanner.source
  let text = scanner.text
  let mut i = scanner.offset
  let mut line = scanner.line
  let mut column = scanner.column
  let mut previous_cr = scanner.previous_cr
  // Every code unit is now ASCII, so direct indexing needs no character buffer.
  while i < scanner.end_offset {
    let c = text[i].unsafe_to_char()
    if is_mm_space(c) {
      if c == '\r' {
        line = line + 1
        column = 1
      } else if c == '\n' {
        if !previous_cr {
          line = line + 1
        }
        column = 1
      } else {
        column = column + 1
      }
      previous_cr = c == '\r'
      i = i + 1
      continue
    }
    let start = i
    let start_column = column
    while i < scanner.end_offset && !is_mm_space(text[i].unsafe_to_char()) {
      i = i + 1
      column = column + 1
    }
    previous_cr = false
    let word = text[start:i].to_owned()
    let token : MMToken = {
      text: word,
      source,
      start,
      end: i,
      line,
      column: start_column,
    }
    if word == "$(" {
      if scanner.comment is Some(_) {
        return Err(token_error(token, "nested_comment", "Comments cannot nest"))
      }
      scanner.comment = Some(token)
      continue
    }
    if word == "$)" {
      if scanner.comment is None {
        return Err(
          token_error(token, "unexpected_comment_end", "No comment is open"),
        )
      }
      scanner.comment = None
      continue
    }
    if scanner.comment is Some(_) {
      if word.contains("$(") {
        return Err(
          token_error(
            token, "nested_comment", "Comment contents cannot contain $(",
          ),
        )
      }
      if word.contains("$)") {
        return Err(
          token_error(
            token, "invalid_comment", "Comment contents cannot contain embedded $)",
          ),
        )
      }
      continue
    }
    if word.contains("$") {
      match word {
        "$c"
        | "$v"
        | "$f"
        | "$e"
        | "$d"
        | "$a"
        | "$p"
        | "$."
        | "$="
        | "${"
        | "$}"
        | "$["
        | "$]" => ()
        _ =>
          return Err(
            token_error(
              token, "invalid_keyword", "Unknown or unseparated dollar keyword",
            ),
          )
      }
    }
    if scanner.token_count >= scanner.limits.max_tokens {
      return Err(
        token_error(token, "resource_limit", "Source exceeds max_tokens"),
      )
    }
    scanner.offset = i
    scanner.line = line
    scanner.column = column
    scanner.previous_cr = previous_cr
    scanner.token_count = scanner.token_count + 1
    return Ok(Some(token))
  }
  scanner.offset = i
  match scanner.comment {
    Some(opening) =>
      Err(
        token_error(
          opening, "unclosed_comment", "Comment is not terminated in this source",
        ),
      )
    None => Ok(None)
  }
}

///|
pub fn scan_source(
  source : String,
  text : String,
  limits : Limits,
) -> Result[Array[MMToken], MMError] {
  let scanner = match new_scanner(source, text, limits) {
    Ok(scanner) => scanner
    Err(error) => return Err(error)
  }
  let tokens : Array[MMToken] = []
  while true {
    match scan_next(scanner) {
      Ok(Some(token)) => tokens.push(token)
      Ok(None) => break
      Err(error) => return Err(error)
    }
  }
  Ok(tokens)
}

///|
// Lexical errors and this source's full token count precede declaration parsing
// and includes. Rewind only private cursor state, without retaining token objects.
fn prepare_scanner(
  source : String,
  text : String,
  limits : Limits,
) -> Result[(MMScanner, Int32), MMError] {
  let scanner = match new_scanner(source, text, limits) {
    Ok(scanner) => scanner
    Err(error) => return Err(error)
  }
  while true {
    match scan_next(scanner) {
      Ok(Some(_)) => ()
      Ok(None) => break
      Err(error) => return Err(error)
    }
  }
  let count = scanner.token_count
  scanner.offset = 0
  scanner.line = 1
  scanner.column = 1
  scanner.previous_cr = false
  scanner.comment = None
  scanner.token_count = 0
  Ok((scanner, count))
}

///|
// A bounded cursor for diagnostic rescans. It shares the loaded source text
// without slicing or copying it, starts at the target declaration's first token,
// and never reads past the declaration's end. Load-time checks already ran on
// this text, so the file-size and ASCII limits are not re-applied and none of
// the session's budgets are consumed. `max_tokens` here is only a local stop:
// a declaration has at least as many bytes as tokens, and comments are not
// counted.
fn scanner_for_diagnostic(
  source : String,
  text : String,
  start : Int32,
  end : Int32,
  line : Int32,
  column : Int32,
) -> MMScanner? {
  if start < 0 || start >= end || end > text.length() || line < 1 || column < 1 {
    return None
  }
  Some({
    source,
    text,
    limits: { ..default_limits(), max_tokens: end - start, },
    end_offset: end,
    offset: start,
    line,
    column,
    previous_cr: false,
    comment: None,
    token_count: 0,
  })
}
