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
fn span_has_dollar(text : String, start : Int32, end : Int32) -> Bool {
  for k = start; k < end; k = k + 1 {
    if text.code_unit_at(k).to_int() == 36 {
      return true
    }
  }
  false
}

///|
fn is_valid_mm_keyword(text : String, start : Int32, end : Int32) -> Bool {
  if end - start != 2 || text.code_unit_at(start).to_int() != 36 {
    return false
  }
  // Valid two-byte keywords: $c $v $f $e $d $a $p $. $= ${ $} $[ $]
  match text.code_unit_at(start + 1).to_int() {
    99 | 118 | 102 | 101 | 100 | 97 | 112 | 46 | 61 | 123 | 125 | 91 | 93 =>
      true
    _ => false
  }
}

///|
fn check_comment_word(
  source : String,
  text : String,
  start : Int32,
  end : Int32,
  line : Int32,
  column : Int32,
) -> Result[Bool, MMError] {
  if !span_has_dollar(text, start, end) {
    return Ok(false)
  }
  if end - start == 2 && text.code_unit_at(start).to_int() == 36 {
    let second = text.code_unit_at(start + 1).to_int()
    if second == 41 {
      return Ok(true)
    }
    if second == 40 {
      return Err({
        code: "nested_comment",
        message: "Comments cannot nest",
        source,
        start,
        end,
        line,
        column,
      })
    }
  }
  let mut saw_close = false
  for k = start; k + 1 < end; k = k + 1 {
    if text.code_unit_at(k).to_int() == 36 {
      let next = text.code_unit_at(k + 1).to_int()
      if next == 40 {
        return Err({
          code: "nested_comment",
          message: "Comment contents cannot contain $(",
          source,
          start,
          end,
          line,
          column,
        })
      }
      if next == 41 {
        saw_close = true
      }
    }
  }
  if saw_close {
    return Err({
      code: "invalid_comment",
      message: "Comment contents cannot contain embedded $)",
      source,
      start,
      end,
      line,
      column,
    })
  }
  Ok(false)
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
    if scanner.comment is Some(_) {
      match check_comment_word(source, text, start, i, line, start_column) {
        Err(error) => return Err(error)
        Ok(true) => scanner.comment = None
        Ok(false) => ()
      }
      continue
    }
    if span_has_dollar(text, start, i) {
      if i - start == 2 && text.code_unit_at(start).to_int() == 36 {
        let second = text.code_unit_at(start + 1).to_int()
        if second == 40 {
          scanner.comment = Some({
            text: "$(",
            source,
            start,
            end: i,
            line,
            column: start_column,
          })
          continue
        }
        if second == 41 {
          return Err({
            code: "unexpected_comment_end",
            message: "No comment is open",
            source,
            start,
            end: i,
            line,
            column: start_column,
          })
        }
      }
      if !is_valid_mm_keyword(text, start, i) {
        return Err({
          code: "invalid_keyword",
          message: "Unknown or unseparated dollar keyword",
          source,
          start,
          end: i,
          line,
          column: start_column,
        })
      }
    }
    if scanner.token_count >= scanner.limits.max_tokens {
      return Err({
        code: "resource_limit",
        message: "Source exceeds max_tokens",
        source,
        start,
        end: i,
        line,
        column: start_column,
      })
    }
    let token : MMToken = {
      text: text[start:i].to_owned(),
      source,
      start,
      end: i,
      line,
      column: start_column,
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
fn count_and_validate_scanner(scanner : MMScanner) -> Result[Int32, MMError] {
  let source = scanner.source
  let text = scanner.text
  let end_offset = scanner.end_offset
  let max_tokens = scanner.limits.max_tokens
  let mut i = 0
  let mut line = 1
  let mut column = 1
  let mut previous_cr = false
  let mut comment : MMToken? = None
  let mut token_count = 0
  while i < end_offset {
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
    while i < end_offset && !is_mm_space(text[i].unsafe_to_char()) {
      i = i + 1
      column = column + 1
    }
    previous_cr = false
    if comment is Some(_) {
      match check_comment_word(source, text, start, i, line, start_column) {
        Err(error) => return Err(error)
        Ok(true) => comment = None
        Ok(false) => ()
      }
      continue
    }
    if span_has_dollar(text, start, i) {
      if i - start == 2 && text.code_unit_at(start).to_int() == 36 {
        let second = text.code_unit_at(start + 1).to_int()
        if second == 40 {
          comment = Some({
            text: "$(",
            source,
            start,
            end: i,
            line,
            column: start_column,
          })
          continue
        }
        if second == 41 {
          return Err({
            code: "unexpected_comment_end",
            message: "No comment is open",
            source,
            start,
            end: i,
            line,
            column: start_column,
          })
        }
      }
      if !is_valid_mm_keyword(text, start, i) {
        return Err({
          code: "invalid_keyword",
          message: "Unknown or unseparated dollar keyword",
          source,
          start,
          end: i,
          line,
          column: start_column,
        })
      }
    }
    if token_count >= max_tokens {
      return Err({
        code: "resource_limit",
        message: "Source exceeds max_tokens",
        source,
        start,
        end: i,
        line,
        column: start_column,
      })
    }
    token_count = token_count + 1
  }
  match comment {
    Some(opening) =>
      Err(
        token_error(
          opening, "unclosed_comment", "Comment is not terminated in this source",
        ),
      )
    None => Ok(token_count)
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
// and includes. When `validated` is true, ASCII and max_file_bytes validation
// already passed during bundle intake, avoiding a duplicate full-file byte scan.
fn prepare_scanner(
  source : String,
  text : String,
  limits : Limits,
  validated~ : Bool = false,
) -> Result[(MMScanner, Int32), MMError] {
  let scanner : MMScanner = if validated {
    {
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
    }
  } else {
    match new_scanner(source, text, limits) {
      Ok(scanner) => scanner
      Err(error) => return Err(error)
    }
  }
  let count = match count_and_validate_scanner(scanner) {
    Ok(count) => count
    Err(error) => return Err(error)
  }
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
