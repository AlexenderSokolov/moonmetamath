// Compressed opcodes use the exact same checked executor as ordinary proofs.
// Based on mmverify.py (MIT), Copyright (C) 2002 Raph Levien;
// David A. Wheeler and mmverify.py contributors.

///|
fn execute_compressed(
  session : MMSession,
  proof : Array[String],
) -> Result[Unit, MMError] {
  let target = session.db.statements[session.target_index]
  let labels = target.hypotheses.copy()
  let mut at = 1
  while at < proof.length() && proof[at] != ")" {
    if target.hypotheses.contains(proof[at]) {
      return Err(
        proof_token_error(
          session,
          proof_error(
            target, "MandatoryLabelInCompressedTable", "Mandatory hypotheses must use their implicit compressed proof indices",
          ),
          at,
        ),
      )
    }
    // Reject unused bad labels as well as bad labels actually reached later.
    match checked_label(session, proof[at]) {
      Ok(_) => ()
      Err(err) => return Err(proof_token_error(session, err, at))
    }
    labels.push(proof[at])
    at = at + 1
  }
  if at >= proof.length() {
    return Err(
      proof_token_error(
        session,
        proof_error(
          target, "UnclosedCompressedLabels", "Missing ) in compressed label block",
        ),
        0,
      ),
    )
  }
  at = at + 1
  // Validate the entire encoded stream before any unknown marker stops replay.
  // In particular U? is an unfinished number and ?! contains an illegal byte.
  let mut syntax_prefix = 0
  let mut syntax_characters = 0
  // First character of the still-open U—Y prefix, kept across chunks so an
  // unfinished prefix at the end of the stream can still be located.
  let mut prefix_chunk = -1
  let mut prefix_character = -1
  for chunk_index = at
      chunk_index < proof.length()
      chunk_index = chunk_index + 1 {
    let chunk = proof[chunk_index]
    for i = 0; i < chunk.length(); i = i + 1 {
      if syntax_characters >= session.limits.max_operations {
        return Err(
          proof_character_error(
            session,
            proof_error(
              target, "ResourceLimit", "Compressed character limit exceeded",
            ),
            chunk_index,
            i,
          ),
        )
      }
      syntax_characters = syntax_characters + 1
      let ch = chunk.code_unit_at(i).to_int()
      if ch >= 65 && ch <= 84 {
        let digit = ch - 64
        if syntax_prefix > (2147483647 - digit) / 20 {
          return Err(
            proof_character_error(
              session,
              proof_error(
                target, "CompressedIntegerOverflow", "Compressed proof integer overflow",
              ),
              chunk_index,
              i,
            ),
          )
        }
        syntax_prefix = 0
        prefix_chunk = -1
      } else if ch >= 85 && ch <= 89 {
        let digit = ch - 84
        if syntax_prefix > (2147483647 - digit) / 5 {
          return Err(
            proof_character_error(
              session,
              proof_error(
                target, "CompressedIntegerOverflow", "Compressed proof integer overflow",
              ),
              chunk_index,
              i,
            ),
          )
        }
        if syntax_prefix == 0 {
          prefix_chunk = chunk_index
          prefix_character = i
        }
        syntax_prefix = 5 * syntax_prefix + digit
      } else if ch == 90 || ch == 63 {
        if syntax_prefix != 0 {
          return Err(
            proof_character_error(
              session,
              proof_error(
                target, "DanglingCompressedPrefix", "Z or ? cannot interrupt an integer prefix",
              ),
              chunk_index,
              i,
            ),
          )
        }
      } else {
        return Err(
          proof_character_error(
            session,
            proof_error(
              target, "InvalidCompressedCharacter", "Compressed proof contains a character outside A-Z or ?",
            ),
            chunk_index,
            i,
          ),
        )
      }
    }
  }
  if syntax_prefix != 0 {
    return Err(
      proof_character_error(
        session,
        proof_error(
          target, "DanglingCompressedPrefix", "Compressed proof ends with an integer prefix",
        ),
        prefix_chunk,
        prefix_character,
      ),
    )
  }
  let mut accumulator = 0
  let mut decoded_characters = 0
  // First character of the open integer prefix in the decode pass, so a
  // trailing unfinished prefix is reported where it started.
  let mut decode_prefix_chunk = -1
  let mut decode_prefix_character = -1
  while at < proof.length() {
    let chunk = proof[at]
    for i = 0; i < chunk.length(); i = i + 1 {
      if decoded_characters >= session.limits.max_operations {
        return Err(
          proof_character_error(
            session,
            proof_error(
              target, "ResourceLimit", "Compressed character limit exceeded",
            ),
            at,
            i,
          ),
        )
      }
      decoded_characters = decoded_characters + 1
      let ch = chunk.code_unit_at(i).to_int()
      if ch >= 65 && ch <= 84 {
        let digit = ch - 64
        if accumulator > (2147483647 - digit) / 20 {
          return Err(
            proof_character_error(
              session,
              proof_error(
                target, "CompressedIntegerOverflow", "Compressed proof integer overflow",
              ),
              at,
              i,
            ),
          )
        }
        let number = 20 * accumulator + digit
        accumulator = 0
        decode_prefix_chunk = -1
        decode_prefix_character = -1
        let op = if number <= labels.length() {
          ApplyLabel(labels[number - 1])
        } else {
          ReuseSaved(number - labels.length() - 1)
        }
        match execute_op(session, op) {
          Ok(_) => ()
          Err(err) => return Err(proof_character_error(session, err, at, i))
        }
      } else if ch >= 85 && ch <= 89 {
        let digit = ch - 84
        if accumulator > (2147483647 - digit) / 5 {
          return Err(
            proof_character_error(
              session,
              proof_error(
                target, "CompressedIntegerOverflow", "Compressed proof integer overflow",
              ),
              at,
              i,
            ),
          )
        }
        if accumulator == 0 {
          decode_prefix_chunk = at
          decode_prefix_character = i
        }
        accumulator = 5 * accumulator + digit
      } else if ch == 90 {
        if accumulator != 0 {
          return Err(
            proof_character_error(
              session,
              proof_error(
                target, "DanglingCompressedPrefix", "Z cannot interrupt an integer prefix",
              ),
              at,
              i,
            ),
          )
        }
        match execute_op(session, SaveTop) {
          Ok(_) => ()
          Err(err) => return Err(proof_character_error(session, err, at, i))
        }
      } else if ch == 63 {
        return Err(
          proof_character_error(
            session,
            proof_error(target, "IncompleteProof", "Proof contains ?"),
            at,
            i,
          ),
        )
      } else {
        return Err(
          proof_character_error(
            session,
            proof_error(
              target, "InvalidCompressedCharacter", "Compressed proof contains a character outside A-Z or ?",
            ),
            at,
            i,
          ),
        )
      }
    }
    at = at + 1
  }
  if accumulator != 0 {
    return Err(
      proof_character_error(
        session,
        proof_error(
          target, "DanglingCompressedPrefix", "Compressed proof ends with an integer prefix",
        ),
        decode_prefix_chunk,
        decode_prefix_character,
      ),
    )
  }
  Ok(())
}
