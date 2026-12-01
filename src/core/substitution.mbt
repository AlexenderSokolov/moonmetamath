// Semantics adapted from mmverify.py, pinned 63a2aa3815cd5bf67892dbfc7f2048cbb177524c.
// Copyright (C) 2002 Raph Levien; David A. Wheeler and mmverify.py contributors.
// SPDX-License-Identifier: MIT

///|
fn bounded_substitute(
  expr : Array[String],
  subst : Map[String, Array[String]],
  limit : Int32,
  target : MMDecl,
) -> Result[Array[String], MMError] {
  let result : Array[String] = []
  for token in expr {
    match subst.get(token) {
      Some(replacement) => {
        if !@proof_budget.can_append_tokens(
            result.length(),
            replacement.length(),
            limit,
          ) {
          return Err(
            proof_error(
              target, "ResourceLimit", "Expression token limit exceeded",
            ),
          )
        }
        for item in replacement {
          result.push(item)
        }
      }
      None => {
        if !@proof_budget.can_append_tokens(result.length(), 1, limit) {
          return Err(
            proof_error(
              target, "ResourceLimit", "Expression token limit exceeded",
            ),
          )
        }
        result.push(token)
      }
    }
  }
  Ok(result)
}

///|
fn expr_variables_map(
  expr : Array[String],
  active : Map[String, Bool],
) -> Array[String] {
  let len = expr.length()
  if len == 0 {
    return []
  }
  if len == 1 {
    return if active.contains(expr[0]) { [expr[0]] } else { [] }
  }
  let vars : Array[String] = []
  if len <= 8 {
    for token in expr {
      if active.contains(token) && !vars.contains(token) {
        vars.push(token)
      }
    }
    return vars
  }
  let seen : Map[String, Bool] = Map([])
  for token in expr {
    if active.contains(token) && !seen.contains(token) {
      seen.set(token, true)
      vars.push(token)
    }
  }
  vars
}

///|
fn has_disjoint_map(
  pairs : Map[(String, String), Bool],
  x : String,
  y : String,
) -> Bool {
  pairs.contains(pair_canonical(x, y))
}
