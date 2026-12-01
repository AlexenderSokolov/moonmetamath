// Compressed opcodes use the exact same checked executor as ordinary proofs.
// Based on mmverify.py (MIT), Copyright (C) 2002 Raph Levien;
// David A. Wheeler and mmverify.py contributors.

///|
priv enum CompressedToken {
  Index(Int32)
  Save
  Incomplete
}

///|
fn walk_compressed_stream(
  session : MMSession,
  proof : Array[String],
  start_chunk : Int32,
  on_token : (CompressedToken, Int32, Int32) -> Result[Unit, MMError],
) -> Result[Unit, MMError] {
  let target = session.db.statements[session.target_index]
  let mut accumulator = 0
  let mut characters = 0
  // First character of the still-open U-Y prefix, kept across chunks so an
  // unfinished prefix at the end of the stream can still be located.
  let mut prefix_chunk = -1
  let mut prefix_character = -1
  for chunk_index = start_chunk
      chunk_index < proof.length()
      chunk_index = chunk_index + 1 {
    let chunk = proof[chunk_index]
    for i = 0; i < chunk.length(); i = i + 1 {
      if characters >= session.limits.max_operations {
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
      characters = characters + 1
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
              chunk_index,
              i,
            ),
          )
        }
        let number = 20 * accumulator + digit
        accumulator = 0
        prefix_chunk = -1
        prefix_character = -1
        match on_token(Index(number), chunk_index, i) {
          Ok(_) => ()
          Err(err) => return Err(err)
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
              chunk_index,
              i,
            ),
          )
        }
        if accumulator == 0 {
          prefix_chunk = chunk_index
          prefix_character = i
        }
        accumulator = 5 * accumulator + digit
      } else if ch == 90 || ch == 63 {
        if accumulator != 0 {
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
        let token = if ch == 90 { Save } else { Incomplete }
        match on_token(token, chunk_index, i) {
          Ok(_) => ()
          Err(err) => return Err(err)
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
  if accumulator != 0 {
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
  Ok(())
}

///|
fn execute_compressed(
  session : MMSession,
  proof : Array[String],
) -> Result[Unit, MMError] {
  let target = session.db.statements[session.target_index]
  let decls : Array[MMDecl] = target.hypothesis_indices.map(idx => {
    session.db.statements[idx]
  })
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
    let checked = match checked_label(session, proof[at]) {
      Ok(decl) => decl
      Err(err) => return Err(proof_token_error(session, err, at))
    }
    decls.push(checked)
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
  match walk_compressed_stream(session, proof, at, (_, _, _) => Ok(())) {
    Ok(_) => ()
    Err(err) => return Err(err)
  }
  walk_compressed_stream(session, proof, at, (token, chunk_index, char_index) => {
    match token {
      Index(number) => {
        let op = if number <= decls.length() {
          ApplyDecl(decls[number - 1])
        } else {
          ReuseSaved(number - decls.length() - 1)
        }
        match execute_op(session, op) {
          Ok(_) => Ok(())
          Err(err) =>
            Err(proof_character_error(session, err, chunk_index, char_index))
        }
      }
      Save =>
        match execute_op(session, SaveTop) {
          Ok(_) => Ok(())
          Err(err) =>
            Err(proof_character_error(session, err, chunk_index, char_index))
        }
      Incomplete =>
        Err(
          proof_character_error(
            session,
            proof_error(target, "IncompleteProof", "Proof contains ?"),
            chunk_index,
            char_index,
          ),
        )
    }
  })
}
