///|
/// A stable, source-local diagnostic. Offsets are ASCII byte offsets, end-exclusive.
#derive(Debug, Eq)
pub struct MMError {
  code : String
  message : String
  source : String
  start : Int32
  end : Int32
  line : Int32
  column : Int32
}

///|
/// A statement together with its original declaration context.
#derive(Debug)
pub struct MMDecl {
  priv label : String
  priv kind : String
  priv expression : Array[String]
  priv proof : Array[String]
  priv order : Int32
  priv hypotheses : Array[String]
  priv hypothesis_indices : Array[Int32]
  priv disjoint : Array[(String, String)]
  priv active_disjoint : Array[(String, String)]
  priv active_variables : Array[String]
  priv active_hypotheses : Array[String]
  priv mut status : String
  priv source : String
  priv start : Int32
  priv end : Int32
  priv line : Int32
  priv column : Int32
}

///|
#derive(Debug)
pub struct MMDatabase {
  priv statements : Array[MMDecl]
  priv theorem_indices : Array[Int32]
  priv labels : Map[String, Int32]
  priv constants : Map[String, Int32]
  priv ever_variables : Map[String, Bool]
  priv entry : String
  priv sources : Array[(String, String)]
  priv mut verification_cutoff : (Int32, MMError)?
}

///|
#derive(Debug, Eq)
pub struct Limits {
  max_file_bytes : Int32
  max_total_bytes : Int32
  max_include_depth : Int32
  max_tokens : Int32
  max_operations : Int32
  max_stack_items : Int32
  max_expression_tokens : Int32
}

///|
pub fn default_limits() -> Limits {
  {
    max_file_bytes: 67108864,
    max_total_bytes: 134217728,
    max_include_depth: 32,
    max_tokens: 10000000,
    max_operations: 10000000,
    max_stack_items: 100000,
    max_expression_tokens: 1000000,
  }
}

///|
#derive(Debug, Eq)
pub struct MMToken {
  text : String
  source : String
  start : Int32
  end : Int32
  line : Int32
  column : Int32
}

///|
fn token_error(token : MMToken, code : String, message : String) -> MMError {
  {
    code,
    message,
    source: token.source,
    start: token.start,
    end: token.end,
    line: token.line,
    column: token.column,
  }
}

///|
pub extend MMError with @debug.Debug::{to_repr}

///|
pub extend MMError with Eq::{equal, not_equal}

///|
pub extend MMDecl with @debug.Debug::{to_repr}

///|
pub extend MMDatabase with @debug.Debug::{to_repr}

///|
pub extend Limits with @debug.Debug::{to_repr}

///|
pub extend Limits with Eq::{equal, not_equal}

///|
pub extend MMToken with @debug.Debug::{to_repr}

///|
pub extend MMToken with Eq::{equal, not_equal}

///|
const WIRE_MAX_DATABASE_HANDLES : Int32 = 16

///|
const WIRE_MAX_SESSION_HANDLES : Int32 = 64

///|
const WIRE_MAX_EXPRESSION_TOKENS : Int32 = 64

///|
const WIRE_MAX_TOKEN_BYTES : Int32 = 256

///|
const WIRE_MAX_EXACT_LABELS : Int32 = 32

///|
const WIRE_MAX_EXACT_BYTES : Int32 = 48 * 1024

///|
const WIRE_MAX_STACK_PREVIEW_ITEMS : Int32 = 8

///|
const WIRE_MAX_STACK_SUMMARY_BYTES : Int32 = 16 * 1024

///|
fn clip_wire_token(token : String) -> (String, Bool) {
  if token.length() > WIRE_MAX_TOKEN_BYTES {
    // The Metamath input alphabet is ASCII, so this is also a byte limit.
    (token[:WIRE_MAX_TOKEN_BYTES].to_owned(), true)
  } else {
    (token, false)
  }
}

///|
fn valid_limits(limits : Limits) -> Bool {
  limits.max_file_bytes >= 0 &&
  limits.max_total_bytes >= 0 &&
  limits.max_include_depth >= 0 &&
  limits.max_tokens >= 0 &&
  limits.max_operations >= 0 &&
  limits.max_stack_items >= 0 &&
  limits.max_expression_tokens >= 0
}
