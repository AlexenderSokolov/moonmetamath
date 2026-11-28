///|
/// Decide whether appending a nonnegative token count stays within the limit.
/// The caller has already checked that the current count fits the limit.
pub fn can_append_tokens(
  used : Int32,
  additional : Int32,
  limit : Int32,
) -> Bool where {
  proof_require: 0 <= used,
  proof_require: used <= limit,
  proof_require: 0 <= additional,
  proof_ensure: result => result == (used + additional <= limit),
} {
  additional <= limit - used
}
