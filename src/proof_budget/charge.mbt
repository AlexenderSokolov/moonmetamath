///|
/// Charge work already admitted by `can_append_tokens`.
pub fn charge_work(
  used : Int32,
  amount : Int32,
  limit : Int32,
) -> Int32 where {
  proof_require: 0 <= used,
  proof_require: used <= limit,
  proof_require: 0 <= amount,
  proof_require: amount <= limit - used,
  proof_ensure: result => result == used + amount,
  proof_ensure: result => used <= result && result <= limit,
} {
  used + amount
}
