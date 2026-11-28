var $reinterpret_view = new DataView(new ArrayBuffer(8));
function $i64_reinterpret_f64(a) {
  $reinterpret_view.setBigUint64(0, BigInt.asUintN(64, a), false);
  return $reinterpret_view.getFloat64(0, false);
}
function _M0TPC28internal7strconv9FloatInfo(param0, param1, param2) {
  this.mantissa_bits = param0;
  this.exponent_bits = param1;
  this.bias = param2;
}
function _M0DTPC14json4Json4Null() {}
_M0DTPC14json4Json4Null.prototype.$tag = 0;
var _M0DTPC14json4Json4Null__ = new _M0DTPC14json4Json4Null();
function _M0DTPC14json4Json4True() {}
_M0DTPC14json4Json4True.prototype.$tag = 1;
var _M0DTPC14json4Json4True__ = new _M0DTPC14json4Json4True();
function _M0DTPC14json4Json5False() {}
_M0DTPC14json4Json5False.prototype.$tag = 2;
var _M0DTPC14json4Json5False__ = new _M0DTPC14json4Json5False();
function _M0DTPC14json4Json6Number(param0, param1) {
  this._0 = param0;
  this._1 = param1;
}
_M0DTPC14json4Json6Number.prototype.$tag = 3;
function _M0DTPC14json4Json6String(param0) {
  this._0 = param0;
}
_M0DTPC14json4Json6String.prototype.$tag = 4;
function _M0DTPC14json4Json5Array(param0) {
  this._0 = param0;
}
_M0DTPC14json4Json5Array.prototype.$tag = 5;
function _M0DTPC14json4Json6Object(param0) {
  this._0 = param0;
}
_M0DTPC14json4Json6Object.prototype.$tag = 6;
function _M0TPB5ArrayGiE(param0, param1) {
  this.buf = param0;
  this.len = param1;
}
function _M0TP416AlexenderSokolov12moonmetamath3src4core6Limits(param0, param1, param2, param3, param4, param5, param6) {
  this.max_file_bytes = param0;
  this.max_total_bytes = param1;
  this.max_include_depth = param2;
  this.max_tokens = param3;
  this.max_operations = param4;
  this.max_stack_items = param5;
  this.max_expression_tokens = param6;
}
function _M0TPC16string10StringView(param0, param1, param2) {
  this.str = param0;
  this.start = param1;
  this.end = param2;
}
function $oob() {
  throw new Error("Index out of bounds");
}
class $PanicError extends Error {}
function $panic(message) {
  throw new $PanicError(message);
}
function _M0TPB13StringBuilder(param0) {
  this.val = param0;
}
var _M0FPB12random__seed = () => {
  const cryptoObj = globalThis.crypto;
  if (cryptoObj != null && typeof cryptoObj.getRandomValues === "function") {
    try {
      const array = new Uint32Array(1);
      cryptoObj.getRandomValues(array);
      return array[0] | 0; // Convert to signed 32
    } catch (_) {
      // The host refuses Web Crypto here, e.g. Workers at module load
    }
  }
  return Math.floor(Math.random() * 0x100000000) | 0; // Fallback to Math.random
};
function _M0TPB6Hasher(param0) {
  this.acc = param0;
}
var _M0FPB19int__to__string__js = (x, radix) => {
  return x.toString(radix);
};
function _M0TPB4IterGUsRPC14json4JsonEE(param0, param1) {
  this.f = param0;
  this.size_hint = param1;
}
function _M0TPB4IterGcE(param0, param1) {
  this.f = param0;
  this.size_hint = param1;
}
function $make_array_len_and_init(a, b) {
  const arr = new Array(a);
  arr.fill(b);
  return arr;
}
function _M0TPB9ArrayViewGkE(param0, param1, param2) {
  this.buf = param0;
  this.start = param1;
  this.end = param2;
}
function $makebytes(a, b) {
  const arr = new Uint8Array(a);
  if (b !== 0) {
    arr.fill(b);
  }
  return arr;
}
function _M0TPB8MutLocalGiE(param0) {
  this.val = param0;
}
var _M0FPB13js__index__of = (s, start, end, p) => {
  if (end - start < p.length) return -1;
  if (end === s.length) return s.indexOf(p, start);
  const i = s.substring(start, end).indexOf(p);
  return i < 0 ? i : start + i;
};
var _M0FPB13js__substring = (s, start, end) => start === 0 && end === s.length ? s : s.substring(start, end);
var _M0FPB22js__code__unit__string = (c) => String.fromCharCode(c);
function _M0TPB5ArrayGsE(param0, param1) {
  this.buf = param0;
  this.len = param1;
}
function _M0TPB4IterGsE(param0, param1) {
  this.f = param0;
  this.size_hint = param1;
}
function _M0TPB4IterGRPC16string10StringViewE(param0, param1) {
  this.f = param0;
  this.size_hint = param1;
}
function _M0TPB8MutLocalGORPC16string10StringViewE(param0) {
  this.val = param0;
}
function $compare_int(a, b) {
  return (a >= b) - (a <= b);
}
function _M0DTPB6ResultGURPC14json4JsonRPC14json4JsonRPB5ArrayGRP416AlexenderSokolov12moonmetamath3src4core7MMErrorEERP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(param0) {
  this._0 = param0;
}
_M0DTPB6ResultGURPC14json4JsonRPC14json4JsonRPB5ArrayGRP416AlexenderSokolov12moonmetamath3src4core7MMErrorEERP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err.prototype.$tag = 0;
function _M0DTPB6ResultGURPC14json4JsonRPC14json4JsonRPB5ArrayGRP416AlexenderSokolov12moonmetamath3src4core7MMErrorEERP416AlexenderSokolov12moonmetamath3src4core7MMErrorE2Ok(param0) {
  this._0 = param0;
}
_M0DTPB6ResultGURPC14json4JsonRPC14json4JsonRPB5ArrayGRP416AlexenderSokolov12moonmetamath3src4core7MMErrorEERP416AlexenderSokolov12moonmetamath3src4core7MMErrorE2Ok.prototype.$tag = 1;
function _M0TPB5ArrayGRP416AlexenderSokolov12moonmetamath3src4core11MMStepEventE(param0, param1) {
  this.buf = param0;
  this.len = param1;
}
function _M0TPB3MapGsRPB5ArrayGRPB5ArrayGsEEE(param0, param1, param2, param3, param4, param5, param6) {
  this.entries = param0;
  this.size = param1;
  this.capacity = param2;
  this.capacity_mask = param3;
  this.grow_at = param4;
  this.head = param5;
  this.tail = param6;
}
function _M0TPB3MapGsiE(param0, param1, param2, param3, param4, param5, param6) {
  this.entries = param0;
  this.size = param1;
  this.capacity = param2;
  this.capacity_mask = param3;
  this.grow_at = param4;
  this.head = param5;
  this.tail = param6;
}
function _M0TPB3MapGsbE(param0, param1, param2, param3, param4, param5, param6) {
  this.entries = param0;
  this.size = param1;
  this.capacity = param2;
  this.capacity_mask = param3;
  this.grow_at = param4;
  this.head = param5;
  this.tail = param6;
}
function _M0TPB3MapGUssEbE(param0, param1, param2, param3, param4, param5, param6) {
  this.entries = param0;
  this.size = param1;
  this.capacity = param2;
  this.capacity_mask = param3;
  this.grow_at = param4;
  this.head = param5;
  this.tail = param6;
}
function _M0TPB5EntryGsRPB5ArrayGRPB5ArrayGsEEE(param0, param1, param2, param3, param4, param5) {
  this.prev = param0;
  this.next = param1;
  this.psl = param2;
  this.hash = param3;
  this.key = param4;
  this.value = param5;
}
function _M0TPB5EntryGsiE(param0, param1, param2, param3, param4, param5) {
  this.prev = param0;
  this.next = param1;
  this.psl = param2;
  this.hash = param3;
  this.key = param4;
  this.value = param5;
}
function _M0TPB5EntryGsRPC14json4JsonE(param0, param1, param2, param3, param4, param5) {
  this.prev = param0;
  this.next = param1;
  this.psl = param2;
  this.hash = param3;
  this.key = param4;
  this.value = param5;
}
function _M0TPB5EntryGssE(param0, param1, param2, param3, param4, param5) {
  this.prev = param0;
  this.next = param1;
  this.psl = param2;
  this.hash = param3;
  this.key = param4;
  this.value = param5;
}
function _M0TPB5EntryGsRPB5ArrayGRP416AlexenderSokolov12moonmetamath3src4core8GoalRuleEE(param0, param1, param2, param3, param4, param5) {
  this.prev = param0;
  this.next = param1;
  this.psl = param2;
  this.hash = param3;
  this.key = param4;
  this.value = param5;
}
function _M0TPB5EntryGsRPB5ArrayGsEE(param0, param1, param2, param3, param4, param5) {
  this.prev = param0;
  this.next = param1;
  this.psl = param2;
  this.hash = param3;
  this.key = param4;
  this.value = param5;
}
function _M0TPB5EntryGsbE(param0, param1, param2, param3, param4, param5) {
  this.prev = param0;
  this.next = param1;
  this.psl = param2;
  this.hash = param3;
  this.key = param4;
  this.value = param5;
}
function _M0TPB5EntryGsRP416AlexenderSokolov12moonmetamath3src4core10MMDatabaseE(param0, param1, param2, param3, param4, param5) {
  this.prev = param0;
  this.next = param1;
  this.psl = param2;
  this.hash = param3;
  this.key = param4;
  this.value = param5;
}
function _M0TPB5EntryGsUsRP416AlexenderSokolov12moonmetamath3src4core9MMSessionEE(param0, param1, param2, param3, param4, param5) {
  this.prev = param0;
  this.next = param1;
  this.psl = param2;
  this.hash = param3;
  this.key = param4;
  this.value = param5;
}
function _M0TPB5EntryGsRPB5ArrayGRP416AlexenderSokolov12moonmetamath3src4core15GoalAlternativeEE(param0, param1, param2, param3, param4, param5) {
  this.prev = param0;
  this.next = param1;
  this.psl = param2;
  this.hash = param3;
  this.key = param4;
  this.value = param5;
}
function _M0TPB5EntryGUssEbE(param0, param1, param2, param3, param4, param5) {
  this.prev = param0;
  this.next = param1;
  this.psl = param2;
  this.hash = param3;
  this.key = param4;
  this.value = param5;
}
function _M0TPB5EntryGsUsRP416AlexenderSokolov12moonmetamath3src4core8MMRepairEE(param0, param1, param2, param3, param4, param5) {
  this.prev = param0;
  this.next = param1;
  this.psl = param2;
  this.hash = param3;
  this.key = param4;
  this.value = param5;
}
function _M0TPB5EntryGsRP416AlexenderSokolov12moonmetamath3src4core8GoalRuleE(param0, param1, param2, param3, param4, param5) {
  this.prev = param0;
  this.next = param1;
  this.psl = param2;
  this.hash = param3;
  this.key = param4;
  this.value = param5;
}
function _M0TPB8MutLocalGORPB5EntryGsRPC14json4JsonEE(param0) {
  this.val = param0;
}
function _M0TPB12MutArrayViewGUiRP416AlexenderSokolov12moonmetamath3src4core12MMPairedPathEE(param0, param1, param2) {
  this.buf = param0;
  this.start = param1;
  this.end = param2;
}
function _M0TPB9ArrayViewGsE(param0, param1, param2) {
  this.buf = param0;
  this.start = param1;
  this.end = param2;
}
function _M0TPB9ArrayViewGRPB9ArrayViewGsEE(param0, param1, param2) {
  this.buf = param0;
  this.start = param1;
  this.end = param2;
}
function _M0DTPC16result6ResultGuRPB7FailureE3Err(param0) {
  this._0 = param0;
}
_M0DTPC16result6ResultGuRPB7FailureE3Err.prototype.$tag = 0;
function _M0DTPC16result6ResultGuRPB7FailureE2Ok(param0) {
  this._0 = param0;
}
_M0DTPC16result6ResultGuRPB7FailureE2Ok.prototype.$tag = 1;
function _M0DTPC15error5Error52moonbitlang_2fcore_2fjson_2eParseError_2eInvalidChar(param0, param1) {
  this._0 = param0;
  this._1 = param1;
}
_M0DTPC15error5Error52moonbitlang_2fcore_2fjson_2eParseError_2eInvalidChar.prototype.$tag = 6;
function _M0DTPC15error5Error51moonbitlang_2fcore_2fjson_2eParseError_2eInvalidEof() {}
_M0DTPC15error5Error51moonbitlang_2fcore_2fjson_2eParseError_2eInvalidEof.prototype.$tag = 5;
var _M0DTPC15error5Error51moonbitlang_2fcore_2fjson_2eParseError_2eInvalidEof__ = new _M0DTPC15error5Error51moonbitlang_2fcore_2fjson_2eParseError_2eInvalidEof();
function _M0DTPC15error5Error54moonbitlang_2fcore_2fjson_2eParseError_2eInvalidNumber(param0, param1) {
  this._0 = param0;
  this._1 = param1;
}
_M0DTPC15error5Error54moonbitlang_2fcore_2fjson_2eParseError_2eInvalidNumber.prototype.$tag = 4;
function _M0DTPC15error5Error59moonbitlang_2fcore_2fjson_2eParseError_2eInvalidIdentEscape(param0) {
  this._0 = param0;
}
_M0DTPC15error5Error59moonbitlang_2fcore_2fjson_2eParseError_2eInvalidIdentEscape.prototype.$tag = 3;
function _M0DTPC15error5Error53moonbitlang_2fcore_2fjson_2eParseError_2eDuplicateKey(param0, param1) {
  this._0 = param0;
  this._1 = param1;
}
_M0DTPC15error5Error53moonbitlang_2fcore_2fjson_2eParseError_2eDuplicateKey.prototype.$tag = 2;
function _M0DTPC15error5Error59moonbitlang_2fcore_2fjson_2eParseError_2eDepthLimitExceeded() {}
_M0DTPC15error5Error59moonbitlang_2fcore_2fjson_2eParseError_2eDepthLimitExceeded.prototype.$tag = 1;
function _M0DTPC15error5Error48moonbitlang_2fcore_2fbuiltin_2eFailure_2eFailure(param0) {
  this._0 = param0;
}
_M0DTPC15error5Error48moonbitlang_2fcore_2fbuiltin_2eFailure_2eFailure.prototype.$tag = 0;
function _M0DTPC16result6ResultGRPC16string10StringViewRPB7FailureE3Err(param0) {
  this._0 = param0;
}
_M0DTPC16result6ResultGRPC16string10StringViewRPB7FailureE3Err.prototype.$tag = 0;
function _M0DTPC16result6ResultGRPC16string10StringViewRPB7FailureE2Ok(param0) {
  this._0 = param0;
}
_M0DTPC16result6ResultGRPC16string10StringViewRPB7FailureE2Ok.prototype.$tag = 1;
function _M0DTPC16result6ResultGORPC28internal7strconv6NumberRPB7FailureE3Err(param0) {
  this._0 = param0;
}
_M0DTPC16result6ResultGORPC28internal7strconv6NumberRPB7FailureE3Err.prototype.$tag = 0;
function _M0DTPC16result6ResultGORPC28internal7strconv6NumberRPB7FailureE2Ok(param0) {
  this._0 = param0;
}
_M0DTPC16result6ResultGORPC28internal7strconv6NumberRPB7FailureE2Ok.prototype.$tag = 1;
function _M0DTPC16result6ResultGdRPB7FailureE3Err(param0) {
  this._0 = param0;
}
_M0DTPC16result6ResultGdRPB7FailureE3Err.prototype.$tag = 0;
function _M0DTPC16result6ResultGdRPB7FailureE2Ok(param0) {
  this._0 = param0;
}
_M0DTPC16result6ResultGdRPB7FailureE2Ok.prototype.$tag = 1;
function _M0DTPC16result6ResultGORPC28internal7strconv6NumberRPC15error5ErrorE3Err(param0) {
  this._0 = param0;
}
_M0DTPC16result6ResultGORPC28internal7strconv6NumberRPC15error5ErrorE3Err.prototype.$tag = 0;
function _M0DTPC16result6ResultGORPC28internal7strconv6NumberRPC15error5ErrorE2Ok(param0) {
  this._0 = param0;
}
_M0DTPC16result6ResultGORPC28internal7strconv6NumberRPC15error5ErrorE2Ok.prototype.$tag = 1;
function _M0TPC28internal7strconv6Number(param0, param1, param2, param3) {
  this.exponent = param0;
  this.mantissa = param1;
  this.negative = param2;
  this.many_digits = param3;
}
function _M0DTPC16result6ResultGdRPC15error5ErrorE3Err(param0) {
  this._0 = param0;
}
_M0DTPC16result6ResultGdRPC15error5ErrorE3Err.prototype.$tag = 0;
function _M0DTPC16result6ResultGdRPC15error5ErrorE2Ok(param0) {
  this._0 = param0;
}
_M0DTPC16result6ResultGdRPC15error5ErrorE2Ok.prototype.$tag = 1;
function $i64_clz(a) {
  a = BigInt.asUintN(64, a);
  if (a === 0n) return 64;
  const hi = Number(a >> 32n);
  if (hi !== 0) {
    return Math.clz32(hi);
  }
  return 32 + Math.clz32(Number(a & 0xffffffffn));
}
function _M0TPC28internal7strconv12EiselProduct(param0, param1) {
  this.lo = param0;
  this.hi = param1;
}
function _M0TPC28internal7strconv7Decimal(param0, param1, param2, param3, param4, param5) {
  this.digits = param0;
  this.digits_num = param1;
  this.decimal_point = param2;
  this.negative = param3;
  this.truncated = param4;
  this.overflowed = param5;
}
function _M0DTPC16result6ResultGRPC28internal7strconv7DecimalRPC15error5ErrorE3Err(param0) {
  this._0 = param0;
}
_M0DTPC16result6ResultGRPC28internal7strconv7DecimalRPC15error5ErrorE3Err.prototype.$tag = 0;
function _M0DTPC16result6ResultGRPC28internal7strconv7DecimalRPC15error5ErrorE2Ok(param0) {
  this._0 = param0;
}
_M0DTPC16result6ResultGRPC28internal7strconv7DecimalRPC15error5ErrorE2Ok.prototype.$tag = 1;
function $f64_convert_i64_u(a) {
  return Number(a);
}
function _M0DTPC16option6OptionGdE4None() {}
_M0DTPC16option6OptionGdE4None.prototype.$tag = 0;
var _M0DTPC16option6OptionGdE4None__ = new _M0DTPC16option6OptionGdE4None();
function _M0DTPC16option6OptionGdE4Some(param0) {
  this._0 = param0;
}
_M0DTPC16option6OptionGdE4Some.prototype.$tag = 1;
function _M0TPC14json8Position(param0, param1) {
  this.line = param0;
  this.column = param1;
}
function _M0DTPC16result6ResultGORPC14json4JsonRPC14json10ParseErrorE3Err(param0) {
  this._0 = param0;
}
_M0DTPC16result6ResultGORPC14json4JsonRPC14json10ParseErrorE3Err.prototype.$tag = 0;
function _M0DTPC16result6ResultGORPC14json4JsonRPC14json10ParseErrorE2Ok(param0) {
  this._0 = param0;
}
_M0DTPC16result6ResultGORPC14json4JsonRPC14json10ParseErrorE2Ok.prototype.$tag = 1;
function _M0DTPC16result6ResultGcRPC14json10ParseErrorE3Err(param0) {
  this._0 = param0;
}
_M0DTPC16result6ResultGcRPC14json10ParseErrorE3Err.prototype.$tag = 0;
function _M0DTPC16result6ResultGcRPC14json10ParseErrorE2Ok(param0) {
  this._0 = param0;
}
_M0DTPC16result6ResultGcRPC14json10ParseErrorE2Ok.prototype.$tag = 1;
function _M0DTPC16result6ResultGiRPC14json10ParseErrorE3Err(param0) {
  this._0 = param0;
}
_M0DTPC16result6ResultGiRPC14json10ParseErrorE3Err.prototype.$tag = 0;
function _M0DTPC16result6ResultGiRPC14json10ParseErrorE2Ok(param0) {
  this._0 = param0;
}
_M0DTPC16result6ResultGiRPC14json10ParseErrorE2Ok.prototype.$tag = 1;
function _M0DTPC16result6ResultGsRPC14json10ParseErrorE3Err(param0) {
  this._0 = param0;
}
_M0DTPC16result6ResultGsRPC14json10ParseErrorE3Err.prototype.$tag = 0;
function _M0DTPC16result6ResultGsRPC14json10ParseErrorE2Ok(param0) {
  this._0 = param0;
}
_M0DTPC16result6ResultGsRPC14json10ParseErrorE2Ok.prototype.$tag = 1;
function _M0DTPC16result6ResultGuRPC14json10ParseErrorE3Err(param0) {
  this._0 = param0;
}
_M0DTPC16result6ResultGuRPC14json10ParseErrorE3Err.prototype.$tag = 0;
function _M0DTPC16result6ResultGuRPC14json10ParseErrorE2Ok(param0) {
  this._0 = param0;
}
_M0DTPC16result6ResultGuRPC14json10ParseErrorE2Ok.prototype.$tag = 1;
function $f64_convert_i64(a) {
  return Number(BigInt.asIntN(64, a));
}
function _M0TPC14json11LexedNumber(param0, param1) {
  this.repr = param0;
  this.value = param1;
}
function _M0TPC14json14JsonNumberScan(param0, param1, param2, param3, param4) {
  this.negative = param0;
  this.is_integer = param1;
  this.mantissa = param2;
  this.exponent = param3;
  this.many_digits = param4;
}
function _M0TPC14json12ParseContext(param0, param1, param2, param3, param4) {
  this.offset = param0;
  this.input = param1;
  this.end_offset = param2;
  this.reject_duplicate_keys = param3;
  this.preserve_number_repr = param4;
}
function _M0DTPC16result6ResultGRPC14json4JsonRPC14json10ParseErrorE3Err(param0) {
  this._0 = param0;
}
_M0DTPC16result6ResultGRPC14json4JsonRPC14json10ParseErrorE3Err.prototype.$tag = 0;
function _M0DTPC16result6ResultGRPC14json4JsonRPC14json10ParseErrorE2Ok(param0) {
  this._0 = param0;
}
_M0DTPC16result6ResultGRPC14json4JsonRPC14json10ParseErrorE2Ok.prototype.$tag = 1;
function _M0TPB9ArrayViewGUsRPC14json4JsonEE(param0, param1, param2) {
  this.buf = param0;
  this.start = param1;
  this.end = param2;
}
function _M0TPB5ArrayGRPC14json4JsonE(param0, param1) {
  this.buf = param0;
  this.len = param1;
}
function _M0DTPC14json11ParserStack9Outermost() {}
_M0DTPC14json11ParserStack9Outermost.prototype.$tag = 0;
var _M0DTPC14json11ParserStack9Outermost__ = new _M0DTPC14json11ParserStack9Outermost();
function _M0DTPC14json11ParserStack11InsideArray(param0, param1) {
  this._0 = param0;
  this._1 = param1;
}
_M0DTPC14json11ParserStack11InsideArray.prototype.$tag = 1;
function _M0DTPC14json11ParserStack12InsideObject(param0, param1, param2) {
  this._0 = param0;
  this._1 = param1;
  this._2 = param2;
}
_M0DTPC14json11ParserStack12InsideObject.prototype.$tag = 2;
function _M0TPB5ArrayGRPC14json10WriteFrameE(param0, param1) {
  this.buf = param0;
  this.len = param1;
}
function _M0DTPC14json10WriteFrame5Array(param0, param1) {
  this._0 = param0;
  this._1 = param1;
}
_M0DTPC14json10WriteFrame5Array.prototype.$tag = 0;
function _M0DTPC14json10WriteFrame6Object(param0, param1) {
  this._0 = param0;
  this._1 = param1;
}
_M0DTPC14json10WriteFrame6Object.prototype.$tag = 1;
function _M0TP416AlexenderSokolov12moonmetamath3src4core7MMError(param0, param1, param2, param3, param4, param5, param6) {
  this.code = param0;
  this.message = param1;
  this.source = param2;
  this.start = param3;
  this.end = param4;
  this.line = param5;
  this.column = param6;
}
function _M0DTPB6ResultGRP416AlexenderSokolov12moonmetamath3src4core6MMDeclRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(param0) {
  this._0 = param0;
}
_M0DTPB6ResultGRP416AlexenderSokolov12moonmetamath3src4core6MMDeclRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err.prototype.$tag = 0;
function _M0DTPB6ResultGRP416AlexenderSokolov12moonmetamath3src4core6MMDeclRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE2Ok(param0) {
  this._0 = param0;
}
_M0DTPB6ResultGRP416AlexenderSokolov12moonmetamath3src4core6MMDeclRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE2Ok.prototype.$tag = 1;
function _M0DTPB6ResultGRPB5ArrayGsERP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(param0) {
  this._0 = param0;
}
_M0DTPB6ResultGRPB5ArrayGsERP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err.prototype.$tag = 0;
function _M0DTPB6ResultGRPB5ArrayGsERP416AlexenderSokolov12moonmetamath3src4core7MMErrorE2Ok(param0) {
  this._0 = param0;
}
_M0DTPB6ResultGRPB5ArrayGsERP416AlexenderSokolov12moonmetamath3src4core7MMErrorE2Ok.prototype.$tag = 1;
function _M0DTPB6ResultGiRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(param0) {
  this._0 = param0;
}
_M0DTPB6ResultGiRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err.prototype.$tag = 0;
function _M0DTPB6ResultGiRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE2Ok(param0) {
  this._0 = param0;
}
_M0DTPB6ResultGiRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE2Ok.prototype.$tag = 1;
function _M0TPB5ArrayGUsRPC14json4JsonEE(param0, param1) {
  this.buf = param0;
  this.len = param1;
}
function _M0DTPB6ResultGRP416AlexenderSokolov12moonmetamath3src4core11MMStepEventRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(param0) {
  this._0 = param0;
}
_M0DTPB6ResultGRP416AlexenderSokolov12moonmetamath3src4core11MMStepEventRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err.prototype.$tag = 0;
function _M0DTPB6ResultGRP416AlexenderSokolov12moonmetamath3src4core11MMStepEventRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE2Ok(param0) {
  this._0 = param0;
}
_M0DTPB6ResultGRP416AlexenderSokolov12moonmetamath3src4core11MMStepEventRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE2Ok.prototype.$tag = 1;
function _M0TPB5ArrayGUsRPB5ArrayGsEEE(param0, param1) {
  this.buf = param0;
  this.len = param1;
}
function _M0TP416AlexenderSokolov12moonmetamath3src4core11MMStepEvent(param0, param1, param2, param3, param4, param5) {
  this.label = param0;
  this.hypotheses = param1;
  this.substitutions = param2;
  this.popped = param3;
  this.pushed = param4;
  this.result = param5;
}
function _M0TPB9ArrayViewGUsRPB5ArrayGsEEE(param0, param1, param2) {
  this.buf = param0;
  this.start = param1;
  this.end = param2;
}
function _M0TP416AlexenderSokolov12moonmetamath3src4core7MMToken(param0, param1, param2, param3, param4, param5) {
  this.text = param0;
  this.source = param1;
  this.start = param2;
  this.end = param3;
  this.line = param4;
  this.column = param5;
}
function _M0DTPB6ResultGORP416AlexenderSokolov12moonmetamath3src4core7MMTokenRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(param0) {
  this._0 = param0;
}
_M0DTPB6ResultGORP416AlexenderSokolov12moonmetamath3src4core7MMTokenRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err.prototype.$tag = 0;
function _M0DTPB6ResultGORP416AlexenderSokolov12moonmetamath3src4core7MMTokenRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE2Ok(param0) {
  this._0 = param0;
}
_M0DTPB6ResultGORP416AlexenderSokolov12moonmetamath3src4core7MMTokenRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE2Ok.prototype.$tag = 1;
function _M0TP416AlexenderSokolov12moonmetamath3src4core9MMScanner(param0, param1, param2, param3, param4, param5, param6, param7, param8, param9) {
  this.source = param0;
  this.text = param1;
  this.limits = param2;
  this.end_offset = param3;
  this.offset = param4;
  this.line = param5;
  this.column = param6;
  this.previous_cr = param7;
  this.comment = param8;
  this.token_count = param9;
}
function _M0DTPB6ResultGuRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(param0) {
  this._0 = param0;
}
_M0DTPB6ResultGuRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err.prototype.$tag = 0;
function _M0DTPB6ResultGuRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE2Ok(param0) {
  this._0 = param0;
}
_M0DTPB6ResultGuRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE2Ok.prototype.$tag = 1;
function _M0DTP416AlexenderSokolov12moonmetamath3src4core7ProofOp10ApplyLabel(param0) {
  this._0 = param0;
}
_M0DTP416AlexenderSokolov12moonmetamath3src4core7ProofOp10ApplyLabel.prototype.$tag = 0;
function _M0DTP416AlexenderSokolov12moonmetamath3src4core7ProofOp7SaveTop() {}
_M0DTP416AlexenderSokolov12moonmetamath3src4core7ProofOp7SaveTop.prototype.$tag = 1;
var _M0DTP416AlexenderSokolov12moonmetamath3src4core7ProofOp7SaveTop__ = new _M0DTP416AlexenderSokolov12moonmetamath3src4core7ProofOp7SaveTop();
function _M0DTP416AlexenderSokolov12moonmetamath3src4core7ProofOp10ReuseSaved(param0) {
  this._0 = param0;
}
_M0DTP416AlexenderSokolov12moonmetamath3src4core7ProofOp10ReuseSaved.prototype.$tag = 2;
function _M0TP416AlexenderSokolov12moonmetamath3src4core13MMSessionView(param0, param1, param2, param3, param4, param5, param6) {
  this.target_label = param0;
  this.goal = param1;
  this.active_hypotheses = param2;
  this.state = param3;
  this.mode = param4;
  this.successful_step_count = param5;
  this.stack = param6;
}
function _M0DTPB6ResultGRP416AlexenderSokolov12moonmetamath3src4core13MMSessionViewRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(param0) {
  this._0 = param0;
}
_M0DTPB6ResultGRP416AlexenderSokolov12moonmetamath3src4core13MMSessionViewRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err.prototype.$tag = 0;
function _M0DTPB6ResultGRP416AlexenderSokolov12moonmetamath3src4core13MMSessionViewRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE2Ok(param0) {
  this._0 = param0;
}
_M0DTPB6ResultGRP416AlexenderSokolov12moonmetamath3src4core13MMSessionViewRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE2Ok.prototype.$tag = 1;
function _M0TP416AlexenderSokolov12moonmetamath3src4core9MMSession(param0, param1, param2, param3, param4, param5, param6, param7, param8, param9, param10) {
  this.db = param0;
  this.target_index = param1;
  this.limits = param2;
  this.mode = param3;
  this.state = param4;
  this.stack = param5;
  this.saved = param6;
  this.events = param7;
  this.labels = param8;
  this.operations = param9;
  this.retained_tokens = param10;
}
function _M0TPB5ArrayGRPB5ArrayGsEE(param0, param1) {
  this.buf = param0;
  this.len = param1;
}
function _M0TPB5ArrayGRP416AlexenderSokolov12moonmetamath3src4core6MMDeclE(param0, param1) {
  this.buf = param0;
  this.len = param1;
}
function _M0TP416AlexenderSokolov12moonmetamath3src4core8MMReport(param0, param1, param2, param3, param4, param5, param6, param7, param8) {
  this.outcome = param0;
  this.complete = param1;
  this.declaration_count = param2;
  this.proof_count = param3;
  this.verified_count = param4;
  this.invalid_count = param5;
  this.incomplete_count = param6;
  this.not_checked_count = param7;
  this.diagnostics = param8;
}
function _M0TPB5ArrayGRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE(param0, param1) {
  this.buf = param0;
  this.len = param1;
}
function _M0DTPB6ResultGRP416AlexenderSokolov12moonmetamath3src4core9MMSessionRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(param0) {
  this._0 = param0;
}
_M0DTPB6ResultGRP416AlexenderSokolov12moonmetamath3src4core9MMSessionRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err.prototype.$tag = 0;
function _M0DTPB6ResultGRP416AlexenderSokolov12moonmetamath3src4core9MMSessionRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE2Ok(param0) {
  this._0 = param0;
}
_M0DTPB6ResultGRP416AlexenderSokolov12moonmetamath3src4core9MMSessionRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE2Ok.prototype.$tag = 1;
function _M0DTPB6ResultGURP416AlexenderSokolov12moonmetamath3src4core11MMStepEventRP416AlexenderSokolov12moonmetamath3src4core13MMSessionViewERP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(param0) {
  this._0 = param0;
}
_M0DTPB6ResultGURP416AlexenderSokolov12moonmetamath3src4core11MMStepEventRP416AlexenderSokolov12moonmetamath3src4core13MMSessionViewERP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err.prototype.$tag = 0;
function _M0DTPB6ResultGURP416AlexenderSokolov12moonmetamath3src4core11MMStepEventRP416AlexenderSokolov12moonmetamath3src4core13MMSessionViewERP416AlexenderSokolov12moonmetamath3src4core7MMErrorE2Ok(param0) {
  this._0 = param0;
}
_M0DTPB6ResultGURP416AlexenderSokolov12moonmetamath3src4core11MMStepEventRP416AlexenderSokolov12moonmetamath3src4core13MMSessionViewERP416AlexenderSokolov12moonmetamath3src4core7MMErrorE2Ok.prototype.$tag = 1;
function _M0TPB5ArrayGRP416AlexenderSokolov12moonmetamath3src4core16MMRuleHypothesisE(param0, param1) {
  this.buf = param0;
  this.len = param1;
}
function _M0TP416AlexenderSokolov12moonmetamath3src4core16MMRuleHypothesis(param0, param1, param2) {
  this.label = param0;
  this.kind = param1;
  this.expression = param2;
}
function _M0TP416AlexenderSokolov12moonmetamath3src4core6MMRule(param0, param1, param2, param3, param4) {
  this.label = param0;
  this.kind = param1;
  this.conclusion = param2;
  this.mandatory_hypotheses = param3;
  this.disjoint = param4;
}
function _M0TPB5ArrayGUssEE(param0, param1) {
  this.buf = param0;
  this.len = param1;
}
function _M0DTPB6ResultGRP416AlexenderSokolov12moonmetamath3src4core10MMRulePageRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(param0) {
  this._0 = param0;
}
_M0DTPB6ResultGRP416AlexenderSokolov12moonmetamath3src4core10MMRulePageRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err.prototype.$tag = 0;
function _M0DTPB6ResultGRP416AlexenderSokolov12moonmetamath3src4core10MMRulePageRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE2Ok(param0) {
  this._0 = param0;
}
_M0DTPB6ResultGRP416AlexenderSokolov12moonmetamath3src4core10MMRulePageRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE2Ok.prototype.$tag = 1;
function _M0TPB5ArrayGRP416AlexenderSokolov12moonmetamath3src4core6MMRuleE(param0, param1) {
  this.buf = param0;
  this.len = param1;
}
function _M0TP416AlexenderSokolov12moonmetamath3src4core10MMRulePage(param0, param1, param2) {
  this.rules = param0;
  this.total = param1;
  this.offset = param2;
}
function _M0DTPB6ResultGsRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(param0) {
  this._0 = param0;
}
_M0DTPB6ResultGsRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err.prototype.$tag = 0;
function _M0DTPB6ResultGsRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE2Ok(param0) {
  this._0 = param0;
}
_M0DTPB6ResultGsRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE2Ok.prototype.$tag = 1;
function _M0DTPB6ResultGRPB5ArrayGRP416AlexenderSokolov12moonmetamath3src4core17MMRepairCandidateERP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(param0) {
  this._0 = param0;
}
_M0DTPB6ResultGRPB5ArrayGRP416AlexenderSokolov12moonmetamath3src4core17MMRepairCandidateERP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err.prototype.$tag = 0;
function _M0DTPB6ResultGRPB5ArrayGRP416AlexenderSokolov12moonmetamath3src4core17MMRepairCandidateERP416AlexenderSokolov12moonmetamath3src4core7MMErrorE2Ok(param0) {
  this._0 = param0;
}
_M0DTPB6ResultGRPB5ArrayGRP416AlexenderSokolov12moonmetamath3src4core17MMRepairCandidateERP416AlexenderSokolov12moonmetamath3src4core7MMErrorE2Ok.prototype.$tag = 1;
function _M0TPB5ArrayGRP416AlexenderSokolov12moonmetamath3src4core17MMRepairCandidateE(param0, param1) {
  this.buf = param0;
  this.len = param1;
}
function _M0TP416AlexenderSokolov12moonmetamath3src4core17MMRepairCandidate(param0, param1, param2) {
  this.base = param0;
  this.labels = param1;
  this.path_id = param2;
}
function _M0TPB5ArrayGRPB9ArrayViewGsEE(param0, param1) {
  this.buf = param0;
  this.len = param1;
}
function _M0TPB5ArrayGRP416AlexenderSokolov12moonmetamath3src4core16RepairStackEntryE(param0, param1) {
  this.buf = param0;
  this.len = param1;
}
function _M0TP416AlexenderSokolov12moonmetamath3src4core16RepairStackEntry(param0, param1, param2) {
  this.tokens = param0;
  this.token_count = param1;
  this.truncated = param2;
}
function _M0TP416AlexenderSokolov12moonmetamath3src4core18RepairStackSummary(param0, param1) {
  this.depth = param0;
  this.entries = param1;
}
function _M0DTPB6ResultGURPB5ArrayGsEiRPB5ArrayGsEERP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(param0) {
  this._0 = param0;
}
_M0DTPB6ResultGURPB5ArrayGsEiRPB5ArrayGsEERP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err.prototype.$tag = 0;
function _M0DTPB6ResultGURPB5ArrayGsEiRPB5ArrayGsEERP416AlexenderSokolov12moonmetamath3src4core7MMErrorE2Ok(param0) {
  this._0 = param0;
}
_M0DTPB6ResultGURPB5ArrayGsEiRPB5ArrayGsEERP416AlexenderSokolov12moonmetamath3src4core7MMErrorE2Ok.prototype.$tag = 1;
function _M0DTPB6ResultGRP416AlexenderSokolov12moonmetamath3src4core8MMExportRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(param0) {
  this._0 = param0;
}
_M0DTPB6ResultGRP416AlexenderSokolov12moonmetamath3src4core8MMExportRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err.prototype.$tag = 0;
function _M0DTPB6ResultGRP416AlexenderSokolov12moonmetamath3src4core8MMExportRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE2Ok(param0) {
  this._0 = param0;
}
_M0DTPB6ResultGRP416AlexenderSokolov12moonmetamath3src4core8MMExportRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE2Ok.prototype.$tag = 1;
function _M0TP416AlexenderSokolov12moonmetamath3src4core8MMExport(param0, param1, param2) {
  this.text = param0;
  this.new_label = param1;
  this.source_ids = param2;
}
function _M0TPB5ArrayGRP416AlexenderSokolov12moonmetamath3src4core8GoalRuleE(param0, param1) {
  this.buf = param0;
  this.len = param1;
}
function _M0TPB5ArrayGRPB5ArrayGUsRPB5ArrayGsEEEE(param0, param1) {
  this.buf = param0;
  this.len = param1;
}
function _M0TPB5ArrayGRP416AlexenderSokolov12moonmetamath3src4core15GoalAlternativeE(param0, param1) {
  this.buf = param0;
  this.len = param1;
}
function _M0TP416AlexenderSokolov12moonmetamath3src4core15GoalAlternative(param0, param1, param2, param3) {
  this.label = param0;
  this.premises = param1;
  this.cost = param2;
  this.order = param3;
}
function _M0TPB9ArrayViewGUsiEE(param0, param1, param2) {
  this.buf = param0;
  this.start = param1;
  this.end = param2;
}
function _M0TPB9ArrayViewGRP416AlexenderSokolov12moonmetamath3src4core15GoalAlternativeE(param0, param1, param2) {
  this.buf = param0;
  this.start = param1;
  this.end = param2;
}
function _M0TPB9ArrayViewGRPB5ArrayGsEE(param0, param1, param2) {
  this.buf = param0;
  this.start = param1;
  this.end = param2;
}
function _M0TP416AlexenderSokolov12moonmetamath3src4core8GoalRule(param0, param1, param2, param3, param4) {
  this.decl = param0;
  this.premises = param1;
  this.variables = param2;
  this.anchors = param3;
  this.syntax = param4;
}
function _M0TPB9ArrayViewGRP416AlexenderSokolov12moonmetamath3src4core8GoalRuleE(param0, param1, param2) {
  this.buf = param0;
  this.start = param1;
  this.end = param2;
}
function _M0TPB9ArrayViewGUsRPB5ArrayGRP416AlexenderSokolov12moonmetamath3src4core8GoalRuleEEE(param0, param1, param2) {
  this.buf = param0;
  this.start = param1;
  this.end = param2;
}
function _M0TP416AlexenderSokolov12moonmetamath3src4core10GoalSearch(param0, param1, param2, param3, param4, param5, param6, param7, param8, param9, param10, param11, param12, param13, param14, param15, param16, param17, param18) {
  this.rules = param0;
  this.active = param1;
  this.target = param2;
  this.visiting = param3;
  this.solved = param4;
  this.alternatives = param5;
  this.syntax_failed = param6;
  this.failed = param7;
  this.grammars = param8;
  this.formula_grammar = param9;
  this.closed = param10;
  this.expanded_states = param11;
  this.inspected = param12;
  this.rule_checks = param13;
  this.expanded = param14;
  this.expansion_limit = param15;
  this.matches = param16;
  this.root_alternatives = param17;
  this.definitions = param18;
}
function _M0TPB9ArrayViewGUsbEE(param0, param1, param2) {
  this.buf = param0;
  this.start = param1;
  this.end = param2;
}
function _M0TPB9ArrayViewGUsRPB5ArrayGRP416AlexenderSokolov12moonmetamath3src4core15GoalAlternativeEEE(param0, param1, param2) {
  this.buf = param0;
  this.start = param1;
  this.end = param2;
}
function _M0TPB9ArrayViewGUsRP416AlexenderSokolov12moonmetamath3src4core8GoalRuleEE(param0, param1, param2) {
  this.buf = param0;
  this.start = param1;
  this.end = param2;
}
function _M0TPB9ArrayViewGUsRPB5ArrayGRPB5ArrayGsEEEE(param0, param1, param2) {
  this.buf = param0;
  this.start = param1;
  this.end = param2;
}
function _M0TPB5ArrayGUOssRPB5ArrayGRPB5ArrayGsEEEE(param0, param1) {
  this.buf = param0;
  this.len = param1;
}
function _M0TP416AlexenderSokolov12moonmetamath3src4core14MMPairedRepair(param0, param1, param2, param3, param4) {
  this.selection = param0;
  this.path_limit = param1;
  this.paths = param2;
  this.attempts = param3;
  this.selected_candidate = param4;
}
function _M0TPB5ArrayGRP416AlexenderSokolov12moonmetamath3src4core12MMPairedPathE(param0, param1) {
  this.buf = param0;
  this.len = param1;
}
function _M0TP416AlexenderSokolov12moonmetamath3src4core12MMPairedPath(param0, param1, param2, param3, param4, param5, param6, param7) {
  this.id = param0;
  this.retained_from_path_id = param1;
  this.session = param2;
  this.checkpoint = param3;
  this.checkpoint_stack = param4;
  this.failure = param5;
  this.failure_base = param6;
  this.obligation = param7;
}
function _M0TPB5ArrayGRP416AlexenderSokolov12moonmetamath3src4core15MMPairedAttemptE(param0, param1) {
  this.buf = param0;
  this.len = param1;
}
function _M0DTPB6ResultGRP416AlexenderSokolov12moonmetamath3src4core8MMRepairRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(param0) {
  this._0 = param0;
}
_M0DTPB6ResultGRP416AlexenderSokolov12moonmetamath3src4core8MMRepairRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err.prototype.$tag = 0;
function _M0DTPB6ResultGRP416AlexenderSokolov12moonmetamath3src4core8MMRepairRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE2Ok(param0) {
  this._0 = param0;
}
_M0DTPB6ResultGRP416AlexenderSokolov12moonmetamath3src4core8MMRepairRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE2Ok.prototype.$tag = 1;
function _M0TP416AlexenderSokolov12moonmetamath3src4core8MMRepair(param0, param1, param2, param3, param4, param5, param6, param7) {
  this.session = param0;
  this.search = param1;
  this.paired = param2;
  this.rounds = param3;
  this.work = param4;
  this.checkpoint = param5;
  this.failure = param6;
  this.stop_reason = param7;
}
function _M0TPB8MutLocalGRPC14json4JsonE(param0) {
  this.val = param0;
}
function _M0DTPB6ResultGRP416AlexenderSokolov12moonmetamath3src4core11MMStepEventURP416AlexenderSokolov12moonmetamath3src4core7MMErrorRPC14json4JsonEE3Err(param0) {
  this._0 = param0;
}
_M0DTPB6ResultGRP416AlexenderSokolov12moonmetamath3src4core11MMStepEventURP416AlexenderSokolov12moonmetamath3src4core7MMErrorRPC14json4JsonEE3Err.prototype.$tag = 0;
function _M0DTPB6ResultGRP416AlexenderSokolov12moonmetamath3src4core11MMStepEventURP416AlexenderSokolov12moonmetamath3src4core7MMErrorRPC14json4JsonEE2Ok(param0) {
  this._0 = param0;
}
_M0DTPB6ResultGRP416AlexenderSokolov12moonmetamath3src4core11MMStepEventURP416AlexenderSokolov12moonmetamath3src4core7MMErrorRPC14json4JsonEE2Ok.prototype.$tag = 1;
function _M0TP416AlexenderSokolov12moonmetamath3src4core15MMRepairAttempt(param0, param1, param2, param3, param4, param5, param6, param7) {
  this.base = param0;
  this.status = param1;
  this.attempted = param2;
  this.applied = param3;
  this.replay_calls = param4;
  this.failure = param5;
  this.finish_reason = param6;
  this.skip_reason = param7;
}
function _M0DTP416AlexenderSokolov12moonmetamath3src4core15RepairCondition10StackDepth(param0) {
  this._0 = param0;
}
_M0DTP416AlexenderSokolov12moonmetamath3src4core15RepairCondition10StackDepth.prototype.$tag = 0;
function _M0DTP416AlexenderSokolov12moonmetamath3src4core15RepairCondition12FloatingType(param0, param1) {
  this._0 = param0;
  this._1 = param1;
}
_M0DTP416AlexenderSokolov12moonmetamath3src4core15RepairCondition12FloatingType.prototype.$tag = 1;
function _M0DTP416AlexenderSokolov12moonmetamath3src4core15RepairCondition19EssentialExpression(param0, param1) {
  this._0 = param0;
  this._1 = param1;
}
_M0DTP416AlexenderSokolov12moonmetamath3src4core15RepairCondition19EssentialExpression.prototype.$tag = 2;
function _M0DTP416AlexenderSokolov12moonmetamath3src4core15RepairCondition12DisjointPair(param0, param1, param2, param3) {
  this._0 = param0;
  this._1 = param1;
  this._2 = param2;
  this._3 = param3;
}
_M0DTP416AlexenderSokolov12moonmetamath3src4core15RepairCondition12DisjointPair.prototype.$tag = 3;
function _M0TP416AlexenderSokolov12moonmetamath3src4core16RepairObligation(param0, param1) {
  this.rule = param0;
  this.condition = param1;
}
function _M0DTPB6ResultGRPB5ArrayGRP416AlexenderSokolov12moonmetamath3src4core12MMPairedPathERP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(param0) {
  this._0 = param0;
}
_M0DTPB6ResultGRPB5ArrayGRP416AlexenderSokolov12moonmetamath3src4core12MMPairedPathERP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err.prototype.$tag = 0;
function _M0DTPB6ResultGRPB5ArrayGRP416AlexenderSokolov12moonmetamath3src4core12MMPairedPathERP416AlexenderSokolov12moonmetamath3src4core7MMErrorE2Ok(param0) {
  this._0 = param0;
}
_M0DTPB6ResultGRPB5ArrayGRP416AlexenderSokolov12moonmetamath3src4core12MMPairedPathERP416AlexenderSokolov12moonmetamath3src4core7MMErrorE2Ok.prototype.$tag = 1;
function _M0TP416AlexenderSokolov12moonmetamath3src4core12RepairChoice(param0, param1, param2, param3) {
  this.session = param0;
  this.checkpoint = param1;
  this.checkpoint_stack = param2;
  this.rank = param3;
}
function _M0TPB5ArrayGUiRP416AlexenderSokolov12moonmetamath3src4core12MMPairedPathEE(param0, param1) {
  this.buf = param0;
  this.len = param1;
}
function _M0TP416AlexenderSokolov12moonmetamath3src4core15MMPairedAttempt(param0, param1, param2, param3, param4, param5, param6) {
  this.parent_id = param0;
  this.base_id = param1;
  this.attempt = param2;
  this.evidence_rule = param3;
  this.result_path_id = param4;
  this.evidence = param5;
  this.rank = param6;
}
function _M0TP416AlexenderSokolov12moonmetamath3src4core14MMRepairSearch(param0, param1, param2) {
  this.checkpoint_stack = param0;
  this.attempts = param1;
  this.selected_candidate = param2;
}
function _M0TPB5ArrayGRP416AlexenderSokolov12moonmetamath3src4core15MMRepairAttemptE(param0, param1) {
  this.buf = param0;
  this.len = param1;
}
function _M0DTPB6ResultGRPB5ArrayGRP416AlexenderSokolov12moonmetamath3src4core7MMTokenERP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(param0) {
  this._0 = param0;
}
_M0DTPB6ResultGRPB5ArrayGRP416AlexenderSokolov12moonmetamath3src4core7MMTokenERP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err.prototype.$tag = 0;
function _M0DTPB6ResultGRPB5ArrayGRP416AlexenderSokolov12moonmetamath3src4core7MMTokenERP416AlexenderSokolov12moonmetamath3src4core7MMErrorE2Ok(param0) {
  this._0 = param0;
}
_M0DTPB6ResultGRPB5ArrayGRP416AlexenderSokolov12moonmetamath3src4core7MMTokenERP416AlexenderSokolov12moonmetamath3src4core7MMErrorE2Ok.prototype.$tag = 1;
function _M0TPB5ArrayGRP416AlexenderSokolov12moonmetamath3src4core7MMTokenE(param0, param1) {
  this.buf = param0;
  this.len = param1;
}
function _M0TP416AlexenderSokolov12moonmetamath3src4core6MMDecl(param0, param1, param2, param3, param4, param5, param6, param7, param8, param9, param10, param11, param12, param13, param14, param15) {
  this.label = param0;
  this.kind = param1;
  this.expression = param2;
  this.proof = param3;
  this.order = param4;
  this.hypotheses = param5;
  this.disjoint = param6;
  this.active_disjoint = param7;
  this.active_variables = param8;
  this.active_hypotheses = param9;
  this.status = param10;
  this.source = param11;
  this.start = param12;
  this.end = param13;
  this.line = param14;
  this.column = param15;
}
function _M0DTPB6ResultGRP416AlexenderSokolov12moonmetamath3src4core9MMScannerRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(param0) {
  this._0 = param0;
}
_M0DTPB6ResultGRP416AlexenderSokolov12moonmetamath3src4core9MMScannerRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err.prototype.$tag = 0;
function _M0DTPB6ResultGRP416AlexenderSokolov12moonmetamath3src4core9MMScannerRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE2Ok(param0) {
  this._0 = param0;
}
_M0DTPB6ResultGRP416AlexenderSokolov12moonmetamath3src4core9MMScannerRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE2Ok.prototype.$tag = 1;
function _M0DTPB6ResultGURP416AlexenderSokolov12moonmetamath3src4core9MMScanneriERP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(param0) {
  this._0 = param0;
}
_M0DTPB6ResultGURP416AlexenderSokolov12moonmetamath3src4core9MMScanneriERP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err.prototype.$tag = 0;
function _M0DTPB6ResultGURP416AlexenderSokolov12moonmetamath3src4core9MMScanneriERP416AlexenderSokolov12moonmetamath3src4core7MMErrorE2Ok(param0) {
  this._0 = param0;
}
_M0DTPB6ResultGURP416AlexenderSokolov12moonmetamath3src4core9MMScanneriERP416AlexenderSokolov12moonmetamath3src4core7MMErrorE2Ok.prototype.$tag = 1;
function _M0TPB5ArrayGUiiiRP416AlexenderSokolov12moonmetamath3src4core7MMTokenEE(param0, param1) {
  this.buf = param0;
  this.len = param1;
}
function _M0TP416AlexenderSokolov12moonmetamath3src4core5MMEnv(param0, param1, param2, param3, param4, param5, param6, param7, param8, param9, param10, param11) {
  this.constants = param0;
  this.ever_variables = param1;
  this.variable_types = param2;
  this.variables = param3;
  this.hypotheses = param4;
  this.disjoint = param5;
  this.disjoint_set = param6;
  this.variables_snapshot = param7;
  this.hypotheses_snapshot = param8;
  this.disjoint_snapshot = param9;
  this.statements = param10;
  this.labels = param11;
}
function _M0TPB9ArrayViewGUssEE(param0, param1, param2) {
  this.buf = param0;
  this.start = param1;
  this.end = param2;
}
function _M0TPB9ArrayViewGUUssEbEE(param0, param1, param2) {
  this.buf = param0;
  this.start = param1;
  this.end = param2;
}
function _M0DTPB6ResultGRP416AlexenderSokolov12moonmetamath3src4core10MMDatabaseRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(param0) {
  this._0 = param0;
}
_M0DTPB6ResultGRP416AlexenderSokolov12moonmetamath3src4core10MMDatabaseRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err.prototype.$tag = 0;
function _M0DTPB6ResultGRP416AlexenderSokolov12moonmetamath3src4core10MMDatabaseRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE2Ok(param0) {
  this._0 = param0;
}
_M0DTPB6ResultGRP416AlexenderSokolov12moonmetamath3src4core10MMDatabaseRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE2Ok.prototype.$tag = 1;
function _M0TP416AlexenderSokolov12moonmetamath3src4core12MMParseState(param0, param1, param2, param3, param4, param5) {
  this.env = param0;
  this.sources = param1;
  this.visited = param2;
  this.limits = param3;
  this.token_count = param4;
  this.disjoint_operations = param5;
}
function _M0TP416AlexenderSokolov12moonmetamath3src4core10MMDatabase(param0, param1, param2, param3, param4) {
  this.statements = param0;
  this.theorem_indices = param1;
  this.labels = param2;
  this.entry = param3;
  this.sources = param4;
}
function _M0DTPB6ResultGURP416AlexenderSokolov12moonmetamath3src4core13MMCreatedGoalRP416AlexenderSokolov12moonmetamath3src4core8MMReportERP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(param0) {
  this._0 = param0;
}
_M0DTPB6ResultGURP416AlexenderSokolov12moonmetamath3src4core13MMCreatedGoalRP416AlexenderSokolov12moonmetamath3src4core8MMReportERP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err.prototype.$tag = 0;
function _M0DTPB6ResultGURP416AlexenderSokolov12moonmetamath3src4core13MMCreatedGoalRP416AlexenderSokolov12moonmetamath3src4core8MMReportERP416AlexenderSokolov12moonmetamath3src4core7MMErrorE2Ok(param0) {
  this._0 = param0;
}
_M0DTPB6ResultGURP416AlexenderSokolov12moonmetamath3src4core13MMCreatedGoalRP416AlexenderSokolov12moonmetamath3src4core8MMReportERP416AlexenderSokolov12moonmetamath3src4core7MMErrorE2Ok.prototype.$tag = 1;
function _M0TP416AlexenderSokolov12moonmetamath3src4core13MMCreatedGoal(param0, param1, param2, param3, param4, param5, param6) {
  this.database = param0;
  this.target_label = param1;
  this.entry = param2;
  this.sources = param3;
  this.goal = param4;
  this.active_hypotheses = param5;
  this.disjoint = param6;
}
function _M0TP416AlexenderSokolov12moonmetamath3src4core6Engine(param0, param1, param2) {
  this.databases = param0;
  this.sessions = param1;
  this.repairs = param2;
}
function _M0TPB9ArrayViewGUsRP416AlexenderSokolov12moonmetamath3src4core10MMDatabaseEE(param0, param1, param2) {
  this.buf = param0;
  this.start = param1;
  this.end = param2;
}
function _M0TPB9ArrayViewGUsUsRP416AlexenderSokolov12moonmetamath3src4core9MMSessionEEE(param0, param1, param2) {
  this.buf = param0;
  this.start = param1;
  this.end = param2;
}
function _M0TPB9ArrayViewGUsUsRP416AlexenderSokolov12moonmetamath3src4core8MMRepairEEE(param0, param1, param2) {
  this.buf = param0;
  this.start = param1;
  this.end = param2;
}
function _M0DTPB6ResultGRP416AlexenderSokolov12moonmetamath3src4core6LimitsRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(param0) {
  this._0 = param0;
}
_M0DTPB6ResultGRP416AlexenderSokolov12moonmetamath3src4core6LimitsRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err.prototype.$tag = 0;
function _M0DTPB6ResultGRP416AlexenderSokolov12moonmetamath3src4core6LimitsRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE2Ok(param0) {
  this._0 = param0;
}
_M0DTPB6ResultGRP416AlexenderSokolov12moonmetamath3src4core6LimitsRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE2Ok.prototype.$tag = 1;
function _M0DTPB6ResultGRPC14json4JsonRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(param0) {
  this._0 = param0;
}
_M0DTPB6ResultGRPC14json4JsonRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err.prototype.$tag = 0;
function _M0DTPB6ResultGRPC14json4JsonRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE2Ok(param0) {
  this._0 = param0;
}
_M0DTPB6ResultGRPC14json4JsonRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE2Ok.prototype.$tag = 1;
function _M0TP216AlexenderSokolov12moonmetamath6Engine(param0) {
  this.core = param0;
}
var _M0FP092moonbitlang_2fcore_2fbuiltin_2fStringBuilder_24as_24_40moonbitlang_2fcore_2fbuiltin_2eLogger = { method_0: _M0IPB13StringBuilderPB6Logger13write__string, method_1: _M0IP016_24default__implPB6Logger16write__substringGRPB13StringBuilderE, method_2: _M0IPB13StringBuilderPB6Logger11write__view, method_3: _M0IPB13StringBuilderPB6Logger11write__char, method_4: _M0IP016_24default__implPB6Logger28write__string__interpolationGRPB13StringBuilderE, method_5: _M0IP016_24default__implPB6Logger5writeGRPB13StringBuilderE };
var _M0FPB18double__max__value = $i64_reinterpret_f64(9218868437227405311n);
var _M0FPB18double__min__value = $i64_reinterpret_f64(18442240474082181119n);
var _M0MPB4Iter4nextN6constrS830GUsRPC14json4JsonEE = 0;
var _M0MPB4Iter4nextN6constrS831GUsRPC14json4JsonEE = 0;
var _M0MPB4Iter4nextN6constrS846GcE = 0;
var _M0MPB4Iter4nextN6constrS847GcE = 0;
var _M0MPB4Iter4IterN6constrS880GUsRPC14json4JsonEE = 0;
var _M0MPB4Iter4IterN6constrS892GcE = 0;
var _M0FPC16double14not__a__number = $i64_reinterpret_f64(9221120237041090561n);
var _M0FPC16double8infinity = $i64_reinterpret_f64(9218868437227405312n);
var _M0FPC16double13neg__infinity = $i64_reinterpret_f64(18442240474082181120n);
var _M0FPC28internal7strconv15range__err__str = "value out of range";
var _M0FPC28internal7strconv16syntax__err__str = "invalid syntax";
var _M0FPC28internal7strconv17min__19digit__int = 1000000000000000000n;
var _M0FPC28internal7strconv27eisel__lemire__pow10__table = [18054884314459144840n, 1671618768450675795n, 11284302696536965525n, 1044761730281672372n, 14105378370671206906n, 5917638181279478369n, 17631722963339008632n, 16620419763454123769n, 11019826852086880395n, 10387762352158827356n, 13774783565108600494n, 8373016921771146291n, 17218479456385750618n, 1242899115359157055n, 10761549660241094136n, 5388497965526861063n, 13451937075301367670n, 6735622456908576329n, 16814921344126709587n, 17642900107990496220n, 10509325840079193492n, 8720969558280366185n, 13136657300098991865n, 10901211947850457732n, 16420821625123739831n, 18238200953240460069n, 10263013515702337394n, 18316404623416369399n, 12828766894627921743n, 13672133742415685941n, 16035958618284902179n, 12478481159592219522n, 10022474136428063862n, 5493207715531443249n, 12528092670535079827n, 16089881681269079869n, 15660115838168849784n, 15500666083158961933n, 9787572398855531115n, 9687916301974351208n, 12234465498569413894n, 7498209359040551106n, 15293081873211767368n, 149389661945913074n, 9558176170757354605n, 93368538716195671n, 11947720213446693256n, 4728396691822632493n, 14934650266808366570n, 5910495864778290617n, 9334156416755229106n, 8305745933913819539n, 11667695520944036383n, 1158810380537498616n, 14584619401180045478n, 15283571030954036982n, 18230774251475056848n, 9881091751837770420n, 11394233907171910530n, 6175682344898606512n, 14242792383964888162n, 16942974967978033949n, 17803490479956110203n, 11955346673117766628n, 11127181549972568877n, 5166248661484910190n, 13908976937465711096n, 11069496845283525642n, 17386221171832138870n, 13836871056604407053n, 10866388232395086794n, 4036358391950366504n, 13582985290493858492n, 14268820026792733938n, 16978731613117323115n, 17836025033490917422n, 10611707258198326947n, 8841672636718129437n, 13264634072747908684n, 6440404777470273892n, 16580792590934885855n, 8050505971837842365n, 10362995369334303659n, 11949095260039733334n, 12953744211667879574n, 10324683056622278764n, 16192180264584849468n, 3682481783923072647n, 10120112665365530917n, 11524923151806696212n, 12650140831706913647n, 571095884476206553n, 15812676039633642058n, 14548927910877421904n, 9882922524771026286n, 13704765962725776594n, 12353653155963782858n, 7907585416552444934n, 15442066444954728573n, 661109733835780360n, 9651291528096705358n, 2719036592861056677n, 12064114410120881697n, 12622167777931096654n, 15080143012651102122n, 1942651667131707105n, 9425089382906938826n, 5825843310384704845n, 11781361728633673532n, 16505676174835656864n, 14726702160792091916n, 2185351144835019464n, 18408377700990114895n, 2731688931043774330n, 11505236063118821809n, 8624834609543440812n, 14381545078898527261n, 15392729280356688919n, 17976931348623159077n, 5405853545163697437n, 11235582092889474423n, 5684501474941004850n, 14044477616111843029n, 2493940825248868159n, 17555597020139803786n, 7729112049988473103n, 10972248137587377366n, 9442381049670183593n, 13715310171984221708n, 2579604275232953683n, 17144137714980277135n, 3224505344041192104n, 10715086071862673209n, 8932844867666826921n, 13393857589828341511n, 15777742103010921555n, 16742321987285426889n, 15110491610336264040n, 10463951242053391806n, 2526528228819083169n, 13079939052566739757n, 12381532322878629770n, 16349923815708424697n, 1641857348316123500n, 10218702384817765435n, 12555375888766046947n, 12773377981022206794n, 11082533842530170780n, 15966722476277758493n, 4629795266307937667n, 9979201547673599058n, 5199465050656154994n, 12474001934591998822n, 15722703350174969551n, 15592502418239998528n, 10430007150863936130n, 9745314011399999080n, 6518754469289960081n, 12181642514249998850n, 8148443086612450102n, 15227053142812498563n, 962181821410786819n, 9516908214257811601n, 16742264702877599426n, 11896135267822264502n, 7092772823314835570n, 14870169084777830627n, 18089338065998320271n, 9293855677986144142n, 8999993282035256217n, 11617319597482680178n, 2026619565689294464n, 14521649496853350222n, 11756646493966393888n, 18152061871066687778n, 5472436080603216552n, 11345038669416679861n, 8031958568804398249n, 14181298336770849826n, 14651634229432885715n, 17726622920963562283n, 9091170749936331336n, 11079139325602226427n, 3376138709496513133n, 13848924157002783033n, 18055231442152805128n, 17311155196253478792n, 8733981247408842698n, 10819471997658424245n, 5458738279630526686n, 13524339997073030306n, 11435108867965546262n, 16905424996341287883n, 5070514048102157020n, 10565890622713304927n, 863228270850154185n, 13207363278391631158n, 14914093393844856443n, 16509204097989538948n, 9419244705451294746n, 10318252561243461842n, 15110399977761835024n, 12897815701554327303n, 9664627935347517973n, 16122269626942909129n, 7469098900757009562n, 10076418516839318205n, 16197401859041600736n, 12595523146049147757n, 6411694268519837208n, 15744403932561434696n, 12626303854077184414n, 9840252457850896685n, 7891439908798240259n, 12300315572313620856n, 14475985904425188227n, 15375394465392026070n, 18094982380531485284n, 9609621540870016294n, 6697677969404790399n, 12012026926087520367n, 17595469498610763806n, 15015033657609400459n, 17382650854836066854n, 9384396036005875287n, 8558313775058847832n, 11730495045007344109n, 6086206200396171886n, 14663118806259180136n, 12219443768922602761n, 18328898507823975170n, 15274304711153253452n, 11455561567389984481n, 14158126462898171311n, 14319451959237480602n, 3862600023340550427n, 17899314949046850752n, 14051622066030463842n, 11187071843154281720n, 8782263791269039901n, 13983839803942852150n, 10977829739086299876n, 17479799754928565188n, 4498915137003099037n, 10924874846830353242n, 12035193997481712706n, 13656093558537941553n, 5820620459997365075n, 17070116948172426941n, 11887461593424094248n, 10668823092607766838n, 9735506505103752857n, 13336028865759708548n, 2946011094524915263n, 16670036082199635685n, 3682513868156144079n, 10418772551374772303n, 4607414176811284001n, 13023465689218465379n, 1147581702586717097n, 16279332111523081723n, 15269535183515560084n, 10174582569701926077n, 7237616480483531100n, 12718228212127407596n, 13658706619031801779n, 15897785265159259495n, 17073383273789752224n, 9936115790724537184n, 17588393573759676996n, 12420144738405671481n, 3538747893490044629n, 15525180923007089351n, 9035120885289943691n, 9703238076879430844n, 12564479580947296663n, 12129047596099288555n, 15705599476184120828n, 15161309495124110694n, 15020313326802763131n, 9475818434452569184n, 4776009810824339053n, 11844773043065711480n, 5970012263530423816n, 14805966303832139350n, 7462515329413029771n, 9253728939895087094n, 52386062455755702n, 11567161174868858867n, 9288854614924470436n, 14458951468586073584n, 6999382250228200141n, 18073689335732591980n, 8749227812785250177n, 11296055834832869987n, 14691639419845557168n, 14120069793541087484n, 13752863256379558556n, 17650087241926359355n, 17191079070474448196n, 11031304526203974597n, 8438581409832836170n, 13789130657754968246n, 15159912780718433117n, 17236413322193710308n, 9726518939043265588n, 10772758326371068942n, 15302446373756816800n, 13465947907963836178n, 9904685930341245193n, 16832434884954795223n, 3157485376071780683n, 10520271803096747014n, 8890957387685944783n, 13150339753870933768n, 1890324697752655170n, 16437924692338667210n, 2362905872190818963n, 10273702932711667006n, 6088502188546649756n, 12842128665889583757n, 16833999772538088003n, 16052660832361979697n, 7207441660390446292n, 10032913020226237310n, 16033866083812498692n, 12541141275282796638n, 10818960567910847557n, 15676426594103495798n, 4300328673033783639n, 9797766621314684873n, 16522763475928278486n, 12247208276643356092n, 6818396289628184396n, 15309010345804195115n, 8522995362035230495n, 9568131466127621947n, 3021029092058325107n, 11960164332659527433n, 17611344420355070096n, 14950205415824409292n, 8179122470161673908n, 9343878384890255807n, 14335323580705822000n, 11679847981112819759n, 13307468457454889596n, 14599809976391024699n, 12022649553391224092n, 18249762470488780874n, 10416625923311642211n, 11406101544055488046n, 11122077220497164286n, 14257626930069360058n, 4679224488766679549n, 17822033662586700072n, 15072402647813125244n, 11138771039116687545n, 9420251654883203278n, 13923463798895859431n, 16387000587031392001n, 17404329748619824289n, 15872064715361852097n, 10877706092887390181n, 3002511419460075705n, 13597132616109237726n, 8364825292752482535n, 16996415770136547158n, 1232659579085827361n, 10622759856335341973n, 14605470292210805812n, 13278449820419177467n, 4421779809981343554n, 16598062275523971834n, 915538744049291538n, 10373788922202482396n, 5183897733458195115n, 12967236152753102995n, 6479872166822743894n, 16209045190941378744n, 3488154190101041964n, 10130653244338361715n, 2180096368813151227n, 12663316555422952143n, 16560178516298602746n, 15829145694278690179n, 16088537126945865529n, 9893216058924181362n, 7749492695127472003n, 12366520073655226703n, 463493832054564196n, 15458150092069033378n, 14414425345350368957n, 9661343807543145861n, 13620701859271368502n, 12076679759428932327n, 3190819268807046916n, 15095849699286165408n, 17823582141290972357n, 9434906062053853380n, 11139738838306857723n, 11793632577567316725n, 13924673547883572154n, 14742040721959145907n, 3570783879572301480n, 18427550902448932383n, 18298537904747540562n, 11517219314030582739n, 18354115218108294707n, 14396524142538228424n, 18330958004207980480n, 17995655178172785531n, 4466953431550423984n, 11247284486357990957n, 486002885505321038n, 14059105607947488696n, 5219189625309039202n, 17573882009934360870n, 6523987031636299002n, 10983676256208975543n, 17912549950054850588n, 13729595320261219429n, 17779001419141175331n, 17161994150326524287n, 8388693718644305452n, 10726246343954077679n, 12160462601793772764n, 13407807929942597099n, 10588892233814828051n, 16759759912428246374n, 8624429273841147159n, 10474849945267653984n, 778582277723329070n, 13093562431584567480n, 973227847154161338n, 16366953039480709350n, 1216534808942701673n, 10229345649675443343n, 14595392310871352257n, 12786682062094304179n, 13632554370161802418n, 15983352577617880224n, 12429006944274865118n, 9989595361011175140n, 7768129340171790699n, 12486994201263968925n, 9710161675214738374n, 15608742751579961156n, 16749388112445810871n, 9755464219737475723n, 1244995533423855986n, 12194330274671844653n, 15391302472061983695n, 15242912843339805817n, 5404070034795315907n, 9526820527087378635n, 14906758817815542202n, 11908525658859223294n, 14021762503842039848n, 14885657073574029118n, 8303831092947774002n, 9303535670983768199n, 578208414664970847n, 11629419588729710248n, 14557818573613377271n, 14536774485912137810n, 18197273217016721589n, 18170968107390172263n, 13523219484416126178n, 11356855067118857664n, 15369541205401160717n, 14196068833898572081n, 765182433041899281n, 17745086042373215101n, 5568164059729762005n, 11090678776483259438n, 5785945546544795205n, 13863348470604074297n, 16455803970035769814n, 17329185588255092872n, 6734696907262548556n, 10830740992659433045n, 4209185567039092847n, 13538426240824291306n, 9873167977226253963n, 16923032801030364133n, 3118087934678041646n, 10576895500643977583n, 4254647968387469981n, 13221119375804971979n, 706623942056949572n, 16526399219756214973n, 14718337982853350677n, 10328999512347634358n, 11504804248497038125n, 12911249390434542948n, 5157633273766521849n, 16139061738043178685n, 6447041592208152311n, 10086913586276986678n, 6335244004343789146n, 12608641982846233347n, 17142427042284512241n, 15760802478557791684n, 16816347784428252397n, 9850501549098619803n, 1286845328412881940n, 12313126936373274753n, 15443614715798266137n, 15391408670466593442n, 5469460339465668959n, 9619630419041620901n, 8030098730593431003n, 12024538023802026126n, 14649309431669176658n, 15030672529752532658n, 9088264752731695015n, 9394170331095332911n, 10291851488884697288n, 11742712913869166139n, 8253128342678483706n, 14678391142336457674n, 5704724409920716729n, 18347988927920572092n, 16354277549255671720n, 11467493079950357558n, 998051431430019017n, 14334366349937946947n, 10470936326142299579n, 17917957937422433684n, 8476984389250486570n, 11198723710889021052n, 14521487280136329914n, 13998404638611276315n, 18151859100170412392n, 17498005798264095394n, 18078137856785627587n, 10936253623915059621n, 15910522178918405146n, 13670317029893824527n, 6053094668365842720n, 17087896287367280659n, 2954682317029915496n, 10679935179604550411n, 17987577512639554849n, 13349918974505688014n, 17872785872372055657n, 16687398718132110018n, 13117610303610293764n, 10429624198832568761n, 12810192458183821506n, 13037030248540710952n, 2177682517447613171n, 16296287810675888690n, 2722103146809516464n, 10185179881672430431n, 6313000485183335694n, 12731474852090538039n, 3279564588051781713n, 15914343565113172548n, 17934513790346890853n, 9946464728195732843n, 1985699082112030975n, 12433080910244666053n, 16317181907922202431n, 15541351137805832567n, 6561419329620589327n, 9713344461128645354n, 11018416108653950185n, 12141680576410806693n, 4549648098962661924n, 15177100720513508366n, 10298746142130715309n, 9485687950320942729n, 1825030320404309164n, 11857109937901178411n, 6892973918932774359n, 14821387422376473014n, 4004531380238580045n, 9263367138985295633n, 16337890167931276240n, 11579208923731619542n, 6587304654631931588n, 14474011154664524427n, 17457502855144690293n, 18092513943330655534n, 17210192550503474962n, 11307821214581659709n, 6144684325637283947n, 14134776518227074636n, 12292541425473992838n, 17668470647783843295n, 15365676781842491048n, 11042794154864902059n, 16521077016292638761n, 13803492693581127574n, 16039660251938410547n, 17254365866976409468n, 10826203278068237376n, 10783978666860255917n, 15989749085647424168n, 13479973333575319897n, 6152128301777116498n, 16849966666969149871n, 12301846395648783526n, 10531229166855718669n, 14606183024921571560n, 13164036458569648337n, 4422670725869800738n, 16455045573212060421n, 10140024425764638826n, 10284403483257537763n, 8643358275316593218n, 12855504354071922204n, 6192511825718353619n, 16069380442589902755n, 7740639782147942024n, 10043362776618689222n, 2532056854628769813n, 12554203470773361527n, 12388443105140738074n, 15692754338466701909n, 10873867862998534689n, 9807971461541688693n, 9102010423587778132n, 12259964326927110866n, 15989199047912110569n, 15324955408658888583n, 10763126773035362404n, 9578097130411805364n, 13644483260788183358n, 11972621413014756705n, 17055604075985229198n, 14965776766268445882n, 7484447039699372786n, 9353610478917778676n, 9289465418239495895n, 11692013098647223345n, 11611831772799369869n, 14615016373309029182n, 679731660717048624n, 18268770466636286477n, 10073036612751086588n, 11417981541647679048n, 8601490892183123069n, 14272476927059598810n, 10751863615228903837n, 17840596158824498513n, 4216457482181353988n, 11150372599265311570n, 14164500972431816002n, 13937965749081639463n, 8482254178684994195n, 17422457186352049329n, 5991131704928854840n, 10889035741470030830n, 15273672361649004035n, 13611294676837538538n, 9868718415206479236n, 17014118346046923173n, 3112525982153323237n, 10633823966279326983n, 4251171748059520975n, 13292279957849158729n, 702278666647013314n, 16615349947311448411n, 5489534351736154547n, 10384593717069655257n, 1125115960621402640n, 12980742146337069071n, 6018080969204141204n, 16225927682921336339n, 2910915193077788601n, 10141204801825835211n, 17960223060169475539n, 12676506002282294014n, 17838592806784456520n, 15845632502852867518n, 13074868971625794843n, 9903520314283042199n, 3560107088838733872n, 12379400392853802748n, 18285191916330581053n, 15474250491067253436n, 4409745821703674700n, 9671406556917033397n, 11979463175419572495n, 12089258196146291747n, 1139270913992301907n, 15111572745182864683n, 15259146697772541096n, 9444732965739290427n, 7231123676894144233n, 11805916207174113034n, 4427218577690292387n, 14757395258967641292n, 14757395258967641292n, 9223372036854775808n, 0n, 11529215046068469760n, 0n, 14411518807585587200n, 0n, 18014398509481984000n, 0n, 11258999068426240000n, 0n, 14073748835532800000n, 0n, 17592186044416000000n, 0n, 10995116277760000000n, 0n, 13743895347200000000n, 0n, 17179869184000000000n, 0n, 10737418240000000000n, 0n, 13421772800000000000n, 0n, 16777216000000000000n, 0n, 10485760000000000000n, 0n, 13107200000000000000n, 0n, 16384000000000000000n, 0n, 10240000000000000000n, 0n, 12800000000000000000n, 0n, 16000000000000000000n, 0n, 10000000000000000000n, 0n, 12500000000000000000n, 0n, 15625000000000000000n, 0n, 9765625000000000000n, 0n, 12207031250000000000n, 0n, 15258789062500000000n, 0n, 9536743164062500000n, 0n, 11920928955078125000n, 0n, 14901161193847656250n, 0n, 9313225746154785156n, 4611686018427387904n, 11641532182693481445n, 5764607523034234880n, 14551915228366851806n, 11817445422220181504n, 18189894035458564758n, 5548434740920451072n, 11368683772161602973n, 17302829768357445632n, 14210854715202003717n, 7793479155164643328n, 17763568394002504646n, 14353534962383192064n, 11102230246251565404n, 4359273333062107136n, 13877787807814456755n, 5449091666327633920n, 17347234759768070944n, 2199678564482154496n, 10842021724855044340n, 1374799102801346560n, 13552527156068805425n, 1718498878501683200n, 16940658945086006781n, 6759809616554491904n, 10587911840678754238n, 6530724019560251392n, 13234889800848442797n, 17386777061305090048n, 16543612251060553497n, 7898413271349198848n, 10339757656912845935n, 16465723340661719040n, 12924697071141057419n, 15970468157399760896n, 16155871338926321774n, 15351399178322313216n, 10097419586828951109n, 4982938468024057856n, 12621774483536188886n, 10840359103457460224n, 15777218104420236108n, 4327076842467049472n, 9860761315262647567n, 11927795063396681728n, 12325951644078309459n, 10298057810818464256n, 15407439555097886824n, 8260886245095692416n, 9629649721936179265n, 5163053903184807760n, 12037062152420224081n, 11065503397408397604n, 15046327690525280101n, 18443565265187884909n, 9403954806578300063n, 13833071299956122020n, 11754943508222875079n, 12679653106517764621n, 14693679385278593849n, 11237880364719817872n, 18367099231598242312n, 212292400617608628n, 11479437019748901445n, 132682750386005392n, 14349296274686126806n, 4777539456409894645n, 17936620343357658507n, 15195296357367144114n, 11210387714598536567n, 7191217214140771119n, 14012984643248170709n, 4377335499248575995n, 17516230804060213386n, 10083355392488107898n, 10947644252537633366n, 10913783138732455340n, 13684555315672041708n, 4418856886560793367n, 17105694144590052135n, 5523571108200991709n, 10691058840368782584n, 10369760970266701674n, 13363823550460978230n, 12962201212833377092n, 16704779438076222788n, 6979379479186945558n, 10440487148797639242n, 13585484211346616781n, 13050608935997049053n, 7758483227328495169n, 16313261169996311316n, 14309790052588006865n, 10195788231247694572n, 18166990819722280098n, 12744735289059618216n, 4261994450943298507n, 15930919111324522770n, 5327493063679123134n, 9956824444577826731n, 7941369183226839863n, 12446030555722283414n, 5315025460606161924n, 15557538194652854267n, 15867153862612478214n, 9723461371658033917n, 7611128154919104931n, 12154326714572542396n, 14125596212076269068n, 15192908393215677995n, 17656995265095336336n, 9495567745759798747n, 8729779031470891258n, 11869459682199748434n, 6300537770911226168n, 14836824602749685542n, 17099044250493808518n, 9273015376718553464n, 6075216638131242420n, 11591269220898191830n, 7594020797664053025n, 14489086526122739788n, 269153960225290473n, 18111358157653424735n, 336442450281613091n, 11319598848533390459n, 7127805559067090038n, 14149498560666738074n, 4298070930406474644n, 17686873200833422592n, 14595960699862869113n, 11054295750520889120n, 9122475437414293195n, 13817869688151111400n, 11403094296767866494n, 17272337110188889250n, 14253867870959833118n, 10795210693868055781n, 13520353437777283602n, 13494013367335069727n, 3065383741939440791n, 16867516709168837158n, 17666787732706464701n, 10542197943230523224n, 6430056314514152534n, 13177747429038154030n, 8037570393142690668n, 16472184286297692538n, 823590954573587527n, 10295115178936057836n, 5126430365035880108n, 12868893973670072295n, 6408037956294850135n, 16086117467087590369n, 3398361426941174765n, 10053823416929743980n, 13653190937906703988n, 12567279271162179975n, 17066488672383379985n, 15709099088952724969n, 16721424822051837077n, 9818186930595453106n, 3533361486141316317n, 12272733663244316382n, 13640073894531421205n, 15340917079055395478n, 7826720331309500698n, 9588073174409622174n, 280014188641050032n, 11985091468012027717n, 9573389772656088348n, 14981364335015034646n, 16578423234247498339n, 9363352709384396654n, 5749828502977298558n, 11704190886730495817n, 16410657665576399005n, 14630238608413119772n, 6678264026688335045n, 18287798260516399715n, 8347830033360418806n, 11429873912822749822n, 2911550761636567802n, 14287342391028437277n, 12862810488900485560n, 17859177988785546597n, 2243455055843443238n, 11161986242990966623n, 3708002419115845976n, 13952482803738708279n, 23317005467419566n, 17440603504673385348n, 13864204312116438170n, 10900377190420865842n, 17888499731927549664n, 13625471488026082303n, 13137252628054661272n, 17031839360032602879n, 11809879766640938686n, 10644899600020376799n, 14298703881791668535n, 13306124500025470999n, 13261693833812197764n, 16632655625031838749n, 11965431273837859301n, 10395409765644899218n, 9784237555362356015n, 12994262207056124023n, 3006924907348169211n, 16242827758820155028n, 17593714189467375226n, 10151767349262596893n, 1772699331562333708n, 12689709186578246116n, 6827560182880305039n, 15862136483222807645n, 8534450228600381299n, 9913835302014254778n, 7639874402088932264n, 12392294127517818473n, 326470965756389522n, 15490367659397273091n, 5019774725622874806n, 9681479787123295682n, 831516194300602802n, 12101849733904119602n, 10262767279730529310n, 15127312167380149503n, 3605087062808385830n, 9454570104612593439n, 9170708441896323000n, 11818212630765741799n, 6851699533943015846n, 14772765788457177249n, 3952938399001381903n, 9232978617785735780n, 13999801545444333449n, 11541223272232169725n, 17499751931805416812n, 14426529090290212157n, 8039631859474607303n, 18033161362862765196n, 14661225842770647033n, 11270725851789228247n, 18386638188586430203n, 14088407314736535309n, 18371611717305649850n, 17610509143420669137n, 9129456591349898601n, 11006568214637918210n, 17235125415662156385n, 13758210268297397763n, 12320534732722919674n, 17197762835371747204n, 10788982397476261688n, 10748601772107342002n, 15966486035277439363n, 13435752215134177503n, 10734735507242023396n, 16794690268917721879n, 8806733365625141341n, 10496681418073576174n, 12421737381156795194n, 13120851772591970218n, 6303799689591218185n, 16401064715739962772n, 17103121648843798539n, 10250665447337476733n, 1466078993672598279n, 12813331809171845916n, 6444284760518135752n, 16016664761464807395n, 8055355950647669691n, 10010415475915504622n, 2728754459941099604n, 12513019344894380777n, 12634315111781150314n, 15641274181117975972n, 1957835834444274180n, 9775796363198734982n, 10447019433382447170n, 12219745453998418728n, 3835402254873283155n, 15274681817498023410n, 4794252818591603944n, 9546676135936264631n, 7608094030047140369n, 11933345169920330789n, 4898431519131537557n, 14916681462400413486n, 10734725417341809851n, 9322925914000258429n, 2097517367411243253n, 11653657392500323036n, 7233582727691441970n, 14567071740625403795n, 9041978409614302462n, 18208839675781754744n, 6690786993590490174n, 11380524797363596715n, 4181741870994056359n, 14225655996704495894n, 615491320315182544n, 17782069995880619867n, 9992736187248753989n, 11113793747425387417n, 3939617107816777291n, 13892242184281734271n, 9536207403198359517n, 17365302730352167839n, 7308573235570561493n, 10853314206470104899n, 11485387299872682789n, 13566642758087631124n, 9745048106413465582n, 16958303447609538905n, 12181310133016831978n, 10598939654755961816n, 695789805494438130n, 13248674568444952270n, 869737256868047663n, 16560843210556190337n, 10310543607939835386n, 10350527006597618960n, 17973304801030866876n, 12938158758247023701n, 4019886927579031980n, 16172698447808779626n, 9636544677901177879n, 10107936529880487266n, 10634526442115624078n, 12634920662350609083n, 4069786015789754290n, 15793650827938261354n, 475546501309804958n, 9871031767461413346n, 4908902581746016003n, 12338789709326766682n, 15359500264037295811n, 15423487136658458353n, 9976003293191843956n, 9639679460411536470n, 17764217104313372233n, 12049599325514420588n, 12981899343536939483n, 15061999156893025735n, 16227374179421174354n, 9413749473058141084n, 17059637889779315827n, 11767186841322676356n, 2877803288514593168n, 14708983551653345445n, 3597254110643241460n, 18386229439566681806n, 9108253656731439729n, 11491393399729176129n, 1080972517029761926n, 14364241749661470161n, 5962901664714590312n, 17955302187076837701n, 12065313099320625794n, 11222063866923023563n, 9846663696289085073n, 14027579833653779454n, 7696643601933968437n, 17534474792067224318n, 397432465562684739n, 10959046745042015198n, 14083453346258841674n, 13698808431302518998n, 8380944645968776284n, 17123510539128148748n, 1252808770606194547n, 10702194086955092967n, 10006377518483647400n, 13377742608693866209n, 7896285879677171346n, 16722178260867332761n, 14482043368023852087n, 10451361413042082976n, 2133748077373825698n, 13064201766302603720n, 2667185096717282123n, 16330252207878254650n, 3333981370896602653n, 10206407629923909156n, 6695424375237764562n, 12758009537404886445n, 8369280469047205703n, 15947511921756108056n, 15073286604736395033n, 9967194951097567535n, 9420804127960246895n, 12458993688871959419n, 7164319141522920715n, 15573742111089949274n, 4343712908476262990n, 9733588819431218296n, 7326506586225052273n, 12166986024289022870n, 9158133232781315341n, 15208732530361278588n, 2224294504121868368n, 9505457831475799117n, 10613556101930943538n, 11881822289344748896n, 17878631145841067327n, 14852277861680936121n, 3901544858591782542n, 9282673663550585075n, 13967680582688333849n, 11603342079438231344n, 12847914709933029407n, 14504177599297789180n, 16059893387416286759n, 18130221999122236476n, 1628122660560806833n, 11331388749451397797n, 10240948699705280078n, 14164235936814247246n, 17412871893058988002n, 17705294921017809058n, 12542717829468959195n, 11065809325636130661n, 12450884661845487401n, 13832261657045163327n, 1728547772024695539n, 17290327071306454158n, 15995742770313033136n, 10806454419566533849n, 5385653213018257806n, 13508068024458167311n, 11343752534700210161n, 16885085030572709139n, 9568004649947874797n, 10553178144107943212n, 3674159897003727796n, 13191472680134929015n, 4592699871254659745n, 16489340850168661269n, 1129188820640936778n, 10305838031355413293n, 3011586022114279438n, 12882297539194266616n, 8376168546070237202n, 16102871923992833270n, 10470210682587796502n, 10064294952495520794n, 1932195658189984910n, 12580368690619400992n, 11638616609592256945n, 15725460863274251240n, 14548270761990321182n, 9828413039546407025n, 9092669226243950738n, 12285516299433008781n, 15977522551232326327n, 15356895374291260977n, 6136845133758244197n, 9598059608932038110n, 15364743254667372383n, 11997574511165047638n, 9982557031479439671n, 14996968138956309548n, 3254824252494523781n, 9373105086847693467n, 11257637194663853171n, 11716381358559616834n, 9460360474902428559n, 14645476698199521043n, 2602078556773259891n, 18306845872749401303n, 17087656251248738576n, 11441778670468375814n, 17597314184671543466n, 14302223338085469768n, 12773270693984653525n, 17877779172606837210n, 15966588367480816906n, 11173611982879273256n, 14590803748102898470n, 13967014978599091570n, 18238504685128623088n, 17458768723248864463n, 13574758819556003052n, 10911730452030540289n, 15401753289863583763n, 13639663065038175362n, 5417133557047315992n, 17049578831297719202n, 15994788983163920798n, 10655986769561074501n, 14608429132904838403n, 13319983461951343127n, 4425478360848884291n, 16649979327439178909n, 920161932633717460n, 10406237079649486818n, 2880944217109767365n, 13007796349561858522n, 12824552308241985014n, 16259745436952323153n, 6807318348447705459n, 10162340898095201970n, 15783789013848285672n, 12702926122619002463n, 10506364230455581282n, 15878657653273753079n, 8521269269642088699n, 9924161033296095674n, 12243322321167387293n, 12405201291620119593n, 6080780864604458308n, 15506501614525149491n, 12212662099182960789n, 9691563509078218432n, 5327070802775656541n, 12114454386347773040n, 6658838503469570676n, 15143067982934716300n, 8323548129336963345n, 9464417489334197687n, 14425589617690377899n, 11830521861667747109n, 13420301003685584469n, 14788152327084683887n, 2940318199324816875n, 9242595204427927429n, 8755227902219092403n, 11553244005534909286n, 15555720896201253407n, 14441555006918636608n, 10221279083396790951n, 18051943758648295760n, 12776598854245988689n, 11282464849155184850n, 7985374283903742931n, 14103081061443981063n, 758345818024902856n, 17628851326804976328n, 14782990327813292282n, 11018032079253110205n, 9239368954883307676n, 13772540099066387756n, 16160897212031522499n, 17215675123832984696n, 1754377441329851508n, 10759796952395615435n, 1096485900831157192n, 13449746190494519293n, 15205665431321110202n, 16812182738118149117n, 5172023733869224041n, 10507614211323843198n, 5538357842881958977n, 13134517764154803997n, 16146319340457224530n, 16418147205193504997n, 6347841120289366950n, 10261342003245940623n, 6273243709394548296n, 12826677504057425779n, 3229868618315797466n, 16033346880071782223n, 17872393828176910545n, 10020841800044863889n, 18087775170251650946n, 12526052250056079862n, 8774660907532399971n, 15657565312570099828n, 1744954097560724156n, 9785978320356312392n, 10313968347830228405n, 12232472900445390490n, 12892460434787785506n, 15290591125556738113n, 6892203506629956075n, 9556619453472961320n, 15836842237712192307n, 11945774316841201651n, 1349308723430688768n, 14932217896051502063n, 15521693959570524672n, 9332636185032188789n, 16618587752372659776n, 11665795231290235987n, 6938176635183661008n, 14582244039112794984n, 4061034775552188356n, 18227805048890993730n, 5076293469440235445n, 11392378155556871081n, 7784369436827535057n, 14240472694446088851n, 14342147814461806725n, 17800590868057611064n, 13315998749649870503n, 11125369292536006915n, 8322499218531169064n, 13906711615670008644n, 5791438004736573426n, 17383389519587510805n, 7239297505920716783n, 10864618449742194253n, 6830403950414141941n, 13580773062177742816n, 13149690956445065330n, 16975966327722178520n, 16437113695556331663n, 10609978954826361575n, 10273196059722707289n, 13262473693532951969n, 8229809056225996208n, 16578092116916189961n, 14898947338709883164n, 10361307573072618726n, 2394313059052595121n, 12951634466340773407n, 12216263360670519709n, 16189543082925966759n, 10658643182410761733n, 10118464426828729224n, 13579181016647807939n, 12648080533535911530n, 16973976270809759924n, 15810100666919889413n, 11994098301657424097n, 9881312916824930883n, 9802154447749584012n, 12351641146031163604n, 7641007041259592112n, 15439551432538954505n, 9551258801574490140n, 9649719645336846565n, 17498751797052526097n, 12062149556671058207n, 8038381691033493909n, 15077686945838822759n, 5436291095364479483n];
var _M0FPC28internal7strconv12double__info = new _M0TPC28internal7strconv9FloatInfo(52, 11, -1023);
var _M0FPC28internal7strconv25min__exponent__fast__path = 18446744073709551594n;
var _M0FPC28internal7strconv25max__exponent__fast__path = 22n;
var _M0FPC28internal7strconv36max__exponent__disguised__fast__path = 37n;
var _M0FPC28internal7strconv25max__mantissa__fast__path = 9007199254740992n;
var _M0FPC28internal7strconv6powtab = [1, 3, 6, 9, 13, 16, 19, 23, 26, 29, 33, 36, 39, 43, 46, 49, 53, 56, 59];
var _M0FPC28internal7strconv19left__shift__cheatsN5tupleS3836 = { _0: 0, _1: "" };
var _M0FPC28internal7strconv19left__shift__cheatsN5tupleS3837 = { _0: 1, _1: "5" };
var _M0FPC28internal7strconv19left__shift__cheatsN5tupleS3838 = { _0: 1, _1: "25" };
var _M0FPC28internal7strconv19left__shift__cheatsN5tupleS3839 = { _0: 1, _1: "125" };
var _M0FPC28internal7strconv19left__shift__cheatsN5tupleS3840 = { _0: 2, _1: "625" };
var _M0FPC28internal7strconv19left__shift__cheatsN5tupleS3841 = { _0: 2, _1: "3125" };
var _M0FPC28internal7strconv19left__shift__cheatsN5tupleS3842 = { _0: 2, _1: "15625" };
var _M0FPC28internal7strconv19left__shift__cheatsN5tupleS3843 = { _0: 3, _1: "78125" };
var _M0FPC28internal7strconv19left__shift__cheatsN5tupleS3844 = { _0: 3, _1: "390625" };
var _M0FPC28internal7strconv19left__shift__cheatsN5tupleS3845 = { _0: 3, _1: "1953125" };
var _M0FPC28internal7strconv19left__shift__cheatsN5tupleS3846 = { _0: 4, _1: "9765625" };
var _M0FPC28internal7strconv19left__shift__cheatsN5tupleS3847 = { _0: 4, _1: "48828125" };
var _M0FPC28internal7strconv19left__shift__cheatsN5tupleS3848 = { _0: 4, _1: "244140625" };
var _M0FPC28internal7strconv19left__shift__cheatsN5tupleS3849 = { _0: 4, _1: "1220703125" };
var _M0FPC28internal7strconv19left__shift__cheatsN5tupleS3850 = { _0: 5, _1: "6103515625" };
var _M0FPC28internal7strconv19left__shift__cheatsN5tupleS3851 = { _0: 5, _1: "30517578125" };
var _M0FPC28internal7strconv19left__shift__cheatsN5tupleS3852 = { _0: 5, _1: "152587890625" };
var _M0FPC28internal7strconv19left__shift__cheatsN5tupleS3853 = { _0: 6, _1: "762939453125" };
var _M0FPC28internal7strconv19left__shift__cheatsN5tupleS3854 = { _0: 6, _1: "3814697265625" };
var _M0FPC28internal7strconv19left__shift__cheatsN5tupleS3855 = { _0: 6, _1: "19073486328125" };
var _M0FPC28internal7strconv19left__shift__cheatsN5tupleS3856 = { _0: 7, _1: "95367431640625" };
var _M0FPC28internal7strconv19left__shift__cheatsN5tupleS3857 = { _0: 7, _1: "476837158203125" };
var _M0FPC28internal7strconv19left__shift__cheatsN5tupleS3858 = { _0: 7, _1: "2384185791015625" };
var _M0FPC28internal7strconv19left__shift__cheatsN5tupleS3859 = { _0: 7, _1: "11920928955078125" };
var _M0FPC28internal7strconv19left__shift__cheatsN5tupleS3860 = { _0: 8, _1: "59604644775390625" };
var _M0FPC28internal7strconv19left__shift__cheatsN5tupleS3861 = { _0: 8, _1: "298023223876953125" };
var _M0FPC28internal7strconv19left__shift__cheatsN5tupleS3862 = { _0: 8, _1: "1490116119384765625" };
var _M0FPC28internal7strconv19left__shift__cheatsN5tupleS3863 = { _0: 9, _1: "7450580596923828125" };
var _M0FPC28internal7strconv19left__shift__cheatsN5tupleS3864 = { _0: 9, _1: "37252902984619140625" };
var _M0FPC28internal7strconv19left__shift__cheatsN5tupleS3865 = { _0: 9, _1: "186264514923095703125" };
var _M0FPC28internal7strconv19left__shift__cheatsN5tupleS3866 = { _0: 10, _1: "931322574615478515625" };
var _M0FPC28internal7strconv19left__shift__cheatsN5tupleS3867 = { _0: 10, _1: "4656612873077392578125" };
var _M0FPC28internal7strconv19left__shift__cheatsN5tupleS3868 = { _0: 10, _1: "23283064365386962890625" };
var _M0FPC28internal7strconv19left__shift__cheatsN5tupleS3869 = { _0: 10, _1: "116415321826934814453125" };
var _M0FPC28internal7strconv19left__shift__cheatsN5tupleS3870 = { _0: 11, _1: "582076609134674072265625" };
var _M0FPC28internal7strconv19left__shift__cheatsN5tupleS3871 = { _0: 11, _1: "2910383045673370361328125" };
var _M0FPC28internal7strconv19left__shift__cheatsN5tupleS3872 = { _0: 11, _1: "14551915228366851806640625" };
var _M0FPC28internal7strconv19left__shift__cheatsN5tupleS3873 = { _0: 12, _1: "72759576141834259033203125" };
var _M0FPC28internal7strconv19left__shift__cheatsN5tupleS3874 = { _0: 12, _1: "363797880709171295166015625" };
var _M0FPC28internal7strconv19left__shift__cheatsN5tupleS3875 = { _0: 12, _1: "1818989403545856475830078125" };
var _M0FPC28internal7strconv19left__shift__cheatsN5tupleS3876 = { _0: 13, _1: "9094947017729282379150390625" };
var _M0FPC28internal7strconv19left__shift__cheatsN5tupleS3877 = { _0: 13, _1: "45474735088646411895751953125" };
var _M0FPC28internal7strconv19left__shift__cheatsN5tupleS3878 = { _0: 13, _1: "227373675443232059478759765625" };
var _M0FPC28internal7strconv19left__shift__cheatsN5tupleS3879 = { _0: 13, _1: "1136868377216160297393798828125" };
var _M0FPC28internal7strconv19left__shift__cheatsN5tupleS3880 = { _0: 14, _1: "5684341886080801486968994140625" };
var _M0FPC28internal7strconv19left__shift__cheatsN5tupleS3881 = { _0: 14, _1: "28421709430404007434844970703125" };
var _M0FPC28internal7strconv19left__shift__cheatsN5tupleS3882 = { _0: 14, _1: "142108547152020037174224853515625" };
var _M0FPC28internal7strconv19left__shift__cheatsN5tupleS3883 = { _0: 15, _1: "710542735760100185871124267578125" };
var _M0FPC28internal7strconv19left__shift__cheatsN5tupleS3884 = { _0: 15, _1: "3552713678800500929355621337890625" };
var _M0FPC28internal7strconv19left__shift__cheatsN5tupleS3885 = { _0: 15, _1: "17763568394002504646778106689453125" };
var _M0FPC28internal7strconv19left__shift__cheatsN5tupleS3886 = { _0: 16, _1: "88817841970012523233890533447265625" };
var _M0FPC28internal7strconv19left__shift__cheatsN5tupleS3887 = { _0: 16, _1: "444089209850062616169452667236328125" };
var _M0FPC28internal7strconv19left__shift__cheatsN5tupleS3888 = { _0: 16, _1: "2220446049250313080847263336181640625" };
var _M0FPC28internal7strconv19left__shift__cheatsN5tupleS3889 = { _0: 16, _1: "11102230246251565404236316680908203125" };
var _M0FPC28internal7strconv19left__shift__cheatsN5tupleS3890 = { _0: 17, _1: "55511151231257827021181583404541015625" };
var _M0FPC28internal7strconv19left__shift__cheatsN5tupleS3891 = { _0: 17, _1: "277555756156289135105907917022705078125" };
var _M0FPC28internal7strconv19left__shift__cheatsN5tupleS3892 = { _0: 17, _1: "1387778780781445675529539585113525390625" };
var _M0FPC28internal7strconv19left__shift__cheatsN5tupleS3893 = { _0: 18, _1: "6938893903907228377647697925567626953125" };
var _M0FPC28internal7strconv19left__shift__cheatsN5tupleS3894 = { _0: 18, _1: "34694469519536141888238489627838134765625" };
var _M0FPC28internal7strconv19left__shift__cheatsN5tupleS3895 = { _0: 18, _1: "173472347597680709441192448139190673828125" };
var _M0FPC28internal7strconv19left__shift__cheatsN5tupleS3896 = { _0: 19, _1: "867361737988403547205962240695953369140625" };
var _M0FPC28internal7strconv19left__shift__cheats = [_M0FPC28internal7strconv19left__shift__cheatsN5tupleS3836, _M0FPC28internal7strconv19left__shift__cheatsN5tupleS3837, _M0FPC28internal7strconv19left__shift__cheatsN5tupleS3838, _M0FPC28internal7strconv19left__shift__cheatsN5tupleS3839, _M0FPC28internal7strconv19left__shift__cheatsN5tupleS3840, _M0FPC28internal7strconv19left__shift__cheatsN5tupleS3841, _M0FPC28internal7strconv19left__shift__cheatsN5tupleS3842, _M0FPC28internal7strconv19left__shift__cheatsN5tupleS3843, _M0FPC28internal7strconv19left__shift__cheatsN5tupleS3844, _M0FPC28internal7strconv19left__shift__cheatsN5tupleS3845, _M0FPC28internal7strconv19left__shift__cheatsN5tupleS3846, _M0FPC28internal7strconv19left__shift__cheatsN5tupleS3847, _M0FPC28internal7strconv19left__shift__cheatsN5tupleS3848, _M0FPC28internal7strconv19left__shift__cheatsN5tupleS3849, _M0FPC28internal7strconv19left__shift__cheatsN5tupleS3850, _M0FPC28internal7strconv19left__shift__cheatsN5tupleS3851, _M0FPC28internal7strconv19left__shift__cheatsN5tupleS3852, _M0FPC28internal7strconv19left__shift__cheatsN5tupleS3853, _M0FPC28internal7strconv19left__shift__cheatsN5tupleS3854, _M0FPC28internal7strconv19left__shift__cheatsN5tupleS3855, _M0FPC28internal7strconv19left__shift__cheatsN5tupleS3856, _M0FPC28internal7strconv19left__shift__cheatsN5tupleS3857, _M0FPC28internal7strconv19left__shift__cheatsN5tupleS3858, _M0FPC28internal7strconv19left__shift__cheatsN5tupleS3859, _M0FPC28internal7strconv19left__shift__cheatsN5tupleS3860, _M0FPC28internal7strconv19left__shift__cheatsN5tupleS3861, _M0FPC28internal7strconv19left__shift__cheatsN5tupleS3862, _M0FPC28internal7strconv19left__shift__cheatsN5tupleS3863, _M0FPC28internal7strconv19left__shift__cheatsN5tupleS3864, _M0FPC28internal7strconv19left__shift__cheatsN5tupleS3865, _M0FPC28internal7strconv19left__shift__cheatsN5tupleS3866, _M0FPC28internal7strconv19left__shift__cheatsN5tupleS3867, _M0FPC28internal7strconv19left__shift__cheatsN5tupleS3868, _M0FPC28internal7strconv19left__shift__cheatsN5tupleS3869, _M0FPC28internal7strconv19left__shift__cheatsN5tupleS3870, _M0FPC28internal7strconv19left__shift__cheatsN5tupleS3871, _M0FPC28internal7strconv19left__shift__cheatsN5tupleS3872, _M0FPC28internal7strconv19left__shift__cheatsN5tupleS3873, _M0FPC28internal7strconv19left__shift__cheatsN5tupleS3874, _M0FPC28internal7strconv19left__shift__cheatsN5tupleS3875, _M0FPC28internal7strconv19left__shift__cheatsN5tupleS3876, _M0FPC28internal7strconv19left__shift__cheatsN5tupleS3877, _M0FPC28internal7strconv19left__shift__cheatsN5tupleS3878, _M0FPC28internal7strconv19left__shift__cheatsN5tupleS3879, _M0FPC28internal7strconv19left__shift__cheatsN5tupleS3880, _M0FPC28internal7strconv19left__shift__cheatsN5tupleS3881, _M0FPC28internal7strconv19left__shift__cheatsN5tupleS3882, _M0FPC28internal7strconv19left__shift__cheatsN5tupleS3883, _M0FPC28internal7strconv19left__shift__cheatsN5tupleS3884, _M0FPC28internal7strconv19left__shift__cheatsN5tupleS3885, _M0FPC28internal7strconv19left__shift__cheatsN5tupleS3886, _M0FPC28internal7strconv19left__shift__cheatsN5tupleS3887, _M0FPC28internal7strconv19left__shift__cheatsN5tupleS3888, _M0FPC28internal7strconv19left__shift__cheatsN5tupleS3889, _M0FPC28internal7strconv19left__shift__cheatsN5tupleS3890, _M0FPC28internal7strconv19left__shift__cheatsN5tupleS3891, _M0FPC28internal7strconv19left__shift__cheatsN5tupleS3892, _M0FPC28internal7strconv19left__shift__cheatsN5tupleS3893, _M0FPC28internal7strconv19left__shift__cheatsN5tupleS3894, _M0FPC28internal7strconv19left__shift__cheatsN5tupleS3895, _M0FPC28internal7strconv19left__shift__cheatsN5tupleS3896];
var _M0FPC28internal7strconv10int__pow10 = [1n, 10n, 100n, 1000n, 10000n, 100000n, 1000000n, 10000000n, 100000000n, 1000000000n, 10000000000n, 100000000000n, 1000000000000n, 10000000000000n, 100000000000000n, 1000000000000000n];
var _M0FPC28internal7strconv5table = [1, 10, 100, 1000, 10000, 100000, 1000000, 10000000, 100000000, 1000000000, 10000000000, 100000000000, 1e+12, 1e+13, 1e+14, 1e+15, 1e+16, 1e+17, 1e+18, 1e+19, 1e+20, 1e+21, 1e+22, 0, 0, 0, 0, 0, 0, 0, 0, 0];
var _M0FPC28internal7strconv12checked__mulN6constrS4062 = 0n;
var _M0FPC14json4null = _M0DTPC14json4Json4Null__;
var _M0FPC14json17int__pow10__table = [1n, 10n, 100n, 1000n, 10000n, 100000n, 1000000n, 10000000n, 100000000n, 1000000000n, 10000000000n, 100000000000n, 1000000000000n, 10000000000000n, 100000000000000n, 1000000000000000n];
var _M0FPC14json12pow10__table = [1, 10, 100, 1000, 10000, 100000, 1000000, 10000000, 100000000, 1000000000, 10000000000, 100000000000, 1e+12, 1e+13, 1e+14, 1e+15, 1e+16, 1e+17, 1e+18, 1e+19, 1e+20, 1e+21, 1e+22, 0, 0, 0, 0, 0, 0, 0, 0, 0];
var _M0FPC14json12checked__mulN6constrS4361 = 0n;
var _M0FP416AlexenderSokolov12moonmetamath3src4core12wire__serial = new _M0TPB5ArrayGiE([0], 1);
var _M0FP416AlexenderSokolov12moonmetamath3src4core15default__limitsN6recordS5143 = new _M0TP416AlexenderSokolov12moonmetamath3src4core6Limits(67108864, 134217728, 32, 10000000, 10000000, 100000, 1000000);
var _M0FPB4seed = _M0FPB12random__seed();
var _M0MPC16string10StringView4findN6constrS1091 = 0;
var _M0FP416AlexenderSokolov12moonmetamath3src4core21normalize__source__idN6recordS6811 = new _M0TPC16string10StringView("/", 0, 1);
var _M0FP416AlexenderSokolov12moonmetamath3src4core21normalize__source__idN6recordS6812 = new _M0TPC16string10StringView("\\", 0, 1);
var _M0FP416AlexenderSokolov12moonmetamath3src4core21normalize__source__idN6recordS6813 = new _M0TPC16string10StringView(":", 0, 1);
var _M0FP416AlexenderSokolov12moonmetamath3src4core21normalize__source__idN6recordS6814 = new _M0TPC16string10StringView("/", 0, 1);
var _M0FP416AlexenderSokolov12moonmetamath3src4core21normalize__source__idN6recordS6815 = new _M0TPC16string10StringView("/", 0, 1);
var _M0FP416AlexenderSokolov12moonmetamath3src4core10scan__nextN6recordS5120 = new _M0TPC16string10StringView("$(", 0, 2);
var _M0FP416AlexenderSokolov12moonmetamath3src4core10scan__nextN6recordS5121 = new _M0TPC16string10StringView("$)", 0, 2);
var _M0FP416AlexenderSokolov12moonmetamath3src4core10scan__nextN6recordS5122 = new _M0TPC16string10StringView("$", 0, 1);
var _M0FP416AlexenderSokolov12moonmetamath3src4core19resolve__source__idN6recordS6824 = new _M0TPC16string10StringView("/", 0, 1);
var _M0FP416AlexenderSokolov12moonmetamath3src4core19resolve__source__idN6recordS6825 = new _M0TPC16string10StringView("\\", 0, 1);
var _M0FP416AlexenderSokolov12moonmetamath3src4core19resolve__source__idN6recordS6826 = new _M0TPC16string10StringView(":", 0, 1);
var _M0FP416AlexenderSokolov12moonmetamath3src4core19resolve__source__idN6recordS6827 = new _M0TPC16string10StringView("/", 0, 1);
var _M0FP416AlexenderSokolov12moonmetamath3src4core19resolve__source__idN6recordS6828 = new _M0TPC16string10StringView("/", 0, 1);
var _M0FP416AlexenderSokolov12moonmetamath3src4core11parse__fileN6recordS6974 = new _M0TPC16string10StringView("$", 0, 1);
var _M0FP416AlexenderSokolov12moonmetamath3src4core11parse__fileN6recordS6975 = new _M0TPC16string10StringView("$", 0, 1);
var _M0FP416AlexenderSokolov12moonmetamath3src4core11parse__fileN6recordS6976 = new _M0TPC16string10StringView("$", 0, 1);
var _M0FP416AlexenderSokolov12moonmetamath3src4core19declaration__prefixN6recordS5611 = new _M0TPC16string10StringView(" ", 0, 1);
var _M0FP416AlexenderSokolov12moonmetamath3src4core19declaration__prefixN6recordS5612 = new _M0TPC16string10StringView(" ", 0, 1);
var _M0FP416AlexenderSokolov12moonmetamath3src4core14repair__tokensN6constrS4981 = 256;
var _M0FP416AlexenderSokolov12moonmetamath3src4core16repair__mismatchN6constrS4989 = 256;
var _M0FP416AlexenderSokolov12moonmetamath3src4core26create__goal__with__reportN6recordS7117 = new _M0TPC16string10StringView(" ", 0, 1);
var _M0FP416AlexenderSokolov12moonmetamath3src4core26create__goal__with__reportN6recordS7118 = new _M0TPC16string10StringView("\n", 0, 1);
var _M0FP416AlexenderSokolov12moonmetamath3src4core26create__goal__with__reportN5entryS7119 = "goal.mm";
var _M0FP416AlexenderSokolov12moonmetamath3src4core14next__wire__idN6recordS6254 = new _M0TPC16string10StringView("", 0, 0);
var _M0FP416AlexenderSokolov12moonmetamath3src4core20apply__repair__labelN6constrS6309 = 256;
var _M0FP416AlexenderSokolov12moonmetamath3src4core24summarize__repair__stackN6constrS5543 = 256;
var _M0FP416AlexenderSokolov12moonmetamath3src4core30run__repair__candidate_2einnerN6constrS6570 = "work_limit";
var _M0FP416AlexenderSokolov12moonmetamath3src4core11try__repairN6constrS6656 = "round_stopped";
var _M0FP416AlexenderSokolov12moonmetamath3src4core11try__repairN6constrS6657 = "replay_failed";
var _M0FP416AlexenderSokolov12moonmetamath3src4core11try__repairN6constrS6658 = "work_limit";
var _M0FP416AlexenderSokolov12moonmetamath3src4core11try__repairN6constrS6659 = "round_limit";
var _M0FP416AlexenderSokolov12moonmetamath3src4core21export__normal__proofN6recordS5630 = new _M0TPC16string10StringView(" ", 0, 1);
var _M0FP416AlexenderSokolov12moonmetamath3src4core21export__normal__proofN6recordS5631 = new _M0TPC16string10StringView(" ", 0, 1);
var _M0FP416AlexenderSokolov12moonmetamath3src4core21export__normal__proofN6recordS5632 = new _M0TPC16string10StringView("\n", 0, 1);
var _M0FP416AlexenderSokolov12moonmetamath3src4core14submit__repairN6constrS6321 = "work_limit";
var _M0FP416AlexenderSokolov12moonmetamath3src4core14submit__repairN6constrS6322 = "replay_failed";
var _M0FP416AlexenderSokolov12moonmetamath3src4core14submit__repairN6constrS6323 = "work_limit";
var _M0FP416AlexenderSokolov12moonmetamath3src4core14submit__repairN6constrS6324 = "resource_limit";
var _M0FP416AlexenderSokolov12moonmetamath3src4core14submit__repairN6constrS6325 = "work_limit";
var _M0FP416AlexenderSokolov12moonmetamath3src4core14submit__repairN6constrS6326 = "round_limit";
var _M0FP416AlexenderSokolov12moonmetamath3src4core13start__repairN6constrS6284 = "work_limit";
var _M0FP416AlexenderSokolov12moonmetamath3src4core19try__paired__repairN6constrS6608 = "round_stopped";
var _M0FP416AlexenderSokolov12moonmetamath3src4core19try__paired__repairN6constrS6609 = "replay_failed";
var _M0FP416AlexenderSokolov12moonmetamath3src4core19try__paired__repairN6constrS6610 = "work_limit";
var _M0FP416AlexenderSokolov12moonmetamath3src4core19try__paired__repairN6constrS6611 = "round_limit";
var _M0FP416AlexenderSokolov12moonmetamath3src4core13search__rulesN6recordS5416 = new _M0TPC16string10StringView(" ", 0, 1);
var _M0FP416AlexenderSokolov12moonmetamath3src4core17dispatch__requestN6recordS7255 = new _M0TPC16string10StringView("repair_", 0, 7);
var _M0FP416AlexenderSokolov12moonmetamath3src4core17dispatch__requestN6recordS7256 = new _M0TPC16string10StringView(" ", 0, 1);
var _M0FPC28internal7strconv17parse__scientificN8exp__numS3934 = 0n;
var _M0FP416AlexenderSokolov12moonmetamath3src4core15default__engine = _M0FP416AlexenderSokolov12moonmetamath3src4core11new__engine();
function _M0MPC16string10StringView12unsafe__view(self, start, end) {
  return new _M0TPC16string10StringView(self.str, self.start + start | 0, self.start + end | 0);
}
function _M0FPB13consume4__acc(acc, input) {
  const _p = (acc >>> 0) + ((Math.imul(input, -1028477379) | 0) >>> 0) | 0;
  return Math.imul(_p << 17 | (_p >>> 15 | 0), 668265263) | 0;
}
function _M0MPB6Hasher8consume4(self, input) {
  self.acc = _M0FPB13consume4__acc(self.acc, input);
}
function _M0MPB6Hasher13combine__uint(self, value) {
  self.acc = (self.acc >>> 0) + (4 >>> 0) | 0;
  _M0MPB6Hasher8consume4(self, value);
}
function _M0MPC15array10FixedArray12unsafe__blitGRPB17UnsafeMaybeUninitGRP416AlexenderSokolov12moonmetamath3src4core12MMPairedPathEE(dst, dst_offset, src, src_offset, len) {
  if (dst === src && dst_offset < src_offset) {
    let _tmp = 0;
    while (true) {
      const i = _tmp;
      if (i < len) {
        const _tmp$2 = dst_offset + i | 0;
        const _tmp$3 = src_offset + i | 0;
        if (_tmp$2 >>> 0 < dst.length) {
          dst[_tmp$2] = _tmp$3 >>> 0 < src.length ? src[_tmp$3] : $oob();
        } else {
          $oob();
        }
        _tmp = i + 1 | 0;
        continue;
      } else {
        return;
      }
    }
  } else {
    let _tmp = len - 1 | 0;
    let _tmp$2 = len > 0;
    while (true) {
      const i = _tmp;
      const _more = _tmp$2;
      if (_more) {
        const _tmp$3 = dst_offset + i | 0;
        const _tmp$4 = src_offset + i | 0;
        if (_tmp$3 >>> 0 < dst.length) {
          dst[_tmp$3] = _tmp$4 >>> 0 < src.length ? src[_tmp$4] : $oob();
        } else {
          $oob();
        }
        _tmp = i - 1 | 0;
        _tmp$2 = i > 0;
        continue;
      } else {
        return;
      }
    }
  }
}
function _M0MPC15array10FixedArray12unsafe__blitGRPB17UnsafeMaybeUninitGiEE(dst, dst_offset, src, src_offset, len) {
  if (dst === src && dst_offset < src_offset) {
    let _tmp = 0;
    while (true) {
      const i = _tmp;
      if (i < len) {
        const _tmp$2 = dst_offset + i | 0;
        const _tmp$3 = src_offset + i | 0;
        if (_tmp$2 >>> 0 < dst.length) {
          dst[_tmp$2] = _tmp$3 >>> 0 < src.length ? src[_tmp$3] : $oob();
        } else {
          $oob();
        }
        _tmp = i + 1 | 0;
        continue;
      } else {
        return;
      }
    }
  } else {
    let _tmp = len - 1 | 0;
    let _tmp$2 = len > 0;
    while (true) {
      const i = _tmp;
      const _more = _tmp$2;
      if (_more) {
        const _tmp$3 = dst_offset + i | 0;
        const _tmp$4 = src_offset + i | 0;
        if (_tmp$3 >>> 0 < dst.length) {
          dst[_tmp$3] = _tmp$4 >>> 0 < src.length ? src[_tmp$4] : $oob();
        } else {
          $oob();
        }
        _tmp = i - 1 | 0;
        _tmp$2 = i > 0;
        continue;
      } else {
        return;
      }
    }
  }
}
function _M0MPB18UninitializedArray12unsafe__blitGRP416AlexenderSokolov12moonmetamath3src4core11MMStepEventE(dst, dst_offset, src, src_offset, len) {
  _M0MPC15array10FixedArray12unsafe__blitGRPB17UnsafeMaybeUninitGRP416AlexenderSokolov12moonmetamath3src4core12MMPairedPathEE(dst, dst_offset, src, src_offset, len);
}
function _M0MPB18UninitializedArray12unsafe__blitGiE(dst, dst_offset, src, src_offset, len) {
  _M0MPC15array10FixedArray12unsafe__blitGRPB17UnsafeMaybeUninitGiEE(dst, dst_offset, src, src_offset, len);
}
function _M0MPB18UninitializedArray23unsafe__make__and__blitGRP416AlexenderSokolov12moonmetamath3src4core11MMStepEventE(src, allocate_len, src_offset, dst_offset, blit_len) {
  const dst = new Array(allocate_len);
  _M0MPB18UninitializedArray12unsafe__blitGRP416AlexenderSokolov12moonmetamath3src4core11MMStepEventE(dst, dst_offset, src, src_offset, blit_len);
  return dst;
}
function _M0MPB18UninitializedArray23unsafe__make__and__blitGiE(src, allocate_len, src_offset, dst_offset, blit_len) {
  const dst = new Array(allocate_len);
  _M0MPB18UninitializedArray12unsafe__blitGiE(dst, dst_offset, src, src_offset, blit_len);
  return dst;
}
function _M0MPB13StringBuilder13write__objectGsE(self, obj) {
  _M0IP016_24default__implPB4Show6outputGsE(obj, { self: self, method_table: _M0FP092moonbitlang_2fcore_2fbuiltin_2fStringBuilder_24as_24_40moonbitlang_2fcore_2fbuiltin_2eLogger });
}
function _M0MPB13StringBuilder13write__objectGiE(self, obj) {
  _M0IP016_24default__implPB4Show6outputGiE(obj, { self: self, method_table: _M0FP092moonbitlang_2fcore_2fbuiltin_2fStringBuilder_24as_24_40moonbitlang_2fcore_2fbuiltin_2eLogger });
}
function _M0MPB13StringBuilder13write__objectGdE(self, obj) {
  _M0IP016_24default__implPB4Show6outputGdE(obj, { self: self, method_table: _M0FP092moonbitlang_2fcore_2fbuiltin_2fStringBuilder_24as_24_40moonbitlang_2fcore_2fbuiltin_2eLogger });
}
function _M0MPB18UninitializedArray23make__and__blit_2einnerGRP416AlexenderSokolov12moonmetamath3src4core11MMStepEventE(src, allocate_len, len, src_offset, dst_offset) {
  let _tmp;
  if (allocate_len >= 0) {
    let _tmp$2;
    if (len >= 0) {
      let _tmp$3;
      const _p = src.length;
      if (src_offset >= 0 && src_offset <= (_p - len | 0)) {
        _tmp$3 = dst_offset >= 0 && dst_offset <= (allocate_len - len | 0);
      } else {
        _tmp$3 = false;
      }
      _tmp$2 = _tmp$3;
    } else {
      _tmp$2 = false;
    }
    _tmp = _tmp$2;
  } else {
    _tmp = false;
  }
  if (_tmp) {
    return _M0MPB18UninitializedArray23unsafe__make__and__blitGRP416AlexenderSokolov12moonmetamath3src4core11MMStepEventE(src, allocate_len, src_offset, dst_offset, len);
  } else {
    const _string_builder = _M0MPB13StringBuilder21StringBuilder_2einner(8);
    const _p = "bounds check failed: allocate_len = ";
    _string_builder.val = `${_string_builder.val}${_p}`;
    _M0MPB13StringBuilder13write__objectGiE(_string_builder, allocate_len);
    const _p$2 = ", src_offset = ";
    _string_builder.val = `${_string_builder.val}${_p$2}`;
    _M0MPB13StringBuilder13write__objectGiE(_string_builder, src_offset);
    const _p$3 = ", dst_offset = ";
    _string_builder.val = `${_string_builder.val}${_p$3}`;
    _M0MPB13StringBuilder13write__objectGiE(_string_builder, dst_offset);
    const _p$4 = ", len = ";
    _string_builder.val = `${_string_builder.val}${_p$4}`;
    _M0MPB13StringBuilder13write__objectGiE(_string_builder, len);
    const _p$5 = ", src.length = ";
    _string_builder.val = `${_string_builder.val}${_p$5}`;
    _M0MPB13StringBuilder13write__objectGiE(_string_builder, src.length);
    return $panic(_string_builder.val);
  }
}
function _M0MPB18UninitializedArray23make__and__blit_2einnerGiE(src, allocate_len, len, src_offset, dst_offset) {
  let _tmp;
  if (allocate_len >= 0) {
    let _tmp$2;
    if (len >= 0) {
      let _tmp$3;
      const _p = src.length;
      if (src_offset >= 0 && src_offset <= (_p - len | 0)) {
        _tmp$3 = dst_offset >= 0 && dst_offset <= (allocate_len - len | 0);
      } else {
        _tmp$3 = false;
      }
      _tmp$2 = _tmp$3;
    } else {
      _tmp$2 = false;
    }
    _tmp = _tmp$2;
  } else {
    _tmp = false;
  }
  if (_tmp) {
    return _M0MPB18UninitializedArray23unsafe__make__and__blitGiE(src, allocate_len, src_offset, dst_offset, len);
  } else {
    const _string_builder = _M0MPB13StringBuilder21StringBuilder_2einner(8);
    const _p = "bounds check failed: allocate_len = ";
    _string_builder.val = `${_string_builder.val}${_p}`;
    _M0MPB13StringBuilder13write__objectGiE(_string_builder, allocate_len);
    const _p$2 = ", src_offset = ";
    _string_builder.val = `${_string_builder.val}${_p$2}`;
    _M0MPB13StringBuilder13write__objectGiE(_string_builder, src_offset);
    const _p$3 = ", dst_offset = ";
    _string_builder.val = `${_string_builder.val}${_p$3}`;
    _M0MPB13StringBuilder13write__objectGiE(_string_builder, dst_offset);
    const _p$4 = ", len = ";
    _string_builder.val = `${_string_builder.val}${_p$4}`;
    _M0MPB13StringBuilder13write__objectGiE(_string_builder, len);
    const _p$5 = ", src.length = ";
    _string_builder.val = `${_string_builder.val}${_p$5}`;
    _M0MPB13StringBuilder13write__objectGiE(_string_builder, src.length);
    return $panic(_string_builder.val);
  }
}
function _M0MPB13StringBuilder21StringBuilder_2einner(capacity) {
  return capacity >= 0 ? new _M0TPB13StringBuilder("") : $panic("capacity must be non-negative");
}
function _M0IPB13StringBuilderPB6Logger11write__char(self, ch) {
  self.val = `${self.val}${String.fromCodePoint(ch)}`;
}
function _M0IPB13StringBuilderPB6Logger13write__string(self, str) {
  self.val = `${self.val}${str}`;
}
function _M0FPB32code__point__of__surrogate__pair(leading, trailing) {
  return (((Math.imul(leading - 55296 | 0, 1024) | 0) + trailing | 0) - 56320 | 0) + 65536 | 0;
}
function _M0MPC14byte4Byte7to__hexN14to__hex__digitS768(i) {
  if (i < 10) {
    const _p = (i + 48 | 0) & 255;
    return _p;
  } else {
    const _p = (i + 97 | 0) & 255;
    const _p$2 = (_p - 10 | 0) & 255;
    return _p$2;
  }
}
function _M0MPC14byte4Byte7to__hex(b) {
  const _self = _M0MPB13StringBuilder21StringBuilder_2einner(8);
  _M0IPB13StringBuilderPB6Logger11write__char(_self, _M0MPC14byte4Byte7to__hexN14to__hex__digitS768((b / 16 | 0) & 255));
  _M0IPB13StringBuilderPB6Logger11write__char(_self, _M0MPC14byte4Byte7to__hexN14to__hex__digitS768((b % 16 | 0) & 255));
  const _p = _self;
  return _p.val;
}
function _M0MPB6Hasher7combineGUssEE(self, value) {
  _M0IPC15tuple6Tuple2PB4Hash13hash__combineGssE(value, self);
}
function _M0MPB6Hasher7combineGsE(self, value) {
  _M0IPC16string6StringPB4Hash13hash__combine(value, self);
}
function _M0IPC15tuple6Tuple2PB4Hash13hash__combineGssE(self, hasher) {
  const _a = self._0;
  const _b = self._1;
  _M0MPB6Hasher7combineGsE(hasher, _a);
  _M0MPB6Hasher7combineGsE(hasher, _b);
}
function _M0IPC15tuple6Tuple2PB2Eq5equalGsRPB5ArrayGsEE(self, other) {
  return self._0 === other._0 && _M0IPC15array5ArrayPB2Eq5equalGsE(self._1, other._1);
}
function _M0IP016_24default__implPB2Eq10not__equalGOsE(x, y) {
  return !_M0IPC16option6OptionPB2Eq5equalGsE(x, y);
}
function _M0IP016_24default__implPB2Eq10not__equalGORPC14json4JsonE(x, y) {
  return !_M0IPC16option6OptionPB2Eq5equalGRPC14json4JsonE(x, y);
}
function _M0IP016_24default__implPB2Eq10not__equalGRPB5ArrayGsEE(x, y) {
  return !_M0IPC15array5ArrayPB2Eq5equalGsE(x, y);
}
function _M0IP016_24default__implPB7Compare2ltGsE(x, y) {
  return _M0IPC16string6StringPB7Compare7compare(x, y) < 0;
}
function _M0MPB6Hasher14Hasher_2einner(seed) {
  return new _M0TPB6Hasher((seed >>> 0) + (374761393 >>> 0) | 0);
}
function _M0MPB6Hasher6Hasher(seed$46$opt) {
  let seed;
  if (seed$46$opt === undefined) {
    seed = _M0FPB4seed;
  } else {
    const _Some = seed$46$opt;
    seed = _Some;
  }
  return _M0MPB6Hasher14Hasher_2einner(seed);
}
function _M0FPB14avalanche__acc(acc) {
  let acc$2 = acc;
  acc$2 = acc$2 ^ (acc$2 >>> 15 | 0);
  acc$2 = Math.imul(acc$2, -2048144777) | 0;
  acc$2 = acc$2 ^ (acc$2 >>> 13 | 0);
  acc$2 = Math.imul(acc$2, -1028477379) | 0;
  acc$2 = acc$2 ^ (acc$2 >>> 16 | 0);
  return acc$2;
}
function _M0FPB13finalize__acc(acc) {
  return _M0FPB14avalanche__acc(acc);
}
function _M0MPB6Hasher8finalize(self) {
  return _M0FPB13finalize__acc(self.acc);
}
function _M0IP016_24default__implPB4Hash4hashGUssEE(self) {
  const h = _M0MPB6Hasher6Hasher(undefined);
  _M0MPB6Hasher7combineGUssEE(h, self);
  return _M0MPB6Hasher8finalize(h);
}
function _M0IP016_24default__implPB6Logger28write__string__interpolationGRPB13StringBuilderE(self, show) {
  show.method_table.method_0(show.self, { self: self, method_table: _M0FP092moonbitlang_2fcore_2fbuiltin_2fStringBuilder_24as_24_40moonbitlang_2fcore_2fbuiltin_2eLogger });
}
function _M0IP016_24default__implPB6Logger5writeGRPB13StringBuilderE(self, show) {
  show.method_table.method_0(show.self, { self: self, method_table: _M0FP092moonbitlang_2fcore_2fbuiltin_2fStringBuilder_24as_24_40moonbitlang_2fcore_2fbuiltin_2eLogger });
}
function _M0MPC16string6String21clamped__view_2einner(self, start, end) {
  const len = self.length;
  let lo;
  if (start <= 0) {
    lo = 0;
  } else {
    if (start >= len) {
      lo = len;
    } else {
      let _tmp;
      const _p = self.charCodeAt(start);
      if (_p >= 56320 && _p <= 57343) {
        const _p$2 = self.charCodeAt(start - 1 | 0);
        _tmp = _p$2 >= 55296 && _p$2 <= 56319;
      } else {
        _tmp = false;
      }
      if (_tmp) {
        lo = start + 1 | 0;
      } else {
        lo = start;
      }
    }
  }
  let hi;
  if (end === undefined) {
    hi = len;
  } else {
    const _Some = end;
    const _e = _Some;
    if (_e <= 0) {
      hi = 0;
    } else {
      if (_e >= len) {
        hi = len;
      } else {
        let _tmp;
        const _p = self.charCodeAt(_e);
        if (_p >= 56320 && _p <= 57343) {
          const _p$2 = self.charCodeAt(_e - 1 | 0);
          _tmp = _p$2 >= 55296 && _p$2 <= 56319;
        } else {
          _tmp = false;
        }
        if (_tmp) {
          hi = _e - 1 | 0;
        } else {
          hi = _e;
        }
      }
    }
  }
  return lo >= hi ? new _M0TPC16string10StringView(self, lo, lo) : new _M0TPC16string10StringView(self, lo, hi);
}
function _M0IP016_24default__implPB6Logger16write__substringGRPB13StringBuilderE(self, value, start, len) {
  _M0IPB13StringBuilderPB6Logger11write__view(self, _M0MPC16string6String21clamped__view_2einner(value, start, start + len | 0));
}
function _M0IP016_24default__implPB4Show6outputGsE(self, logger) {
  logger.method_table.method_0(logger.self, self);
}
function _M0IP016_24default__implPB4Show6outputGiE(self, logger) {
  logger.method_table.method_0(logger.self, _M0IPC13int3IntPB4Show10to__string(self));
}
function _M0IP016_24default__implPB4Show6outputGdE(self, logger) {
  logger.method_table.method_0(logger.self, _M0IPC16double6DoublePB4Show10to__string(self));
}
function _M0MPB4Iter4nextGUsRPC14json4JsonEE(self) {
  const _func = self.f;
  const result = _func();
  const _bind = self.size_hint;
  if (result === undefined) {
    self.size_hint = _M0MPB4Iter4nextN6constrS831GUsRPC14json4JsonEE;
  } else {
    if (_bind === undefined) {
    } else {
      const _Some = _bind;
      const _n = _Some;
      self.size_hint = _n > 0 ? _n - 1 | 0 : _M0MPB4Iter4nextN6constrS830GUsRPC14json4JsonEE;
    }
  }
  return result;
}
function _M0MPB4Iter4nextGcE(self) {
  const _func = self.f;
  const result = _func();
  const _bind = self.size_hint;
  if (result === -1) {
    self.size_hint = _M0MPB4Iter4nextN6constrS847GcE;
  } else {
    if (_bind === undefined) {
    } else {
      const _Some = _bind;
      const _n = _Some;
      self.size_hint = _n > 0 ? _n - 1 | 0 : _M0MPB4Iter4nextN6constrS846GcE;
    }
  }
  return result;
}
function _M0MPC13int3Int18to__string_2einner(self, radix) {
  return _M0FPB19int__to__string__js(self, radix);
}
function _M0MPB4Iter4IterGUsRPC14json4JsonEE(f, size_hint) {
  let size_hint$2;
  if (size_hint === undefined) {
    size_hint$2 = undefined;
  } else {
    const _Some = size_hint;
    const _n = _Some;
    size_hint$2 = _n > 0 ? _n : _M0MPB4Iter4IterN6constrS880GUsRPC14json4JsonEE;
  }
  return new _M0TPB4IterGUsRPC14json4JsonEE(f, size_hint$2);
}
function _M0MPB4Iter4IterGcE(f, size_hint) {
  let size_hint$2;
  if (size_hint === undefined) {
    size_hint$2 = undefined;
  } else {
    const _Some = size_hint;
    const _n = _Some;
    size_hint$2 = _n > 0 ? _n : _M0MPB4Iter4IterN6constrS892GcE;
  }
  return new _M0TPB4IterGcE(f, size_hint$2);
}
function _M0MPC16string10StringView11code__units(self) {
  const _p = self.str.length;
  let _bind;
  if (_p <= 0) {
    _bind = [];
  } else {
    const _p$2 = $make_array_len_and_init(_p, self.str.charCodeAt(0));
    let _tmp = 1;
    while (true) {
      const _p$3 = _tmp;
      if (_p$3 < _p) {
        if (_p$3 >>> 0 < _p$2.length) {
          _p$2[_p$3] = self.str.charCodeAt(_p$3);
        } else {
          $oob();
        }
        _tmp = _p$3 + 1 | 0;
        continue;
      } else {
        break;
      }
    }
    _bind = _p$2;
  }
  const _bind$2 = self.start;
  const _bind$3 = self.end;
  const _bind$4 = _bind.length;
  const _bind$5 = _bind$2 < 0 ? 0 : _bind$2 > _bind$4 ? _bind$4 : _bind$2;
  const _bind$6 = _bind$3 < 0 ? 0 : _bind$3 > _bind$4 ? _bind$4 : _bind$3;
  return new _M0TPB9ArrayViewGkE(_bind, _bind$5, _bind$6 > _bind$5 ? _bind$6 : _bind$5);
}
function _M0MPC16string10StringView9to__owned(self) {
  return self.str.substring(self.start, self.end);
}
function _M0MPC16string10StringView4iter(self) {
  const start = self.start;
  const end = self.end;
  const index = new _M0TPB8MutLocalGiE(start);
  return _M0MPB4Iter4IterGcE(() => {
    if (index.val < end) {
      const c1 = self.str.charCodeAt(index.val);
      if (c1 >= 55296 && c1 <= 56319 && (index.val + 1 | 0) < self.end) {
        const c2 = self.str.charCodeAt(index.val + 1 | 0);
        if (c2 >= 56320 && c2 <= 57343) {
          index.val = index.val + 2 | 0;
          return _M0FPB32code__point__of__surrogate__pair(c1, c2);
        }
      }
      index.val = index.val + 1 | 0;
      return c1;
    } else {
      return -1;
    }
  }, undefined);
}
function _M0MPC16string6String20unsafe__range__equal(self, start, other, other_start, len) {
  let _tmp = 0;
  while (true) {
    const i = _tmp;
    if (i < len) {
      if (self.charCodeAt(start + i | 0) === other.charCodeAt(other_start + i | 0)) {
      } else {
        return false;
      }
      _tmp = i + 1 | 0;
      continue;
    } else {
      break;
    }
  }
  return true;
}
function _M0IPC16string10StringViewPB2Eq5equal(self, other) {
  const len = self.end - self.start | 0;
  if (len === (other.end - other.start | 0)) {
    if (self.str === other.str && self.start === other.start) {
      return true;
    }
    return _M0MPC16string6String20unsafe__range__equal(self.str, self.start, other.str, other.start, len);
  } else {
    return false;
  }
}
function _M0MPC16string6String19exact__view_2einner(self, start, end) {
  const len = self.length;
  let end$2;
  if (end === undefined) {
    end$2 = len;
  } else {
    const _Some = end;
    const _end = _Some;
    end$2 = _end;
  }
  if (start >= 0 && (start <= end$2 && end$2 <= len)) {
    if (start < len) {
      const _p = self.charCodeAt(start);
      if (!(_p >= 56320 && _p <= 57343)) {
      } else {
        $panic();
      }
    }
    if (end$2 < len) {
      const _p = self.charCodeAt(end$2);
      if (!(_p >= 56320 && _p <= 57343)) {
      } else {
        $panic();
      }
    }
    return new _M0TPC16string10StringView(self, start, end$2);
  } else {
    return $panic();
  }
}
function _M0MPC16string6String24char__length__ge_2einner(self, len, start, end) {
  let end$2;
  if (end === undefined) {
    end$2 = self.length;
  } else {
    const _Some = end;
    end$2 = _Some;
  }
  let _tmp = start;
  let _tmp$2 = 0;
  while (true) {
    const index = _tmp;
    const count = _tmp$2;
    if (index < end$2 && count < len) {
      const c1 = self.charCodeAt(index);
      if (c1 >= 55296 && c1 <= 56319 && (index + 1 | 0) < end$2) {
        const c2 = self.charCodeAt(index + 1 | 0);
        if (c2 >= 56320 && c2 <= 57343) {
          _tmp = index + 2 | 0;
          _tmp$2 = count + 1 | 0;
          continue;
        } else {
          $panic("invalid surrogate pair");
        }
      }
      _tmp = index + 1 | 0;
      _tmp$2 = count + 1 | 0;
      continue;
    } else {
      return count >= len;
    }
  }
}
function _M0MPC16string6String31offset__of__nth__char__backward(self, n, start_offset, end_offset) {
  let _tmp = end_offset;
  let _tmp$2 = 0;
  while (true) {
    const utf16_offset = _tmp;
    const char_count = _tmp$2;
    if ((utf16_offset - 1 | 0) >= start_offset && char_count < n) {
      const c = self.charCodeAt(utf16_offset - 1 | 0);
      if (c >= 56320 && c <= 57343) {
        _tmp = utf16_offset - 2 | 0;
        _tmp$2 = char_count + 1 | 0;
        continue;
      } else {
        _tmp = utf16_offset - 1 | 0;
        _tmp$2 = char_count + 1 | 0;
        continue;
      }
    } else {
      return char_count < n || utf16_offset < start_offset ? undefined : utf16_offset;
    }
  }
}
function _M0MPC16string6String30offset__of__nth__char__forward(self, n, start_offset, end_offset) {
  if (start_offset >= 0 && start_offset <= end_offset) {
    let _tmp = start_offset;
    let _tmp$2 = 0;
    while (true) {
      const utf16_offset = _tmp;
      const char_count = _tmp$2;
      if (utf16_offset < end_offset && char_count < n) {
        const c = self.charCodeAt(utf16_offset);
        if (c >= 55296 && c <= 56319) {
          _tmp = utf16_offset + 2 | 0;
          _tmp$2 = char_count + 1 | 0;
          continue;
        } else {
          _tmp = utf16_offset + 1 | 0;
          _tmp$2 = char_count + 1 | 0;
          continue;
        }
      } else {
        return char_count < n || utf16_offset >= end_offset ? undefined : utf16_offset;
      }
    }
  } else {
    return $panic("Invalid start index");
  }
}
function _M0MPC16string6String29offset__of__nth__char_2einner(self, i, start, end) {
  let end$2;
  if (end === undefined) {
    end$2 = self.length;
  } else {
    const _Some = end;
    end$2 = _Some;
  }
  return i >= 0 ? _M0MPC16string6String30offset__of__nth__char__forward(self, i, start, end$2) : _M0MPC16string6String31offset__of__nth__char__backward(self, -i | 0, start, end$2);
}
function _M0IPB13StringBuilderPB6Logger11write__view(self, str) {
  self.val = `${self.val}${_M0MPC16string10StringView9to__owned(str)}`;
}
function _M0FPB19kmp__failure__table(pattern) {
  const m = pattern.end - pattern.start | 0;
  const table = $make_array_len_and_init(m, 0);
  let k = 0;
  let _tmp = 1;
  while (true) {
    const i = _tmp;
    if (i < m) {
      const c = pattern.str.charCodeAt(pattern.start + i | 0);
      while (true) {
        if (k > 0 && c !== pattern.str.charCodeAt(pattern.start + k | 0)) {
          const _tmp$2 = k - 1 | 0;
          k = _tmp$2 >>> 0 < table.length ? table[_tmp$2] : $oob();
          continue;
        } else {
          break;
        }
      }
      if (c === pattern.str.charCodeAt(pattern.start + k | 0)) {
        k = k + 1 | 0;
      }
      if (i >>> 0 < table.length) {
        table[i] = k;
      } else {
        $oob();
      }
      _tmp = i + 1 | 0;
      continue;
    } else {
      break;
    }
  }
  return table;
}
function _M0FPB24find__pattern__kmp__from(target, pattern, start) {
  const n = target.end - target.start | 0;
  const m = pattern.end - pattern.start | 0;
  const table = _M0FPB19kmp__failure__table(pattern);
  let k = 0;
  let _tmp = start;
  while (true) {
    const i = _tmp;
    if (i < n) {
      const c = target.str.charCodeAt(target.start + i | 0);
      while (true) {
        if (k > 0 && c !== pattern.str.charCodeAt(pattern.start + k | 0)) {
          const _tmp$2 = k - 1 | 0;
          k = _tmp$2 >>> 0 < table.length ? table[_tmp$2] : $oob();
          continue;
        } else {
          break;
        }
      }
      if (c === pattern.str.charCodeAt(pattern.start + k | 0)) {
        k = k + 1 | 0;
      }
      if (k === m) {
        return (i - m | 0) + 1 | 0;
      }
      _tmp = i + 1 | 0;
      continue;
    } else {
      break;
    }
  }
  return undefined;
}
function _M0FPB36find__two__anchor__candidate__scalar(data, start, candidate_end, first, last_offset, last) {
  let _tmp = start;
  while (true) {
    const pos = _tmp;
    if (pos < candidate_end) {
      if (data.charCodeAt(pos) === first && data.charCodeAt(pos + last_offset | 0) === last) {
        return pos;
      }
      _tmp = pos + 1 | 0;
      continue;
    } else {
      return -1;
    }
  }
}
function _M0FPB42find__two__anchor__candidate__from__string(data, start, candidate_end, first, last_offset, last) {
  return _M0FPB36find__two__anchor__candidate__scalar(data, start, candidate_end, first, last_offset, last);
}
function _M0FPB21string__ranges__equal(left, left_start, right, right_start, length) {
  let _tmp = 0;
  while (true) {
    const i = _tmp;
    if (i < length) {
      if (left.charCodeAt(left_start + i | 0) !== right.charCodeAt(right_start + i | 0)) {
        return false;
      }
      _tmp = i + 1 | 0;
      continue;
    } else {
      break;
    }
  }
  return true;
}
function _M0FPB22find__by__two__anchors(target, pattern) {
  const target_len = target.end - target.start | 0;
  const pattern_len = pattern.end - pattern.start | 0;
  const target_start = target.start;
  const pattern_start = pattern.start;
  const last_offset = pattern_len - 1 | 0;
  const candidate_end = ((target_start + target_len | 0) - pattern_len | 0) + 1 | 0;
  const first = pattern.str.charCodeAt(pattern.start);
  const last = pattern.str.charCodeAt(pattern.start + last_offset | 0);
  const middle_len = last_offset - 1 | 0;
  let _tmp = target_start;
  let _tmp$2 = 0;
  while (true) {
    const pos = _tmp;
    const failures = _tmp$2;
    if (pos < candidate_end) {
      const found = _M0FPB42find__two__anchor__candidate__from__string(target.str, pos, candidate_end, first, last_offset, last);
      if (found < 0) {
        return undefined;
      }
      if (_M0FPB21string__ranges__equal(target.str, found + 1 | 0, pattern.str, pattern_start + 1 | 0, middle_len)) {
        return found - target_start | 0;
      }
      const failures$2 = failures + 1 | 0;
      const scanned = found - target_start | 0;
      if (failures$2 > 64 || failures$2 > (4 + (scanned / 8 | 0) | 0)) {
        return _M0FPB24find__pattern__kmp__from(target, pattern, scanned + 1 | 0);
      }
      _tmp = found + 1 | 0;
      _tmp$2 = failures$2;
      continue;
    } else {
      return undefined;
    }
  }
}
function _M0FPB13find__pattern(target, pattern) {
  if ((pattern.end - pattern.start | 0) <= 250) {
    const target_start = target.start;
    const pattern_start = pattern.start;
    const found = _M0FPB13js__index__of(target.str, target_start, target_start + (target.end - target.start | 0) | 0, _M0FPB13js__substring(pattern.str, pattern_start, pattern_start + (pattern.end - pattern.start | 0) | 0));
    return found < 0 ? undefined : found - target_start | 0;
  } else {
    return _M0FPB22find__by__two__anchors(target, pattern);
  }
}
function _M0FPB24find__code__unit__scalar(data, start, end, code) {
  let _tmp = start;
  while (true) {
    const pos = _tmp;
    if (pos < end) {
      if (data.charCodeAt(pos) === code) {
        return pos;
      }
      _tmp = pos + 1 | 0;
      continue;
    } else {
      return -1;
    }
  }
}
function _M0FPB30find__code__unit__from__string(data, start, end, code) {
  return (end - start | 0) <= 8 ? _M0FPB24find__code__unit__scalar(data, start, end, code) : _M0FPB13js__index__of(data, start, end, _M0FPB22js__code__unit__string(code));
}
function _M0FPB28find__code__unit__from__view(target, start, end, code) {
  const target_start = target.start;
  const found = _M0FPB30find__code__unit__from__string(target.str, target_start + start | 0, target_start + end | 0, code);
  return found < 0 ? -1 : found - target_start | 0;
}
function _M0MPC16string10StringView16find__code__unit(self, code) {
  const found = _M0FPB28find__code__unit__from__view(self, 0, self.end - self.start | 0, code);
  return found < 0 ? undefined : found;
}
function _M0MPC16string10StringView4find(self, str) {
  const pattern_len = str.end - str.start | 0;
  switch (pattern_len) {
    case 0: {
      return _M0MPC16string10StringView4findN6constrS1091;
    }
    case 1: {
      return _M0MPC16string10StringView16find__code__unit(self, str.str.charCodeAt(str.start));
    }
    default: {
      return pattern_len > (self.end - self.start | 0) ? undefined : _M0FPB13find__pattern(self, str);
    }
  }
}
function _M0MPC16string6String6repeat(self, n) {
  if (n < 0) {
    return $panic("negative repeat count");
  } else {
    if (n === 0) {
      return "";
    } else {
      if (n === 1) {
        return self;
      } else {
        const len = self.length;
        const total = Math.imul(len, n) | 0;
        if (len === 0 || (total / n | 0) === len) {
          const buf = _M0MPB13StringBuilder21StringBuilder_2einner(total);
          const str = self;
          let _tmp = 0;
          while (true) {
            const _ = _tmp;
            if (_ < n) {
              buf.val = `${buf.val}${str}`;
              _tmp = _ + 1 | 0;
              continue;
            } else {
              break;
            }
          }
          return buf.val;
        } else {
          return $panic("repeat result too large");
        }
      }
    }
  }
}
function _M0MPC16string10StringView11has__prefix(self, str) {
  const str_len = str.end - str.start | 0;
  return str_len <= (self.end - self.start | 0) ? (str_len === 0 || self.str.charCodeAt(self.start) === str.str.charCodeAt(str.start) ? _M0MPC16string6String20unsafe__range__equal(self.str, self.start, str.str, str.start, str_len) : false) : false;
}
function _M0MPC16string6String11has__prefix(self, str) {
  return _M0MPC16string10StringView11has__prefix(new _M0TPC16string10StringView(self, 0, self.length), str);
}
function _M0MPC15array5Array13Array_2einnerGsE(capacity) {
  return capacity >= 0 ? (capacity === 0 ? new _M0TPB5ArrayGsE([], 0) : new _M0TPB5ArrayGsE(new Array(capacity), 0)) : $panic("capacity must be non-negative");
}
function _M0FPB23array__growth__capacity(current, len, required) {
  if (required < len) {
    $panic("Array capacity overflow");
  }
  const start = current === 0 ? 8 : current;
  let _tmp = start;
  while (true) {
    const space = _tmp;
    if (space < required) {
      const next = Math.imul(space, 2) | 0;
      if (next <= space) {
        return required;
      }
      _tmp = next;
      continue;
    } else {
      return space;
    }
  }
}
function _M0MPC15array5Array8capacityGRP416AlexenderSokolov12moonmetamath3src4core11MMStepEventE(self) {
  return self.buf.length;
}
function _M0MPC15array5Array8capacityGiE(self) {
  return self.buf.length;
}
function _M0MPC15array5Array14resize__bufferGRP416AlexenderSokolov12moonmetamath3src4core11MMStepEventE(self, new_capacity) {
  const old_buf = self.buf;
  self.buf = [];
  const len = self.len;
  const copy_len = len < new_capacity ? len : new_capacity;
  const new_buf = _M0MPB18UninitializedArray23make__and__blit_2einnerGRP416AlexenderSokolov12moonmetamath3src4core11MMStepEventE(old_buf, new_capacity, copy_len, 0, 0);
  self.buf = new_buf;
}
function _M0MPC15array5Array14resize__bufferGiE(self, new_capacity) {
  const old_buf = self.buf;
  self.buf = [];
  const len = self.len;
  const copy_len = len < new_capacity ? len : new_capacity;
  const new_buf = _M0MPB18UninitializedArray23make__and__blit_2einnerGiE(old_buf, new_capacity, copy_len, 0, 0);
  self.buf = new_buf;
}
function _M0MPC15array5Array7reallocGRP416AlexenderSokolov12moonmetamath3src4core11MMStepEventE(self, required) {
  const old_cap = _M0MPC15array5Array8capacityGRP416AlexenderSokolov12moonmetamath3src4core11MMStepEventE(self);
  const new_cap = _M0FPB23array__growth__capacity(old_cap, self.len, required);
  _M0MPC15array5Array14resize__bufferGRP416AlexenderSokolov12moonmetamath3src4core11MMStepEventE(self, new_cap);
}
function _M0MPC15array5Array7reallocGiE(self, required) {
  const old_cap = _M0MPC15array5Array8capacityGiE(self);
  const new_cap = _M0FPB23array__growth__capacity(old_cap, self.len, required);
  _M0MPC15array5Array14resize__bufferGiE(self, new_cap);
}
function _M0MPC15array5Array4pushGRP416AlexenderSokolov12moonmetamath3src4core11MMStepEventE(self, value) {
  if (self.len === self.buf.length) {
    _M0MPC15array5Array7reallocGRP416AlexenderSokolov12moonmetamath3src4core11MMStepEventE(self, self.len + 1 | 0);
  }
  const length = self.len;
  self.buf[length] = value;
  self.len = length + 1 | 0;
}
function _M0MPC15array5Array4pushGiE(self, value) {
  if (self.len === self.buf.length) {
    _M0MPC15array5Array7reallocGiE(self, self.len + 1 | 0);
  }
  const length = self.len;
  self.buf[length] = value;
  self.len = length + 1 | 0;
}
function _M0FPB36string__contains__code__unit__scalar(str, start, end, code) {
  let _tmp = start;
  while (true) {
    const i = _tmp;
    if (i < end) {
      if (str.charCodeAt(i) === code) {
        return true;
      }
      _tmp = i + 1 | 0;
      continue;
    } else {
      break;
    }
  }
  return false;
}
function _M0FPB28string__contains__code__unit(str, start, end, code) {
  return _M0FPB36string__contains__code__unit__scalar(str, start, end, code);
}
function _M0MPC16string10StringView20contains__code__unit(self, code) {
  return _M0FPB28string__contains__code__unit(self.str, self.start, self.end, code);
}
function _M0MPC16string10StringView8contains(self, str) {
  const _bind = str.end - str.start | 0;
  switch (_bind) {
    case 0: {
      return true;
    }
    case 1: {
      return _M0MPC16string10StringView20contains__code__unit(self, str.str.charCodeAt(str.start));
    }
    default: {
      const _bind$2 = _M0MPC16string10StringView4find(self, str);
      return !(_bind$2 === undefined);
    }
  }
}
function _M0MPC16string6String8contains(self, str) {
  return _M0MPC16string10StringView8contains(new _M0TPC16string10StringView(self, 0, self.length), str);
}
function _M0MPC16string6String4iter(self) {
  const len = self.length;
  const index = new _M0TPB8MutLocalGiE(0);
  return _M0MPB4Iter4IterGcE(() => {
    if (index.val < len) {
      const c1 = self.charCodeAt(index.val);
      if (c1 >= 55296 && c1 <= 56319 && (index.val + 1 | 0) < len) {
        const c2 = self.charCodeAt(index.val + 1 | 0);
        if (c2 >= 56320 && c2 <= 57343) {
          const c = _M0FPB32code__point__of__surrogate__pair(c1, c2);
          index.val = index.val + 2 | 0;
          return c;
        }
      }
      index.val = index.val + 1 | 0;
      return c1;
    } else {
      return -1;
    }
  }, undefined);
}
function _M0MPB4Iter3mapGRPC16string10StringViewsE(self, f) {
  return new _M0TPB4IterGsE(() => {
    const _bind = _M0MPB4Iter4nextGUsRPC14json4JsonEE(self);
    if (_bind === undefined) {
      return undefined;
    } else {
      const _Some = _bind;
      const _x = _Some;
      return f(_x);
    }
  }, self.size_hint);
}
function _M0MPB4Iter3mapGcRPC16string10StringViewE(self, f) {
  return new _M0TPB4IterGRPC16string10StringViewE(() => {
    const _bind = _M0MPB4Iter4nextGcE(self);
    if (_bind === -1) {
      return undefined;
    } else {
      const _Some = _bind;
      const _x = _Some;
      return f(_x);
    }
  }, self.size_hint);
}
function _M0IPC14char4CharPB4Show10to__string(self) {
  return String.fromCodePoint(self);
}
function _M0MPC16string10StringView5split(self, sep) {
  const sep_len = sep.end - sep.start | 0;
  if (sep_len === 0) {
    return _M0MPB4Iter3mapGcRPC16string10StringViewE(_M0MPC16string10StringView4iter(self), (c) => {
      const _bind = _M0IPC14char4CharPB4Show10to__string(c);
      return new _M0TPC16string10StringView(_bind, 0, _bind.length);
    });
  }
  const remaining = new _M0TPB8MutLocalGORPC16string10StringViewE(self);
  return _M0MPB4Iter4IterGUsRPC14json4JsonEE(() => {
    const _bind = remaining.val;
    if (_bind === undefined) {
      return undefined;
    } else {
      const _Some = _bind;
      const _view = _Some;
      const _bind$2 = _M0MPC16string10StringView4find(_view, sep);
      if (_bind$2 === undefined) {
        remaining.val = undefined;
        return _view;
      } else {
        const _Some$2 = _bind$2;
        const _end = _Some$2;
        remaining.val = _M0MPC16string10StringView12unsafe__view(_view, _end + sep_len | 0, _view.end - _view.start | 0);
        return _M0MPC16string10StringView12unsafe__view(_view, 0, _end);
      }
    }
  }, undefined);
}
function _M0MPC16string6String5split(self, sep) {
  return _M0MPC16string10StringView5split(new _M0TPC16string10StringView(self, 0, self.length), sep);
}
function _M0MPB4Iter9to__arrayGsE(self) {
  const _bind = self.size_hint;
  let result;
  if (_bind === undefined) {
    result = new _M0TPB5ArrayGsE([], 0);
  } else {
    const _Some = _bind;
    const _n = _Some;
    result = _M0MPC15array5Array13Array_2einnerGsE(_n);
  }
  while (true) {
    const _bind$2 = _M0MPB4Iter4nextGUsRPC14json4JsonEE(self);
    if (_bind$2 === undefined) {
      break;
    } else {
      const _Some = _bind$2;
      const _x = _Some;
      _M0MPC15array5Array4pushGRP416AlexenderSokolov12moonmetamath3src4core11MMStepEventE(result, _x);
      continue;
    }
  }
  return result;
}
function _M0MPC16string10StringView3get(self, idx) {
  return idx >= 0 && idx < (self.end - self.start | 0) ? self.str.charCodeAt(self.start + idx | 0) : -1;
}
function _M0MPC16string10StringView9get__char(self, idx) {
  if (idx >= 0 && idx < (self.end - self.start | 0)) {
    const c = self.str.charCodeAt(self.start + idx | 0);
    if (c >= 55296 && c <= 56319) {
      if ((idx + 1 | 0) < (self.end - self.start | 0)) {
        const next = self.str.charCodeAt(self.start + (idx + 1 | 0) | 0);
        return next >= 56320 && next <= 57343 ? _M0FPB32code__point__of__surrogate__pair(c, next) : -1;
      } else {
        return -1;
      }
    } else {
      return c >= 56320 && c <= 57343 ? -1 : c;
    }
  } else {
    return -1;
  }
}
function _M0IPC16string6StringPB12ToStringView16to__string__view(self) {
  return new _M0TPC16string10StringView(self, 0, self.length);
}
function _M0FPB19join__string__viewsGsE(parts, separator) {
  if ((parts.end - parts.start | 0) === 0) {
    return "";
  } else {
    if ((parts.end - parts.start | 0) === 1) {
      const _one = parts.buf[parts.start];
      return _M0MPC16string10StringView9to__owned(_M0IPC16string6StringPB12ToStringView16to__string__view(_one));
    } else {
      const _first = parts.buf[parts.start];
      const _x_buf = parts.buf;
      const _x_start = 1 + parts.start | 0;
      const _x_end = parts.end;
      const separator$2 = _M0MPC16string10StringView9to__owned(separator);
      let result = _M0MPC16string10StringView9to__owned(_M0IPC16string6StringPB12ToStringView16to__string__view(_first));
      const _bind = _x_end - _x_start | 0;
      let _tmp = 0;
      while (true) {
        const _ = _tmp;
        if (_ < _bind) {
          const part = _x_buf[_x_start + _ | 0];
          result = `${result}${separator$2}`;
          result = `${result}${_M0MPC16string10StringView9to__owned(_M0IPC16string6StringPB12ToStringView16to__string__view(part))}`;
          _tmp = _ + 1 | 0;
          continue;
        } else {
          break;
        }
      }
      return result;
    }
  }
}
function _M0IPC16string6StringPB7Compare7compare(self, other) {
  const len = self.length;
  const _bind = $compare_int(len, other.length);
  if (_bind === 0) {
    let _tmp = 0;
    while (true) {
      const i = _tmp;
      if (i < len) {
        const x = self.charCodeAt(i);
        const y = other.charCodeAt(i);
        if (x !== y) {
          return x < y ? -1 : 1;
        }
        _tmp = i + 1 | 0;
        continue;
      } else {
        break;
      }
    }
    return 0;
  } else {
    return _bind;
  }
}
function _M0IPC13int3IntPB4Show10to__string(self) {
  return _M0MPC13int3Int18to__string_2einner(self, 10);
}
function _M0MPB6Result3mapGRPC14json4JsonRP416AlexenderSokolov12moonmetamath3src4core7MMErrorURPC14json4JsonRPC14json4JsonRPB5ArrayGRP416AlexenderSokolov12moonmetamath3src4core7MMErrorEEE(self, f) {
  if (self.$tag === 1) {
    const _Ok = self;
    const _value = _Ok._0;
    return new _M0DTPB6ResultGURPC14json4JsonRPC14json4JsonRPB5ArrayGRP416AlexenderSokolov12moonmetamath3src4core7MMErrorEERP416AlexenderSokolov12moonmetamath3src4core7MMErrorE2Ok(f(_value));
  } else {
    const _Err = self;
    const _err = _Err._0;
    return new _M0DTPB6ResultGURPC14json4JsonRPC14json4JsonRPB5ArrayGRP416AlexenderSokolov12moonmetamath3src4core7MMErrorEERP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(_err);
  }
}
function _M0IPB6ResultPB2Eq5equalGiRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE(self, other) {
  if (self.$tag === 1) {
    const _Ok = self;
    const _x = _Ok._0;
    if (other.$tag === 1) {
      const _Ok$2 = other;
      const _y = _Ok$2._0;
      return _x === _y;
    } else {
      return false;
    }
  } else {
    const _Err = self;
    const _x = _Err._0;
    if (other.$tag === 0) {
      const _Err$2 = other;
      const _y = _Err$2._0;
      return _M0IP416AlexenderSokolov12moonmetamath3src4core7MMErrorPB2Eq5equal(_x, _y);
    } else {
      return false;
    }
  }
}
function _M0MPC15array9ArrayView6searchGsE(self, value) {
  const _bind = self.end - self.start | 0;
  let _tmp = 0;
  while (true) {
    const i = _tmp;
    if (i < _bind) {
      const x = self.buf[self.start + i | 0];
      if (x === value) {
        return i;
      }
      _tmp = i + 1 | 0;
      continue;
    } else {
      return undefined;
    }
  }
}
function _M0MPC15array9ArrayView6searchGRPB9ArrayViewGsEE(self, value) {
  const _bind = self.end - self.start | 0;
  let _tmp = 0;
  while (true) {
    const i = _tmp;
    if (i < _bind) {
      const x = self.buf[self.start + i | 0];
      if (_M0IPC15array9ArrayViewPB2Eq5equalGsE(x, value)) {
        return i;
      }
      _tmp = i + 1 | 0;
      continue;
    } else {
      return undefined;
    }
  }
}
function _M0MPC15array5Array20unsafe__make__uninitGRP416AlexenderSokolov12moonmetamath3src4core11MMStepEventE(len) {
  return new _M0TPB5ArrayGRP416AlexenderSokolov12moonmetamath3src4core11MMStepEventE(new Array(len), len);
}
function _M0MPC15array5Array20unsafe__make__uninitGiE(len) {
  return new _M0TPB5ArrayGiE(new Array(len), len);
}
function _M0MPC15array9ArrayView4joinGsE(self, separator) {
  return _M0FPB19join__string__viewsGsE(self, separator);
}
function _M0IPC16option6OptionPB2Eq5equalGsE(self, other) {
  if (self === undefined) {
    return other === undefined;
  } else {
    const _Some = self;
    const _x = _Some;
    if (other === undefined) {
      return false;
    } else {
      const _Some$2 = other;
      const _y = _Some$2;
      return _x === _y;
    }
  }
}
function _M0IPC16option6OptionPB2Eq5equalGRPC14json4JsonE(self, other) {
  if (self === undefined) {
    return other === undefined;
  } else {
    const _Some = self;
    const _x = _Some;
    if (other === undefined) {
      return false;
    } else {
      const _Some$2 = other;
      const _y = _Some$2;
      return _M0IPC14json4JsonPB2Eq5equal(_x, _y);
    }
  }
}
function _M0MPC16option6Option10unwrap__orGcE(self, default$$) {
  if (self === -1) {
    return default$$;
  } else {
    const _Some = self;
    const _t = _Some;
    return _t;
  }
}
function _M0MPC16option6Option10unwrap__orGiE(self, default$$) {
  if (self === undefined) {
    return default$$;
  } else {
    const _Some = self;
    const _t = _Some;
    return _t;
  }
}
function _M0MPC16option6Option10unwrap__orGRPC14json4JsonE(self, default$$) {
  if (self === undefined) {
    return default$$;
  } else {
    const _Some = self;
    const _t = _Some;
    return _t;
  }
}
function _M0MPC16option6Option3mapGisE(self, f) {
  if (self === undefined) {
    return undefined;
  } else {
    const _Some = self;
    const _t = _Some;
    return f(_t);
  }
}
function _M0MPC16option6Option3mapGRP416AlexenderSokolov12moonmetamath3src4core18RepairStackSummaryRPC14json4JsonE(self, f) {
  if (self === undefined) {
    return undefined;
  } else {
    const _Some = self;
    const _t = _Some;
    return f(_t);
  }
}
function _M0MPC16option6Option3mapGRP416AlexenderSokolov12moonmetamath3src4core16RepairObligationsE(self, f) {
  if (self === undefined) {
    return undefined;
  } else {
    const _Some = self;
    const _t = _Some;
    return f(_t);
  }
}
function _M0MPC16option6Option3mapGRPC16string10StringViewsE(self, f) {
  if (self === undefined) {
    return undefined;
  } else {
    const _Some = self;
    const _t = _Some;
    return f(_t);
  }
}
function _M0MPC16option6Option3mapGiRPB5ArrayGsEE(self, f) {
  if (self === undefined) {
    return undefined;
  } else {
    const _Some = self;
    const _t = _Some;
    return f(_t);
  }
}
function _M0MPC16option6Option3mapGUsiERP416AlexenderSokolov12moonmetamath3src4core14MMPairedRepairE(self, f) {
  if (self === undefined) {
    return undefined;
  } else {
    const _Some = self;
    const _t = _Some;
    return f(_t);
  }
}
function _M0MPC16option6Option3mapGRP416AlexenderSokolov12moonmetamath3src4core15MMRepairAttemptRPC14json4JsonE(self, f) {
  if (self === undefined) {
    return undefined;
  } else {
    const _Some = self;
    const _t = _Some;
    return f(_t);
  }
}
function _M0MPC16option6Option7map__orGRP416AlexenderSokolov12moonmetamath3src4core15MMRepairAttemptOsE(self, default$$, f) {
  if (self === undefined) {
    return default$$;
  } else {
    const _Some = self;
    const _x = _Some;
    return f(_x);
  }
}
function _M0MPC15array5Array31unsafe__make__and__blit_2einnerGsE(src, allocate_len, len, src_offset, dst_offset) {
  return new _M0TPB5ArrayGsE(_M0MPB18UninitializedArray23make__and__blit_2einnerGRP416AlexenderSokolov12moonmetamath3src4core11MMStepEventE(src, allocate_len, len, src_offset, dst_offset), allocate_len);
}
function _M0MPC15array9ArrayView9to__ownedGsE(self) {
  const len = self.end - self.start | 0;
  return len === 0 ? new _M0TPB5ArrayGsE([], 0) : _M0MPC15array5Array31unsafe__make__and__blit_2einnerGsE(self.buf, len, len, self.start, 0);
}
function _M0FPB21calc__grow__threshold(capacity) {
  return (Math.imul(capacity / 16 | 0, 13) | 0) + ((Math.imul(capacity % 16 | 0, 13) | 0) / 16 | 0) | 0;
}
function _M0MPC13int3Int20next__power__of__two(self) {
  if (self >= 0) {
    if (self <= 1) {
      return 1;
    }
    if (self > 1073741824) {
      return 1073741824;
    }
    return (2147483647 >> (Math.clz32(self - 1 | 0) - 1 | 0)) + 1 | 0;
  } else {
    return $panic();
  }
}
function _M0FPB8new__mapGsRPB5ArrayGRPB5ArrayGsEEE(capacity) {
  const capacity$2 = _M0MPC13int3Int20next__power__of__two(capacity);
  const _bind = capacity$2 - 1 | 0;
  const _bind$2 = _M0FPB21calc__grow__threshold(capacity$2);
  const _bind$3 = $make_array_len_and_init(capacity$2, undefined);
  const _bind$4 = undefined;
  return new _M0TPB3MapGsRPB5ArrayGRPB5ArrayGsEEE(_bind$3, 0, capacity$2, _bind, _bind$2, _bind$4, -1);
}
function _M0FPB8new__mapGsiE(capacity) {
  const capacity$2 = _M0MPC13int3Int20next__power__of__two(capacity);
  const _bind = capacity$2 - 1 | 0;
  const _bind$2 = _M0FPB21calc__grow__threshold(capacity$2);
  const _bind$3 = $make_array_len_and_init(capacity$2, undefined);
  const _bind$4 = undefined;
  return new _M0TPB3MapGsiE(_bind$3, 0, capacity$2, _bind, _bind$2, _bind$4, -1);
}
function _M0FPB8new__mapGsbE(capacity) {
  const capacity$2 = _M0MPC13int3Int20next__power__of__two(capacity);
  const _bind = capacity$2 - 1 | 0;
  const _bind$2 = _M0FPB21calc__grow__threshold(capacity$2);
  const _bind$3 = $make_array_len_and_init(capacity$2, undefined);
  const _bind$4 = undefined;
  return new _M0TPB3MapGsbE(_bind$3, 0, capacity$2, _bind, _bind$2, _bind$4, -1);
}
function _M0FPB8new__mapGUssEbE(capacity) {
  const capacity$2 = _M0MPC13int3Int20next__power__of__two(capacity);
  const _bind = capacity$2 - 1 | 0;
  const _bind$2 = _M0FPB21calc__grow__threshold(capacity$2);
  const _bind$3 = $make_array_len_and_init(capacity$2, undefined);
  const _bind$4 = undefined;
  return new _M0TPB3MapGUssEbE(_bind$3, 0, capacity$2, _bind, _bind$2, _bind$4, -1);
}
function _M0FPB21capacity__for__length(length) {
  if (length <= _M0FPB21calc__grow__threshold(1073741824)) {
    let capacity = _M0MPC13int3Int20next__power__of__two(length);
    if (length > _M0FPB21calc__grow__threshold(capacity)) {
      capacity = Math.imul(capacity, 2) | 0;
    }
    return capacity;
  } else {
    return $panic("Map capacity overflow");
  }
}
function _M0MPB3Map20add__entry__to__tailGsRPB5ArrayGRPB5ArrayGsEEE(self, idx, entry) {
  const _bind = self.tail;
  if (_bind === -1) {
    self.head = entry;
  } else {
    const _tmp = self.entries;
    const _p = _bind >>> 0 < _tmp.length ? _tmp[_bind] : $oob();
    let _tmp$2;
    if (_p === undefined) {
      _tmp$2 = $panic();
    } else {
      const _p$2 = _p;
      _tmp$2 = _p$2;
    }
    _tmp$2.next = entry;
  }
  self.tail = idx;
  self.entries[idx] = entry;
  self.size = self.size + 1 | 0;
}
function _M0MPB3Map20add__entry__to__tailGsiE(self, idx, entry) {
  const _bind = self.tail;
  if (_bind === -1) {
    self.head = entry;
  } else {
    const _tmp = self.entries;
    const _p = _bind >>> 0 < _tmp.length ? _tmp[_bind] : $oob();
    let _tmp$2;
    if (_p === undefined) {
      _tmp$2 = $panic();
    } else {
      const _p$2 = _p;
      _tmp$2 = _p$2;
    }
    _tmp$2.next = entry;
  }
  self.tail = idx;
  self.entries[idx] = entry;
  self.size = self.size + 1 | 0;
}
function _M0MPB3Map20add__entry__to__tailGsbE(self, idx, entry) {
  const _bind = self.tail;
  if (_bind === -1) {
    self.head = entry;
  } else {
    const _tmp = self.entries;
    const _p = _bind >>> 0 < _tmp.length ? _tmp[_bind] : $oob();
    let _tmp$2;
    if (_p === undefined) {
      _tmp$2 = $panic();
    } else {
      const _p$2 = _p;
      _tmp$2 = _p$2;
    }
    _tmp$2.next = entry;
  }
  self.tail = idx;
  self.entries[idx] = entry;
  self.size = self.size + 1 | 0;
}
function _M0MPB3Map20add__entry__to__tailGUssEbE(self, idx, entry) {
  const _bind = self.tail;
  if (_bind === -1) {
    self.head = entry;
  } else {
    const _tmp = self.entries;
    const _p = _bind >>> 0 < _tmp.length ? _tmp[_bind] : $oob();
    let _tmp$2;
    if (_p === undefined) {
      _tmp$2 = $panic();
    } else {
      const _p$2 = _p;
      _tmp$2 = _p$2;
    }
    _tmp$2.next = entry;
  }
  self.tail = idx;
  self.entries[idx] = entry;
  self.size = self.size + 1 | 0;
}
function _M0MPB3Map10set__entryGsRPB5ArrayGRPB5ArrayGsEEE(self, entry, new_idx) {
  const _bind = entry.next;
  if (_bind === undefined) {
    self.tail = new_idx;
  } else {
    const _Some = _bind;
    const _next = _Some;
    _next.prev = new_idx;
  }
  self.entries[new_idx] = entry;
}
function _M0MPB3Map10set__entryGsiE(self, entry, new_idx) {
  const _bind = entry.next;
  if (_bind === undefined) {
    self.tail = new_idx;
  } else {
    const _Some = _bind;
    const _next = _Some;
    _next.prev = new_idx;
  }
  self.entries[new_idx] = entry;
}
function _M0MPB3Map10set__entryGsbE(self, entry, new_idx) {
  const _bind = entry.next;
  if (_bind === undefined) {
    self.tail = new_idx;
  } else {
    const _Some = _bind;
    const _next = _Some;
    _next.prev = new_idx;
  }
  self.entries[new_idx] = entry;
}
function _M0MPB3Map10set__entryGUssEbE(self, entry, new_idx) {
  const _bind = entry.next;
  if (_bind === undefined) {
    self.tail = new_idx;
  } else {
    const _Some = _bind;
    const _next = _Some;
    _next.prev = new_idx;
  }
  self.entries[new_idx] = entry;
}
function _M0MPB3Map10push__awayGsRPB5ArrayGRPB5ArrayGsEEE(self, idx, entry) {
  let _tmp = entry.psl + 1 | 0;
  let _tmp$2 = idx + 1 & self.capacity_mask;
  let _tmp$3 = entry;
  while (true) {
    const psl = _tmp;
    const idx$2 = _tmp$2;
    const entry$2 = _tmp$3;
    const _bind = self.entries[idx$2];
    if (_bind === undefined) {
      entry$2.psl = psl;
      _M0MPB3Map10set__entryGsRPB5ArrayGRPB5ArrayGsEEE(self, entry$2, idx$2);
      return;
    } else {
      const _Some = _bind;
      const _curr_entry = _Some;
      if (psl > _curr_entry.psl) {
        entry$2.psl = psl;
        _M0MPB3Map10set__entryGsRPB5ArrayGRPB5ArrayGsEEE(self, entry$2, idx$2);
        _tmp = _curr_entry.psl + 1 | 0;
        _tmp$2 = idx$2 + 1 & self.capacity_mask;
        _tmp$3 = _curr_entry;
        continue;
      } else {
        _tmp = psl + 1 | 0;
        _tmp$2 = idx$2 + 1 & self.capacity_mask;
        continue;
      }
    }
  }
}
function _M0MPB3Map10push__awayGsiE(self, idx, entry) {
  let _tmp = entry.psl + 1 | 0;
  let _tmp$2 = idx + 1 & self.capacity_mask;
  let _tmp$3 = entry;
  while (true) {
    const psl = _tmp;
    const idx$2 = _tmp$2;
    const entry$2 = _tmp$3;
    const _bind = self.entries[idx$2];
    if (_bind === undefined) {
      entry$2.psl = psl;
      _M0MPB3Map10set__entryGsiE(self, entry$2, idx$2);
      return;
    } else {
      const _Some = _bind;
      const _curr_entry = _Some;
      if (psl > _curr_entry.psl) {
        entry$2.psl = psl;
        _M0MPB3Map10set__entryGsiE(self, entry$2, idx$2);
        _tmp = _curr_entry.psl + 1 | 0;
        _tmp$2 = idx$2 + 1 & self.capacity_mask;
        _tmp$3 = _curr_entry;
        continue;
      } else {
        _tmp = psl + 1 | 0;
        _tmp$2 = idx$2 + 1 & self.capacity_mask;
        continue;
      }
    }
  }
}
function _M0MPB3Map10push__awayGsbE(self, idx, entry) {
  let _tmp = entry.psl + 1 | 0;
  let _tmp$2 = idx + 1 & self.capacity_mask;
  let _tmp$3 = entry;
  while (true) {
    const psl = _tmp;
    const idx$2 = _tmp$2;
    const entry$2 = _tmp$3;
    const _bind = self.entries[idx$2];
    if (_bind === undefined) {
      entry$2.psl = psl;
      _M0MPB3Map10set__entryGsbE(self, entry$2, idx$2);
      return;
    } else {
      const _Some = _bind;
      const _curr_entry = _Some;
      if (psl > _curr_entry.psl) {
        entry$2.psl = psl;
        _M0MPB3Map10set__entryGsbE(self, entry$2, idx$2);
        _tmp = _curr_entry.psl + 1 | 0;
        _tmp$2 = idx$2 + 1 & self.capacity_mask;
        _tmp$3 = _curr_entry;
        continue;
      } else {
        _tmp = psl + 1 | 0;
        _tmp$2 = idx$2 + 1 & self.capacity_mask;
        continue;
      }
    }
  }
}
function _M0MPB3Map10push__awayGUssEbE(self, idx, entry) {
  let _tmp = entry.psl + 1 | 0;
  let _tmp$2 = idx + 1 & self.capacity_mask;
  let _tmp$3 = entry;
  while (true) {
    const psl = _tmp;
    const idx$2 = _tmp$2;
    const entry$2 = _tmp$3;
    const _bind = self.entries[idx$2];
    if (_bind === undefined) {
      entry$2.psl = psl;
      _M0MPB3Map10set__entryGUssEbE(self, entry$2, idx$2);
      return;
    } else {
      const _Some = _bind;
      const _curr_entry = _Some;
      if (psl > _curr_entry.psl) {
        entry$2.psl = psl;
        _M0MPB3Map10set__entryGUssEbE(self, entry$2, idx$2);
        _tmp = _curr_entry.psl + 1 | 0;
        _tmp$2 = idx$2 + 1 & self.capacity_mask;
        _tmp$3 = _curr_entry;
        continue;
      } else {
        _tmp = psl + 1 | 0;
        _tmp$2 = idx$2 + 1 & self.capacity_mask;
        continue;
      }
    }
  }
}
function _M0MPB3Map20rehash__place__entryGsRPB5ArrayGRPB5ArrayGsEEE(self, outer) {
  const hash = outer.hash;
  let _tmp = 0;
  let _tmp$2 = hash & self.capacity_mask;
  while (true) {
    const psl = _tmp;
    const idx = _tmp$2;
    const _bind = self.entries[idx];
    if (_bind === undefined) {
      outer.psl = psl;
      outer.prev = self.tail;
      _M0MPB3Map20add__entry__to__tailGsRPB5ArrayGRPB5ArrayGsEEE(self, idx, outer);
      return undefined;
    } else {
      const _Some = _bind;
      const _curr = _Some;
      if (psl > _curr.psl) {
        _M0MPB3Map10push__awayGsRPB5ArrayGRPB5ArrayGsEEE(self, idx, _curr);
        outer.psl = psl;
        outer.prev = self.tail;
        _M0MPB3Map20add__entry__to__tailGsRPB5ArrayGRPB5ArrayGsEEE(self, idx, outer);
        return undefined;
      } else {
        _tmp = psl + 1 | 0;
        _tmp$2 = idx + 1 & self.capacity_mask;
        continue;
      }
    }
  }
}
function _M0MPB3Map20rehash__place__entryGsiE(self, outer) {
  const hash = outer.hash;
  let _tmp = 0;
  let _tmp$2 = hash & self.capacity_mask;
  while (true) {
    const psl = _tmp;
    const idx = _tmp$2;
    const _bind = self.entries[idx];
    if (_bind === undefined) {
      outer.psl = psl;
      outer.prev = self.tail;
      _M0MPB3Map20add__entry__to__tailGsiE(self, idx, outer);
      return undefined;
    } else {
      const _Some = _bind;
      const _curr = _Some;
      if (psl > _curr.psl) {
        _M0MPB3Map10push__awayGsiE(self, idx, _curr);
        outer.psl = psl;
        outer.prev = self.tail;
        _M0MPB3Map20add__entry__to__tailGsiE(self, idx, outer);
        return undefined;
      } else {
        _tmp = psl + 1 | 0;
        _tmp$2 = idx + 1 & self.capacity_mask;
        continue;
      }
    }
  }
}
function _M0MPB3Map20rehash__place__entryGsbE(self, outer) {
  const hash = outer.hash;
  let _tmp = 0;
  let _tmp$2 = hash & self.capacity_mask;
  while (true) {
    const psl = _tmp;
    const idx = _tmp$2;
    const _bind = self.entries[idx];
    if (_bind === undefined) {
      outer.psl = psl;
      outer.prev = self.tail;
      _M0MPB3Map20add__entry__to__tailGsbE(self, idx, outer);
      return undefined;
    } else {
      const _Some = _bind;
      const _curr = _Some;
      if (psl > _curr.psl) {
        _M0MPB3Map10push__awayGsbE(self, idx, _curr);
        outer.psl = psl;
        outer.prev = self.tail;
        _M0MPB3Map20add__entry__to__tailGsbE(self, idx, outer);
        return undefined;
      } else {
        _tmp = psl + 1 | 0;
        _tmp$2 = idx + 1 & self.capacity_mask;
        continue;
      }
    }
  }
}
function _M0MPB3Map20rehash__place__entryGUssEbE(self, outer) {
  const hash = outer.hash;
  let _tmp = 0;
  let _tmp$2 = hash & self.capacity_mask;
  while (true) {
    const psl = _tmp;
    const idx = _tmp$2;
    const _bind = self.entries[idx];
    if (_bind === undefined) {
      outer.psl = psl;
      outer.prev = self.tail;
      _M0MPB3Map20add__entry__to__tailGUssEbE(self, idx, outer);
      return undefined;
    } else {
      const _Some = _bind;
      const _curr = _Some;
      if (psl > _curr.psl) {
        _M0MPB3Map10push__awayGUssEbE(self, idx, _curr);
        outer.psl = psl;
        outer.prev = self.tail;
        _M0MPB3Map20add__entry__to__tailGUssEbE(self, idx, outer);
        return undefined;
      } else {
        _tmp = psl + 1 | 0;
        _tmp$2 = idx + 1 & self.capacity_mask;
        continue;
      }
    }
  }
}
function _M0MPB3Map4growGsRPB5ArrayGRPB5ArrayGsEEE(self) {
  const old_head = self.head;
  const new_capacity = self.capacity << 1;
  self.entries = $make_array_len_and_init(new_capacity, undefined);
  self.capacity = new_capacity;
  self.capacity_mask = new_capacity - 1 | 0;
  self.grow_at = _M0FPB21calc__grow__threshold(self.capacity);
  self.size = 0;
  self.head = undefined;
  self.tail = -1;
  let _tmp = old_head;
  while (true) {
    const x = _tmp;
    if (x === undefined) {
      return;
    } else {
      const _Some = x;
      const _e = _Some;
      const next_in_chain = _e.next;
      _e.next = undefined;
      _M0MPB3Map20rehash__place__entryGsRPB5ArrayGRPB5ArrayGsEEE(self, _e);
      _tmp = next_in_chain;
      continue;
    }
  }
}
function _M0MPB3Map4growGsiE(self) {
  const old_head = self.head;
  const new_capacity = self.capacity << 1;
  self.entries = $make_array_len_and_init(new_capacity, undefined);
  self.capacity = new_capacity;
  self.capacity_mask = new_capacity - 1 | 0;
  self.grow_at = _M0FPB21calc__grow__threshold(self.capacity);
  self.size = 0;
  self.head = undefined;
  self.tail = -1;
  let _tmp = old_head;
  while (true) {
    const x = _tmp;
    if (x === undefined) {
      return;
    } else {
      const _Some = x;
      const _e = _Some;
      const next_in_chain = _e.next;
      _e.next = undefined;
      _M0MPB3Map20rehash__place__entryGsiE(self, _e);
      _tmp = next_in_chain;
      continue;
    }
  }
}
function _M0MPB3Map4growGsbE(self) {
  const old_head = self.head;
  const new_capacity = self.capacity << 1;
  self.entries = $make_array_len_and_init(new_capacity, undefined);
  self.capacity = new_capacity;
  self.capacity_mask = new_capacity - 1 | 0;
  self.grow_at = _M0FPB21calc__grow__threshold(self.capacity);
  self.size = 0;
  self.head = undefined;
  self.tail = -1;
  let _tmp = old_head;
  while (true) {
    const x = _tmp;
    if (x === undefined) {
      return;
    } else {
      const _Some = x;
      const _e = _Some;
      const next_in_chain = _e.next;
      _e.next = undefined;
      _M0MPB3Map20rehash__place__entryGsbE(self, _e);
      _tmp = next_in_chain;
      continue;
    }
  }
}
function _M0MPB3Map4growGUssEbE(self) {
  const old_head = self.head;
  const new_capacity = self.capacity << 1;
  self.entries = $make_array_len_and_init(new_capacity, undefined);
  self.capacity = new_capacity;
  self.capacity_mask = new_capacity - 1 | 0;
  self.grow_at = _M0FPB21calc__grow__threshold(self.capacity);
  self.size = 0;
  self.head = undefined;
  self.tail = -1;
  let _tmp = old_head;
  while (true) {
    const x = _tmp;
    if (x === undefined) {
      return;
    } else {
      const _Some = x;
      const _e = _Some;
      const next_in_chain = _e.next;
      _e.next = undefined;
      _M0MPB3Map20rehash__place__entryGUssEbE(self, _e);
      _tmp = next_in_chain;
      continue;
    }
  }
}
function _M0MPB3Map15set__with__hashGsRPB5ArrayGRPB5ArrayGsEEE(self, key, value, hash) {
  let _tmp = 0;
  let _tmp$2 = hash & self.capacity_mask;
  while (true) {
    const psl = _tmp;
    const idx = _tmp$2;
    const _bind = self.entries[idx];
    if (_bind === undefined) {
      if (self.size >= self.grow_at) {
        _M0MPB3Map4growGsRPB5ArrayGRPB5ArrayGsEEE(self);
        _tmp = 0;
        _tmp$2 = hash & self.capacity_mask;
        continue;
      }
      const _bind$2 = self.tail;
      const _bind$3 = undefined;
      const entry = new _M0TPB5EntryGsRPB5ArrayGRPB5ArrayGsEEE(_bind$2, _bind$3, psl, hash, key, value);
      _M0MPB3Map20add__entry__to__tailGsRPB5ArrayGRPB5ArrayGsEEE(self, idx, entry);
      return undefined;
    } else {
      const _Some = _bind;
      const _curr_entry = _Some;
      if (_curr_entry.hash === hash && _curr_entry.key === key) {
        _curr_entry.value = value;
        return undefined;
      }
      if (psl > _curr_entry.psl) {
        if (self.size >= self.grow_at) {
          _M0MPB3Map4growGsRPB5ArrayGRPB5ArrayGsEEE(self);
          _tmp = 0;
          _tmp$2 = hash & self.capacity_mask;
          continue;
        }
        _M0MPB3Map10push__awayGsRPB5ArrayGRPB5ArrayGsEEE(self, idx, _curr_entry);
        const _bind$2 = self.tail;
        const _bind$3 = undefined;
        const entry = new _M0TPB5EntryGsRPB5ArrayGRPB5ArrayGsEEE(_bind$2, _bind$3, psl, hash, key, value);
        _M0MPB3Map20add__entry__to__tailGsRPB5ArrayGRPB5ArrayGsEEE(self, idx, entry);
        return undefined;
      }
      _tmp = psl + 1 | 0;
      _tmp$2 = idx + 1 & self.capacity_mask;
      continue;
    }
  }
}
function _M0MPB3Map15set__with__hashGsiE(self, key, value, hash) {
  let _tmp = 0;
  let _tmp$2 = hash & self.capacity_mask;
  while (true) {
    const psl = _tmp;
    const idx = _tmp$2;
    const _bind = self.entries[idx];
    if (_bind === undefined) {
      if (self.size >= self.grow_at) {
        _M0MPB3Map4growGsiE(self);
        _tmp = 0;
        _tmp$2 = hash & self.capacity_mask;
        continue;
      }
      const _bind$2 = self.tail;
      const _bind$3 = undefined;
      const entry = new _M0TPB5EntryGsiE(_bind$2, _bind$3, psl, hash, key, value);
      _M0MPB3Map20add__entry__to__tailGsiE(self, idx, entry);
      return undefined;
    } else {
      const _Some = _bind;
      const _curr_entry = _Some;
      if (_curr_entry.hash === hash && _curr_entry.key === key) {
        _curr_entry.value = value;
        return undefined;
      }
      if (psl > _curr_entry.psl) {
        if (self.size >= self.grow_at) {
          _M0MPB3Map4growGsiE(self);
          _tmp = 0;
          _tmp$2 = hash & self.capacity_mask;
          continue;
        }
        _M0MPB3Map10push__awayGsiE(self, idx, _curr_entry);
        const _bind$2 = self.tail;
        const _bind$3 = undefined;
        const entry = new _M0TPB5EntryGsiE(_bind$2, _bind$3, psl, hash, key, value);
        _M0MPB3Map20add__entry__to__tailGsiE(self, idx, entry);
        return undefined;
      }
      _tmp = psl + 1 | 0;
      _tmp$2 = idx + 1 & self.capacity_mask;
      continue;
    }
  }
}
function _M0MPB3Map15set__with__hashGsRPC14json4JsonE(self, key, value, hash) {
  let _tmp = 0;
  let _tmp$2 = hash & self.capacity_mask;
  while (true) {
    const psl = _tmp;
    const idx = _tmp$2;
    const _bind = self.entries[idx];
    if (_bind === undefined) {
      if (self.size >= self.grow_at) {
        _M0MPB3Map4growGsRPB5ArrayGRPB5ArrayGsEEE(self);
        _tmp = 0;
        _tmp$2 = hash & self.capacity_mask;
        continue;
      }
      const _bind$2 = self.tail;
      const _bind$3 = undefined;
      const entry = new _M0TPB5EntryGsRPC14json4JsonE(_bind$2, _bind$3, psl, hash, key, value);
      _M0MPB3Map20add__entry__to__tailGsRPB5ArrayGRPB5ArrayGsEEE(self, idx, entry);
      return undefined;
    } else {
      const _Some = _bind;
      const _curr_entry = _Some;
      if (_curr_entry.hash === hash && _curr_entry.key === key) {
        _curr_entry.value = value;
        return undefined;
      }
      if (psl > _curr_entry.psl) {
        if (self.size >= self.grow_at) {
          _M0MPB3Map4growGsRPB5ArrayGRPB5ArrayGsEEE(self);
          _tmp = 0;
          _tmp$2 = hash & self.capacity_mask;
          continue;
        }
        _M0MPB3Map10push__awayGsRPB5ArrayGRPB5ArrayGsEEE(self, idx, _curr_entry);
        const _bind$2 = self.tail;
        const _bind$3 = undefined;
        const entry = new _M0TPB5EntryGsRPC14json4JsonE(_bind$2, _bind$3, psl, hash, key, value);
        _M0MPB3Map20add__entry__to__tailGsRPB5ArrayGRPB5ArrayGsEEE(self, idx, entry);
        return undefined;
      }
      _tmp = psl + 1 | 0;
      _tmp$2 = idx + 1 & self.capacity_mask;
      continue;
    }
  }
}
function _M0MPB3Map15set__with__hashGssE(self, key, value, hash) {
  let _tmp = 0;
  let _tmp$2 = hash & self.capacity_mask;
  while (true) {
    const psl = _tmp;
    const idx = _tmp$2;
    const _bind = self.entries[idx];
    if (_bind === undefined) {
      if (self.size >= self.grow_at) {
        _M0MPB3Map4growGsRPB5ArrayGRPB5ArrayGsEEE(self);
        _tmp = 0;
        _tmp$2 = hash & self.capacity_mask;
        continue;
      }
      const _bind$2 = self.tail;
      const _bind$3 = undefined;
      const entry = new _M0TPB5EntryGssE(_bind$2, _bind$3, psl, hash, key, value);
      _M0MPB3Map20add__entry__to__tailGsRPB5ArrayGRPB5ArrayGsEEE(self, idx, entry);
      return undefined;
    } else {
      const _Some = _bind;
      const _curr_entry = _Some;
      if (_curr_entry.hash === hash && _curr_entry.key === key) {
        _curr_entry.value = value;
        return undefined;
      }
      if (psl > _curr_entry.psl) {
        if (self.size >= self.grow_at) {
          _M0MPB3Map4growGsRPB5ArrayGRPB5ArrayGsEEE(self);
          _tmp = 0;
          _tmp$2 = hash & self.capacity_mask;
          continue;
        }
        _M0MPB3Map10push__awayGsRPB5ArrayGRPB5ArrayGsEEE(self, idx, _curr_entry);
        const _bind$2 = self.tail;
        const _bind$3 = undefined;
        const entry = new _M0TPB5EntryGssE(_bind$2, _bind$3, psl, hash, key, value);
        _M0MPB3Map20add__entry__to__tailGsRPB5ArrayGRPB5ArrayGsEEE(self, idx, entry);
        return undefined;
      }
      _tmp = psl + 1 | 0;
      _tmp$2 = idx + 1 & self.capacity_mask;
      continue;
    }
  }
}
function _M0MPB3Map15set__with__hashGsRPB5ArrayGRP416AlexenderSokolov12moonmetamath3src4core8GoalRuleEE(self, key, value, hash) {
  let _tmp = 0;
  let _tmp$2 = hash & self.capacity_mask;
  while (true) {
    const psl = _tmp;
    const idx = _tmp$2;
    const _bind = self.entries[idx];
    if (_bind === undefined) {
      if (self.size >= self.grow_at) {
        _M0MPB3Map4growGsRPB5ArrayGRPB5ArrayGsEEE(self);
        _tmp = 0;
        _tmp$2 = hash & self.capacity_mask;
        continue;
      }
      const _bind$2 = self.tail;
      const _bind$3 = undefined;
      const entry = new _M0TPB5EntryGsRPB5ArrayGRP416AlexenderSokolov12moonmetamath3src4core8GoalRuleEE(_bind$2, _bind$3, psl, hash, key, value);
      _M0MPB3Map20add__entry__to__tailGsRPB5ArrayGRPB5ArrayGsEEE(self, idx, entry);
      return undefined;
    } else {
      const _Some = _bind;
      const _curr_entry = _Some;
      if (_curr_entry.hash === hash && _curr_entry.key === key) {
        _curr_entry.value = value;
        return undefined;
      }
      if (psl > _curr_entry.psl) {
        if (self.size >= self.grow_at) {
          _M0MPB3Map4growGsRPB5ArrayGRPB5ArrayGsEEE(self);
          _tmp = 0;
          _tmp$2 = hash & self.capacity_mask;
          continue;
        }
        _M0MPB3Map10push__awayGsRPB5ArrayGRPB5ArrayGsEEE(self, idx, _curr_entry);
        const _bind$2 = self.tail;
        const _bind$3 = undefined;
        const entry = new _M0TPB5EntryGsRPB5ArrayGRP416AlexenderSokolov12moonmetamath3src4core8GoalRuleEE(_bind$2, _bind$3, psl, hash, key, value);
        _M0MPB3Map20add__entry__to__tailGsRPB5ArrayGRPB5ArrayGsEEE(self, idx, entry);
        return undefined;
      }
      _tmp = psl + 1 | 0;
      _tmp$2 = idx + 1 & self.capacity_mask;
      continue;
    }
  }
}
function _M0MPB3Map15set__with__hashGsRPB5ArrayGsEE(self, key, value, hash) {
  let _tmp = 0;
  let _tmp$2 = hash & self.capacity_mask;
  while (true) {
    const psl = _tmp;
    const idx = _tmp$2;
    const _bind = self.entries[idx];
    if (_bind === undefined) {
      if (self.size >= self.grow_at) {
        _M0MPB3Map4growGsRPB5ArrayGRPB5ArrayGsEEE(self);
        _tmp = 0;
        _tmp$2 = hash & self.capacity_mask;
        continue;
      }
      const _bind$2 = self.tail;
      const _bind$3 = undefined;
      const entry = new _M0TPB5EntryGsRPB5ArrayGsEE(_bind$2, _bind$3, psl, hash, key, value);
      _M0MPB3Map20add__entry__to__tailGsRPB5ArrayGRPB5ArrayGsEEE(self, idx, entry);
      return undefined;
    } else {
      const _Some = _bind;
      const _curr_entry = _Some;
      if (_curr_entry.hash === hash && _curr_entry.key === key) {
        _curr_entry.value = value;
        return undefined;
      }
      if (psl > _curr_entry.psl) {
        if (self.size >= self.grow_at) {
          _M0MPB3Map4growGsRPB5ArrayGRPB5ArrayGsEEE(self);
          _tmp = 0;
          _tmp$2 = hash & self.capacity_mask;
          continue;
        }
        _M0MPB3Map10push__awayGsRPB5ArrayGRPB5ArrayGsEEE(self, idx, _curr_entry);
        const _bind$2 = self.tail;
        const _bind$3 = undefined;
        const entry = new _M0TPB5EntryGsRPB5ArrayGsEE(_bind$2, _bind$3, psl, hash, key, value);
        _M0MPB3Map20add__entry__to__tailGsRPB5ArrayGRPB5ArrayGsEEE(self, idx, entry);
        return undefined;
      }
      _tmp = psl + 1 | 0;
      _tmp$2 = idx + 1 & self.capacity_mask;
      continue;
    }
  }
}
function _M0MPB3Map15set__with__hashGsbE(self, key, value, hash) {
  let _tmp = 0;
  let _tmp$2 = hash & self.capacity_mask;
  while (true) {
    const psl = _tmp;
    const idx = _tmp$2;
    const _bind = self.entries[idx];
    if (_bind === undefined) {
      if (self.size >= self.grow_at) {
        _M0MPB3Map4growGsbE(self);
        _tmp = 0;
        _tmp$2 = hash & self.capacity_mask;
        continue;
      }
      const _bind$2 = self.tail;
      const _bind$3 = undefined;
      const entry = new _M0TPB5EntryGsbE(_bind$2, _bind$3, psl, hash, key, value);
      _M0MPB3Map20add__entry__to__tailGsbE(self, idx, entry);
      return undefined;
    } else {
      const _Some = _bind;
      const _curr_entry = _Some;
      if (_curr_entry.hash === hash && _curr_entry.key === key) {
        _curr_entry.value = value;
        return undefined;
      }
      if (psl > _curr_entry.psl) {
        if (self.size >= self.grow_at) {
          _M0MPB3Map4growGsbE(self);
          _tmp = 0;
          _tmp$2 = hash & self.capacity_mask;
          continue;
        }
        _M0MPB3Map10push__awayGsbE(self, idx, _curr_entry);
        const _bind$2 = self.tail;
        const _bind$3 = undefined;
        const entry = new _M0TPB5EntryGsbE(_bind$2, _bind$3, psl, hash, key, value);
        _M0MPB3Map20add__entry__to__tailGsbE(self, idx, entry);
        return undefined;
      }
      _tmp = psl + 1 | 0;
      _tmp$2 = idx + 1 & self.capacity_mask;
      continue;
    }
  }
}
function _M0MPB3Map15set__with__hashGsRP416AlexenderSokolov12moonmetamath3src4core10MMDatabaseE(self, key, value, hash) {
  let _tmp = 0;
  let _tmp$2 = hash & self.capacity_mask;
  while (true) {
    const psl = _tmp;
    const idx = _tmp$2;
    const _bind = self.entries[idx];
    if (_bind === undefined) {
      if (self.size >= self.grow_at) {
        _M0MPB3Map4growGsRPB5ArrayGRPB5ArrayGsEEE(self);
        _tmp = 0;
        _tmp$2 = hash & self.capacity_mask;
        continue;
      }
      const _bind$2 = self.tail;
      const _bind$3 = undefined;
      const entry = new _M0TPB5EntryGsRP416AlexenderSokolov12moonmetamath3src4core10MMDatabaseE(_bind$2, _bind$3, psl, hash, key, value);
      _M0MPB3Map20add__entry__to__tailGsRPB5ArrayGRPB5ArrayGsEEE(self, idx, entry);
      return undefined;
    } else {
      const _Some = _bind;
      const _curr_entry = _Some;
      if (_curr_entry.hash === hash && _curr_entry.key === key) {
        _curr_entry.value = value;
        return undefined;
      }
      if (psl > _curr_entry.psl) {
        if (self.size >= self.grow_at) {
          _M0MPB3Map4growGsRPB5ArrayGRPB5ArrayGsEEE(self);
          _tmp = 0;
          _tmp$2 = hash & self.capacity_mask;
          continue;
        }
        _M0MPB3Map10push__awayGsRPB5ArrayGRPB5ArrayGsEEE(self, idx, _curr_entry);
        const _bind$2 = self.tail;
        const _bind$3 = undefined;
        const entry = new _M0TPB5EntryGsRP416AlexenderSokolov12moonmetamath3src4core10MMDatabaseE(_bind$2, _bind$3, psl, hash, key, value);
        _M0MPB3Map20add__entry__to__tailGsRPB5ArrayGRPB5ArrayGsEEE(self, idx, entry);
        return undefined;
      }
      _tmp = psl + 1 | 0;
      _tmp$2 = idx + 1 & self.capacity_mask;
      continue;
    }
  }
}
function _M0MPB3Map15set__with__hashGsUsRP416AlexenderSokolov12moonmetamath3src4core9MMSessionEE(self, key, value, hash) {
  let _tmp = 0;
  let _tmp$2 = hash & self.capacity_mask;
  while (true) {
    const psl = _tmp;
    const idx = _tmp$2;
    const _bind = self.entries[idx];
    if (_bind === undefined) {
      if (self.size >= self.grow_at) {
        _M0MPB3Map4growGsRPB5ArrayGRPB5ArrayGsEEE(self);
        _tmp = 0;
        _tmp$2 = hash & self.capacity_mask;
        continue;
      }
      const _bind$2 = self.tail;
      const _bind$3 = undefined;
      const entry = new _M0TPB5EntryGsUsRP416AlexenderSokolov12moonmetamath3src4core9MMSessionEE(_bind$2, _bind$3, psl, hash, key, value);
      _M0MPB3Map20add__entry__to__tailGsRPB5ArrayGRPB5ArrayGsEEE(self, idx, entry);
      return undefined;
    } else {
      const _Some = _bind;
      const _curr_entry = _Some;
      if (_curr_entry.hash === hash && _curr_entry.key === key) {
        _curr_entry.value = value;
        return undefined;
      }
      if (psl > _curr_entry.psl) {
        if (self.size >= self.grow_at) {
          _M0MPB3Map4growGsRPB5ArrayGRPB5ArrayGsEEE(self);
          _tmp = 0;
          _tmp$2 = hash & self.capacity_mask;
          continue;
        }
        _M0MPB3Map10push__awayGsRPB5ArrayGRPB5ArrayGsEEE(self, idx, _curr_entry);
        const _bind$2 = self.tail;
        const _bind$3 = undefined;
        const entry = new _M0TPB5EntryGsUsRP416AlexenderSokolov12moonmetamath3src4core9MMSessionEE(_bind$2, _bind$3, psl, hash, key, value);
        _M0MPB3Map20add__entry__to__tailGsRPB5ArrayGRPB5ArrayGsEEE(self, idx, entry);
        return undefined;
      }
      _tmp = psl + 1 | 0;
      _tmp$2 = idx + 1 & self.capacity_mask;
      continue;
    }
  }
}
function _M0MPB3Map15set__with__hashGsRPB5ArrayGRP416AlexenderSokolov12moonmetamath3src4core15GoalAlternativeEE(self, key, value, hash) {
  let _tmp = 0;
  let _tmp$2 = hash & self.capacity_mask;
  while (true) {
    const psl = _tmp;
    const idx = _tmp$2;
    const _bind = self.entries[idx];
    if (_bind === undefined) {
      if (self.size >= self.grow_at) {
        _M0MPB3Map4growGsRPB5ArrayGRPB5ArrayGsEEE(self);
        _tmp = 0;
        _tmp$2 = hash & self.capacity_mask;
        continue;
      }
      const _bind$2 = self.tail;
      const _bind$3 = undefined;
      const entry = new _M0TPB5EntryGsRPB5ArrayGRP416AlexenderSokolov12moonmetamath3src4core15GoalAlternativeEE(_bind$2, _bind$3, psl, hash, key, value);
      _M0MPB3Map20add__entry__to__tailGsRPB5ArrayGRPB5ArrayGsEEE(self, idx, entry);
      return undefined;
    } else {
      const _Some = _bind;
      const _curr_entry = _Some;
      if (_curr_entry.hash === hash && _curr_entry.key === key) {
        _curr_entry.value = value;
        return undefined;
      }
      if (psl > _curr_entry.psl) {
        if (self.size >= self.grow_at) {
          _M0MPB3Map4growGsRPB5ArrayGRPB5ArrayGsEEE(self);
          _tmp = 0;
          _tmp$2 = hash & self.capacity_mask;
          continue;
        }
        _M0MPB3Map10push__awayGsRPB5ArrayGRPB5ArrayGsEEE(self, idx, _curr_entry);
        const _bind$2 = self.tail;
        const _bind$3 = undefined;
        const entry = new _M0TPB5EntryGsRPB5ArrayGRP416AlexenderSokolov12moonmetamath3src4core15GoalAlternativeEE(_bind$2, _bind$3, psl, hash, key, value);
        _M0MPB3Map20add__entry__to__tailGsRPB5ArrayGRPB5ArrayGsEEE(self, idx, entry);
        return undefined;
      }
      _tmp = psl + 1 | 0;
      _tmp$2 = idx + 1 & self.capacity_mask;
      continue;
    }
  }
}
function _M0MPB3Map15set__with__hashGUssEbE(self, key, value, hash) {
  let _tmp = 0;
  let _tmp$2 = hash & self.capacity_mask;
  while (true) {
    const psl = _tmp;
    const idx = _tmp$2;
    const _bind = self.entries[idx];
    if (_bind === undefined) {
      if (self.size >= self.grow_at) {
        _M0MPB3Map4growGUssEbE(self);
        _tmp = 0;
        _tmp$2 = hash & self.capacity_mask;
        continue;
      }
      const _bind$2 = self.tail;
      const _bind$3 = undefined;
      const entry = new _M0TPB5EntryGUssEbE(_bind$2, _bind$3, psl, hash, key, value);
      _M0MPB3Map20add__entry__to__tailGUssEbE(self, idx, entry);
      return undefined;
    } else {
      const _Some = _bind;
      const _curr_entry = _Some;
      let _tmp$3;
      if (_curr_entry.hash === hash) {
        const _p = _curr_entry.key;
        _tmp$3 = _p._0 === key._0 && _p._1 === key._1;
      } else {
        _tmp$3 = false;
      }
      if (_tmp$3) {
        _curr_entry.value = value;
        return undefined;
      }
      if (psl > _curr_entry.psl) {
        if (self.size >= self.grow_at) {
          _M0MPB3Map4growGUssEbE(self);
          _tmp = 0;
          _tmp$2 = hash & self.capacity_mask;
          continue;
        }
        _M0MPB3Map10push__awayGUssEbE(self, idx, _curr_entry);
        const _bind$2 = self.tail;
        const _bind$3 = undefined;
        const entry = new _M0TPB5EntryGUssEbE(_bind$2, _bind$3, psl, hash, key, value);
        _M0MPB3Map20add__entry__to__tailGUssEbE(self, idx, entry);
        return undefined;
      }
      _tmp = psl + 1 | 0;
      _tmp$2 = idx + 1 & self.capacity_mask;
      continue;
    }
  }
}
function _M0MPB3Map15set__with__hashGsUsRP416AlexenderSokolov12moonmetamath3src4core8MMRepairEE(self, key, value, hash) {
  let _tmp = 0;
  let _tmp$2 = hash & self.capacity_mask;
  while (true) {
    const psl = _tmp;
    const idx = _tmp$2;
    const _bind = self.entries[idx];
    if (_bind === undefined) {
      if (self.size >= self.grow_at) {
        _M0MPB3Map4growGsRPB5ArrayGRPB5ArrayGsEEE(self);
        _tmp = 0;
        _tmp$2 = hash & self.capacity_mask;
        continue;
      }
      const _bind$2 = self.tail;
      const _bind$3 = undefined;
      const entry = new _M0TPB5EntryGsUsRP416AlexenderSokolov12moonmetamath3src4core8MMRepairEE(_bind$2, _bind$3, psl, hash, key, value);
      _M0MPB3Map20add__entry__to__tailGsRPB5ArrayGRPB5ArrayGsEEE(self, idx, entry);
      return undefined;
    } else {
      const _Some = _bind;
      const _curr_entry = _Some;
      if (_curr_entry.hash === hash && _curr_entry.key === key) {
        _curr_entry.value = value;
        return undefined;
      }
      if (psl > _curr_entry.psl) {
        if (self.size >= self.grow_at) {
          _M0MPB3Map4growGsRPB5ArrayGRPB5ArrayGsEEE(self);
          _tmp = 0;
          _tmp$2 = hash & self.capacity_mask;
          continue;
        }
        _M0MPB3Map10push__awayGsRPB5ArrayGRPB5ArrayGsEEE(self, idx, _curr_entry);
        const _bind$2 = self.tail;
        const _bind$3 = undefined;
        const entry = new _M0TPB5EntryGsUsRP416AlexenderSokolov12moonmetamath3src4core8MMRepairEE(_bind$2, _bind$3, psl, hash, key, value);
        _M0MPB3Map20add__entry__to__tailGsRPB5ArrayGRPB5ArrayGsEEE(self, idx, entry);
        return undefined;
      }
      _tmp = psl + 1 | 0;
      _tmp$2 = idx + 1 & self.capacity_mask;
      continue;
    }
  }
}
function _M0MPB3Map15set__with__hashGsRP416AlexenderSokolov12moonmetamath3src4core8GoalRuleE(self, key, value, hash) {
  let _tmp = 0;
  let _tmp$2 = hash & self.capacity_mask;
  while (true) {
    const psl = _tmp;
    const idx = _tmp$2;
    const _bind = self.entries[idx];
    if (_bind === undefined) {
      if (self.size >= self.grow_at) {
        _M0MPB3Map4growGsRPB5ArrayGRPB5ArrayGsEEE(self);
        _tmp = 0;
        _tmp$2 = hash & self.capacity_mask;
        continue;
      }
      const _bind$2 = self.tail;
      const _bind$3 = undefined;
      const entry = new _M0TPB5EntryGsRP416AlexenderSokolov12moonmetamath3src4core8GoalRuleE(_bind$2, _bind$3, psl, hash, key, value);
      _M0MPB3Map20add__entry__to__tailGsRPB5ArrayGRPB5ArrayGsEEE(self, idx, entry);
      return undefined;
    } else {
      const _Some = _bind;
      const _curr_entry = _Some;
      if (_curr_entry.hash === hash && _curr_entry.key === key) {
        _curr_entry.value = value;
        return undefined;
      }
      if (psl > _curr_entry.psl) {
        if (self.size >= self.grow_at) {
          _M0MPB3Map4growGsRPB5ArrayGRPB5ArrayGsEEE(self);
          _tmp = 0;
          _tmp$2 = hash & self.capacity_mask;
          continue;
        }
        _M0MPB3Map10push__awayGsRPB5ArrayGRPB5ArrayGsEEE(self, idx, _curr_entry);
        const _bind$2 = self.tail;
        const _bind$3 = undefined;
        const entry = new _M0TPB5EntryGsRP416AlexenderSokolov12moonmetamath3src4core8GoalRuleE(_bind$2, _bind$3, psl, hash, key, value);
        _M0MPB3Map20add__entry__to__tailGsRPB5ArrayGRPB5ArrayGsEEE(self, idx, entry);
        return undefined;
      }
      _tmp = psl + 1 | 0;
      _tmp$2 = idx + 1 & self.capacity_mask;
      continue;
    }
  }
}
function _M0MPB3Map3setGsRPB5ArrayGRPB5ArrayGsEEE(self, key, value) {
  _M0MPB3Map15set__with__hashGsRPB5ArrayGRPB5ArrayGsEEE(self, key, value, _M0IPC16string6StringPB4Hash4hash(key));
}
function _M0MPB3Map3setGsiE(self, key, value) {
  _M0MPB3Map15set__with__hashGsiE(self, key, value, _M0IPC16string6StringPB4Hash4hash(key));
}
function _M0MPB3Map3setGsRPC14json4JsonE(self, key, value) {
  _M0MPB3Map15set__with__hashGsRPC14json4JsonE(self, key, value, _M0IPC16string6StringPB4Hash4hash(key));
}
function _M0MPB3Map3setGssE(self, key, value) {
  _M0MPB3Map15set__with__hashGssE(self, key, value, _M0IPC16string6StringPB4Hash4hash(key));
}
function _M0MPB3Map3setGsRPB5ArrayGRP416AlexenderSokolov12moonmetamath3src4core8GoalRuleEE(self, key, value) {
  _M0MPB3Map15set__with__hashGsRPB5ArrayGRP416AlexenderSokolov12moonmetamath3src4core8GoalRuleEE(self, key, value, _M0IPC16string6StringPB4Hash4hash(key));
}
function _M0MPB3Map3setGsRPB5ArrayGsEE(self, key, value) {
  _M0MPB3Map15set__with__hashGsRPB5ArrayGsEE(self, key, value, _M0IPC16string6StringPB4Hash4hash(key));
}
function _M0MPB3Map3setGsbE(self, key, value) {
  _M0MPB3Map15set__with__hashGsbE(self, key, value, _M0IPC16string6StringPB4Hash4hash(key));
}
function _M0MPB3Map3setGsRP416AlexenderSokolov12moonmetamath3src4core10MMDatabaseE(self, key, value) {
  _M0MPB3Map15set__with__hashGsRP416AlexenderSokolov12moonmetamath3src4core10MMDatabaseE(self, key, value, _M0IPC16string6StringPB4Hash4hash(key));
}
function _M0MPB3Map3setGsUsRP416AlexenderSokolov12moonmetamath3src4core9MMSessionEE(self, key, value) {
  _M0MPB3Map15set__with__hashGsUsRP416AlexenderSokolov12moonmetamath3src4core9MMSessionEE(self, key, value, _M0IPC16string6StringPB4Hash4hash(key));
}
function _M0MPB3Map3setGsRPB5ArrayGRP416AlexenderSokolov12moonmetamath3src4core15GoalAlternativeEE(self, key, value) {
  _M0MPB3Map15set__with__hashGsRPB5ArrayGRP416AlexenderSokolov12moonmetamath3src4core15GoalAlternativeEE(self, key, value, _M0IPC16string6StringPB4Hash4hash(key));
}
function _M0MPB3Map3setGUssEbE(self, key, value) {
  _M0MPB3Map15set__with__hashGUssEbE(self, key, value, _M0IP016_24default__implPB4Hash4hashGUssEE(key));
}
function _M0MPB3Map3setGsUsRP416AlexenderSokolov12moonmetamath3src4core8MMRepairEE(self, key, value) {
  _M0MPB3Map15set__with__hashGsUsRP416AlexenderSokolov12moonmetamath3src4core8MMRepairEE(self, key, value, _M0IPC16string6StringPB4Hash4hash(key));
}
function _M0MPB3Map3setGsRP416AlexenderSokolov12moonmetamath3src4core8GoalRuleE(self, key, value) {
  _M0MPB3Map15set__with__hashGsRP416AlexenderSokolov12moonmetamath3src4core8GoalRuleE(self, key, value, _M0IPC16string6StringPB4Hash4hash(key));
}
function _M0MPB3Map3MapGsRPB5ArrayGRPB5ArrayGsEEE(arr, capacity) {
  const length = arr.end - arr.start | 0;
  let capacity$2;
  if (capacity === undefined) {
    capacity$2 = length === 0 ? 8 : _M0FPB21capacity__for__length(length);
  } else {
    const _Some = capacity;
    const _capacity = _Some;
    capacity$2 = _capacity >= 0 ? _M0FPB21capacity__for__length(_capacity > length ? _capacity : length) : $panic("capacity must be non-negative");
  }
  const m = _M0FPB8new__mapGsRPB5ArrayGRPB5ArrayGsEEE(capacity$2);
  const _bind = arr.end - arr.start | 0;
  let _tmp = 0;
  while (true) {
    const _ = _tmp;
    if (_ < _bind) {
      const e = arr.buf[arr.start + _ | 0];
      _M0MPB3Map3setGsRPB5ArrayGRPB5ArrayGsEEE(m, e._0, e._1);
      _tmp = _ + 1 | 0;
      continue;
    } else {
      break;
    }
  }
  return m;
}
function _M0MPB3Map3MapGsiE(arr, capacity) {
  const length = arr.end - arr.start | 0;
  let capacity$2;
  if (capacity === undefined) {
    capacity$2 = length === 0 ? 8 : _M0FPB21capacity__for__length(length);
  } else {
    const _Some = capacity;
    const _capacity = _Some;
    capacity$2 = _capacity >= 0 ? _M0FPB21capacity__for__length(_capacity > length ? _capacity : length) : $panic("capacity must be non-negative");
  }
  const m = _M0FPB8new__mapGsiE(capacity$2);
  const _bind = arr.end - arr.start | 0;
  let _tmp = 0;
  while (true) {
    const _ = _tmp;
    if (_ < _bind) {
      const e = arr.buf[arr.start + _ | 0];
      _M0MPB3Map3setGsiE(m, e._0, e._1);
      _tmp = _ + 1 | 0;
      continue;
    } else {
      break;
    }
  }
  return m;
}
function _M0MPB3Map3MapGssE(arr, capacity) {
  const length = arr.end - arr.start | 0;
  let capacity$2;
  if (capacity === undefined) {
    capacity$2 = length === 0 ? 8 : _M0FPB21capacity__for__length(length);
  } else {
    const _Some = capacity;
    const _capacity = _Some;
    capacity$2 = _capacity >= 0 ? _M0FPB21capacity__for__length(_capacity > length ? _capacity : length) : $panic("capacity must be non-negative");
  }
  const m = _M0FPB8new__mapGsRPB5ArrayGRPB5ArrayGsEEE(capacity$2);
  const _bind = arr.end - arr.start | 0;
  let _tmp = 0;
  while (true) {
    const _ = _tmp;
    if (_ < _bind) {
      const e = arr.buf[arr.start + _ | 0];
      _M0MPB3Map3setGssE(m, e._0, e._1);
      _tmp = _ + 1 | 0;
      continue;
    } else {
      break;
    }
  }
  return m;
}
function _M0MPB3Map3MapGsRPC14json4JsonE(arr, capacity) {
  const length = arr.end - arr.start | 0;
  let capacity$2;
  if (capacity === undefined) {
    capacity$2 = length === 0 ? 8 : _M0FPB21capacity__for__length(length);
  } else {
    const _Some = capacity;
    const _capacity = _Some;
    capacity$2 = _capacity >= 0 ? _M0FPB21capacity__for__length(_capacity > length ? _capacity : length) : $panic("capacity must be non-negative");
  }
  const m = _M0FPB8new__mapGsRPB5ArrayGRPB5ArrayGsEEE(capacity$2);
  const _bind = arr.end - arr.start | 0;
  let _tmp = 0;
  while (true) {
    const _ = _tmp;
    if (_ < _bind) {
      const e = arr.buf[arr.start + _ | 0];
      _M0MPB3Map3setGsRPC14json4JsonE(m, e._0, e._1);
      _tmp = _ + 1 | 0;
      continue;
    } else {
      break;
    }
  }
  return m;
}
function _M0MPB3Map3MapGsRPB5ArrayGRP416AlexenderSokolov12moonmetamath3src4core8GoalRuleEE(arr, capacity) {
  const length = arr.end - arr.start | 0;
  let capacity$2;
  if (capacity === undefined) {
    capacity$2 = length === 0 ? 8 : _M0FPB21capacity__for__length(length);
  } else {
    const _Some = capacity;
    const _capacity = _Some;
    capacity$2 = _capacity >= 0 ? _M0FPB21capacity__for__length(_capacity > length ? _capacity : length) : $panic("capacity must be non-negative");
  }
  const m = _M0FPB8new__mapGsRPB5ArrayGRPB5ArrayGsEEE(capacity$2);
  const _bind = arr.end - arr.start | 0;
  let _tmp = 0;
  while (true) {
    const _ = _tmp;
    if (_ < _bind) {
      const e = arr.buf[arr.start + _ | 0];
      _M0MPB3Map3setGsRPB5ArrayGRP416AlexenderSokolov12moonmetamath3src4core8GoalRuleEE(m, e._0, e._1);
      _tmp = _ + 1 | 0;
      continue;
    } else {
      break;
    }
  }
  return m;
}
function _M0MPB3Map3MapGsRPB5ArrayGsEE(arr, capacity) {
  const length = arr.end - arr.start | 0;
  let capacity$2;
  if (capacity === undefined) {
    capacity$2 = length === 0 ? 8 : _M0FPB21capacity__for__length(length);
  } else {
    const _Some = capacity;
    const _capacity = _Some;
    capacity$2 = _capacity >= 0 ? _M0FPB21capacity__for__length(_capacity > length ? _capacity : length) : $panic("capacity must be non-negative");
  }
  const m = _M0FPB8new__mapGsRPB5ArrayGRPB5ArrayGsEEE(capacity$2);
  const _bind = arr.end - arr.start | 0;
  let _tmp = 0;
  while (true) {
    const _ = _tmp;
    if (_ < _bind) {
      const e = arr.buf[arr.start + _ | 0];
      _M0MPB3Map3setGsRPB5ArrayGsEE(m, e._0, e._1);
      _tmp = _ + 1 | 0;
      continue;
    } else {
      break;
    }
  }
  return m;
}
function _M0MPB3Map3MapGsbE(arr, capacity) {
  const length = arr.end - arr.start | 0;
  let capacity$2;
  if (capacity === undefined) {
    capacity$2 = length === 0 ? 8 : _M0FPB21capacity__for__length(length);
  } else {
    const _Some = capacity;
    const _capacity = _Some;
    capacity$2 = _capacity >= 0 ? _M0FPB21capacity__for__length(_capacity > length ? _capacity : length) : $panic("capacity must be non-negative");
  }
  const m = _M0FPB8new__mapGsbE(capacity$2);
  const _bind = arr.end - arr.start | 0;
  let _tmp = 0;
  while (true) {
    const _ = _tmp;
    if (_ < _bind) {
      const e = arr.buf[arr.start + _ | 0];
      _M0MPB3Map3setGsbE(m, e._0, e._1);
      _tmp = _ + 1 | 0;
      continue;
    } else {
      break;
    }
  }
  return m;
}
function _M0MPB3Map3MapGsRP416AlexenderSokolov12moonmetamath3src4core10MMDatabaseE(arr, capacity) {
  const length = arr.end - arr.start | 0;
  let capacity$2;
  if (capacity === undefined) {
    capacity$2 = length === 0 ? 8 : _M0FPB21capacity__for__length(length);
  } else {
    const _Some = capacity;
    const _capacity = _Some;
    capacity$2 = _capacity >= 0 ? _M0FPB21capacity__for__length(_capacity > length ? _capacity : length) : $panic("capacity must be non-negative");
  }
  const m = _M0FPB8new__mapGsRPB5ArrayGRPB5ArrayGsEEE(capacity$2);
  const _bind = arr.end - arr.start | 0;
  let _tmp = 0;
  while (true) {
    const _ = _tmp;
    if (_ < _bind) {
      const e = arr.buf[arr.start + _ | 0];
      _M0MPB3Map3setGsRP416AlexenderSokolov12moonmetamath3src4core10MMDatabaseE(m, e._0, e._1);
      _tmp = _ + 1 | 0;
      continue;
    } else {
      break;
    }
  }
  return m;
}
function _M0MPB3Map3MapGsUsRP416AlexenderSokolov12moonmetamath3src4core9MMSessionEE(arr, capacity) {
  const length = arr.end - arr.start | 0;
  let capacity$2;
  if (capacity === undefined) {
    capacity$2 = length === 0 ? 8 : _M0FPB21capacity__for__length(length);
  } else {
    const _Some = capacity;
    const _capacity = _Some;
    capacity$2 = _capacity >= 0 ? _M0FPB21capacity__for__length(_capacity > length ? _capacity : length) : $panic("capacity must be non-negative");
  }
  const m = _M0FPB8new__mapGsRPB5ArrayGRPB5ArrayGsEEE(capacity$2);
  const _bind = arr.end - arr.start | 0;
  let _tmp = 0;
  while (true) {
    const _ = _tmp;
    if (_ < _bind) {
      const e = arr.buf[arr.start + _ | 0];
      _M0MPB3Map3setGsUsRP416AlexenderSokolov12moonmetamath3src4core9MMSessionEE(m, e._0, e._1);
      _tmp = _ + 1 | 0;
      continue;
    } else {
      break;
    }
  }
  return m;
}
function _M0MPB3Map3MapGsRPB5ArrayGRP416AlexenderSokolov12moonmetamath3src4core15GoalAlternativeEE(arr, capacity) {
  const length = arr.end - arr.start | 0;
  let capacity$2;
  if (capacity === undefined) {
    capacity$2 = length === 0 ? 8 : _M0FPB21capacity__for__length(length);
  } else {
    const _Some = capacity;
    const _capacity = _Some;
    capacity$2 = _capacity >= 0 ? _M0FPB21capacity__for__length(_capacity > length ? _capacity : length) : $panic("capacity must be non-negative");
  }
  const m = _M0FPB8new__mapGsRPB5ArrayGRPB5ArrayGsEEE(capacity$2);
  const _bind = arr.end - arr.start | 0;
  let _tmp = 0;
  while (true) {
    const _ = _tmp;
    if (_ < _bind) {
      const e = arr.buf[arr.start + _ | 0];
      _M0MPB3Map3setGsRPB5ArrayGRP416AlexenderSokolov12moonmetamath3src4core15GoalAlternativeEE(m, e._0, e._1);
      _tmp = _ + 1 | 0;
      continue;
    } else {
      break;
    }
  }
  return m;
}
function _M0MPB3Map3MapGUssEbE(arr, capacity) {
  const length = arr.end - arr.start | 0;
  let capacity$2;
  if (capacity === undefined) {
    capacity$2 = length === 0 ? 8 : _M0FPB21capacity__for__length(length);
  } else {
    const _Some = capacity;
    const _capacity = _Some;
    capacity$2 = _capacity >= 0 ? _M0FPB21capacity__for__length(_capacity > length ? _capacity : length) : $panic("capacity must be non-negative");
  }
  const m = _M0FPB8new__mapGUssEbE(capacity$2);
  const _bind = arr.end - arr.start | 0;
  let _tmp = 0;
  while (true) {
    const _ = _tmp;
    if (_ < _bind) {
      const e = arr.buf[arr.start + _ | 0];
      _M0MPB3Map3setGUssEbE(m, e._0, e._1);
      _tmp = _ + 1 | 0;
      continue;
    } else {
      break;
    }
  }
  return m;
}
function _M0MPB3Map3MapGsUsRP416AlexenderSokolov12moonmetamath3src4core8MMRepairEE(arr, capacity) {
  const length = arr.end - arr.start | 0;
  let capacity$2;
  if (capacity === undefined) {
    capacity$2 = length === 0 ? 8 : _M0FPB21capacity__for__length(length);
  } else {
    const _Some = capacity;
    const _capacity = _Some;
    capacity$2 = _capacity >= 0 ? _M0FPB21capacity__for__length(_capacity > length ? _capacity : length) : $panic("capacity must be non-negative");
  }
  const m = _M0FPB8new__mapGsRPB5ArrayGRPB5ArrayGsEEE(capacity$2);
  const _bind = arr.end - arr.start | 0;
  let _tmp = 0;
  while (true) {
    const _ = _tmp;
    if (_ < _bind) {
      const e = arr.buf[arr.start + _ | 0];
      _M0MPB3Map3setGsUsRP416AlexenderSokolov12moonmetamath3src4core8MMRepairEE(m, e._0, e._1);
      _tmp = _ + 1 | 0;
      continue;
    } else {
      break;
    }
  }
  return m;
}
function _M0MPB3Map3MapGsRP416AlexenderSokolov12moonmetamath3src4core8GoalRuleE(arr, capacity) {
  const length = arr.end - arr.start | 0;
  let capacity$2;
  if (capacity === undefined) {
    capacity$2 = length === 0 ? 8 : _M0FPB21capacity__for__length(length);
  } else {
    const _Some = capacity;
    const _capacity = _Some;
    capacity$2 = _capacity >= 0 ? _M0FPB21capacity__for__length(_capacity > length ? _capacity : length) : $panic("capacity must be non-negative");
  }
  const m = _M0FPB8new__mapGsRPB5ArrayGRPB5ArrayGsEEE(capacity$2);
  const _bind = arr.end - arr.start | 0;
  let _tmp = 0;
  while (true) {
    const _ = _tmp;
    if (_ < _bind) {
      const e = arr.buf[arr.start + _ | 0];
      _M0MPB3Map3setGsRP416AlexenderSokolov12moonmetamath3src4core8GoalRuleE(m, e._0, e._1);
      _tmp = _ + 1 | 0;
      continue;
    } else {
      break;
    }
  }
  return m;
}
function _M0MPB3Map3getGsRPB5ArrayGRPB5ArrayGsEEE(self, key) {
  const hash = _M0IPC16string6StringPB4Hash4hash(key);
  let _tmp = 0;
  let _tmp$2 = hash & self.capacity_mask;
  while (true) {
    const i = _tmp;
    const idx = _tmp$2;
    const _bind = self.entries[idx];
    if (_bind === undefined) {
      return undefined;
    } else {
      const _Some = _bind;
      const _entry = _Some;
      if (_entry.hash === hash && _entry.key === key) {
        return _entry.value;
      }
      if (i > _entry.psl) {
        return undefined;
      }
      _tmp = i + 1 | 0;
      _tmp$2 = idx + 1 & self.capacity_mask;
      continue;
    }
  }
}
function _M0MPB3Map3getGssE(self, key) {
  const hash = _M0IPC16string6StringPB4Hash4hash(key);
  let _tmp = 0;
  let _tmp$2 = hash & self.capacity_mask;
  while (true) {
    const i = _tmp;
    const idx = _tmp$2;
    const _bind = self.entries[idx];
    if (_bind === undefined) {
      return undefined;
    } else {
      const _Some = _bind;
      const _entry = _Some;
      if (_entry.hash === hash && _entry.key === key) {
        return _entry.value;
      }
      if (i > _entry.psl) {
        return undefined;
      }
      _tmp = i + 1 | 0;
      _tmp$2 = idx + 1 & self.capacity_mask;
      continue;
    }
  }
}
function _M0MPB3Map3getGsiE(self, key) {
  const hash = _M0IPC16string6StringPB4Hash4hash(key);
  let _tmp = 0;
  let _tmp$2 = hash & self.capacity_mask;
  while (true) {
    const i = _tmp;
    const idx = _tmp$2;
    const _bind = self.entries[idx];
    if (_bind === undefined) {
      return undefined;
    } else {
      const _Some = _bind;
      const _entry = _Some;
      if (_entry.hash === hash && _entry.key === key) {
        return _entry.value;
      }
      if (i > _entry.psl) {
        return undefined;
      }
      _tmp = i + 1 | 0;
      _tmp$2 = idx + 1 & self.capacity_mask;
      continue;
    }
  }
}
function _M0MPB3Map3getGsRPC14json4JsonE(self, key) {
  const hash = _M0IPC16string6StringPB4Hash4hash(key);
  let _tmp = 0;
  let _tmp$2 = hash & self.capacity_mask;
  while (true) {
    const i = _tmp;
    const idx = _tmp$2;
    const _bind = self.entries[idx];
    if (_bind === undefined) {
      return undefined;
    } else {
      const _Some = _bind;
      const _entry = _Some;
      if (_entry.hash === hash && _entry.key === key) {
        return _entry.value;
      }
      if (i > _entry.psl) {
        return undefined;
      }
      _tmp = i + 1 | 0;
      _tmp$2 = idx + 1 & self.capacity_mask;
      continue;
    }
  }
}
function _M0MPB3Map3getGsRPB5ArrayGRP416AlexenderSokolov12moonmetamath3src4core8GoalRuleEE(self, key) {
  const hash = _M0IPC16string6StringPB4Hash4hash(key);
  let _tmp = 0;
  let _tmp$2 = hash & self.capacity_mask;
  while (true) {
    const i = _tmp;
    const idx = _tmp$2;
    const _bind = self.entries[idx];
    if (_bind === undefined) {
      return undefined;
    } else {
      const _Some = _bind;
      const _entry = _Some;
      if (_entry.hash === hash && _entry.key === key) {
        return _entry.value;
      }
      if (i > _entry.psl) {
        return undefined;
      }
      _tmp = i + 1 | 0;
      _tmp$2 = idx + 1 & self.capacity_mask;
      continue;
    }
  }
}
function _M0MPB3Map3getGsRPB5ArrayGsEE(self, key) {
  const hash = _M0IPC16string6StringPB4Hash4hash(key);
  let _tmp = 0;
  let _tmp$2 = hash & self.capacity_mask;
  while (true) {
    const i = _tmp;
    const idx = _tmp$2;
    const _bind = self.entries[idx];
    if (_bind === undefined) {
      return undefined;
    } else {
      const _Some = _bind;
      const _entry = _Some;
      if (_entry.hash === hash && _entry.key === key) {
        return _entry.value;
      }
      if (i > _entry.psl) {
        return undefined;
      }
      _tmp = i + 1 | 0;
      _tmp$2 = idx + 1 & self.capacity_mask;
      continue;
    }
  }
}
function _M0MPB3Map3getGsRP416AlexenderSokolov12moonmetamath3src4core10MMDatabaseE(self, key) {
  const hash = _M0IPC16string6StringPB4Hash4hash(key);
  let _tmp = 0;
  let _tmp$2 = hash & self.capacity_mask;
  while (true) {
    const i = _tmp;
    const idx = _tmp$2;
    const _bind = self.entries[idx];
    if (_bind === undefined) {
      return undefined;
    } else {
      const _Some = _bind;
      const _entry = _Some;
      if (_entry.hash === hash && _entry.key === key) {
        return _entry.value;
      }
      if (i > _entry.psl) {
        return undefined;
      }
      _tmp = i + 1 | 0;
      _tmp$2 = idx + 1 & self.capacity_mask;
      continue;
    }
  }
}
function _M0MPB3Map3getGsUsRP416AlexenderSokolov12moonmetamath3src4core9MMSessionEE(self, key) {
  const hash = _M0IPC16string6StringPB4Hash4hash(key);
  let _tmp = 0;
  let _tmp$2 = hash & self.capacity_mask;
  while (true) {
    const i = _tmp;
    const idx = _tmp$2;
    const _bind = self.entries[idx];
    if (_bind === undefined) {
      return undefined;
    } else {
      const _Some = _bind;
      const _entry = _Some;
      if (_entry.hash === hash && _entry.key === key) {
        return _entry.value;
      }
      if (i > _entry.psl) {
        return undefined;
      }
      _tmp = i + 1 | 0;
      _tmp$2 = idx + 1 & self.capacity_mask;
      continue;
    }
  }
}
function _M0MPB3Map3getGsRPB5ArrayGRP416AlexenderSokolov12moonmetamath3src4core15GoalAlternativeEE(self, key) {
  const hash = _M0IPC16string6StringPB4Hash4hash(key);
  let _tmp = 0;
  let _tmp$2 = hash & self.capacity_mask;
  while (true) {
    const i = _tmp;
    const idx = _tmp$2;
    const _bind = self.entries[idx];
    if (_bind === undefined) {
      return undefined;
    } else {
      const _Some = _bind;
      const _entry = _Some;
      if (_entry.hash === hash && _entry.key === key) {
        return _entry.value;
      }
      if (i > _entry.psl) {
        return undefined;
      }
      _tmp = i + 1 | 0;
      _tmp$2 = idx + 1 & self.capacity_mask;
      continue;
    }
  }
}
function _M0MPB3Map3getGsUsRP416AlexenderSokolov12moonmetamath3src4core8MMRepairEE(self, key) {
  const hash = _M0IPC16string6StringPB4Hash4hash(key);
  let _tmp = 0;
  let _tmp$2 = hash & self.capacity_mask;
  while (true) {
    const i = _tmp;
    const idx = _tmp$2;
    const _bind = self.entries[idx];
    if (_bind === undefined) {
      return undefined;
    } else {
      const _Some = _bind;
      const _entry = _Some;
      if (_entry.hash === hash && _entry.key === key) {
        return _entry.value;
      }
      if (i > _entry.psl) {
        return undefined;
      }
      _tmp = i + 1 | 0;
      _tmp$2 = idx + 1 & self.capacity_mask;
      continue;
    }
  }
}
function _M0MPB3Map3getGsRP416AlexenderSokolov12moonmetamath3src4core8GoalRuleE(self, key) {
  const hash = _M0IPC16string6StringPB4Hash4hash(key);
  let _tmp = 0;
  let _tmp$2 = hash & self.capacity_mask;
  while (true) {
    const i = _tmp;
    const idx = _tmp$2;
    const _bind = self.entries[idx];
    if (_bind === undefined) {
      return undefined;
    } else {
      const _Some = _bind;
      const _entry = _Some;
      if (_entry.hash === hash && _entry.key === key) {
        return _entry.value;
      }
      if (i > _entry.psl) {
        return undefined;
      }
      _tmp = i + 1 | 0;
      _tmp$2 = idx + 1 & self.capacity_mask;
      continue;
    }
  }
}
function _M0MPB3Map2atGsiE(self, key) {
  const hash = _M0IPC16string6StringPB4Hash4hash(key);
  let _tmp = 0;
  let _tmp$2 = hash & self.capacity_mask;
  while (true) {
    const i = _tmp;
    const idx = _tmp$2;
    const _bind = self.entries[idx];
    if (_bind === undefined) {
      $panic();
    } else {
      const _Some = _bind;
      const _entry = _Some;
      if (_entry.hash === hash && _entry.key === key) {
        return _entry.value;
      }
      if (i <= _entry.psl) {
        _tmp = i + 1 | 0;
        _tmp$2 = idx + 1 & self.capacity_mask;
        continue;
      } else {
        $panic();
      }
    }
    continue;
  }
}
function _M0MPB3Map8containsGsiE(self, key) {
  const hash = _M0IPC16string6StringPB4Hash4hash(key);
  let _tmp = 0;
  let _tmp$2 = hash & self.capacity_mask;
  while (true) {
    const i = _tmp;
    const idx = _tmp$2;
    const _bind = self.entries[idx];
    if (_bind === undefined) {
      return false;
    } else {
      const _Some = _bind;
      const _entry = _Some;
      if (_entry.hash === hash && _entry.key === key) {
        return true;
      }
      if (i > _entry.psl) {
        return false;
      }
      _tmp = i + 1 | 0;
      _tmp$2 = idx + 1 & self.capacity_mask;
      continue;
    }
  }
}
function _M0MPB3Map8containsGssE(self, key) {
  const hash = _M0IPC16string6StringPB4Hash4hash(key);
  let _tmp = 0;
  let _tmp$2 = hash & self.capacity_mask;
  while (true) {
    const i = _tmp;
    const idx = _tmp$2;
    const _bind = self.entries[idx];
    if (_bind === undefined) {
      return false;
    } else {
      const _Some = _bind;
      const _entry = _Some;
      if (_entry.hash === hash && _entry.key === key) {
        return true;
      }
      if (i > _entry.psl) {
        return false;
      }
      _tmp = i + 1 | 0;
      _tmp$2 = idx + 1 & self.capacity_mask;
      continue;
    }
  }
}
function _M0MPB3Map8containsGsRPC14json4JsonE(self, key) {
  const hash = _M0IPC16string6StringPB4Hash4hash(key);
  let _tmp = 0;
  let _tmp$2 = hash & self.capacity_mask;
  while (true) {
    const i = _tmp;
    const idx = _tmp$2;
    const _bind = self.entries[idx];
    if (_bind === undefined) {
      return false;
    } else {
      const _Some = _bind;
      const _entry = _Some;
      if (_entry.hash === hash && _entry.key === key) {
        return true;
      }
      if (i > _entry.psl) {
        return false;
      }
      _tmp = i + 1 | 0;
      _tmp$2 = idx + 1 & self.capacity_mask;
      continue;
    }
  }
}
function _M0MPB3Map8containsGsRPB5ArrayGRP416AlexenderSokolov12moonmetamath3src4core8GoalRuleEE(self, key) {
  const hash = _M0IPC16string6StringPB4Hash4hash(key);
  let _tmp = 0;
  let _tmp$2 = hash & self.capacity_mask;
  while (true) {
    const i = _tmp;
    const idx = _tmp$2;
    const _bind = self.entries[idx];
    if (_bind === undefined) {
      return false;
    } else {
      const _Some = _bind;
      const _entry = _Some;
      if (_entry.hash === hash && _entry.key === key) {
        return true;
      }
      if (i > _entry.psl) {
        return false;
      }
      _tmp = i + 1 | 0;
      _tmp$2 = idx + 1 & self.capacity_mask;
      continue;
    }
  }
}
function _M0MPB3Map8containsGsbE(self, key) {
  const hash = _M0IPC16string6StringPB4Hash4hash(key);
  let _tmp = 0;
  let _tmp$2 = hash & self.capacity_mask;
  while (true) {
    const i = _tmp;
    const idx = _tmp$2;
    const _bind = self.entries[idx];
    if (_bind === undefined) {
      return false;
    } else {
      const _Some = _bind;
      const _entry = _Some;
      if (_entry.hash === hash && _entry.key === key) {
        return true;
      }
      if (i > _entry.psl) {
        return false;
      }
      _tmp = i + 1 | 0;
      _tmp$2 = idx + 1 & self.capacity_mask;
      continue;
    }
  }
}
function _M0MPB3Map8containsGUssEbE(self, key) {
  const hash = _M0IP016_24default__implPB4Hash4hashGUssEE(key);
  let _tmp = 0;
  let _tmp$2 = hash & self.capacity_mask;
  while (true) {
    const i = _tmp;
    const idx = _tmp$2;
    const _bind = self.entries[idx];
    if (_bind === undefined) {
      return false;
    } else {
      const _Some = _bind;
      const _entry = _Some;
      let _tmp$3;
      if (_entry.hash === hash) {
        const _p = _entry.key;
        _tmp$3 = _p._0 === key._0 && _p._1 === key._1;
      } else {
        _tmp$3 = false;
      }
      if (_tmp$3) {
        return true;
      }
      if (i > _entry.psl) {
        return false;
      }
      _tmp = i + 1 | 0;
      _tmp$2 = idx + 1 & self.capacity_mask;
      continue;
    }
  }
}
function _M0MPB3Map8containsGsRP416AlexenderSokolov12moonmetamath3src4core8GoalRuleE(self, key) {
  const hash = _M0IPC16string6StringPB4Hash4hash(key);
  let _tmp = 0;
  let _tmp$2 = hash & self.capacity_mask;
  while (true) {
    const i = _tmp;
    const idx = _tmp$2;
    const _bind = self.entries[idx];
    if (_bind === undefined) {
      return false;
    } else {
      const _Some = _bind;
      const _entry = _Some;
      if (_entry.hash === hash && _entry.key === key) {
        return true;
      }
      if (i > _entry.psl) {
        return false;
      }
      _tmp = i + 1 | 0;
      _tmp$2 = idx + 1 & self.capacity_mask;
      continue;
    }
  }
}
function _M0MPB3Map12contains__kvGsRPC14json4JsonE(self, key, value) {
  const hash = _M0IPC16string6StringPB4Hash4hash(key);
  let _tmp = 0;
  let _tmp$2 = hash & self.capacity_mask;
  while (true) {
    const i = _tmp;
    const idx = _tmp$2;
    const _bind = self.entries[idx];
    if (_bind === undefined) {
      return false;
    } else {
      const _Some = _bind;
      const _entry = _Some;
      if (_entry.hash === hash && (_entry.key === key && _M0IPC14json4JsonPB2Eq5equal(_entry.value, value))) {
        return true;
      }
      if (i > _entry.psl) {
        return false;
      }
      _tmp = i + 1 | 0;
      _tmp$2 = idx + 1 & self.capacity_mask;
      continue;
    }
  }
}
function _M0MPB3Map13remove__entryGsbE(self, entry) {
  const _bind = entry.prev;
  if (_bind === -1) {
    self.head = entry.next;
  } else {
    const _tmp = self.entries;
    const _p = _bind >>> 0 < _tmp.length ? _tmp[_bind] : $oob();
    let _tmp$2;
    if (_p === undefined) {
      _tmp$2 = $panic();
    } else {
      const _p$2 = _p;
      _tmp$2 = _p$2;
    }
    _tmp$2.next = entry.next;
  }
  const _bind$2 = entry.next;
  if (_bind$2 === undefined) {
    self.tail = entry.prev;
    return;
  } else {
    const _Some = _bind$2;
    const _next = _Some;
    _next.prev = entry.prev;
    return;
  }
}
function _M0MPB3Map13remove__entryGsRP416AlexenderSokolov12moonmetamath3src4core10MMDatabaseE(self, entry) {
  const _bind = entry.prev;
  if (_bind === -1) {
    self.head = entry.next;
  } else {
    const _tmp = self.entries;
    const _p = _bind >>> 0 < _tmp.length ? _tmp[_bind] : $oob();
    let _tmp$2;
    if (_p === undefined) {
      _tmp$2 = $panic();
    } else {
      const _p$2 = _p;
      _tmp$2 = _p$2;
    }
    _tmp$2.next = entry.next;
  }
  const _bind$2 = entry.next;
  if (_bind$2 === undefined) {
    self.tail = entry.prev;
    return;
  } else {
    const _Some = _bind$2;
    const _next = _Some;
    _next.prev = entry.prev;
    return;
  }
}
function _M0MPB3Map13remove__entryGUssEbE(self, entry) {
  const _bind = entry.prev;
  if (_bind === -1) {
    self.head = entry.next;
  } else {
    const _tmp = self.entries;
    const _p = _bind >>> 0 < _tmp.length ? _tmp[_bind] : $oob();
    let _tmp$2;
    if (_p === undefined) {
      _tmp$2 = $panic();
    } else {
      const _p$2 = _p;
      _tmp$2 = _p$2;
    }
    _tmp$2.next = entry.next;
  }
  const _bind$2 = entry.next;
  if (_bind$2 === undefined) {
    self.tail = entry.prev;
    return;
  } else {
    const _Some = _bind$2;
    const _next = _Some;
    _next.prev = entry.prev;
    return;
  }
}
function _M0MPB3Map11shift__backGsbE(self, idx) {
  let _tmp = idx;
  while (true) {
    const cur = _tmp;
    const next = cur + 1 & self.capacity_mask;
    _L: {
      const _bind = self.entries[next];
      if (_bind === undefined) {
        break _L;
      } else {
        const _Some = _bind;
        const _x = _Some;
        const _x$2 = _x.psl;
        if (_x$2 === 0) {
          break _L;
        } else {
          _x.psl = _x.psl - 1 | 0;
          _M0MPB3Map10set__entryGsbE(self, _x, cur);
          _tmp = next;
          continue;
        }
      }
    }
    self.entries[cur] = undefined;
    return;
  }
}
function _M0MPB3Map11shift__backGsRP416AlexenderSokolov12moonmetamath3src4core10MMDatabaseE(self, idx) {
  let _tmp = idx;
  while (true) {
    const cur = _tmp;
    const next = cur + 1 & self.capacity_mask;
    _L: {
      const _bind = self.entries[next];
      if (_bind === undefined) {
        break _L;
      } else {
        const _Some = _bind;
        const _x = _Some;
        const _x$2 = _x.psl;
        if (_x$2 === 0) {
          break _L;
        } else {
          _x.psl = _x.psl - 1 | 0;
          _M0MPB3Map10set__entryGsRPB5ArrayGRPB5ArrayGsEEE(self, _x, cur);
          _tmp = next;
          continue;
        }
      }
    }
    self.entries[cur] = undefined;
    return;
  }
}
function _M0MPB3Map11shift__backGUssEbE(self, idx) {
  let _tmp = idx;
  while (true) {
    const cur = _tmp;
    const next = cur + 1 & self.capacity_mask;
    _L: {
      const _bind = self.entries[next];
      if (_bind === undefined) {
        break _L;
      } else {
        const _Some = _bind;
        const _x = _Some;
        const _x$2 = _x.psl;
        if (_x$2 === 0) {
          break _L;
        } else {
          _x.psl = _x.psl - 1 | 0;
          _M0MPB3Map10set__entryGUssEbE(self, _x, cur);
          _tmp = next;
          continue;
        }
      }
    }
    self.entries[cur] = undefined;
    return;
  }
}
function _M0MPB3Map18remove__with__hashGsbE(self, key, hash) {
  let _tmp = 0;
  let _tmp$2 = hash & self.capacity_mask;
  while (true) {
    const i = _tmp;
    const idx = _tmp$2;
    const _bind = self.entries[idx];
    if (_bind === undefined) {
      return;
    } else {
      const _Some = _bind;
      const _entry = _Some;
      if (_entry.hash === hash && _entry.key === key) {
        _M0MPB3Map13remove__entryGsbE(self, _entry);
        _M0MPB3Map11shift__backGsbE(self, idx);
        self.size = self.size - 1 | 0;
        return;
      }
      if (i > _entry.psl) {
        return;
      }
      _tmp = i + 1 | 0;
      _tmp$2 = idx + 1 & self.capacity_mask;
      continue;
    }
  }
}
function _M0MPB3Map18remove__with__hashGsRP416AlexenderSokolov12moonmetamath3src4core10MMDatabaseE(self, key, hash) {
  let _tmp = 0;
  let _tmp$2 = hash & self.capacity_mask;
  while (true) {
    const i = _tmp;
    const idx = _tmp$2;
    const _bind = self.entries[idx];
    if (_bind === undefined) {
      return;
    } else {
      const _Some = _bind;
      const _entry = _Some;
      if (_entry.hash === hash && _entry.key === key) {
        _M0MPB3Map13remove__entryGsRP416AlexenderSokolov12moonmetamath3src4core10MMDatabaseE(self, _entry);
        _M0MPB3Map11shift__backGsRP416AlexenderSokolov12moonmetamath3src4core10MMDatabaseE(self, idx);
        self.size = self.size - 1 | 0;
        return;
      }
      if (i > _entry.psl) {
        return;
      }
      _tmp = i + 1 | 0;
      _tmp$2 = idx + 1 & self.capacity_mask;
      continue;
    }
  }
}
function _M0MPB3Map18remove__with__hashGsUsRP416AlexenderSokolov12moonmetamath3src4core9MMSessionEE(self, key, hash) {
  let _tmp = 0;
  let _tmp$2 = hash & self.capacity_mask;
  while (true) {
    const i = _tmp;
    const idx = _tmp$2;
    const _bind = self.entries[idx];
    if (_bind === undefined) {
      return;
    } else {
      const _Some = _bind;
      const _entry = _Some;
      if (_entry.hash === hash && _entry.key === key) {
        _M0MPB3Map13remove__entryGsRP416AlexenderSokolov12moonmetamath3src4core10MMDatabaseE(self, _entry);
        _M0MPB3Map11shift__backGsRP416AlexenderSokolov12moonmetamath3src4core10MMDatabaseE(self, idx);
        self.size = self.size - 1 | 0;
        return;
      }
      if (i > _entry.psl) {
        return;
      }
      _tmp = i + 1 | 0;
      _tmp$2 = idx + 1 & self.capacity_mask;
      continue;
    }
  }
}
function _M0MPB3Map18remove__with__hashGUssEbE(self, key, hash) {
  let _tmp = 0;
  let _tmp$2 = hash & self.capacity_mask;
  while (true) {
    const i = _tmp;
    const idx = _tmp$2;
    const _bind = self.entries[idx];
    if (_bind === undefined) {
      return;
    } else {
      const _Some = _bind;
      const _entry = _Some;
      let _tmp$3;
      if (_entry.hash === hash) {
        const _p = _entry.key;
        _tmp$3 = _p._0 === key._0 && _p._1 === key._1;
      } else {
        _tmp$3 = false;
      }
      if (_tmp$3) {
        _M0MPB3Map13remove__entryGUssEbE(self, _entry);
        _M0MPB3Map11shift__backGUssEbE(self, idx);
        self.size = self.size - 1 | 0;
        return;
      }
      if (i > _entry.psl) {
        return;
      }
      _tmp = i + 1 | 0;
      _tmp$2 = idx + 1 & self.capacity_mask;
      continue;
    }
  }
}
function _M0MPB3Map18remove__with__hashGsUsRP416AlexenderSokolov12moonmetamath3src4core8MMRepairEE(self, key, hash) {
  let _tmp = 0;
  let _tmp$2 = hash & self.capacity_mask;
  while (true) {
    const i = _tmp;
    const idx = _tmp$2;
    const _bind = self.entries[idx];
    if (_bind === undefined) {
      return;
    } else {
      const _Some = _bind;
      const _entry = _Some;
      if (_entry.hash === hash && _entry.key === key) {
        _M0MPB3Map13remove__entryGsRP416AlexenderSokolov12moonmetamath3src4core10MMDatabaseE(self, _entry);
        _M0MPB3Map11shift__backGsRP416AlexenderSokolov12moonmetamath3src4core10MMDatabaseE(self, idx);
        self.size = self.size - 1 | 0;
        return;
      }
      if (i > _entry.psl) {
        return;
      }
      _tmp = i + 1 | 0;
      _tmp$2 = idx + 1 & self.capacity_mask;
      continue;
    }
  }
}
function _M0MPB3Map6removeGsbE(self, key) {
  _M0MPB3Map18remove__with__hashGsbE(self, key, _M0IPC16string6StringPB4Hash4hash(key));
}
function _M0MPB3Map6removeGsRP416AlexenderSokolov12moonmetamath3src4core10MMDatabaseE(self, key) {
  _M0MPB3Map18remove__with__hashGsRP416AlexenderSokolov12moonmetamath3src4core10MMDatabaseE(self, key, _M0IPC16string6StringPB4Hash4hash(key));
}
function _M0MPB3Map6removeGsUsRP416AlexenderSokolov12moonmetamath3src4core9MMSessionEE(self, key) {
  _M0MPB3Map18remove__with__hashGsUsRP416AlexenderSokolov12moonmetamath3src4core9MMSessionEE(self, key, _M0IPC16string6StringPB4Hash4hash(key));
}
function _M0MPB3Map6removeGUssEbE(self, key) {
  _M0MPB3Map18remove__with__hashGUssEbE(self, key, _M0IP016_24default__implPB4Hash4hashGUssEE(key));
}
function _M0MPB3Map6removeGsUsRP416AlexenderSokolov12moonmetamath3src4core8MMRepairEE(self, key) {
  _M0MPB3Map18remove__with__hashGsUsRP416AlexenderSokolov12moonmetamath3src4core8MMRepairEE(self, key, _M0IPC16string6StringPB4Hash4hash(key));
}
function _M0MPC15array10FixedArray12fill_2einnerGORPB5EntryGsRP416AlexenderSokolov12moonmetamath3src4core10MMDatabaseEE(self, value, start, end) {
  const array_length = self.length;
  if (array_length > 0) {
    if (start >= 0 && start < array_length) {
      let length;
      if (end === undefined) {
        length = array_length - start | 0;
      } else {
        const _Some = end;
        const _e = _Some;
        length = _e >= start && _e <= array_length ? _e - start | 0 : $panic();
      }
      self.fill(value, start, start + length);
      return;
    } else {
      $panic();
      return;
    }
  } else {
    return;
  }
}
function _M0MPB3Map5clearGsRP416AlexenderSokolov12moonmetamath3src4core10MMDatabaseE(self) {
  _M0MPC15array10FixedArray12fill_2einnerGORPB5EntryGsRP416AlexenderSokolov12moonmetamath3src4core10MMDatabaseEE(self.entries, undefined, 0, undefined);
  self.size = 0;
  self.head = undefined;
  self.tail = -1;
}
function _M0MPB3Map4iterGsRPC14json4JsonE(self) {
  const curr_entry = new _M0TPB8MutLocalGORPB5EntryGsRPC14json4JsonEE(self.head);
  const len = self.size;
  const remaining = new _M0TPB8MutLocalGiE(len);
  return _M0MPB4Iter4IterGUsRPC14json4JsonEE(() => {
    _L: {
      if (remaining.val > 0) {
        const _bind = curr_entry.val;
        if (_bind === undefined) {
          break _L;
        } else {
          const _Some = _bind;
          const _x = _Some;
          const _key = _x.key;
          const _value = _x.value;
          const _next = _x.next;
          curr_entry.val = _next;
          remaining.val = remaining.val - 1 | 0;
          return { _0: _key, _1: _value };
        }
      } else {
        break _L;
      }
    }
    return undefined;
  }, len);
}
function _M0MPB3Map5iter2GsRPC14json4JsonE(self) {
  return _M0MPB3Map4iterGsRPC14json4JsonE(self);
}
function _M0IPB3MapPB2Eq5equalGsRPC14json4JsonE(self, that) {
  if (self.size === that.size) {
    const _it = _M0MPB3Map5iter2GsRPC14json4JsonE(self);
    while (true) {
      const _bind = _M0MPB5Iter24nextGsRPC14json4JsonE(_it);
      if (_bind === undefined) {
        return true;
      } else {
        const _Some = _bind;
        const _x = _Some;
        const _k = _x._0;
        const _v = _x._1;
        if (_M0MPB3Map12contains__kvGsRPC14json4JsonE(that, _k, _v)) {
        } else {
          return false;
        }
        continue;
      }
    }
  } else {
    return false;
  }
}
function _M0MPB5Iter24nextGsRPC14json4JsonE(self) {
  return _M0MPB4Iter4nextGUsRPC14json4JsonEE(self);
}
function _M0MPB6Hasher15combine__string(self, value) {
  const _bind = value.length;
  let _tmp = 0;
  while (true) {
    const i = _tmp;
    if (i < _bind) {
      _M0MPB6Hasher13combine__uint(self, value.charCodeAt(i));
      _tmp = i + 1 | 0;
      continue;
    } else {
      return;
    }
  }
}
function _M0IPC16string6StringPB4Hash13hash__combine(self, hasher) {
  _M0MPB6Hasher15combine__string(hasher, self);
}
function _M0IPC16string6StringPB4Hash4hash(self) {
  let acc = (_M0FPB4seed >>> 0) + (374761393 >>> 0) | 0;
  const _bind = self.length;
  let _tmp = 0;
  while (true) {
    const i = _tmp;
    if (i < _bind) {
      acc = (acc >>> 0) + (4 >>> 0) | 0;
      const v = self.charCodeAt(i);
      acc = _M0FPB13consume4__acc(acc, v);
      _tmp = i + 1 | 0;
      continue;
    } else {
      break;
    }
  }
  return _M0FPB13finalize__acc(acc);
}
function _M0MPC16double6Double7to__int(self) {
  return self !== self ? 0 : self >= 2147483647 ? 2147483647 : self <= -2147483648 ? -2147483648 : self | 0;
}
function _M0IPC16double6DoublePB4Show10to__string(self) {
  return String(self);
}
function _M0IPC15array9ArrayViewPB2Eq5equalGsE(self, other) {
  if ((self.end - self.start | 0) !== (other.end - other.start | 0)) {
    return false;
  }
  const _bind = self.end - self.start | 0;
  let _tmp = 0;
  while (true) {
    const i = _tmp;
    if (i < _bind) {
      const x = self.buf[self.start + i | 0];
      if (!(x === other.buf[other.start + i | 0])) {
        return false;
      }
      _tmp = i + 1 | 0;
      continue;
    } else {
      return true;
    }
  }
}
function _M0MPC15array12MutArrayView4swapGUiRP416AlexenderSokolov12moonmetamath3src4core12MMPairedPathEE(arr, i, j) {
  const temp = arr.buf[arr.start + i | 0];
  arr.buf[arr.start + i | 0] = arr.buf[arr.start + j | 0];
  arr.buf[arr.start + j | 0] = temp;
}
function _M0MPC15array12MutArrayView5sliceGUiRP416AlexenderSokolov12moonmetamath3src4core12MMPairedPathEE(arr, start, end) {
  const _bind = arr.end - arr.start | 0;
  if (start < 0 || (start > end || end > _bind)) {
    $panic();
  }
  return new _M0TPB12MutArrayViewGUiRP416AlexenderSokolov12moonmetamath3src4core12MMPairedPathEE(arr.buf, start + arr.start | 0, end + arr.start | 0);
}
function _M0MPC15array12MutArrayView14rev__in__placeGUiRP416AlexenderSokolov12moonmetamath3src4core12MMPairedPathEE(arr) {
  const len = arr.end - arr.start | 0;
  const mid_len = len / 2 | 0;
  let _tmp = 0;
  while (true) {
    const i = _tmp;
    if (i < mid_len) {
      const j = (len - i | 0) - 1 | 0;
      const temp = arr.buf[arr.start + i | 0];
      arr.buf[arr.start + i | 0] = arr.buf[arr.start + j | 0];
      arr.buf[arr.start + j | 0] = temp;
      _tmp = i + 1 | 0;
      continue;
    } else {
      return;
    }
  }
}
function _M0FPB17fixed__get__limit(len) {
  let _tmp = len;
  let _tmp$2 = 0;
  while (true) {
    const len$2 = _tmp;
    const limit = _tmp$2;
    if (len$2 > 0) {
      _tmp = len$2 / 2 | 0;
      _tmp$2 = limit + 1 | 0;
      continue;
    } else {
      return limit;
    }
  }
}
function _M0FPB23fixed__bubble__sort__byGUiRP416AlexenderSokolov12moonmetamath3src4core12MMPairedPathEE(arr, cmp) {
  const _bind = arr.end - arr.start | 0;
  let _tmp = 1;
  while (true) {
    const i = _tmp;
    if (i < _bind) {
      let _tmp$2 = i;
      while (true) {
        const j = _tmp$2;
        if (j > 0 && cmp(arr.buf[arr.start + (j - 1 | 0) | 0], arr.buf[arr.start + j | 0]) > 0) {
          _M0MPC15array12MutArrayView4swapGUiRP416AlexenderSokolov12moonmetamath3src4core12MMPairedPathEE(arr, j, j - 1 | 0);
          _tmp$2 = j - 1 | 0;
          continue;
        } else {
          break;
        }
      }
      _tmp = i + 1 | 0;
      continue;
    } else {
      return;
    }
  }
}
function _M0FPB24fixed__choose__pivot__byN7sort__2S3210GUiRP416AlexenderSokolov12moonmetamath3src4core12MMPairedPathEE(_env, a, b) {
  const swaps = _env._2;
  const cmp = _env._1;
  const arr = _env._0;
  if (cmp(arr.buf[arr.start + a | 0], arr.buf[arr.start + b | 0]) > 0) {
    _M0MPC15array12MutArrayView4swapGUiRP416AlexenderSokolov12moonmetamath3src4core12MMPairedPathEE(arr, a, b);
    swaps.val = swaps.val + 1 | 0;
    return;
  } else {
    return;
  }
}
function _M0FPB24fixed__choose__pivot__byN7sort__3S3211GUiRP416AlexenderSokolov12moonmetamath3src4core12MMPairedPathEE(_env, a, b, c) {
  _M0FPB24fixed__choose__pivot__byN7sort__2S3210GUiRP416AlexenderSokolov12moonmetamath3src4core12MMPairedPathEE(_env, a, b);
  _M0FPB24fixed__choose__pivot__byN7sort__2S3210GUiRP416AlexenderSokolov12moonmetamath3src4core12MMPairedPathEE(_env, b, c);
  _M0FPB24fixed__choose__pivot__byN7sort__2S3210GUiRP416AlexenderSokolov12moonmetamath3src4core12MMPairedPathEE(_env, a, b);
}
function _M0FPB24fixed__choose__pivot__byGUiRP416AlexenderSokolov12moonmetamath3src4core12MMPairedPathEE(arr, cmp) {
  const len = arr.end - arr.start | 0;
  const swaps = new _M0TPB8MutLocalGiE(0);
  const b = Math.imul(len / 4 | 0, 2) | 0;
  if (len >= 8) {
    const a = Math.imul(len / 4 | 0, 1) | 0;
    const c = Math.imul(len / 4 | 0, 3) | 0;
    const _env = { _0: arr, _1: cmp, _2: swaps };
    if (len > 50) {
      _M0FPB24fixed__choose__pivot__byN7sort__3S3211GUiRP416AlexenderSokolov12moonmetamath3src4core12MMPairedPathEE(_env, a - 1 | 0, a, a + 1 | 0);
      _M0FPB24fixed__choose__pivot__byN7sort__3S3211GUiRP416AlexenderSokolov12moonmetamath3src4core12MMPairedPathEE(_env, b - 1 | 0, b, b + 1 | 0);
      _M0FPB24fixed__choose__pivot__byN7sort__3S3211GUiRP416AlexenderSokolov12moonmetamath3src4core12MMPairedPathEE(_env, c - 1 | 0, c, c + 1 | 0);
    }
    _M0FPB24fixed__choose__pivot__byN7sort__3S3211GUiRP416AlexenderSokolov12moonmetamath3src4core12MMPairedPathEE(_env, a, b, c);
  }
  if (swaps.val === 12) {
    _M0MPC15array12MutArrayView14rev__in__placeGUiRP416AlexenderSokolov12moonmetamath3src4core12MMPairedPathEE(arr);
    return { _0: (len - b | 0) - 1 | 0, _1: true };
  } else {
    return { _0: b, _1: swaps.val === 0 };
  }
}
function _M0FPB21fixed__sift__down__byGUiRP416AlexenderSokolov12moonmetamath3src4core12MMPairedPathEE(arr, index, cmp) {
  const len = arr.end - arr.start | 0;
  let _tmp = index;
  let _tmp$2 = (Math.imul(index, 2) | 0) + 1 | 0;
  while (true) {
    const index$2 = _tmp;
    const child = _tmp$2;
    if (child < len) {
      const child$2 = (child + 1 | 0) < len && cmp(arr.buf[arr.start + child | 0], arr.buf[arr.start + (child + 1 | 0) | 0]) < 0 ? child + 1 | 0 : child;
      if (cmp(arr.buf[arr.start + index$2 | 0], arr.buf[arr.start + child$2 | 0]) >= 0) {
        return undefined;
      }
      _M0MPC15array12MutArrayView4swapGUiRP416AlexenderSokolov12moonmetamath3src4core12MMPairedPathEE(arr, index$2, child$2);
      _tmp = child$2;
      _tmp$2 = (Math.imul(child$2, 2) | 0) + 1 | 0;
      continue;
    } else {
      return;
    }
  }
}
function _M0FPB21fixed__heap__sort__byGUiRP416AlexenderSokolov12moonmetamath3src4core12MMPairedPathEE(arr, cmp) {
  const len = arr.end - arr.start | 0;
  const _bind = len / 2 | 0;
  let _tmp = _bind - 1 | 0;
  let _tmp$2 = _bind > 0;
  while (true) {
    const i = _tmp;
    const _more = _tmp$2;
    if (_more) {
      _M0FPB21fixed__sift__down__byGUiRP416AlexenderSokolov12moonmetamath3src4core12MMPairedPathEE(arr, i, cmp);
      _tmp = i - 1 | 0;
      _tmp$2 = i > 0;
      continue;
    } else {
      break;
    }
  }
  let _tmp$3 = len - 1 | 0;
  let _tmp$4 = len > 1;
  while (true) {
    const i = _tmp$3;
    const _more = _tmp$4;
    if (_more) {
      _M0MPC15array12MutArrayView4swapGUiRP416AlexenderSokolov12moonmetamath3src4core12MMPairedPathEE(arr, 0, i);
      _M0FPB21fixed__sift__down__byGUiRP416AlexenderSokolov12moonmetamath3src4core12MMPairedPathEE(_M0MPC15array12MutArrayView5sliceGUiRP416AlexenderSokolov12moonmetamath3src4core12MMPairedPathEE(arr, 0, i), 0, cmp);
      _tmp$3 = i - 1 | 0;
      _tmp$4 = i > 1;
      continue;
    } else {
      return;
    }
  }
}
function _M0FPB20fixed__partition__byGUiRP416AlexenderSokolov12moonmetamath3src4core12MMPairedPathEE(arr, cmp, pivot_index) {
  _M0MPC15array12MutArrayView4swapGUiRP416AlexenderSokolov12moonmetamath3src4core12MMPairedPathEE(arr, pivot_index, (arr.end - arr.start | 0) - 1 | 0);
  const pivot = arr.buf[arr.start + ((arr.end - arr.start | 0) - 1 | 0) | 0];
  const _bind = (arr.end - arr.start | 0) - 1 | 0;
  let _tmp = 0;
  let _tmp$2 = 0;
  let _tmp$3 = true;
  while (true) {
    const j = _tmp;
    const i = _tmp$2;
    const partitioned = _tmp$3;
    if (j < _bind) {
      if (cmp(arr.buf[arr.start + j | 0], pivot) < 0) {
        if (i !== j) {
          _M0MPC15array12MutArrayView4swapGUiRP416AlexenderSokolov12moonmetamath3src4core12MMPairedPathEE(arr, i, j);
          _tmp = j + 1 | 0;
          _tmp$2 = i + 1 | 0;
          _tmp$3 = false;
          continue;
        } else {
          _tmp = j + 1 | 0;
          _tmp$2 = i + 1 | 0;
          continue;
        }
      } else {
        _tmp = j + 1 | 0;
        continue;
      }
    } else {
      _M0MPC15array12MutArrayView4swapGUiRP416AlexenderSokolov12moonmetamath3src4core12MMPairedPathEE(arr, i, (arr.end - arr.start | 0) - 1 | 0);
      return { _0: i, _1: partitioned };
    }
  }
}
function _M0FPB28fixed__try__bubble__sort__byGUiRP416AlexenderSokolov12moonmetamath3src4core12MMPairedPathEE(arr, cmp) {
  const _bind = arr.end - arr.start | 0;
  let _tmp = 1;
  let _tmp$2 = 0;
  while (true) {
    const i = _tmp;
    const tries = _tmp$2;
    if (i < _bind) {
      let sorted;
      let _tmp$3 = i;
      let _tmp$4 = true;
      while (true) {
        const j = _tmp$3;
        const sorted$2 = _tmp$4;
        if (j > 0 && cmp(arr.buf[arr.start + (j - 1 | 0) | 0], arr.buf[arr.start + j | 0]) > 0) {
          _M0MPC15array12MutArrayView4swapGUiRP416AlexenderSokolov12moonmetamath3src4core12MMPairedPathEE(arr, j, j - 1 | 0);
          _tmp$3 = j - 1 | 0;
          _tmp$4 = false;
          continue;
        } else {
          sorted = sorted$2;
          break;
        }
      }
      if (!sorted) {
        const tries$2 = tries + 1 | 0;
        if (tries$2 > 8) {
          return false;
        }
        _tmp = i + 1 | 0;
        _tmp$2 = tries$2;
        continue;
      } else {
        _tmp = i + 1 | 0;
        continue;
      }
    } else {
      return true;
    }
  }
}
function _M0FPB22fixed__quick__sort__byGUiRP416AlexenderSokolov12moonmetamath3src4core12MMPairedPathEE(arr, cmp, pred, limit) {
  let _tmp = limit;
  let _tmp$2 = arr;
  let _tmp$3 = pred;
  let _tmp$4 = true;
  let _tmp$5 = true;
  while (true) {
    const limit$2 = _tmp;
    const arr$2 = _tmp$2;
    const pred$2 = _tmp$3;
    const was_partitioned = _tmp$4;
    const balanced = _tmp$5;
    const len = arr$2.end - arr$2.start | 0;
    if (len <= 16) {
      if (len >= 2) {
        _M0FPB23fixed__bubble__sort__byGUiRP416AlexenderSokolov12moonmetamath3src4core12MMPairedPathEE(arr$2, cmp);
      }
      return undefined;
    }
    if (limit$2 === 0) {
      _M0FPB21fixed__heap__sort__byGUiRP416AlexenderSokolov12moonmetamath3src4core12MMPairedPathEE(arr$2, cmp);
      return undefined;
    }
    const _bind = _M0FPB24fixed__choose__pivot__byGUiRP416AlexenderSokolov12moonmetamath3src4core12MMPairedPathEE(arr$2, cmp);
    const _pivot_index = _bind._0;
    const _likely_sorted = _bind._1;
    if (was_partitioned && (balanced && _likely_sorted)) {
      if (_M0FPB28fixed__try__bubble__sort__byGUiRP416AlexenderSokolov12moonmetamath3src4core12MMPairedPathEE(arr$2, cmp)) {
        return undefined;
      }
    }
    const _bind$2 = _M0FPB20fixed__partition__byGUiRP416AlexenderSokolov12moonmetamath3src4core12MMPairedPathEE(arr$2, cmp, _pivot_index);
    const _pivot = _bind$2._0;
    const _partitioned = _bind$2._1;
    const _p = len - _pivot | 0;
    const balanced$2 = (_pivot > _p ? _p : _pivot) >= (len / 8 | 0);
    const limit$3 = !balanced$2 ? limit$2 - 1 | 0 : limit$2;
    if (pred$2 === undefined) {
    } else {
      const _Some = pred$2;
      const _p$2 = _Some;
      if (cmp(_p$2, arr$2.buf[arr$2.start + _pivot | 0]) === 0) {
        let i;
        let _tmp$6 = _pivot;
        while (true) {
          const i$2 = _tmp$6;
          if (i$2 < len && cmp(_p$2, arr$2.buf[arr$2.start + i$2 | 0]) === 0) {
            _tmp$6 = i$2 + 1 | 0;
            continue;
          } else {
            i = i$2;
            break;
          }
        }
        _tmp = limit$3;
        _tmp$2 = _M0MPC15array12MutArrayView5sliceGUiRP416AlexenderSokolov12moonmetamath3src4core12MMPairedPathEE(arr$2, i, len);
        _tmp$4 = _partitioned;
        _tmp$5 = balanced$2;
        continue;
      }
    }
    const left = _M0MPC15array12MutArrayView5sliceGUiRP416AlexenderSokolov12moonmetamath3src4core12MMPairedPathEE(arr$2, 0, _pivot);
    const right = _M0MPC15array12MutArrayView5sliceGUiRP416AlexenderSokolov12moonmetamath3src4core12MMPairedPathEE(arr$2, _pivot + 1 | 0, len);
    if ((left.end - left.start | 0) < (right.end - right.start | 0)) {
      _M0FPB22fixed__quick__sort__byGUiRP416AlexenderSokolov12moonmetamath3src4core12MMPairedPathEE(left, cmp, pred$2, limit$3);
      _tmp = limit$3;
      _tmp$2 = right;
      _tmp$3 = arr$2.buf[arr$2.start + _pivot | 0];
      _tmp$4 = _partitioned;
      _tmp$5 = balanced$2;
      continue;
    } else {
      _M0FPB22fixed__quick__sort__byGUiRP416AlexenderSokolov12moonmetamath3src4core12MMPairedPathEE(right, cmp, arr$2.buf[arr$2.start + _pivot | 0], limit$3);
      _tmp = limit$3;
      _tmp$2 = left;
      _tmp$4 = _partitioned;
      _tmp$5 = balanced$2;
      continue;
    }
  }
}
function _M0MPC15array12MutArrayView8sort__byGUiRP416AlexenderSokolov12moonmetamath3src4core12MMPairedPathEE(self, cmp) {
  _M0FPB22fixed__quick__sort__byGUiRP416AlexenderSokolov12moonmetamath3src4core12MMPairedPathEE(self, cmp, undefined, _M0FPB17fixed__get__limit(self.end - self.start | 0));
}
function _M0MPC15array5Array8sort__byGUiRP416AlexenderSokolov12moonmetamath3src4core12MMPairedPathEE(self, cmp) {
  const _bind = self.len;
  _M0MPC15array12MutArrayView8sort__byGUiRP416AlexenderSokolov12moonmetamath3src4core12MMPairedPathEE(new _M0TPB12MutArrayViewGUiRP416AlexenderSokolov12moonmetamath3src4core12MMPairedPathEE(self.buf, 0, _bind), cmp);
}
function _M0MPC15array5Array12unsafe__blitGRP416AlexenderSokolov12moonmetamath3src4core11MMStepEventE(dst, dst_offset, src, src_offset, len) {
  _M0MPC15array10FixedArray12unsafe__blitGRPB17UnsafeMaybeUninitGRP416AlexenderSokolov12moonmetamath3src4core12MMPairedPathEE(dst.buf, dst_offset, src.buf, src_offset, len);
}
function _M0MPC15array5Array4makeGiE(len, elem) {
  const arr = _M0MPC15array5Array20unsafe__make__uninitGiE(len);
  let _tmp = 0;
  while (true) {
    const i = _tmp;
    if (i < len) {
      arr.buf[i] = elem;
      _tmp = i + 1 | 0;
      continue;
    } else {
      break;
    }
  }
  return arr;
}
function _M0MPC15array5Array6appendGRP416AlexenderSokolov12moonmetamath3src4core8GoalRuleE(self, other) {
  const src = other.buf;
  const src_offset = other.start;
  const append_len = other.end - other.start | 0;
  const old_len = self.len;
  const new_len = old_len + append_len | 0;
  if (new_len >= old_len) {
    if (new_len > self.buf.length) {
      _M0MPC15array5Array7reallocGRP416AlexenderSokolov12moonmetamath3src4core11MMStepEventE(self, new_len);
    }
    self.len = new_len;
    _M0MPB18UninitializedArray12unsafe__blitGRP416AlexenderSokolov12moonmetamath3src4core11MMStepEventE(self.buf, old_len, src, src_offset, append_len);
    return;
  } else {
    $panic();
    return;
  }
}
function _M0MPC15array5Array3popGUsRPB5ArrayGsEEE(self) {
  const len = self.len;
  if (len === 0) {
    return undefined;
  } else {
    const index = len - 1 | 0;
    const v = self.buf[index];
    self.len = index;
    return v;
  }
}
function _M0MPC15array5Array3popGiE(self) {
  const len = self.len;
  if (len === 0) {
    return undefined;
  } else {
    const index = len - 1 | 0;
    const v = self.buf[index];
    self.len = index;
    return v;
  }
}
function _M0MPC15array5Array4copyGRP416AlexenderSokolov12moonmetamath3src4core11MMStepEventE(self) {
  const len = self.len;
  if (len === 0) {
    return new _M0TPB5ArrayGRP416AlexenderSokolov12moonmetamath3src4core11MMStepEventE([], 0);
  }
  const arr = _M0MPC15array5Array20unsafe__make__uninitGRP416AlexenderSokolov12moonmetamath3src4core11MMStepEventE(len);
  _M0MPC15array5Array12unsafe__blitGRP416AlexenderSokolov12moonmetamath3src4core11MMStepEventE(arr, 0, self, 0, len);
  return arr;
}
function _M0IPC15array5ArrayPB2Eq5equalGUsRPB5ArrayGsEEE(self, other) {
  const self_len = self.len;
  const other_len = other.len;
  if (self_len === other_len) {
    let _tmp = 0;
    while (true) {
      const i = _tmp;
      if (i < self_len) {
        if (_M0IPC15tuple6Tuple2PB2Eq5equalGsRPB5ArrayGsEE(self.buf[i], other.buf[i])) {
        } else {
          return false;
        }
        _tmp = i + 1 | 0;
        continue;
      } else {
        return true;
      }
    }
  } else {
    return false;
  }
}
function _M0IPC15array5ArrayPB2Eq5equalGsE(self, other) {
  const self_len = self.len;
  const other_len = other.len;
  if (self_len === other_len) {
    let _tmp = 0;
    while (true) {
      const i = _tmp;
      if (i < self_len) {
        if (self.buf[i] === other.buf[i]) {
        } else {
          return false;
        }
        _tmp = i + 1 | 0;
        continue;
      } else {
        return true;
      }
    }
  } else {
    return false;
  }
}
function _M0IPC15array5ArrayPB2Eq5equalGRPC14json4JsonE(self, other) {
  const self_len = self.len;
  const other_len = other.len;
  if (self_len === other_len) {
    let _tmp = 0;
    while (true) {
      const i = _tmp;
      if (i < self_len) {
        if (_M0IPC14json4JsonPB2Eq5equal(self.buf[i], other.buf[i])) {
        } else {
          return false;
        }
        _tmp = i + 1 | 0;
        continue;
      } else {
        return true;
      }
    }
  } else {
    return false;
  }
}
function _M0IPC15array5ArrayPB2Eq5equalGRPB5ArrayGsEE(self, other) {
  const self_len = self.len;
  const other_len = other.len;
  if (self_len === other_len) {
    let _tmp = 0;
    while (true) {
      const i = _tmp;
      if (i < self_len) {
        if (_M0IPC15array5ArrayPB2Eq5equalGsE(self.buf[i], other.buf[i])) {
        } else {
          return false;
        }
        _tmp = i + 1 | 0;
        continue;
      } else {
        return true;
      }
    }
  } else {
    return false;
  }
}
function _M0MPC15array5Array3revGRP416AlexenderSokolov12moonmetamath3src4core16RepairStackEntryE(self) {
  const len = self.len;
  const arr = _M0MPC15array5Array20unsafe__make__uninitGRP416AlexenderSokolov12moonmetamath3src4core11MMStepEventE(len);
  let _tmp = 0;
  while (true) {
    const i = _tmp;
    if (i < len) {
      const _bind = (len - i | 0) - 1 | 0;
      const _bind$2 = self.buf[_bind];
      arr.buf[i] = _bind$2;
      _tmp = i + 1 | 0;
      continue;
    } else {
      break;
    }
  }
  return arr;
}
function _M0MPC15array5Array8containsGUssEE(self, value) {
  const _bind = self.len;
  const _bind$2 = self.buf;
  let _tmp = 0;
  while (true) {
    const _ = _tmp;
    if (_ < _bind) {
      const v = _bind$2[_];
      if (v._0 === value._0 && v._1 === value._1) {
        return true;
      }
      _tmp = _ + 1 | 0;
      continue;
    } else {
      return false;
    }
  }
}
function _M0MPC15array5Array8containsGRPC14json4JsonE(self, value) {
  const _bind = self.len;
  const _bind$2 = self.buf;
  let _tmp = 0;
  while (true) {
    const _ = _tmp;
    if (_ < _bind) {
      const v = _bind$2[_];
      if (_M0IPC14json4JsonPB2Eq5equal(v, value)) {
        return true;
      }
      _tmp = _ + 1 | 0;
      continue;
    } else {
      return false;
    }
  }
}
function _M0MPC15array5Array8containsGsE(self, value) {
  const _bind = self.len;
  const _bind$2 = self.buf;
  let _tmp = 0;
  while (true) {
    const _ = _tmp;
    if (_ < _bind) {
      const v = _bind$2[_];
      if (v === value) {
        return true;
      }
      _tmp = _ + 1 | 0;
      continue;
    } else {
      return false;
    }
  }
}
function _M0MPC15array5Array8containsGRPB5ArrayGsEE(self, value) {
  const _bind = self.len;
  const _bind$2 = self.buf;
  let _tmp = 0;
  while (true) {
    const _ = _tmp;
    if (_ < _bind) {
      const v = _bind$2[_];
      if (_M0IPC15array5ArrayPB2Eq5equalGsE(v, value)) {
        return true;
      }
      _tmp = _ + 1 | 0;
      continue;
    } else {
      return false;
    }
  }
}
function _M0MPC15array5Array8containsGRPB9ArrayViewGsEE(self, value) {
  const _bind = self.len;
  const _bind$2 = self.buf;
  let _tmp = 0;
  while (true) {
    const _ = _tmp;
    if (_ < _bind) {
      const v = _bind$2[_];
      if (_M0IPC15array9ArrayViewPB2Eq5equalGsE(v, value)) {
        return true;
      }
      _tmp = _ + 1 | 0;
      continue;
    } else {
      return false;
    }
  }
}
function _M0MPC15array5Array6searchGsE(self, value) {
  return _M0MPC15array9ArrayView6searchGsE(new _M0TPB9ArrayViewGsE(self.buf, 0, self.len), value);
}
function _M0MPC15array5Array6searchGRPB9ArrayViewGsEE(self, value) {
  return _M0MPC15array9ArrayView6searchGRPB9ArrayViewGsEE(new _M0TPB9ArrayViewGRPB9ArrayViewGsEE(self.buf, 0, self.len), value);
}
function _M0MPC15array5Array4joinGsE(self, separator) {
  return _M0MPC15array9ArrayView4joinGsE(new _M0TPB9ArrayViewGsE(self.buf, 0, self.len), separator);
}
function _M0FPC28internal7strconv10range__errGuE() {
  return new _M0DTPC16result6ResultGuRPB7FailureE3Err(new _M0DTPC15error5Error48moonbitlang_2fcore_2fbuiltin_2eFailure_2eFailure(_M0FPC28internal7strconv15range__err__str));
}
function _M0FPC28internal7strconv11syntax__errGRPC16string10StringViewE() {
  return new _M0DTPC16result6ResultGRPC16string10StringViewRPB7FailureE3Err(new _M0DTPC15error5Error48moonbitlang_2fcore_2fbuiltin_2eFailure_2eFailure(_M0FPC28internal7strconv16syntax__err__str));
}
function _M0FPC28internal7strconv11syntax__errGORPC28internal7strconv6NumberE() {
  return new _M0DTPC16result6ResultGORPC28internal7strconv6NumberRPB7FailureE3Err(new _M0DTPC15error5Error48moonbitlang_2fcore_2fbuiltin_2eFailure_2eFailure(_M0FPC28internal7strconv16syntax__err__str));
}
function _M0FPC28internal7strconv11syntax__errGuE() {
  return new _M0DTPC16result6ResultGuRPB7FailureE3Err(new _M0DTPC15error5Error48moonbitlang_2fcore_2fbuiltin_2eFailure_2eFailure(_M0FPC28internal7strconv16syntax__err__str));
}
function _M0FPC28internal7strconv11syntax__errGdE() {
  return new _M0DTPC16result6ResultGdRPB7FailureE3Err(new _M0DTPC15error5Error48moonbitlang_2fcore_2fbuiltin_2eFailure_2eFailure(_M0FPC28internal7strconv16syntax__err__str));
}
function _M0EPC16string10StringViewPC28internal7strconv12fold__digitsGlE(self, init, f) {
  let _tmp = self;
  let _tmp$2 = init;
  let _tmp$3 = 0;
  while (true) {
    const str = _tmp;
    const ret = _tmp$2;
    const len = _tmp$3;
    _L: {
      if ((str.end - str.start | 0) >= 1) {
        const _x = str.str.charCodeAt(str.start);
        if (_x >= 48 && _x <= 57) {
          const _x$2 = new _M0TPC16string10StringView(str.str, str.start + 1 | 0, str.end);
          _tmp = _x$2;
          _tmp$2 = f(_x - 48 | 0, ret);
          _tmp$3 = len + 1 | 0;
          continue;
        } else {
          if (_x === 95) {
            const _x$2 = new _M0TPC16string10StringView(str.str, str.start + 1 | 0, str.end);
            _tmp = _x$2;
            continue;
          } else {
            break _L;
          }
        }
      } else {
        break _L;
      }
    }
    return { _0: str, _1: ret, _2: len };
  }
}
function _M0FPC28internal7strconv13parse__digits(s, x) {
  return _M0EPC16string10StringViewPC28internal7strconv12fold__digitsGlE(s, x, (digit, acc) => BigInt.asUintN(64, BigInt.asUintN(64, acc * 10n) + BigInt.asUintN(64, BigInt(digit >>> 0))));
}
function _M0FPC28internal7strconv20try__parse__19digits(s, x) {
  let x$2 = x;
  let len = 0;
  let _tmp = s;
  while (true) {
    const s$2 = _tmp;
    let s$3;
    _L: {
      if ((s$2.end - s$2.start | 0) >= 1) {
        const _x = s$2.str.charCodeAt(s$2.start);
        if (_x >= 48 && _x <= 57) {
          const _x$2 = new _M0TPC16string10StringView(s$2.str, s$2.start + 1 | 0, s$2.end);
          if (BigInt.asUintN(64, x$2) < BigInt.asUintN(64, _M0FPC28internal7strconv17min__19digit__int)) {
            len = len + 1 | 0;
            x$2 = BigInt.asUintN(64, BigInt.asUintN(64, x$2 * 10n) + BigInt.asUintN(64, BigInt((_x - 48 | 0) >>> 0)));
            _tmp = _x$2;
            continue;
          } else {
            s$3 = s$2;
            break _L;
          }
        } else {
          if (_x === 95) {
            const _x$2 = new _M0TPC16string10StringView(s$2.str, s$2.start + 1 | 0, s$2.end);
            _tmp = _x$2;
            continue;
          } else {
            s$3 = s$2;
            break _L;
          }
        }
      } else {
        s$3 = s$2;
        break _L;
      }
    }
    return { _0: s$3, _1: x$2, _2: len };
  }
}
function _M0FPC28internal7strconv17parse__scientific(s) {
  let s$2 = s;
  let neg_exp = false;
  let rest;
  let ch;
  _L: {
    _L$2: {
      const _bind = s$2;
      if ((_bind.end - _bind.start | 0) >= 1) {
        const _x = _bind.str.charCodeAt(_bind.start);
        switch (_x) {
          case 43: {
            const _x$2 = new _M0TPC16string10StringView(_bind.str, _bind.start + 1 | 0, _bind.end);
            rest = _x$2;
            ch = _x;
            break _L$2;
          }
          case 45: {
            const _x$3 = new _M0TPC16string10StringView(_bind.str, _bind.start + 1 | 0, _bind.end);
            rest = _x$3;
            ch = _x;
            break _L$2;
          }
        }
      }
      break _L;
    }
    neg_exp = ch === 45;
    s$2 = rest;
  }
  _L$2: {
    const _bind = s$2;
    if ((_bind.end - _bind.start | 0) >= 1) {
      const _x = _bind.str.charCodeAt(_bind.start);
      if (_x >= 48 && _x <= 57) {
        const _bind$2 = _M0EPC16string10StringViewPC28internal7strconv12fold__digitsGlE(s$2, _M0FPC28internal7strconv17parse__scientificN8exp__numS3934, (digit, exp_num) => BigInt.asIntN(64, exp_num) < BigInt.asIntN(64, 65536n) ? BigInt.asUintN(64, BigInt.asUintN(64, 10n * exp_num) + BigInt.asUintN(64, BigInt(digit))) : exp_num);
        const _s = _bind$2._0;
        const _exp_num = _bind$2._1;
        return neg_exp ? { _0: _s, _1: BigInt.asUintN(64, -_exp_num) } : { _0: _s, _1: _exp_num };
      } else {
        break _L$2;
      }
    } else {
      break _L$2;
    }
  }
  return undefined;
}
function _M0FPC28internal7strconv13parse__number(s) {
  let s$2;
  let negative;
  _L: {
    let rest;
    _L$2: {
      if ((s.end - s.start | 0) >= 1) {
        const _x = s.str.charCodeAt(s.start);
        switch (_x) {
          case 45: {
            const _x$2 = new _M0TPC16string10StringView(s.str, s.start + 1 | 0, s.end);
            s$2 = _x$2;
            negative = true;
            break _L;
          }
          case 43: {
            const _x$3 = new _M0TPC16string10StringView(s.str, s.start + 1 | 0, s.end);
            rest = _x$3;
            break _L$2;
          }
          default: {
            rest = s;
            break _L$2;
          }
        }
      } else {
        rest = s;
        break _L$2;
      }
    }
    s$2 = rest;
    negative = false;
    break _L;
  }
  if ((s$2.end - s$2.start | 0) === 0) {
    return new _M0DTPC16result6ResultGORPC28internal7strconv6NumberRPC15error5ErrorE2Ok(undefined);
  }
  const _bind = _M0FPC28internal7strconv13parse__digits(s$2, 0n);
  const _s = _bind._0;
  const _mantissa = _bind._1;
  const _consumed = _bind._2;
  let mantissa = _mantissa;
  let s$3 = _s;
  let n_digits = _consumed;
  let n_after_dot = 0;
  let exponent = 0n;
  const _bind$2 = s$3;
  if ((_bind$2.end - _bind$2.start | 0) >= 1) {
    const _x = _bind$2.str.charCodeAt(_bind$2.start);
    if (_x === 46) {
      const _x$2 = new _M0TPC16string10StringView(_bind$2.str, _bind$2.start + 1 | 0, _bind$2.end);
      s$3 = _x$2;
      const _bind$3 = _M0FPC28internal7strconv13parse__digits(s$3, mantissa);
      const _new_s = _bind$3._0;
      const _new_mantissa = _bind$3._1;
      const _consumed_digit = _bind$3._2;
      s$3 = _new_s;
      mantissa = _new_mantissa;
      n_after_dot = _consumed_digit;
      exponent = BigInt.asUintN(64, -BigInt.asUintN(64, BigInt(n_after_dot)));
    }
  }
  n_digits = n_digits + n_after_dot | 0;
  if (n_digits === 0) {
    return new _M0DTPC16result6ResultGORPC28internal7strconv6NumberRPC15error5ErrorE2Ok(undefined);
  }
  let exp_number = 0n;
  let rest;
  _L$2: {
    _L$3: {
      const _bind$3 = s$3;
      if ((_bind$3.end - _bind$3.start | 0) >= 1) {
        const _x = _bind$3.str.charCodeAt(_bind$3.start);
        switch (_x) {
          case 101: {
            const _x$2 = new _M0TPC16string10StringView(_bind$3.str, _bind$3.start + 1 | 0, _bind$3.end);
            rest = _x$2;
            break _L$3;
          }
          case 69: {
            const _x$3 = new _M0TPC16string10StringView(_bind$3.str, _bind$3.start + 1 | 0, _bind$3.end);
            rest = _x$3;
            break _L$3;
          }
        }
      }
      break _L$2;
    }
    const _bind$3 = _M0FPC28internal7strconv17parse__scientific(rest);
    let _bind$4;
    if (_bind$3 === undefined) {
      return new _M0DTPC16result6ResultGORPC28internal7strconv6NumberRPC15error5ErrorE2Ok(undefined);
    } else {
      const _Some = _bind$3;
      _bind$4 = _Some;
    }
    const _new_s = _bind$4._0;
    const _exp_number_val = _bind$4._1;
    s$3 = _new_s;
    exp_number = _exp_number_val;
    exponent = BigInt.asUintN(64, exponent + exp_number);
  }
  const _bind$3 = s$3;
  if ((_bind$3.end - _bind$3.start | 0) === 0) {
    if (n_digits <= 19) {
      return new _M0DTPC16result6ResultGORPC28internal7strconv6NumberRPC15error5ErrorE2Ok(new _M0TPC28internal7strconv6Number(exponent, mantissa, negative, false));
    }
    n_digits = n_digits - 19 | 0;
    let many_digits = false;
    let _tmp = s.str;
    let _tmp$2 = s.start;
    let _tmp$3 = s.end;
    _L$3: while (true) {
      const s_str = _tmp;
      const s_start = _tmp$2;
      const s_end = _tmp$3;
      _L$4: {
        let rest$2;
        let ch;
        _L$5: {
          if ((s_end - s_start | 0) >= 1) {
            const _x = s_str.charCodeAt(s_start);
            switch (_x) {
              case 48: {
                const _x$2 = new _M0TPC16string10StringView(s_str, s_start + 1 | 0, s_end);
                rest$2 = _x$2;
                ch = _x;
                break _L$5;
              }
              case 46: {
                const _x$3 = new _M0TPC16string10StringView(s_str, s_start + 1 | 0, s_end);
                rest$2 = _x$3;
                ch = _x;
                break _L$5;
              }
              default: {
                break _L$4;
              }
            }
          } else {
            break _L$4;
          }
        }
        n_digits = n_digits - ((ch - 46 | 0) / 2 | 0) | 0;
        _tmp = rest$2.str;
        _tmp$2 = rest$2.start;
        _tmp$3 = rest$2.end;
        continue;
      }
      break;
    }
    if (n_digits > 0) {
      many_digits = true;
      mantissa = 0n;
      const _bind$4 = _M0FPC28internal7strconv20try__parse__19digits(s, mantissa);
      const _s$2 = _bind$4._0;
      const _new_mantissa = _bind$4._1;
      const _consumed_digit = _bind$4._2;
      mantissa = _new_mantissa;
      let _tmp$4;
      if (BigInt.asUintN(64, mantissa) >= BigInt.asUintN(64, _M0FPC28internal7strconv17min__19digit__int)) {
        _tmp$4 = _consumed_digit;
      } else {
        if (_M0MPC16string6String24char__length__ge_2einner(_s$2.str, 1, _s$2.start, _s$2.end)) {
          const _tmp$5 = _s$2.str;
          const _bind$5 = _M0MPC16string6String29offset__of__nth__char_2einner(_s$2.str, 1, _s$2.start, _s$2.end);
          let _tmp$6;
          if (_bind$5 === undefined) {
            _tmp$6 = _s$2.end;
          } else {
            const _Some = _bind$5;
            _tmp$6 = _Some;
          }
          const _x = new _M0TPC16string10StringView(_tmp$5, _tmp$6, _s$2.end);
          const _bind$6 = _M0FPC28internal7strconv20try__parse__19digits(_x, mantissa);
          const _new_mantissa$2 = _bind$6._1;
          const _consumed_digit$2 = _bind$6._2;
          mantissa = _new_mantissa$2;
          _tmp$4 = _consumed_digit$2;
        } else {
          return new _M0DTPC16result6ResultGORPC28internal7strconv6NumberRPC15error5ErrorE2Ok(undefined);
        }
      }
      exponent = BigInt.asUintN(64, BigInt(_tmp$4));
      exponent = BigInt.asUintN(64, exponent + exp_number);
    }
    return new _M0DTPC16result6ResultGORPC28internal7strconv6NumberRPC15error5ErrorE2Ok(new _M0TPC28internal7strconv6Number(exponent, mantissa, negative, many_digits));
  } else {
    return _M0FPC28internal7strconv11syntax__errGORPC28internal7strconv6NumberE();
  }
}
function _M0FPC28internal7strconv15parse__inf__nan(rest) {
  let pos;
  let rest$2;
  _L: {
    let rest$3;
    _L$2: {
      if ((rest.end - rest.start | 0) >= 1) {
        const _x = rest.str.charCodeAt(rest.start);
        switch (_x) {
          case 45: {
            const _x$2 = new _M0TPC16string10StringView(rest.str, rest.start + 1 | 0, rest.end);
            pos = false;
            rest$2 = _x$2;
            break _L;
          }
          case 43: {
            const _x$3 = new _M0TPC16string10StringView(rest.str, rest.start + 1 | 0, rest.end);
            rest$3 = _x$3;
            break _L$2;
          }
          default: {
            rest$3 = rest;
            break _L$2;
          }
        }
      } else {
        rest$3 = rest;
        break _L$2;
      }
    }
    pos = true;
    rest$2 = rest$3;
    break _L;
  }
  let _cursor_305 = 0;
  const _input_end_307 = rest$2.end - rest$2.start | 0;
  let _accept_state_308 = -1;
  let _match_end_309 = -1;
  let _labelled_block_result;
  _L$2: {
    let _labelled_block_result$2;
    _L$3: {
      if ((_cursor_305 + 2 | 0) < _input_end_307) {
        let _labelled_block_result$3;
        _L$4: {
          let _labelled_block_result$4;
          _L$5: {
            const _next_char_330 = rest$2.str.charCodeAt(rest$2.start + _cursor_305 | 0);
            _cursor_305 = _cursor_305 + 1 | 0;
            if (_next_char_330 < 79) {
              if (_next_char_330 < 74) {
                if (_next_char_330 < 73) {
                  _labelled_block_result = undefined;
                  break _L$2;
                } else {
                  _labelled_block_result$3 = undefined;
                  break _L$4;
                }
              } else {
                if (_next_char_330 > 77) {
                  _labelled_block_result$4 = undefined;
                  break _L$5;
                } else {
                  _labelled_block_result = undefined;
                  break _L$2;
                }
              }
            } else {
              if (_next_char_330 > 104) {
                if (_next_char_330 < 110) {
                  if (_next_char_330 < 106) {
                    _labelled_block_result$3 = undefined;
                    break _L$4;
                  } else {
                    _labelled_block_result = undefined;
                    break _L$2;
                  }
                } else {
                  if (_next_char_330 > 110) {
                    _labelled_block_result = undefined;
                    break _L$2;
                  } else {
                    _labelled_block_result$4 = undefined;
                    break _L$5;
                  }
                }
              } else {
                _labelled_block_result = undefined;
                break _L$2;
              }
            }
          }
          let _labelled_block_result$5;
          _L$6: {
            const _next_char_328 = rest$2.str.charCodeAt(rest$2.start + _cursor_305 | 0);
            _cursor_305 = _cursor_305 + 1 | 0;
            if (_next_char_328 < 66) {
              if (_next_char_328 < 65) {
                _labelled_block_result = undefined;
                break _L$2;
              } else {
                _labelled_block_result$5 = undefined;
                break _L$6;
              }
            } else {
              if (_next_char_328 > 96) {
                if (_next_char_328 < 98) {
                  _labelled_block_result$5 = undefined;
                  break _L$6;
                } else {
                  _labelled_block_result = undefined;
                  break _L$2;
                }
              } else {
                _labelled_block_result = undefined;
                break _L$2;
              }
            }
          }
          let _labelled_block_result$6;
          _L$7: {
            const _next_char_326 = rest$2.str.charCodeAt(rest$2.start + _cursor_305 | 0);
            _cursor_305 = _cursor_305 + 1 | 0;
            if (_next_char_326 < 79) {
              if (_next_char_326 < 78) {
                _labelled_block_result = undefined;
                break _L$2;
              } else {
                _labelled_block_result$6 = undefined;
                break _L$7;
              }
            } else {
              if (_next_char_326 > 109) {
                if (_next_char_326 < 111) {
                  _labelled_block_result$6 = undefined;
                  break _L$7;
                } else {
                  _labelled_block_result = undefined;
                  break _L$2;
                }
              } else {
                _labelled_block_result = undefined;
                break _L$2;
              }
            }
          }
          if (_cursor_305 < _input_end_307) {
            _labelled_block_result = undefined;
            break _L$2;
          } else {
            _accept_state_308 = 0;
            _match_end_309 = _cursor_305;
            _labelled_block_result = undefined;
            break _L$2;
          }
        }
        let _labelled_block_result$4;
        _L$5: {
          const _next_char_324 = rest$2.str.charCodeAt(rest$2.start + _cursor_305 | 0);
          _cursor_305 = _cursor_305 + 1 | 0;
          if (_next_char_324 < 79) {
            if (_next_char_324 < 78) {
              _labelled_block_result = undefined;
              break _L$2;
            } else {
              _labelled_block_result$4 = undefined;
              break _L$5;
            }
          } else {
            if (_next_char_324 > 109) {
              if (_next_char_324 < 111) {
                _labelled_block_result$4 = undefined;
                break _L$5;
              } else {
                _labelled_block_result = undefined;
                break _L$2;
              }
            } else {
              _labelled_block_result = undefined;
              break _L$2;
            }
          }
        }
        let _labelled_block_result$5;
        _L$6: {
          const _next_char_322 = rest$2.str.charCodeAt(rest$2.start + _cursor_305 | 0);
          _cursor_305 = _cursor_305 + 1 | 0;
          if (_next_char_322 < 71) {
            if (_next_char_322 < 70) {
              _labelled_block_result = undefined;
              break _L$2;
            } else {
              _labelled_block_result$5 = undefined;
              break _L$6;
            }
          } else {
            if (_next_char_322 > 101) {
              if (_next_char_322 < 103) {
                _labelled_block_result$5 = undefined;
                break _L$6;
              } else {
                _labelled_block_result = undefined;
                break _L$2;
              }
            } else {
              _labelled_block_result = undefined;
              break _L$2;
            }
          }
        }
        if (_cursor_305 < _input_end_307) {
          let _labelled_block_result$6;
          _L$7: {
            const _next_char_320 = rest$2.str.charCodeAt(rest$2.start + _cursor_305 | 0);
            _cursor_305 = _cursor_305 + 1 | 0;
            if (_next_char_320 < 74) {
              if (_next_char_320 < 73) {
                _labelled_block_result = undefined;
                break _L$2;
              } else {
                _labelled_block_result$6 = undefined;
                break _L$7;
              }
            } else {
              if (_next_char_320 > 104) {
                if (_next_char_320 < 106) {
                  _labelled_block_result$6 = undefined;
                  break _L$7;
                } else {
                  _labelled_block_result = undefined;
                  break _L$2;
                }
              } else {
                _labelled_block_result = undefined;
                break _L$2;
              }
            }
          }
          if ((_cursor_305 + 3 | 0) < _input_end_307) {
            let _labelled_block_result$7;
            _L$8: {
              const _next_char_318 = rest$2.str.charCodeAt(rest$2.start + _cursor_305 | 0);
              _cursor_305 = _cursor_305 + 1 | 0;
              if (_next_char_318 < 79) {
                if (_next_char_318 < 78) {
                  _labelled_block_result = undefined;
                  break _L$2;
                } else {
                  _labelled_block_result$7 = undefined;
                  break _L$8;
                }
              } else {
                if (_next_char_318 > 109) {
                  if (_next_char_318 < 111) {
                    _labelled_block_result$7 = undefined;
                    break _L$8;
                  } else {
                    _labelled_block_result = undefined;
                    break _L$2;
                  }
                } else {
                  _labelled_block_result = undefined;
                  break _L$2;
                }
              }
            }
            let _labelled_block_result$8;
            _L$9: {
              const _next_char_316 = rest$2.str.charCodeAt(rest$2.start + _cursor_305 | 0);
              _cursor_305 = _cursor_305 + 1 | 0;
              if (_next_char_316 < 74) {
                if (_next_char_316 < 73) {
                  _labelled_block_result = undefined;
                  break _L$2;
                } else {
                  _labelled_block_result$8 = undefined;
                  break _L$9;
                }
              } else {
                if (_next_char_316 > 104) {
                  if (_next_char_316 < 106) {
                    _labelled_block_result$8 = undefined;
                    break _L$9;
                  } else {
                    _labelled_block_result = undefined;
                    break _L$2;
                  }
                } else {
                  _labelled_block_result = undefined;
                  break _L$2;
                }
              }
            }
            let _labelled_block_result$9;
            _L$10: {
              const _next_char_314 = rest$2.str.charCodeAt(rest$2.start + _cursor_305 | 0);
              _cursor_305 = _cursor_305 + 1 | 0;
              if (_next_char_314 < 85) {
                if (_next_char_314 < 84) {
                  _labelled_block_result = undefined;
                  break _L$2;
                } else {
                  _labelled_block_result$9 = undefined;
                  break _L$10;
                }
              } else {
                if (_next_char_314 > 115) {
                  if (_next_char_314 < 117) {
                    _labelled_block_result$9 = undefined;
                    break _L$10;
                  } else {
                    _labelled_block_result = undefined;
                    break _L$2;
                  }
                } else {
                  _labelled_block_result = undefined;
                  break _L$2;
                }
              }
            }
            let _labelled_block_result$10;
            _L$11: {
              const _next_char_312 = rest$2.str.charCodeAt(rest$2.start + _cursor_305 | 0);
              _cursor_305 = _cursor_305 + 1 | 0;
              if (_next_char_312 < 90) {
                if (_next_char_312 < 89) {
                  _labelled_block_result = undefined;
                  break _L$2;
                } else {
                  _labelled_block_result$10 = undefined;
                  break _L$11;
                }
              } else {
                if (_next_char_312 > 120) {
                  if (_next_char_312 < 122) {
                    _labelled_block_result$10 = undefined;
                    break _L$11;
                  } else {
                    _labelled_block_result = undefined;
                    break _L$2;
                  }
                } else {
                  _labelled_block_result = undefined;
                  break _L$2;
                }
              }
            }
            if (_cursor_305 < _input_end_307) {
              _labelled_block_result = undefined;
              break _L$2;
            } else {
              _labelled_block_result$2 = undefined;
              break _L$3;
            }
          } else {
            _labelled_block_result = undefined;
            break _L$2;
          }
        } else {
          _labelled_block_result$2 = undefined;
          break _L$3;
        }
      } else {
        _labelled_block_result = undefined;
        break _L$2;
      }
    }
    _accept_state_308 = 1;
    _match_end_309 = _cursor_305;
    _labelled_block_result = undefined;
    break _L$2;
  }
  const _bind = _accept_state_308;
  switch (_bind) {
    case 0: {
      return new _M0DTPC16result6ResultGdRPC15error5ErrorE2Ok(_M0FPC16double14not__a__number);
    }
    case 1: {
      return pos ? new _M0DTPC16result6ResultGdRPC15error5ErrorE2Ok(_M0FPC16double8infinity) : new _M0DTPC16result6ResultGdRPC15error5ErrorE2Ok(_M0FPC16double13neg__infinity);
    }
    default: {
      return _M0FPC28internal7strconv11syntax__errGdE();
    }
  }
}
function _M0FPC28internal7strconv12checked__mul(a, b) {
  if (BigInt.asUintN(64, a) === BigInt.asUintN(64, 0n) || BigInt.asUintN(64, b) === BigInt.asUintN(64, 0n)) {
    return _M0FPC28internal7strconv12checked__mulN6constrS4062;
  }
  if (BigInt.asUintN(64, a) === BigInt.asUintN(64, 1n)) {
    return b;
  }
  if (BigInt.asUintN(64, b) === BigInt.asUintN(64, 1n)) {
    return a;
  }
  if ($i64_clz(b) === 0 || $i64_clz(a) === 0) {
    return undefined;
  }
  if (b === 0n) {
    $panic();
  }
  const quotient = BigInt.asUintN(64, BigInt.asUintN(64, 18446744073709551615n) / BigInt.asUintN(64, b));
  if (BigInt.asUintN(64, a) > BigInt.asUintN(64, quotient)) {
    return undefined;
  }
  return BigInt.asUintN(64, a * b);
}
function _M0FPC28internal7strconv17check__underscore(str) {
  if (_M0MPC16string10StringView20contains__code__unit(str, 95)) {
    let rest;
    if ((str.end - str.start | 0) >= 1) {
      const _x = str.str.charCodeAt(str.start);
      switch (_x) {
        case 43: {
          const _x$2 = new _M0TPC16string10StringView(str.str, str.start + 1 | 0, str.end);
          rest = _x$2;
          break;
        }
        case 45: {
          const _x$3 = new _M0TPC16string10StringView(str.str, str.start + 1 | 0, str.end);
          rest = _x$3;
          break;
        }
        default: {
          rest = str;
        }
      }
    } else {
      rest = str;
    }
    let rest$2;
    let allow_underscore;
    let hex;
    _L: {
      let _cursor_223 = 0;
      const _input_end_225 = rest.end - rest.start | 0;
      let _accept_state_226 = -1;
      let _match_end_227 = -1;
      let _labelled_block_result;
      _L$2: {
        if ((_cursor_223 + 1 | 0) < _input_end_225) {
          if (rest.str.charCodeAt(rest.start + _cursor_223 | 0) === 48) {
            _cursor_223 = _cursor_223 + 1 | 0;
            let _labelled_block_result$2;
            _L$3: {
              let _labelled_block_result$3;
              _L$4: {
                let _labelled_block_result$4;
                _L$5: {
                  const _next_char_229 = rest.str.charCodeAt(rest.start + _cursor_223 | 0);
                  _cursor_223 = _cursor_223 + 1 | 0;
                  if (_next_char_229 < 89) {
                    if (_next_char_229 < 79) {
                      if (_next_char_229 === 66) {
                        _labelled_block_result$2 = undefined;
                        break _L$3;
                      } else {
                        _labelled_block_result = undefined;
                        break _L$2;
                      }
                    } else {
                      if (_next_char_229 > 79) {
                        if (_next_char_229 < 88) {
                          _labelled_block_result = undefined;
                          break _L$2;
                        } else {
                          _labelled_block_result$4 = undefined;
                          break _L$5;
                        }
                      } else {
                        _labelled_block_result$3 = undefined;
                        break _L$4;
                      }
                    }
                  } else {
                    if (_next_char_229 > 97) {
                      if (_next_char_229 < 112) {
                        if (_next_char_229 < 99) {
                          _labelled_block_result$2 = undefined;
                          break _L$3;
                        } else {
                          if (_next_char_229 > 110) {
                            _labelled_block_result$3 = undefined;
                            break _L$4;
                          } else {
                            _labelled_block_result = undefined;
                            break _L$2;
                          }
                        }
                      } else {
                        if (_next_char_229 > 119) {
                          if (_next_char_229 < 121) {
                            _labelled_block_result$4 = undefined;
                            break _L$5;
                          } else {
                            _labelled_block_result = undefined;
                            break _L$2;
                          }
                        } else {
                          _labelled_block_result = undefined;
                          break _L$2;
                        }
                      }
                    } else {
                      _labelled_block_result = undefined;
                      break _L$2;
                    }
                  }
                }
                _accept_state_226 = 2;
                _match_end_227 = _cursor_223;
                _labelled_block_result = undefined;
                break _L$2;
              }
              _accept_state_226 = 1;
              _match_end_227 = _cursor_223;
              _labelled_block_result = undefined;
              break _L$2;
            }
            _accept_state_226 = 0;
            _match_end_227 = _cursor_223;
            _labelled_block_result = undefined;
            break _L$2;
          } else {
            _labelled_block_result = undefined;
            break _L$2;
          }
        } else {
          _labelled_block_result = undefined;
          break _L$2;
        }
      }
      const _bind = _accept_state_226;
      switch (_bind) {
        case 2: {
          const rest$3 = _M0MPC16string10StringView12unsafe__view(rest, _match_end_227, _input_end_225);
          rest$2 = rest$3;
          allow_underscore = true;
          hex = true;
          break _L;
        }
        case 1: {
          const rest$4 = _M0MPC16string10StringView12unsafe__view(rest, _match_end_227, _input_end_225);
          rest$2 = rest$4;
          allow_underscore = true;
          hex = false;
          break _L;
        }
        case 0: {
          const rest$5 = _M0MPC16string10StringView12unsafe__view(rest, _match_end_227, _input_end_225);
          rest$2 = rest$5;
          allow_underscore = true;
          hex = false;
          break _L;
        }
        default: {
          rest$2 = rest;
          allow_underscore = false;
          hex = false;
          break _L;
        }
      }
    }
    let _tmp = rest$2.str;
    let _tmp$2 = rest$2.start;
    let _tmp$3 = rest$2.end;
    let _tmp$4 = allow_underscore;
    let _tmp$5 = false;
    while (true) {
      const rest_str = _tmp;
      const rest_start = _tmp$2;
      const rest_end = _tmp$3;
      const allow_underscore$2 = _tmp$4;
      const follow_underscore = _tmp$5;
      let rest$3;
      _L$2: {
        _L$3: {
          let rest$4;
          _L$4: {
            _L$5: {
              let rest$5;
              _L$6: {
                let rest$6;
                _L$7: {
                  if ((rest_end - rest_start | 0) === 0) {
                    return true;
                  } else {
                    if ((rest_end - rest_start | 0) === 1) {
                      const _x = rest_str.charCodeAt(rest_start);
                      if (_x === 95) {
                        return false;
                      } else {
                        if (_x >= 48 && _x <= 57) {
                          const _x$2 = new _M0TPC16string10StringView(rest_str, rest_start + 1 | 0, rest_end);
                          rest$6 = _x$2;
                          break _L$7;
                        } else {
                          if (_x >= 97 && _x <= 102) {
                            const _x$2 = new _M0TPC16string10StringView(rest_str, rest_start + 1 | 0, rest_end);
                            if (hex) {
                              rest$5 = _x$2;
                              break _L$6;
                            } else {
                              if (_x === 101) {
                                if (follow_underscore === true) {
                                  break _L$5;
                                } else {
                                  rest$4 = _x$2;
                                  break _L$4;
                                }
                              } else {
                                if (follow_underscore === true) {
                                  break _L$3;
                                } else {
                                  rest$3 = _x$2;
                                  break _L$2;
                                }
                              }
                            }
                          } else {
                            if (_x >= 65 && _x <= 70) {
                              const _x$2 = new _M0TPC16string10StringView(rest_str, rest_start + 1 | 0, rest_end);
                              if (hex) {
                                rest$5 = _x$2;
                                break _L$6;
                              } else {
                                if (_x === 69) {
                                  if (follow_underscore === true) {
                                    break _L$5;
                                  } else {
                                    rest$4 = _x$2;
                                    break _L$4;
                                  }
                                } else {
                                  if (follow_underscore === true) {
                                    break _L$3;
                                  } else {
                                    rest$3 = _x$2;
                                    break _L$2;
                                  }
                                }
                              }
                            } else {
                              if (_x === 46) {
                                if (follow_underscore === true) {
                                  break _L$5;
                                } else {
                                  const _x$2 = new _M0TPC16string10StringView(rest_str, rest_start + 1 | 0, rest_end);
                                  rest$4 = _x$2;
                                  break _L$4;
                                }
                              } else {
                                if (_x === 43) {
                                  if (follow_underscore === true) {
                                    break _L$5;
                                  } else {
                                    const _x$2 = new _M0TPC16string10StringView(rest_str, rest_start + 1 | 0, rest_end);
                                    rest$4 = _x$2;
                                    break _L$4;
                                  }
                                } else {
                                  if (_x === 45) {
                                    if (follow_underscore === true) {
                                      break _L$5;
                                    } else {
                                      const _x$2 = new _M0TPC16string10StringView(rest_str, rest_start + 1 | 0, rest_end);
                                      rest$4 = _x$2;
                                      break _L$4;
                                    }
                                  } else {
                                    if (follow_underscore === true) {
                                      break _L$3;
                                    } else {
                                      const _bind = _M0MPC16string6String29offset__of__nth__char_2einner(rest_str, 1, rest_start, rest_end);
                                      let _tmp$6;
                                      if (_bind === undefined) {
                                        _tmp$6 = rest_end;
                                      } else {
                                        const _Some = _bind;
                                        _tmp$6 = _Some;
                                      }
                                      const _x$2 = new _M0TPC16string10StringView(rest_str, _tmp$6, rest_end);
                                      rest$3 = _x$2;
                                      break _L$2;
                                    }
                                  }
                                }
                              }
                            }
                          }
                        }
                      }
                    } else {
                      const _x = rest_str.charCodeAt(rest_start);
                      if (_x === 95) {
                        if (allow_underscore$2 === false) {
                          return false;
                        } else {
                          const _bind = rest_start + 1 | 0;
                          _tmp$2 = _bind;
                          _tmp$4 = false;
                          _tmp$5 = true;
                          continue;
                        }
                      } else {
                        if (_x >= 48 && _x <= 57) {
                          const _x$2 = new _M0TPC16string10StringView(rest_str, rest_start + 1 | 0, rest_end);
                          rest$6 = _x$2;
                          break _L$7;
                        } else {
                          if (_x >= 97 && _x <= 102) {
                            const _x$2 = new _M0TPC16string10StringView(rest_str, rest_start + 1 | 0, rest_end);
                            if (hex) {
                              rest$5 = _x$2;
                              break _L$6;
                            } else {
                              if (_x === 101) {
                                if (follow_underscore === true) {
                                  break _L$5;
                                } else {
                                  rest$4 = _x$2;
                                  break _L$4;
                                }
                              } else {
                                if (follow_underscore === true) {
                                  break _L$3;
                                } else {
                                  rest$3 = _x$2;
                                  break _L$2;
                                }
                              }
                            }
                          } else {
                            if (_x >= 65 && _x <= 70) {
                              const _x$2 = new _M0TPC16string10StringView(rest_str, rest_start + 1 | 0, rest_end);
                              if (hex) {
                                rest$5 = _x$2;
                                break _L$6;
                              } else {
                                if (_x === 69) {
                                  if (follow_underscore === true) {
                                    break _L$5;
                                  } else {
                                    rest$4 = _x$2;
                                    break _L$4;
                                  }
                                } else {
                                  if (follow_underscore === true) {
                                    break _L$3;
                                  } else {
                                    rest$3 = _x$2;
                                    break _L$2;
                                  }
                                }
                              }
                            } else {
                              if (_x === 46) {
                                if (follow_underscore === true) {
                                  break _L$5;
                                } else {
                                  const _x$2 = new _M0TPC16string10StringView(rest_str, rest_start + 1 | 0, rest_end);
                                  rest$4 = _x$2;
                                  break _L$4;
                                }
                              } else {
                                if (_x === 43) {
                                  if (follow_underscore === true) {
                                    break _L$5;
                                  } else {
                                    const _x$2 = new _M0TPC16string10StringView(rest_str, rest_start + 1 | 0, rest_end);
                                    rest$4 = _x$2;
                                    break _L$4;
                                  }
                                } else {
                                  if (_x === 45) {
                                    if (follow_underscore === true) {
                                      break _L$5;
                                    } else {
                                      const _x$2 = new _M0TPC16string10StringView(rest_str, rest_start + 1 | 0, rest_end);
                                      rest$4 = _x$2;
                                      break _L$4;
                                    }
                                  } else {
                                    if (follow_underscore === true) {
                                      break _L$3;
                                    } else {
                                      const _bind = _M0MPC16string6String29offset__of__nth__char_2einner(rest_str, 1, rest_start, rest_end);
                                      let _tmp$6;
                                      if (_bind === undefined) {
                                        _tmp$6 = rest_end;
                                      } else {
                                        const _Some = _bind;
                                        _tmp$6 = _Some;
                                      }
                                      const _x$2 = new _M0TPC16string10StringView(rest_str, _tmp$6, rest_end);
                                      rest$3 = _x$2;
                                      break _L$2;
                                    }
                                  }
                                }
                              }
                            }
                          }
                        }
                      }
                    }
                  }
                }
                _tmp = rest$6.str;
                _tmp$2 = rest$6.start;
                _tmp$3 = rest$6.end;
                _tmp$4 = true;
                _tmp$5 = false;
                continue;
              }
              _tmp = rest$5.str;
              _tmp$2 = rest$5.start;
              _tmp$3 = rest$5.end;
              _tmp$4 = true;
              _tmp$5 = false;
              continue;
            }
            return false;
          }
          _tmp = rest$4.str;
          _tmp$2 = rest$4.start;
          _tmp$3 = rest$4.end;
          _tmp$4 = false;
          _tmp$5 = false;
          continue;
        }
        return false;
      }
      _tmp = rest$3.str;
      _tmp$2 = rest$3.start;
      _tmp$3 = rest$3.end;
      _tmp$4 = false;
      _tmp$5 = false;
      continue;
    }
  } else {
    return true;
  }
}
function _M0FPC28internal7strconv14eisel__umul128(a, b) {
  const a_lo = BigInt.asUintN(64, a & 4294967295n);
  const a_hi = BigInt.asUintN(64, BigInt.asUintN(64, a) >> BigInt(32 & 63));
  const b_lo = BigInt.asUintN(64, b & 4294967295n);
  const b_hi = BigInt.asUintN(64, BigInt.asUintN(64, b) >> BigInt(32 & 63));
  const x = BigInt.asUintN(64, a_lo * b_lo);
  const y = BigInt.asUintN(64, BigInt.asUintN(64, a_hi * b_lo) + BigInt.asUintN(64, BigInt.asUintN(64, x) >> BigInt(32 & 63)));
  const z = BigInt.asUintN(64, BigInt.asUintN(64, a_lo * b_hi) + BigInt.asUintN(64, y & 4294967295n));
  const hi = BigInt.asUintN(64, BigInt.asUintN(64, BigInt.asUintN(64, a_hi * b_hi) + BigInt.asUintN(64, BigInt.asUintN(64, y) >> BigInt(32 & 63))) + BigInt.asUintN(64, BigInt.asUintN(64, z) >> BigInt(32 & 63)));
  return new _M0TPC28internal7strconv12EiselProduct(BigInt.asUintN(64, a * b), hi);
}
function _M0FPC28internal7strconv20try__eisel__lemire64(mantissa, exponent, negative) {
  if (BigInt.asUintN(64, mantissa) === BigInt.asUintN(64, 0n)) {
    return negative ? $i64_reinterpret_f64(9223372036854775808n) : 0;
  }
  if (BigInt.asIntN(64, exponent) < BigInt.asIntN(64, 18446744073709551268n) || BigInt.asIntN(64, exponent) > BigInt.asIntN(64, 347n)) {
    return _M0FPC16double14not__a__number;
  }
  const exponent$2 = Number(BigInt.asIntN(32, exponent)) | 0;
  const table_index = Math.imul(exponent$2 - -348 | 0, 2) | 0;
  const pow_hi = table_index >>> 0 < _M0FPC28internal7strconv27eisel__lemire__pow10__table.length ? _M0FPC28internal7strconv27eisel__lemire__pow10__table[table_index] : $oob();
  const _p = table_index + 1 | 0;
  const pow_lo = _p >>> 0 < _M0FPC28internal7strconv27eisel__lemire__pow10__table.length ? _M0FPC28internal7strconv27eisel__lemire__pow10__table[_p] : $oob();
  const pow_exp2 = 1 + (Math.imul(exponent$2, 108853) >> 15) | 0;
  const leading_zeros = $i64_clz(mantissa);
  const normalized = BigInt.asUintN(64, mantissa << BigInt(leading_zeros & 63));
  let result_exp2 = ((pow_exp2 + 63 | 0) + 1023 | 0) - leading_zeros | 0;
  const product = _M0FPC28internal7strconv14eisel__umul128(normalized, pow_hi);
  let product_hi = product.hi;
  let product_lo = product.lo;
  if (BigInt.asUintN(64, BigInt.asUintN(64, product_hi & 511n)) === BigInt.asUintN(64, 511n) && BigInt.asUintN(64, BigInt.asUintN(64, product_lo + normalized)) < BigInt.asUintN(64, normalized)) {
    const wider = _M0FPC28internal7strconv14eisel__umul128(normalized, pow_lo);
    let merged_hi = product_hi;
    const merged_lo = BigInt.asUintN(64, product_lo + wider.hi);
    if (BigInt.asUintN(64, merged_lo) < BigInt.asUintN(64, product_lo)) {
      merged_hi = BigInt.asUintN(64, merged_hi + 1n);
    }
    if (BigInt.asUintN(64, BigInt.asUintN(64, merged_hi & 511n)) === BigInt.asUintN(64, 511n) && (BigInt.asUintN(64, BigInt.asUintN(64, merged_lo + 1n)) === BigInt.asUintN(64, 0n) && BigInt.asUintN(64, BigInt.asUintN(64, wider.lo + normalized)) < BigInt.asUintN(64, normalized))) {
      return _M0FPC16double14not__a__number;
    }
    product_hi = merged_hi;
    product_lo = merged_lo;
  }
  const top_bit = Number(BigInt.asIntN(32, BigInt.asUintN(64, BigInt.asUintN(64, product_hi) >> BigInt(63 & 63)))) | 0;
  let result_mantissa = BigInt.asUintN(64, BigInt.asUintN(64, product_hi) >> BigInt(top_bit + 9 & 63));
  result_exp2 = result_exp2 - (1 - top_bit | 0) | 0;
  if (BigInt.asUintN(64, product_lo) === BigInt.asUintN(64, 0n) && (BigInt.asUintN(64, BigInt.asUintN(64, product_hi & 511n)) === BigInt.asUintN(64, 0n) && BigInt.asUintN(64, BigInt.asUintN(64, result_mantissa & 3n)) === BigInt.asUintN(64, 1n))) {
    return _M0FPC16double14not__a__number;
  }
  result_mantissa = BigInt.asUintN(64, result_mantissa + BigInt.asUintN(64, result_mantissa & 1n));
  result_mantissa = BigInt.asUintN(64, BigInt.asUintN(64, result_mantissa) >> BigInt(1 & 63));
  if (BigInt.asUintN(64, BigInt.asUintN(64, BigInt.asUintN(64, result_mantissa) >> BigInt(53 & 63))) > BigInt.asUintN(64, 0n)) {
    result_mantissa = BigInt.asUintN(64, BigInt.asUintN(64, result_mantissa) >> BigInt(1 & 63));
    result_exp2 = result_exp2 + 1 | 0;
  }
  if (result_exp2 <= 0 || result_exp2 >= 2047) {
    return _M0FPC16double14not__a__number;
  }
  const exponent_bits = BigInt.asUintN(64, BigInt.asUintN(64, BigInt(result_exp2 >>> 0)) << BigInt(52 & 63));
  let result_bits = BigInt.asUintN(64, exponent_bits | BigInt.asUintN(64, result_mantissa & 4503599627370495n));
  if (negative) {
    result_bits = BigInt.asUintN(64, result_bits | 9223372036854775808n);
  }
  return $i64_reinterpret_f64(result_bits);
}
function _M0MPC28internal7strconv7Decimal9new__priv() {
  return new _M0TPC28internal7strconv7Decimal($makebytes(800, 0), 0, 0, false, false, 0);
}
function _M0MPC28internal7strconv7Decimal4trim(self) {
  while (true) {
    let _tmp;
    if (self.digits_num > 0) {
      const _tmp$2 = self.digits;
      const _tmp$3 = self.digits_num - 1 | 0;
      _tmp = (_tmp$3 >>> 0 < _tmp$2.length ? _tmp$2[_tmp$3] : $oob()) === 0;
    } else {
      _tmp = false;
    }
    if (_tmp) {
      self.digits_num = self.digits_num - 1 | 0;
      continue;
    } else {
      break;
    }
  }
  if (self.digits_num === 0) {
    self.decimal_point = 0;
    return;
  } else {
    return;
  }
}
function _M0FPC28internal7strconv26parse__decimal__from__view(str) {
  const d = _M0MPC28internal7strconv7Decimal9new__priv();
  let has_dp = false;
  let has_digits = false;
  let rest;
  _L: {
    _L$2: {
      if ((str.end - str.start | 0) >= 1) {
        const _x = str.str.charCodeAt(str.start);
        switch (_x) {
          case 45: {
            const _x$2 = new _M0TPC16string10StringView(str.str, str.start + 1 | 0, str.end);
            d.negative = true;
            rest = _x$2;
            break;
          }
          case 43: {
            rest = new _M0TPC16string10StringView(str.str, str.start + 1 | 0, str.end);
            break;
          }
          default: {
            break _L$2;
          }
        }
      } else {
        break _L$2;
      }
      break _L;
    }
    rest = str;
  }
  let rest$2;
  let _tmp = rest;
  while (true) {
    const rest$3 = _tmp;
    let rest$4;
    _L$2: {
      _L$3: {
        if ((rest$3.end - rest$3.start | 0) >= 1) {
          const _x = rest$3.str.charCodeAt(rest$3.start);
          if (_x === 95) {
            const _x$2 = new _M0TPC16string10StringView(rest$3.str, rest$3.start + 1 | 0, rest$3.end);
            _tmp = _x$2;
            continue;
          } else {
            if (_x === 46) {
              const _x$2 = new _M0TPC16string10StringView(rest$3.str, rest$3.start + 1 | 0, rest$3.end);
              if (!has_dp) {
                has_dp = true;
                d.decimal_point = d.digits_num;
                _tmp = _x$2;
                continue;
              } else {
                const _bind = _M0FPC28internal7strconv11syntax__errGuE();
                if (_bind.$tag === 1) {
                  const _ok = _bind;
                  _ok._0;
                } else {
                  return _bind;
                }
              }
            } else {
              if (_x >= 48 && _x <= 57) {
                const _x$2 = new _M0TPC16string10StringView(rest$3.str, rest$3.start + 1 | 0, rest$3.end);
                has_digits = true;
                if (_x === 48 && d.digits_num === 0) {
                  d.decimal_point = d.decimal_point - 1 | 0;
                  _tmp = _x$2;
                  continue;
                }
                if (d.digits_num < d.digits.length) {
                  const _tmp$2 = d.digits;
                  const _tmp$3 = d.digits_num;
                  if (_tmp$3 >>> 0 < _tmp$2.length) {
                    _tmp$2[_tmp$3] = (_x - 48 | 0) & 255;
                  } else {
                    $oob();
                  }
                  d.digits_num = d.digits_num + 1 | 0;
                } else {
                  if (!has_dp) {
                    d.overflowed = d.overflowed + 1 | 0;
                  }
                  if (_x !== 48) {
                    d.truncated = true;
                  }
                }
                _tmp = _x$2;
                continue;
              } else {
                rest$4 = rest$3;
                break _L$3;
              }
            }
          }
        } else {
          rest$4 = rest$3;
          break _L$3;
        }
        break _L$2;
      }
      rest$2 = rest$4;
      break;
    }
    continue;
  }
  if (has_digits) {
    if (!has_dp) {
      d.decimal_point = d.digits_num;
    }
    let rest$3;
    let rest$4;
    _L$2: {
      _L$3: {
        if ((rest$2.end - rest$2.start | 0) >= 1) {
          const _x = rest$2.str.charCodeAt(rest$2.start);
          switch (_x) {
            case 101: {
              const _x$2 = new _M0TPC16string10StringView(rest$2.str, rest$2.start + 1 | 0, rest$2.end);
              rest$4 = _x$2;
              break _L$3;
            }
            case 69: {
              const _x$3 = new _M0TPC16string10StringView(rest$2.str, rest$2.start + 1 | 0, rest$2.end);
              rest$4 = _x$3;
              break _L$3;
            }
            default: {
              rest$3 = rest$2;
            }
          }
        } else {
          rest$3 = rest$2;
        }
        break _L$2;
      }
      let exp_sign = 1;
      let rest$5;
      if ((rest$4.end - rest$4.start | 0) >= 1) {
        const _x = rest$4.str.charCodeAt(rest$4.start);
        switch (_x) {
          case 43: {
            rest$5 = new _M0TPC16string10StringView(rest$4.str, rest$4.start + 1 | 0, rest$4.end);
            break;
          }
          case 45: {
            const _x$2 = new _M0TPC16string10StringView(rest$4.str, rest$4.start + 1 | 0, rest$4.end);
            exp_sign = -1;
            rest$5 = _x$2;
            break;
          }
          default: {
            rest$5 = rest$4;
          }
        }
      } else {
        rest$5 = rest$4;
      }
      _L$4: {
        _L$5: {
          if ((rest$5.end - rest$5.start | 0) >= 1) {
            const _x = rest$5.str.charCodeAt(rest$5.start);
            if (_x >= 48 && _x <= 57) {
              const effective_dp = d.decimal_point + d.overflowed | 0;
              const exp_limit = exp_sign > 0 ? (effective_dp < 311 ? 311 - effective_dp | 0 : 0) : effective_dp > -331 ? effective_dp + 331 | 0 : 0;
              let exp = 0;
              let rest$6;
              let _tmp$2 = rest$5;
              while (true) {
                const rest$7 = _tmp$2;
                let rest$8;
                _L$6: {
                  if ((rest$7.end - rest$7.start | 0) >= 1) {
                    const _x$2 = rest$7.str.charCodeAt(rest$7.start);
                    if (_x$2 === 95) {
                      const _x$3 = new _M0TPC16string10StringView(rest$7.str, rest$7.start + 1 | 0, rest$7.end);
                      _tmp$2 = _x$3;
                      continue;
                    } else {
                      if (_x$2 >= 48 && _x$2 <= 57) {
                        const _x$3 = new _M0TPC16string10StringView(rest$7.str, rest$7.start + 1 | 0, rest$7.end);
                        if (exp < exp_limit) {
                          exp = (Math.imul(exp, 10) | 0) + (_x$2 - 48 | 0) | 0;
                          if (exp > exp_limit) {
                            exp = exp_limit;
                          }
                        }
                        _tmp$2 = _x$3;
                        continue;
                      } else {
                        rest$8 = rest$7;
                        break _L$6;
                      }
                    }
                  } else {
                    rest$8 = rest$7;
                    break _L$6;
                  }
                }
                rest$6 = rest$8;
                break;
              }
              d.decimal_point = d.decimal_point + (Math.imul(exp_sign, exp) | 0) | 0;
              rest$3 = rest$6;
            } else {
              break _L$5;
            }
          } else {
            break _L$5;
          }
          break _L$4;
        }
        const _bind = _M0FPC28internal7strconv11syntax__errGRPC16string10StringViewE();
        if (_bind.$tag === 1) {
          const _ok = _bind;
          rest$3 = _ok._0;
        } else {
          return _bind;
        }
      }
    }
    if ((rest$3.end - rest$3.start | 0) === 0) {
      _M0MPC28internal7strconv7Decimal4trim(d);
      return new _M0DTPC16result6ResultGRPC28internal7strconv7DecimalRPC15error5ErrorE2Ok(d);
    } else {
      return _M0FPC28internal7strconv11syntax__errGRPC16string10StringViewE();
    }
  } else {
    return _M0FPC28internal7strconv11syntax__errGRPC16string10StringViewE();
  }
}
function _M0FPC28internal7strconv20parse__decimal__priv(str) {
  return _M0FPC28internal7strconv26parse__decimal__from__view(str);
}
function _M0FPC28internal7strconv14assemble__bits(mantissa, exponent, negative) {
  const biased_exp = exponent - _M0FPC28internal7strconv12double__info.bias | 0;
  let bits = BigInt.asUintN(64, mantissa & BigInt.asUintN(64, BigInt.asUintN(64, 1n << BigInt(_M0FPC28internal7strconv12double__info.mantissa_bits & 63)) - 1n));
  const exp_bits = BigInt.asUintN(64, BigInt(biased_exp & ((1 << _M0FPC28internal7strconv12double__info.exponent_bits) - 1 | 0)));
  bits = BigInt.asUintN(64, bits | BigInt.asUintN(64, exp_bits << BigInt(_M0FPC28internal7strconv12double__info.mantissa_bits & 63)));
  if (negative) {
    bits = BigInt.asUintN(64, bits | BigInt.asUintN(64, BigInt.asUintN(64, 1n << BigInt(_M0FPC28internal7strconv12double__info.mantissa_bits & 63)) << BigInt(_M0FPC28internal7strconv12double__info.exponent_bits & 63)));
  }
  return bits;
}
function _M0MPC28internal7strconv7Decimal17should__round__up(self, d) {
  if (d < 0 || d >= self.digits_num) {
    return false;
  }
  let _tmp;
  const _tmp$2 = self.digits;
  if ((d >>> 0 < _tmp$2.length ? _tmp$2[d] : $oob()) === 5) {
    _tmp = (d + 1 | 0) === self.digits_num;
  } else {
    _tmp = false;
  }
  if (_tmp) {
    if (self.truncated) {
      return true;
    }
    let _tmp$3;
    if (d > 0) {
      const _tmp$4 = self.digits;
      const _tmp$5 = d - 1 | 0;
      _tmp$3 = ((_tmp$5 >>> 0 < _tmp$4.length ? _tmp$4[_tmp$5] : $oob()) % 2 | 0) !== 0;
    } else {
      _tmp$3 = false;
    }
    return _tmp$3;
  }
  const _tmp$3 = self.digits;
  return (d >>> 0 < _tmp$3.length ? _tmp$3[d] : $oob()) >= 5;
}
function _M0MPC28internal7strconv7Decimal16rounded__integer(self) {
  if (self.decimal_point > 20) {
    return 18446744073709551615n;
  }
  let _tmp = 0n;
  let _tmp$2 = 0;
  while (true) {
    const n = _tmp;
    const i = _tmp$2;
    if (i < self.decimal_point && i < self.digits_num) {
      const _tmp$3 = BigInt.asUintN(64, n * 10n);
      const _tmp$4 = self.digits;
      const _p = i >>> 0 < _tmp$4.length ? _tmp$4[i] : $oob();
      _tmp = BigInt.asUintN(64, _tmp$3 + BigInt.asUintN(64, BigInt(_p)));
      _tmp$2 = i + 1 | 0;
      continue;
    } else {
      let n$2;
      let _tmp$3 = n;
      let _tmp$4 = i;
      while (true) {
        const n$3 = _tmp$3;
        const i$2 = _tmp$4;
        if (i$2 < self.decimal_point) {
          _tmp$3 = BigInt.asUintN(64, n$3 * 10n);
          _tmp$4 = i$2 + 1 | 0;
          continue;
        } else {
          n$2 = n$3;
          break;
        }
      }
      return _M0MPC28internal7strconv7Decimal17should__round__up(self, self.decimal_point) ? BigInt.asUintN(64, n$2 + 1n) : n$2;
    }
  }
}
function _M0MPC28internal7strconv7Decimal11new__digits(self, s) {
  const new_digits = (s >>> 0 < _M0FPC28internal7strconv19left__shift__cheats.length ? _M0FPC28internal7strconv19left__shift__cheats[s] : $oob())._0;
  const cheat_num = (s >>> 0 < _M0FPC28internal7strconv19left__shift__cheats.length ? _M0FPC28internal7strconv19left__shift__cheats[s] : $oob())._1;
  const _bind = cheat_num.length;
  let less;
  let _tmp = 0;
  while (true) {
    const i = _tmp;
    if (i < _bind) {
      const code_unit = cheat_num.charCodeAt(i);
      if (i >= self.digits_num) {
        less = true;
        break;
      }
      const d = code_unit - 48 | 0;
      const _tmp$2 = self.digits;
      if ((i >>> 0 < _tmp$2.length ? _tmp$2[i] : $oob()) !== d) {
        const _tmp$3 = self.digits;
        less = (i >>> 0 < _tmp$3.length ? _tmp$3[i] : $oob()) < d;
        break;
      }
      _tmp = i + 1 | 0;
      continue;
    } else {
      less = false;
      break;
    }
  }
  return less ? new_digits - 1 | 0 : new_digits;
}
function _M0MPC28internal7strconv7Decimal11left__shift(self, s) {
  const new_digits = _M0MPC28internal7strconv7Decimal11new__digits(self, s);
  let read_index = self.digits_num - 1 | 0;
  let write_index = self.digits_num + new_digits | 0;
  let acc = 0n;
  while (true) {
    if (read_index >= 0) {
      const _tmp = self.digits;
      const _tmp$2 = read_index;
      const _p = _tmp$2 >>> 0 < _tmp.length ? _tmp[_tmp$2] : $oob();
      const d = BigInt.asUintN(64, BigInt(_p));
      acc = BigInt.asUintN(64, acc + BigInt.asUintN(64, d << BigInt(s & 63)));
      if (10n === 0n) {
        $panic();
      }
      const quo = BigInt.asUintN(64, BigInt.asIntN(64, acc) / BigInt.asIntN(64, 10n));
      const rem = Number(BigInt.asIntN(32, BigInt.asUintN(64, acc - BigInt.asUintN(64, quo * 10n)))) | 0;
      write_index = write_index - 1 | 0;
      if (write_index < self.digits.length) {
        const _tmp$3 = self.digits;
        const _tmp$4 = write_index;
        if (_tmp$4 >>> 0 < _tmp$3.length) {
          _tmp$3[_tmp$4] = rem & 255;
        } else {
          $oob();
        }
      } else {
        if (rem !== 0) {
          self.truncated = true;
        }
      }
      acc = quo;
      read_index = read_index - 1 | 0;
      continue;
    } else {
      break;
    }
  }
  while (true) {
    if (BigInt.asIntN(64, acc) > BigInt.asIntN(64, 0n)) {
      if (10n === 0n) {
        $panic();
      }
      const quo = BigInt.asUintN(64, BigInt.asIntN(64, acc) / BigInt.asIntN(64, 10n));
      const rem = Number(BigInt.asIntN(32, BigInt.asUintN(64, acc - BigInt.asUintN(64, 10n * quo)))) | 0;
      write_index = write_index - 1 | 0;
      if (write_index < self.digits.length) {
        const _tmp = self.digits;
        const _tmp$2 = write_index;
        if (_tmp$2 >>> 0 < _tmp.length) {
          _tmp[_tmp$2] = rem & 255;
        } else {
          $oob();
        }
      } else {
        if (rem !== 0) {
          self.truncated = true;
        }
      }
      acc = quo;
      continue;
    } else {
      break;
    }
  }
  self.digits_num = self.digits_num + new_digits | 0;
  if (self.digits_num > self.digits.length) {
    self.digits_num = self.digits.length;
  }
  self.decimal_point = self.decimal_point + new_digits | 0;
  _M0MPC28internal7strconv7Decimal4trim(self);
}
function _M0MPC28internal7strconv7Decimal12right__shift(self, s) {
  let read_index = 0;
  let write_index = 0;
  let acc = 0n;
  while (true) {
    if (BigInt.asUintN(64, BigInt.asUintN(64, BigInt.asUintN(64, acc) >> BigInt(s & 63))) === BigInt.asUintN(64, 0n)) {
      if (read_index >= self.digits_num) {
        while (true) {
          if (BigInt.asUintN(64, BigInt.asUintN(64, BigInt.asUintN(64, acc) >> BigInt(s & 63))) === BigInt.asUintN(64, 0n)) {
            acc = BigInt.asUintN(64, acc * 10n);
            read_index = read_index + 1 | 0;
            continue;
          } else {
            break;
          }
        }
        break;
      }
      const _tmp = self.digits;
      const _tmp$2 = read_index;
      const d = _tmp$2 >>> 0 < _tmp.length ? _tmp[_tmp$2] : $oob();
      acc = BigInt.asUintN(64, BigInt.asUintN(64, acc * 10n) + BigInt.asUintN(64, BigInt(d)));
      read_index = read_index + 1 | 0;
      continue;
    } else {
      break;
    }
  }
  self.decimal_point = self.decimal_point - (read_index - 1 | 0) | 0;
  const mask = BigInt.asUintN(64, BigInt.asUintN(64, 1n << BigInt(s & 63)) - 1n);
  while (true) {
    if (read_index < self.digits_num) {
      const out = BigInt.asUintN(64, BigInt.asUintN(64, acc) >> BigInt(s & 63));
      const _tmp = self.digits;
      const _tmp$2 = write_index;
      if (_tmp$2 >>> 0 < _tmp.length) {
        _tmp[_tmp$2] = (Number(BigInt.asIntN(32, out)) | 0) & 255;
      } else {
        $oob();
      }
      write_index = write_index + 1 | 0;
      acc = BigInt.asUintN(64, acc & mask);
      const _tmp$3 = self.digits;
      const _tmp$4 = read_index;
      const d = _tmp$4 >>> 0 < _tmp$3.length ? _tmp$3[_tmp$4] : $oob();
      acc = BigInt.asUintN(64, BigInt.asUintN(64, acc * 10n) + BigInt.asUintN(64, BigInt(d)));
      read_index = read_index + 1 | 0;
      continue;
    } else {
      break;
    }
  }
  while (true) {
    if (BigInt.asUintN(64, acc) > BigInt.asUintN(64, 0n)) {
      const out = BigInt.asUintN(64, BigInt.asUintN(64, acc) >> BigInt(s & 63));
      if (write_index < self.digits.length) {
        const _tmp = self.digits;
        const _tmp$2 = write_index;
        if (_tmp$2 >>> 0 < _tmp.length) {
          _tmp[_tmp$2] = (Number(BigInt.asIntN(32, out)) | 0) & 255;
        } else {
          $oob();
        }
        write_index = write_index + 1 | 0;
      } else {
        if (BigInt.asUintN(64, out) > BigInt.asUintN(64, 0n)) {
          self.truncated = true;
        }
      }
      acc = BigInt.asUintN(64, acc & mask);
      acc = BigInt.asUintN(64, acc * 10n);
      continue;
    } else {
      break;
    }
  }
  self.digits_num = write_index;
  _M0MPC28internal7strconv7Decimal4trim(self);
}
function _M0MPC28internal7strconv7Decimal11shift__priv(self, s) {
  if (self.digits_num === 0) {
    return undefined;
  }
  let s$2 = s;
  if (s$2 > 0) {
    while (true) {
      if (s$2 > 59) {
        _M0MPC28internal7strconv7Decimal11left__shift(self, 59);
        s$2 = s$2 - 59 | 0;
        continue;
      } else {
        break;
      }
    }
    _M0MPC28internal7strconv7Decimal11left__shift(self, s$2);
  }
  if (s$2 < 0) {
    while (true) {
      if (s$2 < -59) {
        _M0MPC28internal7strconv7Decimal12right__shift(self, 59);
        s$2 = s$2 + 59 | 0;
        continue;
      } else {
        break;
      }
    }
    _M0MPC28internal7strconv7Decimal12right__shift(self, -s$2 | 0);
    return;
  } else {
    return;
  }
}
function _M0MPC28internal7strconv7Decimal16to__double__priv(self) {
  let exponent = 0;
  let mantissa = 0n;
  const effective_dp = self.decimal_point + self.overflowed | 0;
  if (self.digits_num === 0 || effective_dp < -330) {
    mantissa = 0n;
    exponent = _M0FPC28internal7strconv12double__info.bias;
    const bits = _M0FPC28internal7strconv14assemble__bits(mantissa, exponent, self.negative);
    return new _M0DTPC16result6ResultGdRPC15error5ErrorE2Ok($i64_reinterpret_f64(bits));
  }
  if (self.decimal_point > 310) {
    const _bind = _M0FPC28internal7strconv10range__errGuE();
    if (_bind.$tag === 1) {
      const _ok = _bind;
      _ok._0;
    } else {
      return _bind;
    }
  }
  self.decimal_point = self.decimal_point + self.overflowed | 0;
  while (true) {
    if (self.decimal_point > 0) {
      let n;
      if (self.decimal_point >= _M0FPC28internal7strconv6powtab.length) {
        n = 60;
      } else {
        const _p = self.decimal_point;
        n = _p >>> 0 < _M0FPC28internal7strconv6powtab.length ? _M0FPC28internal7strconv6powtab[_p] : $oob();
      }
      _M0MPC28internal7strconv7Decimal11shift__priv(self, -n | 0);
      exponent = exponent + n | 0;
      continue;
    } else {
      break;
    }
  }
  while (true) {
    let _tmp;
    if (self.decimal_point < 0) {
      _tmp = true;
    } else {
      let _tmp$2;
      if (self.decimal_point === 0) {
        const _tmp$3 = self.digits;
        _tmp$2 = (0 >>> 0 < _tmp$3.length ? _tmp$3[0] : $oob()) < 5;
      } else {
        _tmp$2 = false;
      }
      _tmp = _tmp$2;
    }
    if (_tmp) {
      let n;
      if ((-self.decimal_point | 0) >= _M0FPC28internal7strconv6powtab.length) {
        n = 60;
      } else {
        const _p = -self.decimal_point | 0;
        n = _p >>> 0 < _M0FPC28internal7strconv6powtab.length ? _M0FPC28internal7strconv6powtab[_p] : $oob();
      }
      _M0MPC28internal7strconv7Decimal11shift__priv(self, n);
      exponent = exponent - n | 0;
      continue;
    } else {
      break;
    }
  }
  exponent = exponent - 1 | 0;
  if (exponent < (_M0FPC28internal7strconv12double__info.bias + 1 | 0)) {
    const n = (_M0FPC28internal7strconv12double__info.bias + 1 | 0) - exponent | 0;
    _M0MPC28internal7strconv7Decimal11shift__priv(self, -n | 0);
    exponent = exponent + n | 0;
  }
  if ((exponent - _M0FPC28internal7strconv12double__info.bias | 0) >= ((1 << _M0FPC28internal7strconv12double__info.exponent_bits) - 1 | 0)) {
    const _bind = _M0FPC28internal7strconv10range__errGuE();
    if (_bind.$tag === 1) {
      const _ok = _bind;
      _ok._0;
    } else {
      return _bind;
    }
  }
  _M0MPC28internal7strconv7Decimal11shift__priv(self, _M0FPC28internal7strconv12double__info.mantissa_bits + 1 | 0);
  mantissa = _M0MPC28internal7strconv7Decimal16rounded__integer(self);
  if (BigInt.asUintN(64, mantissa) === BigInt.asUintN(64, BigInt.asUintN(64, 2n << BigInt(_M0FPC28internal7strconv12double__info.mantissa_bits & 63)))) {
    mantissa = BigInt.asUintN(64, BigInt.asIntN(64, mantissa) >> BigInt(1 & 63));
    exponent = exponent + 1 | 0;
    if ((exponent - _M0FPC28internal7strconv12double__info.bias | 0) >= ((1 << _M0FPC28internal7strconv12double__info.exponent_bits) - 1 | 0)) {
      const _bind = _M0FPC28internal7strconv10range__errGuE();
      if (_bind.$tag === 1) {
        const _ok = _bind;
        _ok._0;
      } else {
        return _bind;
      }
    }
  }
  if (BigInt.asUintN(64, BigInt.asUintN(64, mantissa & BigInt.asUintN(64, 1n << BigInt(_M0FPC28internal7strconv12double__info.mantissa_bits & 63)))) === BigInt.asUintN(64, 0n)) {
    exponent = _M0FPC28internal7strconv12double__info.bias;
  }
  const bits = _M0FPC28internal7strconv14assemble__bits(mantissa, exponent, self.negative);
  return new _M0DTPC16result6ResultGdRPC15error5ErrorE2Ok($i64_reinterpret_f64(bits));
}
function _M0FPC28internal7strconv17pow10__fast__path(exponent) {
  const _p = exponent & 31;
  return _p >>> 0 < _M0FPC28internal7strconv5table.length ? _M0FPC28internal7strconv5table[_p] : $oob();
}
function _M0MPC28internal7strconv6Number14is__fast__path(self) {
  return BigInt.asIntN(64, _M0FPC28internal7strconv25min__exponent__fast__path) <= BigInt.asIntN(64, self.exponent) && (BigInt.asIntN(64, self.exponent) <= BigInt.asIntN(64, _M0FPC28internal7strconv36max__exponent__disguised__fast__path) && (BigInt.asUintN(64, self.mantissa) <= BigInt.asUintN(64, _M0FPC28internal7strconv25max__mantissa__fast__path) && !self.many_digits));
}
function _M0MPC28internal7strconv6Number15try__fast__path(self) {
  if (_M0MPC28internal7strconv6Number14is__fast__path(self)) {
    let value;
    if (BigInt.asIntN(64, self.exponent) <= BigInt.asIntN(64, _M0FPC28internal7strconv25max__exponent__fast__path)) {
      const value$2 = $f64_convert_i64_u(BigInt.asUintN(64, self.mantissa));
      value = BigInt.asIntN(64, self.exponent) < BigInt.asIntN(64, 0n) ? value$2 / _M0FPC28internal7strconv17pow10__fast__path(-(Number(BigInt.asIntN(32, self.exponent)) | 0) | 0) : value$2 * _M0FPC28internal7strconv17pow10__fast__path(Number(BigInt.asIntN(32, self.exponent)) | 0);
    } else {
      const shift = BigInt.asUintN(64, self.exponent - _M0FPC28internal7strconv25max__exponent__fast__path);
      const _tmp = self.mantissa;
      const _p = Number(BigInt.asIntN(32, shift)) | 0;
      const _bind = _M0FPC28internal7strconv12checked__mul(_tmp, _p >>> 0 < _M0FPC28internal7strconv10int__pow10.length ? _M0FPC28internal7strconv10int__pow10[_p] : $oob());
      if (_bind === undefined) {
        return _M0DTPC16option6OptionGdE4None__;
      } else {
        const _Some = _bind;
        const _mantissa = _Some;
        if (BigInt.asUintN(64, _mantissa) > BigInt.asUintN(64, _M0FPC28internal7strconv25max__mantissa__fast__path)) {
          return _M0DTPC16option6OptionGdE4None__;
        }
        value = $f64_convert_i64_u(BigInt.asUintN(64, _mantissa)) * _M0FPC28internal7strconv17pow10__fast__path(Number(BigInt.asIntN(32, _M0FPC28internal7strconv25max__exponent__fast__path)) | 0);
      }
    }
    return new _M0DTPC16option6OptionGdE4Some(self.negative ? -value : value);
  } else {
    return _M0DTPC16option6OptionGdE4None__;
  }
}
function _M0FPC28internal7strconv13parse__double(str) {
  if (!((str.end - str.start | 0) === 0)) {
    if (_M0FPC28internal7strconv17check__underscore(str)) {
      const _bind = _M0FPC28internal7strconv13parse__number(str);
      let _bind$2;
      if (_bind.$tag === 1) {
        const _ok = _bind;
        _bind$2 = _ok._0;
      } else {
        return _bind;
      }
      if (_bind$2 === undefined) {
        return _M0FPC28internal7strconv15parse__inf__nan(str);
      } else {
        const _Some = _bind$2;
        const _num = _Some;
        const _bind$3 = _M0MPC28internal7strconv6Number15try__fast__path(_num);
        if (_bind$3.$tag === 1) {
          const _Some$2 = _bind$3;
          const _value = _Some$2._0;
          return new _M0DTPC16result6ResultGdRPC15error5ErrorE2Ok(_value);
        } else {
          const fast = _num.many_digits ? _M0FPC16double14not__a__number : _M0FPC28internal7strconv20try__eisel__lemire64(_num.mantissa, _num.exponent, _num.negative);
          if (fast !== fast) {
            const _bind$4 = _M0FPC28internal7strconv20parse__decimal__priv(str);
            let _tmp;
            if (_bind$4.$tag === 1) {
              const _ok = _bind$4;
              _tmp = _ok._0;
            } else {
              return _bind$4;
            }
            return _M0MPC28internal7strconv7Decimal16to__double__priv(_tmp);
          } else {
            return new _M0DTPC16result6ResultGdRPC15error5ErrorE2Ok(fast);
          }
        }
      }
    } else {
      return _M0FPC28internal7strconv11syntax__errGdE();
    }
  } else {
    return _M0FPC28internal7strconv11syntax__errGdE();
  }
}
function _M0IPC14json4JsonPB2Eq5equal(a, b) {
  switch (a.$tag) {
    case 0: {
      if (b.$tag === 0) {
        return true;
      } else {
        return false;
      }
    }
    case 1: {
      if (b.$tag === 1) {
        return true;
      } else {
        return false;
      }
    }
    case 2: {
      if (b.$tag === 2) {
        return true;
      } else {
        return false;
      }
    }
    case 3: {
      const _Number = a;
      const _a_num = _Number._0;
      if (b.$tag === 3) {
        const _Number$2 = b;
        const _b_num = _Number$2._0;
        return _a_num === _b_num;
      } else {
        return false;
      }
    }
    case 4: {
      const _String = a;
      const _a_str = _String._0;
      if (b.$tag === 4) {
        const _String$2 = b;
        const _b_str = _String$2._0;
        return _a_str === _b_str;
      } else {
        return false;
      }
    }
    case 5: {
      const _Array = a;
      const _a_arr = _Array._0;
      if (b.$tag === 5) {
        const _Array$2 = b;
        const _b_arr = _Array$2._0;
        return _M0IPC15array5ArrayPB2Eq5equalGRPC14json4JsonE(_a_arr, _b_arr);
      } else {
        return false;
      }
    }
    default: {
      const _Object = a;
      const _a_obj = _Object._0;
      if (b.$tag === 6) {
        const _Object$2 = b;
        const _b_obj = _Object$2._0;
        return _M0IPB3MapPB2Eq5equalGsRPC14json4JsonE(_a_obj, _b_obj);
      } else {
        return false;
      }
    }
  }
}
function _M0MPC14json4Json4JsonGdE(value) {
  return _M0IPC16double6DoublePC14json6ToJson8to__json(value);
}
function _M0FPC14json20offset__to__position(input, offset) {
  const _bind = _M0MPC16string10StringView11code__units(input);
  const _bind$2 = _bind.end - _bind.start | 0;
  const _bind$3 = offset < 0 ? 0 : offset > _bind$2 ? _bind$2 : offset;
  const _bind_buf = _bind.buf;
  const _bind_start = _bind.start;
  const _bind_end = _bind$3 + _bind.start | 0;
  const _bind$4 = _bind_end - _bind_start | 0;
  let _tmp = 0;
  let _tmp$2 = 1;
  let _tmp$3 = 0;
  while (true) {
    const _ = _tmp;
    const line = _tmp$2;
    const column = _tmp$3;
    if (_ < _bind$4) {
      const code_unit = _bind_buf[_bind_start + _ | 0];
      if (code_unit === 10) {
        _tmp = _ + 1 | 0;
        _tmp$2 = line + 1 | 0;
        _tmp$3 = 0;
        continue;
      } else {
        _tmp = _ + 1 | 0;
        _tmp$3 = column + 1 | 0;
        continue;
      }
    } else {
      return new _M0TPC14json8Position(line, column);
    }
  }
}
function _M0MPC14json12ParseContext21invalid__char_2einnerGORPC14json4JsonE(ctx, shift) {
  const offset = ctx.offset + shift | 0;
  return new _M0DTPC16result6ResultGORPC14json4JsonRPC14json10ParseErrorE3Err(new _M0DTPC15error5Error52moonbitlang_2fcore_2fjson_2eParseError_2eInvalidChar(_M0FPC14json20offset__to__position(ctx.input, offset), _M0MPC16option6Option10unwrap__orGcE(_M0MPC16string10StringView9get__char(ctx.input, offset), 65533)));
}
function _M0MPC14json12ParseContext21invalid__char_2einnerGcE(ctx, shift) {
  const offset = ctx.offset + shift | 0;
  return new _M0DTPC16result6ResultGcRPC14json10ParseErrorE3Err(new _M0DTPC15error5Error52moonbitlang_2fcore_2fjson_2eParseError_2eInvalidChar(_M0FPC14json20offset__to__position(ctx.input, offset), _M0MPC16option6Option10unwrap__orGcE(_M0MPC16string10StringView9get__char(ctx.input, offset), 65533)));
}
function _M0MPC14json12ParseContext21invalid__char_2einnerGiE(ctx, shift) {
  const offset = ctx.offset + shift | 0;
  return new _M0DTPC16result6ResultGiRPC14json10ParseErrorE3Err(new _M0DTPC15error5Error52moonbitlang_2fcore_2fjson_2eParseError_2eInvalidChar(_M0FPC14json20offset__to__position(ctx.input, offset), _M0MPC16option6Option10unwrap__orGcE(_M0MPC16string10StringView9get__char(ctx.input, offset), 65533)));
}
function _M0MPC14json12ParseContext21invalid__char_2einnerGsE(ctx, shift) {
  const offset = ctx.offset + shift | 0;
  return new _M0DTPC16result6ResultGsRPC14json10ParseErrorE3Err(new _M0DTPC15error5Error52moonbitlang_2fcore_2fjson_2eParseError_2eInvalidChar(_M0FPC14json20offset__to__position(ctx.input, offset), _M0MPC16option6Option10unwrap__orGcE(_M0MPC16string10StringView9get__char(ctx.input, offset), 65533)));
}
function _M0MPC14json12ParseContext21invalid__char_2einnerGuE(ctx, shift) {
  const offset = ctx.offset + shift | 0;
  return new _M0DTPC16result6ResultGuRPC14json10ParseErrorE3Err(new _M0DTPC15error5Error52moonbitlang_2fcore_2fjson_2eParseError_2eInvalidChar(_M0FPC14json20offset__to__position(ctx.input, offset), _M0MPC16option6Option10unwrap__orGcE(_M0MPC16string10StringView9get__char(ctx.input, offset), 65533)));
}
function _M0IPC16double6DoublePC14json6ToJson8to__json(self) {
  if (self !== self) {
    const _p = "NaN";
    return new _M0DTPC14json4Json6String(_p);
  } else {
    if (self > $i64_reinterpret_f64(9218868437227405311n)) {
      const _p = "Infinity";
      return new _M0DTPC14json4Json6String(_p);
    } else {
      if (self < $i64_reinterpret_f64(18442240474082181119n)) {
        const _p = "-Infinity";
        return new _M0DTPC14json4Json6String(_p);
      } else {
        const _p = undefined;
        return new _M0DTPC14json4Json6Number(self, _p);
      }
    }
  }
}
function _M0MPC14json12ParseContext21lex__skip__whitespace(ctx) {
  const end = ctx.end_offset;
  let _tmp;
  let _tmp$2 = ctx.offset;
  _L: while (true) {
    const offset = _tmp$2;
    if (offset >= end) {
      _tmp = offset;
      break;
    }
    _L$2: {
      const _bind = ctx.input;
      const _bind$2 = _bind.str.charCodeAt(_bind.start + offset | 0);
      switch (_bind$2) {
        case 32: {
          break _L$2;
        }
        case 9: {
          break _L$2;
        }
        case 13: {
          break _L$2;
        }
        case 10: {
          break _L$2;
        }
        default: {
          _tmp = offset;
          break _L;
        }
      }
    }
    _tmp$2 = offset + 1 | 0;
    continue;
  }
  ctx.offset = _tmp;
}
function _M0FPC14json12checked__mul(a, b) {
  if (BigInt.asUintN(64, a) === BigInt.asUintN(64, 0n) || BigInt.asUintN(64, b) === BigInt.asUintN(64, 0n)) {
    return _M0FPC14json12checked__mulN6constrS4361;
  }
  if (BigInt.asUintN(64, a) === BigInt.asUintN(64, 1n)) {
    return b;
  }
  if (BigInt.asUintN(64, b) === BigInt.asUintN(64, 1n)) {
    return a;
  }
  if ($i64_clz(b) === 0 || $i64_clz(a) === 0) {
    return undefined;
  }
  if (b === 0n) {
    $panic();
  }
  const quotient = BigInt.asUintN(64, BigInt.asUintN(64, 18446744073709551615n) / BigInt.asUintN(64, b));
  return BigInt.asUintN(64, a) > BigInt.asUintN(64, quotient) ? undefined : BigInt.asUintN(64, a * b);
}
function _M0FPC14json23json__pow10__fast__path(exponent) {
  const _p = exponent & 31;
  return _p >>> 0 < _M0FPC14json12pow10__table.length ? _M0FPC14json12pow10__table[_p] : $oob();
}
function _M0MPC14json14JsonNumberScan17try__fast__double(self) {
  if (BigInt.asUintN(64, self.mantissa) === BigInt.asUintN(64, 0n)) {
    return self.negative ? -0 : 0;
  }
  if (self.many_digits || (BigInt.asIntN(64, self.exponent) < BigInt.asIntN(64, 18446744073709551594n) || (BigInt.asIntN(64, self.exponent) > BigInt.asIntN(64, 37n) || BigInt.asUintN(64, self.mantissa) > BigInt.asUintN(64, 9007199254740992n)))) {
    return _M0FPC16double14not__a__number;
  }
  let value;
  if (BigInt.asIntN(64, self.exponent) <= BigInt.asIntN(64, 22n)) {
    const value$2 = $f64_convert_i64_u(BigInt.asUintN(64, self.mantissa));
    value = BigInt.asIntN(64, self.exponent) < BigInt.asIntN(64, 0n) ? value$2 / _M0FPC14json23json__pow10__fast__path(-(Number(BigInt.asIntN(32, self.exponent)) | 0) | 0) : value$2 * _M0FPC14json23json__pow10__fast__path(Number(BigInt.asIntN(32, self.exponent)) | 0);
  } else {
    const shift = BigInt.asUintN(64, self.exponent - 22n);
    const _tmp = self.mantissa;
    const _p = Number(BigInt.asIntN(32, shift)) | 0;
    const _bind = _M0FPC14json12checked__mul(_tmp, _p >>> 0 < _M0FPC14json17int__pow10__table.length ? _M0FPC14json17int__pow10__table[_p] : $oob());
    if (_bind === undefined) {
      return _M0FPC16double14not__a__number;
    } else {
      const _Some = _bind;
      const _mantissa = _Some;
      if (BigInt.asUintN(64, _mantissa) > BigInt.asUintN(64, 9007199254740992n)) {
        return _M0FPC16double14not__a__number;
      }
      value = $f64_convert_i64_u(BigInt.asUintN(64, _mantissa)) * _M0FPC14json23json__pow10__fast__path(22);
    }
  }
  return self.negative ? -value : value;
}
function _M0MPC14json12ParseContext17lex__integer__end(ctx, start, end) {
  const _bind = ctx.input;
  const negative = _bind.str.charCodeAt(_bind.start + start | 0) === 45;
  const number_start = negative ? start + 1 | 0 : start;
  let _tmp = number_start;
  let _tmp$2 = 0n;
  while (true) {
    const i = _tmp;
    const acc = _tmp$2;
    if (i >= end) {
      const value = negative ? BigInt.asUintN(64, -acc) : acc;
      const _bind$2 = $f64_convert_i64(BigInt.asIntN(64, value));
      const _bind$3 = undefined;
      return new _M0TPC14json11LexedNumber(_bind$3, _bind$2);
    }
    const _bind$2 = ctx.input;
    const digit = BigInt.asUintN(64, BigInt(_bind$2.str.charCodeAt(_bind$2.start + i | 0) - 48 | 0));
    if (10n === 0n) {
      $panic();
    }
    if (BigInt.asIntN(64, acc) > BigInt.asIntN(64, BigInt.asUintN(64, BigInt.asIntN(64, BigInt.asUintN(64, 9007199254740991n - digit)) / BigInt.asIntN(64, 10n)))) {
      const s = _M0MPC16string10StringView12unsafe__view(ctx.input, start, end);
      let _try_err;
      _L: {
        const _bind$3 = _M0FPC28internal7strconv13parse__double(s);
        let value;
        if (_bind$3.$tag === 1) {
          const _ok = _bind$3;
          value = _ok._0;
        } else {
          const _err = _bind$3;
          _try_err = _err._0;
          break _L;
        }
        const _bind$4 = s;
        return new _M0TPC14json11LexedNumber(_bind$4, value);
      }
      let _tmp$3;
      if (negative) {
        const _bind$3 = s;
        _tmp$3 = new _M0TPC14json11LexedNumber(_bind$3, _M0FPC16double13neg__infinity);
      } else {
        const _bind$3 = s;
        _tmp$3 = new _M0TPC14json11LexedNumber(_bind$3, _M0FPC16double8infinity);
      }
      return _tmp$3;
    }
    _tmp = i + 1 | 0;
    _tmp$2 = BigInt.asUintN(64, BigInt.asUintN(64, acc * 10n) + digit);
    continue;
  }
}
function _M0MPC14json12ParseContext18scan__json__number(ctx, start, end) {
  const _bind = ctx.input;
  const negative = _bind.str.charCodeAt(_bind.start + start | 0) === 45;
  let has_decimal = false;
  let has_exponent = false;
  let exponent_negative = false;
  let exponent_part = 0n;
  let fractional_digits = 0;
  let mantissa = 0n;
  let significant_digits = 0;
  let seen_nonzero = false;
  const _bind$2 = negative ? start + 1 | 0 : start;
  let _tmp = _bind$2;
  while (true) {
    const i = _tmp;
    if (i < end) {
      _L: {
        _L$2: {
          const _bind$3 = ctx.input;
          const _bind$4 = _bind$3.str.charCodeAt(_bind$3.start + i | 0);
          if (_bind$4 >= 48 && _bind$4 <= 57) {
            const digit = _bind$4 - 48 | 0;
            if (has_exponent) {
              if (BigInt.asIntN(64, exponent_part) < BigInt.asIntN(64, 100000n)) {
                const next_exponent = BigInt.asUintN(64, BigInt.asUintN(64, exponent_part * 10n) + BigInt.asUintN(64, BigInt(digit)));
                exponent_part = BigInt.asIntN(64, next_exponent) > BigInt.asIntN(64, 100000n) ? 100000n : next_exponent;
              }
            } else {
              if (has_decimal) {
                fractional_digits = fractional_digits + 1 | 0;
              }
              if (digit !== 0 || seen_nonzero) {
                seen_nonzero = true;
                significant_digits = significant_digits + 1 | 0;
                if (significant_digits <= 19) {
                  mantissa = BigInt.asUintN(64, BigInt.asUintN(64, mantissa * 10n) + BigInt.asUintN(64, BigInt(digit >>> 0)));
                }
              }
            }
          } else {
            if (_bind$4 === 46) {
              has_decimal = true;
            } else {
              if (_bind$4 === 101) {
                break _L$2;
              } else {
                if (_bind$4 === 69) {
                  break _L$2;
                }
              }
            }
          }
          break _L;
        }
        has_exponent = true;
        if ((i + 1 | 0) < end) {
          const _bind$3 = ctx.input;
          const next = _bind$3.str.charCodeAt(_bind$3.start + (i + 1 | 0) | 0);
          if (next === 45) {
            exponent_negative = true;
          }
        }
      }
      _tmp = i + 1 | 0;
      continue;
    } else {
      break;
    }
  }
  const exponent_part$2 = exponent_negative ? BigInt.asUintN(64, -exponent_part) : exponent_part;
  return new _M0TPC14json14JsonNumberScan(negative, !has_decimal && !has_exponent, mantissa, BigInt.asUintN(64, exponent_part$2 - BigInt.asUintN(64, BigInt(fractional_digits))), significant_digits > 19);
}
function _M0MPC14json12ParseContext18lex__number__value(ctx, start, end) {
  const scan = _M0MPC14json12ParseContext18scan__json__number(ctx, start, end);
  if (scan.is_integer) {
    if (!scan.many_digits && (BigInt.asUintN(64, scan.exponent) === BigInt.asUintN(64, 0n) && BigInt.asUintN(64, scan.mantissa) <= BigInt.asUintN(64, 9007199254740991n))) {
      const v = $f64_convert_i64(BigInt.asIntN(64, scan.mantissa));
      const value = scan.negative ? -v : v;
      const _bind = undefined;
      return new _M0TPC14json11LexedNumber(_bind, value);
    }
    return _M0MPC14json12ParseContext17lex__integer__end(ctx, start, end);
  }
  const fast = _M0MPC14json14JsonNumberScan17try__fast__double(scan);
  if (!(fast !== fast)) {
    const _bind = undefined;
    return new _M0TPC14json11LexedNumber(_bind, fast);
  }
  if (!scan.many_digits) {
    const fast$2 = _M0FPC28internal7strconv20try__eisel__lemire64(scan.mantissa, scan.exponent, scan.negative);
    if (!(fast$2 !== fast$2)) {
      const _bind = undefined;
      return new _M0TPC14json11LexedNumber(_bind, fast$2);
    }
  }
  const s = _M0MPC16string10StringView12unsafe__view(ctx.input, start, end);
  let _try_err;
  _L: {
    const _bind = _M0FPC28internal7strconv13parse__double(s);
    let d;
    if (_bind.$tag === 1) {
      const _ok = _bind;
      d = _ok._0;
    } else {
      const _err = _bind;
      _try_err = _err._0;
      break _L;
    }
    const _bind$2 = undefined;
    return new _M0TPC14json11LexedNumber(_bind$2, d);
  }
  if (scan.negative) {
    const _bind = s;
    return new _M0TPC14json11LexedNumber(_bind, _M0FPC16double13neg__infinity);
  } else {
    const _bind = s;
    return new _M0TPC14json11LexedNumber(_bind, _M0FPC16double8infinity);
  }
}
function _M0MPC14json12ParseContext16lex__number__end(ctx, start, end) {
  const number = _M0MPC14json12ParseContext18lex__number__value(ctx, start, end);
  if (ctx.preserve_number_repr) {
    const _bind = number.value;
    const _bind$2 = _M0MPC16string10StringView12unsafe__view(ctx.input, start, end);
    return new _M0TPC14json11LexedNumber(_bind$2, _bind);
  } else {
    return number;
  }
}
function _M0MPC14json12ParseContext20reject__char_2einnerGcE(ctx, blame) {
  if (ctx.offset < ctx.end_offset) {
    const _tmp = ctx.offset;
    const _bind = _M0MPC16string10StringView9get__char(ctx.input, ctx.offset);
    let _tmp$2;
    if (_bind === -1) {
      _tmp$2 = 1;
    } else {
      const _Some = _bind;
      const _c = _Some;
      const _p = _c;
      _tmp$2 = _p <= 65535 ? 1 : 2;
    }
    ctx.offset = _tmp + _tmp$2 | 0;
    return _M0MPC14json12ParseContext21invalid__char_2einnerGcE(ctx, blame - ctx.offset | 0);
  } else {
    return new _M0DTPC16result6ResultGcRPC14json10ParseErrorE3Err(_M0DTPC15error5Error51moonbitlang_2fcore_2fjson_2eParseError_2eInvalidEof__);
  }
}
function _M0MPC14json12ParseContext20reject__char_2einnerGiE(ctx, blame) {
  if (ctx.offset < ctx.end_offset) {
    const _tmp = ctx.offset;
    const _bind = _M0MPC16string10StringView9get__char(ctx.input, ctx.offset);
    let _tmp$2;
    if (_bind === -1) {
      _tmp$2 = 1;
    } else {
      const _Some = _bind;
      const _c = _Some;
      const _p = _c;
      _tmp$2 = _p <= 65535 ? 1 : 2;
    }
    ctx.offset = _tmp + _tmp$2 | 0;
    return _M0MPC14json12ParseContext21invalid__char_2einnerGiE(ctx, blame - ctx.offset | 0);
  } else {
    return new _M0DTPC16result6ResultGiRPC14json10ParseErrorE3Err(_M0DTPC15error5Error51moonbitlang_2fcore_2fjson_2eParseError_2eInvalidEof__);
  }
}
function _M0MPC14json12ParseContext20reject__char_2einnerGuE(ctx, blame) {
  if (ctx.offset < ctx.end_offset) {
    const _tmp = ctx.offset;
    const _bind = _M0MPC16string10StringView9get__char(ctx.input, ctx.offset);
    let _tmp$2;
    if (_bind === -1) {
      _tmp$2 = 1;
    } else {
      const _Some = _bind;
      const _c = _Some;
      const _p = _c;
      _tmp$2 = _p <= 65535 ? 1 : 2;
    }
    ctx.offset = _tmp + _tmp$2 | 0;
    return _M0MPC14json12ParseContext21invalid__char_2einnerGuE(ctx, blame - ctx.offset | 0);
  } else {
    return new _M0DTPC16result6ResultGuRPC14json10ParseErrorE3Err(_M0DTPC15error5Error51moonbitlang_2fcore_2fjson_2eParseError_2eInvalidEof__);
  }
}
function _M0MPC14json12ParseContext12reject__charGcE(ctx, blame$46$opt) {
  let blame;
  if (blame$46$opt === undefined) {
    blame = ctx.offset;
  } else {
    const _Some = blame$46$opt;
    blame = _Some;
  }
  return _M0MPC14json12ParseContext20reject__char_2einnerGcE(ctx, blame);
}
function _M0MPC14json12ParseContext12reject__charGiE(ctx, blame$46$opt) {
  let blame;
  if (blame$46$opt === undefined) {
    blame = ctx.offset;
  } else {
    const _Some = blame$46$opt;
    blame = _Some;
  }
  return _M0MPC14json12ParseContext20reject__char_2einnerGiE(ctx, blame);
}
function _M0MPC14json12ParseContext16lex__hex__digits(ctx, n) {
  let _tmp;
  let _tmp$2 = 0;
  let _tmp$3 = 0;
  while (true) {
    const _ = _tmp$2;
    const r = _tmp$3;
    if (_ < n) {
      if (ctx.offset < ctx.end_offset) {
        const _bind = ctx.input;
        const unit = _bind.str.charCodeAt(_bind.start + ctx.offset | 0);
        let d;
        if (unit >= 48 && unit <= 57) {
          d = unit - 48 | 0;
        } else {
          if (unit >= 65 && unit <= 70) {
            d = (unit - 65 | 0) + 10 | 0;
          } else {
            if (unit >= 97 && unit <= 102) {
              d = (unit - 97 | 0) + 10 | 0;
            } else {
              const _bind$2 = _M0MPC14json12ParseContext12reject__charGiE(ctx, undefined);
              if (_bind$2.$tag === 1) {
                const _ok = _bind$2;
                d = _ok._0;
              } else {
                return _bind$2;
              }
            }
          }
        }
        ctx.offset = ctx.offset + 1 | 0;
        _tmp$2 = _ + 1 | 0;
        _tmp$3 = r << 4 | d;
        continue;
      } else {
        return new _M0DTPC16result6ResultGiRPC14json10ParseErrorE3Err(_M0DTPC15error5Error51moonbitlang_2fcore_2fjson_2eParseError_2eInvalidEof__);
      }
    } else {
      _tmp = r;
      break;
    }
  }
  return new _M0DTPC16result6ResultGiRPC14json10ParseErrorE2Ok(_tmp);
}
function _M0MPC14json12ParseContext19unpaired__surrogateGcE(ctx, escape_start) {
  return _M0MPC14json12ParseContext21invalid__char_2einnerGcE(ctx, escape_start - ctx.offset | 0);
}
function _M0MPC14json12ParseContext20lex__unicode__escape(ctx) {
  const escape_start = ctx.offset - 2 | 0;
  const _bind = _M0MPC14json12ParseContext16lex__hex__digits(ctx, 4);
  let first;
  if (_bind.$tag === 1) {
    const _ok = _bind;
    first = _ok._0;
  } else {
    return _bind;
  }
  if (first >= 55296 && first <= 56319) {
    _L: {
      const _bind$2 = _M0MPC16string10StringView3get(ctx.input, ctx.offset);
      if (_bind$2 === -1) {
        break _L;
      } else {
        const _Some = _bind$2;
        const _x = _Some;
        if (_x === 92) {
          const _scanner_data_461 = ctx.input;
          const _scanner_data_start_462 = _scanner_data_461.start;
          const _scan_cursor_467 = ctx.offset;
          if (_scan_cursor_467 >>> 0 > (_scanner_data_461.end - _scanner_data_461.start | 0) >>> 0) {
            $panic("lexscan: cursor is out of range");
          }
          let _cursor_458 = _scanner_data_start_462 + _scan_cursor_467 | 0;
          const _input_end_460 = _scanner_data_start_462 + (_scanner_data_461.end - _scanner_data_461.start | 0) | 0;
          const _start_459 = _cursor_458;
          let _accept_state_463 = -1;
          let _match_end_464 = -1;
          let _labelled_block_result;
          _L$2: {
            if (_cursor_458 < _input_end_460) {
              const _next_char_466 = _scanner_data_461.str.charCodeAt(_cursor_458);
              _cursor_458 = _cursor_458 + 1 | 0;
              if (_next_char_466 < 93) {
                if (_next_char_466 < 92) {
                  _labelled_block_result = undefined;
                  break _L$2;
                } else {
                  if (_cursor_458 < _input_end_460) {
                    if (_scanner_data_461.str.charCodeAt(_cursor_458) === 117) {
                      _cursor_458 = _cursor_458 + 1 | 0;
                      _accept_state_463 = 1;
                      _match_end_464 = _cursor_458;
                      _labelled_block_result = undefined;
                      break _L$2;
                    } else {
                      _labelled_block_result = undefined;
                      break _L$2;
                    }
                  } else {
                    _labelled_block_result = undefined;
                    break _L$2;
                  }
                }
              } else {
                if (_next_char_466 > 56319) {
                  if (_next_char_466 < 57344) {
                    _accept_state_463 = 0;
                    _match_end_464 = _cursor_458;
                    _labelled_block_result = undefined;
                    break _L$2;
                  } else {
                    _labelled_block_result = undefined;
                    break _L$2;
                  }
                } else {
                  _labelled_block_result = undefined;
                  break _L$2;
                }
              }
            } else {
              _labelled_block_result = undefined;
              break _L$2;
            }
          }
          const _bind$3 = _accept_state_463;
          switch (_bind$3) {
            case 1: {
              const _p = _match_end_464 - _scanner_data_start_462 | 0;
              ctx.offset = _p;
              break;
            }
            case 0: {
              $panic("lexscan: cursor is inside a surrogate pair");
              break;
            }
            default: {
              const _p$2 = _start_459 - _scanner_data_start_462 | 0;
              ctx.offset = _p$2;
              ctx.offset = ctx.offset + 1 | 0;
              const _bind$4 = _M0MPC14json12ParseContext20reject__char_2einnerGuE(ctx, escape_start);
              if (_bind$4.$tag === 1) {
                const _ok = _bind$4;
                _ok._0;
              } else {
                return _bind$4;
              }
            }
          }
          const _bind$5 = _M0MPC14json12ParseContext16lex__hex__digits(ctx, 4);
          let second;
          if (_bind$5.$tag === 1) {
            const _ok = _bind$5;
            second = _ok._0;
          } else {
            return _bind$5;
          }
          return second >= 56320 && second <= 57343 ? new _M0DTPC16result6ResultGcRPC14json10ParseErrorE2Ok(((first << 10) + second | 0) - 56613888 | 0) : _M0MPC14json12ParseContext19unpaired__surrogateGcE(ctx, escape_start);
        } else {
          break _L;
        }
      }
    }
    return _M0MPC14json12ParseContext20reject__char_2einnerGcE(ctx, escape_start);
  } else {
    return first >= 56320 && first <= 57343 ? _M0MPC14json12ParseContext19unpaired__surrogateGcE(ctx, escape_start) : new _M0DTPC16result6ResultGcRPC14json10ParseErrorE2Ok(first);
  }
}
function _M0MPC14json12ParseContext11lex__escape(ctx) {
  const i = ctx.offset;
  if (i < ctx.end_offset) {
    const _bind = ctx.input;
    const escape = _bind.str.charCodeAt(_bind.start + i | 0);
    ctx.offset = i + 1 | 0;
    _L: {
      switch (escape) {
        case 98: {
          return new _M0DTPC16result6ResultGcRPC14json10ParseErrorE2Ok(8);
        }
        case 102: {
          return new _M0DTPC16result6ResultGcRPC14json10ParseErrorE2Ok(12);
        }
        case 110: {
          return new _M0DTPC16result6ResultGcRPC14json10ParseErrorE2Ok(10);
        }
        case 114: {
          return new _M0DTPC16result6ResultGcRPC14json10ParseErrorE2Ok(13);
        }
        case 116: {
          return new _M0DTPC16result6ResultGcRPC14json10ParseErrorE2Ok(9);
        }
        case 34: {
          break _L;
        }
        case 92: {
          break _L;
        }
        case 47: {
          break _L;
        }
        case 117: {
          return _M0MPC14json12ParseContext20lex__unicode__escape(ctx);
        }
        default: {
          ctx.offset = i;
          return _M0MPC14json12ParseContext12reject__charGcE(ctx, undefined);
        }
      }
    }
    return new _M0DTPC16result6ResultGcRPC14json10ParseErrorE2Ok(escape);
  } else {
    return new _M0DTPC16result6ResultGcRPC14json10ParseErrorE3Err(_M0DTPC15error5Error51moonbitlang_2fcore_2fjson_2eParseError_2eInvalidEof__);
  }
}
function _M0MPC14json12ParseContext17lex__string__slow(ctx, run_start) {
  const end = ctx.end_offset;
  const _p = end - run_start | 0;
  const buf = _M0MPB13StringBuilder21StringBuilder_2einner(_p < 32 ? _p : 32);
  const _p$2 = ctx.input;
  const base = _p$2.start;
  const _p$3 = ctx.input;
  const input = _p$3.str;
  let _tmp = ctx.offset;
  let _tmp$2 = run_start;
  let _tmp$3 = 0;
  while (true) {
    const i = _tmp;
    const start = _tmp$2;
    if (i < end) {
      const unit = input.charCodeAt(base + i | 0);
      if (unit <= 92) {
        if (unit < 32) {
          ctx.offset = i + 1 | 0;
          const _bind = _M0MPC14json12ParseContext21invalid__char_2einnerGuE(ctx, -1);
          if (_bind.$tag === 1) {
            const _ok = _bind;
            _ok._0;
          } else {
            return _bind;
          }
        }
        if (unit === 34 || unit === 92) {
          if (start < i) {
            _M0IPB13StringBuilderPB6Logger11write__view(buf, new _M0TPC16string10StringView(input, base + start | 0, base + i | 0));
          }
          if (unit === 34) {
            ctx.offset = i + 1 | 0;
            break;
          }
          ctx.offset = i + 1 | 0;
          const _bind = _M0MPC14json12ParseContext11lex__escape(ctx);
          let _tmp$4;
          if (_bind.$tag === 1) {
            const _ok = _bind;
            _tmp$4 = _ok._0;
          } else {
            return _bind;
          }
          _M0IPB13StringBuilderPB6Logger11write__char(buf, _tmp$4);
          _tmp = ctx.offset;
          _tmp$2 = ctx.offset;
          _tmp$3 = ctx.offset + 32 | 0;
          continue;
        }
      }
      _tmp = i + 1 | 0;
      continue;
    } else {
      return new _M0DTPC16result6ResultGsRPC14json10ParseErrorE3Err(_M0DTPC15error5Error51moonbitlang_2fcore_2fjson_2eParseError_2eInvalidEof__);
    }
  }
  return new _M0DTPC16result6ResultGsRPC14json10ParseErrorE2Ok(buf.val);
}
function _M0MPC14json12ParseContext11lex__string(ctx) {
  const string_start = ctx.offset;
  const end = ctx.end_offset;
  let _tmp = string_start;
  while (true) {
    const i = _tmp;
    if (i < end) {
      const _bind = ctx.input;
      const c = _bind.str.charCodeAt(_bind.start + i | 0);
      if (c === 34) {
        ctx.offset = i + 1 | 0;
        const _p = ctx.input;
        const base = _p.start;
        const _p$2 = ctx.input;
        return new _M0DTPC16result6ResultGsRPC14json10ParseErrorE2Ok(_p$2.str.substring(base + string_start | 0, base + i | 0));
      } else {
        if (c === 92) {
          ctx.offset = i;
          const _bind$2 = _M0MPC14json12ParseContext17lex__string__slow(ctx, string_start);
          let _tmp$2;
          if (_bind$2.$tag === 1) {
            const _ok = _bind$2;
            _tmp$2 = _ok._0;
          } else {
            return _bind$2;
          }
          return new _M0DTPC16result6ResultGsRPC14json10ParseErrorE2Ok(_tmp$2);
        } else {
          if (c < 32) {
            ctx.offset = i + 1 | 0;
            const _bind$2 = _M0MPC14json12ParseContext21invalid__char_2einnerGuE(ctx, -1);
            if (_bind$2.$tag === 1) {
              const _ok = _bind$2;
              _ok._0;
            } else {
              return _bind$2;
            }
          }
        }
      }
      _tmp = i + 1 | 0;
      continue;
    } else {
      break;
    }
  }
  return new _M0DTPC16result6ResultGsRPC14json10ParseErrorE3Err(_M0DTPC15error5Error51moonbitlang_2fcore_2fjson_2eParseError_2eInvalidEof__);
}
function _M0MPC14json12ParseContext16unexpected__charGORPC14json4JsonE(ctx) {
  if (ctx.offset < ctx.end_offset) {
    return _M0MPC14json12ParseContext21invalid__char_2einnerGORPC14json4JsonE(ctx, 0);
  } else {
    return new _M0DTPC16result6ResultGORPC14json4JsonRPC14json10ParseErrorE3Err(_M0DTPC15error5Error51moonbitlang_2fcore_2fjson_2eParseError_2eInvalidEof__);
  }
}
function _M0MPC14json12ParseContext16unexpected__charGsE(ctx) {
  if (ctx.offset < ctx.end_offset) {
    return _M0MPC14json12ParseContext21invalid__char_2einnerGsE(ctx, 0);
  } else {
    return new _M0DTPC16result6ResultGsRPC14json10ParseErrorE3Err(_M0DTPC15error5Error51moonbitlang_2fcore_2fjson_2eParseError_2eInvalidEof__);
  }
}
function _M0MPC14json12ParseContext16unexpected__charGuE(ctx) {
  if (ctx.offset < ctx.end_offset) {
    return _M0MPC14json12ParseContext21invalid__char_2einnerGuE(ctx, 0);
  } else {
    return new _M0DTPC16result6ResultGuRPC14json10ParseErrorE3Err(_M0DTPC15error5Error51moonbitlang_2fcore_2fjson_2eParseError_2eInvalidEof__);
  }
}
function _M0MPC14json12ParseContext17unexpected__tokenGORPC14json4JsonE(ctx) {
  _M0MPC14json12ParseContext21lex__skip__whitespace(ctx);
  return _M0MPC14json12ParseContext16unexpected__charGORPC14json4JsonE(ctx);
}
function _M0MPC14json12ParseContext17unexpected__tokenGsE(ctx) {
  _M0MPC14json12ParseContext21lex__skip__whitespace(ctx);
  return _M0MPC14json12ParseContext16unexpected__charGsE(ctx);
}
function _M0MPC14json12ParseContext17unexpected__tokenGuE(ctx) {
  _M0MPC14json12ParseContext21lex__skip__whitespace(ctx);
  return _M0MPC14json12ParseContext16unexpected__charGuE(ctx);
}
function _M0MPC14json12ParseContext10lex__value(ctx) {
  const _scanner_data_280 = ctx.input;
  const _scanner_data_start_281 = _scanner_data_280.start;
  const _scan_cursor_315 = ctx.offset;
  if (_scan_cursor_315 >>> 0 > (_scanner_data_280.end - _scanner_data_280.start | 0) >>> 0) {
    $panic("lexscan: cursor is out of range");
  }
  let _cursor_277 = _scanner_data_start_281 + _scan_cursor_315 | 0;
  const _input_end_279 = _scanner_data_start_281 + (_scanner_data_280.end - _scanner_data_280.start | 0) | 0;
  const _start_278 = _cursor_277;
  let _accept_state_282 = -1;
  let _match_end_283 = -1;
  let _match_tag_saver_0_284 = -1;
  let _tag_0_297 = -1;
  let _labelled_block_result;
  _L: {
    let _labelled_block_result$2;
    _L$2: {
      let _labelled_block_result$3;
      _L$3: {
        let _labelled_block_result$4;
        _L$4: {
          let _labelled_block_result$5;
          _L$5: {
            let _labelled_block_result$6;
            _L$6: {
              let _labelled_block_result$7;
              _L$7: {
                let _labelled_block_result$8;
                _L$8: {
                  let _labelled_block_result$9;
                  _L$9: {
                    let _labelled_block_result$10;
                    _L$10: {
                      let _labelled_block_result$11;
                      _L$11: {
                        let _labelled_block_result$12;
                        _L$12: {
                          _tag_0_297 = _cursor_277;
                          if (_cursor_277 < _input_end_279) {
                            let _labelled_block_result$13;
                            _L$13: {
                              const _next_char_301 = _scanner_data_280.str.charCodeAt(_cursor_277);
                              _cursor_277 = _cursor_277 + 1 | 0;
                              if (_next_char_301 < 58) {
                                if (_next_char_301 < 33) {
                                  if (_next_char_301 < 13) {
                                    if (_next_char_301 >= 9 && _next_char_301 <= 10) {
                                      _labelled_block_result$13 = undefined;
                                      break _L$13;
                                    } else {
                                      _labelled_block_result = undefined;
                                      break _L;
                                    }
                                  } else {
                                    if (_next_char_301 > 13) {
                                      if (_next_char_301 < 32) {
                                        _labelled_block_result = undefined;
                                        break _L;
                                      } else {
                                        _labelled_block_result$13 = undefined;
                                        break _L$13;
                                      }
                                    } else {
                                      _labelled_block_result$13 = undefined;
                                      break _L$13;
                                    }
                                  }
                                } else {
                                  if (_next_char_301 > 33) {
                                    if (_next_char_301 < 46) {
                                      if (_next_char_301 < 35) {
                                        _labelled_block_result$10 = undefined;
                                        break _L$10;
                                      } else {
                                        if (_next_char_301 > 44) {
                                          _labelled_block_result$12 = undefined;
                                          break _L$12;
                                        } else {
                                          _labelled_block_result = undefined;
                                          break _L;
                                        }
                                      }
                                    } else {
                                      if (_next_char_301 > 47) {
                                        if (_next_char_301 < 49) {
                                          _labelled_block_result$9 = undefined;
                                          break _L$9;
                                        } else {
                                          _labelled_block_result$11 = undefined;
                                          break _L$11;
                                        }
                                      } else {
                                        _labelled_block_result = undefined;
                                        break _L;
                                      }
                                    }
                                  } else {
                                    _labelled_block_result = undefined;
                                    break _L;
                                  }
                                }
                              } else {
                                if (_next_char_301 > 90) {
                                  if (_next_char_301 < 116) {
                                    if (_next_char_301 < 103) {
                                      if (_next_char_301 < 92) {
                                        _labelled_block_result$3 = undefined;
                                        break _L$3;
                                      } else {
                                        if (_next_char_301 > 101) {
                                          _labelled_block_result$2 = undefined;
                                          break _L$2;
                                        } else {
                                          _labelled_block_result = undefined;
                                          break _L;
                                        }
                                      }
                                    } else {
                                      if (_next_char_301 > 109) {
                                        if (_next_char_301 < 111) {
                                          _labelled_block_result$4 = undefined;
                                          break _L$4;
                                        } else {
                                          _labelled_block_result = undefined;
                                          break _L;
                                        }
                                      } else {
                                        _labelled_block_result = undefined;
                                        break _L;
                                      }
                                    }
                                  } else {
                                    if (_next_char_301 > 116) {
                                      if (_next_char_301 < 124) {
                                        if (_next_char_301 < 123) {
                                          _labelled_block_result = undefined;
                                          break _L;
                                        } else {
                                          _labelled_block_result$3 = undefined;
                                          break _L$3;
                                        }
                                      } else {
                                        if (_next_char_301 > 56319) {
                                          if (_next_char_301 < 57344) {
                                            _accept_state_282 = 0;
                                            _match_end_283 = _cursor_277;
                                            _labelled_block_result = undefined;
                                            break _L;
                                          } else {
                                            _labelled_block_result = undefined;
                                            break _L;
                                          }
                                        } else {
                                          _labelled_block_result = undefined;
                                          break _L;
                                        }
                                      }
                                    } else {
                                      _labelled_block_result$7 = undefined;
                                      break _L$7;
                                    }
                                  }
                                } else {
                                  _labelled_block_result = undefined;
                                  break _L;
                                }
                              }
                            }
                            while (true) {
                              _tag_0_297 = _cursor_277;
                              if (_cursor_277 < _input_end_279) {
                                let _labelled_block_result$14;
                                _L$14: {
                                  const _next_char_299 = _scanner_data_280.str.charCodeAt(_cursor_277);
                                  _cursor_277 = _cursor_277 + 1 | 0;
                                  if (_next_char_299 < 49) {
                                    if (_next_char_299 < 33) {
                                      if (_next_char_299 < 13) {
                                        if (_next_char_299 >= 9 && _next_char_299 <= 10) {
                                          _labelled_block_result$14 = undefined;
                                          break _L$14;
                                        } else {
                                          _labelled_block_result = undefined;
                                          break _L;
                                        }
                                      } else {
                                        if (_next_char_299 > 13) {
                                          if (_next_char_299 < 32) {
                                            _labelled_block_result = undefined;
                                            break _L;
                                          } else {
                                            _labelled_block_result$14 = undefined;
                                            break _L$14;
                                          }
                                        } else {
                                          _labelled_block_result$14 = undefined;
                                          break _L$14;
                                        }
                                      }
                                    } else {
                                      if (_next_char_299 > 33) {
                                        if (_next_char_299 < 45) {
                                          if (_next_char_299 < 35) {
                                            _labelled_block_result$10 = undefined;
                                            break _L$10;
                                          } else {
                                            _labelled_block_result = undefined;
                                            break _L;
                                          }
                                        } else {
                                          if (_next_char_299 > 45) {
                                            if (_next_char_299 < 48) {
                                              _labelled_block_result = undefined;
                                              break _L;
                                            } else {
                                              _labelled_block_result$9 = undefined;
                                              break _L$9;
                                            }
                                          } else {
                                            _labelled_block_result$12 = undefined;
                                            break _L$12;
                                          }
                                        }
                                      } else {
                                        _labelled_block_result = undefined;
                                        break _L;
                                      }
                                    }
                                  } else {
                                    if (_next_char_299 > 57) {
                                      if (_next_char_299 < 110) {
                                        if (_next_char_299 < 92) {
                                          if (_next_char_299 < 91) {
                                            _labelled_block_result = undefined;
                                            break _L;
                                          } else {
                                            _labelled_block_result$3 = undefined;
                                            break _L$3;
                                          }
                                        } else {
                                          if (_next_char_299 > 101) {
                                            if (_next_char_299 < 103) {
                                              _labelled_block_result$2 = undefined;
                                              break _L$2;
                                            } else {
                                              _labelled_block_result = undefined;
                                              break _L;
                                            }
                                          } else {
                                            _labelled_block_result = undefined;
                                            break _L;
                                          }
                                        }
                                      } else {
                                        if (_next_char_299 > 110) {
                                          if (_next_char_299 < 117) {
                                            if (_next_char_299 < 116) {
                                              _labelled_block_result = undefined;
                                              break _L;
                                            } else {
                                              _labelled_block_result$7 = undefined;
                                              break _L$7;
                                            }
                                          } else {
                                            if (_next_char_299 > 122) {
                                              if (_next_char_299 < 124) {
                                                _labelled_block_result$3 = undefined;
                                                break _L$3;
                                              } else {
                                                _labelled_block_result = undefined;
                                                break _L;
                                              }
                                            } else {
                                              _labelled_block_result = undefined;
                                              break _L;
                                            }
                                          }
                                        } else {
                                          _labelled_block_result$4 = undefined;
                                          break _L$4;
                                        }
                                      }
                                    } else {
                                      _labelled_block_result$11 = undefined;
                                      break _L$11;
                                    }
                                  }
                                }
                                continue;
                              } else {
                                _labelled_block_result = undefined;
                                break _L;
                              }
                            }
                          } else {
                            _labelled_block_result = undefined;
                            break _L;
                          }
                        }
                        _accept_state_282 = 1;
                        _match_end_283 = _cursor_277;
                        if (_cursor_277 < _input_end_279) {
                          const _next_char_303 = _scanner_data_280.str.charCodeAt(_cursor_277);
                          _cursor_277 = _cursor_277 + 1 | 0;
                          if (_next_char_303 < 49) {
                            if (_next_char_303 < 48) {
                              _labelled_block_result = undefined;
                              break _L;
                            } else {
                              _labelled_block_result$9 = undefined;
                              break _L$9;
                            }
                          } else {
                            if (_next_char_303 > 57) {
                              _labelled_block_result = undefined;
                              break _L;
                            } else {
                              _labelled_block_result$11 = undefined;
                              break _L$11;
                            }
                          }
                        } else {
                          _labelled_block_result = undefined;
                          break _L;
                        }
                      }
                      while (true) {
                        _match_tag_saver_0_284 = _tag_0_297;
                        _accept_state_282 = 2;
                        _match_end_283 = _cursor_277;
                        if (_cursor_277 < _input_end_279) {
                          const _next_char_305 = _scanner_data_280.str.charCodeAt(_cursor_277);
                          _cursor_277 = _cursor_277 + 1 | 0;
                          if (_next_char_305 < 58) {
                            if (_next_char_305 < 47) {
                              if (_next_char_305 < 46) {
                                _labelled_block_result = undefined;
                                break _L;
                              } else {
                                _labelled_block_result$8 = undefined;
                                break _L$8;
                              }
                            } else {
                              if (_next_char_305 > 47) {
                                continue;
                              } else {
                                _labelled_block_result = undefined;
                                break _L;
                              }
                            }
                          } else {
                            if (_next_char_305 > 68) {
                              if (_next_char_305 < 101) {
                                if (_next_char_305 < 70) {
                                  _labelled_block_result$6 = undefined;
                                  break _L$6;
                                } else {
                                  _labelled_block_result = undefined;
                                  break _L;
                                }
                              } else {
                                if (_next_char_305 > 101) {
                                  _labelled_block_result = undefined;
                                  break _L;
                                } else {
                                  _labelled_block_result$6 = undefined;
                                  break _L$6;
                                }
                              }
                            } else {
                              _labelled_block_result = undefined;
                              break _L;
                            }
                          }
                        } else {
                          _labelled_block_result = undefined;
                          break _L;
                        }
                      }
                    }
                    _accept_state_282 = 3;
                    _match_end_283 = _cursor_277;
                    _labelled_block_result = undefined;
                    break _L;
                  }
                  _match_tag_saver_0_284 = _tag_0_297;
                  _accept_state_282 = 2;
                  _match_end_283 = _cursor_277;
                  if (_cursor_277 < _input_end_279) {
                    const _next_char_306 = _scanner_data_280.str.charCodeAt(_cursor_277);
                    _cursor_277 = _cursor_277 + 1 | 0;
                    if (_next_char_306 < 69) {
                      if (_next_char_306 === 46) {
                        _labelled_block_result$8 = undefined;
                        break _L$8;
                      } else {
                        _labelled_block_result = undefined;
                        break _L;
                      }
                    } else {
                      if (_next_char_306 > 69) {
                        if (_next_char_306 === 101) {
                          _labelled_block_result$6 = undefined;
                          break _L$6;
                        } else {
                          _labelled_block_result = undefined;
                          break _L;
                        }
                      } else {
                        _labelled_block_result$6 = undefined;
                        break _L$6;
                      }
                    }
                  } else {
                    _labelled_block_result = undefined;
                    break _L;
                  }
                }
                _accept_state_282 = 4;
                _match_end_283 = _cursor_277;
                if (_cursor_277 < _input_end_279) {
                  const _next_char_309 = _scanner_data_280.str.charCodeAt(_cursor_277);
                  _cursor_277 = _cursor_277 + 1 | 0;
                  if (_next_char_309 >= 48 && _next_char_309 <= 57) {
                    while (true) {
                      _match_tag_saver_0_284 = _tag_0_297;
                      _accept_state_282 = 2;
                      _match_end_283 = _cursor_277;
                      if (_cursor_277 < _input_end_279) {
                        const _next_char_308 = _scanner_data_280.str.charCodeAt(_cursor_277);
                        _cursor_277 = _cursor_277 + 1 | 0;
                        if (_next_char_308 < 69) {
                          if (_next_char_308 >= 48 && _next_char_308 <= 57) {
                            continue;
                          } else {
                            _labelled_block_result = undefined;
                            break _L;
                          }
                        } else {
                          if (_next_char_308 > 69) {
                            if (_next_char_308 === 101) {
                              _labelled_block_result$6 = undefined;
                              break _L$6;
                            } else {
                              _labelled_block_result = undefined;
                              break _L;
                            }
                          } else {
                            _labelled_block_result$6 = undefined;
                            break _L$6;
                          }
                        }
                      } else {
                        _labelled_block_result = undefined;
                        break _L;
                      }
                    }
                  } else {
                    _labelled_block_result = undefined;
                    break _L;
                  }
                } else {
                  _labelled_block_result = undefined;
                  break _L;
                }
              }
              _accept_state_282 = 5;
              _match_end_283 = _cursor_277;
              if (_cursor_277 < _input_end_279) {
                if (_scanner_data_280.str.charCodeAt(_cursor_277) === 114) {
                  _cursor_277 = _cursor_277 + 1 | 0;
                  _accept_state_282 = 5;
                  _match_end_283 = _cursor_277;
                  if (_cursor_277 < _input_end_279) {
                    if (_scanner_data_280.str.charCodeAt(_cursor_277) === 117) {
                      _cursor_277 = _cursor_277 + 1 | 0;
                      _accept_state_282 = 5;
                      _match_end_283 = _cursor_277;
                      if (_cursor_277 < _input_end_279) {
                        if (_scanner_data_280.str.charCodeAt(_cursor_277) === 101) {
                          _cursor_277 = _cursor_277 + 1 | 0;
                          _accept_state_282 = 6;
                          _match_end_283 = _cursor_277;
                          _labelled_block_result = undefined;
                          break _L;
                        } else {
                          _labelled_block_result = undefined;
                          break _L;
                        }
                      } else {
                        _labelled_block_result = undefined;
                        break _L;
                      }
                    } else {
                      _labelled_block_result = undefined;
                      break _L;
                    }
                  } else {
                    _labelled_block_result = undefined;
                    break _L;
                  }
                } else {
                  _labelled_block_result = undefined;
                  break _L;
                }
              } else {
                _labelled_block_result = undefined;
                break _L;
              }
            }
            _accept_state_282 = 7;
            _match_end_283 = _cursor_277;
            if (_cursor_277 < _input_end_279) {
              let _labelled_block_result$7;
              _L$7: {
                const _next_char_311 = _scanner_data_280.str.charCodeAt(_cursor_277);
                _cursor_277 = _cursor_277 + 1 | 0;
                if (_next_char_311 < 45) {
                  if (_next_char_311 === 43) {
                    _labelled_block_result$7 = undefined;
                    break _L$7;
                  } else {
                    _labelled_block_result = undefined;
                    break _L;
                  }
                } else {
                  if (_next_char_311 > 45) {
                    if (_next_char_311 >= 48 && _next_char_311 <= 57) {
                      _labelled_block_result$5 = undefined;
                      break _L$5;
                    } else {
                      _labelled_block_result = undefined;
                      break _L;
                    }
                  } else {
                    _labelled_block_result$7 = undefined;
                    break _L$7;
                  }
                }
              }
              _accept_state_282 = 7;
              _match_end_283 = _cursor_277;
              if (_cursor_277 < _input_end_279) {
                const _next_char_310 = _scanner_data_280.str.charCodeAt(_cursor_277);
                _cursor_277 = _cursor_277 + 1 | 0;
                if (_next_char_310 >= 48 && _next_char_310 <= 57) {
                  _labelled_block_result$5 = undefined;
                  break _L$5;
                } else {
                  _labelled_block_result = undefined;
                  break _L;
                }
              } else {
                _labelled_block_result = undefined;
                break _L;
              }
            } else {
              _labelled_block_result = undefined;
              break _L;
            }
          }
          while (true) {
            _match_tag_saver_0_284 = _tag_0_297;
            _accept_state_282 = 2;
            _match_end_283 = _cursor_277;
            if (_cursor_277 < _input_end_279) {
              const _next_char_314 = _scanner_data_280.str.charCodeAt(_cursor_277);
              _cursor_277 = _cursor_277 + 1 | 0;
              if (_next_char_314 >= 48 && _next_char_314 <= 57) {
                continue;
              } else {
                _labelled_block_result = undefined;
                break _L;
              }
            } else {
              _labelled_block_result = undefined;
              break _L;
            }
          }
        }
        _accept_state_282 = 5;
        _match_end_283 = _cursor_277;
        if (_cursor_277 < _input_end_279) {
          if (_scanner_data_280.str.charCodeAt(_cursor_277) === 117) {
            _cursor_277 = _cursor_277 + 1 | 0;
            _accept_state_282 = 5;
            _match_end_283 = _cursor_277;
            if (_cursor_277 < _input_end_279) {
              if (_scanner_data_280.str.charCodeAt(_cursor_277) === 108) {
                _cursor_277 = _cursor_277 + 1 | 0;
                _accept_state_282 = 5;
                _match_end_283 = _cursor_277;
                if (_cursor_277 < _input_end_279) {
                  if (_scanner_data_280.str.charCodeAt(_cursor_277) === 108) {
                    _cursor_277 = _cursor_277 + 1 | 0;
                    _accept_state_282 = 8;
                    _match_end_283 = _cursor_277;
                    _labelled_block_result = undefined;
                    break _L;
                  } else {
                    _labelled_block_result = undefined;
                    break _L;
                  }
                } else {
                  _labelled_block_result = undefined;
                  break _L;
                }
              } else {
                _labelled_block_result = undefined;
                break _L;
              }
            } else {
              _labelled_block_result = undefined;
              break _L;
            }
          } else {
            _labelled_block_result = undefined;
            break _L;
          }
        } else {
          _labelled_block_result = undefined;
          break _L;
        }
      }
      _accept_state_282 = 9;
      _match_end_283 = _cursor_277;
      _labelled_block_result = undefined;
      break _L;
    }
    _accept_state_282 = 5;
    _match_end_283 = _cursor_277;
    if (_cursor_277 < _input_end_279) {
      if (_scanner_data_280.str.charCodeAt(_cursor_277) === 97) {
        _cursor_277 = _cursor_277 + 1 | 0;
        _accept_state_282 = 5;
        _match_end_283 = _cursor_277;
        if (_cursor_277 < _input_end_279) {
          if (_scanner_data_280.str.charCodeAt(_cursor_277) === 108) {
            _cursor_277 = _cursor_277 + 1 | 0;
            _accept_state_282 = 5;
            _match_end_283 = _cursor_277;
            if (_cursor_277 < _input_end_279) {
              if (_scanner_data_280.str.charCodeAt(_cursor_277) === 115) {
                _cursor_277 = _cursor_277 + 1 | 0;
                _accept_state_282 = 5;
                _match_end_283 = _cursor_277;
                if (_cursor_277 < _input_end_279) {
                  if (_scanner_data_280.str.charCodeAt(_cursor_277) === 101) {
                    _cursor_277 = _cursor_277 + 1 | 0;
                    _accept_state_282 = 10;
                    _match_end_283 = _cursor_277;
                    _labelled_block_result = undefined;
                    break _L;
                  } else {
                    _labelled_block_result = undefined;
                    break _L;
                  }
                } else {
                  _labelled_block_result = undefined;
                  break _L;
                }
              } else {
                _labelled_block_result = undefined;
                break _L;
              }
            } else {
              _labelled_block_result = undefined;
              break _L;
            }
          } else {
            _labelled_block_result = undefined;
            break _L;
          }
        } else {
          _labelled_block_result = undefined;
          break _L;
        }
      } else {
        _labelled_block_result = undefined;
        break _L;
      }
    } else {
      _labelled_block_result = undefined;
      break _L;
    }
  }
  const _bind = _accept_state_282;
  switch (_bind) {
    case 9: {
      const _p = _match_end_283 - _scanner_data_start_281 | 0;
      ctx.offset = _p;
      return new _M0DTPC16result6ResultGORPC14json4JsonRPC14json10ParseErrorE2Ok(undefined);
    }
    case 3: {
      const _p$2 = _match_end_283 - _scanner_data_start_281 | 0;
      ctx.offset = _p$2;
      const _bind$2 = _M0MPC14json12ParseContext11lex__string(ctx);
      let _p$3;
      if (_bind$2.$tag === 1) {
        const _ok = _bind$2;
        _p$3 = _ok._0;
      } else {
        return _bind$2;
      }
      return new _M0DTPC16result6ResultGORPC14json4JsonRPC14json10ParseErrorE2Ok(new _M0DTPC14json4Json6String(_p$3));
    }
    case 2: {
      const num_start = _match_tag_saver_0_284;
      const num_end = _match_end_283;
      const _p$4 = _match_end_283 - _scanner_data_start_281 | 0;
      ctx.offset = _p$4;
      const num_end$2 = ctx.offset;
      const _bind$3 = _M0MPC14json12ParseContext16lex__number__end(ctx, num_end$2 - (num_end - num_start | 0) | 0, num_end$2);
      const _n = _bind$3.value;
      const _repr = _bind$3.repr;
      const repr = _M0MPC16option6Option3mapGRPC16string10StringViewsE(_repr, (repr$2) => _M0MPC16string10StringView9to__owned(repr$2));
      return new _M0DTPC16result6ResultGORPC14json4JsonRPC14json10ParseErrorE2Ok(new _M0DTPC14json4Json6Number(_n, repr));
    }
    case 8: {
      const _p$5 = _match_end_283 - _scanner_data_start_281 | 0;
      ctx.offset = _p$5;
      return new _M0DTPC16result6ResultGORPC14json4JsonRPC14json10ParseErrorE2Ok(_M0FPC14json4null);
    }
    case 6: {
      const _p$6 = _match_end_283 - _scanner_data_start_281 | 0;
      ctx.offset = _p$6;
      return new _M0DTPC16result6ResultGORPC14json4JsonRPC14json10ParseErrorE2Ok(_M0DTPC14json4Json4True__);
    }
    case 10: {
      const _p$7 = _match_end_283 - _scanner_data_start_281 | 0;
      ctx.offset = _p$7;
      return new _M0DTPC16result6ResultGORPC14json4JsonRPC14json10ParseErrorE2Ok(_M0DTPC14json4Json5False__);
    }
    case 1: {
      const _p$8 = _match_end_283 - _scanner_data_start_281 | 0;
      ctx.offset = _p$8;
      return _M0MPC14json12ParseContext16unexpected__charGORPC14json4JsonE(ctx);
    }
    case 4: {
      const _p$9 = _match_end_283 - _scanner_data_start_281 | 0;
      ctx.offset = _p$9;
      return _M0MPC14json12ParseContext16unexpected__charGORPC14json4JsonE(ctx);
    }
    case 7: {
      const _p$10 = _match_end_283 - _scanner_data_start_281 | 0;
      ctx.offset = _p$10;
      return _M0MPC14json12ParseContext16unexpected__charGORPC14json4JsonE(ctx);
    }
    case 5: {
      const _p$11 = _match_end_283 - _scanner_data_start_281 | 0;
      ctx.offset = _p$11;
      return _M0MPC14json12ParseContext16unexpected__charGORPC14json4JsonE(ctx);
    }
    case 0: {
      return new _M0DTPC16result6ResultGORPC14json4JsonRPC14json10ParseErrorE2Ok($panic("lexscan: cursor is inside a surrogate pair"));
    }
    default: {
      const _p$12 = _start_278 - _scanner_data_start_281 | 0;
      ctx.offset = _p$12;
      return _M0MPC14json12ParseContext17unexpected__tokenGORPC14json4JsonE(ctx);
    }
  }
}
function _M0MPC14json12ParseContext12make_2einner(input, reject_duplicate_keys, preserve_number_repr) {
  return new _M0TPC14json12ParseContext(0, input, input.end - input.start | 0, reject_duplicate_keys, preserve_number_repr);
}
function _M0MPC14json12ParseContext26lex__empty__container__end(ctx, close) {
  _M0MPC14json12ParseContext21lex__skip__whitespace(ctx);
  let _tmp;
  if (ctx.offset < ctx.end_offset) {
    const _bind = ctx.input;
    _tmp = _bind.str.charCodeAt(_bind.start + ctx.offset | 0) === close;
  } else {
    _tmp = false;
  }
  if (_tmp) {
    ctx.offset = ctx.offset + 1 | 0;
    return true;
  } else {
    return false;
  }
}
function _M0MPC14json12ParseContext19lex__property__name(ctx, map) {
  const _scanner_data_640 = ctx.input;
  const _scanner_data_start_641 = _scanner_data_640.start;
  const _scan_cursor_651 = ctx.offset;
  if (_scan_cursor_651 >>> 0 > (_scanner_data_640.end - _scanner_data_640.start | 0) >>> 0) {
    $panic("lexscan: cursor is out of range");
  }
  let _cursor_637 = _scanner_data_start_641 + _scan_cursor_651 | 0;
  const _input_end_639 = _scanner_data_start_641 + (_scanner_data_640.end - _scanner_data_640.start | 0) | 0;
  const _start_638 = _cursor_637;
  let _accept_state_642 = -1;
  let _match_end_643 = -1;
  let _labelled_block_result;
  _L: {
    let _labelled_block_result$2;
    _L$2: {
      if (_cursor_637 < _input_end_639) {
        let _labelled_block_result$3;
        _L$3: {
          const _next_char_649 = _scanner_data_640.str.charCodeAt(_cursor_637);
          _cursor_637 = _cursor_637 + 1 | 0;
          if (_next_char_649 < 32) {
            if (_next_char_649 < 11) {
              if (_next_char_649 < 9) {
                _labelled_block_result = undefined;
                break _L;
              } else {
                _labelled_block_result$3 = undefined;
                break _L$3;
              }
            } else {
              if (_next_char_649 > 12) {
                if (_next_char_649 < 14) {
                  _labelled_block_result$3 = undefined;
                  break _L$3;
                } else {
                  _labelled_block_result = undefined;
                  break _L;
                }
              } else {
                _labelled_block_result = undefined;
                break _L;
              }
            }
          } else {
            if (_next_char_649 > 32) {
              if (_next_char_649 < 35) {
                if (_next_char_649 < 34) {
                  _labelled_block_result = undefined;
                  break _L;
                } else {
                  _labelled_block_result$2 = undefined;
                  break _L$2;
                }
              } else {
                if (_next_char_649 > 56319) {
                  if (_next_char_649 < 57344) {
                    _accept_state_642 = 0;
                    _match_end_643 = _cursor_637;
                    _labelled_block_result = undefined;
                    break _L;
                  } else {
                    _labelled_block_result = undefined;
                    break _L;
                  }
                } else {
                  _labelled_block_result = undefined;
                  break _L;
                }
              }
            } else {
              _labelled_block_result$3 = undefined;
              break _L$3;
            }
          }
        }
        while (true) {
          if (_cursor_637 < _input_end_639) {
            let _labelled_block_result$4;
            _L$4: {
              const _next_char_647 = _scanner_data_640.str.charCodeAt(_cursor_637);
              _cursor_637 = _cursor_637 + 1 | 0;
              if (_next_char_647 < 14) {
                if (_next_char_647 < 11) {
                  if (_next_char_647 < 9) {
                    _labelled_block_result = undefined;
                    break _L;
                  } else {
                    _labelled_block_result$4 = undefined;
                    break _L$4;
                  }
                } else {
                  if (_next_char_647 > 12) {
                    _labelled_block_result$4 = undefined;
                    break _L$4;
                  } else {
                    _labelled_block_result = undefined;
                    break _L;
                  }
                }
              } else {
                if (_next_char_647 > 31) {
                  if (_next_char_647 < 34) {
                    if (_next_char_647 < 33) {
                      _labelled_block_result$4 = undefined;
                      break _L$4;
                    } else {
                      _labelled_block_result = undefined;
                      break _L;
                    }
                  } else {
                    if (_next_char_647 > 34) {
                      _labelled_block_result = undefined;
                      break _L;
                    } else {
                      _labelled_block_result$2 = undefined;
                      break _L$2;
                    }
                  }
                } else {
                  _labelled_block_result = undefined;
                  break _L;
                }
              }
            }
            continue;
          } else {
            _labelled_block_result = undefined;
            break _L;
          }
        }
      } else {
        _labelled_block_result = undefined;
        break _L;
      }
    }
    _accept_state_642 = 1;
    _match_end_643 = _cursor_637;
    _labelled_block_result = undefined;
    break _L;
  }
  const _bind = _accept_state_642;
  switch (_bind) {
    case 1: {
      const _p = _match_end_643 - _scanner_data_start_641 | 0;
      ctx.offset = _p;
      break;
    }
    case 0: {
      $panic("lexscan: cursor is inside a surrogate pair");
      break;
    }
    default: {
      const _p$2 = _start_638 - _scanner_data_start_641 | 0;
      ctx.offset = _p$2;
      const _bind$2 = _M0MPC14json12ParseContext17unexpected__tokenGuE(ctx);
      if (_bind$2.$tag === 1) {
        const _ok = _bind$2;
        _ok._0;
      } else {
        return _bind$2;
      }
    }
  }
  const offset = ctx.offset - 1 | 0;
  const _bind$3 = _M0MPC14json12ParseContext11lex__string(ctx);
  let name;
  if (_bind$3.$tag === 1) {
    const _ok = _bind$3;
    name = _ok._0;
  } else {
    return _bind$3;
  }
  if (ctx.reject_duplicate_keys && _M0MPB3Map8containsGsRPC14json4JsonE(map, name)) {
    return new _M0DTPC16result6ResultGsRPC14json10ParseErrorE3Err(new _M0DTPC15error5Error53moonbitlang_2fcore_2fjson_2eParseError_2eDuplicateKey(_M0FPC14json20offset__to__position(ctx.input, offset), name));
  }
  const _scanner_data_674 = ctx.input;
  const _scanner_data_start_675 = _scanner_data_674.start;
  const _scan_cursor_685 = ctx.offset;
  if (_scan_cursor_685 >>> 0 > (_scanner_data_674.end - _scanner_data_674.start | 0) >>> 0) {
    $panic("lexscan: cursor is out of range");
  }
  let _cursor_671 = _scanner_data_start_675 + _scan_cursor_685 | 0;
  const _input_end_673 = _scanner_data_start_675 + (_scanner_data_674.end - _scanner_data_674.start | 0) | 0;
  const _start_672 = _cursor_671;
  let _accept_state_676 = -1;
  let _match_end_677 = -1;
  let _labelled_block_result$2;
  _L$2: {
    let _labelled_block_result$3;
    _L$3: {
      if (_cursor_671 < _input_end_673) {
        let _labelled_block_result$4;
        _L$4: {
          const _next_char_683 = _scanner_data_674.str.charCodeAt(_cursor_671);
          _cursor_671 = _cursor_671 + 1 | 0;
          if (_next_char_683 < 32) {
            if (_next_char_683 < 11) {
              if (_next_char_683 < 9) {
                _labelled_block_result$2 = undefined;
                break _L$2;
              } else {
                _labelled_block_result$4 = undefined;
                break _L$4;
              }
            } else {
              if (_next_char_683 > 12) {
                if (_next_char_683 < 14) {
                  _labelled_block_result$4 = undefined;
                  break _L$4;
                } else {
                  _labelled_block_result$2 = undefined;
                  break _L$2;
                }
              } else {
                _labelled_block_result$2 = undefined;
                break _L$2;
              }
            }
          } else {
            if (_next_char_683 > 32) {
              if (_next_char_683 < 59) {
                if (_next_char_683 < 58) {
                  _labelled_block_result$2 = undefined;
                  break _L$2;
                } else {
                  _labelled_block_result$3 = undefined;
                  break _L$3;
                }
              } else {
                if (_next_char_683 > 56319) {
                  if (_next_char_683 < 57344) {
                    _accept_state_676 = 0;
                    _match_end_677 = _cursor_671;
                    _labelled_block_result$2 = undefined;
                    break _L$2;
                  } else {
                    _labelled_block_result$2 = undefined;
                    break _L$2;
                  }
                } else {
                  _labelled_block_result$2 = undefined;
                  break _L$2;
                }
              }
            } else {
              _labelled_block_result$4 = undefined;
              break _L$4;
            }
          }
        }
        while (true) {
          if (_cursor_671 < _input_end_673) {
            let _labelled_block_result$5;
            _L$5: {
              const _next_char_681 = _scanner_data_674.str.charCodeAt(_cursor_671);
              _cursor_671 = _cursor_671 + 1 | 0;
              if (_next_char_681 < 14) {
                if (_next_char_681 < 11) {
                  if (_next_char_681 < 9) {
                    _labelled_block_result$2 = undefined;
                    break _L$2;
                  } else {
                    _labelled_block_result$5 = undefined;
                    break _L$5;
                  }
                } else {
                  if (_next_char_681 > 12) {
                    _labelled_block_result$5 = undefined;
                    break _L$5;
                  } else {
                    _labelled_block_result$2 = undefined;
                    break _L$2;
                  }
                }
              } else {
                if (_next_char_681 > 31) {
                  if (_next_char_681 < 58) {
                    if (_next_char_681 < 33) {
                      _labelled_block_result$5 = undefined;
                      break _L$5;
                    } else {
                      _labelled_block_result$2 = undefined;
                      break _L$2;
                    }
                  } else {
                    if (_next_char_681 > 58) {
                      _labelled_block_result$2 = undefined;
                      break _L$2;
                    } else {
                      _labelled_block_result$3 = undefined;
                      break _L$3;
                    }
                  }
                } else {
                  _labelled_block_result$2 = undefined;
                  break _L$2;
                }
              }
            }
            continue;
          } else {
            _labelled_block_result$2 = undefined;
            break _L$2;
          }
        }
      } else {
        _labelled_block_result$2 = undefined;
        break _L$2;
      }
    }
    _accept_state_676 = 1;
    _match_end_677 = _cursor_671;
    _labelled_block_result$2 = undefined;
    break _L$2;
  }
  const _bind$4 = _accept_state_676;
  switch (_bind$4) {
    case 1: {
      const _p$3 = _match_end_677 - _scanner_data_start_675 | 0;
      ctx.offset = _p$3;
      return new _M0DTPC16result6ResultGsRPC14json10ParseErrorE2Ok(name);
    }
    case 0: {
      return new _M0DTPC16result6ResultGsRPC14json10ParseErrorE2Ok($panic("lexscan: cursor is inside a surrogate pair"));
    }
    default: {
      const _p$4 = _start_672 - _scanner_data_start_675 | 0;
      ctx.offset = _p$4;
      return _M0MPC14json12ParseContext17unexpected__tokenGsE(ctx);
    }
  }
}
function _M0MPC14json12ParseContext18stack__safe__parse(ctx, stack) {
  let _tmp;
  let _tmp$2 = stack;
  _L: while (true) {
    const stack$2 = _tmp$2;
    const _bind = _M0MPC14json12ParseContext10lex__value(ctx);
    let _bind$2;
    if (_bind.$tag === 1) {
      const _ok = _bind;
      _bind$2 = _ok._0;
    } else {
      return _bind;
    }
    let value;
    if (_bind$2 === undefined) {
      const _bind$3 = ctx.input;
      if (_bind$3.str.charCodeAt(_bind$3.start + (ctx.offset - 1 | 0) | 0) === 123) {
        const _bind$4 = [];
        const map = _M0MPB3Map3MapGsRPC14json4JsonE(new _M0TPB9ArrayViewGUsRPC14json4JsonEE(_bind$4, 0, 0), undefined);
        if (_M0MPC14json12ParseContext26lex__empty__container__end(ctx, 125)) {
          value = new _M0DTPC14json4Json6Object(map);
        } else {
          const _bind$5 = _M0MPC14json12ParseContext19lex__property__name(ctx, map);
          let last_key;
          if (_bind$5.$tag === 1) {
            const _ok = _bind$5;
            last_key = _ok._0;
          } else {
            return _bind$5;
          }
          _tmp$2 = new _M0DTPC14json11ParserStack12InsideObject(map, last_key, stack$2);
          continue;
        }
      } else {
        const vec = new _M0TPB5ArrayGRPC14json4JsonE([], 0);
        if (_M0MPC14json12ParseContext26lex__empty__container__end(ctx, 93)) {
          value = new _M0DTPC14json4Json5Array(vec);
        } else {
          _tmp$2 = new _M0DTPC14json11ParserStack11InsideArray(vec, stack$2);
          continue;
        }
      }
    } else {
      const _Some = _bind$2;
      value = _Some;
    }
    let _tmp$3 = value;
    let _tmp$4 = stack$2;
    _L$2: while (true) {
      const value$2 = _tmp$3;
      const stack$3 = _tmp$4;
      switch (stack$3.$tag) {
        case 0: {
          _tmp = value$2;
          break _L;
        }
        case 1: {
          const _InsideArray = stack$3;
          const _vec = _InsideArray._0;
          const _next = _InsideArray._1;
          _M0MPC15array5Array4pushGRP416AlexenderSokolov12moonmetamath3src4core11MMStepEventE(_vec, value$2);
          const _scanner_data_524 = ctx.input;
          const _scanner_data_start_525 = _scanner_data_524.start;
          const _scan_cursor_536 = ctx.offset;
          if (_scan_cursor_536 >>> 0 > (_scanner_data_524.end - _scanner_data_524.start | 0) >>> 0) {
            $panic("lexscan: cursor is out of range");
          }
          let _cursor_521 = _scanner_data_start_525 + _scan_cursor_536 | 0;
          const _input_end_523 = _scanner_data_start_525 + (_scanner_data_524.end - _scanner_data_524.start | 0) | 0;
          const _start_522 = _cursor_521;
          let _accept_state_526 = -1;
          let _match_end_527 = -1;
          let _labelled_block_result;
          _L$3: {
            let _labelled_block_result$2;
            _L$4: {
              let _labelled_block_result$3;
              _L$5: {
                if (_cursor_521 < _input_end_523) {
                  let _labelled_block_result$4;
                  _L$6: {
                    const _next_char_534 = _scanner_data_524.str.charCodeAt(_cursor_521);
                    _cursor_521 = _cursor_521 + 1 | 0;
                    if (_next_char_534 < 33) {
                      if (_next_char_534 < 13) {
                        if (_next_char_534 >= 9 && _next_char_534 <= 10) {
                          _labelled_block_result$4 = undefined;
                          break _L$6;
                        } else {
                          _labelled_block_result = undefined;
                          break _L$3;
                        }
                      } else {
                        if (_next_char_534 > 13) {
                          if (_next_char_534 < 32) {
                            _labelled_block_result = undefined;
                            break _L$3;
                          } else {
                            _labelled_block_result$4 = undefined;
                            break _L$6;
                          }
                        } else {
                          _labelled_block_result$4 = undefined;
                          break _L$6;
                        }
                      }
                    } else {
                      if (_next_char_534 > 43) {
                        if (_next_char_534 < 94) {
                          if (_next_char_534 < 45) {
                            _labelled_block_result$2 = undefined;
                            break _L$4;
                          } else {
                            if (_next_char_534 > 92) {
                              _labelled_block_result$3 = undefined;
                              break _L$5;
                            } else {
                              _labelled_block_result = undefined;
                              break _L$3;
                            }
                          }
                        } else {
                          if (_next_char_534 > 56319) {
                            if (_next_char_534 < 57344) {
                              _accept_state_526 = 0;
                              _match_end_527 = _cursor_521;
                              _labelled_block_result = undefined;
                              break _L$3;
                            } else {
                              _labelled_block_result = undefined;
                              break _L$3;
                            }
                          } else {
                            _labelled_block_result = undefined;
                            break _L$3;
                          }
                        }
                      } else {
                        _labelled_block_result = undefined;
                        break _L$3;
                      }
                    }
                  }
                  while (true) {
                    if (_cursor_521 < _input_end_523) {
                      let _labelled_block_result$5;
                      _L$7: {
                        const _next_char_532 = _scanner_data_524.str.charCodeAt(_cursor_521);
                        _cursor_521 = _cursor_521 + 1 | 0;
                        if (_next_char_532 < 32) {
                          if (_next_char_532 < 11) {
                            if (_next_char_532 < 9) {
                              _labelled_block_result = undefined;
                              break _L$3;
                            } else {
                              _labelled_block_result$5 = undefined;
                              break _L$7;
                            }
                          } else {
                            if (_next_char_532 > 12) {
                              if (_next_char_532 < 14) {
                                _labelled_block_result$5 = undefined;
                                break _L$7;
                              } else {
                                _labelled_block_result = undefined;
                                break _L$3;
                              }
                            } else {
                              _labelled_block_result = undefined;
                              break _L$3;
                            }
                          }
                        } else {
                          if (_next_char_532 > 32) {
                            if (_next_char_532 < 45) {
                              if (_next_char_532 < 44) {
                                _labelled_block_result = undefined;
                                break _L$3;
                              } else {
                                _labelled_block_result$2 = undefined;
                                break _L$4;
                              }
                            } else {
                              if (_next_char_532 > 92) {
                                if (_next_char_532 < 94) {
                                  _labelled_block_result$3 = undefined;
                                  break _L$5;
                                } else {
                                  _labelled_block_result = undefined;
                                  break _L$3;
                                }
                              } else {
                                _labelled_block_result = undefined;
                                break _L$3;
                              }
                            }
                          } else {
                            _labelled_block_result$5 = undefined;
                            break _L$7;
                          }
                        }
                      }
                      continue;
                    } else {
                      _labelled_block_result = undefined;
                      break _L$3;
                    }
                  }
                } else {
                  _labelled_block_result = undefined;
                  break _L$3;
                }
              }
              _accept_state_526 = 1;
              _match_end_527 = _cursor_521;
              _labelled_block_result = undefined;
              break _L$3;
            }
            _accept_state_526 = 2;
            _match_end_527 = _cursor_521;
            _labelled_block_result = undefined;
            break _L$3;
          }
          const _bind$3 = _accept_state_526;
          switch (_bind$3) {
            case 2: {
              const _p = _match_end_527 - _scanner_data_start_525 | 0;
              ctx.offset = _p;
              _tmp$2 = stack$3;
              continue _L;
            }
            case 1: {
              const _p$2 = _match_end_527 - _scanner_data_start_525 | 0;
              ctx.offset = _p$2;
              _tmp$3 = new _M0DTPC14json4Json5Array(_vec);
              _tmp$4 = _next;
              continue _L$2;
            }
            case 0: {
              $panic("lexscan: cursor is inside a surrogate pair");
              break;
            }
            default: {
              const _p$3 = _start_522 - _scanner_data_start_525 | 0;
              ctx.offset = _p$3;
              const _bind$4 = _M0MPC14json12ParseContext17unexpected__tokenGuE(ctx);
              if (_bind$4.$tag === 1) {
                const _ok = _bind$4;
                _ok._0;
              } else {
                return _bind$4;
              }
            }
          }
          break;
        }
        default: {
          const _InsideObject = stack$3;
          const _map = _InsideObject._0;
          const _last_key = _InsideObject._1;
          const _next$2 = _InsideObject._2;
          _M0MPB3Map3setGsRPC14json4JsonE(_map, _last_key, value$2);
          const _scanner_data_562 = ctx.input;
          const _scanner_data_start_563 = _scanner_data_562.start;
          const _scan_cursor_574 = ctx.offset;
          if (_scan_cursor_574 >>> 0 > (_scanner_data_562.end - _scanner_data_562.start | 0) >>> 0) {
            $panic("lexscan: cursor is out of range");
          }
          let _cursor_559 = _scanner_data_start_563 + _scan_cursor_574 | 0;
          const _input_end_561 = _scanner_data_start_563 + (_scanner_data_562.end - _scanner_data_562.start | 0) | 0;
          const _start_560 = _cursor_559;
          let _accept_state_564 = -1;
          let _match_end_565 = -1;
          let _labelled_block_result$2;
          _L$4: {
            let _labelled_block_result$3;
            _L$5: {
              let _labelled_block_result$4;
              _L$6: {
                if (_cursor_559 < _input_end_561) {
                  let _labelled_block_result$5;
                  _L$7: {
                    const _next_char_572 = _scanner_data_562.str.charCodeAt(_cursor_559);
                    _cursor_559 = _cursor_559 + 1 | 0;
                    if (_next_char_572 < 33) {
                      if (_next_char_572 < 13) {
                        if (_next_char_572 >= 9 && _next_char_572 <= 10) {
                          _labelled_block_result$5 = undefined;
                          break _L$7;
                        } else {
                          _labelled_block_result$2 = undefined;
                          break _L$4;
                        }
                      } else {
                        if (_next_char_572 > 13) {
                          if (_next_char_572 < 32) {
                            _labelled_block_result$2 = undefined;
                            break _L$4;
                          } else {
                            _labelled_block_result$5 = undefined;
                            break _L$7;
                          }
                        } else {
                          _labelled_block_result$5 = undefined;
                          break _L$7;
                        }
                      }
                    } else {
                      if (_next_char_572 > 43) {
                        if (_next_char_572 < 126) {
                          if (_next_char_572 < 45) {
                            _labelled_block_result$3 = undefined;
                            break _L$5;
                          } else {
                            if (_next_char_572 > 124) {
                              _labelled_block_result$4 = undefined;
                              break _L$6;
                            } else {
                              _labelled_block_result$2 = undefined;
                              break _L$4;
                            }
                          }
                        } else {
                          if (_next_char_572 > 56319) {
                            if (_next_char_572 < 57344) {
                              _accept_state_564 = 0;
                              _match_end_565 = _cursor_559;
                              _labelled_block_result$2 = undefined;
                              break _L$4;
                            } else {
                              _labelled_block_result$2 = undefined;
                              break _L$4;
                            }
                          } else {
                            _labelled_block_result$2 = undefined;
                            break _L$4;
                          }
                        }
                      } else {
                        _labelled_block_result$2 = undefined;
                        break _L$4;
                      }
                    }
                  }
                  while (true) {
                    if (_cursor_559 < _input_end_561) {
                      let _labelled_block_result$6;
                      _L$8: {
                        const _next_char_570 = _scanner_data_562.str.charCodeAt(_cursor_559);
                        _cursor_559 = _cursor_559 + 1 | 0;
                        if (_next_char_570 < 32) {
                          if (_next_char_570 < 11) {
                            if (_next_char_570 < 9) {
                              _labelled_block_result$2 = undefined;
                              break _L$4;
                            } else {
                              _labelled_block_result$6 = undefined;
                              break _L$8;
                            }
                          } else {
                            if (_next_char_570 > 12) {
                              if (_next_char_570 < 14) {
                                _labelled_block_result$6 = undefined;
                                break _L$8;
                              } else {
                                _labelled_block_result$2 = undefined;
                                break _L$4;
                              }
                            } else {
                              _labelled_block_result$2 = undefined;
                              break _L$4;
                            }
                          }
                        } else {
                          if (_next_char_570 > 32) {
                            if (_next_char_570 < 45) {
                              if (_next_char_570 < 44) {
                                _labelled_block_result$2 = undefined;
                                break _L$4;
                              } else {
                                _labelled_block_result$3 = undefined;
                                break _L$5;
                              }
                            } else {
                              if (_next_char_570 > 124) {
                                if (_next_char_570 < 126) {
                                  _labelled_block_result$4 = undefined;
                                  break _L$6;
                                } else {
                                  _labelled_block_result$2 = undefined;
                                  break _L$4;
                                }
                              } else {
                                _labelled_block_result$2 = undefined;
                                break _L$4;
                              }
                            }
                          } else {
                            _labelled_block_result$6 = undefined;
                            break _L$8;
                          }
                        }
                      }
                      continue;
                    } else {
                      _labelled_block_result$2 = undefined;
                      break _L$4;
                    }
                  }
                } else {
                  _labelled_block_result$2 = undefined;
                  break _L$4;
                }
              }
              _accept_state_564 = 1;
              _match_end_565 = _cursor_559;
              _labelled_block_result$2 = undefined;
              break _L$4;
            }
            _accept_state_564 = 2;
            _match_end_565 = _cursor_559;
            _labelled_block_result$2 = undefined;
            break _L$4;
          }
          const _bind$5 = _accept_state_564;
          switch (_bind$5) {
            case 2: {
              const _p$4 = _match_end_565 - _scanner_data_start_563 | 0;
              ctx.offset = _p$4;
              const _bind$6 = _M0MPC14json12ParseContext19lex__property__name(ctx, _map);
              let _tmp$5;
              if (_bind$6.$tag === 1) {
                const _ok = _bind$6;
                _tmp$5 = _ok._0;
              } else {
                return _bind$6;
              }
              _InsideObject._1 = _tmp$5;
              _tmp$2 = stack$3;
              continue _L;
            }
            case 1: {
              const _p$5 = _match_end_565 - _scanner_data_start_563 | 0;
              ctx.offset = _p$5;
              _tmp$3 = new _M0DTPC14json4Json6Object(_map);
              _tmp$4 = _next$2;
              continue _L$2;
            }
            case 0: {
              $panic("lexscan: cursor is inside a surrogate pair");
              break;
            }
            default: {
              const _p$6 = _start_560 - _scanner_data_start_563 | 0;
              ctx.offset = _p$6;
              const _bind$7 = _M0MPC14json12ParseContext17unexpected__tokenGuE(ctx);
              if (_bind$7.$tag === 1) {
                const _ok = _bind$7;
                _ok._0;
              } else {
                return _bind$7;
              }
            }
          }
        }
      }
      continue;
    }
    continue;
  }
  return new _M0DTPC16result6ResultGRPC14json4JsonRPC14json10ParseErrorE2Ok(_tmp);
}
function _M0MPC14json12ParseContext16parse__container(ctx, remaining_available_depth) {
  const _bind = ctx.input;
  if (_bind.str.charCodeAt(_bind.start + (ctx.offset - 1 | 0) | 0) === 123) {
    return _M0MPC14json12ParseContext13parse__object(ctx, remaining_available_depth);
  } else {
    return _M0MPC14json12ParseContext12parse__array(ctx, remaining_available_depth);
  }
}
function _M0MPC14json12ParseContext12parse__array(ctx, remaining_available_depth) {
  const vec = new _M0TPB5ArrayGRPC14json4JsonE([], 0);
  if (_M0MPC14json12ParseContext26lex__empty__container__end(ctx, 93)) {
    return new _M0DTPC16result6ResultGRPC14json4JsonRPC14json10ParseErrorE2Ok(new _M0DTPC14json4Json5Array(vec));
  }
  if (remaining_available_depth <= 0) {
    const _bind = _M0MPC14json12ParseContext18stack__safe__parse(ctx, new _M0DTPC14json11ParserStack11InsideArray(vec, _M0DTPC14json11ParserStack9Outermost__));
    let _tmp;
    if (_bind.$tag === 1) {
      const _ok = _bind;
      _tmp = _ok._0;
    } else {
      return _bind;
    }
    return new _M0DTPC16result6ResultGRPC14json4JsonRPC14json10ParseErrorE2Ok(_tmp);
  }
  const child_remaining_available_depth = remaining_available_depth - 1 | 0;
  let _tmp;
  _L: while (true) {
    const _bind = _M0MPC14json12ParseContext10lex__value(ctx);
    let _bind$2;
    if (_bind.$tag === 1) {
      const _ok = _bind;
      _bind$2 = _ok._0;
    } else {
      return _bind;
    }
    let value;
    if (_bind$2 === undefined) {
      const _bind$3 = _M0MPC14json12ParseContext16parse__container(ctx, child_remaining_available_depth);
      if (_bind$3.$tag === 1) {
        const _ok = _bind$3;
        value = _ok._0;
      } else {
        return _bind$3;
      }
    } else {
      const _Some = _bind$2;
      value = _Some;
    }
    _M0MPC15array5Array4pushGRP416AlexenderSokolov12moonmetamath3src4core11MMStepEventE(vec, value);
    const _scanner_data_604 = ctx.input;
    const _scanner_data_start_605 = _scanner_data_604.start;
    const _scan_cursor_616 = ctx.offset;
    if (_scan_cursor_616 >>> 0 > (_scanner_data_604.end - _scanner_data_604.start | 0) >>> 0) {
      $panic("lexscan: cursor is out of range");
    }
    let _cursor_601 = _scanner_data_start_605 + _scan_cursor_616 | 0;
    const _input_end_603 = _scanner_data_start_605 + (_scanner_data_604.end - _scanner_data_604.start | 0) | 0;
    const _start_602 = _cursor_601;
    let _accept_state_606 = -1;
    let _match_end_607 = -1;
    let _labelled_block_result;
    _L$2: {
      let _labelled_block_result$2;
      _L$3: {
        let _labelled_block_result$3;
        _L$4: {
          if (_cursor_601 < _input_end_603) {
            let _labelled_block_result$4;
            _L$5: {
              const _next_char_614 = _scanner_data_604.str.charCodeAt(_cursor_601);
              _cursor_601 = _cursor_601 + 1 | 0;
              if (_next_char_614 < 33) {
                if (_next_char_614 < 13) {
                  if (_next_char_614 >= 9 && _next_char_614 <= 10) {
                    _labelled_block_result$4 = undefined;
                    break _L$5;
                  } else {
                    _labelled_block_result = undefined;
                    break _L$2;
                  }
                } else {
                  if (_next_char_614 > 13) {
                    if (_next_char_614 < 32) {
                      _labelled_block_result = undefined;
                      break _L$2;
                    } else {
                      _labelled_block_result$4 = undefined;
                      break _L$5;
                    }
                  } else {
                    _labelled_block_result$4 = undefined;
                    break _L$5;
                  }
                }
              } else {
                if (_next_char_614 > 43) {
                  if (_next_char_614 < 94) {
                    if (_next_char_614 < 45) {
                      _labelled_block_result$2 = undefined;
                      break _L$3;
                    } else {
                      if (_next_char_614 > 92) {
                        _labelled_block_result$3 = undefined;
                        break _L$4;
                      } else {
                        _labelled_block_result = undefined;
                        break _L$2;
                      }
                    }
                  } else {
                    if (_next_char_614 > 56319) {
                      if (_next_char_614 < 57344) {
                        _accept_state_606 = 0;
                        _match_end_607 = _cursor_601;
                        _labelled_block_result = undefined;
                        break _L$2;
                      } else {
                        _labelled_block_result = undefined;
                        break _L$2;
                      }
                    } else {
                      _labelled_block_result = undefined;
                      break _L$2;
                    }
                  }
                } else {
                  _labelled_block_result = undefined;
                  break _L$2;
                }
              }
            }
            while (true) {
              if (_cursor_601 < _input_end_603) {
                let _labelled_block_result$5;
                _L$6: {
                  const _next_char_612 = _scanner_data_604.str.charCodeAt(_cursor_601);
                  _cursor_601 = _cursor_601 + 1 | 0;
                  if (_next_char_612 < 32) {
                    if (_next_char_612 < 11) {
                      if (_next_char_612 < 9) {
                        _labelled_block_result = undefined;
                        break _L$2;
                      } else {
                        _labelled_block_result$5 = undefined;
                        break _L$6;
                      }
                    } else {
                      if (_next_char_612 > 12) {
                        if (_next_char_612 < 14) {
                          _labelled_block_result$5 = undefined;
                          break _L$6;
                        } else {
                          _labelled_block_result = undefined;
                          break _L$2;
                        }
                      } else {
                        _labelled_block_result = undefined;
                        break _L$2;
                      }
                    }
                  } else {
                    if (_next_char_612 > 32) {
                      if (_next_char_612 < 45) {
                        if (_next_char_612 < 44) {
                          _labelled_block_result = undefined;
                          break _L$2;
                        } else {
                          _labelled_block_result$2 = undefined;
                          break _L$3;
                        }
                      } else {
                        if (_next_char_612 > 92) {
                          if (_next_char_612 < 94) {
                            _labelled_block_result$3 = undefined;
                            break _L$4;
                          } else {
                            _labelled_block_result = undefined;
                            break _L$2;
                          }
                        } else {
                          _labelled_block_result = undefined;
                          break _L$2;
                        }
                      }
                    } else {
                      _labelled_block_result$5 = undefined;
                      break _L$6;
                    }
                  }
                }
                continue;
              } else {
                _labelled_block_result = undefined;
                break _L$2;
              }
            }
          } else {
            _labelled_block_result = undefined;
            break _L$2;
          }
        }
        _accept_state_606 = 1;
        _match_end_607 = _cursor_601;
        _labelled_block_result = undefined;
        break _L$2;
      }
      _accept_state_606 = 2;
      _match_end_607 = _cursor_601;
      _labelled_block_result = undefined;
      break _L$2;
    }
    const _bind$3 = _accept_state_606;
    switch (_bind$3) {
      case 2: {
        const _p = _match_end_607 - _scanner_data_start_605 | 0;
        ctx.offset = _p;
        continue _L;
      }
      case 1: {
        const _p$2 = _match_end_607 - _scanner_data_start_605 | 0;
        ctx.offset = _p$2;
        _tmp = new _M0DTPC14json4Json5Array(vec);
        break _L;
      }
      case 0: {
        $panic("lexscan: cursor is inside a surrogate pair");
        break;
      }
      default: {
        const _p$3 = _start_602 - _scanner_data_start_605 | 0;
        ctx.offset = _p$3;
        const _bind$4 = _M0MPC14json12ParseContext17unexpected__tokenGuE(ctx);
        if (_bind$4.$tag === 1) {
          const _ok = _bind$4;
          _ok._0;
        } else {
          return _bind$4;
        }
      }
    }
    continue;
  }
  return new _M0DTPC16result6ResultGRPC14json4JsonRPC14json10ParseErrorE2Ok(_tmp);
}
function _M0MPC14json12ParseContext13parse__object(ctx, remaining_available_depth) {
  const _bind = [];
  const map = _M0MPB3Map3MapGsRPC14json4JsonE(new _M0TPB9ArrayViewGUsRPC14json4JsonEE(_bind, 0, 0), undefined);
  if (_M0MPC14json12ParseContext26lex__empty__container__end(ctx, 125)) {
    return new _M0DTPC16result6ResultGRPC14json4JsonRPC14json10ParseErrorE2Ok(new _M0DTPC14json4Json6Object(map));
  }
  if (remaining_available_depth <= 0) {
    const _bind$2 = _M0MPC14json12ParseContext19lex__property__name(ctx, map);
    let name;
    if (_bind$2.$tag === 1) {
      const _ok = _bind$2;
      name = _ok._0;
    } else {
      return _bind$2;
    }
    const _bind$3 = _M0MPC14json12ParseContext18stack__safe__parse(ctx, new _M0DTPC14json11ParserStack12InsideObject(map, name, _M0DTPC14json11ParserStack9Outermost__));
    let _tmp;
    if (_bind$3.$tag === 1) {
      const _ok = _bind$3;
      _tmp = _ok._0;
    } else {
      return _bind$3;
    }
    return new _M0DTPC16result6ResultGRPC14json4JsonRPC14json10ParseErrorE2Ok(_tmp);
  }
  const child_remaining_available_depth = remaining_available_depth - 1 | 0;
  let _tmp;
  _L: while (true) {
    const _bind$2 = _M0MPC14json12ParseContext19lex__property__name(ctx, map);
    let name;
    if (_bind$2.$tag === 1) {
      const _ok = _bind$2;
      name = _ok._0;
    } else {
      return _bind$2;
    }
    const _bind$3 = _M0MPC14json12ParseContext10lex__value(ctx);
    let _bind$4;
    if (_bind$3.$tag === 1) {
      const _ok = _bind$3;
      _bind$4 = _ok._0;
    } else {
      return _bind$3;
    }
    let _tmp$2;
    if (_bind$4 === undefined) {
      const _bind$5 = _M0MPC14json12ParseContext16parse__container(ctx, child_remaining_available_depth);
      if (_bind$5.$tag === 1) {
        const _ok = _bind$5;
        _tmp$2 = _ok._0;
      } else {
        return _bind$5;
      }
    } else {
      const _Some = _bind$4;
      _tmp$2 = _Some;
    }
    _M0MPB3Map3setGsRPC14json4JsonE(map, name, _tmp$2);
    const _scanner_data_713 = ctx.input;
    const _scanner_data_start_714 = _scanner_data_713.start;
    const _scan_cursor_725 = ctx.offset;
    if (_scan_cursor_725 >>> 0 > (_scanner_data_713.end - _scanner_data_713.start | 0) >>> 0) {
      $panic("lexscan: cursor is out of range");
    }
    let _cursor_710 = _scanner_data_start_714 + _scan_cursor_725 | 0;
    const _input_end_712 = _scanner_data_start_714 + (_scanner_data_713.end - _scanner_data_713.start | 0) | 0;
    const _start_711 = _cursor_710;
    let _accept_state_715 = -1;
    let _match_end_716 = -1;
    let _labelled_block_result;
    _L$2: {
      let _labelled_block_result$2;
      _L$3: {
        let _labelled_block_result$3;
        _L$4: {
          if (_cursor_710 < _input_end_712) {
            let _labelled_block_result$4;
            _L$5: {
              const _next_char_723 = _scanner_data_713.str.charCodeAt(_cursor_710);
              _cursor_710 = _cursor_710 + 1 | 0;
              if (_next_char_723 < 33) {
                if (_next_char_723 < 13) {
                  if (_next_char_723 >= 9 && _next_char_723 <= 10) {
                    _labelled_block_result$4 = undefined;
                    break _L$5;
                  } else {
                    _labelled_block_result = undefined;
                    break _L$2;
                  }
                } else {
                  if (_next_char_723 > 13) {
                    if (_next_char_723 < 32) {
                      _labelled_block_result = undefined;
                      break _L$2;
                    } else {
                      _labelled_block_result$4 = undefined;
                      break _L$5;
                    }
                  } else {
                    _labelled_block_result$4 = undefined;
                    break _L$5;
                  }
                }
              } else {
                if (_next_char_723 > 43) {
                  if (_next_char_723 < 126) {
                    if (_next_char_723 < 45) {
                      _labelled_block_result$2 = undefined;
                      break _L$3;
                    } else {
                      if (_next_char_723 > 124) {
                        _labelled_block_result$3 = undefined;
                        break _L$4;
                      } else {
                        _labelled_block_result = undefined;
                        break _L$2;
                      }
                    }
                  } else {
                    if (_next_char_723 > 56319) {
                      if (_next_char_723 < 57344) {
                        _accept_state_715 = 0;
                        _match_end_716 = _cursor_710;
                        _labelled_block_result = undefined;
                        break _L$2;
                      } else {
                        _labelled_block_result = undefined;
                        break _L$2;
                      }
                    } else {
                      _labelled_block_result = undefined;
                      break _L$2;
                    }
                  }
                } else {
                  _labelled_block_result = undefined;
                  break _L$2;
                }
              }
            }
            while (true) {
              if (_cursor_710 < _input_end_712) {
                let _labelled_block_result$5;
                _L$6: {
                  const _next_char_721 = _scanner_data_713.str.charCodeAt(_cursor_710);
                  _cursor_710 = _cursor_710 + 1 | 0;
                  if (_next_char_721 < 32) {
                    if (_next_char_721 < 11) {
                      if (_next_char_721 < 9) {
                        _labelled_block_result = undefined;
                        break _L$2;
                      } else {
                        _labelled_block_result$5 = undefined;
                        break _L$6;
                      }
                    } else {
                      if (_next_char_721 > 12) {
                        if (_next_char_721 < 14) {
                          _labelled_block_result$5 = undefined;
                          break _L$6;
                        } else {
                          _labelled_block_result = undefined;
                          break _L$2;
                        }
                      } else {
                        _labelled_block_result = undefined;
                        break _L$2;
                      }
                    }
                  } else {
                    if (_next_char_721 > 32) {
                      if (_next_char_721 < 45) {
                        if (_next_char_721 < 44) {
                          _labelled_block_result = undefined;
                          break _L$2;
                        } else {
                          _labelled_block_result$2 = undefined;
                          break _L$3;
                        }
                      } else {
                        if (_next_char_721 > 124) {
                          if (_next_char_721 < 126) {
                            _labelled_block_result$3 = undefined;
                            break _L$4;
                          } else {
                            _labelled_block_result = undefined;
                            break _L$2;
                          }
                        } else {
                          _labelled_block_result = undefined;
                          break _L$2;
                        }
                      }
                    } else {
                      _labelled_block_result$5 = undefined;
                      break _L$6;
                    }
                  }
                }
                continue;
              } else {
                _labelled_block_result = undefined;
                break _L$2;
              }
            }
          } else {
            _labelled_block_result = undefined;
            break _L$2;
          }
        }
        _accept_state_715 = 1;
        _match_end_716 = _cursor_710;
        _labelled_block_result = undefined;
        break _L$2;
      }
      _accept_state_715 = 2;
      _match_end_716 = _cursor_710;
      _labelled_block_result = undefined;
      break _L$2;
    }
    const _bind$5 = _accept_state_715;
    switch (_bind$5) {
      case 2: {
        const _p = _match_end_716 - _scanner_data_start_714 | 0;
        ctx.offset = _p;
        continue _L;
      }
      case 1: {
        const _p$2 = _match_end_716 - _scanner_data_start_714 | 0;
        ctx.offset = _p$2;
        _tmp = new _M0DTPC14json4Json6Object(map);
        break _L;
      }
      case 0: {
        $panic("lexscan: cursor is inside a surrogate pair");
        break;
      }
      default: {
        const _p$3 = _start_711 - _scanner_data_start_714 | 0;
        ctx.offset = _p$3;
        const _bind$6 = _M0MPC14json12ParseContext17unexpected__tokenGuE(ctx);
        if (_bind$6.$tag === 1) {
          const _ok = _bind$6;
          _ok._0;
        } else {
          return _bind$6;
        }
      }
    }
    continue;
  }
  return new _M0DTPC16result6ResultGRPC14json4JsonRPC14json10ParseErrorE2Ok(_tmp);
}
function _M0FPC14json13parse_2einner(input, max_nesting_depth, reject_duplicate_keys, preserve_number_repr) {
  const ctx = _M0MPC14json12ParseContext12make_2einner(input, reject_duplicate_keys, preserve_number_repr);
  const _bind = _M0MPC14json12ParseContext10lex__value(ctx);
  let _bind$2;
  if (_bind.$tag === 1) {
    const _ok = _bind;
    _bind$2 = _ok._0;
  } else {
    return _bind;
  }
  let val;
  if (_bind$2 === undefined) {
    const _bind$3 = _M0MPC14json12ParseContext16parse__container(ctx, max_nesting_depth);
    if (_bind$3.$tag === 1) {
      const _ok = _bind$3;
      val = _ok._0;
    } else {
      return _bind$3;
    }
  } else {
    const _Some = _bind$2;
    val = _Some;
  }
  _M0MPC14json12ParseContext21lex__skip__whitespace(ctx);
  return ctx.offset >= ctx.end_offset ? new _M0DTPC16result6ResultGRPC14json4JsonRPC14json10ParseErrorE2Ok(val) : _M0MPC14json12ParseContext21invalid__char_2einnerGsE(ctx, 0);
}
function _M0FPC14json20need__escape__scalar(str, escape_slash, start, end) {
  let _tmp = start;
  while (true) {
    const i = _tmp;
    if (i < end) {
      const _p = str.charCodeAt(i);
      if (_p === 34 || (_p === 92 || (_p < 32 || escape_slash && _p === 47))) {
        return true;
      }
      _tmp = i + 1 | 0;
      continue;
    } else {
      break;
    }
  }
  return false;
}
function _M0FPC14json12need__escape(str, escape_slash) {
  return _M0FPC14json20need__escape__scalar(str, escape_slash, 0, str.length);
}
function _M0FPC14json13write__escape(buf, code) {
  switch (code) {
    case 34: {
      const _p = "\\\"";
      buf.val = `${buf.val}${_p}`;
      return;
    }
    case 92: {
      const _p$2 = "\\\\";
      buf.val = `${buf.val}${_p$2}`;
      return;
    }
    case 47: {
      const _p$3 = "\\/";
      buf.val = `${buf.val}${_p$3}`;
      return;
    }
    case 10: {
      const _p$4 = "\\n";
      buf.val = `${buf.val}${_p$4}`;
      return;
    }
    case 13: {
      const _p$5 = "\\r";
      buf.val = `${buf.val}${_p$5}`;
      return;
    }
    case 8: {
      const _p$6 = "\\b";
      buf.val = `${buf.val}${_p$6}`;
      return;
    }
    case 9: {
      const _p$7 = "\\t";
      buf.val = `${buf.val}${_p$7}`;
      return;
    }
    case 12: {
      const _p$8 = "\\f";
      buf.val = `${buf.val}${_p$8}`;
      return;
    }
    default: {
      const _p$9 = "\\u00";
      buf.val = `${buf.val}${_p$9}`;
      _M0MPB13StringBuilder13write__objectGsE(buf, _M0MPC14byte4Byte7to__hex(code & 255));
      return;
    }
  }
}
function _M0FPC14json14write__escaped(buf, str, escape_slash) {
  if (!_M0FPC14json12need__escape(str, escape_slash)) {
    buf.val = `${buf.val}${str}`;
    return undefined;
  }
  const _bind = str.length;
  let _tmp = 0;
  let _tmp$2 = 0;
  while (true) {
    const i = _tmp;
    const run_start = _tmp$2;
    if (i < _bind) {
      const code = str.charCodeAt(i);
      if (code === 34 || (code === 92 || (code < 32 || escape_slash && code === 47))) {
        _M0IPB13StringBuilderPB6Logger11write__view(buf, _M0MPC16string6String19exact__view_2einner(str, run_start, i));
        _M0FPC14json13write__escape(buf, code);
        _tmp = i + 1 | 0;
        _tmp$2 = i + 1 | 0;
        continue;
      } else {
        _tmp = i + 1 | 0;
        continue;
      }
    } else {
      _M0IPB13StringBuilderPB6Logger11write__view(buf, _M0MPC16string6String19exact__view_2einner(str, run_start, undefined));
      return;
    }
  }
}
function _M0FPC14json13write__indent(buf, cache, level, indent) {
  while (true) {
    if (cache.len <= level) {
      if (cache.len >= 1) {
        const _bind = cache.len - 1 | 0;
        const _last = cache.buf[_bind];
        _M0MPC15array5Array4pushGRP416AlexenderSokolov12moonmetamath3src4core11MMStepEventE(cache, `${_last}${_M0MPC16string6String6repeat(" ", indent)}`);
      } else {
        _M0MPC15array5Array4pushGRP416AlexenderSokolov12moonmetamath3src4core11MMStepEventE(cache, "\n");
      }
      continue;
    } else {
      break;
    }
  }
  if (level < 0 || level >= cache.len) {
    $panic();
  }
  const _p = cache.buf[level];
  buf.val = `${buf.val}${_p}`;
}
function _M0MPC14json4Json17stringify_2einner(self, escape_slash, indent, replacer) {
  const buf = _M0MPB13StringBuilder21StringBuilder_2einner(0);
  const indent_cache = new _M0TPB5ArrayGsE([], 0);
  const stack = new _M0TPB5ArrayGRPC14json10WriteFrameE([], 0);
  let depth = 0;
  let _tmp = self;
  _L: while (true) {
    const x = _tmp;
    if (x === undefined) {
      if (stack.len === 0) {
        break;
      } else {
        const _bind = stack.len - 1 | 0;
        const _x = stack.buf[_bind];
        if (_x.$tag === 0) {
          const _Array = _x;
          const _arr = _Array._0;
          const _i = _Array._1;
          if (_i < _arr.len) {
            if (_i < 0 || _i >= _arr.len) {
              $panic();
            }
            const element = _arr.buf[_i];
            _Array._1 = _i + 1 | 0;
            if (_i > 0) {
              _M0IPB13StringBuilderPB6Logger11write__char(buf, 44);
              if (indent > 0) {
                _M0FPC14json13write__indent(buf, indent_cache, depth, indent);
              }
            }
            _tmp = element;
            continue;
          } else {
            depth = depth - 1 | 0;
            _M0MPC15array5Array3popGUsRPB5ArrayGsEEE(stack);
            if (indent > 0) {
              _M0FPC14json13write__indent(buf, indent_cache, depth, indent);
            }
            _M0IPB13StringBuilderPB6Logger11write__char(buf, 93);
            _tmp = undefined;
            continue;
          }
        } else {
          const _Object = _x;
          const _iterator = _Object._0;
          const _first = _Object._1;
          const _bind$2 = _M0MPB4Iter4nextGUsRPC14json4JsonEE(_iterator);
          if (_bind$2 === undefined) {
            depth = depth - 1 | 0;
            _M0MPC15array5Array3popGUsRPB5ArrayGsEEE(stack);
            if (indent > 0 && !_first) {
              _M0FPC14json13write__indent(buf, indent_cache, depth, indent);
            }
            _M0IPB13StringBuilderPB6Logger11write__char(buf, 125);
            _tmp = undefined;
            continue;
          } else {
            const _Some = _bind$2;
            const _x$2 = _Some;
            const _k = _x$2._0;
            const _v = _x$2._1;
            let v2 = _v;
            if (replacer === undefined) {
            } else {
              const _Some$2 = replacer;
              const _replacer = _Some$2;
              const _func = _replacer.f;
              const _bind$3 = _func(_k, _v);
              if (_bind$3 === undefined) {
                _tmp = undefined;
                continue;
              } else {
                const _Some$3 = _bind$3;
                const _v$2 = _Some$3;
                v2 = _v$2;
              }
            }
            if (!_first) {
              _M0IPB13StringBuilderPB6Logger11write__char(buf, 44);
            }
            if (indent > 0) {
              _M0FPC14json13write__indent(buf, indent_cache, depth, indent);
            }
            _M0IPB13StringBuilderPB6Logger11write__char(buf, 34);
            _M0FPC14json14write__escaped(buf, _k, escape_slash);
            const _p = "\":";
            buf.val = `${buf.val}${_p}`;
            if (indent > 0) {
              _M0IPB13StringBuilderPB6Logger11write__char(buf, 32);
            }
            _Object._1 = false;
            _tmp = v2;
            continue;
          }
        }
      }
    } else {
      const _Some = x;
      const _value = _Some;
      switch (_value.$tag) {
        case 6: {
          const _Object = _value;
          const _members = _Object._0;
          if (_members.size === 0) {
            const _p = "{}";
            buf.val = `${buf.val}${_p}`;
          } else {
            depth = depth + 1 | 0;
            _M0IPB13StringBuilderPB6Logger11write__char(buf, 123);
            _M0MPC15array5Array4pushGRP416AlexenderSokolov12moonmetamath3src4core11MMStepEventE(stack, new _M0DTPC14json10WriteFrame6Object(_M0MPB3Map4iterGsRPC14json4JsonE(_members), true));
          }
          break;
        }
        case 5: {
          const _Array = _value;
          const _arr = _Array._0;
          if (_arr.len === 0) {
            const _p = "[]";
            buf.val = `${buf.val}${_p}`;
          } else {
            depth = depth + 1 | 0;
            _M0IPB13StringBuilderPB6Logger11write__char(buf, 91);
            if (indent > 0) {
              _M0FPC14json13write__indent(buf, indent_cache, depth, indent);
            }
            _M0MPC15array5Array4pushGRP416AlexenderSokolov12moonmetamath3src4core11MMStepEventE(stack, new _M0DTPC14json10WriteFrame5Array(_arr, 0));
          }
          break;
        }
        case 4: {
          const _String = _value;
          const _s = _String._0;
          _M0IPB13StringBuilderPB6Logger11write__char(buf, 34);
          _M0FPC14json14write__escaped(buf, _s, escape_slash);
          _M0IPB13StringBuilderPB6Logger11write__char(buf, 34);
          break;
        }
        case 3: {
          const _Number = _value;
          const _n = _Number._0;
          const _repr = _Number._1;
          if (_repr === undefined) {
            if (!(_n >= _M0FPB18double__min__value && _n <= _M0FPB18double__max__value)) {
              _tmp = _M0MPC14json4Json4JsonGdE(_n);
              continue _L;
            } else {
              _M0MPB13StringBuilder13write__objectGdE(buf, _n);
            }
          } else {
            const _Some$2 = _repr;
            const _r = _Some$2;
            buf.val = `${buf.val}${_r}`;
          }
          break;
        }
        case 1: {
          const _p = "true";
          buf.val = `${buf.val}${_p}`;
          break;
        }
        case 2: {
          const _p$2 = "false";
          buf.val = `${buf.val}${_p$2}`;
          break;
        }
        default: {
          const _p$3 = "null";
          buf.val = `${buf.val}${_p$3}`;
        }
      }
      _tmp = undefined;
      continue;
    }
  }
  return buf.val;
}
function _M0IP416AlexenderSokolov12moonmetamath3src4core15RepairConditionPB2Eq5equal(_x_1375, _x_1376) {
  switch (_x_1375.$tag) {
    case 0: {
      const _StackDepth = _x_1375;
      const _$42$x0_1377 = _StackDepth._0;
      if (_x_1376.$tag === 0) {
        const _StackDepth$2 = _x_1376;
        const _$42$y0_1378 = _StackDepth$2._0;
        return _$42$x0_1377 === _$42$y0_1378;
      } else {
        return false;
      }
    }
    case 1: {
      const _FloatingType = _x_1375;
      const _$42$x0_1379 = _FloatingType._0;
      const _$42$x1_1380 = _FloatingType._1;
      if (_x_1376.$tag === 1) {
        const _FloatingType$2 = _x_1376;
        const _$42$y0_1381 = _FloatingType$2._0;
        const _$42$y1_1382 = _FloatingType$2._1;
        return _$42$x0_1379 === _$42$y0_1381 && _$42$x1_1380 === _$42$y1_1382;
      } else {
        return false;
      }
    }
    case 2: {
      const _EssentialExpression = _x_1375;
      const _$42$x0_1383 = _EssentialExpression._0;
      const _$42$x1_1384 = _EssentialExpression._1;
      if (_x_1376.$tag === 2) {
        const _EssentialExpression$2 = _x_1376;
        const _$42$y0_1385 = _EssentialExpression$2._0;
        const _$42$y1_1386 = _EssentialExpression$2._1;
        return _$42$x0_1383 === _$42$y0_1385 && _M0IPC15array5ArrayPB2Eq5equalGsE(_$42$x1_1384, _$42$y1_1386);
      } else {
        return false;
      }
    }
    default: {
      const _DisjointPair = _x_1375;
      const _$42$x0_1387 = _DisjointPair._0;
      const _$42$x1_1388 = _DisjointPair._1;
      const _$42$x2_1389 = _DisjointPair._2;
      const _$42$x3_1390 = _DisjointPair._3;
      if (_x_1376.$tag === 3) {
        const _DisjointPair$2 = _x_1376;
        const _$42$y0_1391 = _DisjointPair$2._0;
        const _$42$y1_1392 = _DisjointPair$2._1;
        const _$42$y2_1393 = _DisjointPair$2._2;
        const _$42$y3_1394 = _DisjointPair$2._3;
        return _$42$x0_1387 === _$42$y0_1391 && (_$42$x1_1388 === _$42$y1_1392 && (_$42$x2_1389 === _$42$y2_1393 && _$42$x3_1390 === _$42$y3_1394));
      } else {
        return false;
      }
    }
  }
}
function _M0IP416AlexenderSokolov12moonmetamath3src4core7MMErrorPB2Eq5equal(_x_1355, _x_1356) {
  return _x_1355.code === _x_1356.code && _x_1355.message === _x_1356.message && _x_1355.source === _x_1356.source && _x_1355.start === _x_1356.start && _x_1355.end === _x_1356.end && _x_1355.line === _x_1356.line && _x_1355.column === _x_1356.column;
}
function _M0FP416AlexenderSokolov12moonmetamath3src4core19wire__write__string(buf, text) {
  if (text.length <= 4096) {
    const _p = _M0MPC14json4Json17stringify_2einner(new _M0DTPC14json4Json6String(text), false, 0, undefined);
    buf.val = `${buf.val}${_p}`;
    return undefined;
  }
  const _p = "\"";
  buf.val = `${buf.val}${_p}`;
  let start = 0;
  while (true) {
    if (start < text.length) {
      let end = (text.length - start | 0) > 4096 ? start + 4096 | 0 : text.length;
      if (end < text.length) {
        const _tmp = end - 1 | 0;
        const before = _tmp >>> 0 < text.length ? text.charCodeAt(_tmp) : $oob();
        const _tmp$2 = end;
        const after = _tmp$2 >>> 0 < text.length ? text.charCodeAt(_tmp$2) : $oob();
        if (before >= 55296 && (before <= 56319 && (after >= 56320 && after <= 57343))) {
          end = end - 1 | 0;
        }
      }
      const _p$2 = _M0MPC16string10StringView9to__owned(_M0MPC16string6String21clamped__view_2einner(text, start, end));
      const escaped = _M0MPC14json4Json17stringify_2einner(new _M0DTPC14json4Json6String(_p$2), false, 0, undefined);
      const _p$3 = _M0MPC16string10StringView9to__owned(_M0MPC16string6String21clamped__view_2einner(escaped, 1, escaped.length - 1 | 0));
      buf.val = `${buf.val}${_p$3}`;
      start = end;
      continue;
    } else {
      break;
    }
  }
  const _p$2 = "\"";
  buf.val = `${buf.val}${_p$2}`;
}
function _M0FP416AlexenderSokolov12moonmetamath3src4core17wire__write__json(buf, value) {
  switch (value.$tag) {
    case 4: {
      const _String = value;
      const _text = _String._0;
      _M0FP416AlexenderSokolov12moonmetamath3src4core19wire__write__string(buf, _text);
      return;
    }
    case 5: {
      const _Array = value;
      const _values = _Array._0;
      const _p = "[";
      buf.val = `${buf.val}${_p}`;
      const _bind = _values.len;
      const _bind$2 = _values.buf;
      let _tmp = 0;
      while (true) {
        const i = _tmp;
        if (i < _bind) {
          const item = _bind$2[i];
          if (i > 0) {
            const _p$2 = ",";
            buf.val = `${buf.val}${_p$2}`;
          }
          _M0FP416AlexenderSokolov12moonmetamath3src4core17wire__write__json(buf, item);
          _tmp = i + 1 | 0;
          continue;
        } else {
          break;
        }
      }
      const _p$2 = "]";
      buf.val = `${buf.val}${_p$2}`;
      return;
    }
    case 6: {
      const _Object = value;
      const _members = _Object._0;
      const _p$3 = "{";
      buf.val = `${buf.val}${_p$3}`;
      let first = true;
      const _it = _M0MPB3Map5iter2GsRPC14json4JsonE(_members);
      while (true) {
        const _bind$3 = _M0MPB5Iter24nextGsRPC14json4JsonE(_it);
        if (_bind$3 === undefined) {
          break;
        } else {
          const _Some = _bind$3;
          const _x = _Some;
          const _key = _x._0;
          const _item = _x._1;
          if (!first) {
            const _p$4 = ",";
            buf.val = `${buf.val}${_p$4}`;
          }
          first = false;
          _M0FP416AlexenderSokolov12moonmetamath3src4core19wire__write__string(buf, _key);
          const _p$4 = ":";
          buf.val = `${buf.val}${_p$4}`;
          _M0FP416AlexenderSokolov12moonmetamath3src4core17wire__write__json(buf, _item);
          continue;
        }
      }
      const _p$4 = "}";
      buf.val = `${buf.val}${_p$4}`;
      return;
    }
    default: {
      const _p$5 = _M0MPC14json4Json17stringify_2einner(value, false, 0, undefined);
      buf.val = `${buf.val}${_p$5}`;
      return;
    }
  }
}
function _M0FP416AlexenderSokolov12moonmetamath3src4core15wire__stringify(value) {
  const buf = _M0MPB13StringBuilder21StringBuilder_2einner(8);
  _M0FP416AlexenderSokolov12moonmetamath3src4core17wire__write__json(buf, value);
  return buf.val;
}
function _M0FP416AlexenderSokolov12moonmetamath3src4core12proof__error(target, code, message) {
  return new _M0TP416AlexenderSokolov12moonmetamath3src4core7MMError(code, `${target.label}: ${message}`, target.source, target.start, target.end, target.line, target.column);
}
function _M0FP416AlexenderSokolov12moonmetamath3src4core14checked__label(session, label) {
  const _bind = session.db.statements;
  const _bind$2 = session.target_index;
  if (_bind$2 < 0 || _bind$2 >= _bind.len) {
    $panic();
  }
  const target = _bind.buf[_bind$2];
  const _bind$3 = _M0MPB3Map3getGsiE(session.db.labels, label);
  let index;
  if (_bind$3 === undefined) {
    return new _M0DTPB6ResultGRP416AlexenderSokolov12moonmetamath3src4core6MMDeclRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(_M0FP416AlexenderSokolov12moonmetamath3src4core12proof__error(target, "UnknownLabel", `Unknown proof label ${label}`));
  } else {
    const _Some = _bind$3;
    index = _Some;
  }
  const _bind$4 = session.db.statements;
  if (index < 0 || index >= _bind$4.len) {
    $panic();
  }
  const decl = _bind$4.buf[index];
  if (decl.order >= target.order) {
    return new _M0DTPB6ResultGRP416AlexenderSokolov12moonmetamath3src4core6MMDeclRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(_M0FP416AlexenderSokolov12moonmetamath3src4core12proof__error(target, "ForwardReference", `A proof cannot use itself or a future label: ${label}`));
  }
  if (decl.kind === "$f" || decl.kind === "$e") {
    if (!_M0MPC15array5Array8containsGsE(target.active_hypotheses, label)) {
      return new _M0DTPB6ResultGRP416AlexenderSokolov12moonmetamath3src4core6MMDeclRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(_M0FP416AlexenderSokolov12moonmetamath3src4core12proof__error(target, "InactiveHypothesis", `Hypothesis is not active: ${label}`));
    }
  } else {
    if (decl.kind === "$p") {
      const _p = decl.status;
      const _p$2 = "verified";
      if (!(_p === _p$2)) {
        return new _M0DTPB6ResultGRP416AlexenderSokolov12moonmetamath3src4core6MMDeclRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(_M0FP416AlexenderSokolov12moonmetamath3src4core12proof__error(target, "UnverifiedDependency", `Prior theorem is not verified: ${label}`));
      }
    } else {
      const _p = decl.kind;
      const _p$2 = "$a";
      if (!(_p === _p$2)) {
        return new _M0DTPB6ResultGRP416AlexenderSokolov12moonmetamath3src4core6MMDeclRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(_M0FP416AlexenderSokolov12moonmetamath3src4core12proof__error(target, "InvalidLabelKind", `Label is not a proof step: ${label}`));
      }
    }
  }
  return new _M0DTPB6ResultGRP416AlexenderSokolov12moonmetamath3src4core6MMDeclRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE2Ok(decl);
}
function _M0FP416AlexenderSokolov12moonmetamath3src4core19bounded__substitute(expr, subst, limit, target) {
  const result = new _M0TPB5ArrayGsE([], 0);
  const _bind = expr.len;
  const _bind$2 = expr.buf;
  let _tmp = 0;
  while (true) {
    const _ = _tmp;
    if (_ < _bind) {
      const token = _bind$2[_];
      const _bind$3 = _M0MPB3Map3getGsRPB5ArrayGsEE(subst, token);
      if (_bind$3 === undefined) {
        const _p = result.len;
        if (!(1 <= (limit - _p | 0))) {
          return new _M0DTPB6ResultGRPB5ArrayGsERP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(_M0FP416AlexenderSokolov12moonmetamath3src4core12proof__error(target, "ResourceLimit", "Expression token limit exceeded"));
        }
        _M0MPC15array5Array4pushGRP416AlexenderSokolov12moonmetamath3src4core11MMStepEventE(result, token);
      } else {
        const _Some = _bind$3;
        const _replacement = _Some;
        const _p = result.len;
        const _p$2 = _replacement.len;
        if (!(_p$2 <= (limit - _p | 0))) {
          return new _M0DTPB6ResultGRPB5ArrayGsERP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(_M0FP416AlexenderSokolov12moonmetamath3src4core12proof__error(target, "ResourceLimit", "Expression token limit exceeded"));
        }
        const _bind$4 = _replacement.len;
        const _bind$5 = _replacement.buf;
        let _tmp$2 = 0;
        while (true) {
          const _$2 = _tmp$2;
          if (_$2 < _bind$4) {
            const item = _bind$5[_$2];
            _M0MPC15array5Array4pushGRP416AlexenderSokolov12moonmetamath3src4core11MMStepEventE(result, item);
            _tmp$2 = _$2 + 1 | 0;
            continue;
          } else {
            break;
          }
        }
      }
      _tmp = _ + 1 | 0;
      continue;
    } else {
      break;
    }
  }
  return new _M0DTPB6ResultGRPB5ArrayGsERP416AlexenderSokolov12moonmetamath3src4core7MMErrorE2Ok(result);
}
function _M0FP416AlexenderSokolov12moonmetamath3src4core24event__retention__budget(session, result, substitutions, hypotheses) {
  if (session.mode === "verify") {
    return new _M0DTPB6ResultGiRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE2Ok(session.retained_tokens);
  }
  const _bind = session.db.statements;
  const _bind$2 = session.target_index;
  if (_bind$2 < 0 || _bind$2 >= _bind.len) {
    $panic();
  }
  const target = _bind.buf[_bind$2];
  let remaining = session.limits.max_tokens - session.retained_tokens | 0;
  if (remaining < 1) {
    return new _M0DTPB6ResultGiRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(_M0FP416AlexenderSokolov12moonmetamath3src4core12proof__error(target, "ResourceLimit", "Retained proof-event token limit exceeded"));
  }
  remaining = remaining - 1 | 0;
  if (hypotheses > remaining) {
    return new _M0DTPB6ResultGiRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(_M0FP416AlexenderSokolov12moonmetamath3src4core12proof__error(target, "ResourceLimit", "Retained proof-event token limit exceeded"));
  }
  remaining = remaining - hypotheses | 0;
  const _bind$3 = substitutions.len;
  const _bind$4 = substitutions.buf;
  let _tmp = 0;
  while (true) {
    const _ = _tmp;
    if (_ < _bind$3) {
      const pair = _bind$4[_];
      if (remaining < 1) {
        return new _M0DTPB6ResultGiRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(_M0FP416AlexenderSokolov12moonmetamath3src4core12proof__error(target, "ResourceLimit", "Retained proof-event token limit exceeded"));
      }
      remaining = remaining - 1 | 0;
      if (pair._1.len > remaining) {
        return new _M0DTPB6ResultGiRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(_M0FP416AlexenderSokolov12moonmetamath3src4core12proof__error(target, "ResourceLimit", "Retained proof-event token limit exceeded"));
      }
      remaining = remaining - pair._1.len | 0;
      _tmp = _ + 1 | 0;
      continue;
    } else {
      break;
    }
  }
  if (result.len > remaining) {
    return new _M0DTPB6ResultGiRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(_M0FP416AlexenderSokolov12moonmetamath3src4core12proof__error(target, "ResourceLimit", "Retained proof-event token limit exceeded"));
  }
  remaining = remaining - result.len | 0;
  return new _M0DTPB6ResultGiRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE2Ok(session.limits.max_tokens - remaining | 0);
}
function _M0FP416AlexenderSokolov12moonmetamath3src4core15expr__variables(expr, active) {
  const vars = new _M0TPB5ArrayGsE([], 0);
  const _bind = expr.len;
  const _bind$2 = expr.buf;
  let _tmp = 0;
  while (true) {
    const _ = _tmp;
    if (_ < _bind) {
      const token = _bind$2[_];
      if (_M0MPC15array5Array8containsGsE(active, token) && !_M0MPC15array5Array8containsGsE(vars, token)) {
        _M0MPC15array5Array4pushGRP416AlexenderSokolov12moonmetamath3src4core11MMStepEventE(vars, token);
      }
      _tmp = _ + 1 | 0;
      continue;
    } else {
      break;
    }
  }
  return vars;
}
function _M0FP416AlexenderSokolov12moonmetamath3src4core13has__disjoint(pairs, x, y) {
  const _p = pairs.len;
  const _p$2 = pairs.buf;
  let _tmp = 0;
  while (true) {
    const _p$3 = _tmp;
    if (_p$3 < _p) {
      const _p$4 = _p$2[_p$3];
      if (_p$4._0 === x && _p$4._1 === y || _p$4._0 === y && _p$4._1 === x) {
        return true;
      }
      _tmp = _p$3 + 1 | 0;
      continue;
    } else {
      break;
    }
  }
  return false;
}
function _M0FP416AlexenderSokolov12moonmetamath3src4core7jnumber(value) {
  const _p = value + 0;
  const _p$2 = undefined;
  return new _M0DTPC14json4Json6Number(_p, _p$2);
}
function _M0FP416AlexenderSokolov12moonmetamath3src4core7jobject(fields) {
  const _p = _M0MPB3Map3MapGsRPC14json4JsonE(new _M0TPB9ArrayViewGUsRPC14json4JsonEE(fields.buf, 0, fields.len), undefined);
  return new _M0DTPC14json4Json6Object(_p);
}
function _M0FP416AlexenderSokolov12moonmetamath3src4core7jstring(value) {
  return new _M0DTPC14json4Json6String(value);
}
function _M0FP416AlexenderSokolov12moonmetamath3src4core5jbool(value) {
  return value ? _M0DTPC14json4Json4True__ : _M0DTPC14json4Json5False__;
}
function _M0FP416AlexenderSokolov12moonmetamath3src4core8jstrings(values) {
  const _p = _M0MPC15array5Array20unsafe__make__uninitGRP416AlexenderSokolov12moonmetamath3src4core11MMStepEventE(values.len);
  const _p$2 = values.len;
  const _p$3 = values.buf;
  let _tmp = 0;
  while (true) {
    const _p$4 = _tmp;
    if (_p$4 < _p$2) {
      const _p$5 = _p$3[_p$4];
      const _p$6 = _M0FP416AlexenderSokolov12moonmetamath3src4core7jstring(_p$5);
      _p.buf[_p$4] = _p$6;
      _tmp = _p$4 + 1 | 0;
      continue;
    } else {
      break;
    }
  }
  const _p$4 = _p;
  return new _M0DTPC14json4Json5Array(_p$4);
}
function _M0FP416AlexenderSokolov12moonmetamath3src4core14repair__tokens(values) {
  const tokens = new _M0TPB5ArrayGsE([], 0);
  let truncated = values.len > 64;
  const _p = values.len;
  const _bind = _p < 64 ? _p : 64;
  let _tmp = 0;
  while (true) {
    const i = _tmp;
    if (i < _bind) {
      if (i < 0 || i >= values.len) {
        $panic();
      }
      const token = values.buf[i];
      if (token.length > 256) {
        _M0MPC15array5Array4pushGRP416AlexenderSokolov12moonmetamath3src4core11MMStepEventE(tokens, _M0MPC16string10StringView9to__owned(_M0MPC16string6String21clamped__view_2einner(token, 0, _M0FP416AlexenderSokolov12moonmetamath3src4core14repair__tokensN6constrS4981)));
        truncated = true;
      } else {
        _M0MPC15array5Array4pushGRP416AlexenderSokolov12moonmetamath3src4core11MMStepEventE(tokens, token);
      }
      _tmp = i + 1 | 0;
      continue;
    } else {
      break;
    }
  }
  return _M0FP416AlexenderSokolov12moonmetamath3src4core7jobject(new _M0TPB5ArrayGUsRPC14json4JsonEE([{ _0: "tokens", _1: _M0FP416AlexenderSokolov12moonmetamath3src4core8jstrings(tokens) }, { _0: "token_count", _1: _M0FP416AlexenderSokolov12moonmetamath3src4core7jnumber(values.len) }, { _0: "truncated", _1: _M0FP416AlexenderSokolov12moonmetamath3src4core5jbool(truncated) }], 3));
}
function _M0FP416AlexenderSokolov12moonmetamath3src4core16repair__mismatch(hypothesis, stack_index, expected, actual) {
  const hypothesis_label = hypothesis.length > 256 ? _M0MPC16string10StringView9to__owned(_M0MPC16string6String21clamped__view_2einner(hypothesis, 0, _M0FP416AlexenderSokolov12moonmetamath3src4core16repair__mismatchN6constrS4989)) : hypothesis;
  return _M0FP416AlexenderSokolov12moonmetamath3src4core7jobject(new _M0TPB5ArrayGUsRPC14json4JsonEE([{ _0: "hypothesis", _1: _M0FP416AlexenderSokolov12moonmetamath3src4core7jstring(hypothesis_label) }, { _0: "hypothesis_truncated", _1: _M0FP416AlexenderSokolov12moonmetamath3src4core5jbool(hypothesis.length > 256) }, { _0: "stack_index", _1: _M0FP416AlexenderSokolov12moonmetamath3src4core7jnumber(stack_index) }, { _0: "expected", _1: _M0FP416AlexenderSokolov12moonmetamath3src4core14repair__tokens(expected) }, { _0: "actual", _1: _M0FP416AlexenderSokolov12moonmetamath3src4core14repair__tokens(actual) }], 5));
}
function _M0FP416AlexenderSokolov12moonmetamath3src4core11execute__op(session, op, witness) {
  const _bind = session.db.statements;
  const _bind$2 = session.target_index;
  if (_bind$2 < 0 || _bind$2 >= _bind.len) {
    $panic();
  }
  const target = _bind.buf[_bind$2];
  const _p = session.state;
  const _p$2 = "open";
  if (!(_p === _p$2)) {
    return new _M0DTPB6ResultGRP416AlexenderSokolov12moonmetamath3src4core11MMStepEventRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(_M0FP416AlexenderSokolov12moonmetamath3src4core12proof__error(target, "SessionClosed", "Rewind before editing a completed session"));
  }
  if (session.operations >= session.limits.max_operations) {
    return new _M0DTPB6ResultGRP416AlexenderSokolov12moonmetamath3src4core11MMStepEventRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(_M0FP416AlexenderSokolov12moonmetamath3src4core12proof__error(target, "ResourceLimit", "Proof operation limit exceeded"));
  }
  let retained_tokens = session.retained_tokens;
  let event;
  switch (op.$tag) {
    case 1: {
      const _p$3 = session.stack;
      if (_p$3.len === 0) {
        return new _M0DTPB6ResultGRP416AlexenderSokolov12moonmetamath3src4core11MMStepEventRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(_M0FP416AlexenderSokolov12moonmetamath3src4core12proof__error(target, "EmptySave", "Z requires a nonempty proof stack"));
      }
      if (session.saved.len >= session.limits.max_stack_items) {
        return new _M0DTPB6ResultGRP416AlexenderSokolov12moonmetamath3src4core11MMStepEventRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(_M0FP416AlexenderSokolov12moonmetamath3src4core12proof__error(target, "ResourceLimit", "Saved-expression limit exceeded"));
      }
      const _bind$3 = session.stack;
      const _bind$4 = session.stack.len - 1 | 0;
      if (_bind$4 < 0 || _bind$4 >= _bind$3.len) {
        $panic();
      }
      const expr = _M0MPC15array5Array4copyGRP416AlexenderSokolov12moonmetamath3src4core11MMStepEventE(_bind$3.buf[_bind$4]);
      const _bind$5 = _M0FP416AlexenderSokolov12moonmetamath3src4core24event__retention__budget(session, expr, new _M0TPB5ArrayGUsRPB5ArrayGsEEE([], 0), 0);
      let _tmp;
      if (_bind$5.$tag === 1) {
        const _Ok = _bind$5;
        _tmp = _Ok._0;
      } else {
        const _Err = _bind$5;
        const _err = _Err._0;
        return new _M0DTPB6ResultGRP416AlexenderSokolov12moonmetamath3src4core11MMStepEventRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(_err);
      }
      retained_tokens = _tmp;
      _M0MPC15array5Array4pushGRP416AlexenderSokolov12moonmetamath3src4core11MMStepEventE(session.saved, expr);
      event = new _M0TP416AlexenderSokolov12moonmetamath3src4core11MMStepEvent("save_top", new _M0TPB5ArrayGsE([], 0), new _M0TPB5ArrayGUsRPB5ArrayGsEEE([], 0), 0, 0, _M0MPC15array5Array4copyGRP416AlexenderSokolov12moonmetamath3src4core11MMStepEventE(expr));
      break;
    }
    case 2: {
      const _ReuseSaved = op;
      const _index = _ReuseSaved._0;
      if (_index < 0 || _index >= session.saved.len) {
        return new _M0DTPB6ResultGRP416AlexenderSokolov12moonmetamath3src4core11MMStepEventRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(_M0FP416AlexenderSokolov12moonmetamath3src4core12proof__error(target, "InvalidSavedReference", "Compressed proof references an unavailable saved expression"));
      }
      if (session.stack.len >= session.limits.max_stack_items) {
        return new _M0DTPB6ResultGRP416AlexenderSokolov12moonmetamath3src4core11MMStepEventRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(_M0FP416AlexenderSokolov12moonmetamath3src4core12proof__error(target, "ResourceLimit", "Proof stack limit exceeded"));
      }
      const _bind$6 = session.saved;
      if (_index < 0 || _index >= _bind$6.len) {
        $panic();
      }
      const expr$2 = _M0MPC15array5Array4copyGRP416AlexenderSokolov12moonmetamath3src4core11MMStepEventE(_bind$6.buf[_index]);
      const _bind$7 = _M0FP416AlexenderSokolov12moonmetamath3src4core24event__retention__budget(session, expr$2, new _M0TPB5ArrayGUsRPB5ArrayGsEEE([], 0), 0);
      let _tmp$2;
      if (_bind$7.$tag === 1) {
        const _Ok = _bind$7;
        _tmp$2 = _Ok._0;
      } else {
        const _Err = _bind$7;
        const _err = _Err._0;
        return new _M0DTPB6ResultGRP416AlexenderSokolov12moonmetamath3src4core11MMStepEventRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(_err);
      }
      retained_tokens = _tmp$2;
      _M0MPC15array5Array4pushGRP416AlexenderSokolov12moonmetamath3src4core11MMStepEventE(session.stack, expr$2);
      event = new _M0TP416AlexenderSokolov12moonmetamath3src4core11MMStepEvent("reuse_saved", new _M0TPB5ArrayGsE([], 0), new _M0TPB5ArrayGUsRPB5ArrayGsEEE([], 0), 0, 1, _M0MPC15array5Array4copyGRP416AlexenderSokolov12moonmetamath3src4core11MMStepEventE(expr$2));
      break;
    }
    default: {
      const _ApplyLabel = op;
      const _label = _ApplyLabel._0;
      const _bind$8 = _M0FP416AlexenderSokolov12moonmetamath3src4core14checked__label(session, _label);
      let decl;
      if (_bind$8.$tag === 1) {
        const _Ok = _bind$8;
        decl = _Ok._0;
      } else {
        const _Err = _bind$8;
        const _err = _Err._0;
        return new _M0DTPB6ResultGRP416AlexenderSokolov12moonmetamath3src4core11MMStepEventRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(_err);
      }
      if (decl.kind === "$f" || decl.kind === "$e") {
        if (session.stack.len >= session.limits.max_stack_items || decl.expression.len > session.limits.max_expression_tokens) {
          return new _M0DTPB6ResultGRP416AlexenderSokolov12moonmetamath3src4core11MMStepEventRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(_M0FP416AlexenderSokolov12moonmetamath3src4core12proof__error(target, "ResourceLimit", "Proof stack or expression limit exceeded"));
        }
        const _bind$9 = _M0FP416AlexenderSokolov12moonmetamath3src4core24event__retention__budget(session, decl.expression, new _M0TPB5ArrayGUsRPB5ArrayGsEEE([], 0), 0);
        let _tmp$3;
        if (_bind$9.$tag === 1) {
          const _Ok = _bind$9;
          _tmp$3 = _Ok._0;
        } else {
          const _Err = _bind$9;
          const _err = _Err._0;
          return new _M0DTPB6ResultGRP416AlexenderSokolov12moonmetamath3src4core11MMStepEventRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(_err);
        }
        retained_tokens = _tmp$3;
        _M0MPC15array5Array4pushGRP416AlexenderSokolov12moonmetamath3src4core11MMStepEventE(session.stack, _M0MPC15array5Array4copyGRP416AlexenderSokolov12moonmetamath3src4core11MMStepEventE(decl.expression));
        event = new _M0TP416AlexenderSokolov12moonmetamath3src4core11MMStepEvent(_label, new _M0TPB5ArrayGsE([], 0), new _M0TPB5ArrayGUsRPB5ArrayGsEEE([], 0), 0, 1, _M0MPC15array5Array4copyGRP416AlexenderSokolov12moonmetamath3src4core11MMStepEventE(decl.expression));
      } else {
        const count = decl.hypotheses.len;
        const base = session.stack.len - count | 0;
        if (base < 0) {
          if (witness === undefined) {
          } else {
            const _Some = witness;
            const _record = _Some;
            _record(_M0FP416AlexenderSokolov12moonmetamath3src4core7jobject(new _M0TPB5ArrayGUsRPC14json4JsonEE([{ _0: "required_stack_depth", _1: _M0FP416AlexenderSokolov12moonmetamath3src4core7jnumber(count) }, { _0: "actual_stack_depth", _1: _M0FP416AlexenderSokolov12moonmetamath3src4core7jnumber(session.stack.len) }], 2)));
          }
          return new _M0DTPB6ResultGRP416AlexenderSokolov12moonmetamath3src4core11MMStepEventRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(_M0FP416AlexenderSokolov12moonmetamath3src4core12proof__error(target, "StackUnderflow", `Not enough mandatory hypotheses for ${_label}`));
        }
        const _bind$9 = [];
        const subst = _M0MPB3Map3MapGsRPB5ArrayGsEE(new _M0TPB9ArrayViewGUsRPB5ArrayGsEEE(_bind$9, 0, 0), undefined);
        const substitutions = new _M0TPB5ArrayGUsRPB5ArrayGsEEE([], 0);
        let _tmp$3 = 0;
        while (true) {
          const i = _tmp$3;
          if (i < count) {
            const _bind$10 = session.db.statements;
            const _tmp$4 = session.db.labels;
            const _bind$11 = decl.hypotheses;
            if (i < 0 || i >= _bind$11.len) {
              $panic();
            }
            const _bind$12 = _M0MPB3Map2atGsiE(_tmp$4, _bind$11.buf[i]);
            if (_bind$12 < 0 || _bind$12 >= _bind$10.len) {
              $panic();
            }
            const hyp = _bind$10.buf[_bind$12];
            if (hyp.kind === "$f") {
              const _bind$13 = session.stack;
              const _bind$14 = base + i | 0;
              if (_bind$14 < 0 || _bind$14 >= _bind$13.len) {
                $panic();
              }
              const entry = _bind$13.buf[_bind$14];
              let _tmp$5;
              if (entry.len === 0) {
                _tmp$5 = true;
              } else {
                if (0 >= entry.len) {
                  $panic();
                }
                const _p$4 = entry.buf[0];
                const _bind$15 = hyp.expression;
                if (0 >= _bind$15.len) {
                  $panic();
                }
                const _p$5 = _bind$15.buf[0];
                _tmp$5 = !(_p$4 === _p$5);
              }
              if (_tmp$5) {
                if (witness === undefined) {
                } else {
                  const _Some = witness;
                  const _record = _Some;
                  const _tmp$6 = hyp.label;
                  const _tmp$7 = base + i | 0;
                  const _bind$15 = hyp.expression;
                  if (0 >= _bind$15.len) {
                    $panic();
                  }
                  const _tmp$8 = new _M0TPB5ArrayGsE([_bind$15.buf[0]], 1);
                  let _tmp$9;
                  if (entry.len === 0) {
                    _tmp$9 = new _M0TPB5ArrayGsE([], 0);
                  } else {
                    if (0 >= entry.len) {
                      $panic();
                    }
                    _tmp$9 = new _M0TPB5ArrayGsE([entry.buf[0]], 1);
                  }
                  _record(_M0FP416AlexenderSokolov12moonmetamath3src4core16repair__mismatch(_tmp$6, _tmp$7, _tmp$8, _tmp$9));
                }
                return new _M0DTPB6ResultGRP416AlexenderSokolov12moonmetamath3src4core11MMStepEventRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(_M0FP416AlexenderSokolov12moonmetamath3src4core12proof__error(target, "TypecodeMismatch", `Floating hypothesis typecode mismatch for ${hyp.label}`));
              }
              const _p$4 = entry.len - 1 | 0;
              let replacement;
              if (_p$4 <= 0) {
                replacement = new _M0TPB5ArrayGsE([], 0);
              } else {
                const _p$5 = _M0MPC15array5Array20unsafe__make__uninitGRP416AlexenderSokolov12moonmetamath3src4core11MMStepEventE(_p$4);
                let _tmp$6 = 0;
                while (true) {
                  const _p$6 = _tmp$6;
                  if (_p$6 < _p$4) {
                    const _p$7 = _p$6 + 1 | 0;
                    if (_p$7 < 0 || _p$7 >= entry.len) {
                      $panic();
                    }
                    const _p$8 = entry.buf[_p$7];
                    _p$5.buf[_p$6] = _p$8;
                    _tmp$6 = _p$6 + 1 | 0;
                    continue;
                  } else {
                    break;
                  }
                }
                replacement = _p$5;
              }
              const _bind$15 = hyp.expression;
              if (1 >= _bind$15.len) {
                $panic();
              }
              _M0MPB3Map3setGsRPB5ArrayGsEE(subst, _bind$15.buf[1], replacement);
              const _bind$16 = hyp.expression;
              if (1 >= _bind$16.len) {
                $panic();
              }
              _M0MPC15array5Array4pushGRP416AlexenderSokolov12moonmetamath3src4core11MMStepEventE(substitutions, { _0: _bind$16.buf[1], _1: _M0MPC15array5Array4copyGRP416AlexenderSokolov12moonmetamath3src4core11MMStepEventE(replacement) });
            }
            _tmp$3 = i + 1 | 0;
            continue;
          } else {
            break;
          }
        }
        let _tmp$4 = 0;
        while (true) {
          const i = _tmp$4;
          if (i < count) {
            const _bind$10 = session.db.statements;
            const _tmp$5 = session.db.labels;
            const _bind$11 = decl.hypotheses;
            if (i < 0 || i >= _bind$11.len) {
              $panic();
            }
            const _bind$12 = _M0MPB3Map2atGsiE(_tmp$5, _bind$11.buf[i]);
            if (_bind$12 < 0 || _bind$12 >= _bind$10.len) {
              $panic();
            }
            const hyp = _bind$10.buf[_bind$12];
            if (hyp.kind === "$e") {
              const _bind$13 = _M0FP416AlexenderSokolov12moonmetamath3src4core19bounded__substitute(hyp.expression, subst, session.limits.max_expression_tokens, target);
              let expected;
              if (_bind$13.$tag === 1) {
                const _Ok = _bind$13;
                expected = _Ok._0;
              } else {
                const _Err = _bind$13;
                const _err = _Err._0;
                return new _M0DTPB6ResultGRP416AlexenderSokolov12moonmetamath3src4core11MMStepEventRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(_err);
              }
              const _bind$14 = session.stack;
              const _bind$15 = base + i | 0;
              if (_bind$15 < 0 || _bind$15 >= _bind$14.len) {
                $panic();
              }
              if (_M0IP016_24default__implPB2Eq10not__equalGRPB5ArrayGsEE(_bind$14.buf[_bind$15], expected)) {
                if (witness === undefined) {
                } else {
                  const _Some = witness;
                  const _record = _Some;
                  const _tmp$6 = hyp.label;
                  const _tmp$7 = base + i | 0;
                  const _bind$16 = session.stack;
                  const _bind$17 = base + i | 0;
                  if (_bind$17 < 0 || _bind$17 >= _bind$16.len) {
                    $panic();
                  }
                  _record(_M0FP416AlexenderSokolov12moonmetamath3src4core16repair__mismatch(_tmp$6, _tmp$7, expected, _bind$16.buf[_bind$17]));
                }
                return new _M0DTPB6ResultGRP416AlexenderSokolov12moonmetamath3src4core11MMStepEventRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(_M0FP416AlexenderSokolov12moonmetamath3src4core12proof__error(target, "EssentialMismatch", `Essential hypothesis mismatch for ${hyp.label}`));
              }
            }
            _tmp$4 = i + 1 | 0;
            continue;
          } else {
            break;
          }
        }
        const _bind$10 = decl.disjoint;
        const _bind$11 = _bind$10.len;
        const _bind$12 = _bind$10.buf;
        let _tmp$5 = 0;
        while (true) {
          const _ = _tmp$5;
          if (_ < _bind$11) {
            const pair = _bind$12[_];
            const _bind$13 = _M0MPB3Map3getGsRPB5ArrayGsEE(subst, pair._0);
            let left;
            if (_bind$13 === undefined) {
              return new _M0DTPB6ResultGRP416AlexenderSokolov12moonmetamath3src4core11MMStepEventRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(_M0FP416AlexenderSokolov12moonmetamath3src4core12proof__error(target, "MissingSubstitution", "Missing mandatory variable substitution"));
            } else {
              const _Some = _bind$13;
              left = _Some;
            }
            const _bind$14 = _M0MPB3Map3getGsRPB5ArrayGsEE(subst, pair._1);
            let right;
            if (_bind$14 === undefined) {
              return new _M0DTPB6ResultGRP416AlexenderSokolov12moonmetamath3src4core11MMStepEventRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(_M0FP416AlexenderSokolov12moonmetamath3src4core12proof__error(target, "MissingSubstitution", "Missing mandatory variable substitution"));
            } else {
              const _Some = _bind$14;
              right = _Some;
            }
            const left_vars = _M0FP416AlexenderSokolov12moonmetamath3src4core15expr__variables(left, target.active_variables);
            const right_vars = _M0FP416AlexenderSokolov12moonmetamath3src4core15expr__variables(right, target.active_variables);
            const _bind$15 = left_vars.len;
            const _bind$16 = left_vars.buf;
            let _tmp$6 = 0;
            while (true) {
              const _$2 = _tmp$6;
              if (_$2 < _bind$15) {
                const x = _bind$16[_$2];
                const _bind$17 = right_vars.len;
                const _bind$18 = right_vars.buf;
                let _tmp$7 = 0;
                while (true) {
                  const _$3 = _tmp$7;
                  if (_$3 < _bind$17) {
                    const y = _bind$18[_$3];
                    if (x === y || !_M0FP416AlexenderSokolov12moonmetamath3src4core13has__disjoint(target.active_disjoint, x, y)) {
                      if (witness === undefined) {
                      } else {
                        const _Some = witness;
                        const _record = _Some;
                        _record(_M0FP416AlexenderSokolov12moonmetamath3src4core7jobject(new _M0TPB5ArrayGUsRPC14json4JsonEE([{ _0: "expected", _1: _M0FP416AlexenderSokolov12moonmetamath3src4core14repair__tokens(new _M0TPB5ArrayGsE([pair._0, pair._1], 2)) }, { _0: "actual", _1: _M0FP416AlexenderSokolov12moonmetamath3src4core14repair__tokens(new _M0TPB5ArrayGsE([x, y], 2)) }, { _0: "reason", _1: _M0FP416AlexenderSokolov12moonmetamath3src4core7jstring(x === y ? "same_variable" : "missing_active_disjoint_pair") }], 3)));
                      }
                      return new _M0DTPB6ResultGRP416AlexenderSokolov12moonmetamath3src4core11MMStepEventRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(_M0FP416AlexenderSokolov12moonmetamath3src4core12proof__error(target, "DisjointViolation", `Disjoint variable condition violated for ${x}, ${y}`));
                    }
                    _tmp$7 = _$3 + 1 | 0;
                    continue;
                  } else {
                    break;
                  }
                }
                _tmp$6 = _$2 + 1 | 0;
                continue;
              } else {
                break;
              }
            }
            _tmp$5 = _ + 1 | 0;
            continue;
          } else {
            break;
          }
        }
        const _bind$13 = _M0FP416AlexenderSokolov12moonmetamath3src4core19bounded__substitute(decl.expression, subst, session.limits.max_expression_tokens, target);
        let result;
        if (_bind$13.$tag === 1) {
          const _Ok = _bind$13;
          result = _Ok._0;
        } else {
          const _Err = _bind$13;
          const _err = _Err._0;
          return new _M0DTPB6ResultGRP416AlexenderSokolov12moonmetamath3src4core11MMStepEventRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(_err);
        }
        if (base >= session.limits.max_stack_items) {
          return new _M0DTPB6ResultGRP416AlexenderSokolov12moonmetamath3src4core11MMStepEventRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(_M0FP416AlexenderSokolov12moonmetamath3src4core12proof__error(target, "ResourceLimit", "Proof stack limit exceeded"));
        }
        const _bind$14 = _M0FP416AlexenderSokolov12moonmetamath3src4core24event__retention__budget(session, result, substitutions, count);
        let _tmp$6;
        if (_bind$14.$tag === 1) {
          const _Ok = _bind$14;
          _tmp$6 = _Ok._0;
        } else {
          const _Err = _bind$14;
          const _err = _Err._0;
          return new _M0DTPB6ResultGRP416AlexenderSokolov12moonmetamath3src4core11MMStepEventRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(_err);
        }
        retained_tokens = _tmp$6;
        while (true) {
          if (session.stack.len > base) {
            _M0MPC15array5Array3popGUsRPB5ArrayGsEEE(session.stack);
            continue;
          } else {
            break;
          }
        }
        _M0MPC15array5Array4pushGRP416AlexenderSokolov12moonmetamath3src4core11MMStepEventE(session.stack, result);
        event = new _M0TP416AlexenderSokolov12moonmetamath3src4core11MMStepEvent(_label, _M0MPC15array5Array4copyGRP416AlexenderSokolov12moonmetamath3src4core11MMStepEventE(decl.hypotheses), substitutions, count, 1, _M0MPC15array5Array4copyGRP416AlexenderSokolov12moonmetamath3src4core11MMStepEventE(result));
      }
    }
  }
  session.operations = session.operations + 1 | 0;
  const _p$4 = session.mode;
  const _p$5 = "verify";
  if (!(_p$4 === _p$5)) {
    session.retained_tokens = retained_tokens;
    const _tmp$3 = session.events;
    const _tmp$4 = event.label;
    const _tmp$5 = _M0MPC15array5Array4copyGRP416AlexenderSokolov12moonmetamath3src4core11MMStepEventE(event.hypotheses);
    const _p$6 = event.substitutions;
    const _p$7 = _M0MPC15array5Array20unsafe__make__uninitGRP416AlexenderSokolov12moonmetamath3src4core11MMStepEventE(_p$6.len);
    const _p$8 = _p$6.len;
    const _p$9 = _p$6.buf;
    let _tmp$6 = 0;
    while (true) {
      const _p$10 = _tmp$6;
      if (_p$10 < _p$8) {
        const _p$11 = _p$9[_p$10];
        const _p$12 = { _0: _p$11._0, _1: _M0MPC15array5Array4copyGRP416AlexenderSokolov12moonmetamath3src4core11MMStepEventE(_p$11._1) };
        _p$7.buf[_p$10] = _p$12;
        _tmp$6 = _p$10 + 1 | 0;
        continue;
      } else {
        break;
      }
    }
    _M0MPC15array5Array4pushGRP416AlexenderSokolov12moonmetamath3src4core11MMStepEventE(_tmp$3, new _M0TP416AlexenderSokolov12moonmetamath3src4core11MMStepEvent(_tmp$4, _tmp$5, _p$7, event.popped, event.pushed, _M0MPC15array5Array4copyGRP416AlexenderSokolov12moonmetamath3src4core11MMStepEventE(event.result)));
  }
  return new _M0DTPB6ResultGRP416AlexenderSokolov12moonmetamath3src4core11MMStepEventRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE2Ok(event);
}
function _M0FP416AlexenderSokolov12moonmetamath3src4core25declaration__source__text(db, source) {
  const _bind = db.sources;
  const _bind$2 = _bind.len;
  const _bind$3 = _bind.buf;
  let _tmp = 0;
  while (true) {
    const _ = _tmp;
    if (_ < _bind$2) {
      const pair = _bind$3[_];
      if (pair._0 === source) {
        return pair._1;
      }
      _tmp = _ + 1 | 0;
      continue;
    } else {
      break;
    }
  }
  return undefined;
}
function _M0FP416AlexenderSokolov12moonmetamath3src4core13is__mm__space(c) {
  return c === 32 || (c === 9 || (c === 13 || (c === 10 || c === 12)));
}
function _M0FP416AlexenderSokolov12moonmetamath3src4core12token__error(token, code, message) {
  return new _M0TP416AlexenderSokolov12moonmetamath3src4core7MMError(code, message, token.source, token.start, token.end, token.line, token.column);
}
function _M0FP416AlexenderSokolov12moonmetamath3src4core10scan__next(scanner) {
  const source = scanner.source;
  const text = scanner.text;
  let i = scanner.offset;
  let line = scanner.line;
  let column = scanner.column;
  let previous_cr = scanner.previous_cr;
  while (true) {
    if (i < scanner.end_offset) {
      const _tmp = i;
      const _p = _tmp >>> 0 < text.length ? text.charCodeAt(_tmp) : $oob();
      const c = _p;
      if (_M0FP416AlexenderSokolov12moonmetamath3src4core13is__mm__space(c)) {
        if (c === 13) {
          line = line + 1 | 0;
          column = 1;
        } else {
          if (c === 10) {
            if (!previous_cr) {
              line = line + 1 | 0;
            }
            column = 1;
          } else {
            column = column + 1 | 0;
          }
        }
        previous_cr = c === 13;
        i = i + 1 | 0;
        continue;
      }
      const start = i;
      const start_column = column;
      while (true) {
        let _tmp$2;
        if (i < scanner.end_offset) {
          const _tmp$3 = i;
          const _p$2 = _tmp$3 >>> 0 < text.length ? text.charCodeAt(_tmp$3) : $oob();
          _tmp$2 = !_M0FP416AlexenderSokolov12moonmetamath3src4core13is__mm__space(_p$2);
        } else {
          _tmp$2 = false;
        }
        if (_tmp$2) {
          i = i + 1 | 0;
          column = column + 1 | 0;
          continue;
        } else {
          break;
        }
      }
      previous_cr = false;
      const word = _M0MPC16string10StringView9to__owned(_M0MPC16string6String21clamped__view_2einner(text, start, i));
      const token = new _M0TP416AlexenderSokolov12moonmetamath3src4core7MMToken(word, source, start, i, line, start_column);
      if (word === "$(") {
        const _bind = scanner.comment;
        if (_bind === undefined) {
        } else {
          return new _M0DTPB6ResultGORP416AlexenderSokolov12moonmetamath3src4core7MMTokenRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(_M0FP416AlexenderSokolov12moonmetamath3src4core12token__error(token, "nested_comment", "Comments cannot nest"));
        }
        scanner.comment = token;
        continue;
      }
      if (word === "$)") {
        const _bind = scanner.comment;
        if (_bind === undefined) {
          return new _M0DTPB6ResultGORP416AlexenderSokolov12moonmetamath3src4core7MMTokenRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(_M0FP416AlexenderSokolov12moonmetamath3src4core12token__error(token, "unexpected_comment_end", "No comment is open"));
        }
        scanner.comment = undefined;
        continue;
      }
      const _bind = scanner.comment;
      if (_bind === undefined) {
      } else {
        if (_M0MPC16string6String8contains(word, _M0FP416AlexenderSokolov12moonmetamath3src4core10scan__nextN6recordS5120)) {
          return new _M0DTPB6ResultGORP416AlexenderSokolov12moonmetamath3src4core7MMTokenRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(_M0FP416AlexenderSokolov12moonmetamath3src4core12token__error(token, "nested_comment", "Comment contents cannot contain $("));
        }
        if (_M0MPC16string6String8contains(word, _M0FP416AlexenderSokolov12moonmetamath3src4core10scan__nextN6recordS5121)) {
          return new _M0DTPB6ResultGORP416AlexenderSokolov12moonmetamath3src4core7MMTokenRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(_M0FP416AlexenderSokolov12moonmetamath3src4core12token__error(token, "invalid_comment", "Comment contents cannot contain embedded $)"));
        }
        continue;
      }
      if (_M0MPC16string6String8contains(word, _M0FP416AlexenderSokolov12moonmetamath3src4core10scan__nextN6recordS5122)) {
        switch (word) {
          case "$c": {
            break;
          }
          case "$v": {
            break;
          }
          case "$f": {
            break;
          }
          case "$e": {
            break;
          }
          case "$d": {
            break;
          }
          case "$a": {
            break;
          }
          case "$p": {
            break;
          }
          case "$.": {
            break;
          }
          case "$=": {
            break;
          }
          case "${": {
            break;
          }
          case "$}": {
            break;
          }
          case "$[": {
            break;
          }
          case "$]": {
            break;
          }
          default: {
            return new _M0DTPB6ResultGORP416AlexenderSokolov12moonmetamath3src4core7MMTokenRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(_M0FP416AlexenderSokolov12moonmetamath3src4core12token__error(token, "invalid_keyword", "Unknown or unseparated dollar keyword"));
          }
        }
      }
      if (scanner.token_count >= scanner.limits.max_tokens) {
        return new _M0DTPB6ResultGORP416AlexenderSokolov12moonmetamath3src4core7MMTokenRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(_M0FP416AlexenderSokolov12moonmetamath3src4core12token__error(token, "resource_limit", "Source exceeds max_tokens"));
      }
      scanner.offset = i;
      scanner.line = line;
      scanner.column = column;
      scanner.previous_cr = previous_cr;
      scanner.token_count = scanner.token_count + 1 | 0;
      return new _M0DTPB6ResultGORP416AlexenderSokolov12moonmetamath3src4core7MMTokenRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE2Ok(token);
    } else {
      break;
    }
  }
  scanner.offset = i;
  const _bind = scanner.comment;
  if (_bind === undefined) {
    return new _M0DTPB6ResultGORP416AlexenderSokolov12moonmetamath3src4core7MMTokenRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE2Ok(undefined);
  } else {
    const _Some = _bind;
    const _opening = _Some;
    return new _M0DTPB6ResultGORP416AlexenderSokolov12moonmetamath3src4core7MMTokenRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(_M0FP416AlexenderSokolov12moonmetamath3src4core12token__error(_opening, "unclosed_comment", "Comment is not terminated in this source"));
  }
}
function _M0FP416AlexenderSokolov12moonmetamath3src4core24scanner__for__diagnostic(source, text, start, end, line, column) {
  if (start < 0 || (start >= end || (end > text.length || (line < 1 || column < 1)))) {
    return undefined;
  }
  return new _M0TP416AlexenderSokolov12moonmetamath3src4core9MMScanner(source, text, new _M0TP416AlexenderSokolov12moonmetamath3src4core6Limits(_M0FP416AlexenderSokolov12moonmetamath3src4core15default__limitsN6recordS5143.max_file_bytes, _M0FP416AlexenderSokolov12moonmetamath3src4core15default__limitsN6recordS5143.max_total_bytes, _M0FP416AlexenderSokolov12moonmetamath3src4core15default__limitsN6recordS5143.max_include_depth, end - start | 0, _M0FP416AlexenderSokolov12moonmetamath3src4core15default__limitsN6recordS5143.max_operations, _M0FP416AlexenderSokolov12moonmetamath3src4core15default__limitsN6recordS5143.max_stack_items, _M0FP416AlexenderSokolov12moonmetamath3src4core15default__limitsN6recordS5143.max_expression_tokens), end, start, line, column, false, undefined, 0);
}
function _M0FP416AlexenderSokolov12moonmetamath3src4core18find__proof__token(session, proof_index) {
  const _bind = session.db.statements;
  const _bind$2 = session.target_index;
  if (_bind$2 < 0 || _bind$2 >= _bind.len) {
    $panic();
  }
  const target = _bind.buf[_bind$2];
  if (proof_index < 0 || proof_index >= target.proof.len) {
    return undefined;
  }
  const _bind$3 = _M0FP416AlexenderSokolov12moonmetamath3src4core25declaration__source__text(session.db, target.source);
  let text;
  if (_bind$3 === undefined) {
    return undefined;
  } else {
    const _Some = _bind$3;
    text = _Some;
  }
  const _bind$4 = _M0FP416AlexenderSokolov12moonmetamath3src4core24scanner__for__diagnostic(target.source, text, target.start, target.end, target.line, target.column);
  let scanner;
  if (_bind$4 === undefined) {
    return undefined;
  } else {
    const _Some = _bind$4;
    scanner = _Some;
  }
  let in_proof = false;
  let seen = 0;
  let found = undefined;
  let scanning = true;
  while (true) {
    if (scanning) {
      _L: {
        _L$2: {
          const _bind$5 = _M0FP416AlexenderSokolov12moonmetamath3src4core10scan__next(scanner);
          if (_bind$5.$tag === 1) {
            const _Ok = _bind$5;
            const _x = _Ok._0;
            if (_x === undefined) {
              break _L$2;
            } else {
              const _Some = _x;
              const _token = _Some;
              if (!in_proof) {
                if (_token.text === "$=") {
                  in_proof = true;
                }
              } else {
                if (_token.text === "$.") {
                  scanning = false;
                } else {
                  if (seen === proof_index) {
                    scanning = false;
                    const _bind$6 = target.proof;
                    if (proof_index < 0 || proof_index >= _bind$6.len) {
                      $panic();
                    }
                    const expected = _bind$6.buf[proof_index];
                    if (_token.start >= target.start && (_token.start < _token.end && (_token.end <= target.end && _M0IPC16string10StringViewPB2Eq5equal(_M0MPC16string6String21clamped__view_2einner(text, _token.start, _token.end), new _M0TPC16string10StringView(expected, 0, expected.length))))) {
                      found = _token;
                    }
                  } else {
                    seen = seen + 1 | 0;
                  }
                }
              }
            }
          } else {
            break _L$2;
          }
          break _L;
        }
        scanning = false;
      }
      continue;
    } else {
      break;
    }
  }
  return found;
}
function _M0FP416AlexenderSokolov12moonmetamath3src4core23proof__character__error(session, error, proof_index, character_index) {
  const _bind = _M0FP416AlexenderSokolov12moonmetamath3src4core18find__proof__token(session, proof_index);
  let token;
  if (_bind === undefined) {
    return error;
  } else {
    const _Some = _bind;
    token = _Some;
  }
  if (character_index < 0 || character_index >= token.text.length) {
    return error;
  }
  const _bind$2 = session.db.statements;
  const _bind$3 = session.target_index;
  if (_bind$3 < 0 || _bind$3 >= _bind$2.len) {
    $panic();
  }
  const target = _bind$2.buf[_bind$3];
  return new _M0TP416AlexenderSokolov12moonmetamath3src4core7MMError(error.code, error.message, target.source, token.start + character_index | 0, (token.start + character_index | 0) + 1 | 0, token.line, token.column + character_index | 0);
}
function _M0FP416AlexenderSokolov12moonmetamath3src4core19proof__token__error(session, error, proof_index) {
  const _bind = _M0FP416AlexenderSokolov12moonmetamath3src4core18find__proof__token(session, proof_index);
  let token;
  if (_bind === undefined) {
    return error;
  } else {
    const _Some = _bind;
    token = _Some;
  }
  const _bind$2 = session.db.statements;
  const _bind$3 = session.target_index;
  if (_bind$3 < 0 || _bind$3 >= _bind$2.len) {
    $panic();
  }
  const target = _bind$2.buf[_bind$3];
  return new _M0TP416AlexenderSokolov12moonmetamath3src4core7MMError(error.code, error.message, target.source, token.start, token.end, token.line, token.column);
}
function _M0FP416AlexenderSokolov12moonmetamath3src4core19execute__compressed(session, proof) {
  const _bind = session.db.statements;
  const _bind$2 = session.target_index;
  if (_bind$2 < 0 || _bind$2 >= _bind.len) {
    $panic();
  }
  const target = _bind.buf[_bind$2];
  const labels = _M0MPC15array5Array4copyGRP416AlexenderSokolov12moonmetamath3src4core11MMStepEventE(target.hypotheses);
  let at = 1;
  while (true) {
    let _tmp;
    if (at < proof.len) {
      const _bind$3 = at;
      if (_bind$3 < 0 || _bind$3 >= proof.len) {
        $panic();
      }
      const _p = proof.buf[_bind$3];
      const _p$2 = ")";
      _tmp = !(_p === _p$2);
    } else {
      _tmp = false;
    }
    if (_tmp) {
      const _tmp$2 = target.hypotheses;
      const _bind$3 = at;
      if (_bind$3 < 0 || _bind$3 >= proof.len) {
        $panic();
      }
      if (_M0MPC15array5Array8containsGsE(_tmp$2, proof.buf[_bind$3])) {
        return new _M0DTPB6ResultGuRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(_M0FP416AlexenderSokolov12moonmetamath3src4core19proof__token__error(session, _M0FP416AlexenderSokolov12moonmetamath3src4core12proof__error(target, "MandatoryLabelInCompressedTable", "Mandatory hypotheses must use their implicit compressed proof indices"), at));
      }
      const _bind$4 = at;
      if (_bind$4 < 0 || _bind$4 >= proof.len) {
        $panic();
      }
      const _bind$5 = _M0FP416AlexenderSokolov12moonmetamath3src4core14checked__label(session, proof.buf[_bind$4]);
      if (_bind$5.$tag === 1) {
      } else {
        const _Err = _bind$5;
        const _err = _Err._0;
        return new _M0DTPB6ResultGuRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(_M0FP416AlexenderSokolov12moonmetamath3src4core19proof__token__error(session, _err, at));
      }
      const _bind$6 = at;
      if (_bind$6 < 0 || _bind$6 >= proof.len) {
        $panic();
      }
      _M0MPC15array5Array4pushGRP416AlexenderSokolov12moonmetamath3src4core11MMStepEventE(labels, proof.buf[_bind$6]);
      at = at + 1 | 0;
      continue;
    } else {
      break;
    }
  }
  if (at >= proof.len) {
    return new _M0DTPB6ResultGuRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(_M0FP416AlexenderSokolov12moonmetamath3src4core19proof__token__error(session, _M0FP416AlexenderSokolov12moonmetamath3src4core12proof__error(target, "UnclosedCompressedLabels", "Missing ) in compressed label block"), 0));
  }
  at = at + 1 | 0;
  let syntax_prefix = 0;
  let syntax_characters = 0;
  let prefix_chunk = -1;
  let prefix_character = -1;
  let _tmp = at;
  while (true) {
    const chunk_index = _tmp;
    if (chunk_index < proof.len) {
      if (chunk_index < 0 || chunk_index >= proof.len) {
        $panic();
      }
      const chunk = proof.buf[chunk_index];
      let _tmp$2 = 0;
      while (true) {
        const i = _tmp$2;
        if (i < chunk.length) {
          if (syntax_characters >= session.limits.max_operations) {
            return new _M0DTPB6ResultGuRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(_M0FP416AlexenderSokolov12moonmetamath3src4core23proof__character__error(session, _M0FP416AlexenderSokolov12moonmetamath3src4core12proof__error(target, "ResourceLimit", "Compressed character limit exceeded"), chunk_index, i));
          }
          syntax_characters = syntax_characters + 1 | 0;
          const ch = i >>> 0 < chunk.length ? chunk.charCodeAt(i) : $oob();
          if (ch >= 65 && ch <= 84) {
            const digit = ch - 64 | 0;
            if (syntax_prefix > ((2147483647 - digit | 0) / 20 | 0)) {
              return new _M0DTPB6ResultGuRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(_M0FP416AlexenderSokolov12moonmetamath3src4core23proof__character__error(session, _M0FP416AlexenderSokolov12moonmetamath3src4core12proof__error(target, "CompressedIntegerOverflow", "Compressed proof integer overflow"), chunk_index, i));
            }
            syntax_prefix = 0;
            prefix_chunk = -1;
          } else {
            if (ch >= 85 && ch <= 89) {
              const digit = ch - 84 | 0;
              if (syntax_prefix > ((2147483647 - digit | 0) / 5 | 0)) {
                return new _M0DTPB6ResultGuRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(_M0FP416AlexenderSokolov12moonmetamath3src4core23proof__character__error(session, _M0FP416AlexenderSokolov12moonmetamath3src4core12proof__error(target, "CompressedIntegerOverflow", "Compressed proof integer overflow"), chunk_index, i));
              }
              if (syntax_prefix === 0) {
                prefix_chunk = chunk_index;
                prefix_character = i;
              }
              syntax_prefix = (Math.imul(5, syntax_prefix) | 0) + digit | 0;
            } else {
              if (ch === 90 || ch === 63) {
                if (syntax_prefix !== 0) {
                  return new _M0DTPB6ResultGuRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(_M0FP416AlexenderSokolov12moonmetamath3src4core23proof__character__error(session, _M0FP416AlexenderSokolov12moonmetamath3src4core12proof__error(target, "DanglingCompressedPrefix", "Z or ? cannot interrupt an integer prefix"), chunk_index, i));
                }
              } else {
                return new _M0DTPB6ResultGuRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(_M0FP416AlexenderSokolov12moonmetamath3src4core23proof__character__error(session, _M0FP416AlexenderSokolov12moonmetamath3src4core12proof__error(target, "InvalidCompressedCharacter", "Compressed proof contains a character outside A-Z or ?"), chunk_index, i));
              }
            }
          }
          _tmp$2 = i + 1 | 0;
          continue;
        } else {
          break;
        }
      }
      _tmp = chunk_index + 1 | 0;
      continue;
    } else {
      break;
    }
  }
  if (syntax_prefix !== 0) {
    return new _M0DTPB6ResultGuRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(_M0FP416AlexenderSokolov12moonmetamath3src4core23proof__character__error(session, _M0FP416AlexenderSokolov12moonmetamath3src4core12proof__error(target, "DanglingCompressedPrefix", "Compressed proof ends with an integer prefix"), prefix_chunk, prefix_character));
  }
  let accumulator = 0;
  let decoded_characters = 0;
  let decode_prefix_chunk = -1;
  let decode_prefix_character = -1;
  while (true) {
    if (at < proof.len) {
      const _bind$3 = at;
      if (_bind$3 < 0 || _bind$3 >= proof.len) {
        $panic();
      }
      const chunk = proof.buf[_bind$3];
      let _tmp$2 = 0;
      while (true) {
        const i = _tmp$2;
        if (i < chunk.length) {
          if (decoded_characters >= session.limits.max_operations) {
            return new _M0DTPB6ResultGuRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(_M0FP416AlexenderSokolov12moonmetamath3src4core23proof__character__error(session, _M0FP416AlexenderSokolov12moonmetamath3src4core12proof__error(target, "ResourceLimit", "Compressed character limit exceeded"), at, i));
          }
          decoded_characters = decoded_characters + 1 | 0;
          const ch = i >>> 0 < chunk.length ? chunk.charCodeAt(i) : $oob();
          if (ch >= 65 && ch <= 84) {
            const digit = ch - 64 | 0;
            if (accumulator > ((2147483647 - digit | 0) / 20 | 0)) {
              return new _M0DTPB6ResultGuRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(_M0FP416AlexenderSokolov12moonmetamath3src4core23proof__character__error(session, _M0FP416AlexenderSokolov12moonmetamath3src4core12proof__error(target, "CompressedIntegerOverflow", "Compressed proof integer overflow"), at, i));
            }
            const number = (Math.imul(20, accumulator) | 0) + digit | 0;
            accumulator = 0;
            decode_prefix_chunk = -1;
            decode_prefix_character = -1;
            let op;
            if (number <= labels.len) {
              const _bind$4 = number - 1 | 0;
              if (_bind$4 < 0 || _bind$4 >= labels.len) {
                $panic();
              }
              op = new _M0DTP416AlexenderSokolov12moonmetamath3src4core7ProofOp10ApplyLabel(labels.buf[_bind$4]);
            } else {
              op = new _M0DTP416AlexenderSokolov12moonmetamath3src4core7ProofOp10ReuseSaved((number - labels.len | 0) - 1 | 0);
            }
            const _bind$4 = _M0FP416AlexenderSokolov12moonmetamath3src4core11execute__op(session, op, undefined);
            if (_bind$4.$tag === 1) {
            } else {
              const _Err = _bind$4;
              const _err = _Err._0;
              return new _M0DTPB6ResultGuRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(_M0FP416AlexenderSokolov12moonmetamath3src4core23proof__character__error(session, _err, at, i));
            }
          } else {
            if (ch >= 85 && ch <= 89) {
              const digit = ch - 84 | 0;
              if (accumulator > ((2147483647 - digit | 0) / 5 | 0)) {
                return new _M0DTPB6ResultGuRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(_M0FP416AlexenderSokolov12moonmetamath3src4core23proof__character__error(session, _M0FP416AlexenderSokolov12moonmetamath3src4core12proof__error(target, "CompressedIntegerOverflow", "Compressed proof integer overflow"), at, i));
              }
              if (accumulator === 0) {
                decode_prefix_chunk = at;
                decode_prefix_character = i;
              }
              accumulator = (Math.imul(5, accumulator) | 0) + digit | 0;
            } else {
              if (ch === 90) {
                if (accumulator !== 0) {
                  return new _M0DTPB6ResultGuRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(_M0FP416AlexenderSokolov12moonmetamath3src4core23proof__character__error(session, _M0FP416AlexenderSokolov12moonmetamath3src4core12proof__error(target, "DanglingCompressedPrefix", "Z cannot interrupt an integer prefix"), at, i));
                }
                const _bind$4 = _M0FP416AlexenderSokolov12moonmetamath3src4core11execute__op(session, _M0DTP416AlexenderSokolov12moonmetamath3src4core7ProofOp7SaveTop__, undefined);
                if (_bind$4.$tag === 1) {
                } else {
                  const _Err = _bind$4;
                  const _err = _Err._0;
                  return new _M0DTPB6ResultGuRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(_M0FP416AlexenderSokolov12moonmetamath3src4core23proof__character__error(session, _err, at, i));
                }
              } else {
                if (ch === 63) {
                  return new _M0DTPB6ResultGuRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(_M0FP416AlexenderSokolov12moonmetamath3src4core23proof__character__error(session, _M0FP416AlexenderSokolov12moonmetamath3src4core12proof__error(target, "IncompleteProof", "Proof contains ?"), at, i));
                } else {
                  return new _M0DTPB6ResultGuRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(_M0FP416AlexenderSokolov12moonmetamath3src4core23proof__character__error(session, _M0FP416AlexenderSokolov12moonmetamath3src4core12proof__error(target, "InvalidCompressedCharacter", "Compressed proof contains a character outside A-Z or ?"), at, i));
                }
              }
            }
          }
          _tmp$2 = i + 1 | 0;
          continue;
        } else {
          break;
        }
      }
      at = at + 1 | 0;
      continue;
    } else {
      break;
    }
  }
  if (accumulator !== 0) {
    return new _M0DTPB6ResultGuRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(_M0FP416AlexenderSokolov12moonmetamath3src4core23proof__character__error(session, _M0FP416AlexenderSokolov12moonmetamath3src4core12proof__error(target, "DanglingCompressedPrefix", "Compressed proof ends with an integer prefix"), decode_prefix_chunk, decode_prefix_character));
  }
  return new _M0DTPB6ResultGuRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE2Ok(undefined);
}
function _M0FP416AlexenderSokolov12moonmetamath3src4core14execute__proof(session) {
  const _bind = session.db.statements;
  const _bind$2 = session.target_index;
  if (_bind$2 < 0 || _bind$2 >= _bind.len) {
    $panic();
  }
  const target = _bind.buf[_bind$2];
  let _tmp;
  const _p = target.proof;
  if (!(_p.len === 0)) {
    const _bind$3 = target.proof;
    if (0 >= _bind$3.len) {
      $panic();
    }
    _tmp = _bind$3.buf[0] === "(";
  } else {
    _tmp = false;
  }
  if (_tmp) {
    return _M0FP416AlexenderSokolov12moonmetamath3src4core19execute__compressed(session, target.proof);
  }
  let _tmp$2 = 0;
  while (true) {
    const index = _tmp$2;
    if (index < target.proof.len) {
      const _bind$3 = target.proof;
      if (index < 0 || index >= _bind$3.len) {
        $panic();
      }
      const label = _bind$3.buf[index];
      const _p$2 = "?";
      if (!(label === _p$2)) {
        const _bind$4 = _M0FP416AlexenderSokolov12moonmetamath3src4core14checked__label(session, label);
        if (_bind$4.$tag === 1) {
        } else {
          const _Err = _bind$4;
          const _err = _Err._0;
          return new _M0DTPB6ResultGuRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(_M0FP416AlexenderSokolov12moonmetamath3src4core19proof__token__error(session, _err, index));
        }
      }
      _tmp$2 = index + 1 | 0;
      continue;
    } else {
      break;
    }
  }
  let _tmp$3 = 0;
  while (true) {
    const index = _tmp$3;
    if (index < target.proof.len) {
      const _bind$3 = target.proof;
      if (index < 0 || index >= _bind$3.len) {
        $panic();
      }
      const label = _bind$3.buf[index];
      if (label === "?") {
        return new _M0DTPB6ResultGuRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(_M0FP416AlexenderSokolov12moonmetamath3src4core19proof__token__error(session, _M0FP416AlexenderSokolov12moonmetamath3src4core12proof__error(target, "IncompleteProof", "Proof contains ?"), index));
      }
      const _bind$4 = _M0FP416AlexenderSokolov12moonmetamath3src4core11execute__op(session, new _M0DTP416AlexenderSokolov12moonmetamath3src4core7ProofOp10ApplyLabel(label), undefined);
      if (_bind$4.$tag === 1) {
      } else {
        const _Err = _bind$4;
        const _err = _Err._0;
        return new _M0DTPB6ResultGuRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(_M0FP416AlexenderSokolov12moonmetamath3src4core19proof__token__error(session, _err, index));
      }
      _tmp$3 = index + 1 | 0;
      continue;
    } else {
      break;
    }
  }
  return new _M0DTPB6ResultGuRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE2Ok(undefined);
}
function _M0FP416AlexenderSokolov12moonmetamath3src4core19check__final__stack(session) {
  const _bind = session.db.statements;
  const _bind$2 = session.target_index;
  if (_bind$2 < 0 || _bind$2 >= _bind.len) {
    $panic();
  }
  const target = _bind.buf[_bind$2];
  const _p = session.stack;
  if (_p.len === 0) {
    return new _M0DTPB6ResultGuRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(_M0FP416AlexenderSokolov12moonmetamath3src4core12proof__error(target, "EmptyFinalStack", "The final proof stack is empty"));
  }
  if (session.stack.len !== 1) {
    return new _M0DTPB6ResultGuRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(_M0FP416AlexenderSokolov12moonmetamath3src4core12proof__error(target, "ExtraFinalStack", "The final proof stack must have exactly one expression"));
  }
  const _bind$3 = session.stack;
  if (0 >= _bind$3.len) {
    $panic();
  }
  if (_M0IP016_24default__implPB2Eq10not__equalGRPB5ArrayGsEE(_bind$3.buf[0], target.expression)) {
    return new _M0DTPB6ResultGuRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(_M0FP416AlexenderSokolov12moonmetamath3src4core12proof__error(target, "GoalMismatch", "Final expression differs from the theorem goal"));
  }
  return new _M0DTPB6ResultGuRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE2Ok(undefined);
}
function _M0FP416AlexenderSokolov12moonmetamath3src4core29inspect__session__with__stack(session, stack) {
  const _bind = session.db.statements;
  const _bind$2 = session.target_index;
  if (_bind$2 < 0 || _bind$2 >= _bind.len) {
    $panic();
  }
  const target = _bind.buf[_bind$2];
  const hypotheses = new _M0TPB5ArrayGUsRPB5ArrayGsEEE([], 0);
  const _bind$3 = target.active_hypotheses;
  const _bind$4 = _bind$3.len;
  const _bind$5 = _bind$3.buf;
  let _tmp = 0;
  while (true) {
    const _ = _tmp;
    if (_ < _bind$4) {
      const label = _bind$5[_];
      const _bind$6 = session.db.statements;
      const _bind$7 = _M0MPB3Map2atGsiE(session.db.labels, label);
      if (_bind$7 < 0 || _bind$7 >= _bind$6.len) {
        $panic();
      }
      const decl = _bind$6.buf[_bind$7];
      _M0MPC15array5Array4pushGRP416AlexenderSokolov12moonmetamath3src4core11MMStepEventE(hypotheses, { _0: label, _1: _M0MPC15array5Array4copyGRP416AlexenderSokolov12moonmetamath3src4core11MMStepEventE(decl.expression) });
      _tmp = _ + 1 | 0;
      continue;
    } else {
      break;
    }
  }
  return new _M0TP416AlexenderSokolov12moonmetamath3src4core13MMSessionView(target.label, _M0MPC15array5Array4copyGRP416AlexenderSokolov12moonmetamath3src4core11MMStepEventE(target.expression), hypotheses, session.state, session.mode, session.events.len, stack);
}
function _M0FP416AlexenderSokolov12moonmetamath3src4core16inspect__session(session) {
  const _p = session.stack;
  const _p$2 = _M0MPC15array5Array20unsafe__make__uninitGRP416AlexenderSokolov12moonmetamath3src4core11MMStepEventE(_p.len);
  const _p$3 = _p.len;
  const _p$4 = _p.buf;
  let _tmp = 0;
  while (true) {
    const _p$5 = _tmp;
    if (_p$5 < _p$3) {
      const _p$6 = _p$4[_p$5];
      const _p$7 = _M0MPC15array5Array4copyGRP416AlexenderSokolov12moonmetamath3src4core11MMStepEventE(_p$6);
      _p$2.buf[_p$5] = _p$7;
      _tmp = _p$5 + 1 | 0;
      continue;
    } else {
      break;
    }
  }
  return _M0FP416AlexenderSokolov12moonmetamath3src4core29inspect__session__with__stack(session, _p$2);
}
function _M0FP416AlexenderSokolov12moonmetamath3src4core6finish(session) {
  const _bind = _M0FP416AlexenderSokolov12moonmetamath3src4core19check__final__stack(session);
  if (_bind.$tag === 1) {
    session.state = "complete";
    return new _M0DTPB6ResultGRP416AlexenderSokolov12moonmetamath3src4core13MMSessionViewRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE2Ok(_M0FP416AlexenderSokolov12moonmetamath3src4core16inspect__session(session));
  } else {
    const _Err = _bind;
    const _err = _Err._0;
    return new _M0DTPB6ResultGRP416AlexenderSokolov12moonmetamath3src4core13MMSessionViewRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(_err);
  }
}
function _M0FP416AlexenderSokolov12moonmetamath3src4core12new__session(db, index, limits, mode) {
  return new _M0TP416AlexenderSokolov12moonmetamath3src4core9MMSession(db, index, limits, mode, "open", new _M0TPB5ArrayGRPB5ArrayGsEE([], 0), new _M0TPB5ArrayGRPB5ArrayGsEE([], 0), new _M0TPB5ArrayGRP416AlexenderSokolov12moonmetamath3src4core11MMStepEventE([], 0), new _M0TPB5ArrayGsE([], 0), 0, 0);
}
function _M0FP416AlexenderSokolov12moonmetamath3src4core13valid__limits(limits) {
  return limits.max_file_bytes >= 0 && (limits.max_total_bytes >= 0 && (limits.max_include_depth >= 0 && (limits.max_tokens >= 0 && (limits.max_operations >= 0 && (limits.max_stack_items >= 0 && limits.max_expression_tokens >= 0)))));
}
function _M0FP416AlexenderSokolov12moonmetamath3src4core16verify__database(db, limits) {
  if (!_M0FP416AlexenderSokolov12moonmetamath3src4core13valid__limits(limits)) {
    const _p = db.statements;
    const _p$2 = new _M0TPB5ArrayGRP416AlexenderSokolov12moonmetamath3src4core6MMDeclE([], 0);
    const _p$3 = _p.len;
    const _p$4 = _p.buf;
    let _tmp;
    let _tmp$2 = 0;
    while (true) {
      const _p$5 = _tmp$2;
      if (_p$5 < _p$3) {
        const _p$6 = _p$4[_p$5];
        if (_p$6.kind === "$p") {
          _M0MPC15array5Array4pushGRP416AlexenderSokolov12moonmetamath3src4core11MMStepEventE(_p$2, _p$6);
        }
        _tmp$2 = _p$5 + 1 | 0;
        continue;
      } else {
        _tmp = _p$2;
        break;
      }
    }
    const proof_count = _tmp.len;
    return new _M0TP416AlexenderSokolov12moonmetamath3src4core8MMReport("resource_limit", false, db.statements.len, proof_count, 0, 0, 0, proof_count, new _M0TPB5ArrayGRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE([new _M0TP416AlexenderSokolov12moonmetamath3src4core7MMError("invalid_limits", "Limits must be nonnegative Int values", db.entry, 0, 0, 1, 1)], 1));
  }
  const diagnostics = new _M0TPB5ArrayGRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE([], 0);
  let verified_count = 0;
  let invalid_count = 0;
  let incomplete_count = 0;
  let not_checked_count = 0;
  let resource_limit = false;
  let operations = 0;
  let _tmp = 0;
  while (true) {
    const index = _tmp;
    if (index < db.statements.len) {
      _L: {
        const _bind = db.statements;
        if (index < 0 || index >= _bind.len) {
          $panic();
        }
        const decl = _bind.buf[index];
        const _p = decl.kind;
        const _p$2 = "$p";
        if (!(_p === _p$2)) {
          break _L;
        }
        const previously_verified = decl.status === "verified";
        if (!previously_verified) {
          decl.status = "not_checked";
        }
        if (resource_limit) {
          not_checked_count = not_checked_count + 1 | 0;
          break _L;
        }
        const remaining = new _M0TP416AlexenderSokolov12moonmetamath3src4core6Limits(limits.max_file_bytes, limits.max_total_bytes, limits.max_include_depth, limits.max_tokens, limits.max_operations - operations | 0, limits.max_stack_items, limits.max_expression_tokens);
        const session = _M0FP416AlexenderSokolov12moonmetamath3src4core12new__session(db, index, remaining, "verify");
        const _bind$2 = _M0FP416AlexenderSokolov12moonmetamath3src4core14execute__proof(session);
        let result;
        if (_bind$2.$tag === 0) {
          const _Err = _bind$2;
          const _err = _Err._0;
          result = new _M0DTPB6ResultGuRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(_err);
        } else {
          const _bind$3 = _M0FP416AlexenderSokolov12moonmetamath3src4core6finish(session);
          if (_bind$3.$tag === 0) {
            const _Err = _bind$3;
            const _err = _Err._0;
            result = new _M0DTPB6ResultGuRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(_err);
          } else {
            result = new _M0DTPB6ResultGuRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE2Ok(undefined);
          }
        }
        operations = operations + session.operations | 0;
        if (result.$tag === 1) {
          decl.status = "verified";
          verified_count = verified_count + 1 | 0;
        } else {
          const _Err = result;
          const _err = _Err._0;
          _M0MPC15array5Array4pushGRP416AlexenderSokolov12moonmetamath3src4core11MMStepEventE(diagnostics, _err);
          const _p$3 = _err.code;
          if (_p$3 === "resource_limit" || _p$3 === "ResourceLimit") {
            resource_limit = true;
            not_checked_count = not_checked_count + 1 | 0;
          } else {
            if (_err.code === "IncompleteProof") {
              if (!previously_verified) {
                decl.status = "incomplete";
              }
              incomplete_count = incomplete_count + 1 | 0;
            } else {
              if (_err.code === "UnverifiedDependency") {
                not_checked_count = not_checked_count + 1 | 0;
              } else {
                if (!previously_verified) {
                  decl.status = "invalid";
                }
                invalid_count = invalid_count + 1 | 0;
              }
            }
          }
        }
        break _L;
      }
      _tmp = index + 1 | 0;
      continue;
    } else {
      break;
    }
  }
  const outcome = resource_limit ? "resource_limit" : invalid_count > 0 ? "invalid" : incomplete_count > 0 || not_checked_count > 0 ? "incomplete" : "valid";
  return new _M0TP416AlexenderSokolov12moonmetamath3src4core8MMReport(outcome, outcome === "valid", db.statements.len, ((verified_count + invalid_count | 0) + incomplete_count | 0) + not_checked_count | 0, verified_count, invalid_count, incomplete_count, not_checked_count, diagnostics);
}
function _M0FP416AlexenderSokolov12moonmetamath3src4core12start__proof(db, target_label, limits) {
  if (!_M0FP416AlexenderSokolov12moonmetamath3src4core13valid__limits(limits)) {
    return new _M0DTPB6ResultGRP416AlexenderSokolov12moonmetamath3src4core9MMSessionRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(new _M0TP416AlexenderSokolov12moonmetamath3src4core7MMError("invalid_limits", "Limits must be nonnegative Int values", db.entry, 0, 0, 1, 1));
  }
  const _bind = _M0MPB3Map3getGsiE(db.labels, target_label);
  let index;
  if (_bind === undefined) {
    return new _M0DTPB6ResultGRP416AlexenderSokolov12moonmetamath3src4core9MMSessionRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(new _M0TP416AlexenderSokolov12moonmetamath3src4core7MMError("UnknownTarget", `Unknown target ${target_label}`, db.entry, 0, 0, 1, 1));
  } else {
    const _Some = _bind;
    index = _Some;
  }
  const _bind$2 = db.statements;
  if (index < 0 || index >= _bind$2.len) {
    $panic();
  }
  const target = _bind$2.buf[index];
  const _p = target.kind;
  const _p$2 = "$p";
  if (!(_p === _p$2)) {
    return new _M0DTPB6ResultGRP416AlexenderSokolov12moonmetamath3src4core9MMSessionRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(_M0FP416AlexenderSokolov12moonmetamath3src4core12proof__error(target, "NotTheorem", "Only existing $p targets can be reproved"));
  }
  const _bind$3 = db.statements;
  const _bind$4 = _bind$3.len;
  const _bind$5 = _bind$3.buf;
  let _tmp = 0;
  while (true) {
    const _ = _tmp;
    if (_ < _bind$4) {
      const decl = _bind$5[_];
      if (decl.order >= target.order) {
        break;
      }
      let _tmp$2;
      if (decl.kind === "$p") {
        const _p$3 = decl.status;
        const _p$4 = "verified";
        _tmp$2 = !(_p$3 === _p$4);
      } else {
        _tmp$2 = false;
      }
      if (_tmp$2) {
        return new _M0DTPB6ResultGRP416AlexenderSokolov12moonmetamath3src4core9MMSessionRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(_M0FP416AlexenderSokolov12moonmetamath3src4core12proof__error(target, "UnverifiedPrefix", `Theorem prefix contains an unverified theorem: ${decl.label}`));
      }
      _tmp = _ + 1 | 0;
      continue;
    } else {
      break;
    }
  }
  return new _M0DTPB6ResultGRP416AlexenderSokolov12moonmetamath3src4core9MMSessionRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE2Ok(_M0FP416AlexenderSokolov12moonmetamath3src4core12new__session(db, index, limits, "construct"));
}
function _M0FP416AlexenderSokolov12moonmetamath3src4core27apply__label__with__witness(session, label, witness) {
  const _p = session.mode;
  const _p$2 = "construct";
  if (!(_p === _p$2)) {
    const _bind = session.db.statements;
    const _bind$2 = session.target_index;
    if (_bind$2 < 0 || _bind$2 >= _bind.len) {
      $panic();
    }
    return new _M0DTPB6ResultGRP416AlexenderSokolov12moonmetamath3src4core11MMStepEventRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(_M0FP416AlexenderSokolov12moonmetamath3src4core12proof__error(_bind.buf[_bind$2], "ReadOnlyReplay", "Replay is read-only"));
  }
  const _bind = _M0FP416AlexenderSokolov12moonmetamath3src4core11execute__op(session, new _M0DTP416AlexenderSokolov12moonmetamath3src4core7ProofOp10ApplyLabel(label), witness);
  if (_bind.$tag === 1) {
    const _Ok = _bind;
    const _event = _Ok._0;
    _M0MPC15array5Array4pushGRP416AlexenderSokolov12moonmetamath3src4core11MMStepEventE(session.labels, label);
    return new _M0DTPB6ResultGRP416AlexenderSokolov12moonmetamath3src4core11MMStepEventRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE2Ok(_event);
  } else {
    const _Err = _bind;
    const _err = _Err._0;
    return new _M0DTPB6ResultGRP416AlexenderSokolov12moonmetamath3src4core11MMStepEventRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(_err);
  }
}
function _M0FP416AlexenderSokolov12moonmetamath3src4core12apply__label(session, label) {
  return _M0FP416AlexenderSokolov12moonmetamath3src4core27apply__label__with__witness(session, label, undefined);
}
function _M0FP416AlexenderSokolov12moonmetamath3src4core13copy__session(session) {
  const _tmp = session.db;
  const _tmp$2 = session.target_index;
  const _tmp$3 = session.limits;
  const _tmp$4 = session.mode;
  const _tmp$5 = session.state;
  const _p = session.stack;
  const _p$2 = _M0MPC15array5Array20unsafe__make__uninitGRP416AlexenderSokolov12moonmetamath3src4core11MMStepEventE(_p.len);
  const _p$3 = _p.len;
  const _p$4 = _p.buf;
  let _tmp$6 = 0;
  while (true) {
    const _p$5 = _tmp$6;
    if (_p$5 < _p$3) {
      const _p$6 = _p$4[_p$5];
      const _p$7 = _M0MPC15array5Array4copyGRP416AlexenderSokolov12moonmetamath3src4core11MMStepEventE(_p$6);
      _p$2.buf[_p$5] = _p$7;
      _tmp$6 = _p$5 + 1 | 0;
      continue;
    } else {
      break;
    }
  }
  const _p$5 = session.saved;
  const _p$6 = _M0MPC15array5Array20unsafe__make__uninitGRP416AlexenderSokolov12moonmetamath3src4core11MMStepEventE(_p$5.len);
  const _p$7 = _p$5.len;
  const _p$8 = _p$5.buf;
  let _tmp$7 = 0;
  while (true) {
    const _p$9 = _tmp$7;
    if (_p$9 < _p$7) {
      const _p$10 = _p$8[_p$9];
      const _p$11 = _M0MPC15array5Array4copyGRP416AlexenderSokolov12moonmetamath3src4core11MMStepEventE(_p$10);
      _p$6.buf[_p$9] = _p$11;
      _tmp$7 = _p$9 + 1 | 0;
      continue;
    } else {
      break;
    }
  }
  return new _M0TP416AlexenderSokolov12moonmetamath3src4core9MMSession(_tmp, _tmp$2, _tmp$3, _tmp$4, _tmp$5, _p$2, _p$6, _M0MPC15array5Array4copyGRP416AlexenderSokolov12moonmetamath3src4core11MMStepEventE(session.events), _M0MPC15array5Array4copyGRP416AlexenderSokolov12moonmetamath3src4core11MMStepEventE(session.labels), session.operations, session.retained_tokens);
}
function _M0FP416AlexenderSokolov12moonmetamath3src4core14preview__label(session, label) {
  const copy = _M0FP416AlexenderSokolov12moonmetamath3src4core13copy__session(session);
  const _bind = _M0FP416AlexenderSokolov12moonmetamath3src4core12apply__label(copy, label);
  if (_bind.$tag === 1) {
    const _Ok = _bind;
    const _event = _Ok._0;
    return new _M0DTPB6ResultGURP416AlexenderSokolov12moonmetamath3src4core11MMStepEventRP416AlexenderSokolov12moonmetamath3src4core13MMSessionViewERP416AlexenderSokolov12moonmetamath3src4core7MMErrorE2Ok({ _0: _event, _1: _M0FP416AlexenderSokolov12moonmetamath3src4core16inspect__session(copy) });
  } else {
    const _Err = _bind;
    const _err = _Err._0;
    return new _M0DTPB6ResultGURP416AlexenderSokolov12moonmetamath3src4core11MMStepEventRP416AlexenderSokolov12moonmetamath3src4core13MMSessionViewERP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(_err);
  }
}
function _M0FP416AlexenderSokolov12moonmetamath3src4core14replay__prefix(session, successful_step_count, before_step) {
  const _bind = session.db.statements;
  const _bind$2 = session.target_index;
  if (_bind$2 < 0 || _bind$2 >= _bind.len) {
    $panic();
  }
  const target = _bind.buf[_bind$2];
  const _p = session.mode;
  const _p$2 = "construct";
  if (!(_p === _p$2)) {
    return new _M0DTPB6ResultGRP416AlexenderSokolov12moonmetamath3src4core9MMSessionRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(_M0FP416AlexenderSokolov12moonmetamath3src4core12proof__error(target, "ReadOnlyReplay", "Replay is read-only"));
  }
  if (successful_step_count < 0 || successful_step_count > session.labels.len) {
    return new _M0DTPB6ResultGRP416AlexenderSokolov12moonmetamath3src4core9MMSessionRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(_M0FP416AlexenderSokolov12moonmetamath3src4core12proof__error(target, "InvalidRewind", "Rewind index is outside the successful action prefix"));
  }
  const replay = _M0FP416AlexenderSokolov12moonmetamath3src4core12new__session(session.db, session.target_index, session.limits, "construct");
  let _tmp = 0;
  while (true) {
    const i = _tmp;
    if (i < successful_step_count) {
      if (before_step === undefined) {
      } else {
        const _Some = before_step;
        const _count = _Some;
        _count();
      }
      const _bind$3 = session.labels;
      if (i < 0 || i >= _bind$3.len) {
        $panic();
      }
      const _bind$4 = _M0FP416AlexenderSokolov12moonmetamath3src4core12apply__label(replay, _bind$3.buf[i]);
      if (_bind$4.$tag === 1) {
      } else {
        const _Err = _bind$4;
        const _err = _Err._0;
        return new _M0DTPB6ResultGRP416AlexenderSokolov12moonmetamath3src4core9MMSessionRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(_err);
      }
      _tmp = i + 1 | 0;
      continue;
    } else {
      break;
    }
  }
  return new _M0DTPB6ResultGRP416AlexenderSokolov12moonmetamath3src4core9MMSessionRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE2Ok(replay);
}
function _M0FP416AlexenderSokolov12moonmetamath3src4core14rewind__prefix(session, successful_step_count, before_step) {
  const _bind = _M0FP416AlexenderSokolov12moonmetamath3src4core14replay__prefix(session, successful_step_count, before_step);
  let replay;
  if (_bind.$tag === 1) {
    const _Ok = _bind;
    replay = _Ok._0;
  } else {
    const _Err = _bind;
    const _err = _Err._0;
    return new _M0DTPB6ResultGuRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(_err);
  }
  session.state = replay.state;
  session.stack = replay.stack;
  session.saved = replay.saved;
  session.events = replay.events;
  session.labels = replay.labels;
  session.operations = replay.operations;
  session.retained_tokens = replay.retained_tokens;
  return new _M0DTPB6ResultGuRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE2Ok(undefined);
}
function _M0FP416AlexenderSokolov12moonmetamath3src4core6rewind(session, successful_step_count) {
  const _bind = _M0FP416AlexenderSokolov12moonmetamath3src4core14rewind__prefix(session, successful_step_count, undefined);
  if (_bind.$tag === 1) {
    return new _M0DTPB6ResultGRP416AlexenderSokolov12moonmetamath3src4core13MMSessionViewRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE2Ok(_M0FP416AlexenderSokolov12moonmetamath3src4core16inspect__session(session));
  } else {
    const _Err = _bind;
    const _err = _Err._0;
    return new _M0DTPB6ResultGRP416AlexenderSokolov12moonmetamath3src4core13MMSessionViewRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(_err);
  }
}
function _M0FP416AlexenderSokolov12moonmetamath3src4core13replay__proof(db, target_label, limits) {
  const _bind = _M0FP416AlexenderSokolov12moonmetamath3src4core12start__proof(db, target_label, limits);
  let session;
  if (_bind.$tag === 1) {
    const _Ok = _bind;
    session = _Ok._0;
  } else {
    const _Err = _bind;
    const _err = _Err._0;
    return new _M0DTPB6ResultGRP416AlexenderSokolov12moonmetamath3src4core9MMSessionRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(_err);
  }
  const replay = _M0FP416AlexenderSokolov12moonmetamath3src4core12new__session(db, session.target_index, limits, "replay");
  const _bind$2 = _M0FP416AlexenderSokolov12moonmetamath3src4core14execute__proof(replay);
  if (_bind$2.$tag === 1) {
  } else {
    const _Err = _bind$2;
    const _err = _Err._0;
    return new _M0DTPB6ResultGRP416AlexenderSokolov12moonmetamath3src4core9MMSessionRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(_err);
  }
  const _bind$3 = _M0FP416AlexenderSokolov12moonmetamath3src4core6finish(replay);
  if (_bind$3.$tag === 1) {
    return new _M0DTPB6ResultGRP416AlexenderSokolov12moonmetamath3src4core9MMSessionRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE2Ok(replay);
  } else {
    const _Err = _bind$3;
    const _err = _Err._0;
    return new _M0DTPB6ResultGRP416AlexenderSokolov12moonmetamath3src4core9MMSessionRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(_err);
  }
}
function _M0FP416AlexenderSokolov12moonmetamath3src4core14describe__rule(db, decl) {
  const assertion = decl.kind === "$a" || decl.kind === "$p";
  const hypotheses = new _M0TPB5ArrayGRP416AlexenderSokolov12moonmetamath3src4core16MMRuleHypothesisE([], 0);
  if (assertion) {
    const _bind = decl.hypotheses;
    const _bind$2 = _bind.len;
    const _bind$3 = _bind.buf;
    let _tmp = 0;
    while (true) {
      const _ = _tmp;
      if (_ < _bind$2) {
        const label = _bind$3[_];
        const _bind$4 = db.statements;
        const _bind$5 = _M0MPB3Map2atGsiE(db.labels, label);
        if (_bind$5 < 0 || _bind$5 >= _bind$4.len) {
          $panic();
        }
        const hyp = _bind$4.buf[_bind$5];
        _M0MPC15array5Array4pushGRP416AlexenderSokolov12moonmetamath3src4core11MMStepEventE(hypotheses, new _M0TP416AlexenderSokolov12moonmetamath3src4core16MMRuleHypothesis(hyp.label, hyp.kind, _M0MPC15array5Array4copyGRP416AlexenderSokolov12moonmetamath3src4core11MMStepEventE(hyp.expression)));
        _tmp = _ + 1 | 0;
        continue;
      } else {
        break;
      }
    }
  }
  return new _M0TP416AlexenderSokolov12moonmetamath3src4core6MMRule(decl.label, decl.kind, _M0MPC15array5Array4copyGRP416AlexenderSokolov12moonmetamath3src4core11MMStepEventE(decl.expression), hypotheses, assertion ? _M0MPC15array5Array4copyGRP416AlexenderSokolov12moonmetamath3src4core11MMStepEventE(decl.disjoint) : new _M0TPB5ArrayGUssEE([], 0));
}
function _M0FP416AlexenderSokolov12moonmetamath3src4core11wire__error(code, message) {
  return new _M0TP416AlexenderSokolov12moonmetamath3src4core7MMError(code, message, "request", 0, 0, 1, 1);
}
function _M0FP416AlexenderSokolov12moonmetamath3src4core13search__rules(db, target_label, query, typecode, offset, limit) {
  if (offset < 0 || (limit < 0 || limit > 100)) {
    return new _M0DTPB6ResultGRP416AlexenderSokolov12moonmetamath3src4core10MMRulePageRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(_M0FP416AlexenderSokolov12moonmetamath3src4core11wire__error("InputError", "Rule offset must be nonnegative and limit must be 0..100"));
  }
  const _bind = _M0FP416AlexenderSokolov12moonmetamath3src4core12start__proof(db, target_label, _M0FP416AlexenderSokolov12moonmetamath3src4core15default__limitsN6recordS5143);
  let session;
  if (_bind.$tag === 1) {
    const _Ok = _bind;
    session = _Ok._0;
  } else {
    const _Err = _bind;
    const _e = _Err._0;
    return new _M0DTPB6ResultGRP416AlexenderSokolov12moonmetamath3src4core10MMRulePageRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(_e);
  }
  const _bind$2 = db.statements;
  const _bind$3 = session.target_index;
  if (_bind$3 < 0 || _bind$3 >= _bind$2.len) {
    $panic();
  }
  const target = _bind$2.buf[_bind$3];
  const rules = new _M0TPB5ArrayGRP416AlexenderSokolov12moonmetamath3src4core6MMRuleE([], 0);
  let total = 0;
  const _bind$4 = db.statements;
  const _bind$5 = _bind$4.len;
  const _bind$6 = _bind$4.buf;
  let _tmp = 0;
  while (true) {
    const _ = _tmp;
    if (_ < _bind$5) {
      const decl = _bind$6[_];
      _L: {
        if (decl.order >= target.order) {
          break;
        }
        const _p = decl.label;
        if (_p === "") {
          break _L;
        }
        const _bind$7 = _M0FP416AlexenderSokolov12moonmetamath3src4core14checked__label(session, decl.label);
        if (_bind$7.$tag === 0) {
          break _L;
        }
        if (!(query === "") && (!_M0MPC16string6String8contains(decl.label, new _M0TPC16string10StringView(query, 0, query.length)) && !_M0MPC16string6String8contains(_M0MPC15array5Array4joinGsE(decl.expression, _M0FP416AlexenderSokolov12moonmetamath3src4core13search__rulesN6recordS5416), new _M0TPC16string10StringView(query, 0, query.length)))) {
          break _L;
        }
        let _tmp$2;
        if (!(typecode === "")) {
          let _tmp$3;
          const _p$2 = decl.expression;
          if (_p$2.len === 0) {
            _tmp$3 = true;
          } else {
            const _bind$8 = decl.expression;
            if (0 >= _bind$8.len) {
              $panic();
            }
            const _p$3 = _bind$8.buf[0];
            _tmp$3 = !(_p$3 === typecode);
          }
          _tmp$2 = _tmp$3;
        } else {
          _tmp$2 = false;
        }
        if (_tmp$2) {
          break _L;
        }
        if (total >= offset && rules.len < limit) {
          _M0MPC15array5Array4pushGRP416AlexenderSokolov12moonmetamath3src4core11MMStepEventE(rules, _M0FP416AlexenderSokolov12moonmetamath3src4core14describe__rule(db, decl));
        }
        total = total + 1 | 0;
        break _L;
      }
      _tmp = _ + 1 | 0;
      continue;
    } else {
      break;
    }
  }
  return new _M0DTPB6ResultGRP416AlexenderSokolov12moonmetamath3src4core10MMRulePageRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE2Ok(new _M0TP416AlexenderSokolov12moonmetamath3src4core10MMRulePage(rules, total, offset));
}
function _M0FP416AlexenderSokolov12moonmetamath3src4core14repair__labels(value, limit) {
  let items;
  _L: {
    _L$2: {
      if (value.$tag === 5) {
        const _Array = value;
        const _items = _Array._0;
        if (_items.len <= limit) {
          items = _items;
        } else {
          break _L$2;
        }
      } else {
        break _L$2;
      }
      break _L;
    }
    return new _M0DTPB6ResultGRPB5ArrayGsERP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(_M0FP416AlexenderSokolov12moonmetamath3src4core11wire__error("InputError", "Expected a bounded array of labels"));
  }
  const labels = new _M0TPB5ArrayGsE([], 0);
  const _bind = items.len;
  const _bind$2 = items.buf;
  let _tmp = 0;
  while (true) {
    const _ = _tmp;
    if (_ < _bind) {
      const item = _bind$2[_];
      if (item.$tag === 4) {
        const _String = item;
        const _label = _String._0;
        _M0MPC15array5Array4pushGRP416AlexenderSokolov12moonmetamath3src4core11MMStepEventE(labels, _label);
      } else {
        return new _M0DTPB6ResultGRPB5ArrayGsERP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(_M0FP416AlexenderSokolov12moonmetamath3src4core11wire__error("InputError", "Expected a string label"));
      }
      _tmp = _ + 1 | 0;
      continue;
    } else {
      break;
    }
  }
  return new _M0DTPB6ResultGRPB5ArrayGsERP416AlexenderSokolov12moonmetamath3src4core7MMErrorE2Ok(labels);
}
function _M0FP416AlexenderSokolov12moonmetamath3src4core11json__field(value, key) {
  if (value.$tag === 6) {
    const _Object = value;
    const _obj = _Object._0;
    return _M0MPB3Map3getGsRPC14json4JsonE(_obj, key);
  } else {
    return undefined;
  }
}
function _M0FP416AlexenderSokolov12moonmetamath3src4core13field__string(value, key) {
  _L: {
    const _bind = _M0FP416AlexenderSokolov12moonmetamath3src4core11json__field(value, key);
    if (_bind === undefined) {
      break _L;
    } else {
      const _Some = _bind;
      const _x = _Some;
      if (_x.$tag === 4) {
        const _String = _x;
        const _s = _String._0;
        return new _M0DTPB6ResultGsRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE2Ok(_s);
      } else {
        break _L;
      }
    }
  }
  return new _M0DTPB6ResultGsRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(_M0FP416AlexenderSokolov12moonmetamath3src4core11wire__error("InputError", `Expected string field: ${key}`));
}
function _M0FP416AlexenderSokolov12moonmetamath3src4core18repair__candidates(value, paired) {
  let items;
  _L: {
    _L$2: {
      if (value.$tag === 5) {
        const _Array = value;
        const _items = _Array._0;
        if (_items.len >= 1 && _items.len <= 2) {
          items = _items;
        } else {
          break _L$2;
        }
      } else {
        break _L$2;
      }
      break _L;
    }
    return new _M0DTPB6ResultGRPB5ArrayGRP416AlexenderSokolov12moonmetamath3src4core17MMRepairCandidateERP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(_M0FP416AlexenderSokolov12moonmetamath3src4core11wire__error("InputError", "Expected one or two repair candidates"));
  }
  const candidates = new _M0TPB5ArrayGRP416AlexenderSokolov12moonmetamath3src4core17MMRepairCandidateE([], 0);
  let remaining = 64;
  const _bind = items.len;
  const _bind$2 = items.buf;
  let _tmp = 0;
  while (true) {
    const _ = _tmp;
    if (_ < _bind) {
      const item = _bind$2[_];
      if (item.$tag === 6) {
        const _Object = item;
        const _fields = _Object._0;
        const _it = _M0MPB3Map5iter2GsRPC14json4JsonE(_fields);
        while (true) {
          const _bind$3 = _M0MPB5Iter24nextGsRPC14json4JsonE(_it);
          if (_bind$3 === undefined) {
            break;
          } else {
            const _Some = _bind$3;
            const _x = _Some;
            const _key = _x._0;
            let _tmp$2;
            const _p = "base";
            if (!(_key === _p)) {
              let _tmp$3;
              const _p$2 = "labels";
              if (!(_key === _p$2)) {
                _tmp$3 = !(paired && _key === "path_id");
              } else {
                _tmp$3 = false;
              }
              _tmp$2 = _tmp$3;
            } else {
              _tmp$2 = false;
            }
            if (_tmp$2) {
              return new _M0DTPB6ResultGRPB5ArrayGRP416AlexenderSokolov12moonmetamath3src4core17MMRepairCandidateERP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(_M0FP416AlexenderSokolov12moonmetamath3src4core11wire__error("InputError", `Unknown candidate field: ${_key}`));
            }
            continue;
          }
        }
      } else {
        return new _M0DTPB6ResultGRPB5ArrayGRP416AlexenderSokolov12moonmetamath3src4core17MMRepairCandidateERP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(_M0FP416AlexenderSokolov12moonmetamath3src4core11wire__error("InputError", "Expected a repair candidate object"));
      }
      const _bind$3 = _M0FP416AlexenderSokolov12moonmetamath3src4core13field__string(item, "base");
      let base;
      if (_bind$3.$tag === 1) {
        const _Ok = _bind$3;
        base = _Ok._0;
      } else {
        const _Err = _bind$3;
        const _err = _Err._0;
        return new _M0DTPB6ResultGRPB5ArrayGRP416AlexenderSokolov12moonmetamath3src4core17MMRepairCandidateERP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(_err);
      }
      let path_id;
      if (paired) {
        const _bind$4 = _M0FP416AlexenderSokolov12moonmetamath3src4core13field__string(item, "path_id");
        if (_bind$4.$tag === 1) {
          const _Ok = _bind$4;
          const _id = _Ok._0;
          path_id = _id;
        } else {
          const _Err = _bind$4;
          const _err = _Err._0;
          return new _M0DTPB6ResultGRPB5ArrayGRP416AlexenderSokolov12moonmetamath3src4core17MMRepairCandidateERP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(_err);
        }
      } else {
        path_id = undefined;
      }
      const _bind$4 = _M0FP416AlexenderSokolov12moonmetamath3src4core14repair__labels(_M0MPC16option6Option10unwrap__orGRPC14json4JsonE(_M0FP416AlexenderSokolov12moonmetamath3src4core11json__field(item, "labels"), _M0DTPC14json4Json4Null__), remaining);
      let labels;
      if (_bind$4.$tag === 1) {
        const _Ok = _bind$4;
        const _labels = _Ok._0;
        if (!(_labels.len === 0)) {
          labels = _labels;
        } else {
          return new _M0DTPB6ResultGRPB5ArrayGRP416AlexenderSokolov12moonmetamath3src4core17MMRepairCandidateERP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(_M0FP416AlexenderSokolov12moonmetamath3src4core11wire__error("InputError", "Repair candidates must contain at least one label"));
        }
      } else {
        const _Err = _bind$4;
        const _err = _Err._0;
        return new _M0DTPB6ResultGRPB5ArrayGRP416AlexenderSokolov12moonmetamath3src4core17MMRepairCandidateERP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(_err);
      }
      remaining = remaining - labels.len | 0;
      _M0MPC15array5Array4pushGRP416AlexenderSokolov12moonmetamath3src4core11MMStepEventE(candidates, new _M0TP416AlexenderSokolov12moonmetamath3src4core17MMRepairCandidate(base, labels, path_id));
      _tmp = _ + 1 | 0;
      continue;
    } else {
      break;
    }
  }
  return new _M0DTPB6ResultGRPB5ArrayGRP416AlexenderSokolov12moonmetamath3src4core17MMRepairCandidateERP416AlexenderSokolov12moonmetamath3src4core7MMErrorE2Ok(candidates);
}
function _M0FP416AlexenderSokolov12moonmetamath3src4core24repair__optional__string(value) {
  if (value === undefined) {
    return _M0DTPC14json4Json4Null__;
  } else {
    const _Some = value;
    const _text = _Some;
    return _M0FP416AlexenderSokolov12moonmetamath3src4core7jstring(_text);
  }
}
function _M0FP416AlexenderSokolov12moonmetamath3src4core21repair__optional__int(value) {
  if (value === undefined) {
    return _M0DTPC14json4Json4Null__;
  } else {
    const _Some = value;
    const _number = _Some;
    return _M0FP416AlexenderSokolov12moonmetamath3src4core7jnumber(_number);
  }
}
function _M0FP416AlexenderSokolov12moonmetamath3src4core19repair__stack__json(summary) {
  const _tmp = { _0: "depth", _1: _M0FP416AlexenderSokolov12moonmetamath3src4core7jnumber(summary.depth) };
  const _tmp$2 = { _0: "start_index", _1: _M0FP416AlexenderSokolov12moonmetamath3src4core7jnumber(summary.depth - summary.entries.len | 0) };
  let _tmp$3;
  if (summary.depth > summary.entries.len) {
    _tmp$3 = true;
  } else {
    const _p = summary.entries;
    let _tmp$4;
    let _p$2;
    _L: {
      _L$2: {
        const _p$3 = _p.len;
        const _p$4 = _p.buf;
        let _tmp$5 = 0;
        while (true) {
          const _p$5 = _tmp$5;
          if (_p$5 < _p$3) {
            const _p$6 = _p$4[_p$5];
            if (_p$6.truncated) {
              _p$2 = true;
              break _L$2;
            }
            _tmp$5 = _p$5 + 1 | 0;
            continue;
          } else {
            break;
          }
        }
        _tmp$4 = false;
        break _L;
      }
      _tmp$4 = _p$2;
    }
    _tmp$3 = _tmp$4;
  }
  const _tmp$4 = { _0: "truncated", _1: _M0FP416AlexenderSokolov12moonmetamath3src4core5jbool(_tmp$3) };
  const _p = summary.entries;
  const _p$2 = _M0MPC15array5Array20unsafe__make__uninitGRP416AlexenderSokolov12moonmetamath3src4core11MMStepEventE(_p.len);
  const _p$3 = _p.len;
  const _p$4 = _p.buf;
  let _tmp$5 = 0;
  while (true) {
    const _p$5 = _tmp$5;
    if (_p$5 < _p$3) {
      const _p$6 = _p$4[_p$5];
      const _p$7 = _M0FP416AlexenderSokolov12moonmetamath3src4core7jobject(new _M0TPB5ArrayGUsRPC14json4JsonEE([{ _0: "tokens", _1: _M0FP416AlexenderSokolov12moonmetamath3src4core8jstrings(_p$6.tokens) }, { _0: "token_count", _1: _M0FP416AlexenderSokolov12moonmetamath3src4core7jnumber(_p$6.token_count) }, { _0: "truncated", _1: _M0FP416AlexenderSokolov12moonmetamath3src4core5jbool(_p$6.truncated) }], 3));
      _p$2.buf[_p$5] = _p$7;
      _tmp$5 = _p$5 + 1 | 0;
      continue;
    } else {
      break;
    }
  }
  const _p$5 = _p$2;
  return _M0FP416AlexenderSokolov12moonmetamath3src4core7jobject(new _M0TPB5ArrayGUsRPC14json4JsonEE([_tmp, _tmp$2, _tmp$4, { _0: "entries", _1: new _M0DTPC14json4Json5Array(_p$5) }], 4));
}
function _M0FP416AlexenderSokolov12moonmetamath3src4core23repair__attempt__fields(attempt) {
  return new _M0TPB5ArrayGUsRPC14json4JsonEE([{ _0: "base", _1: _M0FP416AlexenderSokolov12moonmetamath3src4core7jstring(attempt.base) }, { _0: "status", _1: _M0FP416AlexenderSokolov12moonmetamath3src4core7jstring(attempt.status) }, { _0: "attempted", _1: _M0FP416AlexenderSokolov12moonmetamath3src4core7jnumber(attempt.attempted) }, { _0: "applied", _1: _M0FP416AlexenderSokolov12moonmetamath3src4core7jnumber(attempt.applied) }, { _0: "replay_calls", _1: _M0FP416AlexenderSokolov12moonmetamath3src4core7jnumber(attempt.replay_calls) }, { _0: "failure", _1: attempt.failure }, { _0: "finish_reason", _1: _M0FP416AlexenderSokolov12moonmetamath3src4core24repair__optional__string(attempt.finish_reason) }, { _0: "skip_reason", _1: _M0FP416AlexenderSokolov12moonmetamath3src4core24repair__optional__string(attempt.skip_reason) }], 8);
}
function _M0FP416AlexenderSokolov12moonmetamath3src4core22repair__finish__reason(session) {
  const _bind = _M0FP416AlexenderSokolov12moonmetamath3src4core19check__final__stack(session);
  if (_bind.$tag === 1) {
    return undefined;
  } else {
    const _Err = _bind;
    const _err = _Err._0;
    return _err.code;
  }
}
function _M0FP416AlexenderSokolov12moonmetamath3src4core20paired__base__labels(path, base) {
  const labels = path.session.labels;
  const length = _M0MPC16option6Option10unwrap__orGiE(base === "checkpoint" ? path.checkpoint : undefined, labels.len);
  const _bind = labels.len;
  const _bind$2 = length < 0 ? 0 : length > _bind ? _bind : length;
  return new _M0TPB9ArrayViewGsE(labels.buf, 0, _bind$2);
}
function _M0FP416AlexenderSokolov12moonmetamath3src4core13paired__bases(paths) {
  const bases = new _M0TPB5ArrayGRPB9ArrayViewGsEE([], 0);
  const _bind = paths.len;
  const _bind$2 = paths.buf;
  let _tmp = 0;
  while (true) {
    const _ = _tmp;
    if (_ < _bind) {
      const path = _bind$2[_];
      const current = _M0FP416AlexenderSokolov12moonmetamath3src4core20paired__base__labels(path, "current");
      if (!_M0MPC15array5Array8containsGRPB9ArrayViewGsEE(bases, current)) {
        _M0MPC15array5Array4pushGRP416AlexenderSokolov12moonmetamath3src4core11MMStepEventE(bases, current);
      }
      const _bind$3 = path.checkpoint;
      if (_bind$3 === undefined) {
      } else {
        const checkpoint = _M0FP416AlexenderSokolov12moonmetamath3src4core20paired__base__labels(path, "checkpoint");
        if (!_M0MPC15array5Array8containsGRPB9ArrayViewGsEE(bases, checkpoint)) {
          _M0MPC15array5Array4pushGRP416AlexenderSokolov12moonmetamath3src4core11MMStepEventE(bases, checkpoint);
        }
      }
      _tmp = _ + 1 | 0;
      continue;
    } else {
      break;
    }
  }
  return bases;
}
function _M0FP416AlexenderSokolov12moonmetamath3src4core16paired__base__id(bases, path, base) {
  const _p = _M0MPC15array5Array6searchGRPB9ArrayViewGsEE(bases, _M0FP416AlexenderSokolov12moonmetamath3src4core20paired__base__labels(path, base));
  let index;
  if (_p === undefined) {
    index = $panic();
  } else {
    const _p$2 = _p;
    index = _p$2;
  }
  const _string_builder = _M0MPB13StringBuilder21StringBuilder_2einner(8);
  const _p$2 = "b";
  _string_builder.val = `${_string_builder.val}${_p$2}`;
  _M0MPB13StringBuilder13write__objectGiE(_string_builder, index);
  return _string_builder.val;
}
function _M0FP416AlexenderSokolov12moonmetamath3src4core24summarize__repair__stack(session) {
  const depth = session.stack.len;
  const shown = depth < 8 ? depth : 8;
  const entries = new _M0TPB5ArrayGRP416AlexenderSokolov12moonmetamath3src4core16RepairStackEntryE([], 0);
  let bytes = 16256 - (Math.imul(shown, 64) | 0) | 0;
  let _tmp = 0;
  while (true) {
    const offset = _tmp;
    if (offset < shown) {
      const _bind = session.stack;
      const _bind$2 = (depth - offset | 0) - 1 | 0;
      if (_bind$2 < 0 || _bind$2 >= _bind.len) {
        $panic();
      }
      const expression = _bind.buf[_bind$2];
      const tokens = new _M0TPB5ArrayGsE([], 0);
      let truncated = expression.len > 64;
      const _p = expression.len;
      const _bind$3 = _p < 64 ? _p : 64;
      let _tmp$2 = 0;
      while (true) {
        const index = _tmp$2;
        if (index < _bind$3) {
          if (index < 0 || index >= expression.len) {
            $panic();
          }
          const token = expression.buf[index];
          let clipped;
          if (token.length > 256) {
            truncated = true;
            clipped = _M0MPC16string10StringView9to__owned(_M0MPC16string6String21clamped__view_2einner(token, 0, _M0FP416AlexenderSokolov12moonmetamath3src4core24summarize__repair__stackN6constrS5543));
          } else {
            clipped = token;
          }
          const cost = _M0MPC14json4Json17stringify_2einner(new _M0DTPC14json4Json6String(clipped), false, 0, undefined).length + 1 | 0;
          if (cost > bytes) {
            truncated = true;
            break;
          }
          _M0MPC15array5Array4pushGRP416AlexenderSokolov12moonmetamath3src4core11MMStepEventE(tokens, clipped);
          bytes = bytes - cost | 0;
          _tmp$2 = index + 1 | 0;
          continue;
        } else {
          break;
        }
      }
      _M0MPC15array5Array4pushGRP416AlexenderSokolov12moonmetamath3src4core11MMStepEventE(entries, new _M0TP416AlexenderSokolov12moonmetamath3src4core16RepairStackEntry(tokens, expression.len, truncated));
      _tmp = offset + 1 | 0;
      continue;
    } else {
      break;
    }
  }
  return new _M0TP416AlexenderSokolov12moonmetamath3src4core18RepairStackSummary(depth, _M0MPC15array5Array3revGRP416AlexenderSokolov12moonmetamath3src4core16RepairStackEntryE(entries));
}
function _M0FP416AlexenderSokolov12moonmetamath3src4core26repair__paired__path__json(path, open, bases) {
  const checkpoint = open ? path.checkpoint : undefined;
  const checkpoint_stack = open ? path.checkpoint_stack : undefined;
  const fields = new _M0TPB5ArrayGUsRPC14json4JsonEE([{ _0: "path_id", _1: _M0FP416AlexenderSokolov12moonmetamath3src4core7jstring(path.id) }, { _0: "current_base_id", _1: _M0FP416AlexenderSokolov12moonmetamath3src4core7jstring(_M0FP416AlexenderSokolov12moonmetamath3src4core16paired__base__id(bases, path, "current")) }, { _0: "checkpoint_base_id", _1: _M0FP416AlexenderSokolov12moonmetamath3src4core24repair__optional__string(_M0MPC16option6Option3mapGisE(checkpoint, (_discard_) => _M0FP416AlexenderSokolov12moonmetamath3src4core16paired__base__id(bases, path, "checkpoint"))) }, { _0: "current_stack", _1: _M0FP416AlexenderSokolov12moonmetamath3src4core19repair__stack__json(_M0FP416AlexenderSokolov12moonmetamath3src4core24summarize__repair__stack(path.session)) }, { _0: "checkpoint", _1: _M0FP416AlexenderSokolov12moonmetamath3src4core21repair__optional__int(checkpoint) }, { _0: "checkpoint_stack", _1: _M0MPC16option6Option10unwrap__orGRPC14json4JsonE(_M0MPC16option6Option3mapGRP416AlexenderSokolov12moonmetamath3src4core18RepairStackSummaryRPC14json4JsonE(checkpoint_stack, _M0FP416AlexenderSokolov12moonmetamath3src4core19repair__stack__json), _M0DTPC14json4Json4Null__) }, { _0: "finish_reason", _1: _M0FP416AlexenderSokolov12moonmetamath3src4core24repair__optional__string(_M0FP416AlexenderSokolov12moonmetamath3src4core22repair__finish__reason(path.session)) }, { _0: "failure", _1: path.failure }, { _0: "failure_base", _1: _M0FP416AlexenderSokolov12moonmetamath3src4core24repair__optional__string(path.failure_base) }, { _0: "successful_step_count", _1: _M0FP416AlexenderSokolov12moonmetamath3src4core7jnumber(path.session.labels.len) }], 10);
  const _bind = path.retained_from_path_id;
  if (_bind === undefined) {
  } else {
    const _Some = _bind;
    const _id = _Some;
    _M0MPC15array5Array4pushGRP416AlexenderSokolov12moonmetamath3src4core11MMStepEventE(fields, { _0: "retained_from_path_id", _1: _M0FP416AlexenderSokolov12moonmetamath3src4core7jstring(_id) });
  }
  return _M0FP416AlexenderSokolov12moonmetamath3src4core7jobject(fields);
}
function _M0FP416AlexenderSokolov12moonmetamath3src4core22repair__paired__fields(fields, paired, summary, open) {
  const _bind = paired.paths;
  if (0 >= _bind.len) {
    $panic();
  }
  const first = _bind.buf[0];
  const bases = _M0FP416AlexenderSokolov12moonmetamath3src4core13paired__bases(paired.paths);
  const checkpoint_stack = open ? first.checkpoint_stack : undefined;
  _M0MPC15array5Array4pushGRP416AlexenderSokolov12moonmetamath3src4core11MMStepEventE(fields, { _0: "mode", _1: _M0FP416AlexenderSokolov12moonmetamath3src4core7jstring("paired_search") });
  _M0MPC15array5Array4pushGRP416AlexenderSokolov12moonmetamath3src4core11MMStepEventE(fields, { _0: "selection", _1: _M0FP416AlexenderSokolov12moonmetamath3src4core7jstring(paired.selection) });
  _M0MPC15array5Array4pushGRP416AlexenderSokolov12moonmetamath3src4core11MMStepEventE(fields, { _0: "path_limit", _1: _M0FP416AlexenderSokolov12moonmetamath3src4core7jnumber(paired.path_limit) });
  _M0MPC15array5Array4pushGRP416AlexenderSokolov12moonmetamath3src4core11MMStepEventE(fields, { _0: "round_limit", _1: _M0FP416AlexenderSokolov12moonmetamath3src4core7jnumber(4) });
  _M0MPC15array5Array4pushGRP416AlexenderSokolov12moonmetamath3src4core11MMStepEventE(fields, { _0: "current_stack", _1: _M0FP416AlexenderSokolov12moonmetamath3src4core19repair__stack__json(summary) });
  _M0MPC15array5Array4pushGRP416AlexenderSokolov12moonmetamath3src4core11MMStepEventE(fields, { _0: "checkpoint_stack", _1: _M0MPC16option6Option10unwrap__orGRPC14json4JsonE(_M0MPC16option6Option3mapGRP416AlexenderSokolov12moonmetamath3src4core18RepairStackSummaryRPC14json4JsonE(checkpoint_stack, _M0FP416AlexenderSokolov12moonmetamath3src4core19repair__stack__json), _M0DTPC14json4Json4Null__) });
  _M0MPC15array5Array4pushGRP416AlexenderSokolov12moonmetamath3src4core11MMStepEventE(fields, { _0: "finish_reason", _1: _M0FP416AlexenderSokolov12moonmetamath3src4core24repair__optional__string(_M0FP416AlexenderSokolov12moonmetamath3src4core22repair__finish__reason(first.session)) });
  _M0MPC15array5Array4pushGRP416AlexenderSokolov12moonmetamath3src4core11MMStepEventE(fields, { _0: "selected_candidate", _1: _M0FP416AlexenderSokolov12moonmetamath3src4core21repair__optional__int(paired.selected_candidate) });
  const _p = paired.paths;
  const _p$2 = _M0MPC15array5Array20unsafe__make__uninitGRP416AlexenderSokolov12moonmetamath3src4core11MMStepEventE(_p.len);
  const _p$3 = _p.len;
  const _p$4 = _p.buf;
  let _tmp = 0;
  while (true) {
    const _p$5 = _tmp;
    if (_p$5 < _p$3) {
      const _p$6 = _p$4[_p$5];
      const _p$7 = _M0FP416AlexenderSokolov12moonmetamath3src4core26repair__paired__path__json(_p$6, open, bases);
      _p$2.buf[_p$5] = _p$7;
      _tmp = _p$5 + 1 | 0;
      continue;
    } else {
      break;
    }
  }
  const _p$5 = _p$2;
  _M0MPC15array5Array4pushGRP416AlexenderSokolov12moonmetamath3src4core11MMStepEventE(fields, { _0: "paths", _1: new _M0DTPC14json4Json5Array(_p$5) });
  const _p$6 = paired.attempts;
  const _p$7 = _M0MPC15array5Array20unsafe__make__uninitGRP416AlexenderSokolov12moonmetamath3src4core11MMStepEventE(_p$6.len);
  const _p$8 = _p$6.len;
  const _p$9 = _p$6.buf;
  let _tmp$2 = 0;
  while (true) {
    const _p$10 = _tmp$2;
    if (_p$10 < _p$8) {
      const _p$11 = _p$9[_p$10];
      const _p$12 = _M0FP416AlexenderSokolov12moonmetamath3src4core23repair__attempt__fields(_p$11.attempt);
      _M0MPC15array5Array4pushGRP416AlexenderSokolov12moonmetamath3src4core11MMStepEventE(_p$12, { _0: "path_id", _1: _M0FP416AlexenderSokolov12moonmetamath3src4core7jstring(_p$11.parent_id) });
      _M0MPC15array5Array4pushGRP416AlexenderSokolov12moonmetamath3src4core11MMStepEventE(_p$12, { _0: "base_id", _1: _M0FP416AlexenderSokolov12moonmetamath3src4core7jstring(_p$11.base_id) });
      _M0MPC15array5Array4pushGRP416AlexenderSokolov12moonmetamath3src4core11MMStepEventE(_p$12, { _0: "result_path_id", _1: _M0FP416AlexenderSokolov12moonmetamath3src4core24repair__optional__string(_p$11.result_path_id) });
      _M0MPC15array5Array4pushGRP416AlexenderSokolov12moonmetamath3src4core11MMStepEventE(_p$12, { _0: "evidence_rule", _1: _M0FP416AlexenderSokolov12moonmetamath3src4core24repair__optional__string(_p$11.evidence_rule) });
      _M0MPC15array5Array4pushGRP416AlexenderSokolov12moonmetamath3src4core11MMStepEventE(_p$12, { _0: "evidence", _1: _M0FP416AlexenderSokolov12moonmetamath3src4core7jstring(_p$11.evidence) });
      _M0MPC15array5Array4pushGRP416AlexenderSokolov12moonmetamath3src4core11MMStepEventE(_p$12, { _0: "rank", _1: _M0FP416AlexenderSokolov12moonmetamath3src4core7jnumber(_p$11.rank) });
      const _p$13 = _M0FP416AlexenderSokolov12moonmetamath3src4core7jobject(_p$12);
      _p$7.buf[_p$10] = _p$13;
      _tmp$2 = _p$10 + 1 | 0;
      continue;
    } else {
      break;
    }
  }
  const _p$10 = _p$7;
  _M0MPC15array5Array4pushGRP416AlexenderSokolov12moonmetamath3src4core11MMStepEventE(fields, { _0: "attempts", _1: new _M0DTPC14json4Json5Array(_p$10) });
}
function _M0FP416AlexenderSokolov12moonmetamath3src4core19session__view__json(v) {
  const _tmp = { _0: "target_label", _1: _M0FP416AlexenderSokolov12moonmetamath3src4core7jstring(v.target_label) };
  const _tmp$2 = { _0: "goal", _1: _M0FP416AlexenderSokolov12moonmetamath3src4core8jstrings(v.goal) };
  const _tmp$3 = { _0: "state", _1: _M0FP416AlexenderSokolov12moonmetamath3src4core7jstring(v.state) };
  const _tmp$4 = { _0: "mode", _1: _M0FP416AlexenderSokolov12moonmetamath3src4core7jstring(v.mode) };
  const _p = v.active_hypotheses;
  const _p$2 = _M0MPC15array5Array20unsafe__make__uninitGRP416AlexenderSokolov12moonmetamath3src4core11MMStepEventE(_p.len);
  const _p$3 = _p.len;
  const _p$4 = _p.buf;
  let _tmp$5 = 0;
  while (true) {
    const _p$5 = _tmp$5;
    if (_p$5 < _p$3) {
      const _p$6 = _p$4[_p$5];
      const _p$7 = _M0FP416AlexenderSokolov12moonmetamath3src4core7jobject(new _M0TPB5ArrayGUsRPC14json4JsonEE([{ _0: "label", _1: _M0FP416AlexenderSokolov12moonmetamath3src4core7jstring(_p$6._0) }, { _0: "expression", _1: _M0FP416AlexenderSokolov12moonmetamath3src4core8jstrings(_p$6._1) }], 2));
      _p$2.buf[_p$5] = _p$7;
      _tmp$5 = _p$5 + 1 | 0;
      continue;
    } else {
      break;
    }
  }
  const _p$5 = _p$2;
  const _tmp$6 = { _0: "active_hypotheses", _1: new _M0DTPC14json4Json5Array(_p$5) };
  const _tmp$7 = { _0: "successful_step_count", _1: _M0FP416AlexenderSokolov12moonmetamath3src4core7jnumber(v.successful_step_count) };
  const _p$6 = v.stack;
  const _p$7 = _M0MPC15array5Array20unsafe__make__uninitGRP416AlexenderSokolov12moonmetamath3src4core11MMStepEventE(_p$6.len);
  const _p$8 = _p$6.len;
  const _p$9 = _p$6.buf;
  let _tmp$8 = 0;
  while (true) {
    const _p$10 = _tmp$8;
    if (_p$10 < _p$8) {
      const _p$11 = _p$9[_p$10];
      const _p$12 = _M0FP416AlexenderSokolov12moonmetamath3src4core8jstrings(_p$11);
      _p$7.buf[_p$10] = _p$12;
      _tmp$8 = _p$10 + 1 | 0;
      continue;
    } else {
      break;
    }
  }
  const _p$10 = _p$7;
  return _M0FP416AlexenderSokolov12moonmetamath3src4core7jobject(new _M0TPB5ArrayGUsRPC14json4JsonEE([_tmp, _tmp$2, _tmp$3, _tmp$4, _tmp$6, _tmp$7, { _0: "stack", _1: new _M0DTPC14json4Json5Array(_p$10) }], 7));
}
function _M0FP416AlexenderSokolov12moonmetamath3src4core10view__json(session) {
  return _M0FP416AlexenderSokolov12moonmetamath3src4core19session__view__json(_M0FP416AlexenderSokolov12moonmetamath3src4core16inspect__session(session));
}
function _M0FP416AlexenderSokolov12moonmetamath3src4core18repair__view__json(id, repair) {
  let state;
  if (repair.session.state === "complete") {
    state = "candidate";
  } else {
    const _p = repair.stop_reason;
    state = _p === undefined ? "open" : "exhausted";
  }
  let summary;
  _L: {
    _L$2: {
      const _bind = repair.search;
      if (_bind === undefined) {
        const _bind$2 = repair.paired;
        if (_bind$2 === undefined) {
          summary = undefined;
        } else {
          break _L$2;
        }
      } else {
        break _L$2;
      }
      break _L;
    }
    summary = _M0FP416AlexenderSokolov12moonmetamath3src4core24summarize__repair__stack(repair.session);
  }
  let view;
  if (summary === undefined) {
    view = _M0FP416AlexenderSokolov12moonmetamath3src4core10view__json(repair.session);
  } else {
    const _Some = summary;
    const _summary = _Some;
    const _tmp = repair.session;
    const _p = _summary.entries;
    const _p$2 = _M0MPC15array5Array20unsafe__make__uninitGRP416AlexenderSokolov12moonmetamath3src4core11MMStepEventE(_p.len);
    const _p$3 = _p.len;
    const _p$4 = _p.buf;
    let _tmp$2 = 0;
    while (true) {
      const _p$5 = _tmp$2;
      if (_p$5 < _p$3) {
        const _p$6 = _p$4[_p$5];
        const _p$7 = _p$6.tokens;
        _p$2.buf[_p$5] = _p$7;
        _tmp$2 = _p$5 + 1 | 0;
        continue;
      } else {
        break;
      }
    }
    view = _M0FP416AlexenderSokolov12moonmetamath3src4core19session__view__json(_M0FP416AlexenderSokolov12moonmetamath3src4core29inspect__session__with__stack(_tmp, _p$2));
  }
  const fields = new _M0TPB5ArrayGUsRPC14json4JsonEE([{ _0: "repair_id", _1: _M0FP416AlexenderSokolov12moonmetamath3src4core7jstring(id) }, { _0: "view", _1: view }, { _0: "state", _1: _M0FP416AlexenderSokolov12moonmetamath3src4core7jstring(state) }, { _0: "next_round", _1: state === "open" ? _M0FP416AlexenderSokolov12moonmetamath3src4core7jnumber(repair.rounds + 1 | 0) : _M0DTPC14json4Json4Null__ }, { _0: "checkpoint", _1: _M0FP416AlexenderSokolov12moonmetamath3src4core21repair__optional__int(repair.checkpoint) }, { _0: "failure", _1: repair.failure }, { _0: "work_used", _1: _M0FP416AlexenderSokolov12moonmetamath3src4core7jnumber(repair.work) }, { _0: "work_limit", _1: _M0FP416AlexenderSokolov12moonmetamath3src4core7jnumber(1024) }, { _0: "stop_reason", _1: _M0FP416AlexenderSokolov12moonmetamath3src4core24repair__optional__string(repair.stop_reason) }], 9);
  const _bind = repair.search;
  if (_bind === undefined) {
  } else {
    const _Some = _bind;
    const _search = _Some;
    if (summary === undefined) {
    } else {
      const _Some$2 = summary;
      const _summary = _Some$2;
      _M0MPC15array5Array4pushGRP416AlexenderSokolov12moonmetamath3src4core11MMStepEventE(fields, { _0: "mode", _1: _M0FP416AlexenderSokolov12moonmetamath3src4core7jstring("search") });
      _M0MPC15array5Array4pushGRP416AlexenderSokolov12moonmetamath3src4core11MMStepEventE(fields, { _0: "round_limit", _1: _M0FP416AlexenderSokolov12moonmetamath3src4core7jnumber(4) });
      _M0MPC15array5Array4pushGRP416AlexenderSokolov12moonmetamath3src4core11MMStepEventE(fields, { _0: "current_stack", _1: _M0FP416AlexenderSokolov12moonmetamath3src4core19repair__stack__json(_summary) });
      _M0MPC15array5Array4pushGRP416AlexenderSokolov12moonmetamath3src4core11MMStepEventE(fields, { _0: "checkpoint_stack", _1: _M0MPC16option6Option10unwrap__orGRPC14json4JsonE(_M0MPC16option6Option3mapGRP416AlexenderSokolov12moonmetamath3src4core18RepairStackSummaryRPC14json4JsonE(_search.checkpoint_stack, _M0FP416AlexenderSokolov12moonmetamath3src4core19repair__stack__json), _M0DTPC14json4Json4Null__) });
      _M0MPC15array5Array4pushGRP416AlexenderSokolov12moonmetamath3src4core11MMStepEventE(fields, { _0: "finish_reason", _1: _M0FP416AlexenderSokolov12moonmetamath3src4core24repair__optional__string(_M0FP416AlexenderSokolov12moonmetamath3src4core22repair__finish__reason(repair.session)) });
      _M0MPC15array5Array4pushGRP416AlexenderSokolov12moonmetamath3src4core11MMStepEventE(fields, { _0: "selected_candidate", _1: _M0FP416AlexenderSokolov12moonmetamath3src4core21repair__optional__int(_search.selected_candidate) });
      const _p = _search.attempts;
      const _p$2 = _M0MPC15array5Array20unsafe__make__uninitGRP416AlexenderSokolov12moonmetamath3src4core11MMStepEventE(_p.len);
      const _p$3 = _p.len;
      const _p$4 = _p.buf;
      let _tmp = 0;
      while (true) {
        const _p$5 = _tmp;
        if (_p$5 < _p$3) {
          const _p$6 = _p$4[_p$5];
          const _p$7 = _M0FP416AlexenderSokolov12moonmetamath3src4core7jobject(_M0FP416AlexenderSokolov12moonmetamath3src4core23repair__attempt__fields(_p$6));
          _p$2.buf[_p$5] = _p$7;
          _tmp = _p$5 + 1 | 0;
          continue;
        } else {
          break;
        }
      }
      const _p$5 = _p$2;
      _M0MPC15array5Array4pushGRP416AlexenderSokolov12moonmetamath3src4core11MMStepEventE(fields, { _0: "attempts", _1: new _M0DTPC14json4Json5Array(_p$5) });
    }
  }
  const _bind$2 = repair.paired;
  if (_bind$2 === undefined) {
  } else {
    const _Some = _bind$2;
    const _paired = _Some;
    if (summary === undefined) {
    } else {
      const _Some$2 = summary;
      const _summary = _Some$2;
      _M0FP416AlexenderSokolov12moonmetamath3src4core22repair__paired__fields(fields, _paired, _summary, state === "open");
    }
  }
  return _M0FP416AlexenderSokolov12moonmetamath3src4core7jobject(fields);
}
function _M0FP416AlexenderSokolov12moonmetamath3src4core19declaration__prefix(db, target) {
  const lines = new _M0TPB5ArrayGsE(["$( Generated by MoonMetamath from a verified original declaration prefix. $)"], 1);
  const source_ids = new _M0TPB5ArrayGsE([], 0);
  let depth = 0;
  const _bind = db.statements;
  const _bind$2 = _bind.len;
  const _bind$3 = _bind.buf;
  let _tmp = 0;
  while (true) {
    const _ = _tmp;
    if (_ < _bind$2) {
      const decl = _bind$3[_];
      if (decl.order >= target.order) {
        break;
      }
      if (!_M0MPC15array5Array8containsGsE(source_ids, decl.source)) {
        _M0MPC15array5Array4pushGRP416AlexenderSokolov12moonmetamath3src4core11MMStepEventE(source_ids, decl.source);
      }
      let _tmp$2;
      if (decl.kind === "$p") {
        const _p = decl.status;
        const _p$2 = "verified";
        _tmp$2 = !(_p === _p$2);
      } else {
        _tmp$2 = false;
      }
      if (_tmp$2) {
        return new _M0DTPB6ResultGURPB5ArrayGsEiRPB5ArrayGsEERP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(_M0FP416AlexenderSokolov12moonmetamath3src4core12proof__error(target, "UnverifiedPrefix", "Export prefix contains an unverified theorem"));
      }
      if (decl.kind === "${") {
        depth = depth + 1 | 0;
        _M0MPC15array5Array4pushGRP416AlexenderSokolov12moonmetamath3src4core11MMStepEventE(lines, "${");
      } else {
        if (decl.kind === "$}") {
          depth = depth - 1 | 0;
          if (depth < 0) {
            return new _M0DTPB6ResultGURPB5ArrayGsEiRPB5ArrayGsEERP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(_M0FP416AlexenderSokolov12moonmetamath3src4core12proof__error(target, "InvalidExportContext", "Unbalanced prefix scope"));
          }
          _M0MPC15array5Array4pushGRP416AlexenderSokolov12moonmetamath3src4core11MMStepEventE(lines, "$}");
        } else {
          let prefix;
          const _p = decl.label;
          if (_p === "") {
            prefix = "";
          } else {
            prefix = `${decl.label} `;
          }
          const expr = _M0MPC15array5Array4joinGsE(decl.expression, _M0FP416AlexenderSokolov12moonmetamath3src4core19declaration__prefixN6recordS5611);
          if (decl.kind === "$p") {
            _M0MPC15array5Array4pushGRP416AlexenderSokolov12moonmetamath3src4core11MMStepEventE(lines, `${prefix}$p ${expr} $= ${_M0MPC15array5Array4joinGsE(decl.proof, _M0FP416AlexenderSokolov12moonmetamath3src4core19declaration__prefixN6recordS5612)} $.`);
          } else {
            _M0MPC15array5Array4pushGRP416AlexenderSokolov12moonmetamath3src4core11MMStepEventE(lines, `${prefix}${decl.kind} ${expr} $.`);
          }
        }
      }
      _tmp = _ + 1 | 0;
      continue;
    } else {
      break;
    }
  }
  if (!_M0MPC15array5Array8containsGsE(source_ids, target.source)) {
    _M0MPC15array5Array4pushGRP416AlexenderSokolov12moonmetamath3src4core11MMStepEventE(source_ids, target.source);
  }
  return new _M0DTPB6ResultGURPB5ArrayGsEiRPB5ArrayGsEERP416AlexenderSokolov12moonmetamath3src4core7MMErrorE2Ok({ _0: lines, _1: depth, _2: source_ids });
}
function _M0FP416AlexenderSokolov12moonmetamath3src4core20valid__export__label(label) {
  if (label === "") {
    return false;
  }
  let _tmp = 0;
  while (true) {
    const i = _tmp;
    if (i < label.length) {
      const ch = i >>> 0 < label.length ? label.charCodeAt(i) : $oob();
      if (!(ch >= 65 && ch <= 90 || (ch >= 97 && ch <= 122 || (ch >= 48 && ch <= 57 || (ch === 45 || (ch === 46 || ch === 95)))))) {
        return false;
      }
      _tmp = i + 1 | 0;
      continue;
    } else {
      break;
    }
  }
  return true;
}
function _M0FP416AlexenderSokolov12moonmetamath3src4core21export__normal__proof(session, new_label) {
  const _bind = session.db.statements;
  const _bind$2 = session.target_index;
  if (_bind$2 < 0 || _bind$2 >= _bind.len) {
    $panic();
  }
  const target = _bind.buf[_bind$2];
  const _p = session.mode;
  const _p$2 = "construct";
  if (!(_p === _p$2)) {
    return new _M0DTPB6ResultGRP416AlexenderSokolov12moonmetamath3src4core8MMExportRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(_M0FP416AlexenderSokolov12moonmetamath3src4core12proof__error(target, "UnsupportedExport", "Only manually constructed ApplyLabel sessions can be exported"));
  }
  const _p$3 = session.state;
  const _p$4 = "complete";
  if (!(_p$3 === _p$4)) {
    return new _M0DTPB6ResultGRP416AlexenderSokolov12moonmetamath3src4core8MMExportRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(_M0FP416AlexenderSokolov12moonmetamath3src4core12proof__error(target, "IncompleteSession", "Finish the proof before exporting"));
  }
  if (!_M0FP416AlexenderSokolov12moonmetamath3src4core20valid__export__label(new_label)) {
    return new _M0DTPB6ResultGRP416AlexenderSokolov12moonmetamath3src4core8MMExportRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(_M0FP416AlexenderSokolov12moonmetamath3src4core12proof__error(target, "InvalidExportLabel", "New label must use ASCII letters, digits, period, underscore, or hyphen"));
  }
  if (_M0MPB3Map8containsGsiE(session.db.labels, new_label)) {
    return new _M0DTPB6ResultGRP416AlexenderSokolov12moonmetamath3src4core8MMExportRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(_M0FP416AlexenderSokolov12moonmetamath3src4core12proof__error(target, "DuplicateExportLabel", "New label already exists"));
  }
  const _bind$3 = session.db.statements;
  const _bind$4 = _bind$3.len;
  const _bind$5 = _bind$3.buf;
  let _tmp = 0;
  while (true) {
    const _ = _tmp;
    if (_ < _bind$4) {
      const decl = _bind$5[_];
      if ((decl.kind === "$c" || decl.kind === "$v") && _M0MPC15array5Array8containsGsE(decl.expression, new_label)) {
        return new _M0DTPB6ResultGRP416AlexenderSokolov12moonmetamath3src4core8MMExportRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(_M0FP416AlexenderSokolov12moonmetamath3src4core12proof__error(target, "DuplicateExportLabel", "New label conflicts with a mathematical symbol"));
      }
      _tmp = _ + 1 | 0;
      continue;
    } else {
      break;
    }
  }
  const _bind$6 = _M0FP416AlexenderSokolov12moonmetamath3src4core19declaration__prefix(session.db, target);
  let _bind$7;
  if (_bind$6.$tag === 1) {
    const _Ok = _bind$6;
    _bind$7 = _Ok._0;
  } else {
    const _Err = _bind$6;
    const _e = _Err._0;
    return new _M0DTPB6ResultGRP416AlexenderSokolov12moonmetamath3src4core8MMExportRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(_e);
  }
  const _lines = _bind$7._0;
  const _depth_at_target = _bind$7._1;
  const _source_ids = _bind$7._2;
  let depth = _depth_at_target;
  _M0MPC15array5Array4pushGRP416AlexenderSokolov12moonmetamath3src4core11MMStepEventE(_lines, `${new_label} $p ${_M0MPC15array5Array4joinGsE(target.expression, _M0FP416AlexenderSokolov12moonmetamath3src4core21export__normal__proofN6recordS5630)} $= ${_M0MPC15array5Array4joinGsE(session.labels, _M0FP416AlexenderSokolov12moonmetamath3src4core21export__normal__proofN6recordS5631)} $.`);
  while (true) {
    if (depth > 0) {
      _M0MPC15array5Array4pushGRP416AlexenderSokolov12moonmetamath3src4core11MMStepEventE(_lines, "$}");
      depth = depth - 1 | 0;
      continue;
    } else {
      break;
    }
  }
  return new _M0DTPB6ResultGRP416AlexenderSokolov12moonmetamath3src4core8MMExportRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE2Ok(new _M0TP416AlexenderSokolov12moonmetamath3src4core8MMExport(`${_M0MPC15array5Array4joinGsE(_lines, _M0FP416AlexenderSokolov12moonmetamath3src4core21export__normal__proofN6recordS5632)}\n`, new_label, _source_ids));
}
function _M0FP416AlexenderSokolov12moonmetamath3src4core10field__int(value, key) {
  _L: {
    const _bind = _M0FP416AlexenderSokolov12moonmetamath3src4core11json__field(value, key);
    if (_bind === undefined) {
      break _L;
    } else {
      const _Some = _bind;
      const _x = _Some;
      if (_x.$tag === 3) {
        const _Number = _x;
        const _n = _Number._0;
        if (_n >= 0 && (_n <= 2147483647 && _M0MPC16double6Double7to__int(_n) + 0 === _n)) {
          return new _M0DTPB6ResultGiRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE2Ok(_M0MPC16double6Double7to__int(_n));
        } else {
          break _L;
        }
      } else {
        break _L;
      }
    }
  }
  return new _M0DTPB6ResultGiRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(_M0FP416AlexenderSokolov12moonmetamath3src4core11wire__error("InputError", `Expected nonnegative integer field: ${key}`));
}
function _M0FP416AlexenderSokolov12moonmetamath3src4core21exact__summary__stack(summary) {
  if (summary === undefined) {
    return undefined;
  } else {
    const _Some = summary;
    const _value = _Some;
    if (_value.depth === _value.entries.len) {
      const _p = _value.entries;
      let _tmp;
      let _p$2;
      _L: {
        _L$2: {
          const _p$3 = _p.len;
          const _p$4 = _p.buf;
          let _tmp$2 = 0;
          while (true) {
            const _p$5 = _tmp$2;
            if (_p$5 < _p$3) {
              const _p$6 = _p$4[_p$5];
              if (!!_p$6.truncated) {
                _p$2 = false;
                break _L$2;
              }
              _tmp$2 = _p$5 + 1 | 0;
              continue;
            } else {
              break;
            }
          }
          _tmp = true;
          break _L;
        }
        _tmp = _p$2;
      }
      if (_tmp) {
        const _p$3 = _value.entries;
        const _p$4 = _M0MPC15array5Array20unsafe__make__uninitGRP416AlexenderSokolov12moonmetamath3src4core11MMStepEventE(_p$3.len);
        const _p$5 = _p$3.len;
        const _p$6 = _p$3.buf;
        let _tmp$2 = 0;
        while (true) {
          const _p$7 = _tmp$2;
          if (_p$7 < _p$5) {
            const _p$8 = _p$6[_p$7];
            const _p$9 = _p$8.tokens;
            _p$4.buf[_p$7] = _p$9;
            _tmp$2 = _p$7 + 1 | 0;
            continue;
          } else {
            break;
          }
        }
        return _p$4;
      } else {
        return undefined;
      }
    } else {
      return undefined;
    }
  }
}
function _M0FP416AlexenderSokolov12moonmetamath3src4core17count__goal__rule(search, rule) {
  _M0MPB3Map3setGsbE(search.inspected, rule.decl.label, true);
  search.rule_checks = search.rule_checks + 1 | 0;
}
function _M0FP416AlexenderSokolov12moonmetamath3src4core13goal__binding(subst, variable) {
  const _p = subst.len;
  const _p$2 = subst.buf;
  let _tmp;
  let _tmp$2 = 0;
  while (true) {
    const _p$3 = _tmp$2;
    if (_p$3 < _p) {
      const _p$4 = _p$2[_p$3];
      if (_p$4._0 === variable) {
        _tmp = _p$3;
        break;
      }
      _tmp$2 = _p$3 + 1 | 0;
      continue;
    } else {
      _tmp = undefined;
      break;
    }
  }
  return _M0MPC16option6Option3mapGiRPB5ArrayGsEE(_tmp, (i) => {
    if (i < 0 || i >= subst.len) {
      $panic();
    }
    return subst.buf[i]._1;
  });
}
function _M0FP416AlexenderSokolov12moonmetamath3src4core14goal__disjoint(search, rule, subst) {
  const _bind = rule.decl.disjoint;
  const _bind$2 = _bind.len;
  const _bind$3 = _bind.buf;
  let _tmp = 0;
  while (true) {
    const _ = _tmp;
    if (_ < _bind$2) {
      const pair = _bind$3[_];
      const left = _M0MPC16option6Option10unwrap__orGRPC14json4JsonE(_M0FP416AlexenderSokolov12moonmetamath3src4core13goal__binding(subst, pair._0), new _M0TPB5ArrayGsE([], 0));
      const right = _M0MPC16option6Option10unwrap__orGRPC14json4JsonE(_M0FP416AlexenderSokolov12moonmetamath3src4core13goal__binding(subst, pair._1), new _M0TPB5ArrayGsE([], 0));
      const _bind$4 = _M0FP416AlexenderSokolov12moonmetamath3src4core15expr__variables(left, search.target.active_variables);
      const _bind$5 = _bind$4.len;
      const _bind$6 = _bind$4.buf;
      let _tmp$2 = 0;
      while (true) {
        const _$2 = _tmp$2;
        if (_$2 < _bind$5) {
          const x = _bind$6[_$2];
          const _bind$7 = _M0FP416AlexenderSokolov12moonmetamath3src4core15expr__variables(right, search.target.active_variables);
          const _bind$8 = _bind$7.len;
          const _bind$9 = _bind$7.buf;
          let _tmp$3 = 0;
          while (true) {
            const _$3 = _tmp$3;
            if (_$3 < _bind$8) {
              const y = _bind$9[_$3];
              if (x === y || !_M0FP416AlexenderSokolov12moonmetamath3src4core13has__disjoint(search.target.active_disjoint, x, y)) {
                return false;
              }
              _tmp$3 = _$3 + 1 | 0;
              continue;
            } else {
              break;
            }
          }
          _tmp$2 = _$2 + 1 | 0;
          continue;
        } else {
          break;
        }
      }
      _tmp = _ + 1 | 0;
      continue;
    } else {
      break;
    }
  }
  return true;
}
function _M0FP416AlexenderSokolov12moonmetamath3src4core20balanced__goal__body(body) {
  const pending = new _M0TPB5ArrayGsE([], 0);
  const _bind = body.len;
  const _bind$2 = body.buf;
  let _tmp = 0;
  while (true) {
    const _ = _tmp;
    if (_ < _bind) {
      const token = _bind$2[_];
      _L: {
        _L$2: {
          switch (token) {
            case "(": {
              _M0MPC15array5Array4pushGRP416AlexenderSokolov12moonmetamath3src4core11MMStepEventE(pending, ")");
              break;
            }
            case "[": {
              _M0MPC15array5Array4pushGRP416AlexenderSokolov12moonmetamath3src4core11MMStepEventE(pending, "]");
              break;
            }
            case "{": {
              _M0MPC15array5Array4pushGRP416AlexenderSokolov12moonmetamath3src4core11MMStepEventE(pending, "}");
              break;
            }
            case ")": {
              break _L$2;
            }
            case "]": {
              break _L$2;
            }
            case "}": {
              break _L$2;
            }
          }
          break _L;
        }
        if (_M0IP016_24default__implPB2Eq10not__equalGOsE(_M0MPC15array5Array3popGUsRPB5ArrayGsEEE(pending), token)) {
          return false;
        }
      }
      _tmp = _ + 1 | 0;
      continue;
    } else {
      break;
    }
  }
  return pending.len === 0;
}
function _M0FP416AlexenderSokolov12moonmetamath3src4core14grammar__shape(search, typecode, body) {
  const _p = search.active;
  let _tmp;
  let _p$2;
  _L: {
    _L$2: {
      const _p$3 = _p.len;
      const _p$4 = _p.buf;
      let _tmp$2 = 0;
      while (true) {
        const _p$5 = _tmp$2;
        if (_p$5 < _p$3) {
          const _p$6 = _p$4[_p$5];
          let _tmp$3;
          if (_p$6.kind === "$f") {
            let _tmp$4;
            const _p$7 = _p$6.expression;
            if (0 >= _p$7.len) {
              $panic();
            }
            if (_p$7.buf[0] === typecode) {
              const _p$8 = _p$6.expression;
              const _p$9 = _p$8.len;
              const _p$10 = 1 > _p$9 ? _p$9 : 1;
              _tmp$4 = _M0IPC15array9ArrayViewPB2Eq5equalGsE(new _M0TPB9ArrayViewGsE(_p$8.buf, _p$10, _p$9), new _M0TPB9ArrayViewGsE(body.buf, 0, body.len));
            } else {
              _tmp$4 = false;
            }
            _tmp$3 = _tmp$4;
          } else {
            _tmp$3 = false;
          }
          if (_tmp$3) {
            _p$2 = true;
            break _L$2;
          }
          _tmp$2 = _p$5 + 1 | 0;
          continue;
        } else {
          break;
        }
      }
      _tmp = false;
      break _L;
    }
    _tmp = _p$2;
  }
  if (_tmp) {
    return true;
  }
  const rules = _M0MPC16option6Option10unwrap__orGRPC14json4JsonE(_M0MPB3Map3getGsRPB5ArrayGRP416AlexenderSokolov12moonmetamath3src4core8GoalRuleEE(search.grammars, typecode), new _M0TPB5ArrayGRP416AlexenderSokolov12moonmetamath3src4core8GoalRuleE([], 0));
  const _p$3 = rules.len;
  const _p$4 = rules.buf;
  let _tmp$2 = 0;
  while (true) {
    const _p$5 = _tmp$2;
    if (_p$5 < _p$3) {
      const _p$6 = _p$4[_p$5];
      let _tmp$3;
      let _p$7;
      _L$2: {
        _L$3: {
          const _p$8 = _p$6.decl.expression;
          if (_p$8.len === 1) {
            _p$7 = body.len === 0;
            break _L$3;
          }
          if (1 >= _p$8.len) {
            $panic();
          }
          const _p$9 = _p$8.buf[1];
          const _p$10 = _p$8.len - 1 | 0;
          if (_p$10 < 0 || _p$10 >= _p$8.len) {
            $panic();
          }
          const _p$11 = _p$8.buf[_p$10];
          const _p$12 = _p$6.variables;
          let _p$13;
          let _p$14;
          _L$4: {
            _L$5: {
              const _p$15 = _p$12.len;
              const _p$16 = _p$12.buf;
              let _tmp$4 = 0;
              while (true) {
                const _p$17 = _tmp$4;
                if (_p$17 < _p$15) {
                  const _p$18 = _p$16[_p$17];
                  if (_p$18._0 === _p$9) {
                    _p$14 = true;
                    break _L$5;
                  }
                  _tmp$4 = _p$17 + 1 | 0;
                  continue;
                } else {
                  break;
                }
              }
              _p$13 = false;
              break _L$4;
            }
            _p$13 = _p$14;
          }
          const _p$15 = _p$6.variables;
          let _p$16;
          let _p$17;
          _L$5: {
            _L$6: {
              const _p$18 = _p$15.len;
              const _p$19 = _p$15.buf;
              let _tmp$4 = 0;
              while (true) {
                const _p$20 = _tmp$4;
                if (_p$20 < _p$18) {
                  const _p$21 = _p$19[_p$20];
                  if (_p$21._0 === _p$11) {
                    _p$17 = true;
                    break _L$6;
                  }
                  _tmp$4 = _p$20 + 1 | 0;
                  continue;
                } else {
                  break;
                }
              }
              _p$16 = false;
              break _L$5;
            }
            _p$16 = _p$17;
          }
          let _tmp$4;
          if (_p$13) {
            _tmp$4 = true;
          } else {
            let _tmp$5;
            if (!(body.len === 0)) {
              if (0 >= body.len) {
                $panic();
              }
              _tmp$5 = body.buf[0] === _p$9;
            } else {
              _tmp$5 = false;
            }
            _tmp$4 = _tmp$5;
          }
          if (_tmp$4) {
            let _tmp$5;
            let _tmp$6;
            if (_p$16) {
              _tmp$6 = true;
            } else {
              let _tmp$7;
              if (!(body.len === 0)) {
                const _p$18 = body.len - 1 | 0;
                if (_p$18 < 0 || _p$18 >= body.len) {
                  $panic();
                }
                _tmp$7 = body.buf[_p$18] === _p$11;
              } else {
                _tmp$7 = false;
              }
              _tmp$6 = _tmp$7;
            }
            if (_tmp$6) {
              const _p$18 = _p$6.anchors;
              const _p$19 = _p$18.len;
              const _p$20 = 1 > _p$19 ? _p$19 : 1;
              const _p$21 = new _M0TPB9ArrayViewGsE(_p$18.buf, _p$20, _p$19);
              let _tmp$7;
              let _p$22;
              _L$6: {
                _L$7: {
                  const _p$23 = _p$21.end - _p$21.start | 0;
                  let _tmp$8 = 0;
                  while (true) {
                    const _p$24 = _tmp$8;
                    if (_p$24 < _p$23) {
                      const _p$25 = _p$21.buf[_p$21.start + _p$24 | 0];
                      if (!_M0MPC15array5Array8containsGsE(body, _p$25)) {
                        _p$22 = false;
                        break _L$7;
                      }
                      _tmp$8 = _p$24 + 1 | 0;
                      continue;
                    } else {
                      break;
                    }
                  }
                  _tmp$7 = true;
                  break _L$6;
                }
                _tmp$7 = _p$22;
              }
              _tmp$5 = _tmp$7;
            } else {
              _tmp$5 = false;
            }
            _tmp$3 = _tmp$5;
          } else {
            _tmp$3 = false;
          }
          break _L$2;
        }
        _tmp$3 = _p$7;
      }
      if (_tmp$3) {
        return true;
      }
      _tmp$2 = _p$5 + 1 | 0;
      continue;
    } else {
      break;
    }
  }
  return false;
}
function _M0FP416AlexenderSokolov12moonmetamath3src4core19match__goal_2einnerN4walkS5727(_env, pi, vi) {
  const bindings = _env._6;
  const typed = _env._5;
  const rule = _env._4;
  const found = _env._3;
  const search = _env._2;
  const pattern = _env._1;
  const value = _env._0;
  if (found.len >= 4 || search.matches >= 131072) {
    return undefined;
  }
  search.matches = search.matches + 1 | 0;
  if (pi === pattern.len) {
    if (vi === value.len) {
      _M0MPC15array5Array4pushGRP416AlexenderSokolov12moonmetamath3src4core11MMStepEventE(found, _M0MPC15array5Array4copyGRP416AlexenderSokolov12moonmetamath3src4core11MMStepEventE(bindings));
    }
    return undefined;
  }
  if (pi < 0 || pi >= pattern.len) {
    $panic();
  }
  const token = pattern.buf[pi];
  const _p = rule.variables;
  const _p$2 = _p.len;
  const _p$3 = _p.buf;
  let variable;
  let _tmp = 0;
  while (true) {
    const _p$4 = _tmp;
    if (_p$4 < _p$2) {
      const _p$5 = _p$3[_p$4];
      if (_p$5._0 === token) {
        variable = _p$4;
        break;
      }
      _tmp = _p$4 + 1 | 0;
      continue;
    } else {
      variable = undefined;
      break;
    }
  }
  _L: {
    _L$2: {
      if (pi === 0) {
        break _L$2;
      } else {
        if (variable === undefined) {
          break _L$2;
        }
      }
      break _L;
    }
    let _tmp$2;
    if (vi < value.len) {
      if (vi < 0 || vi >= value.len) {
        $panic();
      }
      _tmp$2 = value.buf[vi] === token;
    } else {
      _tmp$2 = false;
    }
    if (_tmp$2) {
      _M0FP416AlexenderSokolov12moonmetamath3src4core19match__goal_2einnerN4walkS5727(_env, pi + 1 | 0, vi + 1 | 0);
    }
    return undefined;
  }
  const _bind = rule.variables;
  let _bind$2;
  if (variable === undefined) {
    _bind$2 = $panic();
  } else {
    const _p$4 = variable;
    _bind$2 = _p$4;
  }
  if (_bind$2 < 0 || _bind$2 >= _bind.len) {
    $panic();
  }
  const typecode = _bind.buf[_bind$2]._1;
  const has_grammar = typed && (typecode === "wff" && _M0MPB3Map8containsGsRPB5ArrayGRP416AlexenderSokolov12moonmetamath3src4core8GoalRuleEE(search.grammars, typecode));
  const _bind$3 = _M0FP416AlexenderSokolov12moonmetamath3src4core13goal__binding(bindings, token);
  if (_bind$3 === undefined) {
  } else {
    const _Some = _bind$3;
    const _bound = _Some;
    const end = vi + _bound.len | 0;
    let _tmp$2;
    if (end <= value.len) {
      const _bind$4 = value.len;
      const _bind$5 = vi < 0 ? 0 : vi > _bind$4 ? _bind$4 : vi;
      const _bind$6 = end < 0 ? 0 : end > _bind$4 ? _bind$4 : end;
      _tmp$2 = _M0IPC15array9ArrayViewPB2Eq5equalGsE(new _M0TPB9ArrayViewGsE(value.buf, _bind$5, _bind$6 > _bind$5 ? _bind$6 : _bind$5), new _M0TPB9ArrayViewGsE(_bound.buf, 0, _bound.len));
    } else {
      _tmp$2 = false;
    }
    if (_tmp$2) {
      _M0FP416AlexenderSokolov12moonmetamath3src4core19match__goal_2einnerN4walkS5727(_env, pi + 1 | 0, end);
    }
    return undefined;
  }
  const first = (pi + 1 | 0) === pattern.len ? value.len : vi + 1 | 0;
  const _bind$4 = value.len;
  let _tmp$2 = first;
  let _tmp$3 = first <= _bind$4;
  while (true) {
    const end = _tmp$2;
    const _more = _tmp$3;
    if (_more) {
      _L$2: {
        let _tmp$4;
        if ((pi + 1 | 0) < pattern.len) {
          let _tmp$5;
          const _p$4 = rule.variables;
          let _tmp$6;
          let _p$5;
          _L$3: {
            _L$4: {
              const _p$6 = _p$4.len;
              const _p$7 = _p$4.buf;
              let _tmp$7 = 0;
              while (true) {
                const _p$8 = _tmp$7;
                if (_p$8 < _p$6) {
                  const _p$9 = _p$7[_p$8];
                  const _tmp$8 = _p$9._0;
                  const _p$10 = pi + 1 | 0;
                  if (_p$10 < 0 || _p$10 >= pattern.len) {
                    $panic();
                  }
                  if (_tmp$8 === pattern.buf[_p$10]) {
                    _p$5 = true;
                    break _L$4;
                  }
                  _tmp$7 = _p$8 + 1 | 0;
                  continue;
                } else {
                  break;
                }
              }
              _tmp$6 = false;
              break _L$3;
            }
            _tmp$6 = _p$5;
          }
          if (!_tmp$6) {
            let _tmp$7;
            if (end === value.len) {
              _tmp$7 = true;
            } else {
              if (end < 0 || end >= value.len) {
                $panic();
              }
              const _p$6 = value.buf[end];
              const _bind$5 = pi + 1 | 0;
              if (_bind$5 < 0 || _bind$5 >= pattern.len) {
                $panic();
              }
              const _p$7 = pattern.buf[_bind$5];
              _tmp$7 = !(_p$6 === _p$7);
            }
            _tmp$5 = _tmp$7;
          } else {
            _tmp$5 = false;
          }
          _tmp$4 = _tmp$5;
        } else {
          _tmp$4 = false;
        }
        if (_tmp$4) {
          break _L$2;
        }
        const _bind$5 = value.len;
        const _bind$6 = vi < 0 ? 0 : vi > _bind$5 ? _bind$5 : vi;
        const _bind$7 = end < 0 ? 0 : end > _bind$5 ? _bind$5 : end;
        const body = _M0MPC15array9ArrayView9to__ownedGsE(new _M0TPB9ArrayViewGsE(value.buf, _bind$6, _bind$7 > _bind$6 ? _bind$7 : _bind$6));
        if (has_grammar && (!_M0FP416AlexenderSokolov12moonmetamath3src4core14grammar__shape(search, typecode, body) || typecode === "wff" && !_M0FP416AlexenderSokolov12moonmetamath3src4core20balanced__goal__body(body))) {
          break _L$2;
        }
        _M0MPC15array5Array4pushGRP416AlexenderSokolov12moonmetamath3src4core11MMStepEventE(bindings, { _0: token, _1: body });
        _M0FP416AlexenderSokolov12moonmetamath3src4core19match__goal_2einnerN4walkS5727(_env, pi + 1 | 0, end);
        _M0MPC15array5Array3popGUsRPB5ArrayGsEEE(bindings);
        if (found.len >= 4 || search.matches >= 131072) {
          break;
        }
        break _L$2;
      }
      _tmp$2 = end + 1 | 0;
      _tmp$3 = end < _bind$4;
      continue;
    } else {
      break;
    }
  }
  if (first > vi && (found.len < 4 && (!has_grammar || _M0FP416AlexenderSokolov12moonmetamath3src4core14grammar__shape(search, typecode, new _M0TPB5ArrayGsE([], 0))))) {
    _M0MPC15array5Array4pushGRP416AlexenderSokolov12moonmetamath3src4core11MMStepEventE(bindings, { _0: token, _1: new _M0TPB5ArrayGsE([], 0) });
    _M0FP416AlexenderSokolov12moonmetamath3src4core19match__goal_2einnerN4walkS5727(_env, pi + 1 | 0, vi);
    _M0MPC15array5Array3popGUsRPB5ArrayGsEEE(bindings);
    return;
  } else {
    return;
  }
}
function _M0FP416AlexenderSokolov12moonmetamath3src4core19match__goal_2einner(search, rule, pattern, value, subst, typed) {
  const found = new _M0TPB5ArrayGRPB5ArrayGUsRPB5ArrayGsEEEE([], 0);
  const bindings = _M0MPC15array5Array4copyGRP416AlexenderSokolov12moonmetamath3src4core11MMStepEventE(subst);
  const _env = { _0: value, _1: pattern, _2: search, _3: found, _4: rule, _5: typed, _6: bindings };
  _M0FP416AlexenderSokolov12moonmetamath3src4core19match__goal_2einnerN4walkS5727(_env, 0, 0);
  return found;
}
function _M0FP416AlexenderSokolov12moonmetamath3src4core26goal__definition__bindings(search, owner, pattern, hole, subst) {
  const result = new _M0TPB5ArrayGRPB5ArrayGsEE([], 0);
  const _bind = _M0MPC15array5Array6searchGsE(pattern, hole);
  if (_bind === undefined) {
    return result;
  } else {
    const _Some = _bind;
    const _position = _Some;
    const prefix = new _M0TPB5ArrayGsE([], 0);
    const suffix = new _M0TPB5ArrayGsE([], 0);
    const _bind$2 = pattern.len;
    const _bind$3 = pattern.buf;
    let _tmp = 0;
    while (true) {
      const i = _tmp;
      if (i < _bind$2) {
        const token = _bind$3[i];
        _L: {
          if (i === _position) {
            break _L;
          }
          const part = i < _position ? prefix : suffix;
          const _p = owner.variables;
          let _tmp$2;
          let _p$2;
          _L$2: {
            _L$3: {
              const _p$3 = _p.len;
              const _p$4 = _p.buf;
              let _tmp$3 = 0;
              while (true) {
                const _p$5 = _tmp$3;
                if (_p$5 < _p$3) {
                  const _p$6 = _p$4[_p$5];
                  if (_p$6._0 === token) {
                    _p$2 = true;
                    break _L$3;
                  }
                  _tmp$3 = _p$5 + 1 | 0;
                  continue;
                } else {
                  break;
                }
              }
              _tmp$2 = false;
              break _L$2;
            }
            _tmp$2 = _p$2;
          }
          if (_tmp$2) {
            const _bind$4 = _M0FP416AlexenderSokolov12moonmetamath3src4core13goal__binding(subst, token);
            if (_bind$4 === undefined) {
              return result;
            } else {
              const _Some$2 = _bind$4;
              const _value = _Some$2;
              _M0MPC15array5Array6appendGRP416AlexenderSokolov12moonmetamath3src4core8GoalRuleE(part, new _M0TPB9ArrayViewGsE(_value.buf, 0, _value.len));
            }
          } else {
            _M0MPC15array5Array4pushGRP416AlexenderSokolov12moonmetamath3src4core11MMStepEventE(part, token);
          }
          break _L;
        }
        _tmp = i + 1 | 0;
        continue;
      } else {
        break;
      }
    }
    if (!_M0MPC15array5Array8containsGsE(prefix, "<->") && (!_M0MPC15array5Array8containsGsE(suffix, "<->") && !_M0MPC15array5Array8containsGsE(prefix, ":"))) {
      return result;
    }
    if ((prefix.len + suffix.len | 0) <= 4) {
      return result;
    }
    const key = `${_M0MPC14json4Json17stringify_2einner(_M0FP416AlexenderSokolov12moonmetamath3src4core8jstrings(prefix), false, 0, undefined)}:${_M0MPC14json4Json17stringify_2einner(_M0FP416AlexenderSokolov12moonmetamath3src4core8jstrings(suffix), false, 0, undefined)}`;
    const _bind$4 = _M0MPB3Map3getGsRPB5ArrayGRPB5ArrayGsEEE(search.definitions, key);
    if (_bind$4 === undefined) {
    } else {
      const _Some$2 = _bind$4;
      const _previous = _Some$2;
      return _previous;
    }
    const anchor = _M0MPC15array5Array8containsGsE(prefix, ":") ? ":" : "<->";
    const forward = _M0MPC15array5Array8containsGsE(prefix, anchor);
    let tried = 0;
    const _bind$5 = search.rules;
    const _bind$6 = _bind$5.len;
    const _bind$7 = _bind$5.buf;
    let _tmp$2 = 0;
    while (true) {
      const _ = _tmp$2;
      if (_ < _bind$6) {
        const rule = _bind$7[_];
        _L: {
          if (result.len === 3 || (tried === 24 || (search.rule_checks >= 16384 || search.matches >= 131072))) {
            break;
          }
          const expression = rule.decl.expression;
          let _tmp$3;
          if (!rule.syntax) {
            _tmp$3 = true;
          } else {
            let _tmp$4;
            if (0 >= expression.len) {
              $panic();
            }
            const _p = expression.buf[0];
            if (0 >= prefix.len) {
              $panic();
            }
            const _p$2 = prefix.buf[0];
            if (!(_p === _p$2)) {
              _tmp$4 = true;
            } else {
              _tmp$4 = !_M0MPC15array5Array8containsGsE(expression, anchor);
            }
            _tmp$3 = _tmp$4;
          }
          if (_tmp$3) {
            break _L;
          }
          let _tmp$4;
          if (anchor === "<->") {
            const _p = rule.decl.kind;
            const _p$2 = "$a";
            _tmp$4 = !(_p === _p$2);
          } else {
            _tmp$4 = false;
          }
          if (_tmp$4) {
            break _L;
          }
          const _p = _M0MPC15array5Array6searchGsE(expression, anchor);
          let split;
          if (_p === undefined) {
            split = $panic();
          } else {
            const _p$2 = _p;
            split = _p$2;
          }
          let actual;
          if (forward) {
            actual = prefix;
          } else {
            if (0 >= prefix.len) {
              $panic();
            }
            const part = new _M0TPB5ArrayGsE([prefix.buf[0]], 1);
            _M0MPC15array5Array6appendGRP416AlexenderSokolov12moonmetamath3src4core8GoalRuleE(part, new _M0TPB9ArrayViewGsE(suffix.buf, 0, suffix.len));
            actual = part;
          }
          const _bind$8 = split + 1 | 0;
          const _bind$9 = expression.len;
          let _tmp$5 = _bind$8;
          while (true) {
            const cut = _tmp$5;
            if (cut < _bind$9) {
              _L$2: {
                if (result.len === 3 || (tried === 24 || (search.rule_checks >= 16384 || search.matches >= 131072))) {
                  break;
                }
                if (anchor === "<->" && cut !== (split + 1 | 0)) {
                  break;
                }
                let fixed;
                if (forward) {
                  const _bind$10 = expression.len;
                  const _bind$11 = cut < 0 ? 0 : cut > _bind$10 ? _bind$10 : cut;
                  fixed = _M0MPC15array9ArrayView9to__ownedGsE(new _M0TPB9ArrayViewGsE(expression.buf, 0, _bind$11));
                } else {
                  if (0 >= expression.len) {
                    $panic();
                  }
                  const part = new _M0TPB5ArrayGsE([expression.buf[0]], 1);
                  const _bind$10 = expression.len;
                  const _bind$11 = split < 0 ? 0 : split > _bind$10 ? _bind$10 : split;
                  _M0MPC15array5Array6appendGRP416AlexenderSokolov12moonmetamath3src4core8GoalRuleE(part, new _M0TPB9ArrayViewGsE(expression.buf, _bind$11, _bind$10));
                  fixed = part;
                }
                let _tmp$6;
                let _p$2;
                _L$3: {
                  _L$4: {
                    const _p$3 = fixed.len;
                    const _p$4 = fixed.buf;
                    let _tmp$7 = 0;
                    while (true) {
                      const _p$5 = _tmp$7;
                      if (_p$5 < _p$3) {
                        const _p$6 = _p$4[_p$5];
                        let _tmp$8;
                        const _p$7 = rule.variables;
                        let _tmp$9;
                        let _p$8;
                        _L$5: {
                          _L$6: {
                            const _p$9 = _p$7.len;
                            const _p$10 = _p$7.buf;
                            let _tmp$10 = 0;
                            while (true) {
                              const _p$11 = _tmp$10;
                              if (_p$11 < _p$9) {
                                const _p$12 = _p$10[_p$11];
                                if (_p$12._0 === _p$6) {
                                  _p$8 = true;
                                  break _L$6;
                                }
                                _tmp$10 = _p$11 + 1 | 0;
                                continue;
                              } else {
                                break;
                              }
                            }
                            _tmp$9 = false;
                            break _L$5;
                          }
                          _tmp$9 = _p$8;
                        }
                        if (!_tmp$9) {
                          _tmp$8 = !_M0MPC15array5Array8containsGsE(actual, _p$6);
                        } else {
                          _tmp$8 = false;
                        }
                        if (_tmp$8) {
                          _p$2 = true;
                          break _L$4;
                        }
                        _tmp$7 = _p$5 + 1 | 0;
                        continue;
                      } else {
                        break;
                      }
                    }
                    _tmp$6 = false;
                    break _L$3;
                  }
                  _tmp$6 = _p$2;
                }
                if (_tmp$6) {
                  break _L$2;
                }
                let _tmp$7;
                if (fixed.len < 4) {
                  _tmp$7 = true;
                } else {
                  let _tmp$8;
                  let _p$3;
                  _L$4: {
                    _L$5: {
                      const _p$4 = fixed.len;
                      const _p$5 = fixed.buf;
                      let _tmp$9 = 0;
                      while (true) {
                        const _p$6 = _tmp$9;
                        if (_p$6 < _p$4) {
                          const _p$7 = _p$5[_p$6];
                          let _tmp$10;
                          if (_p$7 === anchor) {
                            _tmp$10 = true;
                          } else {
                            let _tmp$11;
                            if (0 >= expression.len) {
                              $panic();
                            }
                            if (_p$7 === expression.buf[0]) {
                              _tmp$11 = true;
                            } else {
                              let _tmp$12;
                              if (_p$7 === "(") {
                                _tmp$12 = true;
                              } else {
                                let _tmp$13;
                                if (_p$7 === ")") {
                                  _tmp$13 = true;
                                } else {
                                  const _p$8 = rule.variables;
                                  let _tmp$14;
                                  let _p$9;
                                  _L$6: {
                                    _L$7: {
                                      const _p$10 = _p$8.len;
                                      const _p$11 = _p$8.buf;
                                      let _tmp$15 = 0;
                                      while (true) {
                                        const _p$12 = _tmp$15;
                                        if (_p$12 < _p$10) {
                                          const _p$13 = _p$11[_p$12];
                                          if (_p$13._0 === _p$7) {
                                            _p$9 = true;
                                            break _L$7;
                                          }
                                          _tmp$15 = _p$12 + 1 | 0;
                                          continue;
                                        } else {
                                          break;
                                        }
                                      }
                                      _tmp$14 = false;
                                      break _L$6;
                                    }
                                    _tmp$14 = _p$9;
                                  }
                                  _tmp$13 = _tmp$14;
                                }
                                _tmp$12 = _tmp$13;
                              }
                              _tmp$11 = _tmp$12;
                            }
                            _tmp$10 = _tmp$11;
                          }
                          if (!_tmp$10) {
                            _p$3 = false;
                            break _L$5;
                          }
                          _tmp$9 = _p$6 + 1 | 0;
                          continue;
                        } else {
                          break;
                        }
                      }
                      _tmp$8 = true;
                      break _L$4;
                    }
                    _tmp$8 = _p$3;
                  }
                  _tmp$7 = _tmp$8;
                }
                if (_tmp$7) {
                  break _L$2;
                }
                tried = tried + 1 | 0;
                _M0FP416AlexenderSokolov12moonmetamath3src4core17count__goal__rule(search, rule);
                const _bind$10 = _M0FP416AlexenderSokolov12moonmetamath3src4core19match__goal_2einner(search, rule, fixed, actual, new _M0TPB5ArrayGUsRPB5ArrayGsEEE([], 0), true);
                const _bind$11 = _bind$10.len;
                const _bind$12 = _bind$10.buf;
                let _tmp$8 = 0;
                while (true) {
                  const _$2 = _tmp$8;
                  if (_$2 < _bind$11) {
                    const binding = _bind$12[_$2];
                    _L$4: {
                      if (binding.len !== rule.variables.len || !_M0FP416AlexenderSokolov12moonmetamath3src4core14goal__disjoint(search, rule, binding)) {
                        break _L$4;
                      }
                      const subst$2 = _M0MPB3Map3MapGsRPB5ArrayGsEE(new _M0TPB9ArrayViewGUsRPB5ArrayGsEEE(binding.buf, 0, binding.len), undefined);
                      const _bind$13 = _M0FP416AlexenderSokolov12moonmetamath3src4core19bounded__substitute(expression, subst$2, 128, search.target);
                      if (_bind$13.$tag === 1) {
                        const _Ok = _bind$13;
                        const _full = _Ok._0;
                        const ending = _full.len - suffix.len | 0;
                        let _tmp$9;
                        if (prefix.len < ending) {
                          let _tmp$10;
                          const _bind$14 = prefix.len;
                          const _bind$15 = _full.len;
                          const _bind$16 = _bind$14 < 0 ? 0 : _bind$14 > _bind$15 ? _bind$15 : _bind$14;
                          if (_M0IPC15array9ArrayViewPB2Eq5equalGsE(new _M0TPB9ArrayViewGsE(_full.buf, 0, _bind$16), new _M0TPB9ArrayViewGsE(prefix.buf, 0, prefix.len))) {
                            const _bind$17 = _full.len;
                            const _bind$18 = ending < 0 ? 0 : ending > _bind$17 ? _bind$17 : ending;
                            _tmp$10 = _M0IPC15array9ArrayViewPB2Eq5equalGsE(new _M0TPB9ArrayViewGsE(_full.buf, _bind$18, _bind$17), new _M0TPB9ArrayViewGsE(suffix.buf, 0, suffix.len));
                          } else {
                            _tmp$10 = false;
                          }
                          _tmp$9 = _tmp$10;
                        } else {
                          _tmp$9 = false;
                        }
                        if (_tmp$9) {
                          const _bind$14 = prefix.len;
                          const _bind$15 = _full.len;
                          const _bind$16 = _bind$14 < 0 ? 0 : _bind$14 > _bind$15 ? _bind$15 : _bind$14;
                          const _bind$17 = ending < 0 ? 0 : ending > _bind$15 ? _bind$15 : ending;
                          const tokens = _M0MPC15array9ArrayView9to__ownedGsE(new _M0TPB9ArrayViewGsE(_full.buf, _bind$16, _bind$17 > _bind$16 ? _bind$17 : _bind$16));
                          if (!_M0MPC15array5Array8containsGRPB5ArrayGsEE(result, tokens)) {
                            _M0MPC15array5Array4pushGRP416AlexenderSokolov12moonmetamath3src4core11MMStepEventE(result, tokens);
                            const key$2 = _M0MPC14json4Json17stringify_2einner(_M0FP416AlexenderSokolov12moonmetamath3src4core8jstrings(_full), false, 0, undefined);
                            if (!_M0MPB3Map8containsGsRP416AlexenderSokolov12moonmetamath3src4core8GoalRuleE(search.closed, key$2)) {
                              _M0MPB3Map3setGsRP416AlexenderSokolov12moonmetamath3src4core8GoalRuleE(search.closed, key$2, rule);
                            }
                          }
                        }
                      } else {
                        break _L$4;
                      }
                      break _L$4;
                    }
                    _tmp$8 = _$2 + 1 | 0;
                    continue;
                  } else {
                    break;
                  }
                }
                break _L$2;
              }
              _tmp$5 = cut + 1 | 0;
              continue;
            } else {
              break;
            }
          }
          break _L;
        }
        _tmp$2 = _ + 1 | 0;
        continue;
      } else {
        break;
      }
    }
    _M0MPB3Map3setGsRPB5ArrayGRPB5ArrayGsEEE(search.definitions, key, result);
    return result;
  }
}
function _M0FP416AlexenderSokolov12moonmetamath3src4core24goal__complete__bindings(search, rule, subst, result, stack) {
  if (result.len >= 8 || search.matches >= 131072) {
    return undefined;
  }
  search.matches = search.matches + 1 | 0;
  const _p = rule.variables;
  const _p$2 = _p.len;
  const _p$3 = _p.buf;
  let _bind;
  let _tmp = 0;
  while (true) {
    const _p$4 = _tmp;
    if (_p$4 < _p$2) {
      const _p$5 = _p$3[_p$4];
      const _p$6 = _M0FP416AlexenderSokolov12moonmetamath3src4core13goal__binding(subst, _p$5._0);
      if (_p$6 === undefined) {
        _bind = _p$4;
        break;
      }
      _tmp = _p$4 + 1 | 0;
      continue;
    } else {
      _bind = undefined;
      break;
    }
  }
  let variable;
  if (_bind === undefined) {
    let _tmp$2;
    let _p$4;
    _L: {
      _L$2: {
        const _p$5 = result.len;
        const _p$6 = result.buf;
        let _tmp$3 = 0;
        while (true) {
          const _p$7 = _tmp$3;
          if (_p$7 < _p$5) {
            const _p$8 = _p$6[_p$7];
            if (_M0IPC15array5ArrayPB2Eq5equalGUsRPB5ArrayGsEEE(_p$8, subst)) {
              _p$4 = true;
              break _L$2;
            }
            _tmp$3 = _p$7 + 1 | 0;
            continue;
          } else {
            break;
          }
        }
        _tmp$2 = false;
        break _L;
      }
      _tmp$2 = _p$4;
    }
    if (!_tmp$2) {
      _M0MPC15array5Array4pushGRP416AlexenderSokolov12moonmetamath3src4core11MMStepEventE(result, subst);
    }
    return undefined;
  } else {
    const _Some = _bind;
    const _index = _Some;
    const _bind$2 = rule.variables;
    if (_index < 0 || _index >= _bind$2.len) {
      $panic();
    }
    variable = _bind$2.buf[_index];
  }
  const _bind$2 = rule.premises;
  const _bind$3 = _bind$2.len;
  const _bind$4 = _bind$2.buf;
  let _tmp$2 = 0;
  while (true) {
    const _ = _tmp$2;
    if (_ < _bind$3) {
      const hyp = _bind$4[_];
      _L: {
        let _tmp$3;
        const _p$4 = hyp.kind;
        const _p$5 = "$e";
        if (!(_p$4 === _p$5)) {
          _tmp$3 = true;
        } else {
          _tmp$3 = !_M0MPC15array5Array8containsGsE(hyp.expression, variable._0);
        }
        if (_tmp$3) {
          break _L;
        }
        const _bind$5 = search.active;
        const _bind$6 = _bind$5.len;
        const _bind$7 = _bind$5.buf;
        let _tmp$4 = 0;
        while (true) {
          const _$2 = _tmp$4;
          if (_$2 < _bind$6) {
            const leaf = _bind$7[_$2];
            _L$2: {
              let _tmp$5;
              const _p$6 = leaf.kind;
              const _p$7 = "$e";
              if (!(_p$6 === _p$7)) {
                _tmp$5 = true;
              } else {
                const _bind$8 = leaf.expression;
                if (0 >= _bind$8.len) {
                  $panic();
                }
                const _p$8 = _bind$8.buf[0];
                const _bind$9 = hyp.expression;
                if (0 >= _bind$9.len) {
                  $panic();
                }
                const _p$9 = _bind$9.buf[0];
                _tmp$5 = !(_p$8 === _p$9);
              }
              if (_tmp$5) {
                break _L$2;
              }
              const _bind$8 = _M0FP416AlexenderSokolov12moonmetamath3src4core19match__goal_2einner(search, rule, hyp.expression, leaf.expression, subst, true);
              const _bind$9 = _bind$8.len;
              const _bind$10 = _bind$8.buf;
              let _tmp$6 = 0;
              while (true) {
                const _$3 = _tmp$6;
                if (_$3 < _bind$9) {
                  const inferred = _bind$10[_$3];
                  const _bind$11 = _M0FP416AlexenderSokolov12moonmetamath3src4core13goal__binding(inferred, variable._0);
                  if (_bind$11 === undefined) {
                  } else {
                    _M0FP416AlexenderSokolov12moonmetamath3src4core24goal__complete__bindings(search, rule, inferred, result, stack);
                    if (result.len >= 8) {
                      return undefined;
                    }
                  }
                  _tmp$6 = _$3 + 1 | 0;
                  continue;
                } else {
                  break;
                }
              }
              break _L$2;
            }
            _tmp$4 = _$2 + 1 | 0;
            continue;
          } else {
            break;
          }
        }
        break _L;
      }
      _tmp$2 = _ + 1 | 0;
      continue;
    } else {
      break;
    }
  }
  const _bind$5 = rule.premises;
  const _bind$6 = _bind$5.len;
  const _bind$7 = _bind$5.buf;
  let _tmp$3 = 0;
  while (true) {
    const _ = _tmp$3;
    if (_ < _bind$6) {
      const hyp = _bind$7[_];
      _L: {
        if (!_M0MPC15array5Array8containsGsE(hyp.expression, variable._0)) {
          break _L;
        }
        const _bind$8 = stack.len;
        const _bind$9 = stack.buf;
        let _tmp$4 = 0;
        while (true) {
          const _$2 = _tmp$4;
          if (_$2 < _bind$8) {
            const entry = _bind$9[_$2];
            _L$2: {
              if (0 >= entry.len) {
                $panic();
              }
              const _p$4 = entry.buf[0];
              const _bind$10 = hyp.expression;
              if (0 >= _bind$10.len) {
                $panic();
              }
              const _p$5 = _bind$10.buf[0];
              if (!(_p$4 === _p$5)) {
                break _L$2;
              }
              const _bind$11 = _M0FP416AlexenderSokolov12moonmetamath3src4core19match__goal_2einner(search, rule, hyp.expression, entry, subst, false);
              const _bind$12 = _bind$11.len;
              const _bind$13 = _bind$11.buf;
              let _tmp$5 = 0;
              while (true) {
                const _$3 = _tmp$5;
                if (_$3 < _bind$12) {
                  const inferred = _bind$13[_$3];
                  const _bind$14 = _M0FP416AlexenderSokolov12moonmetamath3src4core13goal__binding(inferred, variable._0);
                  if (_bind$14 === undefined) {
                  } else {
                    _M0FP416AlexenderSokolov12moonmetamath3src4core24goal__complete__bindings(search, rule, inferred, result, stack);
                    if (result.len >= 8) {
                      return undefined;
                    }
                  }
                  _tmp$5 = _$3 + 1 | 0;
                  continue;
                } else {
                  break;
                }
              }
              break _L$2;
            }
            _tmp$4 = _$2 + 1 | 0;
            continue;
          } else {
            break;
          }
        }
        if (hyp.kind === "$e") {
          const _bind$10 = _M0FP416AlexenderSokolov12moonmetamath3src4core26goal__definition__bindings(search, rule, hyp.expression, variable._0, subst);
          const _bind$11 = _bind$10.len;
          const _bind$12 = _bind$10.buf;
          let _tmp$5 = 0;
          while (true) {
            const _$2 = _tmp$5;
            if (_$2 < _bind$11) {
              const body = _bind$12[_$2];
              const next = _M0MPC15array5Array4copyGRP416AlexenderSokolov12moonmetamath3src4core11MMStepEventE(subst);
              _M0MPC15array5Array4pushGRP416AlexenderSokolov12moonmetamath3src4core11MMStepEventE(next, { _0: variable._0, _1: body });
              _M0FP416AlexenderSokolov12moonmetamath3src4core24goal__complete__bindings(search, rule, next, result, stack);
              if (result.len >= 8) {
                return undefined;
              }
              _tmp$5 = _$2 + 1 | 0;
              continue;
            } else {
              break;
            }
          }
        }
        break _L;
      }
      _tmp$3 = _ + 1 | 0;
      continue;
    } else {
      break;
    }
  }
  const _bind$8 = search.active;
  const _bind$9 = _bind$8.len;
  const _bind$10 = _bind$8.buf;
  let _tmp$4 = 0;
  while (true) {
    const _ = _tmp$4;
    if (_ < _bind$9) {
      const leaf = _bind$10[_];
      _L: {
        let _tmp$5;
        const _p$4 = leaf.kind;
        const _p$5 = "$f";
        if (!(_p$4 === _p$5)) {
          _tmp$5 = true;
        } else {
          const _bind$11 = leaf.expression;
          if (0 >= _bind$11.len) {
            $panic();
          }
          const _p$6 = _bind$11.buf[0];
          const _p$7 = variable._1;
          _tmp$5 = !(_p$6 === _p$7);
        }
        if (_tmp$5) {
          break _L;
        }
        const next = _M0MPC15array5Array4copyGRP416AlexenderSokolov12moonmetamath3src4core11MMStepEventE(subst);
        const _tmp$6 = variable._0;
        const _bind$11 = leaf.expression;
        const _bind$12 = _bind$11.len;
        const _bind$13 = 1 > _bind$12 ? _bind$12 : 1;
        _M0MPC15array5Array4pushGRP416AlexenderSokolov12moonmetamath3src4core11MMStepEventE(next, { _0: _tmp$6, _1: _M0MPC15array9ArrayView9to__ownedGsE(new _M0TPB9ArrayViewGsE(_bind$11.buf, _bind$13, _bind$12)) });
        _M0FP416AlexenderSokolov12moonmetamath3src4core24goal__complete__bindings(search, rule, next, result, stack);
        if (result.len >= 8) {
          return undefined;
        }
        break _L;
      }
      _tmp$4 = _ + 1 | 0;
      continue;
    } else {
      return;
    }
  }
}
function _M0FP416AlexenderSokolov12moonmetamath3src4core18goal__alternativesN5scoreS5929(_env, option) {
  const search = _env._1;
  const scores = _env._0;
  if (!search.formula_grammar) {
    return option.cost;
  }
  let cost = option.cost;
  const _bind = option.premises;
  const _bind$2 = _bind.len;
  const _bind$3 = _bind.buf;
  let _tmp = 0;
  while (true) {
    const _ = _tmp;
    if (_ < _bind$2) {
      const premise = _bind$3[_];
      _L: {
        if (0 >= premise.len) {
          $panic();
        }
        const _p = premise.buf[0];
        const _bind$4 = search.target.expression;
        if (0 >= _bind$4.len) {
          $panic();
        }
        const _p$2 = _bind$4.buf[0];
        if (!(_p === _p$2)) {
          break _L;
        }
        const key = _M0MPC14json4Json17stringify_2einner(_M0FP416AlexenderSokolov12moonmetamath3src4core8jstrings(premise), false, 0, undefined);
        const _bind$5 = _M0MPB3Map3getGsiE(scores, key);
        let adjustment;
        if (_bind$5 === undefined) {
          const _bind$6 = _M0MPB3Map3getGsRP416AlexenderSokolov12moonmetamath3src4core8GoalRuleE(search.closed, key);
          let value;
          if (_bind$6 === undefined) {
            value = 0;
          } else {
            const _Some = _bind$6;
            const _rule = _Some;
            value = _rule.decl.kind === "$a" ? 200 : 40;
          }
          _M0MPB3Map3setGsiE(scores, key, value);
          adjustment = value;
        } else {
          const _Some = _bind$5;
          adjustment = _Some;
        }
        cost = cost - adjustment | 0;
        break _L;
      }
      _tmp = _ + 1 | 0;
      continue;
    } else {
      break;
    }
  }
  return cost;
}
function _M0FP416AlexenderSokolov12moonmetamath3src4core18goal__alternatives(search, goal, stack) {
  const options = new _M0TPB5ArrayGRP416AlexenderSokolov12moonmetamath3src4core15GoalAlternativeE([], 0);
  const _bind = search.rules;
  const _bind$2 = _bind.len;
  const _bind$3 = _bind.buf;
  let _tmp = 0;
  while (true) {
    const _ = _tmp;
    if (_ < _bind$2) {
      const rule = _bind$3[_];
      _L: {
        if (search.rule_checks >= 16384 || search.matches >= 131072) {
          break;
        }
        let _tmp$2;
        const _bind$4 = rule.decl.expression;
        if (0 >= _bind$4.len) {
          $panic();
        }
        const _p = _bind$4.buf[0];
        if (0 >= goal.len) {
          $panic();
        }
        const _p$2 = goal.buf[0];
        if (!(_p === _p$2)) {
          _tmp$2 = true;
        } else {
          const _p$3 = rule.anchors;
          let _tmp$3;
          let _p$4;
          _L$2: {
            _L$3: {
              const _p$5 = _p$3.len;
              const _p$6 = _p$3.buf;
              let _tmp$4 = 0;
              while (true) {
                const _p$7 = _tmp$4;
                if (_p$7 < _p$5) {
                  const _p$8 = _p$6[_p$7];
                  if (!_M0MPC15array5Array8containsGsE(goal, _p$8)) {
                    _p$4 = false;
                    break _L$3;
                  }
                  _tmp$4 = _p$7 + 1 | 0;
                  continue;
                } else {
                  break;
                }
              }
              _tmp$3 = true;
              break _L$2;
            }
            _tmp$3 = _p$4;
          }
          _tmp$2 = !_tmp$3;
        }
        if (_tmp$2) {
          break _L;
        }
        _M0FP416AlexenderSokolov12moonmetamath3src4core17count__goal__rule(search, rule);
        const matches = _M0FP416AlexenderSokolov12moonmetamath3src4core19match__goal_2einner(search, rule, rule.decl.expression, goal, new _M0TPB5ArrayGUsRPB5ArrayGsEEE([], 0), true);
        const _bind$5 = matches.len;
        const _bind$6 = matches.buf;
        let _tmp$3 = 0;
        while (true) {
          const _$2 = _tmp$3;
          if (_$2 < _bind$5) {
            const base = _bind$6[_$2];
            const complete = new _M0TPB5ArrayGRPB5ArrayGUsRPB5ArrayGsEEEE([], 0);
            _M0FP416AlexenderSokolov12moonmetamath3src4core24goal__complete__bindings(search, rule, base, complete, stack);
            const _bind$7 = complete.len;
            const _bind$8 = complete.buf;
            let _tmp$4 = 0;
            while (true) {
              const _$3 = _tmp$4;
              if (_$3 < _bind$7) {
                const binding = _bind$8[_$3];
                _L$2: {
                  if (!_M0FP416AlexenderSokolov12moonmetamath3src4core14goal__disjoint(search, rule, binding)) {
                    break _L$2;
                  }
                  let cost = Math.imul(-rule.anchors.len | 0, 12) | 0;
                  const premises = new _M0TPB5ArrayGRPB5ArrayGsEE([], 0);
                  const subst = _M0MPB3Map3MapGsRPB5ArrayGsEE(new _M0TPB9ArrayViewGUsRPB5ArrayGsEEE(binding.buf, 0, binding.len), undefined);
                  let valid = true;
                  const _bind$9 = rule.premises;
                  const _bind$10 = _bind$9.len;
                  const _bind$11 = _bind$9.buf;
                  let _tmp$5 = 0;
                  while (true) {
                    const _$4 = _tmp$5;
                    if (_$4 < _bind$10) {
                      const hyp = _bind$11[_$4];
                      const _bind$12 = _M0FP416AlexenderSokolov12moonmetamath3src4core19bounded__substitute(hyp.expression, subst, 128, search.target);
                      if (_bind$12.$tag === 0) {
                        valid = false;
                        break;
                      } else {
                        const _Ok = _bind$12;
                        const _expression = _Ok._0;
                        if (_M0MPC15array5Array8containsGRPB5ArrayGsEE(stack, _expression)) {
                          cost = cost - 20 | 0;
                        } else {
                          if (hyp.kind === "$f") {
                            let grammar;
                            if (!search.formula_grammar) {
                              grammar = true;
                            } else {
                              if (0 >= _expression.len) {
                                $panic();
                              }
                              const _tmp$6 = _expression.buf[0];
                              const _bind$13 = _expression.len;
                              const _bind$14 = 1 > _bind$13 ? _bind$13 : 1;
                              grammar = _M0FP416AlexenderSokolov12moonmetamath3src4core14grammar__shape(search, _tmp$6, _M0MPC15array9ArrayView9to__ownedGsE(new _M0TPB9ArrayViewGsE(_expression.buf, _bind$14, _bind$13)));
                            }
                            cost = cost + (grammar ? _expression.len / 3 | 0 : 1000) | 0;
                          } else {
                            const _p$3 = search.active;
                            let _tmp$6;
                            let _p$4;
                            _L$3: {
                              _L$4: {
                                const _p$5 = _p$3.len;
                                const _p$6 = _p$3.buf;
                                let _tmp$7 = 0;
                                while (true) {
                                  const _p$7 = _tmp$7;
                                  if (_p$7 < _p$5) {
                                    const _p$8 = _p$6[_p$7];
                                    if (_M0IPC15array5ArrayPB2Eq5equalGsE(_p$8.expression, _expression)) {
                                      _p$4 = true;
                                      break _L$4;
                                    }
                                    _tmp$7 = _p$7 + 1 | 0;
                                    continue;
                                  } else {
                                    break;
                                  }
                                }
                                _tmp$6 = false;
                                break _L$3;
                              }
                              _tmp$6 = _p$4;
                            }
                            if (_tmp$6) {
                              cost = cost - (_M0MPC15array5Array8containsGRPB5ArrayGsEE(premises, _expression) ? 0 : 32) | 0;
                            } else {
                              const _tmp$7 = cost;
                              const _tmp$8 = 22 + _expression.len | 0;
                              const _p$5 = _expression.len - goal.len | 0;
                              cost = _tmp$7 + (_tmp$8 + (Math.imul(3, _p$5 > 0 ? _p$5 : 0) | 0) | 0) | 0;
                            }
                          }
                        }
                        _M0MPC15array5Array4pushGRP416AlexenderSokolov12moonmetamath3src4core11MMStepEventE(premises, _expression);
                      }
                      _tmp$5 = _$4 + 1 | 0;
                      continue;
                    } else {
                      break;
                    }
                  }
                  if (valid && !(stack.len === 0 && _M0MPC15array5Array8containsGRPB5ArrayGsEE(premises, goal))) {
                    _M0MPC15array5Array4pushGRP416AlexenderSokolov12moonmetamath3src4core11MMStepEventE(options, new _M0TP416AlexenderSokolov12moonmetamath3src4core15GoalAlternative(rule.decl.label, premises, cost, rule.decl.order));
                  }
                  break _L$2;
                }
                _tmp$4 = _$3 + 1 | 0;
                continue;
              } else {
                break;
              }
            }
            _tmp$3 = _$2 + 1 | 0;
            continue;
          } else {
            break;
          }
        }
        break _L;
      }
      _tmp = _ + 1 | 0;
      continue;
    } else {
      break;
    }
  }
  const _bind$4 = [];
  const scores = _M0MPB3Map3MapGsiE(new _M0TPB9ArrayViewGUsiEE(_bind$4, 0, 0), undefined);
  const _env = { _0: scores, _1: search };
  _M0MPC15array5Array8sort__byGUiRP416AlexenderSokolov12moonmetamath3src4core12MMPairedPathEE(options, (left, right) => {
    const difference = _M0FP416AlexenderSokolov12moonmetamath3src4core18goal__alternativesN5scoreS5929(_env, left) - _M0FP416AlexenderSokolov12moonmetamath3src4core18goal__alternativesN5scoreS5929(_env, right) | 0;
    return difference === 0 ? left.order - right.order | 0 : difference;
  });
  return options;
}
function _M0FP416AlexenderSokolov12moonmetamath3src4core17open__goal__state(search, key) {
  if (search.expanded >= search.expansion_limit) {
    return false;
  }
  if (!_M0MPB3Map8containsGsbE(search.expanded_states, key)) {
    const _p = search.expanded_states;
    if (_p.size === 512) {
      return false;
    }
    _M0MPB3Map3setGsbE(search.expanded_states, key, true);
  }
  search.expanded = search.expanded + 1 | 0;
  return true;
}
function _M0FP416AlexenderSokolov12moonmetamath3src4core12goal__syntax(search, goal, depth) {
  const _bind = search.active;
  const _bind$2 = _bind.len;
  const _bind$3 = _bind.buf;
  let _tmp = 0;
  while (true) {
    const _ = _tmp;
    if (_ < _bind$2) {
      const leaf = _bind$3[_];
      if (_M0IPC15array5ArrayPB2Eq5equalGsE(leaf.expression, goal)) {
        return new _M0TPB5ArrayGsE([leaf.label], 1);
      }
      _tmp = _ + 1 | 0;
      continue;
    } else {
      break;
    }
  }
  if (depth === 0 || (search.rule_checks >= 16384 || search.expanded >= search.expansion_limit)) {
    return undefined;
  }
  const key = _M0MPC14json4Json17stringify_2einner(_M0FP416AlexenderSokolov12moonmetamath3src4core8jstrings(goal), false, 0, undefined);
  const _bind$4 = _M0MPB3Map3getGsRPB5ArrayGsEE(search.solved, key);
  if (_bind$4 === undefined) {
  } else {
    const _Some = _bind$4;
    const _proof = _Some;
    return _proof;
  }
  const bounded_key = `${key}:${_M0MPC13int3Int18to__string_2einner(depth, 10)}`;
  if (_M0MPB3Map8containsGsbE(search.syntax_failed, bounded_key) || _M0MPB3Map8containsGsbE(search.visiting, key)) {
    return undefined;
  }
  if (!_M0FP416AlexenderSokolov12moonmetamath3src4core17open__goal__state(search, key)) {
    return undefined;
  }
  _M0MPB3Map3setGsbE(search.visiting, key, true);
  let result = undefined;
  const _tmp$2 = search.grammars;
  if (0 >= goal.len) {
    $panic();
  }
  const rules = _M0MPC16option6Option10unwrap__orGRPC14json4JsonE(_M0MPB3Map3getGsRPB5ArrayGRP416AlexenderSokolov12moonmetamath3src4core8GoalRuleEE(_tmp$2, goal.buf[0]), new _M0TPB5ArrayGRP416AlexenderSokolov12moonmetamath3src4core8GoalRuleE([], 0));
  const preferred = search.formula_grammar ? _M0MPB3Map3getGsRP416AlexenderSokolov12moonmetamath3src4core8GoalRuleE(search.closed, key) : undefined;
  const start = preferred === undefined ? 0 : -1;
  const _bind$5 = rules.len;
  let _tmp$3 = start;
  while (true) {
    const index = _tmp$3;
    if (index < _bind$5) {
      _L: {
        let rule;
        if (index < 0) {
          if (preferred === undefined) {
            rule = $panic();
          } else {
            const _p = preferred;
            rule = _p;
          }
        } else {
          if (index < 0 || index >= rules.len) {
            $panic();
          }
          rule = rules.buf[index];
        }
        if (search.rule_checks >= 16384 || search.matches >= 131072) {
          break;
        }
        let _tmp$4;
        if (!rule.syntax) {
          _tmp$4 = true;
        } else {
          let _tmp$5;
          const _bind$6 = rule.decl.expression;
          if (0 >= _bind$6.len) {
            $panic();
          }
          const _p = _bind$6.buf[0];
          if (0 >= goal.len) {
            $panic();
          }
          const _p$2 = goal.buf[0];
          if (!(_p === _p$2)) {
            _tmp$5 = true;
          } else {
            const _p$3 = rule.anchors;
            let _tmp$6;
            let _p$4;
            _L$2: {
              _L$3: {
                const _p$5 = _p$3.len;
                const _p$6 = _p$3.buf;
                let _tmp$7 = 0;
                while (true) {
                  const _p$7 = _tmp$7;
                  if (_p$7 < _p$5) {
                    const _p$8 = _p$6[_p$7];
                    if (!_M0MPC15array5Array8containsGsE(goal, _p$8)) {
                      _p$4 = false;
                      break _L$3;
                    }
                    _tmp$7 = _p$7 + 1 | 0;
                    continue;
                  } else {
                    break;
                  }
                }
                _tmp$6 = true;
                break _L$2;
              }
              _tmp$6 = _p$4;
            }
            _tmp$5 = !_tmp$6;
          }
          _tmp$4 = _tmp$5;
        }
        if (_tmp$4) {
          break _L;
        }
        _M0FP416AlexenderSokolov12moonmetamath3src4core17count__goal__rule(search, rule);
        const _bind$6 = _M0FP416AlexenderSokolov12moonmetamath3src4core19match__goal_2einner(search, rule, rule.decl.expression, goal, new _M0TPB5ArrayGUsRPB5ArrayGsEEE([], 0), true);
        const _bind$7 = _bind$6.len;
        const _bind$8 = _bind$6.buf;
        let _tmp$5 = 0;
        while (true) {
          const _ = _tmp$5;
          if (_ < _bind$7) {
            const binding = _bind$8[_];
            _L$2: {
              if (binding.len !== rule.variables.len || !_M0FP416AlexenderSokolov12moonmetamath3src4core14goal__disjoint(search, rule, binding)) {
                break _L$2;
              }
              const labels = new _M0TPB5ArrayGsE([], 0);
              let ready = true;
              const _bind$9 = rule.premises;
              const _bind$10 = _bind$9.len;
              const _bind$11 = _bind$9.buf;
              let _tmp$6 = 0;
              while (true) {
                const _$2 = _tmp$6;
                if (_$2 < _bind$10) {
                  const hyp = _bind$11[_$2];
                  const _bind$12 = hyp.expression;
                  if (1 >= _bind$12.len) {
                    $panic();
                  }
                  const body = _M0MPC16option6Option10unwrap__orGRPC14json4JsonE(_M0FP416AlexenderSokolov12moonmetamath3src4core13goal__binding(binding, _bind$12.buf[1]), new _M0TPB5ArrayGsE([], 0));
                  const _bind$13 = hyp.expression;
                  if (0 >= _bind$13.len) {
                    $panic();
                  }
                  const required = new _M0TPB5ArrayGsE([_bind$13.buf[0]], 1);
                  _M0MPC15array5Array6appendGRP416AlexenderSokolov12moonmetamath3src4core8GoalRuleE(required, new _M0TPB9ArrayViewGsE(body.buf, 0, body.len));
                  _L$3: {
                    _L$4: {
                      const _bind$14 = _M0FP416AlexenderSokolov12moonmetamath3src4core12goal__syntax(search, required, depth - 1 | 0);
                      if (_bind$14 === undefined) {
                        break _L$4;
                      } else {
                        const _Some = _bind$14;
                        const _proof = _Some;
                        if (_proof.len <= (128 - labels.len | 0)) {
                          _M0MPC15array5Array6appendGRP416AlexenderSokolov12moonmetamath3src4core8GoalRuleE(labels, new _M0TPB9ArrayViewGsE(_proof.buf, 0, _proof.len));
                        } else {
                          break _L$4;
                        }
                      }
                      break _L$3;
                    }
                    ready = false;
                    break;
                  }
                  _tmp$6 = _$2 + 1 | 0;
                  continue;
                } else {
                  break;
                }
              }
              if (ready) {
                _M0MPC15array5Array4pushGRP416AlexenderSokolov12moonmetamath3src4core11MMStepEventE(labels, rule.decl.label);
                result = labels;
                _M0MPB3Map3setGsRPB5ArrayGsEE(search.solved, key, labels);
                break;
              }
              break _L$2;
            }
            _tmp$5 = _ + 1 | 0;
            continue;
          } else {
            break;
          }
        }
        const _bind$9 = result;
        if (_bind$9 === undefined) {
        } else {
          break;
        }
        break _L;
      }
      _tmp$3 = index + 1 | 0;
      continue;
    } else {
      break;
    }
  }
  _M0MPB3Map6removeGsbE(search.visiting, key);
  const _bind$6 = result;
  if (_bind$6 === undefined) {
    if (search.expanded < search.expansion_limit) {
      _M0MPB3Map3setGsbE(search.syntax_failed, bounded_key, true);
    }
  }
  return result;
}
function _M0FP416AlexenderSokolov12moonmetamath3src4core25find__goal__proof_2einner(search, goal, stack, depth, root) {
  if (_M0IPC15array5ArrayPB2Eq5equalGRPB5ArrayGsEE(stack, new _M0TPB5ArrayGRPB5ArrayGsEE([goal], 1))) {
    return new _M0TPB5ArrayGsE([], 0);
  }
  if (stack.len === 0) {
    const _bind = search.active;
    const _bind$2 = _bind.len;
    const _bind$3 = _bind.buf;
    let _tmp = 0;
    while (true) {
      const _ = _tmp;
      if (_ < _bind$2) {
        const active = _bind$3[_];
        if (_M0IPC15array5ArrayPB2Eq5equalGsE(active.expression, goal)) {
          return new _M0TPB5ArrayGsE([active.label], 1);
        }
        _tmp = _ + 1 | 0;
        continue;
      } else {
        break;
      }
    }
    let syntax_depth;
    if (search.formula_grammar) {
      const _p = depth + 2 | 0;
      syntax_depth = _p < 8 ? _p : 8;
    } else {
      syntax_depth = depth;
    }
    let _tmp$2;
    if (goal.len > 0) {
      if (0 >= goal.len) {
        $panic();
      }
      const _p = goal.buf[0];
      const _bind$4 = search.target.expression;
      if (0 >= _bind$4.len) {
        $panic();
      }
      const _p$2 = _bind$4.buf[0];
      _tmp$2 = !(_p === _p$2);
    } else {
      _tmp$2 = false;
    }
    if (_tmp$2) {
      return _M0FP416AlexenderSokolov12moonmetamath3src4core12goal__syntax(search, goal, syntax_depth);
    }
    if (search.formula_grammar) {
      if (!root) {
        if (goal.len > 0) {
          const _bind$4 = _M0FP416AlexenderSokolov12moonmetamath3src4core12goal__syntax(search, goal, syntax_depth);
          if (_bind$4 === undefined) {
          } else {
            const _Some = _bind$4;
            const _proof = _Some;
            return _proof;
          }
        }
      }
    }
  }
  if (depth === 0 || (search.expanded >= search.expansion_limit || (goal.len === 0 || goal.len > 128))) {
    return undefined;
  }
  const key = _M0MPC14json4Json17stringify_2einner(_M0FP416AlexenderSokolov12moonmetamath3src4core8jstrings(goal), false, 0, undefined);
  if (stack.len === 0) {
    const _bind = _M0MPB3Map3getGsRPB5ArrayGsEE(search.solved, key);
    if (_bind === undefined) {
    } else {
      const _Some = _bind;
      const _proof = _Some;
      return _proof;
    }
  }
  if (_M0MPB3Map8containsGsbE(search.visiting, key)) {
    return undefined;
  }
  const failure_key = `${key}:${_M0MPC13int3Int18to__string_2einner(depth, 10)}`;
  if (stack.len === 0 && _M0MPB3Map8containsGsbE(search.failed, failure_key)) {
    return undefined;
  }
  const _p = _M0MPC15array5Array20unsafe__make__uninitGRP416AlexenderSokolov12moonmetamath3src4core11MMStepEventE(stack.len);
  const _p$2 = stack.len;
  const _p$3 = stack.buf;
  let _tmp = 0;
  while (true) {
    const _p$4 = _tmp;
    if (_p$4 < _p$2) {
      const _p$5 = _p$3[_p$4];
      const _p$6 = _M0FP416AlexenderSokolov12moonmetamath3src4core8jstrings(_p$5);
      _p.buf[_p$4] = _p$6;
      _tmp = _p$4 + 1 | 0;
      continue;
    } else {
      break;
    }
  }
  const _p$4 = _p;
  const options_key = `${key}:${_M0MPC14json4Json17stringify_2einner(new _M0DTPC14json4Json5Array(_p$4), false, 0, undefined)}`;
  if (!_M0FP416AlexenderSokolov12moonmetamath3src4core17open__goal__state(search, stack.len === 0 ? key : options_key)) {
    return undefined;
  }
  _M0MPB3Map3setGsbE(search.visiting, key, true);
  const _bind = _M0MPB3Map3getGsRPB5ArrayGRP416AlexenderSokolov12moonmetamath3src4core15GoalAlternativeEE(search.alternatives, options_key);
  let options;
  if (_bind === undefined) {
    const value = _M0FP416AlexenderSokolov12moonmetamath3src4core18goal__alternatives(search, goal, stack);
    _M0MPB3Map3setGsRPB5ArrayGRP416AlexenderSokolov12moonmetamath3src4core15GoalAlternativeEE(search.alternatives, options_key, value);
    options = value;
  } else {
    const _Some = _bind;
    options = _Some;
  }
  if (root) {
    const _p$5 = options.len;
    const _bind$2 = _p$5 < 8 ? _p$5 : 8;
    const _bind$3 = options.len;
    const _bind$4 = _bind$2 < 0 ? 0 : _bind$2 > _bind$3 ? _bind$3 : _bind$2;
    search.root_alternatives = _M0MPC15array9ArrayView9to__ownedGsE(new _M0TPB9ArrayViewGRP416AlexenderSokolov12moonmetamath3src4core15GoalAlternativeE(options.buf, 0, _bind$4));
  }
  let found = undefined;
  const ordered = new _M0TPB5ArrayGRP416AlexenderSokolov12moonmetamath3src4core15GoalAlternativeE([], 0);
  const deferred = new _M0TPB5ArrayGRP416AlexenderSokolov12moonmetamath3src4core15GoalAlternativeE([], 0);
  const _bind$2 = [];
  const seen_labels = _M0MPB3Map3MapGsiE(new _M0TPB9ArrayViewGUsiEE(_bind$2, 0, 0), undefined);
  const _bind$3 = options.len;
  const _bind$4 = options.buf;
  let _tmp$2 = 0;
  while (true) {
    const _ = _tmp$2;
    if (_ < _bind$3) {
      const option = _bind$4[_];
      const count = _M0MPC16option6Option10unwrap__orGiE(_M0MPB3Map3getGsiE(seen_labels, option.label), 0);
      if (count >= (search.formula_grammar ? 3 : 1)) {
        _M0MPC15array5Array4pushGRP416AlexenderSokolov12moonmetamath3src4core11MMStepEventE(deferred, option);
      } else {
        _M0MPB3Map3setGsiE(seen_labels, option.label, count + 1 | 0);
        _M0MPC15array5Array4pushGRP416AlexenderSokolov12moonmetamath3src4core11MMStepEventE(ordered, option);
      }
      _tmp$2 = _ + 1 | 0;
      continue;
    } else {
      break;
    }
  }
  _M0MPC15array5Array6appendGRP416AlexenderSokolov12moonmetamath3src4core8GoalRuleE(ordered, new _M0TPB9ArrayViewGRP416AlexenderSokolov12moonmetamath3src4core15GoalAlternativeE(deferred.buf, 0, deferred.len));
  const width = root ? 64 : search.formula_grammar ? 8 : 20;
  const allowance = search.formula_grammar ? 10 + (Math.imul(depth, 3) | 0) | 0 : 20 + (Math.imul(depth, 2) | 0) | 0;
  const _p$5 = ordered.len;
  const _bind$5 = _p$5 < width ? _p$5 : width;
  const _bind$6 = ordered.len;
  const _bind$7 = _bind$5 < 0 ? 0 : _bind$5 > _bind$6 ? _bind$6 : _bind$5;
  const _bind_buf = ordered.buf;
  let _tmp$3 = 0;
  while (true) {
    const _ = _tmp$3;
    if (_ < _bind$7) {
      const option = _bind_buf[_];
      if (root) {
        const _p$6 = search.expanded + allowance | 0;
        search.expansion_limit = _p$6 < 1536 ? _p$6 : 1536;
      }
      const labels = new _M0TPB5ArrayGsE([], 0);
      let consumed = 0;
      let valid = true;
      if (search.formula_grammar && stack.len === 0) {
        const _bind$8 = option.premises;
        const _bind$9 = _bind$8.len;
        const _bind$10 = _bind$8.buf;
        let _tmp$4 = 0;
        while (true) {
          const _$2 = _tmp$4;
          if (_$2 < _bind$9) {
            const premise = _bind$10[_$2];
            if (0 >= premise.len) {
              $panic();
            }
            const _tmp$5 = premise.buf[0];
            const _bind$11 = search.target.expression;
            if (0 >= _bind$11.len) {
              $panic();
            }
            if (_tmp$5 === _bind$11.buf[0]) {
              const _bind$12 = _M0FP416AlexenderSokolov12moonmetamath3src4core25find__goal__proof_2einner(search, premise, new _M0TPB5ArrayGRPB5ArrayGsEE([], 0), depth - 1 | 0, false);
              if (_bind$12 === undefined) {
                valid = false;
                break;
              }
            }
            _tmp$4 = _$2 + 1 | 0;
            continue;
          } else {
            break;
          }
        }
      }
      const _bind$8 = option.premises;
      const _bind$9 = _bind$8.len;
      const _bind$10 = _bind$8.buf;
      let _tmp$4 = 0;
      while (true) {
        const _$2 = _tmp$4;
        if (_$2 < _bind$9) {
          const premise = _bind$10[_$2];
          _L: {
            if (!valid) {
              break;
            }
            let _tmp$5;
            if (consumed < stack.len) {
              const _bind$11 = consumed;
              if (_bind$11 < 0 || _bind$11 >= stack.len) {
                $panic();
              }
              _tmp$5 = _M0IPC15array5ArrayPB2Eq5equalGsE(stack.buf[_bind$11], premise);
            } else {
              _tmp$5 = false;
            }
            if (_tmp$5) {
              consumed = consumed + 1 | 0;
              break _L;
            }
            const _bind$11 = consumed;
            const _bind$12 = stack.len;
            const _bind$13 = _bind$11 < 0 ? 0 : _bind$11 > _bind$12 ? _bind$12 : _bind$11;
            const remaining = _M0MPC15array9ArrayView9to__ownedGsE(new _M0TPB9ArrayViewGRPB5ArrayGsEE(stack.buf, _bind$13, _bind$12));
            const _bind$14 = _M0FP416AlexenderSokolov12moonmetamath3src4core25find__goal__proof_2einner(search, premise, remaining, depth - 1 | 0, false);
            if (_bind$14 === undefined) {
              valid = false;
              break;
            } else {
              const _Some = _bind$14;
              const _proof = _Some;
              if (_proof.len > (256 - labels.len | 0)) {
                valid = false;
                break;
              }
              _M0MPC15array5Array6appendGRP416AlexenderSokolov12moonmetamath3src4core8GoalRuleE(labels, new _M0TPB9ArrayViewGsE(_proof.buf, 0, _proof.len));
              consumed = stack.len;
            }
            break _L;
          }
          _tmp$4 = _$2 + 1 | 0;
          continue;
        } else {
          break;
        }
      }
      if (root) {
        search.expansion_limit = 1536;
      }
      if (valid && consumed === stack.len) {
        _M0MPC15array5Array4pushGRP416AlexenderSokolov12moonmetamath3src4core11MMStepEventE(labels, option.label);
        found = labels;
        if (stack.len === 0) {
          _M0MPB3Map3setGsRPB5ArrayGsEE(search.solved, key, labels);
        }
        break;
      }
      if (search.expanded >= search.expansion_limit) {
        break;
      }
      _tmp$3 = _ + 1 | 0;
      continue;
    } else {
      break;
    }
  }
  _M0MPB3Map6removeGsbE(search.visiting, key);
  if (stack.len === 0) {
    const _bind$8 = found;
    if (_bind$8 === undefined) {
      if (search.expanded < search.expansion_limit) {
        _M0MPB3Map3setGsbE(search.failed, failure_key, true);
      }
    }
  }
  return found;
}
function _M0FP416AlexenderSokolov12moonmetamath3src4core12goal__search(session) {
  const db = session.db;
  const _bind = db.statements;
  const _bind$2 = session.target_index;
  if (_bind$2 < 0 || _bind$2 >= _bind.len) {
    $panic();
  }
  const target = _bind.buf[_bind$2];
  const _p = target.active_hypotheses;
  const _p$2 = _M0MPC15array5Array20unsafe__make__uninitGRP416AlexenderSokolov12moonmetamath3src4core11MMStepEventE(_p.len);
  const _p$3 = _p.len;
  const _p$4 = _p.buf;
  let _tmp = 0;
  while (true) {
    const _p$5 = _tmp;
    if (_p$5 < _p$3) {
      const _p$6 = _p$4[_p$5];
      const _p$7 = db.statements;
      const _p$8 = _M0MPB3Map2atGsiE(db.labels, _p$6);
      if (_p$8 < 0 || _p$8 >= _p$7.len) {
        $panic();
      }
      const _p$9 = _p$7.buf[_p$8];
      _p$2.buf[_p$5] = _p$9;
      _tmp = _p$5 + 1 | 0;
      continue;
    } else {
      break;
    }
  }
  const active = _p$2;
  const rules = new _M0TPB5ArrayGRP416AlexenderSokolov12moonmetamath3src4core8GoalRuleE([], 0);
  const priority = new _M0TPB5ArrayGRP416AlexenderSokolov12moonmetamath3src4core8GoalRuleE([], 0);
  const _bind$3 = session.target_index;
  let _tmp$2 = 0;
  while (true) {
    const index = _tmp$2;
    if (index < _bind$3) {
      _L: {
        const _bind$4 = db.statements;
        if (index < 0 || index >= _bind$4.len) {
          $panic();
        }
        const decl = _bind$4.buf[index];
        let _tmp$3;
        const _p$5 = decl.kind;
        const _p$6 = "$p";
        if (!(_p$5 === _p$6)) {
          const _p$7 = decl.kind;
          const _p$8 = "$a";
          _tmp$3 = !(_p$7 === _p$8);
        } else {
          _tmp$3 = false;
        }
        if (_tmp$3) {
          break _L;
        }
        const exact = _M0IPC15array5ArrayPB2Eq5equalGsE(decl.expression, target.expression);
        const full = exact ? priority.len === 4096 : rules.len === 4096;
        if (full) {
          break _L;
        }
        const _bind$5 = _M0FP416AlexenderSokolov12moonmetamath3src4core14checked__label(session, decl.label);
        if (_bind$5.$tag === 0) {
          break _L;
        }
        const _p$7 = decl.hypotheses;
        const _p$8 = _M0MPC15array5Array20unsafe__make__uninitGRP416AlexenderSokolov12moonmetamath3src4core11MMStepEventE(_p$7.len);
        const _p$9 = _p$7.len;
        const _p$10 = _p$7.buf;
        let _tmp$4 = 0;
        while (true) {
          const _p$11 = _tmp$4;
          if (_p$11 < _p$9) {
            const _p$12 = _p$10[_p$11];
            const _p$13 = db.statements;
            const _p$14 = _M0MPB3Map2atGsiE(db.labels, _p$12);
            if (_p$14 < 0 || _p$14 >= _p$13.len) {
              $panic();
            }
            const _p$15 = _p$13.buf[_p$14];
            _p$8.buf[_p$11] = _p$15;
            _tmp$4 = _p$11 + 1 | 0;
            continue;
          } else {
            break;
          }
        }
        const premises = _p$8;
        const variables = new _M0TPB5ArrayGUssEE([], 0);
        const _bind$6 = premises.len;
        const _bind$7 = premises.buf;
        let _tmp$5 = 0;
        while (true) {
          const _ = _tmp$5;
          if (_ < _bind$6) {
            const hyp = _bind$7[_];
            if (hyp.kind === "$f") {
              const _bind$8 = hyp.expression;
              if (1 >= _bind$8.len) {
                $panic();
              }
              const _tmp$6 = _bind$8.buf[1];
              const _bind$9 = hyp.expression;
              if (0 >= _bind$9.len) {
                $panic();
              }
              _M0MPC15array5Array4pushGRP416AlexenderSokolov12moonmetamath3src4core11MMStepEventE(variables, { _0: _tmp$6, _1: _bind$9.buf[0] });
            }
            _tmp$5 = _ + 1 | 0;
            continue;
          } else {
            break;
          }
        }
        if (variables.len > 32 || (premises.len > 32 || decl.expression.len > 128)) {
          break _L;
        }
        const _p$11 = decl.expression;
        const _p$12 = new _M0TPB5ArrayGsE([], 0);
        const _p$13 = _p$11.len;
        const _p$14 = _p$11.buf;
        let anchors;
        let _tmp$6 = 0;
        while (true) {
          const _p$15 = _tmp$6;
          if (_p$15 < _p$13) {
            const _p$16 = _p$14[_p$15];
            let _tmp$7;
            let _p$17;
            _L$2: {
              _L$3: {
                const _p$18 = variables.len;
                const _p$19 = variables.buf;
                let _tmp$8 = 0;
                while (true) {
                  const _p$20 = _tmp$8;
                  if (_p$20 < _p$18) {
                    const _p$21 = _p$19[_p$20];
                    if (_p$21._0 === _p$16) {
                      _p$17 = true;
                      break _L$3;
                    }
                    _tmp$8 = _p$20 + 1 | 0;
                    continue;
                  } else {
                    break;
                  }
                }
                _tmp$7 = false;
                break _L$2;
              }
              _tmp$7 = _p$17;
            }
            if (!_tmp$7) {
              _M0MPC15array5Array4pushGRP416AlexenderSokolov12moonmetamath3src4core11MMStepEventE(_p$12, _p$16);
            }
            _tmp$6 = _p$15 + 1 | 0;
            continue;
          } else {
            anchors = _p$12;
            break;
          }
        }
        let _tmp$7;
        let _p$15;
        _L$2: {
          _L$3: {
            const _p$16 = premises.len;
            const _p$17 = premises.buf;
            let _tmp$8 = 0;
            while (true) {
              const _p$18 = _tmp$8;
              if (_p$18 < _p$16) {
                const _p$19 = _p$17[_p$18];
                if (!(_p$19.kind === "$f")) {
                  _p$15 = false;
                  break _L$3;
                }
                _tmp$8 = _p$18 + 1 | 0;
                continue;
              } else {
                break;
              }
            }
            _tmp$7 = true;
            break _L$2;
          }
          _tmp$7 = _p$15;
        }
        const rule = new _M0TP416AlexenderSokolov12moonmetamath3src4core8GoalRule(decl, premises, variables, anchors, _tmp$7);
        if (exact) {
          _M0MPC15array5Array4pushGRP416AlexenderSokolov12moonmetamath3src4core11MMStepEventE(priority, rule);
        } else {
          _M0MPC15array5Array4pushGRP416AlexenderSokolov12moonmetamath3src4core11MMStepEventE(rules, rule);
        }
        break _L;
      }
      _tmp$2 = index + 1 | 0;
      continue;
    } else {
      break;
    }
  }
  const _p$5 = 4096 - priority.len | 0;
  const _p$6 = rules.len;
  const _bind$4 = _p$5 < _p$6 ? _p$5 : _p$6;
  const _bind$5 = rules.len;
  const _bind$6 = _bind$4 < 0 ? 0 : _bind$4 > _bind$5 ? _bind$5 : _bind$4;
  _M0MPC15array5Array6appendGRP416AlexenderSokolov12moonmetamath3src4core8GoalRuleE(priority, new _M0TPB9ArrayViewGRP416AlexenderSokolov12moonmetamath3src4core8GoalRuleE(rules.buf, 0, _bind$6));
  const _bind$7 = [];
  const grammars = _M0MPB3Map3MapGsRPB5ArrayGRP416AlexenderSokolov12moonmetamath3src4core8GoalRuleEE(new _M0TPB9ArrayViewGUsRPB5ArrayGRP416AlexenderSokolov12moonmetamath3src4core8GoalRuleEEE(_bind$7, 0, 0), undefined);
  const _bind$8 = priority.len;
  const _bind$9 = priority.buf;
  let _tmp$3 = 0;
  while (true) {
    const _ = _tmp$3;
    if (_ < _bind$8) {
      const rule = _bind$9[_];
      if (rule.syntax) {
        const _bind$10 = rule.decl.expression;
        if (0 >= _bind$10.len) {
          $panic();
        }
        const key = _bind$10.buf[0];
        const productions = _M0MPC16option6Option10unwrap__orGRPC14json4JsonE(_M0MPB3Map3getGsRPB5ArrayGRP416AlexenderSokolov12moonmetamath3src4core8GoalRuleEE(grammars, key), new _M0TPB5ArrayGRP416AlexenderSokolov12moonmetamath3src4core8GoalRuleE([], 0));
        _M0MPC15array5Array4pushGRP416AlexenderSokolov12moonmetamath3src4core11MMStepEventE(productions, rule);
        _M0MPB3Map3setGsRPB5ArrayGRP416AlexenderSokolov12moonmetamath3src4core8GoalRuleEE(grammars, key, productions);
      }
      _tmp$3 = _ + 1 | 0;
      continue;
    } else {
      break;
    }
  }
  const _bind$10 = [];
  const _tmp$4 = _M0MPB3Map3MapGsbE(new _M0TPB9ArrayViewGUsbEE(_bind$10, 0, 0), undefined);
  const _bind$11 = [];
  const _tmp$5 = _M0MPB3Map3MapGsRPB5ArrayGsEE(new _M0TPB9ArrayViewGUsRPB5ArrayGsEEE(_bind$11, 0, 0), undefined);
  const _bind$12 = [];
  const _tmp$6 = _M0MPB3Map3MapGsRPB5ArrayGRP416AlexenderSokolov12moonmetamath3src4core15GoalAlternativeEE(new _M0TPB9ArrayViewGUsRPB5ArrayGRP416AlexenderSokolov12moonmetamath3src4core15GoalAlternativeEEE(_bind$12, 0, 0), undefined);
  const _bind$13 = [];
  const _tmp$7 = _M0MPB3Map3MapGsbE(new _M0TPB9ArrayViewGUsbEE(_bind$13, 0, 0), undefined);
  const _bind$14 = [];
  const _tmp$8 = _M0MPB3Map3MapGsbE(new _M0TPB9ArrayViewGUsbEE(_bind$14, 0, 0), undefined);
  let _tmp$9;
  let _p$7;
  _L: {
    _L$2: {
      const _p$8 = active.len;
      const _p$9 = active.buf;
      let _tmp$10 = 0;
      while (true) {
        const _p$10 = _tmp$10;
        if (_p$10 < _p$8) {
          const _p$11 = _p$9[_p$10];
          let _tmp$11;
          if (_p$11.kind === "$f") {
            const _p$12 = _p$11.expression;
            if (0 >= _p$12.len) {
              $panic();
            }
            _tmp$11 = _p$12.buf[0] === "wff";
          } else {
            _tmp$11 = false;
          }
          if (_tmp$11) {
            _p$7 = true;
            break _L$2;
          }
          _tmp$10 = _p$10 + 1 | 0;
          continue;
        } else {
          break;
        }
      }
      _tmp$9 = false;
      break _L;
    }
    _tmp$9 = _p$7;
  }
  const _tmp$10 = _tmp$9;
  const _bind$15 = [];
  const _tmp$11 = _M0MPB3Map3MapGsRP416AlexenderSokolov12moonmetamath3src4core8GoalRuleE(new _M0TPB9ArrayViewGUsRP416AlexenderSokolov12moonmetamath3src4core8GoalRuleEE(_bind$15, 0, 0), undefined);
  const _bind$16 = [];
  const _tmp$12 = _M0MPB3Map3MapGsbE(new _M0TPB9ArrayViewGUsbEE(_bind$16, 0, 0), undefined);
  const _bind$17 = [];
  const _tmp$13 = _M0MPB3Map3MapGsbE(new _M0TPB9ArrayViewGUsbEE(_bind$17, 0, 0), undefined);
  const _tmp$14 = new _M0TPB5ArrayGRP416AlexenderSokolov12moonmetamath3src4core15GoalAlternativeE([], 0);
  const _bind$18 = [];
  return new _M0TP416AlexenderSokolov12moonmetamath3src4core10GoalSearch(priority, active, target, _tmp$4, _tmp$5, _tmp$6, _tmp$7, _tmp$8, grammars, _tmp$10, _tmp$11, _tmp$12, _tmp$13, 0, 0, 1536, 0, _tmp$14, _M0MPB3Map3MapGsRPB5ArrayGRPB5ArrayGsEEE(new _M0TPB9ArrayViewGUsRPB5ArrayGRPB5ArrayGsEEEE(_bind$18, 0, 0), undefined));
}
function _M0FP416AlexenderSokolov12moonmetamath3src4core16goal__plan__json(repair) {
  const search = _M0FP416AlexenderSokolov12moonmetamath3src4core12goal__search(repair.session);
  const bases = new _M0TPB5ArrayGUOssRPB5ArrayGRPB5ArrayGsEEEE([], 0);
  const _bind = repair.paired;
  if (_bind === undefined) {
    _M0MPC15array5Array4pushGRP416AlexenderSokolov12moonmetamath3src4core11MMStepEventE(bases, { _0: undefined, _1: "current", _2: repair.session.stack });
    const _bind$2 = repair.search;
    if (_bind$2 === undefined) {
    } else {
      const _Some = _bind$2;
      const _search = _Some;
      const _bind$3 = _M0FP416AlexenderSokolov12moonmetamath3src4core21exact__summary__stack(_search.checkpoint_stack);
      if (_bind$3 === undefined) {
      } else {
        const _Some$2 = _bind$3;
        const _stack = _Some$2;
        _M0MPC15array5Array4pushGRP416AlexenderSokolov12moonmetamath3src4core11MMStepEventE(bases, { _0: undefined, _1: "checkpoint", _2: _stack });
      }
    }
  } else {
    const _Some = _bind;
    const _paired = _Some;
    const known = _M0FP416AlexenderSokolov12moonmetamath3src4core13paired__bases(_paired.paths);
    const _bind$2 = [];
    const seen = _M0MPB3Map3MapGsbE(new _M0TPB9ArrayViewGUsbEE(_bind$2, 0, 0), undefined);
    const _bind$3 = _paired.paths;
    const _bind$4 = _bind$3.len;
    const _bind$5 = _bind$3.buf;
    let _tmp = 0;
    while (true) {
      const _ = _tmp;
      if (_ < _bind$4) {
        const path = _bind$5[_];
        const current = _M0FP416AlexenderSokolov12moonmetamath3src4core16paired__base__id(known, path, "current");
        if (!_M0MPB3Map8containsGsbE(seen, current)) {
          _M0MPB3Map3setGsbE(seen, current, true);
          _M0MPC15array5Array4pushGRP416AlexenderSokolov12moonmetamath3src4core11MMStepEventE(bases, { _0: path.id, _1: "current", _2: path.session.stack });
        }
        const _bind$6 = _M0FP416AlexenderSokolov12moonmetamath3src4core21exact__summary__stack(path.checkpoint_stack);
        if (_bind$6 === undefined) {
        } else {
          const _Some$2 = _bind$6;
          const _stack = _Some$2;
          const checkpoint = _M0FP416AlexenderSokolov12moonmetamath3src4core16paired__base__id(known, path, "checkpoint");
          if (!_M0MPB3Map8containsGsbE(seen, checkpoint)) {
            _M0MPB3Map3setGsbE(seen, checkpoint, true);
            _M0MPC15array5Array4pushGRP416AlexenderSokolov12moonmetamath3src4core11MMStepEventE(bases, { _0: path.id, _1: "checkpoint", _2: _stack });
          }
        }
        _tmp = _ + 1 | 0;
        continue;
      } else {
        break;
      }
    }
  }
  const candidates = new _M0TPB5ArrayGRPC14json4JsonE([], 0);
  const hints = new _M0TPB5ArrayGRPC14json4JsonE([], 0);
  let labels_left = 64;
  const goal = search.target.expression;
  const depths = search.formula_grammar ? new _M0TPB5ArrayGiE([3, 5, 8], 3) : new _M0TPB5ArrayGiE([2, 3, 4, 5, 6, 7, 8], 7);
  const _bind$2 = bases.len;
  const _bind$3 = bases.buf;
  let _tmp = 0;
  while (true) {
    const _ = _tmp;
    if (_ < _bind$2) {
      const _foreach_element = _bind$3[_];
      const _path_id = _foreach_element._0;
      const _base = _foreach_element._1;
      const _stack = _foreach_element._2;
      if (candidates.len === 2 || labels_left === 0) {
        break;
      }
      let found = undefined;
      const _bind$4 = depths.len;
      const _bind$5 = depths.buf;
      let _tmp$2 = 0;
      while (true) {
        const _$2 = _tmp$2;
        if (_$2 < _bind$4) {
          const depth = _bind$5[_$2];
          found = _M0FP416AlexenderSokolov12moonmetamath3src4core25find__goal__proof_2einner(search, goal, _stack, depth, true);
          _L: {
            _L$2: {
              const _bind$6 = found;
              if (_bind$6 === undefined) {
                if (search.expanded >= search.expansion_limit) {
                  break _L$2;
                }
              } else {
                break _L$2;
              }
              break _L;
            }
            break;
          }
          _tmp$2 = _$2 + 1 | 0;
          continue;
        } else {
          break;
        }
      }
      const _bind$6 = search.root_alternatives;
      const _bind$7 = _bind$6.len;
      const _bind$8 = _bind$6.buf;
      let _tmp$3 = 0;
      while (true) {
        const _$2 = _tmp$3;
        if (_$2 < _bind$7) {
          const option = _bind$8[_$2];
          _L: {
            if (hints.len === 8) {
              break;
            }
            const _p = option.premises;
            let _tmp$4;
            let _p$2;
            _L$2: {
              _L$3: {
                const _p$3 = _p.len;
                const _p$4 = _p.buf;
                let _tmp$5 = 0;
                while (true) {
                  const _p$5 = _tmp$5;
                  if (_p$5 < _p$3) {
                    const _p$6 = _p$4[_p$5];
                    if (_p$6.len > 64) {
                      _p$2 = true;
                      break _L$3;
                    }
                    _tmp$5 = _p$5 + 1 | 0;
                    continue;
                  } else {
                    break;
                  }
                }
                _tmp$4 = false;
                break _L$2;
              }
              _tmp$4 = _p$2;
            }
            if (_tmp$4) {
              break _L;
            }
            const _tmp$5 = { _0: "rule", _1: _M0FP416AlexenderSokolov12moonmetamath3src4core7jstring(option.label) };
            const _p$3 = option.premises;
            const _p$4 = _M0MPC15array5Array20unsafe__make__uninitGRP416AlexenderSokolov12moonmetamath3src4core11MMStepEventE(_p$3.len);
            const _p$5 = _p$3.len;
            const _p$6 = _p$3.buf;
            let _tmp$6 = 0;
            while (true) {
              const _p$7 = _tmp$6;
              if (_p$7 < _p$5) {
                const _p$8 = _p$6[_p$7];
                const _p$9 = _M0FP416AlexenderSokolov12moonmetamath3src4core8jstrings(_p$8);
                _p$4.buf[_p$7] = _p$9;
                _tmp$6 = _p$7 + 1 | 0;
                continue;
              } else {
                break;
              }
            }
            const _p$7 = _p$4;
            const hint = _M0FP416AlexenderSokolov12moonmetamath3src4core7jobject(new _M0TPB5ArrayGUsRPC14json4JsonEE([_tmp$5, { _0: "premises", _1: new _M0DTPC14json4Json5Array(_p$7) }], 2));
            if (!_M0MPC15array5Array8containsGRPC14json4JsonE(hints, hint)) {
              _M0MPC15array5Array4pushGRP416AlexenderSokolov12moonmetamath3src4core11MMStepEventE(hints, hint);
            }
            break _L;
          }
          _tmp$3 = _$2 + 1 | 0;
          continue;
        } else {
          break;
        }
      }
      const _bind$9 = found;
      if (_bind$9 === undefined) {
      } else {
        const _Some = _bind$9;
        const _labels = _Some;
        if (!(_labels.len === 0)) {
          const _p = _labels.len;
          const _p$2 = labels_left;
          const used = _p < _p$2 ? _p : _p$2;
          const _tmp$4 = { _0: "base", _1: _M0FP416AlexenderSokolov12moonmetamath3src4core7jstring(_base) };
          const _bind$10 = _labels.len;
          const _bind$11 = used < 0 ? 0 : used > _bind$10 ? _bind$10 : used;
          const fields = new _M0TPB5ArrayGUsRPC14json4JsonEE([_tmp$4, { _0: "labels", _1: _M0FP416AlexenderSokolov12moonmetamath3src4core8jstrings(_M0MPC15array9ArrayView9to__ownedGsE(new _M0TPB9ArrayViewGsE(_labels.buf, 0, _bind$11))) }], 2);
          if (_path_id === undefined) {
          } else {
            const _Some$2 = _path_id;
            const _id = _Some$2;
            _M0MPC15array5Array4pushGRP416AlexenderSokolov12moonmetamath3src4core11MMStepEventE(fields, { _0: "path_id", _1: _M0FP416AlexenderSokolov12moonmetamath3src4core7jstring(_id) });
          }
          _M0MPC15array5Array4pushGRP416AlexenderSokolov12moonmetamath3src4core11MMStepEventE(candidates, _M0FP416AlexenderSokolov12moonmetamath3src4core7jobject(fields));
          labels_left = labels_left - used | 0;
        }
      }
      _tmp = _ + 1 | 0;
      continue;
    } else {
      break;
    }
  }
  const _tmp$2 = { _0: "candidates", _1: new _M0DTPC14json4Json5Array(candidates) };
  const _tmp$3 = { _0: "subgoals", _1: new _M0DTPC14json4Json5Array(hints) };
  const _p = search.inspected;
  const _tmp$4 = { _0: "inspected_rules", _1: _M0FP416AlexenderSokolov12moonmetamath3src4core7jnumber(_p.size) };
  const _tmp$5 = { _0: "rule_checks", _1: _M0FP416AlexenderSokolov12moonmetamath3src4core7jnumber(search.rule_checks) };
  const _p$2 = search.expanded_states;
  return _M0FP416AlexenderSokolov12moonmetamath3src4core7jobject(new _M0TPB5ArrayGUsRPC14json4JsonEE([_tmp$2, _tmp$3, _tmp$4, _tmp$5, { _0: "expanded_goals", _1: _M0FP416AlexenderSokolov12moonmetamath3src4core7jnumber(_p$2.size) }, { _0: "goal_visits", _1: _M0FP416AlexenderSokolov12moonmetamath3src4core7jnumber(search.expanded) }, { _0: "pattern_steps", _1: _M0FP416AlexenderSokolov12moonmetamath3src4core7jnumber(search.matches) }, { _0: "finish_reason", _1: _M0FP416AlexenderSokolov12moonmetamath3src4core24repair__optional__string(_M0FP416AlexenderSokolov12moonmetamath3src4core22repair__finish__reason(repair.session)) }], 8));
}
function _M0FP416AlexenderSokolov12moonmetamath3src4core14next__wire__id(prefix) {
  let digit = 0;
  while (true) {
    let _tmp;
    if (digit < _M0FP416AlexenderSokolov12moonmetamath3src4core12wire__serial.len) {
      const _bind = digit;
      if (_bind < 0 || _bind >= _M0FP416AlexenderSokolov12moonmetamath3src4core12wire__serial.len) {
        $panic();
      }
      _tmp = _M0FP416AlexenderSokolov12moonmetamath3src4core12wire__serial.buf[_bind] === 9;
    } else {
      _tmp = false;
    }
    if (_tmp) {
      const _bind = digit;
      if (_bind < 0 || _bind >= _M0FP416AlexenderSokolov12moonmetamath3src4core12wire__serial.len) {
        $panic();
      }
      _M0FP416AlexenderSokolov12moonmetamath3src4core12wire__serial.buf[_bind] = 0;
      digit = digit + 1 | 0;
      continue;
    } else {
      break;
    }
  }
  if (digit === _M0FP416AlexenderSokolov12moonmetamath3src4core12wire__serial.len) {
    _M0MPC15array5Array4pushGiE(_M0FP416AlexenderSokolov12moonmetamath3src4core12wire__serial, 1);
  } else {
    const _bind = digit;
    const _bind$2 = digit;
    if (_bind$2 < 0 || _bind$2 >= _M0FP416AlexenderSokolov12moonmetamath3src4core12wire__serial.len) {
      $panic();
    }
    const _bind$3 = _M0FP416AlexenderSokolov12moonmetamath3src4core12wire__serial.buf[_bind$2] + 1 | 0;
    if (_bind < 0 || _bind >= _M0FP416AlexenderSokolov12moonmetamath3src4core12wire__serial.len) {
      $panic();
    }
    _M0FP416AlexenderSokolov12moonmetamath3src4core12wire__serial.buf[_bind] = _bind$3;
  }
  const characters = new _M0TPB5ArrayGsE([], 0);
  let _tmp = _M0FP416AlexenderSokolov12moonmetamath3src4core12wire__serial.len - 1 | 0;
  while (true) {
    const i = _tmp;
    if (i >= 0) {
      if (i < 0 || i >= _M0FP416AlexenderSokolov12moonmetamath3src4core12wire__serial.len) {
        $panic();
      }
      _M0MPC15array5Array4pushGRP416AlexenderSokolov12moonmetamath3src4core11MMStepEventE(characters, _M0MPC13int3Int18to__string_2einner(_M0FP416AlexenderSokolov12moonmetamath3src4core12wire__serial.buf[i], 10));
      _tmp = i - 1 | 0;
      continue;
    } else {
      break;
    }
  }
  return `${prefix}${_M0MPC15array5Array4joinGsE(characters, _M0FP416AlexenderSokolov12moonmetamath3src4core14next__wire__idN6recordS6254)}`;
}
function _M0FP416AlexenderSokolov12moonmetamath3src4core25finish__repair__candidate(session) {
  const _bind = session.db.statements;
  const _bind$2 = session.target_index;
  if (_bind$2 < 0 || _bind$2 >= _bind.len) {
    $panic();
  }
  const target = _bind.buf[_bind$2];
  let _tmp;
  if (session.stack.len === 1) {
    const _bind$3 = session.stack;
    if (0 >= _bind$3.len) {
      $panic();
    }
    _tmp = _M0IPC15array5ArrayPB2Eq5equalGsE(_bind$3.buf[0], target.expression);
  } else {
    _tmp = false;
  }
  if (_tmp) {
    session.state = "complete";
    return true;
  }
  return false;
}
function _M0FP416AlexenderSokolov12moonmetamath3src4core19new__paired__repair(session, selection, path_limit) {
  return new _M0TP416AlexenderSokolov12moonmetamath3src4core14MMPairedRepair(selection, path_limit, new _M0TPB5ArrayGRP416AlexenderSokolov12moonmetamath3src4core12MMPairedPathE([new _M0TP416AlexenderSokolov12moonmetamath3src4core12MMPairedPath("p0", undefined, session, undefined, undefined, _M0DTPC14json4Json4Null__, undefined, undefined)], 1), new _M0TPB5ArrayGRP416AlexenderSokolov12moonmetamath3src4core15MMPairedAttemptE([], 0), undefined);
}
function _M0FP416AlexenderSokolov12moonmetamath3src4core24validate__repair__labels(session, labels) {
  const _bind = labels.len;
  const _bind$2 = labels.buf;
  let _tmp = 0;
  while (true) {
    const _ = _tmp;
    if (_ < _bind) {
      const label = _bind$2[_];
      const _bind$3 = _M0FP416AlexenderSokolov12moonmetamath3src4core14checked__label(session, label);
      if (_bind$3.$tag === 1) {
      } else {
        const _Err = _bind$3;
        const _e = _Err._0;
        return new _M0DTPB6ResultGuRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(_e);
      }
      _tmp = _ + 1 | 0;
      continue;
    } else {
      break;
    }
  }
  return new _M0DTPB6ResultGuRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE2Ok(undefined);
}
function _M0FP416AlexenderSokolov12moonmetamath3src4core13start__repair(database, target, limits, labels, search, paired) {
  if (labels.len > 1024) {
    return new _M0DTPB6ResultGRP416AlexenderSokolov12moonmetamath3src4core8MMRepairRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(_M0FP416AlexenderSokolov12moonmetamath3src4core11wire__error("InputError", "Repair prefix exceeds work budget"));
  }
  const _bind = _M0FP416AlexenderSokolov12moonmetamath3src4core12start__proof(database, target, limits);
  let session;
  if (_bind.$tag === 1) {
    const _Ok = _bind;
    session = _Ok._0;
  } else {
    const _Err = _bind;
    const _e = _Err._0;
    return new _M0DTPB6ResultGRP416AlexenderSokolov12moonmetamath3src4core8MMRepairRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(_e);
  }
  const _bind$2 = _M0FP416AlexenderSokolov12moonmetamath3src4core24validate__repair__labels(session, labels);
  if (_bind$2.$tag === 1) {
  } else {
    const _Err = _bind$2;
    const _e = _Err._0;
    return new _M0DTPB6ResultGRP416AlexenderSokolov12moonmetamath3src4core8MMRepairRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(_e);
  }
  const _bind$3 = labels.len;
  const _bind$4 = labels.buf;
  let _tmp = 0;
  while (true) {
    const _ = _tmp;
    if (_ < _bind$3) {
      const label = _bind$4[_];
      const _bind$5 = _M0FP416AlexenderSokolov12moonmetamath3src4core12apply__label(session, label);
      if (_bind$5.$tag === 1) {
      } else {
        const _Err = _bind$5;
        const _e = _Err._0;
        return new _M0DTPB6ResultGRP416AlexenderSokolov12moonmetamath3src4core8MMRepairRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(_e);
      }
      _tmp = _ + 1 | 0;
      continue;
    } else {
      break;
    }
  }
  const complete = _M0FP416AlexenderSokolov12moonmetamath3src4core25finish__repair__candidate(session);
  return new _M0DTPB6ResultGRP416AlexenderSokolov12moonmetamath3src4core8MMRepairRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE2Ok(new _M0TP416AlexenderSokolov12moonmetamath3src4core8MMRepair(session, search, _M0MPC16option6Option3mapGUsiERP416AlexenderSokolov12moonmetamath3src4core14MMPairedRepairE(paired, (options) => _M0FP416AlexenderSokolov12moonmetamath3src4core19new__paired__repair(session, options._0, options._1)), 0, labels.len, undefined, _M0DTPC14json4Json4Null__, !complete && labels.len === 1024 ? _M0FP416AlexenderSokolov12moonmetamath3src4core13start__repairN6constrS6284 : undefined));
}
function _M0FP416AlexenderSokolov12moonmetamath3src4core20apply__repair__label(session, label, index) {
  const witness = new _M0TPB8MutLocalGRPC14json4JsonE(_M0DTPC14json4Json4Null__);
  const _bind = _M0FP416AlexenderSokolov12moonmetamath3src4core27apply__label__with__witness(session, label, (payload) => {
    witness.val = payload;
  });
  if (_bind.$tag === 1) {
    const _Ok = _bind;
    const _event = _Ok._0;
    return new _M0DTPB6ResultGRP416AlexenderSokolov12moonmetamath3src4core11MMStepEventURP416AlexenderSokolov12moonmetamath3src4core7MMErrorRPC14json4JsonEE2Ok(_event);
  } else {
    const _Err = _bind;
    const _err = _Err._0;
    const rule = label.length > 256 ? _M0MPC16string10StringView9to__owned(_M0MPC16string6String21clamped__view_2einner(label, 0, _M0FP416AlexenderSokolov12moonmetamath3src4core20apply__repair__labelN6constrS6309)) : label;
    return new _M0DTPB6ResultGRP416AlexenderSokolov12moonmetamath3src4core11MMStepEventURP416AlexenderSokolov12moonmetamath3src4core7MMErrorRPC14json4JsonEE3Err({ _0: _err, _1: _M0FP416AlexenderSokolov12moonmetamath3src4core7jobject(new _M0TPB5ArrayGUsRPC14json4JsonEE([{ _0: "code", _1: _M0FP416AlexenderSokolov12moonmetamath3src4core7jstring(_err.code) }, { _0: "rule", _1: _M0FP416AlexenderSokolov12moonmetamath3src4core7jstring(rule) }, { _0: "rule_truncated", _1: _M0FP416AlexenderSokolov12moonmetamath3src4core5jbool(label.length > 256) }, { _0: "action_index", _1: _M0FP416AlexenderSokolov12moonmetamath3src4core7jnumber(index) }, { _0: "successful_step_count", _1: _M0FP416AlexenderSokolov12moonmetamath3src4core7jnumber(session.labels.len) }, { _0: "witness", _1: witness.val }], 6)) });
  }
}
function _M0FP416AlexenderSokolov12moonmetamath3src4core14submit__repair(repair, expected_round, base, labels) {
  _L: {
    _L$2: {
      const _bind = repair.search;
      if (_bind === undefined) {
        const _bind$2 = repair.paired;
        if (_bind$2 === undefined) {
        } else {
          break _L$2;
        }
      } else {
        break _L$2;
      }
      break _L;
    }
    return new _M0DTPB6ResultGuRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(_M0FP416AlexenderSokolov12moonmetamath3src4core11wire__error("InputError", "Search mode requires repair_try"));
  }
  let _tmp;
  if (expected_round !== (repair.rounds + 1 | 0)) {
    _tmp = true;
  } else {
    let _p;
    if (repair.session.state === "complete") {
      _p = "candidate";
    } else {
      const _p$2 = repair.stop_reason;
      _p = _p$2 === undefined ? "open" : "exhausted";
    }
    const _p$2 = "open";
    _tmp = !(_p === _p$2);
  }
  if (_tmp) {
    return new _M0DTPB6ResultGuRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(_M0FP416AlexenderSokolov12moonmetamath3src4core11wire__error("InvalidRepairRound", "Repair round is stale or closed"));
  }
  let rewind_to;
  switch (base) {
    case "current": {
      rewind_to = undefined;
      break;
    }
    case "checkpoint": {
      const _bind = repair.checkpoint;
      if (_bind === undefined) {
        return new _M0DTPB6ResultGuRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(_M0FP416AlexenderSokolov12moonmetamath3src4core11wire__error("InvalidCheckpoint", "No repair checkpoint"));
      } else {
        const _Some = _bind;
        const _step = _Some;
        rewind_to = _step;
      }
      break;
    }
    default: {
      return new _M0DTPB6ResultGuRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(_M0FP416AlexenderSokolov12moonmetamath3src4core11wire__error("InputError", "Expected current or checkpoint"));
    }
  }
  if (labels.len > 64) {
    return new _M0DTPB6ResultGuRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(_M0FP416AlexenderSokolov12moonmetamath3src4core11wire__error("InputError", "Repair batch exceeds action limit"));
  }
  const session = repair.session;
  const _bind$2 = _M0FP416AlexenderSokolov12moonmetamath3src4core24validate__repair__labels(session, labels);
  if (_bind$2.$tag === 1) {
  } else {
    const _Err = _bind$2;
    const _e = _Err._0;
    return new _M0DTPB6ResultGuRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(_e);
  }
  repair.rounds = repair.rounds + 1 | 0;
  repair.checkpoint = undefined;
  if (rewind_to === undefined) {
  } else {
    const _Some = rewind_to;
    const _step = _Some;
    if (_step > (1024 - repair.work | 0)) {
      repair.stop_reason = _M0FP416AlexenderSokolov12moonmetamath3src4core14submit__repairN6constrS6321;
      return new _M0DTPB6ResultGuRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE2Ok(undefined);
    }
    const _bind$3 = _M0FP416AlexenderSokolov12moonmetamath3src4core14rewind__prefix(session, _step, () => {
      const _p = repair.work;
      repair.work = _p + 1 | 0;
    });
    if (_bind$3.$tag === 1) {
    } else {
      const _Err = _bind$3;
      const _e = _Err._0;
      repair.stop_reason = _M0FP416AlexenderSokolov12moonmetamath3src4core14submit__repairN6constrS6322;
      return new _M0DTPB6ResultGuRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(_e);
    }
  }
  repair.failure = _M0DTPC14json4Json4Null__;
  const batch_start = session.labels.len;
  const _bind$3 = labels.len;
  let _tmp$2 = 0;
  while (true) {
    const index = _tmp$2;
    if (index < _bind$3) {
      if (repair.work === 1024) {
        repair.stop_reason = _M0FP416AlexenderSokolov12moonmetamath3src4core14submit__repairN6constrS6323;
        break;
      }
      if (index < 0 || index >= labels.len) {
        $panic();
      }
      const label = labels.buf[index];
      const _p = repair.work;
      repair.work = _p + 1 | 0;
      const _bind$4 = _M0FP416AlexenderSokolov12moonmetamath3src4core20apply__repair__label(session, label, index);
      if (_bind$4.$tag === 1) {
        if (_M0FP416AlexenderSokolov12moonmetamath3src4core25finish__repair__candidate(session)) {
          break;
        }
      } else {
        const _Err = _bind$4;
        const _x = _Err._0;
        const _e = _x._0;
        const _failure = _x._1;
        repair.failure = _failure;
        const _p$2 = _e.code;
        if (_p$2 === "resource_limit" || _p$2 === "ResourceLimit") {
          repair.stop_reason = _M0FP416AlexenderSokolov12moonmetamath3src4core14submit__repairN6constrS6324;
        } else {
          if (session.labels.len > batch_start) {
            repair.checkpoint = batch_start;
          }
        }
        break;
      }
      _tmp$2 = index + 1 | 0;
      continue;
    } else {
      break;
    }
  }
  const _p = session.state;
  const _p$2 = "complete";
  if (!(_p === _p$2)) {
    const _bind$4 = repair.stop_reason;
    if (_bind$4 === undefined) {
      if (repair.work === 1024) {
        repair.stop_reason = _M0FP416AlexenderSokolov12moonmetamath3src4core14submit__repairN6constrS6325;
      } else {
        if (repair.rounds === 2) {
          repair.stop_reason = _M0FP416AlexenderSokolov12moonmetamath3src4core14submit__repairN6constrS6326;
        }
      }
    }
  }
  let _p$3;
  if (repair.session.state === "complete") {
    _p$3 = "candidate";
  } else {
    const _p$4 = repair.stop_reason;
    _p$3 = _p$4 === undefined ? "open" : "exhausted";
  }
  const _p$4 = "open";
  if (!(_p$3 === _p$4)) {
    repair.checkpoint = undefined;
  }
  return new _M0DTPB6ResultGuRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE2Ok(undefined);
}
function _M0FP416AlexenderSokolov12moonmetamath3src4core20new__repair__attempt(base) {
  return new _M0TP416AlexenderSokolov12moonmetamath3src4core15MMRepairAttempt(base, "skipped", 0, 0, 0, _M0DTPC14json4Json4Null__, undefined, undefined);
}
function _M0FP416AlexenderSokolov12moonmetamath3src4core24complete__repair__tokens(witness, field) {
  const _bind = _M0FP416AlexenderSokolov12moonmetamath3src4core11json__field(witness, field);
  if (_bind === undefined) {
    return undefined;
  } else {
    const _Some = _bind;
    const _value = _Some;
    _L: {
      const _bind$2 = _M0FP416AlexenderSokolov12moonmetamath3src4core11json__field(_value, "truncated");
      if (_bind$2 === undefined) {
        break _L;
      } else {
        const _Some$2 = _bind$2;
        const _x = _Some$2;
        if (_x.$tag === 2) {
          _L$2: {
            const _bind$3 = _M0FP416AlexenderSokolov12moonmetamath3src4core11json__field(_value, "tokens");
            if (_bind$3 === undefined) {
              break _L$2;
            } else {
              const _Some$3 = _bind$3;
              const _x$2 = _Some$3;
              if (_x$2.$tag === 5) {
                const _Array = _x$2;
                const _items = _Array._0;
                if (_M0IPB6ResultPB2Eq5equalGiRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE(_M0FP416AlexenderSokolov12moonmetamath3src4core10field__int(_value, "token_count"), new _M0DTPB6ResultGiRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE2Ok(_items.len))) {
                  const tokens = new _M0TPB5ArrayGsE([], 0);
                  const _bind$4 = _items.len;
                  const _bind$5 = _items.buf;
                  let _tmp = 0;
                  while (true) {
                    const _ = _tmp;
                    if (_ < _bind$4) {
                      const item = _bind$5[_];
                      if (item.$tag === 4) {
                        const _String = item;
                        const _token = _String._0;
                        _M0MPC15array5Array4pushGRP416AlexenderSokolov12moonmetamath3src4core11MMStepEventE(tokens, _token);
                      } else {
                        return undefined;
                      }
                      _tmp = _ + 1 | 0;
                      continue;
                    } else {
                      break;
                    }
                  }
                  return tokens;
                } else {
                  return undefined;
                }
              } else {
                break _L$2;
              }
            }
          }
          return undefined;
        } else {
          break _L;
        }
      }
    }
    return undefined;
  }
}
function _M0FP416AlexenderSokolov12moonmetamath3src4core18repair__obligation(failure) {
  _L: {
    const _bind = _M0FP416AlexenderSokolov12moonmetamath3src4core11json__field(failure, "rule_truncated");
    if (_bind === undefined) {
      break _L;
    } else {
      const _Some = _bind;
      const _x = _Some;
      if (_x.$tag === 2) {
        const _bind$2 = _M0FP416AlexenderSokolov12moonmetamath3src4core13field__string(failure, "rule");
        if (_bind$2.$tag === 1) {
          const _Ok = _bind$2;
          const _rule = _Ok._0;
          const _bind$3 = _M0FP416AlexenderSokolov12moonmetamath3src4core11json__field(failure, "witness");
          if (_bind$3 === undefined) {
            return undefined;
          } else {
            const _Some$2 = _bind$3;
            const _witness = _Some$2;
            let condition;
            _L$2: {
              _L$3: {
                let code;
                _L$4: {
                  _L$5: {
                    const _bind$4 = _M0FP416AlexenderSokolov12moonmetamath3src4core13field__string(failure, "code");
                    if (_bind$4.$tag === 1) {
                      const _Ok$2 = _bind$4;
                      const _x$2 = _Ok$2._0;
                      switch (_x$2) {
                        case "StackUnderflow": {
                          const _bind$5 = _M0FP416AlexenderSokolov12moonmetamath3src4core10field__int(_witness, "required_stack_depth");
                          if (_bind$5.$tag === 1) {
                            const _Ok$3 = _bind$5;
                            const _depth = _Ok$3._0;
                            const _bind$6 = _M0FP416AlexenderSokolov12moonmetamath3src4core10field__int(_witness, "actual_stack_depth");
                            if (_bind$6.$tag === 1) {
                              condition = new _M0DTP416AlexenderSokolov12moonmetamath3src4core15RepairCondition10StackDepth(_depth);
                            } else {
                              return undefined;
                            }
                          } else {
                            return undefined;
                          }
                          break;
                        }
                        case "EssentialMismatch": {
                          code = _x$2;
                          break _L$5;
                        }
                        case "TypecodeMismatch": {
                          code = _x$2;
                          break _L$5;
                        }
                        case "DisjointViolation": {
                          _L$6: {
                            _L$7: {
                              const _bind$6 = _M0FP416AlexenderSokolov12moonmetamath3src4core24complete__repair__tokens(_witness, "expected");
                              if (_bind$6 === undefined) {
                                break _L$7;
                              } else {
                                const _Some$3 = _bind$6;
                                const _x$3 = _Some$3;
                                if (_x$3.len === 2) {
                                  const _left = _x$3.buf[0];
                                  const _right = _x$3.buf[1];
                                  _L$8: {
                                    _L$9: {
                                      const _bind$7 = _M0FP416AlexenderSokolov12moonmetamath3src4core24complete__repair__tokens(_witness, "actual");
                                      if (_bind$7 === undefined) {
                                        break _L$9;
                                      } else {
                                        const _Some$4 = _bind$7;
                                        const _x$4 = _Some$4;
                                        if (_x$4.len === 2) {
                                          const _x$5 = _x$4.buf[0];
                                          const _y = _x$4.buf[1];
                                          condition = new _M0DTP416AlexenderSokolov12moonmetamath3src4core15RepairCondition12DisjointPair(_left, _right, _x$5, _y);
                                        } else {
                                          break _L$9;
                                        }
                                      }
                                      break _L$8;
                                    }
                                    return undefined;
                                  }
                                } else {
                                  break _L$7;
                                }
                              }
                              break _L$6;
                            }
                            return undefined;
                          }
                          break;
                        }
                        default: {
                          break _L$3;
                        }
                      }
                    } else {
                      break _L$3;
                    }
                    break _L$4;
                  }
                  _L$6: {
                    _L$7: {
                      const _bind$4 = _M0FP416AlexenderSokolov12moonmetamath3src4core11json__field(_witness, "hypothesis_truncated");
                      if (_bind$4 === undefined) {
                        break _L$7;
                      } else {
                        const _Some$3 = _bind$4;
                        const _x$2 = _Some$3;
                        if (_x$2.$tag === 2) {
                          const _bind$5 = _M0FP416AlexenderSokolov12moonmetamath3src4core13field__string(_witness, "hypothesis");
                          if (_bind$5.$tag === 1) {
                            const _Ok$2 = _bind$5;
                            const _hypothesis = _Ok$2._0;
                            const _bind$6 = _M0FP416AlexenderSokolov12moonmetamath3src4core24complete__repair__tokens(_witness, "actual");
                            if (_bind$6 === undefined) {
                              return undefined;
                            } else {
                              const _bind$7 = _M0FP416AlexenderSokolov12moonmetamath3src4core24complete__repair__tokens(_witness, "expected");
                              if (_bind$7 === undefined) {
                                return undefined;
                              } else {
                                const _Some$4 = _bind$7;
                                const _expected = _Some$4;
                                if (code === "EssentialMismatch") {
                                  condition = new _M0DTP416AlexenderSokolov12moonmetamath3src4core15RepairCondition19EssentialExpression(_hypothesis, _expected);
                                } else {
                                  if (_expected.len === 1) {
                                    const _typecode = _expected.buf[0];
                                    condition = new _M0DTP416AlexenderSokolov12moonmetamath3src4core15RepairCondition12FloatingType(_hypothesis, _typecode);
                                  } else {
                                    return undefined;
                                  }
                                }
                              }
                            }
                          } else {
                            return undefined;
                          }
                        } else {
                          break _L$7;
                        }
                      }
                      break _L$6;
                    }
                    return undefined;
                  }
                }
                break _L$2;
              }
              return undefined;
            }
            return new _M0TP416AlexenderSokolov12moonmetamath3src4core16RepairObligation(_rule, condition);
          }
        } else {
          return undefined;
        }
      } else {
        break _L;
      }
    }
  }
  return undefined;
}
function _M0FP416AlexenderSokolov12moonmetamath3src4core13paired__child(id, choice, result, parent) {
  const attempt = result.attempt;
  const _bind = _M0FP416AlexenderSokolov12moonmetamath3src4core18repair__obligation(attempt.failure);
  let obligation;
  if (_bind === undefined) {
    obligation = result.evidence === "resolved" ? undefined : parent.obligation;
  } else {
    const _Some = _bind;
    const _value = _Some;
    obligation = _value;
  }
  const _tmp = choice.session;
  const _tmp$2 = choice.checkpoint;
  const _tmp$3 = choice.checkpoint_stack;
  const _tmp$4 = attempt.failure;
  const _bind$2 = attempt.failure;
  let _tmp$5;
  if (_bind$2.$tag === 0) {
    _tmp$5 = undefined;
  } else {
    _tmp$5 = attempt.base;
  }
  return new _M0TP416AlexenderSokolov12moonmetamath3src4core12MMPairedPath(id, undefined, _tmp, _tmp$2, _tmp$3, _tmp$4, _tmp$5, obligation);
}
function _M0FP416AlexenderSokolov12moonmetamath3src4core22paired__evidence__rank(evidence) {
  switch (evidence) {
    case "resolved": {
      return 2;
    }
    case "repeated": {
      return 0;
    }
    default: {
      return 1;
    }
  }
}
function _M0FP416AlexenderSokolov12moonmetamath3src4core20paired__choice__rank(selection, progress, evidence) {
  return progress === 3 ? 10 : selection === "evidence" ? (Math.imul(_M0FP416AlexenderSokolov12moonmetamath3src4core22paired__evidence__rank(evidence), 3) | 0) + progress | 0 : progress;
}
function _M0FP416AlexenderSokolov12moonmetamath3src4core15paired__parents(paired, candidates) {
  const parents = new _M0TPB5ArrayGRP416AlexenderSokolov12moonmetamath3src4core12MMPairedPathE([], 0);
  const _bind = candidates.len;
  const _bind$2 = candidates.buf;
  let _tmp = 0;
  while (true) {
    const _ = _tmp;
    if (_ < _bind) {
      const candidate = _bind$2[_];
      const _p = paired.paths;
      const _p$2 = _p.len;
      const _p$3 = _p.buf;
      let _bind$3;
      let _tmp$2 = 0;
      while (true) {
        const _p$4 = _tmp$2;
        if (_p$4 < _p$2) {
          const _p$5 = _p$3[_p$4];
          if (_M0IPC16option6OptionPB2Eq5equalGsE(_p$5.id, candidate.path_id)) {
            _bind$3 = _p$4;
            break;
          }
          _tmp$2 = _p$4 + 1 | 0;
          continue;
        } else {
          _bind$3 = undefined;
          break;
        }
      }
      let parent;
      if (_bind$3 === undefined) {
        return new _M0DTPB6ResultGRPB5ArrayGRP416AlexenderSokolov12moonmetamath3src4core12MMPairedPathERP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(_M0FP416AlexenderSokolov12moonmetamath3src4core11wire__error("UnknownRepairPath", "Unknown or expired repair path"));
      } else {
        const _Some = _bind$3;
        const _index = _Some;
        const _bind$4 = paired.paths;
        if (_index < 0 || _index >= _bind$4.len) {
          $panic();
        }
        parent = _bind$4.buf[_index];
      }
      const _bind$4 = candidate.base;
      switch (_bind$4) {
        case "current": {
          break;
        }
        case "checkpoint": {
          const _p$4 = candidate.base;
          const _bind$5 = _p$4 === "checkpoint" ? parent.checkpoint : undefined;
          if (_bind$5 === undefined) {
            return new _M0DTPB6ResultGRPB5ArrayGRP416AlexenderSokolov12moonmetamath3src4core12MMPairedPathERP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(_M0FP416AlexenderSokolov12moonmetamath3src4core11wire__error("InvalidCheckpoint", "No checkpoint on repair path"));
          }
          break;
        }
        default: {
          return new _M0DTPB6ResultGRPB5ArrayGRP416AlexenderSokolov12moonmetamath3src4core12MMPairedPathERP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(_M0FP416AlexenderSokolov12moonmetamath3src4core11wire__error("InputError", "Expected current or checkpoint"));
        }
      }
      const _bind$6 = _M0FP416AlexenderSokolov12moonmetamath3src4core24validate__repair__labels(parent.session, candidate.labels);
      if (_bind$6.$tag === 1) {
      } else {
        const _Err = _bind$6;
        const _err = _Err._0;
        return new _M0DTPB6ResultGRPB5ArrayGRP416AlexenderSokolov12moonmetamath3src4core12MMPairedPathERP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(_err);
      }
      _M0MPC15array5Array4pushGRP416AlexenderSokolov12moonmetamath3src4core11MMStepEventE(parents, parent);
      _tmp = _ + 1 | 0;
      continue;
    } else {
      break;
    }
  }
  if (candidates.len === 2) {
    if (0 >= candidates.len) {
      $panic();
    }
    const first = candidates.buf[0];
    if (1 >= candidates.len) {
      $panic();
    }
    const second = candidates.buf[1];
    if (0 >= parents.len) {
      $panic();
    }
    const _tmp$2 = _M0FP416AlexenderSokolov12moonmetamath3src4core20paired__base__labels(parents.buf[0], first.base);
    if (1 >= parents.len) {
      $panic();
    }
    if (_M0IPC15array9ArrayViewPB2Eq5equalGsE(_tmp$2, _M0FP416AlexenderSokolov12moonmetamath3src4core20paired__base__labels(parents.buf[1], second.base))) {
      const _p = first.labels.len;
      const _p$2 = second.labels.len;
      const shared = _p < _p$2 ? _p : _p$2;
      const _bind$3 = first.labels;
      const _bind$4 = _bind$3.len;
      const _bind$5 = shared < 0 ? 0 : shared > _bind$4 ? _bind$4 : shared;
      const _tmp$3 = new _M0TPB9ArrayViewGsE(_bind$3.buf, 0, _bind$5);
      const _bind$6 = second.labels;
      const _bind$7 = _bind$6.len;
      const _bind$8 = shared < 0 ? 0 : shared > _bind$7 ? _bind$7 : shared;
      if (_M0IPC15array9ArrayViewPB2Eq5equalGsE(_tmp$3, new _M0TPB9ArrayViewGsE(_bind$6.buf, 0, _bind$8))) {
        return new _M0DTPB6ResultGRPB5ArrayGRP416AlexenderSokolov12moonmetamath3src4core12MMPairedPathERP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(_M0FP416AlexenderSokolov12moonmetamath3src4core11wire__error("InputError", "Paired candidates must diverge"));
      }
    }
  }
  return new _M0DTPB6ResultGRPB5ArrayGRP416AlexenderSokolov12moonmetamath3src4core12MMPairedPathERP416AlexenderSokolov12moonmetamath3src4core7MMErrorE2Ok(parents);
}
function _M0FP416AlexenderSokolov12moonmetamath3src4core15paired__reserve(repair, candidates, parents) {
  if (candidates.len !== 2) {
    return 0;
  }
  if (0 >= parents.len) {
    $panic();
  }
  const _p = parents.buf[0];
  if (0 >= candidates.len) {
    $panic();
  }
  const _p$2 = candidates.buf[0].base;
  const first = _M0MPC16option6Option10unwrap__orGiE(_p$2 === "checkpoint" ? _p.checkpoint : undefined, 0) + 1 | 0;
  if (1 >= parents.len) {
    $panic();
  }
  const _p$3 = parents.buf[1];
  if (1 >= candidates.len) {
    $panic();
  }
  const _p$4 = candidates.buf[1].base;
  const second = _M0MPC16option6Option10unwrap__orGiE(_p$4 === "checkpoint" ? _p$3.checkpoint : undefined, 0) + 1 | 0;
  return (first + second | 0) <= (1024 - repair.work | 0) ? second : 0;
}
function _M0FP416AlexenderSokolov12moonmetamath3src4core21retain__paired__paths(paired, choices, round) {
  const retained = new _M0TPB5ArrayGRP416AlexenderSokolov12moonmetamath3src4core12MMPairedPathE([], 0);
  const _bind = choices.len;
  const _bind$2 = choices.buf;
  let _tmp = 0;
  while (true) {
    const _ = _tmp;
    if (_ < _bind) {
      const _foreach_element = _bind$2[_];
      const _path = _foreach_element._1;
      if (retained.len === paired.path_limit || _path.session.state === "complete") {
        if (retained.len === 0) {
          _M0MPC15array5Array4pushGRP416AlexenderSokolov12moonmetamath3src4core11MMStepEventE(retained, _path);
        }
        return retained;
      }
      let _tmp$2;
      let _p;
      _L: {
        _L$2: {
          const _p$2 = retained.len;
          const _p$3 = retained.buf;
          let _tmp$3 = 0;
          while (true) {
            const _p$4 = _tmp$3;
            if (_p$4 < _p$2) {
              const _p$5 = _p$3[_p$4];
              if (_M0IPC15array5ArrayPB2Eq5equalGsE(_p$5.session.labels, _path.session.labels)) {
                _p = true;
                break _L$2;
              }
              _tmp$3 = _p$4 + 1 | 0;
              continue;
            } else {
              break;
            }
          }
          _tmp$2 = false;
          break _L;
        }
        _tmp$2 = _p;
      }
      if (!_tmp$2) {
        _M0MPC15array5Array4pushGRP416AlexenderSokolov12moonmetamath3src4core11MMStepEventE(retained, _path);
      }
      _tmp = _ + 1 | 0;
      continue;
    } else {
      break;
    }
  }
  const _bind$3 = paired.paths.len;
  let _tmp$2 = 0;
  while (true) {
    const index = _tmp$2;
    if (index < _bind$3) {
      _L: {
        const _bind$4 = paired.paths;
        if (index < 0 || index >= _bind$4.len) {
          $panic();
        }
        const parent = _bind$4.buf[index];
        if (retained.len === paired.path_limit) {
          break;
        }
        let _tmp$3;
        let _tmp$4;
        let _p;
        _L$2: {
          _L$3: {
            const _p$2 = choices.len;
            const _p$3 = choices.buf;
            let _tmp$5 = 0;
            while (true) {
              const _p$4 = _tmp$5;
              if (_p$4 < _p$2) {
                const _p$5 = _p$3[_p$4];
                const _p$6 = paired.attempts;
                const _p$7 = _p$5._0;
                if (_p$7 < 0 || _p$7 >= _p$6.len) {
                  $panic();
                }
                if (_p$6.buf[_p$7].parent_id === parent.id) {
                  _p = true;
                  break _L$3;
                }
                _tmp$5 = _p$4 + 1 | 0;
                continue;
              } else {
                break;
              }
            }
            _tmp$4 = false;
            break _L$2;
          }
          _tmp$4 = _p;
        }
        if (_tmp$4) {
          _tmp$3 = true;
        } else {
          let _tmp$5;
          let _p$2;
          _L$3: {
            _L$4: {
              const _p$3 = retained.len;
              const _p$4 = retained.buf;
              let _tmp$6 = 0;
              while (true) {
                const _p$5 = _tmp$6;
                if (_p$5 < _p$3) {
                  const _p$6 = _p$4[_p$5];
                  if (_M0IPC15array5ArrayPB2Eq5equalGsE(_p$6.session.labels, parent.session.labels)) {
                    _p$2 = true;
                    break _L$4;
                  }
                  _tmp$6 = _p$5 + 1 | 0;
                  continue;
                } else {
                  break;
                }
              }
              _tmp$5 = false;
              break _L$3;
            }
            _tmp$5 = _p$2;
          }
          _tmp$3 = _tmp$5;
        }
        if (_tmp$3) {
          break _L;
        }
        let last_failure = undefined;
        let obligation = parent.obligation;
        const _bind$5 = paired.attempts;
        const _bind$6 = _bind$5.len;
        const _bind$7 = _bind$5.buf;
        let _tmp$5 = 0;
        while (true) {
          const _ = _tmp$5;
          if (_ < _bind$6) {
            const result = _bind$7[_];
            if (result.parent_id === parent.id && result.attempt.status === "failed") {
              last_failure = result.attempt;
              const _bind$8 = _M0FP416AlexenderSokolov12moonmetamath3src4core18repair__obligation(result.attempt.failure);
              if (_bind$8 === undefined) {
              } else {
                const _Some = _bind$8;
                const _value = _Some;
                obligation = _value;
              }
            }
            _tmp$5 = _ + 1 | 0;
            continue;
          } else {
            break;
          }
        }
        const _string_builder = _M0MPB13StringBuilder21StringBuilder_2einner(8);
        const _p$2 = "p";
        _string_builder.val = `${_string_builder.val}${_p$2}`;
        _M0MPB13StringBuilder13write__objectGiE(_string_builder, round);
        const _p$3 = "-hold-";
        _string_builder.val = `${_string_builder.val}${_p$3}`;
        _M0MPB13StringBuilder13write__objectGiE(_string_builder, index);
        _M0MPC15array5Array4pushGRP416AlexenderSokolov12moonmetamath3src4core11MMStepEventE(retained, new _M0TP416AlexenderSokolov12moonmetamath3src4core12MMPairedPath(_string_builder.val, parent.id, parent.session, parent.checkpoint, parent.checkpoint_stack, _M0MPC16option6Option10unwrap__orGRPC14json4JsonE(_M0MPC16option6Option3mapGRP416AlexenderSokolov12moonmetamath3src4core15MMRepairAttemptRPC14json4JsonE(last_failure, (attempt) => attempt.failure), parent.failure), _M0MPC16option6Option7map__orGRP416AlexenderSokolov12moonmetamath3src4core15MMRepairAttemptOsE(last_failure, parent.failure_base, (attempt) => attempt.base), obligation));
        break _L;
      }
      _tmp$2 = index + 1 | 0;
      continue;
    } else {
      break;
    }
  }
  return retained;
}
function _M0FP416AlexenderSokolov12moonmetamath3src4core26repair__obligation__passed(previous, session, event) {
  const _bind = previous.condition;
  switch (_bind.$tag) {
    case 0: {
      const _StackDepth = _bind;
      const _depth = _StackDepth._0;
      return event.popped === _depth;
    }
    case 1: {
      const _FloatingType = _bind;
      const _hypothesis = _FloatingType._0;
      const _typecode = _FloatingType._1;
      if (_M0MPC15array5Array8containsGsE(event.hypotheses, _hypothesis)) {
        const _bind$2 = session.db.statements;
        const _bind$3 = _M0MPB3Map2atGsiE(session.db.labels, _hypothesis);
        if (_bind$3 < 0 || _bind$3 >= _bind$2.len) {
          $panic();
        }
        const declaration = _bind$2.buf[_bind$3];
        if (declaration.kind === "$f") {
          const _bind$4 = declaration.expression;
          if (0 >= _bind$4.len) {
            $panic();
          }
          return _bind$4.buf[0] === _typecode;
        } else {
          return false;
        }
      } else {
        return false;
      }
    }
    case 2: {
      const _EssentialExpression = _bind;
      const _hypothesis$2 = _EssentialExpression._0;
      const _expected = _EssentialExpression._1;
      if (_M0MPC15array5Array8containsGsE(event.hypotheses, _hypothesis$2)) {
        const _bind$2 = session.db.statements;
        const _bind$3 = _M0MPB3Map2atGsiE(session.db.labels, _hypothesis$2);
        if (_bind$3 < 0 || _bind$3 >= _bind$2.len) {
          $panic();
        }
        const declaration = _bind$2.buf[_bind$3];
        const _bind$4 = session.db.statements;
        const _bind$5 = session.target_index;
        if (_bind$5 < 0 || _bind$5 >= _bind$4.len) {
          $panic();
        }
        const target = _bind$4.buf[_bind$5];
        const _bind$6 = [];
        const subst = _M0MPB3Map3MapGsRPB5ArrayGsEE(new _M0TPB9ArrayViewGUsRPB5ArrayGsEEE(_bind$6, 0, 0), undefined);
        const _bind$7 = event.substitutions;
        const _bind$8 = _bind$7.len;
        const _bind$9 = _bind$7.buf;
        let _tmp = 0;
        while (true) {
          const _ = _tmp;
          if (_ < _bind$8) {
            const _foreach_element = _bind$9[_];
            const _variable = _foreach_element._0;
            const _replacement = _foreach_element._1;
            _M0MPB3Map3setGsRPB5ArrayGsEE(subst, _variable, _replacement);
            _tmp = _ + 1 | 0;
            continue;
          } else {
            break;
          }
        }
        const _bind$10 = _M0FP416AlexenderSokolov12moonmetamath3src4core19bounded__substitute(declaration.expression, subst, _expected.len, target);
        if (_bind$10.$tag === 1) {
          const _Ok = _bind$10;
          const _actual = _Ok._0;
          return _M0IPC15array5ArrayPB2Eq5equalGsE(_actual, _expected);
        } else {
          return false;
        }
      } else {
        return false;
      }
    }
    default: {
      const _DisjointPair = _bind;
      const _left = _DisjointPair._0;
      const _right = _DisjointPair._1;
      const _bind$2 = session.db.statements;
      const _bind$3 = _M0MPB3Map2atGsiE(session.db.labels, event.label);
      if (_bind$3 < 0 || _bind$3 >= _bind$2.len) {
        $panic();
      }
      const declaration = _bind$2.buf[_bind$3];
      const _bind$4 = session.db.statements;
      const _bind$5 = session.target_index;
      if (_bind$5 < 0 || _bind$5 >= _bind$4.len) {
        $panic();
      }
      const active = _bind$4.buf[_bind$5].active_variables;
      if (_M0MPC15array5Array8containsGUssEE(declaration.disjoint, { _0: _left, _1: _right })) {
        let _tmp;
        const _p = event.substitutions;
        let _tmp$2;
        let _p$2;
        _L: {
          _L$2: {
            const _p$3 = _p.len;
            const _p$4 = _p.buf;
            let _tmp$3 = 0;
            while (true) {
              const _p$5 = _tmp$3;
              if (_p$5 < _p$3) {
                const _p$6 = _p$4[_p$5];
                let _tmp$4;
                if (_p$6._0 === _left) {
                  const _p$7 = _p$6._1;
                  let _tmp$5;
                  let _p$8;
                  _L$3: {
                    _L$4: {
                      const _p$9 = _p$7.len;
                      const _p$10 = _p$7.buf;
                      let _tmp$6 = 0;
                      while (true) {
                        const _p$11 = _tmp$6;
                        if (_p$11 < _p$9) {
                          const _p$12 = _p$10[_p$11];
                          if (_M0MPC15array5Array8containsGsE(active, _p$12)) {
                            _p$8 = true;
                            break _L$4;
                          }
                          _tmp$6 = _p$11 + 1 | 0;
                          continue;
                        } else {
                          break;
                        }
                      }
                      _tmp$5 = false;
                      break _L$3;
                    }
                    _tmp$5 = _p$8;
                  }
                  _tmp$4 = _tmp$5;
                } else {
                  _tmp$4 = false;
                }
                if (_tmp$4) {
                  _p$2 = true;
                  break _L$2;
                }
                _tmp$3 = _p$5 + 1 | 0;
                continue;
              } else {
                break;
              }
            }
            _tmp$2 = false;
            break _L;
          }
          _tmp$2 = _p$2;
        }
        if (_tmp$2) {
          const _p$3 = event.substitutions;
          let _tmp$3;
          let _p$4;
          _L$2: {
            _L$3: {
              const _p$5 = _p$3.len;
              const _p$6 = _p$3.buf;
              let _tmp$4 = 0;
              while (true) {
                const _p$7 = _tmp$4;
                if (_p$7 < _p$5) {
                  const _p$8 = _p$6[_p$7];
                  let _tmp$5;
                  if (_p$8._0 === _right) {
                    const _p$9 = _p$8._1;
                    let _tmp$6;
                    let _p$10;
                    _L$4: {
                      _L$5: {
                        const _p$11 = _p$9.len;
                        const _p$12 = _p$9.buf;
                        let _tmp$7 = 0;
                        while (true) {
                          const _p$13 = _tmp$7;
                          if (_p$13 < _p$11) {
                            const _p$14 = _p$12[_p$13];
                            if (_M0MPC15array5Array8containsGsE(active, _p$14)) {
                              _p$10 = true;
                              break _L$5;
                            }
                            _tmp$7 = _p$13 + 1 | 0;
                            continue;
                          } else {
                            break;
                          }
                        }
                        _tmp$6 = false;
                        break _L$4;
                      }
                      _tmp$6 = _p$10;
                    }
                    _tmp$5 = _tmp$6;
                  } else {
                    _tmp$5 = false;
                  }
                  if (_tmp$5) {
                    _p$4 = true;
                    break _L$3;
                  }
                  _tmp$4 = _p$7 + 1 | 0;
                  continue;
                } else {
                  break;
                }
              }
              _tmp$3 = false;
              break _L$2;
            }
            _tmp$3 = _p$4;
          }
          _tmp = _tmp$3;
        } else {
          _tmp = false;
        }
        return _tmp;
      } else {
        return false;
      }
    }
  }
}
function _M0FP416AlexenderSokolov12moonmetamath3src4core26review__repair__obligation(previous, session, event, failure) {
  if (event === undefined) {
    const _bind = _M0FP416AlexenderSokolov12moonmetamath3src4core18repair__obligation(failure);
    if (_bind === undefined) {
      return "other_failure";
    } else {
      const _Some = _bind;
      const _value = _Some;
      if (_M0IP416AlexenderSokolov12moonmetamath3src4core15RepairConditionPB2Eq5equal(_value.condition, previous.condition)) {
        return "repeated";
      } else {
        const _bind$2 = _value.condition;
        const _bind$3 = previous.condition;
        switch (_bind$2.$tag) {
          case 2: {
            if (_bind$3.$tag === 2) {
              return "different_instance";
            } else {
              return "other_failure";
            }
          }
          case 3: {
            if (_bind$3.$tag === 3) {
              return "different_instance";
            } else {
              return "other_failure";
            }
          }
          default: {
            return "other_failure";
          }
        }
      }
    }
  } else {
    const _Some = event;
    const _step = _Some;
    return _M0FP416AlexenderSokolov12moonmetamath3src4core26repair__obligation__passed(previous, session, _step) ? "resolved" : "different_instance";
  }
}
function _M0FP416AlexenderSokolov12moonmetamath3src4core16diagnostic__json(err) {
  return _M0FP416AlexenderSokolov12moonmetamath3src4core7jobject(new _M0TPB5ArrayGUsRPC14json4JsonEE([{ _0: "code", _1: _M0FP416AlexenderSokolov12moonmetamath3src4core7jstring(err.code) }, { _0: "message", _1: _M0FP416AlexenderSokolov12moonmetamath3src4core7jstring(err.message) }, { _0: "source", _1: _M0FP416AlexenderSokolov12moonmetamath3src4core7jstring(err.source) }, { _0: "start", _1: _M0FP416AlexenderSokolov12moonmetamath3src4core7jnumber(err.start) }, { _0: "end", _1: _M0FP416AlexenderSokolov12moonmetamath3src4core7jnumber(err.end) }, { _0: "line", _1: _M0FP416AlexenderSokolov12moonmetamath3src4core7jnumber(err.line) }, { _0: "column", _1: _M0FP416AlexenderSokolov12moonmetamath3src4core7jnumber(err.column) }], 7));
}
function _M0FP416AlexenderSokolov12moonmetamath3src4core30run__repair__candidate_2einner(repair, original, candidate, attempt, prefix, reserve, keep_partial, observed) {
  const ceiling = 1024 - reserve | 0;
  const needed = _M0MPC16option6Option10unwrap__orGiE(prefix, 0) + 1 | 0;
  const _p = repair.work;
  if (!(needed <= (ceiling - _p | 0))) {
    attempt.skip_reason = _M0FP416AlexenderSokolov12moonmetamath3src4core30run__repair__candidate_2einnerN6constrS6570;
    return undefined;
  }
  let trial;
  if (prefix === undefined) {
    trial = _M0FP416AlexenderSokolov12moonmetamath3src4core13copy__session(original);
  } else {
    const _Some = prefix;
    const _step = _Some;
    const _bind = _M0FP416AlexenderSokolov12moonmetamath3src4core14replay__prefix(original, _step, () => {
      const _p$2 = repair.work;
      repair.work = _p$2 + 1 | 0;
      attempt.replay_calls = attempt.replay_calls + 1 | 0;
    });
    if (_bind.$tag === 1) {
      const _Ok = _bind;
      trial = _Ok._0;
    } else {
      const _Err = _bind;
      const _err = _Err._0;
      attempt.status = "replay_failed";
      attempt.failure = _M0FP416AlexenderSokolov12moonmetamath3src4core16diagnostic__json(_err);
      return undefined;
    }
  }
  const baseline = _M0FP416AlexenderSokolov12moonmetamath3src4core24summarize__repair__stack(trial);
  const step = trial.labels.len;
  attempt.status = "incomplete";
  const _bind = candidate.labels.len;
  let _tmp = 0;
  while (true) {
    const index = _tmp;
    if (index < _bind) {
      if (repair.work === ceiling) {
        attempt.status = "work_limit";
        break;
      }
      attempt.attempted = attempt.attempted + 1 | 0;
      const _p$2 = repair.work;
      repair.work = _p$2 + 1 | 0;
      const _bind$2 = candidate.labels;
      if (index < 0 || index >= _bind$2.len) {
        $panic();
      }
      const label = _bind$2.buf[index];
      const _bind$3 = _M0FP416AlexenderSokolov12moonmetamath3src4core20apply__repair__label(trial, label, index);
      if (_bind$3.$tag === 1) {
        const _Ok = _bind$3;
        const _event = _Ok._0;
        if (observed === undefined) {
        } else {
          const _Some = observed;
          const _record = _Some;
          _record(trial, label, _event, _M0DTPC14json4Json4Null__);
        }
        attempt.applied = attempt.applied + 1 | 0;
        if (_M0FP416AlexenderSokolov12moonmetamath3src4core25finish__repair__candidate(trial)) {
          attempt.status = "candidate";
          break;
        }
      } else {
        const _Err = _bind$3;
        const _x = _Err._0;
        const _err = _x._0;
        const _failure = _x._1;
        if (observed === undefined) {
        } else {
          const _Some = observed;
          const _record = _Some;
          _record(trial, label, undefined, _failure);
        }
        attempt.failure = _failure;
        let _tmp$2;
        const _p$3 = _err.code;
        if (_p$3 === "resource_limit" || _p$3 === "ResourceLimit") {
          _tmp$2 = "resource_limit";
        } else {
          _tmp$2 = "failed";
        }
        attempt.status = _tmp$2;
        break;
      }
      _tmp = index + 1 | 0;
      continue;
    } else {
      break;
    }
  }
  attempt.finish_reason = _M0FP416AlexenderSokolov12moonmetamath3src4core22repair__finish__reason(trial);
  const _bind$2 = attempt.status;
  let rank;
  switch (_bind$2) {
    case "candidate": {
      rank = 3;
      break;
    }
    case "incomplete": {
      rank = 2;
      break;
    }
    case "failed": {
      rank = 1;
      break;
    }
    case "work_limit": {
      rank = keep_partial ? 1 : 0;
      break;
    }
    case "resource_limit": {
      rank = keep_partial ? 1 : 0;
      break;
    }
    default: {
      rank = 0;
    }
  }
  if (rank === 0 || (attempt.applied === 0 || _M0IPC15array5ArrayPB2Eq5equalGsE(trial.labels, original.labels))) {
    return undefined;
  }
  return new _M0TP416AlexenderSokolov12moonmetamath3src4core12RepairChoice(trial, step, baseline, rank);
}
function _M0FP416AlexenderSokolov12moonmetamath3src4core19try__paired__repair(repair, paired, expected_round, candidates) {
  let _tmp;
  if (expected_round !== (repair.rounds + 1 | 0)) {
    _tmp = true;
  } else {
    let _p;
    if (repair.session.state === "complete") {
      _p = "candidate";
    } else {
      const _p$2 = repair.stop_reason;
      _p = _p$2 === undefined ? "open" : "exhausted";
    }
    const _p$2 = "open";
    _tmp = !(_p === _p$2);
  }
  if (_tmp) {
    return new _M0DTPB6ResultGuRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(_M0FP416AlexenderSokolov12moonmetamath3src4core11wire__error("InvalidRepairRound", "Repair round is stale or closed"));
  }
  const _bind = _M0FP416AlexenderSokolov12moonmetamath3src4core15paired__parents(paired, candidates);
  let parents;
  if (_bind.$tag === 1) {
    const _Ok = _bind;
    parents = _Ok._0;
  } else {
    const _Err = _bind;
    const _err = _Err._0;
    return new _M0DTPB6ResultGuRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(_err);
  }
  const reserve = _M0FP416AlexenderSokolov12moonmetamath3src4core15paired__reserve(repair, candidates, parents);
  const bases = _M0FP416AlexenderSokolov12moonmetamath3src4core13paired__bases(paired.paths);
  paired.selected_candidate = undefined;
  paired.attempts = new _M0TPB5ArrayGRP416AlexenderSokolov12moonmetamath3src4core15MMPairedAttemptE([], 0);
  repair.rounds = expected_round;
  const choices = new _M0TPB5ArrayGUiRP416AlexenderSokolov12moonmetamath3src4core12MMPairedPathEE([], 0);
  const _bind$2 = candidates.len;
  let _tmp$2 = 0;
  while (true) {
    const index = _tmp$2;
    if (index < _bind$2) {
      _L: {
        if (index < 0 || index >= candidates.len) {
          $panic();
        }
        const candidate = candidates.buf[index];
        if (index < 0 || index >= parents.len) {
          $panic();
        }
        const parent = parents.buf[index];
        const _tmp$3 = parent.id;
        const _tmp$4 = _M0FP416AlexenderSokolov12moonmetamath3src4core16paired__base__id(bases, parent, candidate.base);
        const _tmp$5 = _M0FP416AlexenderSokolov12moonmetamath3src4core20new__repair__attempt(candidate.base);
        const _tmp$6 = _M0MPC16option6Option3mapGRP416AlexenderSokolov12moonmetamath3src4core16RepairObligationsE(parent.obligation, (value) => value.rule);
        const _bind$3 = parent.obligation;
        const result = new _M0TP416AlexenderSokolov12moonmetamath3src4core15MMPairedAttempt(_tmp$3, _tmp$4, _tmp$5, _tmp$6, undefined, _bind$3 === undefined ? "unavailable" : "not_attempted", 0);
        _M0MPC15array5Array4pushGRP416AlexenderSokolov12moonmetamath3src4core11MMStepEventE(paired.attempts, result);
        const _bind$4 = repair.stop_reason;
        if (_bind$4 === undefined) {
        } else {
          result.attempt.skip_reason = _M0FP416AlexenderSokolov12moonmetamath3src4core19try__paired__repairN6constrS6608;
          break _L;
        }
        const _tmp$7 = parent.session;
        const _tmp$8 = result.attempt;
        const _p = candidate.base;
        const choice = _M0FP416AlexenderSokolov12moonmetamath3src4core30run__repair__candidate_2einner(repair, _tmp$7, candidate, _tmp$8, _p === "checkpoint" ? parent.checkpoint : undefined, index === 0 ? reserve : 0, true, (session, label, event, failure) => {
          if (result.evidence === "not_attempted") {
            const _bind$5 = parent.obligation;
            if (_bind$5 === undefined) {
              return;
            } else {
              const _Some = _bind$5;
              const _previous = _Some;
              if (label === _previous.rule) {
                result.evidence = _M0FP416AlexenderSokolov12moonmetamath3src4core26review__repair__obligation(_previous, session, event, failure);
                return;
              } else {
                return;
              }
            }
          } else {
            return;
          }
        });
        if (result.attempt.status === "replay_failed") {
          repair.stop_reason = _M0FP416AlexenderSokolov12moonmetamath3src4core19try__paired__repairN6constrS6609;
        }
        if (choice === undefined) {
        } else {
          const _Some = choice;
          const _value = _Some;
          const _string_builder = _M0MPB13StringBuilder21StringBuilder_2einner(8);
          const _p$2 = "p";
          _string_builder.val = `${_string_builder.val}${_p$2}`;
          _M0MPB13StringBuilder13write__objectGiE(_string_builder, expected_round);
          const _p$3 = "-";
          _string_builder.val = `${_string_builder.val}${_p$3}`;
          _M0MPB13StringBuilder13write__objectGiE(_string_builder, index);
          const id = _string_builder.val;
          result.rank = _M0FP416AlexenderSokolov12moonmetamath3src4core20paired__choice__rank(paired.selection, _value.rank, result.evidence);
          result.result_path_id = id;
          _M0MPC15array5Array4pushGRP416AlexenderSokolov12moonmetamath3src4core11MMStepEventE(choices, { _0: index, _1: _M0FP416AlexenderSokolov12moonmetamath3src4core13paired__child(id, _value, result, parent) });
        }
        break _L;
      }
      _tmp$2 = index + 1 | 0;
      continue;
    } else {
      break;
    }
  }
  _M0MPC15array5Array8sort__byGUiRP416AlexenderSokolov12moonmetamath3src4core12MMPairedPathEE(choices, (left, right) => {
    const _bind$3 = paired.attempts;
    const _bind$4 = right._0;
    if (_bind$4 < 0 || _bind$4 >= _bind$3.len) {
      $panic();
    }
    const _tmp$3 = _bind$3.buf[_bind$4].rank;
    const _bind$5 = paired.attempts;
    const _bind$6 = left._0;
    if (_bind$6 < 0 || _bind$6 >= _bind$5.len) {
      $panic();
    }
    const rank = _tmp$3 - _bind$5.buf[_bind$6].rank | 0;
    return rank === 0 ? left._0 - right._0 | 0 : rank;
  });
  if (!(choices.len === 0)) {
    if (0 >= choices.len) {
      $panic();
    }
    paired.selected_candidate = choices.buf[0]._0;
  }
  paired.paths = _M0FP416AlexenderSokolov12moonmetamath3src4core21retain__paired__paths(paired, choices, expected_round);
  const _bind$3 = paired.paths;
  if (0 >= _bind$3.len) {
    $panic();
  }
  const first = _bind$3.buf[0];
  repair.session = first.session;
  repair.failure = first.failure;
  const _p = repair.session.state;
  const _p$2 = "complete";
  if (!(_p === _p$2)) {
    const _bind$4 = repair.stop_reason;
    if (_bind$4 === undefined) {
      if (repair.work === 1024) {
        repair.stop_reason = _M0FP416AlexenderSokolov12moonmetamath3src4core19try__paired__repairN6constrS6610;
      } else {
        if (repair.rounds === 4) {
          repair.stop_reason = _M0FP416AlexenderSokolov12moonmetamath3src4core19try__paired__repairN6constrS6611;
        }
      }
    }
  }
  let _tmp$3;
  let _tmp$4;
  if (repair.session.state === "complete") {
    _tmp$4 = "candidate";
  } else {
    const _p$3 = repair.stop_reason;
    _tmp$4 = _p$3 === undefined ? "open" : "exhausted";
  }
  if (_tmp$4 === "open") {
    _tmp$3 = first.checkpoint;
  } else {
    _tmp$3 = undefined;
  }
  repair.checkpoint = _tmp$3;
  return new _M0DTPB6ResultGuRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE2Ok(undefined);
}
function _M0FP416AlexenderSokolov12moonmetamath3src4core11try__repair(repair, expected_round, candidates) {
  const _bind = repair.search;
  let search;
  if (_bind === undefined) {
    return new _M0DTPB6ResultGuRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(_M0FP416AlexenderSokolov12moonmetamath3src4core11wire__error("InputError", "repair_try requires search mode"));
  } else {
    const _Some = _bind;
    search = _Some;
  }
  let _tmp;
  if (expected_round !== (repair.rounds + 1 | 0)) {
    _tmp = true;
  } else {
    let _p;
    if (repair.session.state === "complete") {
      _p = "candidate";
    } else {
      const _p$2 = repair.stop_reason;
      _p = _p$2 === undefined ? "open" : "exhausted";
    }
    const _p$2 = "open";
    _tmp = !(_p === _p$2);
  }
  if (_tmp) {
    return new _M0DTPB6ResultGuRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(_M0FP416AlexenderSokolov12moonmetamath3src4core11wire__error("InvalidRepairRound", "Repair round is stale or closed"));
  }
  const checkpoint = repair.checkpoint;
  const _bind$2 = candidates.len;
  const _bind$3 = candidates.buf;
  let _tmp$2 = 0;
  while (true) {
    const _ = _tmp$2;
    if (_ < _bind$2) {
      const candidate = _bind$3[_];
      const _bind$4 = candidate.base;
      switch (_bind$4) {
        case "current": {
          break;
        }
        case "checkpoint": {
          if (checkpoint === undefined) {
            return new _M0DTPB6ResultGuRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(_M0FP416AlexenderSokolov12moonmetamath3src4core11wire__error("InvalidCheckpoint", "No repair checkpoint"));
          }
          break;
        }
        default: {
          return new _M0DTPB6ResultGuRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(_M0FP416AlexenderSokolov12moonmetamath3src4core11wire__error("InputError", "Expected current or checkpoint"));
        }
      }
      const _bind$5 = _M0FP416AlexenderSokolov12moonmetamath3src4core24validate__repair__labels(repair.session, candidate.labels);
      if (_bind$5.$tag === 1) {
      } else {
        const _Err = _bind$5;
        const _err = _Err._0;
        return new _M0DTPB6ResultGuRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(_err);
      }
      _tmp$2 = _ + 1 | 0;
      continue;
    } else {
      break;
    }
  }
  repair.rounds = repair.rounds + 1 | 0;
  repair.checkpoint = undefined;
  repair.failure = _M0DTPC14json4Json4Null__;
  search.checkpoint_stack = undefined;
  search.selected_candidate = undefined;
  const _p = _M0MPC15array5Array20unsafe__make__uninitGRP416AlexenderSokolov12moonmetamath3src4core11MMStepEventE(candidates.len);
  const _p$2 = candidates.len;
  const _p$3 = candidates.buf;
  let _tmp$3 = 0;
  while (true) {
    const _p$4 = _tmp$3;
    if (_p$4 < _p$2) {
      const _p$5 = _p$3[_p$4];
      const _p$6 = _M0FP416AlexenderSokolov12moonmetamath3src4core20new__repair__attempt(_p$5.base);
      _p.buf[_p$4] = _p$6;
      _tmp$3 = _p$4 + 1 | 0;
      continue;
    } else {
      break;
    }
  }
  search.attempts = _p;
  let selected = undefined;
  let best_rank = 0;
  const _bind$4 = candidates.len;
  let _tmp$4 = 0;
  while (true) {
    const index = _tmp$4;
    if (index < _bind$4) {
      _L: {
        const _bind$5 = search.attempts;
        if (index < 0 || index >= _bind$5.len) {
          $panic();
        }
        const attempt = _bind$5.buf[index];
        _L$2: {
          _L$3: {
            if (best_rank === 3) {
              break _L$3;
            } else {
              const _bind$6 = repair.stop_reason;
              if (_bind$6 === undefined) {
              } else {
                break _L$3;
              }
            }
            break _L$2;
          }
          attempt.skip_reason = _M0FP416AlexenderSokolov12moonmetamath3src4core11try__repairN6constrS6656;
          break _L;
        }
        if (index < 0 || index >= candidates.len) {
          $panic();
        }
        const candidate = candidates.buf[index];
        const prefix = candidate.base === "checkpoint" ? checkpoint : undefined;
        const choice = _M0FP416AlexenderSokolov12moonmetamath3src4core30run__repair__candidate_2einner(repair, repair.session, candidate, attempt, prefix, 0, false, undefined);
        const _bind$6 = repair.failure;
        if (_bind$6.$tag === 0) {
          repair.failure = attempt.failure;
        }
        if (attempt.status === "replay_failed") {
          repair.stop_reason = _M0FP416AlexenderSokolov12moonmetamath3src4core11try__repairN6constrS6657;
          selected = undefined;
        }
        if (choice === undefined) {
        } else {
          const _Some = choice;
          const _choice = _Some;
          if (_choice.rank > best_rank) {
            best_rank = _choice.rank;
            selected = { _0: index, _1: _choice };
          }
        }
        break _L;
      }
      _tmp$4 = index + 1 | 0;
      continue;
    } else {
      break;
    }
  }
  const _bind$5 = selected;
  if (_bind$5 === undefined) {
  } else {
    const _Some = _bind$5;
    const _x = _Some;
    const _index = _x._0;
    const _choice = _x._1;
    repair.session = _choice.session;
    const _bind$6 = search.attempts;
    if (_index < 0 || _index >= _bind$6.len) {
      $panic();
    }
    repair.failure = _bind$6.buf[_index].failure;
    search.selected_candidate = _index;
  }
  const _p$4 = repair.session.state;
  const _p$5 = "complete";
  if (!(_p$4 === _p$5)) {
    const _bind$6 = repair.stop_reason;
    if (_bind$6 === undefined) {
      if (repair.work === 1024) {
        repair.stop_reason = _M0FP416AlexenderSokolov12moonmetamath3src4core11try__repairN6constrS6658;
      } else {
        if (repair.rounds === 4) {
          repair.stop_reason = _M0FP416AlexenderSokolov12moonmetamath3src4core11try__repairN6constrS6659;
        }
      }
    }
  }
  let _tmp$5;
  if (repair.session.state === "complete") {
    _tmp$5 = "candidate";
  } else {
    const _p$6 = repair.stop_reason;
    _tmp$5 = _p$6 === undefined ? "open" : "exhausted";
  }
  if (_tmp$5 === "open") {
    const _bind$6 = selected;
    if (_bind$6 === undefined) {
    } else {
      const _Some = _bind$6;
      const _x = _Some;
      const _choice = _x._1;
      repair.checkpoint = _choice.checkpoint;
      search.checkpoint_stack = _choice.checkpoint_stack;
    }
  }
  return new _M0DTPB6ResultGuRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE2Ok(undefined);
}
function _M0FP416AlexenderSokolov12moonmetamath3src4core16dispatch__repair(engine, req, op, limits) {
  if (op === "repair_start") {
    const _p = engine.sessions;
    const _tmp = _p.size;
    const _p$2 = engine.repairs;
    if ((_tmp + _p$2.size | 0) >= 64) {
      return new _M0DTPB6ResultGURPC14json4JsonRPC14json4JsonRPB5ArrayGRP416AlexenderSokolov12moonmetamath3src4core7MMErrorEERP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(_M0FP416AlexenderSokolov12moonmetamath3src4core11wire__error("ResourceLimit", "Session handle limit reached; reset context"));
    }
    const _bind = _M0FP416AlexenderSokolov12moonmetamath3src4core13field__string(req, "database_id");
    let owner;
    if (_bind.$tag === 1) {
      const _Ok = _bind;
      owner = _Ok._0;
    } else {
      const _Err = _bind;
      const _e = _Err._0;
      return new _M0DTPB6ResultGURPC14json4JsonRPC14json4JsonRPB5ArrayGRP416AlexenderSokolov12moonmetamath3src4core7MMErrorEERP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(_e);
    }
    const _bind$2 = _M0MPB3Map3getGsRP416AlexenderSokolov12moonmetamath3src4core10MMDatabaseE(engine.databases, owner);
    let db;
    if (_bind$2 === undefined) {
      return new _M0DTPB6ResultGURPC14json4JsonRPC14json4JsonRPB5ArrayGRP416AlexenderSokolov12moonmetamath3src4core7MMErrorEERP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(_M0FP416AlexenderSokolov12moonmetamath3src4core11wire__error("UnknownDatabase", "Unknown or expired database handle"));
    } else {
      const _Some = _bind$2;
      db = _Some;
    }
    const _bind$3 = _M0FP416AlexenderSokolov12moonmetamath3src4core13field__string(req, "target_label");
    let target;
    if (_bind$3.$tag === 1) {
      const _Ok = _bind$3;
      target = _Ok._0;
    } else {
      const _Err = _bind$3;
      const _e = _Err._0;
      return new _M0DTPB6ResultGURPC14json4JsonRPC14json4JsonRPB5ArrayGRP416AlexenderSokolov12moonmetamath3src4core7MMErrorEERP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(_e);
    }
    const _bind$4 = _M0FP416AlexenderSokolov12moonmetamath3src4core11json__field(req, "initial_labels");
    let prefix;
    if (_bind$4 === undefined) {
      prefix = new _M0TPB5ArrayGsE([], 0);
    } else {
      const _Some = _bind$4;
      const _value = _Some;
      const _bind$5 = _M0FP416AlexenderSokolov12moonmetamath3src4core14repair__labels(_value, 1024);
      if (_bind$5.$tag === 1) {
        const _Ok = _bind$5;
        prefix = _Ok._0;
      } else {
        const _Err = _bind$5;
        const _e = _Err._0;
        return new _M0DTPB6ResultGURPC14json4JsonRPC14json4JsonRPB5ArrayGRP416AlexenderSokolov12moonmetamath3src4core7MMErrorEERP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(_e);
      }
    }
    let search;
    let paired;
    _L: {
      _L$2: {
        const _bind$5 = _M0FP416AlexenderSokolov12moonmetamath3src4core11json__field(req, "mode");
        if (_bind$5 === undefined) {
          search = undefined;
          paired = undefined;
          break _L;
        } else {
          const _Some = _bind$5;
          const _x = _Some;
          if (_x.$tag === 4) {
            const _String = _x;
            const _x$2 = _String._0;
            switch (_x$2) {
              case "search": {
                search = new _M0TP416AlexenderSokolov12moonmetamath3src4core14MMRepairSearch(undefined, new _M0TPB5ArrayGRP416AlexenderSokolov12moonmetamath3src4core15MMRepairAttemptE([], 0), undefined);
                paired = undefined;
                break _L;
              }
              case "paired_search": {
                let selection;
                _L$3: {
                  _L$4: {
                    const _bind$6 = _M0FP416AlexenderSokolov12moonmetamath3src4core13field__string(req, "selection");
                    if (_bind$6.$tag === 1) {
                      const _Ok = _bind$6;
                      const _value = _Ok._0;
                      if (_value === "progress" || _value === "evidence") {
                        selection = _value;
                      } else {
                        break _L$4;
                      }
                    } else {
                      break _L$4;
                    }
                    break _L$3;
                  }
                  return new _M0DTPB6ResultGURPC14json4JsonRPC14json4JsonRPB5ArrayGRP416AlexenderSokolov12moonmetamath3src4core7MMErrorEERP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(_M0FP416AlexenderSokolov12moonmetamath3src4core11wire__error("InputError", "Expected progress or evidence selection"));
                }
                let path_limit;
                _L$4: {
                  _L$5: {
                    const _bind$6 = _M0FP416AlexenderSokolov12moonmetamath3src4core10field__int(req, "path_limit");
                    if (_bind$6.$tag === 1) {
                      const _Ok = _bind$6;
                      const _value = _Ok._0;
                      if (_value === 1 || _value === 2) {
                        path_limit = _value;
                      } else {
                        break _L$5;
                      }
                    } else {
                      break _L$5;
                    }
                    break _L$4;
                  }
                  return new _M0DTPB6ResultGURPC14json4JsonRPC14json4JsonRPB5ArrayGRP416AlexenderSokolov12moonmetamath3src4core7MMErrorEERP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(_M0FP416AlexenderSokolov12moonmetamath3src4core11wire__error("InputError", "Expected a path limit of 1 or 2"));
                }
                search = undefined;
                paired = { _0: selection, _1: path_limit };
                break _L;
              }
              default: {
                break _L$2;
              }
            }
          } else {
            break _L$2;
          }
        }
      }
      return new _M0DTPB6ResultGURPC14json4JsonRPC14json4JsonRPB5ArrayGRP416AlexenderSokolov12moonmetamath3src4core7MMErrorEERP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(_M0FP416AlexenderSokolov12moonmetamath3src4core11wire__error("InputError", "Expected search or paired_search repair mode"));
    }
    if (paired === undefined) {
      _L$2: {
        _L$3: {
          const _bind$5 = _M0FP416AlexenderSokolov12moonmetamath3src4core11json__field(req, "selection");
          if (_bind$5 === undefined) {
            const _bind$6 = _M0FP416AlexenderSokolov12moonmetamath3src4core11json__field(req, "path_limit");
            if (_bind$6 === undefined) {
            } else {
              break _L$3;
            }
          } else {
            break _L$3;
          }
          break _L$2;
        }
        return new _M0DTPB6ResultGURPC14json4JsonRPC14json4JsonRPB5ArrayGRP416AlexenderSokolov12moonmetamath3src4core7MMErrorEERP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(_M0FP416AlexenderSokolov12moonmetamath3src4core11wire__error("InputError", "Selection and path limit require paired_search"));
      }
    }
    const _bind$5 = _M0FP416AlexenderSokolov12moonmetamath3src4core13start__repair(db, target, limits, prefix, search, paired);
    let repair;
    if (_bind$5.$tag === 1) {
      const _Ok = _bind$5;
      repair = _Ok._0;
    } else {
      const _Err = _bind$5;
      const _e = _Err._0;
      return new _M0DTPB6ResultGURPC14json4JsonRPC14json4JsonRPB5ArrayGRP416AlexenderSokolov12moonmetamath3src4core7MMErrorEERP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(_e);
    }
    const id = _M0FP416AlexenderSokolov12moonmetamath3src4core14next__wire__id("repair-");
    _M0MPB3Map3setGsUsRP416AlexenderSokolov12moonmetamath3src4core8MMRepairEE(engine.repairs, id, { _0: owner, _1: repair });
    return new _M0DTPB6ResultGURPC14json4JsonRPC14json4JsonRPB5ArrayGRP416AlexenderSokolov12moonmetamath3src4core7MMErrorEERP416AlexenderSokolov12moonmetamath3src4core7MMErrorE2Ok({ _0: _M0FP416AlexenderSokolov12moonmetamath3src4core18repair__view__json(id, repair), _1: _M0DTPC14json4Json4Null__, _2: new _M0TPB5ArrayGRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE([], 0) });
  }
  const _bind = _M0FP416AlexenderSokolov12moonmetamath3src4core13field__string(req, "repair_id");
  let id;
  if (_bind.$tag === 1) {
    const _Ok = _bind;
    id = _Ok._0;
  } else {
    const _Err = _bind;
    const _e = _Err._0;
    return new _M0DTPB6ResultGURPC14json4JsonRPC14json4JsonRPB5ArrayGRP416AlexenderSokolov12moonmetamath3src4core7MMErrorEERP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(_e);
  }
  const _bind$2 = _M0MPB3Map3getGsUsRP416AlexenderSokolov12moonmetamath3src4core8MMRepairEE(engine.repairs, id);
  let repair;
  if (_bind$2 === undefined) {
    return new _M0DTPB6ResultGURPC14json4JsonRPC14json4JsonRPB5ArrayGRP416AlexenderSokolov12moonmetamath3src4core7MMErrorEERP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(_M0FP416AlexenderSokolov12moonmetamath3src4core11wire__error("UnknownRepair", "Unknown or expired repair handle"));
  } else {
    const _Some = _bind$2;
    const _x = _Some;
    repair = _x._1;
  }
  if (op === "goal_plan") {
    let _p;
    if (repair.session.state === "complete") {
      _p = "candidate";
    } else {
      const _p$2 = repair.stop_reason;
      _p = _p$2 === undefined ? "open" : "exhausted";
    }
    const _p$2 = "open";
    if (!(_p === _p$2)) {
      return new _M0DTPB6ResultGURPC14json4JsonRPC14json4JsonRPB5ArrayGRP416AlexenderSokolov12moonmetamath3src4core7MMErrorEERP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(_M0FP416AlexenderSokolov12moonmetamath3src4core11wire__error("InvalidRepairRound", "Goal planning requires an open repair"));
    }
    return new _M0DTPB6ResultGURPC14json4JsonRPC14json4JsonRPB5ArrayGRP416AlexenderSokolov12moonmetamath3src4core7MMErrorEERP416AlexenderSokolov12moonmetamath3src4core7MMErrorE2Ok({ _0: _M0FP416AlexenderSokolov12moonmetamath3src4core16goal__plan__json(repair), _1: _M0DTPC14json4Json4Null__, _2: new _M0TPB5ArrayGRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE([], 0) });
  }
  if (op === "repair_close") {
    _M0MPB3Map6removeGsUsRP416AlexenderSokolov12moonmetamath3src4core8MMRepairEE(engine.repairs, id);
    return new _M0DTPB6ResultGURPC14json4JsonRPC14json4JsonRPB5ArrayGRP416AlexenderSokolov12moonmetamath3src4core7MMErrorEERP416AlexenderSokolov12moonmetamath3src4core7MMErrorE2Ok({ _0: _M0DTPC14json4Json4Null__, _1: _M0DTPC14json4Json4Null__, _2: new _M0TPB5ArrayGRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE([], 0) });
  }
  if (op === "repair_export") {
    const _bind$3 = _M0FP416AlexenderSokolov12moonmetamath3src4core13field__string(req, "new_label");
    let label;
    if (_bind$3.$tag === 1) {
      const _Ok = _bind$3;
      label = _Ok._0;
    } else {
      const _Err = _bind$3;
      const _e = _Err._0;
      return new _M0DTPB6ResultGURPC14json4JsonRPC14json4JsonRPB5ArrayGRP416AlexenderSokolov12moonmetamath3src4core7MMErrorEERP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(_e);
    }
    const _bind$4 = _M0FP416AlexenderSokolov12moonmetamath3src4core21export__normal__proof(repair.session, label);
    let exported;
    if (_bind$4.$tag === 1) {
      const _Ok = _bind$4;
      exported = _Ok._0;
    } else {
      const _Err = _bind$4;
      const _e = _Err._0;
      return new _M0DTPB6ResultGURPC14json4JsonRPC14json4JsonRPB5ArrayGRP416AlexenderSokolov12moonmetamath3src4core7MMErrorEERP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(_e);
    }
    return new _M0DTPB6ResultGURPC14json4JsonRPC14json4JsonRPB5ArrayGRP416AlexenderSokolov12moonmetamath3src4core7MMErrorEERP416AlexenderSokolov12moonmetamath3src4core7MMErrorE2Ok({ _0: _M0FP416AlexenderSokolov12moonmetamath3src4core7jobject(new _M0TPB5ArrayGUsRPC14json4JsonEE([{ _0: "text", _1: _M0FP416AlexenderSokolov12moonmetamath3src4core7jstring(exported.text) }, { _0: "new_label", _1: _M0FP416AlexenderSokolov12moonmetamath3src4core7jstring(exported.new_label) }, { _0: "source_ids", _1: _M0FP416AlexenderSokolov12moonmetamath3src4core8jstrings(exported.source_ids) }], 3)), _1: _M0DTPC14json4Json4Null__, _2: new _M0TPB5ArrayGRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE([], 0) });
  }
  if (op === "repair_submit") {
    const _bind$3 = _M0FP416AlexenderSokolov12moonmetamath3src4core10field__int(req, "expected_round");
    let round;
    if (_bind$3.$tag === 1) {
      const _Ok = _bind$3;
      round = _Ok._0;
    } else {
      const _Err = _bind$3;
      const _e = _Err._0;
      return new _M0DTPB6ResultGURPC14json4JsonRPC14json4JsonRPB5ArrayGRP416AlexenderSokolov12moonmetamath3src4core7MMErrorEERP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(_e);
    }
    const _bind$4 = _M0FP416AlexenderSokolov12moonmetamath3src4core13field__string(req, "base");
    let base;
    if (_bind$4.$tag === 1) {
      const _Ok = _bind$4;
      base = _Ok._0;
    } else {
      const _Err = _bind$4;
      const _e = _Err._0;
      return new _M0DTPB6ResultGURPC14json4JsonRPC14json4JsonRPB5ArrayGRP416AlexenderSokolov12moonmetamath3src4core7MMErrorEERP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(_e);
    }
    const _bind$5 = _M0FP416AlexenderSokolov12moonmetamath3src4core14repair__labels(_M0MPC16option6Option10unwrap__orGRPC14json4JsonE(_M0FP416AlexenderSokolov12moonmetamath3src4core11json__field(req, "labels"), _M0DTPC14json4Json4Null__), 64);
    let labels;
    if (_bind$5.$tag === 1) {
      const _Ok = _bind$5;
      labels = _Ok._0;
    } else {
      const _Err = _bind$5;
      const _e = _Err._0;
      return new _M0DTPB6ResultGURPC14json4JsonRPC14json4JsonRPB5ArrayGRP416AlexenderSokolov12moonmetamath3src4core7MMErrorEERP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(_e);
    }
    const _bind$6 = _M0FP416AlexenderSokolov12moonmetamath3src4core14submit__repair(repair, round, base, labels);
    if (_bind$6.$tag === 1) {
    } else {
      const _Err = _bind$6;
      const _e = _Err._0;
      return new _M0DTPB6ResultGURPC14json4JsonRPC14json4JsonRPB5ArrayGRP416AlexenderSokolov12moonmetamath3src4core7MMErrorEERP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(_e);
    }
  }
  if (op === "repair_try") {
    const _bind$3 = _M0FP416AlexenderSokolov12moonmetamath3src4core10field__int(req, "expected_round");
    let round;
    if (_bind$3.$tag === 1) {
      const _Ok = _bind$3;
      round = _Ok._0;
    } else {
      const _Err = _bind$3;
      const _err = _Err._0;
      return new _M0DTPB6ResultGURPC14json4JsonRPC14json4JsonRPB5ArrayGRP416AlexenderSokolov12moonmetamath3src4core7MMErrorEERP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(_err);
    }
    const _tmp = _M0MPC16option6Option10unwrap__orGRPC14json4JsonE(_M0FP416AlexenderSokolov12moonmetamath3src4core11json__field(req, "candidates"), _M0DTPC14json4Json4Null__);
    const _bind$4 = repair.paired;
    const _bind$5 = _M0FP416AlexenderSokolov12moonmetamath3src4core18repair__candidates(_tmp, !(_bind$4 === undefined));
    let candidates;
    if (_bind$5.$tag === 1) {
      const _Ok = _bind$5;
      candidates = _Ok._0;
    } else {
      const _Err = _bind$5;
      const _err = _Err._0;
      return new _M0DTPB6ResultGURPC14json4JsonRPC14json4JsonRPB5ArrayGRP416AlexenderSokolov12moonmetamath3src4core7MMErrorEERP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(_err);
    }
    const _bind$6 = repair.paired;
    let result;
    if (_bind$6 === undefined) {
      result = _M0FP416AlexenderSokolov12moonmetamath3src4core11try__repair(repair, round, candidates);
    } else {
      const _Some = _bind$6;
      const _paired = _Some;
      result = _M0FP416AlexenderSokolov12moonmetamath3src4core19try__paired__repair(repair, _paired, round, candidates);
    }
    if (result.$tag === 1) {
    } else {
      const _Err = result;
      const _err = _Err._0;
      return new _M0DTPB6ResultGURPC14json4JsonRPC14json4JsonRPB5ArrayGRP416AlexenderSokolov12moonmetamath3src4core7MMErrorEERP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(_err);
    }
  }
  return new _M0DTPB6ResultGURPC14json4JsonRPC14json4JsonRPB5ArrayGRP416AlexenderSokolov12moonmetamath3src4core7MMErrorEERP416AlexenderSokolov12moonmetamath3src4core7MMErrorE2Ok({ _0: _M0FP416AlexenderSokolov12moonmetamath3src4core18repair__view__json(id, repair), _1: _M0DTPC14json4Json4Null__, _2: new _M0TPB5ArrayGRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE([], 0) });
}
function _M0FP416AlexenderSokolov12moonmetamath3src4core21normalize__source__id(name) {
  if (name === "" || (_M0MPC16string6String11has__prefix(name, _M0FP416AlexenderSokolov12moonmetamath3src4core21normalize__source__idN6recordS6811) || (_M0MPC16string6String8contains(name, _M0FP416AlexenderSokolov12moonmetamath3src4core21normalize__source__idN6recordS6812) || _M0MPC16string6String8contains(name, _M0FP416AlexenderSokolov12moonmetamath3src4core21normalize__source__idN6recordS6813)))) {
    return undefined;
  }
  const parts = new _M0TPB5ArrayGsE([], 0);
  const _it = _M0MPC16string6String5split(name, _M0FP416AlexenderSokolov12moonmetamath3src4core21normalize__source__idN6recordS6814);
  while (true) {
    const _bind = _M0MPB4Iter4nextGUsRPC14json4JsonEE(_it);
    if (_bind === undefined) {
      break;
    } else {
      const _Some = _bind;
      const _item = _Some;
      const part = _M0MPC16string10StringView9to__owned(_item);
      if (part === "." || part === "") {
        continue;
      }
      if (part === "..") {
        if (parts.len === 0) {
          return undefined;
        }
        _M0MPC15array5Array3popGUsRPB5ArrayGsEEE(parts);
      } else {
        _M0MPC15array5Array4pushGRP416AlexenderSokolov12moonmetamath3src4core11MMStepEventE(parts, part);
      }
      continue;
    }
  }
  return parts.len === 0 ? undefined : _M0MPC15array5Array4joinGsE(parts, _M0FP416AlexenderSokolov12moonmetamath3src4core21normalize__source__idN6recordS6815);
}
function _M0FP416AlexenderSokolov12moonmetamath3src4core19resolve__source__id(source, included) {
  if (_M0MPC16string6String11has__prefix(included, _M0FP416AlexenderSokolov12moonmetamath3src4core19resolve__source__idN6recordS6824) || (_M0MPC16string6String8contains(included, _M0FP416AlexenderSokolov12moonmetamath3src4core19resolve__source__idN6recordS6825) || _M0MPC16string6String8contains(included, _M0FP416AlexenderSokolov12moonmetamath3src4core19resolve__source__idN6recordS6826))) {
    return undefined;
  }
  const parts = _M0MPB4Iter9to__arrayGsE(_M0MPB4Iter3mapGRPC16string10StringViewsE(_M0MPC16string6String5split(source, _M0FP416AlexenderSokolov12moonmetamath3src4core19resolve__source__idN6recordS6827), (p) => _M0MPC16string10StringView9to__owned(p)));
  _M0MPC15array5Array3popGUsRPB5ArrayGsEEE(parts);
  return _M0FP416AlexenderSokolov12moonmetamath3src4core21normalize__source__id(parts.len === 0 ? included : `${_M0MPC15array5Array4joinGsE(parts, _M0FP416AlexenderSokolov12moonmetamath3src4core19resolve__source__idN6recordS6828)}/${included}`);
}
function _M0FP416AlexenderSokolov12moonmetamath3src4core13source__start(source) {
  return new _M0TP416AlexenderSokolov12moonmetamath3src4core7MMToken("", source, 0, 0, 1, 1);
}
function _M0FP416AlexenderSokolov12moonmetamath3src4core18next__parse__chunk(scanner) {
  const _bind = _M0FP416AlexenderSokolov12moonmetamath3src4core10scan__next(scanner);
  let first;
  if (_bind.$tag === 1) {
    const _Ok = _bind;
    const _x = _Ok._0;
    if (_x === undefined) {
      return new _M0DTPB6ResultGRPB5ArrayGRP416AlexenderSokolov12moonmetamath3src4core7MMTokenERP416AlexenderSokolov12moonmetamath3src4core7MMErrorE2Ok(new _M0TPB5ArrayGRP416AlexenderSokolov12moonmetamath3src4core7MMTokenE([], 0));
    } else {
      const _Some = _x;
      first = _Some;
    }
  } else {
    const _Err = _bind;
    const _error = _Err._0;
    return new _M0DTPB6ResultGRPB5ArrayGRP416AlexenderSokolov12moonmetamath3src4core7MMTokenERP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(_error);
  }
  const tokens = new _M0TPB5ArrayGRP416AlexenderSokolov12moonmetamath3src4core7MMTokenE([first], 1);
  if (first.text === "${" || first.text === "$}") {
    return new _M0DTPB6ResultGRPB5ArrayGRP416AlexenderSokolov12moonmetamath3src4core7MMTokenERP416AlexenderSokolov12moonmetamath3src4core7MMErrorE2Ok(tokens);
  }
  const is_include = first.text === "$[";
  if (first.text === "$.") {
    return new _M0DTPB6ResultGRPB5ArrayGRP416AlexenderSokolov12moonmetamath3src4core7MMTokenERP416AlexenderSokolov12moonmetamath3src4core7MMErrorE2Ok(tokens);
  }
  while (true) {
    const _bind$2 = _M0FP416AlexenderSokolov12moonmetamath3src4core10scan__next(scanner);
    if (_bind$2.$tag === 1) {
      const _Ok = _bind$2;
      const _x = _Ok._0;
      if (_x === undefined) {
        break;
      } else {
        const _Some = _x;
        const _token = _Some;
        _M0MPC15array5Array4pushGRP416AlexenderSokolov12moonmetamath3src4core11MMStepEventE(tokens, _token);
        if (is_include && tokens.len === 3 || !is_include && _token.text === "$.") {
          break;
        }
      }
    } else {
      const _Err = _bind$2;
      const _error = _Err._0;
      return new _M0DTPB6ResultGRPB5ArrayGRP416AlexenderSokolov12moonmetamath3src4core7MMTokenERP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(_error);
    }
    continue;
  }
  return new _M0DTPB6ResultGRPB5ArrayGRP416AlexenderSokolov12moonmetamath3src4core7MMTokenERP416AlexenderSokolov12moonmetamath3src4core7MMErrorE2Ok(tokens);
}
function _M0FP416AlexenderSokolov12moonmetamath3src4core9active__f(env, variable) {
  const _bind = env.hypotheses;
  const _bind$2 = _bind.len;
  const _bind$3 = _bind.buf;
  let _tmp = 0;
  while (true) {
    const _ = _tmp;
    if (_ < _bind$2) {
      const idx = _bind$3[_];
      const _bind$4 = env.statements;
      if (idx < 0 || idx >= _bind$4.len) {
        $panic();
      }
      const h = _bind$4.buf[idx];
      let _tmp$2;
      if (h.kind === "$f") {
        const _bind$5 = h.expression;
        if (1 >= _bind$5.len) {
          $panic();
        }
        _tmp$2 = _bind$5.buf[1] === variable;
      } else {
        _tmp$2 = false;
      }
      if (_tmp$2) {
        return idx;
      }
      _tmp = _ + 1 | 0;
      continue;
    } else {
      break;
    }
  }
  return undefined;
}
function _M0FP416AlexenderSokolov12moonmetamath3src4core18snapshot__disjoint(env) {
  const _bind = env.disjoint_snapshot;
  if (_bind === undefined) {
    const snapshot = _M0MPC15array5Array4copyGRP416AlexenderSokolov12moonmetamath3src4core11MMStepEventE(env.disjoint);
    env.disjoint_snapshot = snapshot;
    return snapshot;
  } else {
    const _Some = _bind;
    return _Some;
  }
}
function _M0FP416AlexenderSokolov12moonmetamath3src4core20snapshot__hypotheses(env) {
  const _bind = env.hypotheses_snapshot;
  if (_bind === undefined) {
    const _p = env.hypotheses;
    const _p$2 = _M0MPC15array5Array20unsafe__make__uninitGRP416AlexenderSokolov12moonmetamath3src4core11MMStepEventE(_p.len);
    const _p$3 = _p.len;
    const _p$4 = _p.buf;
    let _tmp = 0;
    while (true) {
      const _p$5 = _tmp;
      if (_p$5 < _p$3) {
        const _p$6 = _p$4[_p$5];
        const _p$7 = env.statements;
        if (_p$6 < 0 || _p$6 >= _p$7.len) {
          $panic();
        }
        const _p$8 = _p$7.buf[_p$6].label;
        _p$2.buf[_p$5] = _p$8;
        _tmp = _p$5 + 1 | 0;
        continue;
      } else {
        break;
      }
    }
    const snapshot = _p$2;
    env.hypotheses_snapshot = snapshot;
    return snapshot;
  } else {
    const _Some = _bind;
    return _Some;
  }
}
function _M0FP416AlexenderSokolov12moonmetamath3src4core19snapshot__variables(env) {
  const _bind = env.variables_snapshot;
  if (_bind === undefined) {
    const snapshot = _M0MPC15array5Array4copyGRP416AlexenderSokolov12moonmetamath3src4core11MMStepEventE(env.variables);
    env.variables_snapshot = snapshot;
    return snapshot;
  } else {
    const _Some = _bind;
    return _Some;
  }
}
function _M0FP416AlexenderSokolov12moonmetamath3src4core12valid__label(label) {
  if (label === "") {
    return false;
  }
  const _it = _M0MPC16string6String4iter(label);
  while (true) {
    const _bind = _M0MPB4Iter4nextGcE(_it);
    if (_bind === -1) {
      break;
    } else {
      const _Some = _bind;
      const _c = _Some;
      if (!(_c >= 65 && _c <= 90 || (_c >= 97 && _c <= 122 || (_c >= 48 && _c <= 57 || (_c === 45 || (_c === 95 || _c === 46)))))) {
        return false;
      }
      continue;
    }
  }
  return true;
}
function _M0FP416AlexenderSokolov12moonmetamath3src4core9add__decl(env, label, kind, expression, proof, first, last) {
  const _p = "";
  if (!(label === _p)) {
    if (!_M0FP416AlexenderSokolov12moonmetamath3src4core12valid__label(label)) {
      return new _M0DTPB6ResultGuRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(_M0FP416AlexenderSokolov12moonmetamath3src4core12token__error(first, "invalid_label", "Labels use letters, digits, hyphen, underscore, and period"));
    }
    if (_M0MPB3Map8containsGsiE(env.labels, label)) {
      return new _M0DTPB6ResultGuRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(_M0FP416AlexenderSokolov12moonmetamath3src4core12token__error(first, "duplicate_label", `Label already declared: ${label}`));
    }
    if (_M0MPB3Map8containsGsbE(env.constants, label) || _M0MPB3Map8containsGsbE(env.ever_variables, label)) {
      return new _M0DTPB6ResultGuRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(_M0FP416AlexenderSokolov12moonmetamath3src4core12token__error(first, "namespace_collision", "Label is already a mathematical symbol"));
    }
  }
  const mandatory = new _M0TPB5ArrayGsE([], 0);
  const mandatory_d = new _M0TPB5ArrayGUssEE([], 0);
  if (kind === "$a" || kind === "$p") {
    const variables = new _M0TPB5ArrayGsE([], 0);
    const _bind = expression.len;
    const _bind$2 = expression.buf;
    let _tmp = 0;
    while (true) {
      const _ = _tmp;
      if (_ < _bind) {
        const symbol = _bind$2[_];
        if (_M0MPC15array5Array8containsGsE(env.variables, symbol) && !_M0MPC15array5Array8containsGsE(variables, symbol)) {
          _M0MPC15array5Array4pushGRP416AlexenderSokolov12moonmetamath3src4core11MMStepEventE(variables, symbol);
        }
        _tmp = _ + 1 | 0;
        continue;
      } else {
        break;
      }
    }
    const _bind$3 = env.hypotheses;
    const _bind$4 = _bind$3.len;
    const _bind$5 = _bind$3.buf;
    let _tmp$2 = 0;
    while (true) {
      const _ = _tmp$2;
      if (_ < _bind$4) {
        const idx = _bind$5[_];
        const _bind$6 = env.statements;
        if (idx < 0 || idx >= _bind$6.len) {
          $panic();
        }
        const h = _bind$6.buf[idx];
        if (h.kind === "$e") {
          const _bind$7 = h.expression;
          const _bind$8 = _bind$7.len;
          const _bind$9 = _bind$7.buf;
          let _tmp$3 = 0;
          while (true) {
            const _$2 = _tmp$3;
            if (_$2 < _bind$8) {
              const symbol = _bind$9[_$2];
              if (_M0MPC15array5Array8containsGsE(env.variables, symbol) && !_M0MPC15array5Array8containsGsE(variables, symbol)) {
                _M0MPC15array5Array4pushGRP416AlexenderSokolov12moonmetamath3src4core11MMStepEventE(variables, symbol);
              }
              _tmp$3 = _$2 + 1 | 0;
              continue;
            } else {
              break;
            }
          }
        }
        _tmp$2 = _ + 1 | 0;
        continue;
      } else {
        break;
      }
    }
    const _bind$6 = variables.len;
    const _bind$7 = variables.buf;
    let _tmp$3 = 0;
    while (true) {
      const _ = _tmp$3;
      if (_ < _bind$6) {
        const variable = _bind$7[_];
        const _bind$8 = _M0FP416AlexenderSokolov12moonmetamath3src4core9active__f(env, variable);
        if (_bind$8 === undefined) {
          return new _M0DTPB6ResultGuRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(_M0FP416AlexenderSokolov12moonmetamath3src4core12token__error(first, "missing_floating", `Mandatory variable lacks active floating hypothesis: ${variable}`));
        }
        _tmp$3 = _ + 1 | 0;
        continue;
      } else {
        break;
      }
    }
    const _bind$8 = env.hypotheses;
    const _bind$9 = _bind$8.len;
    const _bind$10 = _bind$8.buf;
    let _tmp$4 = 0;
    while (true) {
      const _ = _tmp$4;
      if (_ < _bind$9) {
        const idx = _bind$10[_];
        const _bind$11 = env.statements;
        if (idx < 0 || idx >= _bind$11.len) {
          $panic();
        }
        const h = _bind$11.buf[idx];
        let _tmp$5;
        if (h.kind === "$e") {
          _tmp$5 = true;
        } else {
          let _tmp$6;
          if (h.kind === "$f") {
            const _bind$12 = h.expression;
            if (1 >= _bind$12.len) {
              $panic();
            }
            _tmp$6 = _M0MPC15array5Array8containsGsE(variables, _bind$12.buf[1]);
          } else {
            _tmp$6 = false;
          }
          _tmp$5 = _tmp$6;
        }
        if (_tmp$5) {
          _M0MPC15array5Array4pushGRP416AlexenderSokolov12moonmetamath3src4core11MMStepEventE(mandatory, h.label);
        }
        _tmp$4 = _ + 1 | 0;
        continue;
      } else {
        break;
      }
    }
    const _bind$11 = env.disjoint;
    const _bind$12 = _bind$11.len;
    const _bind$13 = _bind$11.buf;
    let _tmp$5 = 0;
    while (true) {
      const _ = _tmp$5;
      if (_ < _bind$12) {
        const pair = _bind$13[_];
        if (_M0MPC15array5Array8containsGsE(variables, pair._0) && _M0MPC15array5Array8containsGsE(variables, pair._1)) {
          _M0MPC15array5Array4pushGRP416AlexenderSokolov12moonmetamath3src4core11MMStepEventE(mandatory_d, pair);
        }
        _tmp$5 = _ + 1 | 0;
        continue;
      } else {
        break;
      }
    }
  }
  const index = env.statements.len;
  const declaration = new _M0TP416AlexenderSokolov12moonmetamath3src4core6MMDecl(label, kind, expression, proof, index, mandatory, mandatory_d, _M0FP416AlexenderSokolov12moonmetamath3src4core18snapshot__disjoint(env), _M0FP416AlexenderSokolov12moonmetamath3src4core19snapshot__variables(env), _M0FP416AlexenderSokolov12moonmetamath3src4core20snapshot__hypotheses(env), kind === "$p" ? "not_checked" : kind === "$a" ? "axiom" : "hypothesis", first.source, first.start, last.end, first.line, first.column);
  _M0MPC15array5Array4pushGRP416AlexenderSokolov12moonmetamath3src4core11MMStepEventE(env.statements, declaration);
  const _p$2 = "";
  if (!(label === _p$2)) {
    _M0MPB3Map3setGsiE(env.labels, label, index);
  }
  if (kind === "$f" || kind === "$e") {
    _M0MPC15array5Array4pushGiE(env.hypotheses, index);
    env.hypotheses_snapshot = undefined;
  }
  return new _M0DTPB6ResultGuRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE2Ok(undefined);
}
function _M0FP416AlexenderSokolov12moonmetamath3src4core17check__expression(env, expression, token) {
  if (expression.len === 0) {
    return new _M0DTPB6ResultGuRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(_M0FP416AlexenderSokolov12moonmetamath3src4core12token__error(token, "empty_expression", "Expression requires a constant typecode"));
  }
  const _tmp = env.constants;
  if (0 >= expression.len) {
    $panic();
  }
  if (!_M0MPB3Map8containsGsbE(_tmp, expression.buf[0])) {
    return new _M0DTPB6ResultGuRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(_M0FP416AlexenderSokolov12moonmetamath3src4core12token__error(token, "invalid_typecode", "Expression must start with an active constant typecode"));
  }
  const _bind = expression.len;
  const _bind$2 = expression.buf;
  let _tmp$2 = 0;
  while (true) {
    const _ = _tmp$2;
    if (_ < _bind) {
      const symbol = _bind$2[_];
      if (_M0MPC15array5Array8containsGsE(env.variables, symbol)) {
        const _bind$3 = _M0FP416AlexenderSokolov12moonmetamath3src4core9active__f(env, symbol);
        if (_bind$3 === undefined) {
          return new _M0DTPB6ResultGuRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(_M0FP416AlexenderSokolov12moonmetamath3src4core12token__error(token, "missing_floating", `Variable lacks an active floating hypothesis: ${symbol}`));
        }
      }
      if (!_M0MPB3Map8containsGsbE(env.constants, symbol) && !_M0MPC15array5Array8containsGsE(env.variables, symbol)) {
        return new _M0DTPB6ResultGuRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(_M0FP416AlexenderSokolov12moonmetamath3src4core12token__error(token, "undeclared_symbol", `Expression uses undeclared or inactive symbol: ${symbol}`));
      }
      _tmp$2 = _ + 1 | 0;
      continue;
    } else {
      break;
    }
  }
  return new _M0DTPB6ResultGuRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE2Ok(undefined);
}
function _M0FP416AlexenderSokolov12moonmetamath3src4core15pair__canonical(a, b) {
  return _M0IP016_24default__implPB7Compare2ltGsE(a, b) ? { _0: a, _1: b } : { _0: b, _1: a };
}
function _M0FP416AlexenderSokolov12moonmetamath3src4core12new__scanner(source, text, limits) {
  const eof = new _M0TP416AlexenderSokolov12moonmetamath3src4core7MMToken("", source, 0, 0, 1, 1);
  if (!_M0FP416AlexenderSokolov12moonmetamath3src4core13valid__limits(limits)) {
    return new _M0DTPB6ResultGRP416AlexenderSokolov12moonmetamath3src4core9MMScannerRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(_M0FP416AlexenderSokolov12moonmetamath3src4core12token__error(eof, "invalid_limits", "Limits must be nonnegative integers"));
  }
  if (text.length > limits.max_file_bytes) {
    return new _M0DTPB6ResultGRP416AlexenderSokolov12moonmetamath3src4core9MMScannerRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(_M0FP416AlexenderSokolov12moonmetamath3src4core12token__error(eof, "resource_limit", "Source exceeds max_file_bytes"));
  }
  let line = 1;
  let column = 1;
  let previous_cr = false;
  let offset = 0;
  const _it = _M0MPC16string6String4iter(text);
  while (true) {
    const _bind = _M0MPB4Iter4nextGcE(_it);
    if (_bind === -1) {
      break;
    } else {
      const _Some = _bind;
      const _c = _Some;
      if (_c < 32 && !_M0FP416AlexenderSokolov12moonmetamath3src4core13is__mm__space(_c) || _c > 126) {
        return new _M0DTPB6ResultGRP416AlexenderSokolov12moonmetamath3src4core9MMScannerRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(new _M0TP416AlexenderSokolov12moonmetamath3src4core7MMError("invalid_ascii", "Expected printable ASCII or standard whitespace", source, offset, offset + 1 | 0, line, column));
      }
      if (_c === 13) {
        line = line + 1 | 0;
        column = 1;
      } else {
        if (_c === 10) {
          if (!previous_cr) {
            line = line + 1 | 0;
          }
          column = 1;
        } else {
          column = column + 1 | 0;
        }
      }
      previous_cr = _c === 13;
      offset = offset + 1 | 0;
      continue;
    }
  }
  return new _M0DTPB6ResultGRP416AlexenderSokolov12moonmetamath3src4core9MMScannerRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE2Ok(new _M0TP416AlexenderSokolov12moonmetamath3src4core9MMScanner(source, text, limits, text.length, 0, 1, 1, false, undefined, 0));
}
function _M0FP416AlexenderSokolov12moonmetamath3src4core16prepare__scanner(source, text, limits) {
  const _bind = _M0FP416AlexenderSokolov12moonmetamath3src4core12new__scanner(source, text, limits);
  let scanner;
  if (_bind.$tag === 1) {
    const _Ok = _bind;
    scanner = _Ok._0;
  } else {
    const _Err = _bind;
    const _error = _Err._0;
    return new _M0DTPB6ResultGURP416AlexenderSokolov12moonmetamath3src4core9MMScanneriERP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(_error);
  }
  while (true) {
    const _bind$2 = _M0FP416AlexenderSokolov12moonmetamath3src4core10scan__next(scanner);
    if (_bind$2.$tag === 1) {
      const _Ok = _bind$2;
      const _x = _Ok._0;
      if (_x === undefined) {
        break;
      }
    } else {
      const _Err = _bind$2;
      const _error = _Err._0;
      return new _M0DTPB6ResultGURP416AlexenderSokolov12moonmetamath3src4core9MMScanneriERP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(_error);
    }
    continue;
  }
  const count = scanner.token_count;
  scanner.offset = 0;
  scanner.line = 1;
  scanner.column = 1;
  scanner.previous_cr = false;
  scanner.comment = undefined;
  scanner.token_count = 0;
  return new _M0DTPB6ResultGURP416AlexenderSokolov12moonmetamath3src4core9MMScanneriERP416AlexenderSokolov12moonmetamath3src4core7MMErrorE2Ok({ _0: scanner, _1: count });
}
function _M0FP416AlexenderSokolov12moonmetamath3src4core11parse__file(state, source, depth, include_at) {
  if (_M0MPB3Map8containsGsbE(state.visited, source)) {
    return new _M0DTPB6ResultGuRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE2Ok(undefined);
  }
  if (depth > state.limits.max_include_depth) {
    return new _M0DTPB6ResultGuRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(_M0FP416AlexenderSokolov12moonmetamath3src4core12token__error(include_at, "resource_limit", "Include depth exceeds max_include_depth"));
  }
  const _bind = _M0MPB3Map3getGssE(state.sources, source);
  let text;
  if (_bind === undefined) {
    return new _M0DTPB6ResultGuRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(_M0FP416AlexenderSokolov12moonmetamath3src4core12token__error(include_at, "missing_source", `Source is absent from bundle: ${source}`));
  } else {
    const _Some = _bind;
    text = _Some;
  }
  _M0MPB3Map3setGsbE(state.visited, source, true);
  const _bind$2 = _M0FP416AlexenderSokolov12moonmetamath3src4core16prepare__scanner(source, text, state.limits);
  let _bind$3;
  if (_bind$2.$tag === 1) {
    const _Ok = _bind$2;
    _bind$3 = _Ok._0;
  } else {
    const _Err = _bind$2;
    const _error = _Err._0;
    return new _M0DTPB6ResultGuRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(_error);
  }
  const _scanner = _bind$3._0;
  const _token_count = _bind$3._1;
  if (_token_count > (state.limits.max_tokens - state.token_count | 0)) {
    return new _M0DTPB6ResultGuRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(_M0FP416AlexenderSokolov12moonmetamath3src4core12token__error(include_at, "resource_limit", "Bundle exceeds max_tokens"));
  }
  state.token_count = state.token_count + _token_count | 0;
  const env = state.env;
  const scopes = new _M0TPB5ArrayGUiiiRP416AlexenderSokolov12moonmetamath3src4core7MMTokenEE([], 0);
  while (true) {
    const _bind$4 = _M0FP416AlexenderSokolov12moonmetamath3src4core18next__parse__chunk(_scanner);
    let tokens;
    if (_bind$4.$tag === 1) {
      const _Ok = _bind$4;
      tokens = _Ok._0;
    } else {
      const _Err = _bind$4;
      const _error = _Err._0;
      return new _M0DTPB6ResultGuRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(_error);
    }
    if (tokens.len === 0) {
      break;
    }
    let i = 0;
    const _bind$5 = i;
    if (_bind$5 < 0 || _bind$5 >= tokens.len) {
      $panic();
    }
    const first = tokens.buf[_bind$5];
    let kind = first.text;
    let label = "";
    i = i + 1 | 0;
    if (kind === "$[") {
      if (scopes.len !== 0) {
        return new _M0DTPB6ResultGuRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(_M0FP416AlexenderSokolov12moonmetamath3src4core12token__error(first, "include_in_scope", "Includes are allowed only at top level"));
      }
      let _tmp;
      if ((i + 1 | 0) >= tokens.len) {
        _tmp = true;
      } else {
        let _tmp$2;
        const _bind$6 = i + 1 | 0;
        if (_bind$6 < 0 || _bind$6 >= tokens.len) {
          $panic();
        }
        const _p = tokens.buf[_bind$6].text;
        const _p$2 = "$]";
        if (!(_p === _p$2)) {
          _tmp$2 = true;
        } else {
          const _bind$7 = i;
          if (_bind$7 < 0 || _bind$7 >= tokens.len) {
            $panic();
          }
          _tmp$2 = _M0MPC16string6String8contains(tokens.buf[_bind$7].text, _M0FP416AlexenderSokolov12moonmetamath3src4core11parse__fileN6recordS6974);
        }
        _tmp = _tmp$2;
      }
      if (_tmp) {
        return new _M0DTPB6ResultGuRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(_M0FP416AlexenderSokolov12moonmetamath3src4core12token__error(first, "invalid_include", "Include requires one filename followed by $] in the same source"));
      }
      const _bind$6 = i;
      if (_bind$6 < 0 || _bind$6 >= tokens.len) {
        $panic();
      }
      const _bind$7 = _M0FP416AlexenderSokolov12moonmetamath3src4core19resolve__source__id(source, tokens.buf[_bind$6].text);
      let included;
      if (_bind$7 === undefined) {
        const _bind$8 = i;
        if (_bind$8 < 0 || _bind$8 >= tokens.len) {
          $panic();
        }
        return new _M0DTPB6ResultGuRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(_M0FP416AlexenderSokolov12moonmetamath3src4core12token__error(tokens.buf[_bind$8], "invalid_source_id", "Include path must remain inside the logical bundle root"));
      } else {
        const _Some = _bind$7;
        included = _Some;
      }
      const _tmp$2 = depth + 1 | 0;
      const _bind$8 = i;
      if (_bind$8 < 0 || _bind$8 >= tokens.len) {
        $panic();
      }
      const _bind$9 = _M0FP416AlexenderSokolov12moonmetamath3src4core11parse__file(state, included, _tmp$2, tokens.buf[_bind$8]);
      if (_bind$9.$tag === 1) {
      } else {
        const _Err = _bind$9;
        const _error = _Err._0;
        return new _M0DTPB6ResultGuRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(_error);
      }
      i = i + 2 | 0;
      continue;
    }
    if (kind === "${") {
      const _bind$6 = _M0FP416AlexenderSokolov12moonmetamath3src4core9add__decl(env, "", kind, new _M0TPB5ArrayGsE([], 0), new _M0TPB5ArrayGsE([], 0), first, first);
      if (_bind$6.$tag === 0) {
        const _Err = _bind$6;
        const _e = _Err._0;
        return new _M0DTPB6ResultGuRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(_e);
      }
      _M0MPC15array5Array4pushGRP416AlexenderSokolov12moonmetamath3src4core11MMStepEventE(scopes, { _0: env.variables.len, _1: env.hypotheses.len, _2: env.disjoint.len, _3: first });
      continue;
    }
    if (kind === "$}") {
      const _bind$6 = _M0MPC15array5Array3popGUsRPB5ArrayGsEEE(scopes);
      if (_bind$6 === undefined) {
        return new _M0DTPB6ResultGuRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(_M0FP416AlexenderSokolov12moonmetamath3src4core12token__error(first, "unexpected_scope_end", "Scope closes outside this source"));
      } else {
        const _Some = _bind$6;
        const _x = _Some;
        const _v = _x._0;
        const _h = _x._1;
        const _d = _x._2;
        if (env.variables.len > _v) {
          env.variables_snapshot = undefined;
        }
        while (true) {
          if (env.variables.len > _v) {
            _M0MPC15array5Array3popGUsRPB5ArrayGsEEE(env.variables);
            continue;
          } else {
            break;
          }
        }
        if (env.hypotheses.len > _h) {
          env.hypotheses_snapshot = undefined;
        }
        while (true) {
          if (env.hypotheses.len > _h) {
            _M0MPC15array5Array3popGiE(env.hypotheses);
            continue;
          } else {
            break;
          }
        }
        if (env.disjoint.len > _d) {
          env.disjoint_snapshot = undefined;
        }
        while (true) {
          if (env.disjoint.len > _d) {
            const _bind$7 = _M0MPC15array5Array3popGUsRPB5ArrayGsEEE(env.disjoint);
            if (_bind$7 === undefined) {
            } else {
              const _Some$2 = _bind$7;
              const _pair = _Some$2;
              _M0MPB3Map6removeGUssEbE(env.disjoint_set, _pair);
            }
            continue;
          } else {
            break;
          }
        }
      }
      const _bind$7 = _M0FP416AlexenderSokolov12moonmetamath3src4core9add__decl(env, "", kind, new _M0TPB5ArrayGsE([], 0), new _M0TPB5ArrayGsE([], 0), first, first);
      if (_bind$7.$tag === 0) {
        const _Err = _bind$7;
        const _e = _Err._0;
        return new _M0DTPB6ResultGuRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(_e);
      }
      continue;
    }
    if (!_M0MPC16string6String11has__prefix(kind, _M0FP416AlexenderSokolov12moonmetamath3src4core11parse__fileN6recordS6975)) {
      label = kind;
      if (i >= tokens.len) {
        return new _M0DTPB6ResultGuRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(_M0FP416AlexenderSokolov12moonmetamath3src4core12token__error(first, "unclosed_declaration", "Label must precede a declaration in the same source"));
      }
      const _bind$6 = i;
      if (_bind$6 < 0 || _bind$6 >= tokens.len) {
        $panic();
      }
      kind = tokens.buf[_bind$6].text;
      i = i + 1 | 0;
      let _tmp;
      const _p = kind;
      const _p$2 = "$f";
      if (!(_p === _p$2)) {
        let _tmp$2;
        const _p$3 = kind;
        const _p$4 = "$e";
        if (!(_p$3 === _p$4)) {
          let _tmp$3;
          const _p$5 = kind;
          const _p$6 = "$a";
          if (!(_p$5 === _p$6)) {
            const _p$7 = kind;
            const _p$8 = "$p";
            _tmp$3 = !(_p$7 === _p$8);
          } else {
            _tmp$3 = false;
          }
          _tmp$2 = _tmp$3;
        } else {
          _tmp$2 = false;
        }
        _tmp = _tmp$2;
      } else {
        _tmp = false;
      }
      if (_tmp) {
        return new _M0DTPB6ResultGuRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(_M0FP416AlexenderSokolov12moonmetamath3src4core12token__error(first, "invalid_declaration", "Labels precede $f, $e, $a, or $p"));
      }
    } else {
      let _tmp;
      const _p = kind;
      const _p$2 = "$c";
      if (!(_p === _p$2)) {
        let _tmp$2;
        const _p$3 = kind;
        const _p$4 = "$v";
        if (!(_p$3 === _p$4)) {
          const _p$5 = kind;
          const _p$6 = "$d";
          _tmp$2 = !(_p$5 === _p$6);
        } else {
          _tmp$2 = false;
        }
        _tmp = _tmp$2;
      } else {
        _tmp = false;
      }
      if (_tmp) {
        return new _M0DTPB6ResultGuRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(_M0FP416AlexenderSokolov12moonmetamath3src4core12token__error(first, "unexpected_keyword", `Unexpected keyword: ${kind}`));
      }
    }
    const expression = new _M0TPB5ArrayGsE([], 0);
    const proof = new _M0TPB5ArrayGsE([], 0);
    let in_proof = false;
    while (true) {
      let _tmp;
      if (i < tokens.len) {
        const _bind$6 = i;
        if (_bind$6 < 0 || _bind$6 >= tokens.len) {
          $panic();
        }
        const _p = tokens.buf[_bind$6].text;
        const _p$2 = "$.";
        _tmp = !(_p === _p$2);
      } else {
        _tmp = false;
      }
      if (_tmp) {
        const _bind$6 = i;
        if (_bind$6 < 0 || _bind$6 >= tokens.len) {
          $panic();
        }
        const token = tokens.buf[_bind$6];
        if (token.text === "$=" && (kind === "$p" && !in_proof)) {
          in_proof = true;
        } else {
          if (_M0MPC16string6String11has__prefix(token.text, _M0FP416AlexenderSokolov12moonmetamath3src4core11parse__fileN6recordS6976)) {
            return new _M0DTPB6ResultGuRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(_M0FP416AlexenderSokolov12moonmetamath3src4core12token__error(token, token.text === "$[" ? "include_in_statement" : "invalid_declaration", "Unexpected keyword within declaration"));
          } else {
            if (in_proof) {
              _M0MPC15array5Array4pushGRP416AlexenderSokolov12moonmetamath3src4core11MMStepEventE(proof, token.text);
            } else {
              _M0MPC15array5Array4pushGRP416AlexenderSokolov12moonmetamath3src4core11MMStepEventE(expression, token.text);
            }
          }
        }
        if (expression.len > state.limits.max_expression_tokens) {
          return new _M0DTPB6ResultGuRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(_M0FP416AlexenderSokolov12moonmetamath3src4core12token__error(token, "resource_limit", "Declaration exceeds max_expression_tokens"));
        }
        i = i + 1 | 0;
        continue;
      } else {
        break;
      }
    }
    if (i >= tokens.len) {
      return new _M0DTPB6ResultGuRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(_M0FP416AlexenderSokolov12moonmetamath3src4core12token__error(first, "unclosed_declaration", "Declaration is not terminated in this source"));
    }
    const _bind$6 = i;
    if (_bind$6 < 0 || _bind$6 >= tokens.len) {
      $panic();
    }
    const last = tokens.buf[_bind$6];
    i = i + 1 | 0;
    if (kind === "$p" && (!in_proof || proof.len === 0)) {
      return new _M0DTPB6ResultGuRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(_M0FP416AlexenderSokolov12moonmetamath3src4core12token__error(first, "missing_proof", "$p requires $= and a nonempty proof"));
    }
    if (kind === "$c" || kind === "$v") {
      if (expression.len === 0) {
        return new _M0DTPB6ResultGuRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(_M0FP416AlexenderSokolov12moonmetamath3src4core12token__error(first, "empty_declaration", "Symbol declaration cannot be empty"));
      }
      if (kind === "$c" && scopes.len !== 0) {
        return new _M0DTPB6ResultGuRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(_M0FP416AlexenderSokolov12moonmetamath3src4core12token__error(first, "constant_in_scope", "Constants are declared only at top level"));
      }
      const _bind$7 = expression.len;
      const _bind$8 = expression.buf;
      let _tmp = 0;
      while (true) {
        const _ = _tmp;
        if (_ < _bind$7) {
          const symbol = _bind$8[_];
          if (_M0MPB3Map8containsGsiE(env.labels, symbol)) {
            return new _M0DTPB6ResultGuRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(_M0FP416AlexenderSokolov12moonmetamath3src4core12token__error(first, "namespace_collision", "Mathematical symbol is already a label"));
          }
          if (kind === "$c") {
            if (_M0MPB3Map8containsGsbE(env.constants, symbol) || _M0MPB3Map8containsGsbE(env.ever_variables, symbol)) {
              return new _M0DTPB6ResultGuRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(_M0FP416AlexenderSokolov12moonmetamath3src4core12token__error(first, "duplicate_symbol", "Constant conflicts with an existing mathematical symbol"));
            }
            _M0MPB3Map3setGsbE(env.constants, symbol, true);
          } else {
            if (_M0MPB3Map8containsGsbE(env.constants, symbol) || _M0MPC15array5Array8containsGsE(env.variables, symbol)) {
              return new _M0DTPB6ResultGuRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(_M0FP416AlexenderSokolov12moonmetamath3src4core12token__error(first, "duplicate_symbol", "Variable conflicts with an active mathematical symbol"));
            }
            _M0MPB3Map3setGsbE(env.ever_variables, symbol, true);
            _M0MPC15array5Array4pushGRP416AlexenderSokolov12moonmetamath3src4core11MMStepEventE(env.variables, symbol);
            env.variables_snapshot = undefined;
          }
          _tmp = _ + 1 | 0;
          continue;
        } else {
          break;
        }
      }
    } else {
      if (kind === "$d") {
        if (expression.len < 2) {
          return new _M0DTPB6ResultGuRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(_M0FP416AlexenderSokolov12moonmetamath3src4core12token__error(first, "invalid_disjoint", "$d requires at least two distinct active variables"));
        }
        const _bind$7 = expression.len;
        let _tmp = 0;
        while (true) {
          const a = _tmp;
          if (a < _bind$7) {
            const _tmp$2 = env.variables;
            if (a < 0 || a >= expression.len) {
              $panic();
            }
            if (!_M0MPC15array5Array8containsGsE(_tmp$2, expression.buf[a])) {
              return new _M0DTPB6ResultGuRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(_M0FP416AlexenderSokolov12moonmetamath3src4core12token__error(first, "invalid_disjoint", "$d requires active variables"));
            }
            const _bind$8 = a + 1 | 0;
            const _bind$9 = expression.len;
            let _tmp$3 = _bind$8;
            while (true) {
              const b = _tmp$3;
              if (b < _bind$9) {
                if (a < 0 || a >= expression.len) {
                  $panic();
                }
                const _tmp$4 = expression.buf[a];
                if (b < 0 || b >= expression.len) {
                  $panic();
                }
                if (_tmp$4 === expression.buf[b]) {
                  return new _M0DTPB6ResultGuRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(_M0FP416AlexenderSokolov12moonmetamath3src4core12token__error(first, "invalid_disjoint", "$d variables must be distinct"));
                }
                if (state.disjoint_operations >= state.limits.max_operations) {
                  return new _M0DTPB6ResultGuRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(_M0FP416AlexenderSokolov12moonmetamath3src4core12token__error(first, "resource_limit", "Disjoint expansion exceeds max_operations"));
                }
                state.disjoint_operations = state.disjoint_operations + 1 | 0;
                if (a < 0 || a >= expression.len) {
                  $panic();
                }
                const _tmp$5 = expression.buf[a];
                if (b < 0 || b >= expression.len) {
                  $panic();
                }
                const pair = _M0FP416AlexenderSokolov12moonmetamath3src4core15pair__canonical(_tmp$5, expression.buf[b]);
                if (!_M0MPB3Map8containsGUssEbE(env.disjoint_set, pair)) {
                  _M0MPB3Map3setGUssEbE(env.disjoint_set, pair, true);
                  _M0MPC15array5Array4pushGRP416AlexenderSokolov12moonmetamath3src4core11MMStepEventE(env.disjoint, pair);
                  env.disjoint_snapshot = undefined;
                }
                _tmp$3 = b + 1 | 0;
                continue;
              } else {
                break;
              }
            }
            _tmp = a + 1 | 0;
            continue;
          } else {
            break;
          }
        }
      } else {
        if (kind === "$f") {
          if (expression.len !== 2) {
            return new _M0DTPB6ResultGuRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(_M0FP416AlexenderSokolov12moonmetamath3src4core12token__error(first, "invalid_floating", "$f requires a typecode and one variable"));
          }
          const _tmp = env.constants;
          if (0 >= expression.len) {
            $panic();
          }
          if (!_M0MPB3Map8containsGsbE(_tmp, expression.buf[0])) {
            return new _M0DTPB6ResultGuRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(_M0FP416AlexenderSokolov12moonmetamath3src4core12token__error(first, "invalid_typecode", "$f typecode must be a constant"));
          }
          if (1 >= expression.len) {
            $panic();
          }
          const variable = expression.buf[1];
          if (!_M0MPC15array5Array8containsGsE(env.variables, variable)) {
            return new _M0DTPB6ResultGuRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(_M0FP416AlexenderSokolov12moonmetamath3src4core12token__error(first, "undeclared_symbol", "$f requires an active variable"));
          }
          const _bind$7 = _M0FP416AlexenderSokolov12moonmetamath3src4core9active__f(env, variable);
          if (_bind$7 === undefined) {
          } else {
            return new _M0DTPB6ResultGuRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(_M0FP416AlexenderSokolov12moonmetamath3src4core12token__error(first, "duplicate_floating", "Variable already has an active $f"));
          }
          const _bind$8 = _M0MPB3Map3getGssE(env.variable_types, variable);
          if (_bind$8 === undefined) {
            const _tmp$2 = env.variable_types;
            if (0 >= expression.len) {
              $panic();
            }
            _M0MPB3Map3setGssE(_tmp$2, variable, expression.buf[0]);
          } else {
            const _Some = _bind$8;
            const _previous = _Some;
            if (0 >= expression.len) {
              $panic();
            }
            const _p = expression.buf[0];
            if (!(_previous === _p)) {
              return new _M0DTPB6ResultGuRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(_M0FP416AlexenderSokolov12moonmetamath3src4core12token__error(first, "variable_type_conflict", "A variable cannot change its global typecode"));
            }
          }
        } else {
          const _bind$7 = _M0FP416AlexenderSokolov12moonmetamath3src4core17check__expression(env, expression, first);
          if (_bind$7.$tag === 0) {
            const _Err = _bind$7;
            const _e = _Err._0;
            return new _M0DTPB6ResultGuRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(_e);
          }
        }
      }
    }
    const _bind$7 = _M0FP416AlexenderSokolov12moonmetamath3src4core9add__decl(env, label, kind, expression, proof, first, last);
    if (_bind$7.$tag === 0) {
      const _Err = _bind$7;
      const _e = _Err._0;
      return new _M0DTPB6ResultGuRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(_e);
    }
    continue;
  }
  if (scopes.len !== 0) {
    const _bind$4 = scopes.len - 1 | 0;
    if (_bind$4 < 0 || _bind$4 >= scopes.len) {
      $panic();
    }
    return new _M0DTPB6ResultGuRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(_M0FP416AlexenderSokolov12moonmetamath3src4core12token__error(scopes.buf[_bind$4]._3, "unclosed_scope", "Scope is not terminated within this source"));
  }
  return new _M0DTPB6ResultGuRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE2Ok(undefined);
}
function _M0FP416AlexenderSokolov12moonmetamath3src4core8new__env() {
  const _bind = [];
  const _tmp = _M0MPB3Map3MapGsbE(new _M0TPB9ArrayViewGUsbEE(_bind, 0, 0), undefined);
  const _bind$2 = [];
  const _tmp$2 = _M0MPB3Map3MapGsbE(new _M0TPB9ArrayViewGUsbEE(_bind$2, 0, 0), undefined);
  const _bind$3 = [];
  const _tmp$3 = _M0MPB3Map3MapGssE(new _M0TPB9ArrayViewGUssEE(_bind$3, 0, 0), undefined);
  const _tmp$4 = new _M0TPB5ArrayGsE([], 0);
  const _tmp$5 = new _M0TPB5ArrayGiE([], 0);
  const _tmp$6 = new _M0TPB5ArrayGUssEE([], 0);
  const _bind$4 = [];
  const _tmp$7 = _M0MPB3Map3MapGUssEbE(new _M0TPB9ArrayViewGUUssEbEE(_bind$4, 0, 0), undefined);
  const _tmp$8 = new _M0TPB5ArrayGRP416AlexenderSokolov12moonmetamath3src4core6MMDeclE([], 0);
  const _bind$5 = [];
  return new _M0TP416AlexenderSokolov12moonmetamath3src4core5MMEnv(_tmp, _tmp$2, _tmp$3, _tmp$4, _tmp$5, _tmp$6, _tmp$7, undefined, undefined, undefined, _tmp$8, _M0MPB3Map3MapGsiE(new _M0TPB9ArrayViewGUsiEE(_bind$5, 0, 0), undefined));
}
function _M0FP416AlexenderSokolov12moonmetamath3src4core28parse__sources__with__limits(entry, sources, limits) {
  const entry_token = _M0FP416AlexenderSokolov12moonmetamath3src4core13source__start(entry);
  if (!_M0FP416AlexenderSokolov12moonmetamath3src4core13valid__limits(limits)) {
    return new _M0DTPB6ResultGRP416AlexenderSokolov12moonmetamath3src4core10MMDatabaseRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(_M0FP416AlexenderSokolov12moonmetamath3src4core12token__error(entry_token, "invalid_limits", "Limits must be nonnegative integers"));
  }
  const _bind = _M0FP416AlexenderSokolov12moonmetamath3src4core21normalize__source__id(entry);
  let entry$2;
  if (_bind === undefined) {
    return new _M0DTPB6ResultGRP416AlexenderSokolov12moonmetamath3src4core10MMDatabaseRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(_M0FP416AlexenderSokolov12moonmetamath3src4core12token__error(entry_token, "invalid_source_id", "Invalid logical entry source"));
  } else {
    const _Some = _bind;
    entry$2 = _Some;
  }
  const _bind$2 = [];
  const files = _M0MPB3Map3MapGssE(new _M0TPB9ArrayViewGUssEE(_bind$2, 0, 0), undefined);
  const normalized = new _M0TPB5ArrayGUssEE([], 0);
  let total = 0;
  const _bind$3 = sources.len;
  const _bind$4 = sources.buf;
  let _tmp = 0;
  while (true) {
    const _ = _tmp;
    if (_ < _bind$3) {
      const pair = _bind$4[_];
      const _bind$5 = _M0FP416AlexenderSokolov12moonmetamath3src4core21normalize__source__id(pair._0);
      let source;
      if (_bind$5 === undefined) {
        return new _M0DTPB6ResultGRP416AlexenderSokolov12moonmetamath3src4core10MMDatabaseRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(_M0FP416AlexenderSokolov12moonmetamath3src4core12token__error(_M0FP416AlexenderSokolov12moonmetamath3src4core13source__start(pair._0), "invalid_source_id", "Invalid logical source name"));
      } else {
        const _Some = _bind$5;
        source = _Some;
      }
      if (_M0MPB3Map8containsGssE(files, source)) {
        return new _M0DTPB6ResultGRP416AlexenderSokolov12moonmetamath3src4core10MMDatabaseRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(_M0FP416AlexenderSokolov12moonmetamath3src4core12token__error(_M0FP416AlexenderSokolov12moonmetamath3src4core13source__start(source), "duplicate_source", "Duplicate canonical source name"));
      }
      const _bind$6 = _M0FP416AlexenderSokolov12moonmetamath3src4core12new__scanner(source, pair._1, limits);
      if (_bind$6.$tag === 0) {
        const _Err = _bind$6;
        const _e = _Err._0;
        return new _M0DTPB6ResultGRP416AlexenderSokolov12moonmetamath3src4core10MMDatabaseRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(_e);
      }
      if (pair._1.length > (limits.max_total_bytes - total | 0)) {
        return new _M0DTPB6ResultGRP416AlexenderSokolov12moonmetamath3src4core10MMDatabaseRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(_M0FP416AlexenderSokolov12moonmetamath3src4core12token__error(_M0FP416AlexenderSokolov12moonmetamath3src4core13source__start(source), "resource_limit", "Bundle exceeds max_total_bytes"));
      }
      total = total + pair._1.length | 0;
      _M0MPB3Map3setGssE(files, source, pair._1);
      _M0MPC15array5Array4pushGRP416AlexenderSokolov12moonmetamath3src4core11MMStepEventE(normalized, { _0: source, _1: pair._1 });
      _tmp = _ + 1 | 0;
      continue;
    } else {
      break;
    }
  }
  const env = _M0FP416AlexenderSokolov12moonmetamath3src4core8new__env();
  const _bind$5 = [];
  const state = new _M0TP416AlexenderSokolov12moonmetamath3src4core12MMParseState(env, files, _M0MPB3Map3MapGsbE(new _M0TPB9ArrayViewGUsbEE(_bind$5, 0, 0), undefined), limits, 0, 0);
  const _bind$6 = _M0FP416AlexenderSokolov12moonmetamath3src4core11parse__file(state, entry$2, 0, entry_token);
  if (_bind$6.$tag === 0) {
    const _Err = _bind$6;
    const _error = _Err._0;
    return new _M0DTPB6ResultGRP416AlexenderSokolov12moonmetamath3src4core10MMDatabaseRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(_error);
  } else {
    let theorem_count = 0;
    const _bind$7 = env.statements;
    const _bind$8 = _bind$7.len;
    const _bind$9 = _bind$7.buf;
    let _tmp$2 = 0;
    while (true) {
      const _ = _tmp$2;
      if (_ < _bind$8) {
        const decl = _bind$9[_];
        if (decl.kind === "$p") {
          theorem_count = theorem_count + 1 | 0;
        }
        _tmp$2 = _ + 1 | 0;
        continue;
      } else {
        break;
      }
    }
    const theorem_indices = _M0MPC15array5Array4makeGiE(theorem_count, 0);
    let theorem_slot = 0;
    const _bind$10 = env.statements;
    const _bind$11 = _bind$10.len;
    const _bind$12 = _bind$10.buf;
    let _tmp$3 = 0;
    while (true) {
      const index = _tmp$3;
      if (index < _bind$11) {
        const decl = _bind$12[index];
        if (decl.kind === "$p") {
          const _bind$13 = theorem_slot;
          if (_bind$13 < 0 || _bind$13 >= theorem_indices.len) {
            $panic();
          }
          theorem_indices.buf[_bind$13] = index;
          theorem_slot = theorem_slot + 1 | 0;
        }
        _tmp$3 = index + 1 | 0;
        continue;
      } else {
        break;
      }
    }
    return new _M0DTPB6ResultGRP416AlexenderSokolov12moonmetamath3src4core10MMDatabaseRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE2Ok(new _M0TP416AlexenderSokolov12moonmetamath3src4core10MMDatabase(env.statements, theorem_indices, env.labels, entry$2, normalized));
  }
}
function _M0FP416AlexenderSokolov12moonmetamath3src4core26create__goal__with__report(db, context_label, new_label, goal, limits) {
  const _bind = _M0FP416AlexenderSokolov12moonmetamath3src4core12start__proof(db, context_label, limits);
  let context;
  if (_bind.$tag === 1) {
    const _Ok = _bind;
    context = _Ok._0;
  } else {
    const _Err = _bind;
    const _e = _Err._0;
    return new _M0DTPB6ResultGURP416AlexenderSokolov12moonmetamath3src4core13MMCreatedGoalRP416AlexenderSokolov12moonmetamath3src4core8MMReportERP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(_e);
  }
  const _bind$2 = db.statements;
  const _bind$3 = context.target_index;
  if (_bind$3 < 0 || _bind$3 >= _bind$2.len) {
    $panic();
  }
  const target = _bind$2.buf[_bind$3];
  if (!_M0FP416AlexenderSokolov12moonmetamath3src4core20valid__export__label(new_label)) {
    return new _M0DTPB6ResultGURP416AlexenderSokolov12moonmetamath3src4core13MMCreatedGoalRP416AlexenderSokolov12moonmetamath3src4core8MMReportERP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(_M0FP416AlexenderSokolov12moonmetamath3src4core12proof__error(target, "InvalidGoalLabel", "New label must use ASCII letters, digits, period, underscore, or hyphen"));
  }
  if (_M0MPB3Map8containsGsiE(db.labels, new_label)) {
    return new _M0DTPB6ResultGURP416AlexenderSokolov12moonmetamath3src4core13MMCreatedGoalRP416AlexenderSokolov12moonmetamath3src4core8MMReportERP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(_M0FP416AlexenderSokolov12moonmetamath3src4core12proof__error(target, "DuplicateGoalLabel", "New label already exists"));
  }
  const constants = new _M0TPB5ArrayGsE([], 0);
  const _bind$4 = db.statements;
  const _bind$5 = _bind$4.len;
  const _bind$6 = _bind$4.buf;
  let _tmp = 0;
  while (true) {
    const _ = _tmp;
    if (_ < _bind$5) {
      const decl = _bind$6[_];
      if ((decl.kind === "$c" || decl.kind === "$v") && _M0MPC15array5Array8containsGsE(decl.expression, new_label)) {
        return new _M0DTPB6ResultGURP416AlexenderSokolov12moonmetamath3src4core13MMCreatedGoalRP416AlexenderSokolov12moonmetamath3src4core8MMReportERP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(_M0FP416AlexenderSokolov12moonmetamath3src4core12proof__error(target, "DuplicateGoalLabel", "New label conflicts with a mathematical symbol"));
      }
      if (decl.order < target.order && decl.kind === "$c") {
        const _bind$7 = decl.expression;
        const _bind$8 = _bind$7.len;
        const _bind$9 = _bind$7.buf;
        let _tmp$2 = 0;
        while (true) {
          const _$2 = _tmp$2;
          if (_$2 < _bind$8) {
            const symbol = _bind$9[_$2];
            _M0MPC15array5Array4pushGRP416AlexenderSokolov12moonmetamath3src4core11MMStepEventE(constants, symbol);
            _tmp$2 = _$2 + 1 | 0;
            continue;
          } else {
            break;
          }
        }
      }
      _tmp = _ + 1 | 0;
      continue;
    } else {
      break;
    }
  }
  if (goal.len === 0) {
    return new _M0DTPB6ResultGURP416AlexenderSokolov12moonmetamath3src4core13MMCreatedGoalRP416AlexenderSokolov12moonmetamath3src4core8MMReportERP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(_M0FP416AlexenderSokolov12moonmetamath3src4core12proof__error(target, "InvalidGoal", "Goal expression must not be empty"));
  }
  const _bind$7 = goal.len;
  const _bind$8 = goal.buf;
  let _tmp$2 = 0;
  while (true) {
    const _ = _tmp$2;
    if (_ < _bind$7) {
      const token = _bind$8[_];
      if (!_M0MPC15array5Array8containsGsE(constants, token) && !_M0MPC15array5Array8containsGsE(target.active_variables, token)) {
        return new _M0DTPB6ResultGURP416AlexenderSokolov12moonmetamath3src4core13MMCreatedGoalRP416AlexenderSokolov12moonmetamath3src4core8MMReportERP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(_M0FP416AlexenderSokolov12moonmetamath3src4core12proof__error(target, "InvalidGoal", `Goal contains an unknown or inactive token: ${token}`));
      }
      _tmp$2 = _ + 1 | 0;
      continue;
    } else {
      break;
    }
  }
  const _bind$9 = _M0FP416AlexenderSokolov12moonmetamath3src4core19declaration__prefix(db, target);
  let _bind$10;
  if (_bind$9.$tag === 1) {
    const _Ok = _bind$9;
    _bind$10 = _Ok._0;
  } else {
    const _Err = _bind$9;
    const _e = _Err._0;
    return new _M0DTPB6ResultGURP416AlexenderSokolov12moonmetamath3src4core13MMCreatedGoalRP416AlexenderSokolov12moonmetamath3src4core8MMReportERP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(_e);
  }
  const _lines = _bind$10._0;
  const _depth = _bind$10._1;
  _M0MPC15array5Array4pushGRP416AlexenderSokolov12moonmetamath3src4core11MMStepEventE(_lines, `${new_label} $p ${_M0MPC15array5Array4joinGsE(goal, _M0FP416AlexenderSokolov12moonmetamath3src4core26create__goal__with__reportN6recordS7117)} $= ? $.`);
  let _tmp$3 = 0;
  while (true) {
    const _ = _tmp$3;
    if (_ < _depth) {
      _M0MPC15array5Array4pushGRP416AlexenderSokolov12moonmetamath3src4core11MMStepEventE(_lines, "$}");
      _tmp$3 = _ + 1 | 0;
      continue;
    } else {
      break;
    }
  }
  const sources = new _M0TPB5ArrayGUssEE([{ _0: _M0FP416AlexenderSokolov12moonmetamath3src4core26create__goal__with__reportN5entryS7119, _1: `${_M0MPC15array5Array4joinGsE(_lines, _M0FP416AlexenderSokolov12moonmetamath3src4core26create__goal__with__reportN6recordS7118)}\n` }], 1);
  const _bind$11 = _M0FP416AlexenderSokolov12moonmetamath3src4core28parse__sources__with__limits(_M0FP416AlexenderSokolov12moonmetamath3src4core26create__goal__with__reportN5entryS7119, sources, limits);
  let database;
  if (_bind$11.$tag === 1) {
    const _Ok = _bind$11;
    database = _Ok._0;
  } else {
    const _Err = _bind$11;
    const _e = _Err._0;
    return new _M0DTPB6ResultGURP416AlexenderSokolov12moonmetamath3src4core13MMCreatedGoalRP416AlexenderSokolov12moonmetamath3src4core8MMReportERP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(_e);
  }
  const report = _M0FP416AlexenderSokolov12moonmetamath3src4core16verify__database(database, limits);
  let _tmp$4;
  const _p = report.outcome;
  const _p$2 = "incomplete";
  if (!(_p === _p$2)) {
    _tmp$4 = true;
  } else {
    _tmp$4 = report.incomplete_count !== 1 || (report.not_checked_count !== 0 || report.invalid_count !== 0);
  }
  if (_tmp$4) {
    const _p$3 = report.diagnostics;
    if (!(_p$3.len === 0)) {
      const _bind$12 = report.diagnostics;
      if (0 >= _bind$12.len) {
        $panic();
      }
      return new _M0DTPB6ResultGURP416AlexenderSokolov12moonmetamath3src4core13MMCreatedGoalRP416AlexenderSokolov12moonmetamath3src4core8MMReportERP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(_bind$12.buf[0]);
    }
    return new _M0DTPB6ResultGURP416AlexenderSokolov12moonmetamath3src4core13MMCreatedGoalRP416AlexenderSokolov12moonmetamath3src4core8MMReportERP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(_M0FP416AlexenderSokolov12moonmetamath3src4core12proof__error(target, "InvalidGoalContext", "Generated prefix did not verify"));
  }
  const _bind$12 = _M0FP416AlexenderSokolov12moonmetamath3src4core12start__proof(database, new_label, limits);
  let created;
  if (_bind$12.$tag === 1) {
    const _Ok = _bind$12;
    created = _Ok._0;
  } else {
    const _Err = _bind$12;
    const _e = _Err._0;
    return new _M0DTPB6ResultGURP416AlexenderSokolov12moonmetamath3src4core13MMCreatedGoalRP416AlexenderSokolov12moonmetamath3src4core8MMReportERP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(_e);
  }
  const view = _M0FP416AlexenderSokolov12moonmetamath3src4core16inspect__session(created);
  return new _M0DTPB6ResultGURP416AlexenderSokolov12moonmetamath3src4core13MMCreatedGoalRP416AlexenderSokolov12moonmetamath3src4core8MMReportERP416AlexenderSokolov12moonmetamath3src4core7MMErrorE2Ok({ _0: new _M0TP416AlexenderSokolov12moonmetamath3src4core13MMCreatedGoal(database, new_label, _M0FP416AlexenderSokolov12moonmetamath3src4core26create__goal__with__reportN5entryS7119, sources, view.goal, view.active_hypotheses, _M0MPC15array5Array4copyGRP416AlexenderSokolov12moonmetamath3src4core11MMStepEventE(target.active_disjoint)), _1: report });
}
function _M0FP416AlexenderSokolov12moonmetamath3src4core11new__engine() {
  const _bind = [];
  const _tmp = _M0MPB3Map3MapGsRP416AlexenderSokolov12moonmetamath3src4core10MMDatabaseE(new _M0TPB9ArrayViewGUsRP416AlexenderSokolov12moonmetamath3src4core10MMDatabaseEE(_bind, 0, 0), undefined);
  const _bind$2 = [];
  const _tmp$2 = _M0MPB3Map3MapGsUsRP416AlexenderSokolov12moonmetamath3src4core9MMSessionEE(new _M0TPB9ArrayViewGUsUsRP416AlexenderSokolov12moonmetamath3src4core9MMSessionEEE(_bind$2, 0, 0), undefined);
  const _bind$3 = [];
  return new _M0TP416AlexenderSokolov12moonmetamath3src4core6Engine(_tmp, _tmp$2, _M0MPB3Map3MapGsUsRP416AlexenderSokolov12moonmetamath3src4core8MMRepairEE(new _M0TPB9ArrayViewGUsUsRP416AlexenderSokolov12moonmetamath3src4core8MMRepairEEE(_bind$3, 0, 0), undefined));
}
function _M0FP416AlexenderSokolov12moonmetamath3src4core14wire__response(op, request_id, data, outcome, diagnostics, ok) {
  const _tmp = { _0: "schema_version", _1: _M0FP416AlexenderSokolov12moonmetamath3src4core7jnumber(1) };
  const _tmp$2 = { _0: "request_id", _1: _M0FP416AlexenderSokolov12moonmetamath3src4core7jstring(request_id) };
  const _tmp$3 = { _0: "operation", _1: _M0FP416AlexenderSokolov12moonmetamath3src4core7jstring(op) };
  const _tmp$4 = { _0: "status", _1: _M0FP416AlexenderSokolov12moonmetamath3src4core7jstring(ok ? "ok" : "error") };
  const _tmp$5 = { _0: "outcome", _1: outcome };
  const _tmp$6 = { _0: "data", _1: data };
  const _p = _M0MPC15array5Array20unsafe__make__uninitGRP416AlexenderSokolov12moonmetamath3src4core11MMStepEventE(diagnostics.len);
  const _p$2 = diagnostics.len;
  const _p$3 = diagnostics.buf;
  let _tmp$7 = 0;
  while (true) {
    const _p$4 = _tmp$7;
    if (_p$4 < _p$2) {
      const _p$5 = _p$3[_p$4];
      const _p$6 = _M0FP416AlexenderSokolov12moonmetamath3src4core16diagnostic__json(_p$5);
      _p.buf[_p$4] = _p$6;
      _tmp$7 = _p$4 + 1 | 0;
      continue;
    } else {
      break;
    }
  }
  const _p$4 = _p;
  return _M0FP416AlexenderSokolov12moonmetamath3src4core7jobject(new _M0TPB5ArrayGUsRPC14json4JsonEE([_tmp, _tmp$2, _tmp$3, _tmp$4, _tmp$5, _tmp$6, { _0: "diagnostics", _1: new _M0DTPC14json4Json5Array(_p$4) }], 7));
}
function _M0FP416AlexenderSokolov12moonmetamath3src4core18limits__from__json(value) {
  const defaults = _M0FP416AlexenderSokolov12moonmetamath3src4core15default__limitsN6recordS5143;
  let obj;
  if (value.$tag === 6) {
    const _Object = value;
    obj = _Object._0;
  } else {
    return new _M0DTPB6ResultGRP416AlexenderSokolov12moonmetamath3src4core6LimitsRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(_M0FP416AlexenderSokolov12moonmetamath3src4core11wire__error("InputError", "limits must be an object"));
  }
  const known = new _M0TPB5ArrayGsE(["max_file_bytes", "max_total_bytes", "max_include_depth", "max_tokens", "max_operations", "max_stack_items", "max_expression_tokens"], 7);
  const _it = _M0MPB3Map5iter2GsRPC14json4JsonE(obj);
  while (true) {
    const _bind = _M0MPB5Iter24nextGsRPC14json4JsonE(_it);
    if (_bind === undefined) {
      break;
    } else {
      const _Some = _bind;
      const _x = _Some;
      const _key = _x._0;
      if (!_M0MPC15array5Array8containsGsE(known, _key)) {
        return new _M0DTPB6ResultGRP416AlexenderSokolov12moonmetamath3src4core6LimitsRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(_M0FP416AlexenderSokolov12moonmetamath3src4core11wire__error("InputError", `Unknown limit: ${_key}`));
      }
      continue;
    }
  }
  let numbers_buf = [defaults.max_file_bytes, defaults.max_total_bytes, defaults.max_include_depth, defaults.max_tokens, defaults.max_operations, defaults.max_stack_items, defaults.max_expression_tokens];
  let numbers_len = 7;
  let _tmp = 0;
  while (true) {
    const i = _tmp;
    if (i < known.len) {
      if (i < 0 || i >= known.len) {
        $panic();
      }
      if (_M0MPB3Map8containsGsRPC14json4JsonE(obj, known.buf[i])) {
        if (i < 0 || i >= known.len) {
          $panic();
        }
        const _bind = _M0FP416AlexenderSokolov12moonmetamath3src4core10field__int(value, known.buf[i]);
        if (_bind.$tag === 1) {
          const _Ok = _bind;
          const _n = _Ok._0;
          if (i < 0 || i >= numbers_len) {
            $panic();
          }
          numbers_buf[i] = _n;
        } else {
          const _Err = _bind;
          const _e = _Err._0;
          return new _M0DTPB6ResultGRP416AlexenderSokolov12moonmetamath3src4core6LimitsRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(_e);
        }
      }
      _tmp = i + 1 | 0;
      continue;
    } else {
      break;
    }
  }
  if (0 >= numbers_len) {
    $panic();
  }
  const _tmp$2 = numbers_buf[0];
  if (1 >= numbers_len) {
    $panic();
  }
  const _tmp$3 = numbers_buf[1];
  if (2 >= numbers_len) {
    $panic();
  }
  const _tmp$4 = numbers_buf[2];
  if (3 >= numbers_len) {
    $panic();
  }
  const _tmp$5 = numbers_buf[3];
  if (4 >= numbers_len) {
    $panic();
  }
  const _tmp$6 = numbers_buf[4];
  if (5 >= numbers_len) {
    $panic();
  }
  const _tmp$7 = numbers_buf[5];
  if (6 >= numbers_len) {
    $panic();
  }
  return new _M0DTPB6ResultGRP416AlexenderSokolov12moonmetamath3src4core6LimitsRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE2Ok(new _M0TP416AlexenderSokolov12moonmetamath3src4core6Limits(_tmp$2, _tmp$3, _tmp$4, _tmp$5, _tmp$6, _tmp$7, numbers_buf[6]));
}
function _M0FP416AlexenderSokolov12moonmetamath3src4core12report__json(report) {
  return _M0FP416AlexenderSokolov12moonmetamath3src4core7jobject(new _M0TPB5ArrayGUsRPC14json4JsonEE([{ _0: "complete", _1: _M0FP416AlexenderSokolov12moonmetamath3src4core5jbool(report.complete) }, { _0: "declaration_count", _1: _M0FP416AlexenderSokolov12moonmetamath3src4core7jnumber(report.declaration_count) }, { _0: "proof_count", _1: _M0FP416AlexenderSokolov12moonmetamath3src4core7jnumber(report.proof_count) }, { _0: "verified_count", _1: _M0FP416AlexenderSokolov12moonmetamath3src4core7jnumber(report.verified_count) }, { _0: "invalid_count", _1: _M0FP416AlexenderSokolov12moonmetamath3src4core7jnumber(report.invalid_count) }, { _0: "incomplete_count", _1: _M0FP416AlexenderSokolov12moonmetamath3src4core7jnumber(report.incomplete_count) }, { _0: "not_checked_count", _1: _M0FP416AlexenderSokolov12moonmetamath3src4core7jnumber(report.not_checked_count) }], 7));
}
function _M0FP416AlexenderSokolov12moonmetamath3src4core18goal__report__json(report) {
  const _bind = _M0FP416AlexenderSokolov12moonmetamath3src4core12report__json(report);
  if (_bind.$tag === 6) {
    const _Object = _bind;
    const _fields = _Object._0;
    _M0MPB3Map3setGsRPC14json4JsonE(_fields, "outcome", _M0FP416AlexenderSokolov12moonmetamath3src4core7jstring(report.outcome));
    const _p = report.diagnostics;
    const _p$2 = _M0MPC15array5Array20unsafe__make__uninitGRP416AlexenderSokolov12moonmetamath3src4core11MMStepEventE(_p.len);
    const _p$3 = _p.len;
    const _p$4 = _p.buf;
    let _tmp = 0;
    while (true) {
      const _p$5 = _tmp;
      if (_p$5 < _p$3) {
        const _p$6 = _p$4[_p$5];
        const _p$7 = _M0FP416AlexenderSokolov12moonmetamath3src4core16diagnostic__json(_p$6);
        _p$2.buf[_p$5] = _p$7;
        _tmp = _p$5 + 1 | 0;
        continue;
      } else {
        break;
      }
    }
    const _p$5 = _p$2;
    _M0MPB3Map3setGsRPC14json4JsonE(_fields, "diagnostics", new _M0DTPC14json4Json5Array(_p$5));
    return new _M0DTPC14json4Json6Object(_fields);
  } else {
    return $panic("report_json must return an object");
  }
}
function _M0FP416AlexenderSokolov12moonmetamath3src4core22theorem__summary__json(decl) {
  return _M0FP416AlexenderSokolov12moonmetamath3src4core7jobject(new _M0TPB5ArrayGUsRPC14json4JsonEE([{ _0: "label", _1: _M0FP416AlexenderSokolov12moonmetamath3src4core7jstring(decl.label) }, { _0: "decl_id", _1: _M0FP416AlexenderSokolov12moonmetamath3src4core7jnumber(decl.order) }, { _0: "status", _1: _M0FP416AlexenderSokolov12moonmetamath3src4core7jstring(decl.status) }, { _0: "goal", _1: _M0FP416AlexenderSokolov12moonmetamath3src4core8jstrings(decl.expression) }], 4));
}
function _M0FP416AlexenderSokolov12moonmetamath3src4core11event__json(event) {
  const _tmp = { _0: "label", _1: _M0FP416AlexenderSokolov12moonmetamath3src4core7jstring(event.label) };
  const _tmp$2 = { _0: "hypotheses", _1: _M0FP416AlexenderSokolov12moonmetamath3src4core8jstrings(event.hypotheses) };
  const _p = event.substitutions;
  const _p$2 = _M0MPC15array5Array20unsafe__make__uninitGRP416AlexenderSokolov12moonmetamath3src4core11MMStepEventE(_p.len);
  const _p$3 = _p.len;
  const _p$4 = _p.buf;
  let _tmp$3 = 0;
  while (true) {
    const _p$5 = _tmp$3;
    if (_p$5 < _p$3) {
      const _p$6 = _p$4[_p$5];
      const _p$7 = _M0FP416AlexenderSokolov12moonmetamath3src4core7jobject(new _M0TPB5ArrayGUsRPC14json4JsonEE([{ _0: "variable", _1: _M0FP416AlexenderSokolov12moonmetamath3src4core7jstring(_p$6._0) }, { _0: "expression", _1: _M0FP416AlexenderSokolov12moonmetamath3src4core8jstrings(_p$6._1) }], 2));
      _p$2.buf[_p$5] = _p$7;
      _tmp$3 = _p$5 + 1 | 0;
      continue;
    } else {
      break;
    }
  }
  const _p$5 = _p$2;
  return _M0FP416AlexenderSokolov12moonmetamath3src4core7jobject(new _M0TPB5ArrayGUsRPC14json4JsonEE([_tmp, _tmp$2, { _0: "substitutions", _1: new _M0DTPC14json4Json5Array(_p$5) }, { _0: "popped", _1: _M0FP416AlexenderSokolov12moonmetamath3src4core7jnumber(event.popped) }, { _0: "pushed", _1: _M0FP416AlexenderSokolov12moonmetamath3src4core7jnumber(event.pushed) }, { _0: "result", _1: _M0FP416AlexenderSokolov12moonmetamath3src4core8jstrings(event.result) }], 6));
}
function _M0FP416AlexenderSokolov12moonmetamath3src4core10rule__json(rule) {
  const _tmp = { _0: "label", _1: _M0FP416AlexenderSokolov12moonmetamath3src4core7jstring(rule.label) };
  const _tmp$2 = { _0: "kind", _1: _M0FP416AlexenderSokolov12moonmetamath3src4core7jstring(rule.kind) };
  const _tmp$3 = { _0: "conclusion", _1: _M0FP416AlexenderSokolov12moonmetamath3src4core8jstrings(rule.conclusion) };
  const _p = rule.mandatory_hypotheses;
  const _p$2 = _M0MPC15array5Array20unsafe__make__uninitGRP416AlexenderSokolov12moonmetamath3src4core11MMStepEventE(_p.len);
  const _p$3 = _p.len;
  const _p$4 = _p.buf;
  let _tmp$4 = 0;
  while (true) {
    const _p$5 = _tmp$4;
    if (_p$5 < _p$3) {
      const _p$6 = _p$4[_p$5];
      const _p$7 = _M0FP416AlexenderSokolov12moonmetamath3src4core7jobject(new _M0TPB5ArrayGUsRPC14json4JsonEE([{ _0: "label", _1: _M0FP416AlexenderSokolov12moonmetamath3src4core7jstring(_p$6.label) }, { _0: "kind", _1: _M0FP416AlexenderSokolov12moonmetamath3src4core7jstring(_p$6.kind) }, { _0: "expression", _1: _M0FP416AlexenderSokolov12moonmetamath3src4core8jstrings(_p$6.expression) }], 3));
      _p$2.buf[_p$5] = _p$7;
      _tmp$4 = _p$5 + 1 | 0;
      continue;
    } else {
      break;
    }
  }
  const _p$5 = _p$2;
  const _tmp$5 = { _0: "mandatory_hypotheses", _1: new _M0DTPC14json4Json5Array(_p$5) };
  const _p$6 = rule.disjoint;
  const _p$7 = _M0MPC15array5Array20unsafe__make__uninitGRP416AlexenderSokolov12moonmetamath3src4core11MMStepEventE(_p$6.len);
  const _p$8 = _p$6.len;
  const _p$9 = _p$6.buf;
  let _tmp$6 = 0;
  while (true) {
    const _p$10 = _tmp$6;
    if (_p$10 < _p$8) {
      const _p$11 = _p$9[_p$10];
      const _p$12 = _M0FP416AlexenderSokolov12moonmetamath3src4core8jstrings(new _M0TPB5ArrayGsE([_p$11._0, _p$11._1], 2));
      _p$7.buf[_p$10] = _p$12;
      _tmp$6 = _p$10 + 1 | 0;
      continue;
    } else {
      break;
    }
  }
  const _p$10 = _p$7;
  return _M0FP416AlexenderSokolov12moonmetamath3src4core7jobject(new _M0TPB5ArrayGUsRPC14json4JsonEE([_tmp, _tmp$2, _tmp$3, _tmp$5, { _0: "disjoint", _1: new _M0DTPC14json4Json5Array(_p$10) }], 5));
}
function _M0FP416AlexenderSokolov12moonmetamath3src4core11rules__json(page) {
  const _p = page.rules;
  const _p$2 = _M0MPC15array5Array20unsafe__make__uninitGRP416AlexenderSokolov12moonmetamath3src4core11MMStepEventE(_p.len);
  const _p$3 = _p.len;
  const _p$4 = _p.buf;
  let _tmp = 0;
  while (true) {
    const _p$5 = _tmp;
    if (_p$5 < _p$3) {
      const _p$6 = _p$4[_p$5];
      const _p$7 = _M0FP416AlexenderSokolov12moonmetamath3src4core10rule__json(_p$6);
      _p$2.buf[_p$5] = _p$7;
      _tmp = _p$5 + 1 | 0;
      continue;
    } else {
      break;
    }
  }
  const _p$5 = _p$2;
  return _M0FP416AlexenderSokolov12moonmetamath3src4core7jobject(new _M0TPB5ArrayGUsRPC14json4JsonEE([{ _0: "rules", _1: new _M0DTPC14json4Json5Array(_p$5) }, { _0: "total", _1: _M0FP416AlexenderSokolov12moonmetamath3src4core7jnumber(page.total) }, { _0: "offset", _1: _M0FP416AlexenderSokolov12moonmetamath3src4core7jnumber(page.offset) }], 3));
}
function _M0FP416AlexenderSokolov12moonmetamath3src4core18exact__rules__json(db, target, labels) {
  let _tmp;
  let _tmp$2;
  let _p;
  _L: {
    _L$2: {
      const _p$2 = labels.len;
      const _p$3 = labels.buf;
      let _tmp$3 = 0;
      while (true) {
        const _p$4 = _tmp$3;
        if (_p$4 < _p$2) {
          const _p$5 = _p$3[_p$4];
          if (_p$5 === "") {
            _p = true;
            break _L$2;
          }
          _tmp$3 = _p$4 + 1 | 0;
          continue;
        } else {
          break;
        }
      }
      _tmp$2 = false;
      break _L;
    }
    _tmp$2 = _p;
  }
  if (_tmp$2) {
    _tmp = true;
  } else {
    const _p$2 = labels.len;
    const _p$3 = labels.buf;
    let _tmp$3;
    let _tmp$4 = 0;
    let _tmp$5 = 0;
    while (true) {
      const _p$4 = _tmp$4;
      const _p$5 = _tmp$5;
      if (_p$4 < _p$2) {
        const _p$6 = _p$3[_p$4];
        _tmp$4 = _p$4 + 1 | 0;
        _tmp$5 = _p$5 + _p$6.length | 0;
        continue;
      } else {
        _tmp$3 = _p$5;
        break;
      }
    }
    _tmp = _tmp$3 > 49152;
  }
  if (_tmp) {
    return new _M0DTPB6ResultGRPC14json4JsonRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(_M0FP416AlexenderSokolov12moonmetamath3src4core11wire__error("InputError", "Expected bounded nonempty rule labels"));
  }
  const _bind = _M0FP416AlexenderSokolov12moonmetamath3src4core12start__proof(db, target, _M0FP416AlexenderSokolov12moonmetamath3src4core15default__limitsN6recordS5143);
  let session;
  if (_bind.$tag === 1) {
    const _Ok = _bind;
    session = _Ok._0;
  } else {
    const _Err = _bind;
    const _error = _Err._0;
    return new _M0DTPB6ResultGRPC14json4JsonRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(_error);
  }
  const mandatory = new _M0TPB5ArrayGsE([], 0);
  const missing = new _M0TPB5ArrayGsE([], 0);
  const oversized = new _M0TPB5ArrayGsE([], 0);
  const rules = new _M0TPB5ArrayGRPC14json4JsonE([], 0);
  const _bind$2 = [];
  const seen = _M0MPB3Map3MapGsbE(new _M0TPB9ArrayViewGUsbEE(_bind$2, 0, 0), undefined);
  const _bind$3 = db.statements;
  const _bind$4 = session.target_index;
  if (_bind$4 < 0 || _bind$4 >= _bind$3.len) {
    $panic();
  }
  const target$2 = _bind$3.buf[_bind$4];
  if (labels.len === 0) {
    let bytes = 49150;
    const _bind$5 = target$2.hypotheses;
    const _bind$6 = _bind$5.len;
    const _bind$7 = _bind$5.buf;
    let _tmp$3 = 0;
    while (true) {
      const _ = _tmp$3;
      if (_ < _bind$6) {
        const label = _bind$7[_];
        const size = _M0MPC14json4Json17stringify_2einner(_M0FP416AlexenderSokolov12moonmetamath3src4core7jstring(label), false, 0, undefined).length + 1 | 0;
        if (size <= bytes) {
          _M0MPC15array5Array4pushGRP416AlexenderSokolov12moonmetamath3src4core11MMStepEventE(mandatory, label);
          bytes = bytes - size | 0;
        }
        _tmp$3 = _ + 1 | 0;
        continue;
      } else {
        break;
      }
    }
  }
  let remaining = 49150;
  const _bind$5 = labels.len;
  const _bind$6 = labels.buf;
  let _tmp$3 = 0;
  while (true) {
    const _ = _tmp$3;
    if (_ < _bind$5) {
      const label = _bind$6[_];
      _L$2: {
        if (_M0MPB3Map8containsGsbE(seen, label)) {
          break _L$2;
        }
        _M0MPB3Map3setGsbE(seen, label, true);
        if (_M0MPC15array5Array8containsGsE(target$2.hypotheses, label)) {
          _M0MPC15array5Array4pushGRP416AlexenderSokolov12moonmetamath3src4core11MMStepEventE(mandatory, label);
        }
        const _bind$7 = _M0FP416AlexenderSokolov12moonmetamath3src4core14checked__label(session, label);
        if (_bind$7.$tag === 0) {
          _M0MPC15array5Array4pushGRP416AlexenderSokolov12moonmetamath3src4core11MMStepEventE(missing, label);
        } else {
          const _Ok = _bind$7;
          const _decl = _Ok._0;
          const rule = _M0FP416AlexenderSokolov12moonmetamath3src4core10rule__json(_M0FP416AlexenderSokolov12moonmetamath3src4core14describe__rule(db, _decl));
          const bytes = _M0MPC14json4Json17stringify_2einner(rule, false, 0, undefined).length + 1 | 0;
          if (bytes <= remaining) {
            _M0MPC15array5Array4pushGRP416AlexenderSokolov12moonmetamath3src4core11MMStepEventE(rules, rule);
            remaining = remaining - bytes | 0;
          } else {
            _M0MPC15array5Array4pushGRP416AlexenderSokolov12moonmetamath3src4core11MMStepEventE(oversized, label);
          }
        }
        break _L$2;
      }
      _tmp$3 = _ + 1 | 0;
      continue;
    } else {
      break;
    }
  }
  return new _M0DTPB6ResultGRPC14json4JsonRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE2Ok(_M0FP416AlexenderSokolov12moonmetamath3src4core7jobject(new _M0TPB5ArrayGUsRPC14json4JsonEE([{ _0: "rules", _1: new _M0DTPC14json4Json5Array(rules) }, { _0: "missing", _1: _M0FP416AlexenderSokolov12moonmetamath3src4core8jstrings(missing) }, { _0: "oversized", _1: _M0FP416AlexenderSokolov12moonmetamath3src4core8jstrings(oversized) }, { _0: "mandatory", _1: _M0FP416AlexenderSokolov12moonmetamath3src4core8jstrings(mandatory) }], 4)));
}
function _M0FP416AlexenderSokolov12moonmetamath3src4core17dispatch__request(engine, req) {
  const wire_databases = engine.databases;
  const wire_sessions = engine.sessions;
  const _bind = _M0FP416AlexenderSokolov12moonmetamath3src4core13field__string(req, "operation");
  let op;
  if (_bind.$tag === 1) {
    const _Ok = _bind;
    op = _Ok._0;
  } else {
    const _Err = _bind;
    const _e = _Err._0;
    return new _M0DTPB6ResultGURPC14json4JsonRPC14json4JsonRPB5ArrayGRP416AlexenderSokolov12moonmetamath3src4core7MMErrorEERP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(_e);
  }
  let allowed;
  _L: {
    _L$2: {
      _L$3: {
        _L$4: {
          _L$5: {
            _L$6: {
              _L$7: {
                _L$8: {
                  _L$9: {
                    _L$10: {
                      switch (op) {
                        case "load": {
                          allowed = new _M0TPB5ArrayGsE(["entry", "sources", "limits"], 3);
                          break;
                        }
                        case "verify": {
                          break _L$10;
                        }
                        case "list": {
                          break _L$10;
                        }
                        case "theorems": {
                          allowed = new _M0TPB5ArrayGsE(["database_id", "query", "offset", "limit"], 4);
                          break;
                        }
                        case "unload_database": {
                          allowed = new _M0TPB5ArrayGsE(["database_id"], 1);
                          break;
                        }
                        case "start": {
                          break _L$8;
                        }
                        case "replay": {
                          break _L$8;
                        }
                        case "rules": {
                          allowed = new _M0TPB5ArrayGsE(["database_id", "target_label", "query", "typecode", "offset", "limit"], 6);
                          break;
                        }
                        case "rules_exact": {
                          allowed = new _M0TPB5ArrayGsE(["database_id", "target_label", "labels"], 3);
                          break;
                        }
                        case "create_goal": {
                          allowed = new _M0TPB5ArrayGsE(["database_id", "context_label", "new_label", "goal", "limits", "include_report"], 6);
                          break;
                        }
                        case "apply_label": {
                          break _L$6;
                        }
                        case "preview": {
                          break _L$6;
                        }
                        case "rewind": {
                          allowed = new _M0TPB5ArrayGsE(["session_id", "successful_step_count"], 2);
                          break;
                        }
                        case "export": {
                          allowed = new _M0TPB5ArrayGsE(["session_id", "new_label"], 2);
                          break;
                        }
                        case "repair_start": {
                          allowed = new _M0TPB5ArrayGsE(["database_id", "target_label", "initial_labels", "limits", "mode", "selection", "path_limit"], 7);
                          break;
                        }
                        case "repair_submit": {
                          allowed = new _M0TPB5ArrayGsE(["repair_id", "expected_round", "base", "labels"], 4);
                          break;
                        }
                        case "repair_try": {
                          allowed = new _M0TPB5ArrayGsE(["repair_id", "expected_round", "candidates"], 3);
                          break;
                        }
                        case "repair_export": {
                          allowed = new _M0TPB5ArrayGsE(["repair_id", "new_label"], 2);
                          break;
                        }
                        case "repair_inspect": {
                          break _L$4;
                        }
                        case "repair_close": {
                          break _L$4;
                        }
                        case "goal_plan": {
                          break _L$4;
                        }
                        case "inspect": {
                          break _L$2;
                        }
                        case "finish": {
                          break _L$2;
                        }
                        case "close_session": {
                          break _L$2;
                        }
                        case "reset": {
                          allowed = new _M0TPB5ArrayGsE([], 0);
                          break;
                        }
                        default: {
                          return new _M0DTPB6ResultGURPC14json4JsonRPC14json4JsonRPB5ArrayGRP416AlexenderSokolov12moonmetamath3src4core7MMErrorEERP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(_M0FP416AlexenderSokolov12moonmetamath3src4core11wire__error("InputError", `Unknown operation: ${op}`));
                        }
                      }
                      break _L$9;
                    }
                    allowed = new _M0TPB5ArrayGsE(["database_id", "limits"], 2);
                  }
                  break _L$7;
                }
                allowed = new _M0TPB5ArrayGsE(["database_id", "target_label", "limits"], 3);
              }
              break _L$5;
            }
            allowed = new _M0TPB5ArrayGsE(["session_id", "label"], 2);
          }
          break _L$3;
        }
        allowed = new _M0TPB5ArrayGsE(["repair_id"], 1);
      }
      break _L;
    }
    allowed = new _M0TPB5ArrayGsE(["session_id"], 1);
  }
  let object;
  if (req.$tag === 6) {
    const _Object = req;
    object = _Object._0;
  } else {
    return new _M0DTPB6ResultGURPC14json4JsonRPC14json4JsonRPB5ArrayGRP416AlexenderSokolov12moonmetamath3src4core7MMErrorEERP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(_M0FP416AlexenderSokolov12moonmetamath3src4core11wire__error("InputError", "Request must be object"));
  }
  const _it = _M0MPB3Map5iter2GsRPC14json4JsonE(object);
  while (true) {
    const _bind$2 = _M0MPB5Iter24nextGsRPC14json4JsonE(_it);
    if (_bind$2 === undefined) {
      break;
    } else {
      const _Some = _bind$2;
      const _x = _Some;
      const _key = _x._0;
      let _tmp;
      const _p = "schema_version";
      if (!(_key === _p)) {
        let _tmp$2;
        const _p$2 = "request_id";
        if (!(_key === _p$2)) {
          let _tmp$3;
          const _p$3 = "operation";
          if (!(_key === _p$3)) {
            _tmp$3 = !_M0MPC15array5Array8containsGsE(allowed, _key);
          } else {
            _tmp$3 = false;
          }
          _tmp$2 = _tmp$3;
        } else {
          _tmp$2 = false;
        }
        _tmp = _tmp$2;
      } else {
        _tmp = false;
      }
      if (_tmp) {
        return new _M0DTPB6ResultGURPC14json4JsonRPC14json4JsonRPB5ArrayGRP416AlexenderSokolov12moonmetamath3src4core7MMErrorEERP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(_M0FP416AlexenderSokolov12moonmetamath3src4core11wire__error("InputError", `Unknown field: ${_key}`));
      }
      continue;
    }
  }
  const _bind$2 = _M0FP416AlexenderSokolov12moonmetamath3src4core11json__field(req, "limits");
  let limits;
  if (_bind$2 === undefined) {
    limits = _M0FP416AlexenderSokolov12moonmetamath3src4core15default__limitsN6recordS5143;
  } else {
    const _Some = _bind$2;
    const _v = _Some;
    const _bind$3 = _M0FP416AlexenderSokolov12moonmetamath3src4core18limits__from__json(_v);
    if (_bind$3.$tag === 1) {
      const _Ok = _bind$3;
      limits = _Ok._0;
    } else {
      const _Err = _bind$3;
      const _e = _Err._0;
      return new _M0DTPB6ResultGURPC14json4JsonRPC14json4JsonRPB5ArrayGRP416AlexenderSokolov12moonmetamath3src4core7MMErrorEERP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(_e);
    }
  }
  if (op === "reset") {
    _M0MPB3Map5clearGsRP416AlexenderSokolov12moonmetamath3src4core10MMDatabaseE(wire_databases);
    _M0MPB3Map5clearGsRP416AlexenderSokolov12moonmetamath3src4core10MMDatabaseE(wire_sessions);
    _M0MPB3Map5clearGsRP416AlexenderSokolov12moonmetamath3src4core10MMDatabaseE(engine.repairs);
    return new _M0DTPB6ResultGURPC14json4JsonRPC14json4JsonRPB5ArrayGRP416AlexenderSokolov12moonmetamath3src4core7MMErrorEERP416AlexenderSokolov12moonmetamath3src4core7MMErrorE2Ok({ _0: _M0DTPC14json4Json4Null__, _1: _M0DTPC14json4Json4Null__, _2: new _M0TPB5ArrayGRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE([], 0) });
  }
  if (_M0MPC16string6String11has__prefix(op, _M0FP416AlexenderSokolov12moonmetamath3src4core17dispatch__requestN6recordS7255) || op === "goal_plan") {
    return _M0FP416AlexenderSokolov12moonmetamath3src4core16dispatch__repair(engine, req, op, limits);
  }
  if (op === "load") {
    if (wire_databases.size >= 16) {
      return new _M0DTPB6ResultGURPC14json4JsonRPC14json4JsonRPB5ArrayGRP416AlexenderSokolov12moonmetamath3src4core7MMErrorEERP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(_M0FP416AlexenderSokolov12moonmetamath3src4core11wire__error("ResourceLimit", "Database handle limit reached; reset context"));
    }
    const _bind$3 = _M0FP416AlexenderSokolov12moonmetamath3src4core13field__string(req, "entry");
    let entry;
    if (_bind$3.$tag === 1) {
      const _Ok = _bind$3;
      entry = _Ok._0;
    } else {
      const _Err = _bind$3;
      const _e = _Err._0;
      return new _M0DTPB6ResultGURPC14json4JsonRPC14json4JsonRPB5ArrayGRP416AlexenderSokolov12moonmetamath3src4core7MMErrorEERP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(_e);
    }
    let items;
    _L$2: {
      _L$3: {
        const _bind$4 = _M0FP416AlexenderSokolov12moonmetamath3src4core11json__field(req, "sources");
        if (_bind$4 === undefined) {
          break _L$3;
        } else {
          const _Some = _bind$4;
          const _x = _Some;
          if (_x.$tag === 5) {
            const _Array = _x;
            items = _Array._0;
          } else {
            break _L$3;
          }
        }
        break _L$2;
      }
      return new _M0DTPB6ResultGURPC14json4JsonRPC14json4JsonRPB5ArrayGRP416AlexenderSokolov12moonmetamath3src4core7MMErrorEERP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(_M0FP416AlexenderSokolov12moonmetamath3src4core11wire__error("InputError", "sources must be an array"));
    }
    const sources = new _M0TPB5ArrayGUssEE([], 0);
    const _bind$4 = items.len;
    const _bind$5 = items.buf;
    let _tmp = 0;
    while (true) {
      const _ = _tmp;
      if (_ < _bind$4) {
        const item = _bind$5[_];
        if (item.$tag === 6) {
          const _Object = item;
          const _fields = _Object._0;
          const _it$2 = _M0MPB3Map5iter2GsRPC14json4JsonE(_fields);
          while (true) {
            const _bind$6 = _M0MPB5Iter24nextGsRPC14json4JsonE(_it$2);
            if (_bind$6 === undefined) {
              break;
            } else {
              const _Some = _bind$6;
              const _x = _Some;
              const _key = _x._0;
              let _tmp$2;
              const _p = "source_id";
              if (!(_key === _p)) {
                const _p$2 = "text";
                _tmp$2 = !(_key === _p$2);
              } else {
                _tmp$2 = false;
              }
              if (_tmp$2) {
                return new _M0DTPB6ResultGURPC14json4JsonRPC14json4JsonRPB5ArrayGRP416AlexenderSokolov12moonmetamath3src4core7MMErrorEERP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(_M0FP416AlexenderSokolov12moonmetamath3src4core11wire__error("InputError", `Unknown source field: ${_key}`));
              }
              continue;
            }
          }
        } else {
          return new _M0DTPB6ResultGURPC14json4JsonRPC14json4JsonRPB5ArrayGRP416AlexenderSokolov12moonmetamath3src4core7MMErrorEERP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(_M0FP416AlexenderSokolov12moonmetamath3src4core11wire__error("InputError", "Each source must be an object"));
        }
        const _bind$6 = _M0FP416AlexenderSokolov12moonmetamath3src4core13field__string(item, "source_id");
        let source;
        if (_bind$6.$tag === 1) {
          const _Ok = _bind$6;
          source = _Ok._0;
        } else {
          const _Err = _bind$6;
          const _e = _Err._0;
          return new _M0DTPB6ResultGURPC14json4JsonRPC14json4JsonRPB5ArrayGRP416AlexenderSokolov12moonmetamath3src4core7MMErrorEERP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(_e);
        }
        const _bind$7 = _M0FP416AlexenderSokolov12moonmetamath3src4core13field__string(item, "text");
        let text;
        if (_bind$7.$tag === 1) {
          const _Ok = _bind$7;
          text = _Ok._0;
        } else {
          const _Err = _bind$7;
          const _e = _Err._0;
          return new _M0DTPB6ResultGURPC14json4JsonRPC14json4JsonRPB5ArrayGRP416AlexenderSokolov12moonmetamath3src4core7MMErrorEERP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(_e);
        }
        _M0MPC15array5Array4pushGRP416AlexenderSokolov12moonmetamath3src4core11MMStepEventE(sources, { _0: source, _1: text });
        _tmp = _ + 1 | 0;
        continue;
      } else {
        break;
      }
    }
    const _bind$6 = _M0FP416AlexenderSokolov12moonmetamath3src4core28parse__sources__with__limits(entry, sources, limits);
    let db;
    if (_bind$6.$tag === 1) {
      const _Ok = _bind$6;
      db = _Ok._0;
    } else {
      const _Err = _bind$6;
      const _e = _Err._0;
      return new _M0DTPB6ResultGURPC14json4JsonRPC14json4JsonRPB5ArrayGRP416AlexenderSokolov12moonmetamath3src4core7MMErrorEERP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(_e);
    }
    const id = _M0FP416AlexenderSokolov12moonmetamath3src4core14next__wire__id("db-");
    _M0MPB3Map3setGsRP416AlexenderSokolov12moonmetamath3src4core10MMDatabaseE(wire_databases, id, db);
    return new _M0DTPB6ResultGURPC14json4JsonRPC14json4JsonRPB5ArrayGRP416AlexenderSokolov12moonmetamath3src4core7MMErrorEERP416AlexenderSokolov12moonmetamath3src4core7MMErrorE2Ok({ _0: _M0FP416AlexenderSokolov12moonmetamath3src4core7jobject(new _M0TPB5ArrayGUsRPC14json4JsonEE([{ _0: "database_id", _1: _M0FP416AlexenderSokolov12moonmetamath3src4core7jstring(id) }, { _0: "declaration_count", _1: _M0FP416AlexenderSokolov12moonmetamath3src4core7jnumber(db.statements.len) }, { _0: "verified_count", _1: _M0FP416AlexenderSokolov12moonmetamath3src4core7jnumber(0) }], 3)), _1: _M0DTPC14json4Json4Null__, _2: new _M0TPB5ArrayGRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE([], 0) });
  }
  if (_M0MPC15array5Array8containsGsE(new _M0TPB5ArrayGsE(["verify", "list", "theorems", "start", "replay", "rules", "rules_exact", "create_goal", "unload_database"], 9), op)) {
    const _bind$3 = _M0FP416AlexenderSokolov12moonmetamath3src4core13field__string(req, "database_id");
    let id;
    if (_bind$3.$tag === 1) {
      const _Ok = _bind$3;
      id = _Ok._0;
    } else {
      const _Err = _bind$3;
      const _e = _Err._0;
      return new _M0DTPB6ResultGURPC14json4JsonRPC14json4JsonRPB5ArrayGRP416AlexenderSokolov12moonmetamath3src4core7MMErrorEERP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(_e);
    }
    const _bind$4 = _M0MPB3Map3getGsRP416AlexenderSokolov12moonmetamath3src4core10MMDatabaseE(wire_databases, id);
    let db;
    if (_bind$4 === undefined) {
      return new _M0DTPB6ResultGURPC14json4JsonRPC14json4JsonRPB5ArrayGRP416AlexenderSokolov12moonmetamath3src4core7MMErrorEERP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(_M0FP416AlexenderSokolov12moonmetamath3src4core11wire__error("UnknownDatabase", "Unknown or expired database handle"));
    } else {
      const _Some = _bind$4;
      db = _Some;
    }
    if (op === "unload_database") {
      const _it$2 = _M0MPB3Map5iter2GsRPC14json4JsonE(wire_sessions);
      while (true) {
        const _bind$5 = _M0MPB5Iter24nextGsRPC14json4JsonE(_it$2);
        if (_bind$5 === undefined) {
          break;
        } else {
          const _Some = _bind$5;
          const _x = _Some;
          const _x$2 = _x._1;
          const _owner = _x$2._0;
          if (_owner === id) {
            return new _M0DTPB6ResultGURPC14json4JsonRPC14json4JsonRPB5ArrayGRP416AlexenderSokolov12moonmetamath3src4core7MMErrorEERP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(_M0FP416AlexenderSokolov12moonmetamath3src4core11wire__error("DatabaseInUse", "Close all sessions before unloading their database"));
          }
          continue;
        }
      }
      const _it$3 = _M0MPB3Map5iter2GsRPC14json4JsonE(engine.repairs);
      while (true) {
        const _bind$5 = _M0MPB5Iter24nextGsRPC14json4JsonE(_it$3);
        if (_bind$5 === undefined) {
          break;
        } else {
          const _Some = _bind$5;
          const _x = _Some;
          const _x$2 = _x._1;
          const _owner = _x$2._0;
          if (_owner === id) {
            return new _M0DTPB6ResultGURPC14json4JsonRPC14json4JsonRPB5ArrayGRP416AlexenderSokolov12moonmetamath3src4core7MMErrorEERP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(_M0FP416AlexenderSokolov12moonmetamath3src4core11wire__error("DatabaseInUse", "Close all sessions before unloading their database"));
          }
          continue;
        }
      }
      _M0MPB3Map6removeGsRP416AlexenderSokolov12moonmetamath3src4core10MMDatabaseE(wire_databases, id);
      return new _M0DTPB6ResultGURPC14json4JsonRPC14json4JsonRPB5ArrayGRP416AlexenderSokolov12moonmetamath3src4core7MMErrorEERP416AlexenderSokolov12moonmetamath3src4core7MMErrorE2Ok({ _0: _M0DTPC14json4Json4Null__, _1: _M0DTPC14json4Json4Null__, _2: new _M0TPB5ArrayGRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE([], 0) });
    }
    if (op === "rules_exact") {
      const _bind$5 = _M0FP416AlexenderSokolov12moonmetamath3src4core13field__string(req, "target_label");
      let target;
      if (_bind$5.$tag === 1) {
        const _Ok = _bind$5;
        target = _Ok._0;
      } else {
        const _Err = _bind$5;
        const _error = _Err._0;
        return new _M0DTPB6ResultGURPC14json4JsonRPC14json4JsonRPB5ArrayGRP416AlexenderSokolov12moonmetamath3src4core7MMErrorEERP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(_error);
      }
      const _bind$6 = _M0FP416AlexenderSokolov12moonmetamath3src4core14repair__labels(_M0MPC16option6Option10unwrap__orGRPC14json4JsonE(_M0FP416AlexenderSokolov12moonmetamath3src4core11json__field(req, "labels"), _M0DTPC14json4Json4Null__), 32);
      let labels;
      if (_bind$6.$tag === 1) {
        const _Ok = _bind$6;
        labels = _Ok._0;
      } else {
        const _Err = _bind$6;
        const _error = _Err._0;
        return new _M0DTPB6ResultGURPC14json4JsonRPC14json4JsonRPB5ArrayGRP416AlexenderSokolov12moonmetamath3src4core7MMErrorEERP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(_error);
      }
      return _M0MPB6Result3mapGRPC14json4JsonRP416AlexenderSokolov12moonmetamath3src4core7MMErrorURPC14json4JsonRPC14json4JsonRPB5ArrayGRP416AlexenderSokolov12moonmetamath3src4core7MMErrorEEE(_M0FP416AlexenderSokolov12moonmetamath3src4core18exact__rules__json(db, target, labels), (value) => ({ _0: value, _1: _M0DTPC14json4Json4Null__, _2: new _M0TPB5ArrayGRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE([], 0) }));
    }
    if (op === "rules") {
      const _bind$5 = _M0FP416AlexenderSokolov12moonmetamath3src4core13field__string(req, "target_label");
      let target;
      if (_bind$5.$tag === 1) {
        const _Ok = _bind$5;
        target = _Ok._0;
      } else {
        const _Err = _bind$5;
        const _e = _Err._0;
        return new _M0DTPB6ResultGURPC14json4JsonRPC14json4JsonRPB5ArrayGRP416AlexenderSokolov12moonmetamath3src4core7MMErrorEERP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(_e);
      }
      const _bind$6 = _M0FP416AlexenderSokolov12moonmetamath3src4core11json__field(req, "query");
      let query;
      if (_bind$6 === undefined) {
        query = "";
      } else {
        const _bind$7 = _M0FP416AlexenderSokolov12moonmetamath3src4core13field__string(req, "query");
        if (_bind$7.$tag === 1) {
          const _Ok = _bind$7;
          query = _Ok._0;
        } else {
          const _Err = _bind$7;
          const _e = _Err._0;
          return new _M0DTPB6ResultGURPC14json4JsonRPC14json4JsonRPB5ArrayGRP416AlexenderSokolov12moonmetamath3src4core7MMErrorEERP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(_e);
        }
      }
      const _bind$7 = _M0FP416AlexenderSokolov12moonmetamath3src4core11json__field(req, "typecode");
      let typecode;
      if (_bind$7 === undefined) {
        typecode = "";
      } else {
        const _bind$8 = _M0FP416AlexenderSokolov12moonmetamath3src4core13field__string(req, "typecode");
        if (_bind$8.$tag === 1) {
          const _Ok = _bind$8;
          typecode = _Ok._0;
        } else {
          const _Err = _bind$8;
          const _e = _Err._0;
          return new _M0DTPB6ResultGURPC14json4JsonRPC14json4JsonRPB5ArrayGRP416AlexenderSokolov12moonmetamath3src4core7MMErrorEERP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(_e);
        }
      }
      const _bind$8 = _M0FP416AlexenderSokolov12moonmetamath3src4core11json__field(req, "offset");
      let offset;
      if (_bind$8 === undefined) {
        offset = 0;
      } else {
        const _bind$9 = _M0FP416AlexenderSokolov12moonmetamath3src4core10field__int(req, "offset");
        if (_bind$9.$tag === 1) {
          const _Ok = _bind$9;
          offset = _Ok._0;
        } else {
          const _Err = _bind$9;
          const _e = _Err._0;
          return new _M0DTPB6ResultGURPC14json4JsonRPC14json4JsonRPB5ArrayGRP416AlexenderSokolov12moonmetamath3src4core7MMErrorEERP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(_e);
        }
      }
      const _bind$9 = _M0FP416AlexenderSokolov12moonmetamath3src4core11json__field(req, "limit");
      let limit;
      if (_bind$9 === undefined) {
        limit = 20;
      } else {
        const _bind$10 = _M0FP416AlexenderSokolov12moonmetamath3src4core10field__int(req, "limit");
        if (_bind$10.$tag === 1) {
          const _Ok = _bind$10;
          limit = _Ok._0;
        } else {
          const _Err = _bind$10;
          const _e = _Err._0;
          return new _M0DTPB6ResultGURPC14json4JsonRPC14json4JsonRPB5ArrayGRP416AlexenderSokolov12moonmetamath3src4core7MMErrorEERP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(_e);
        }
      }
      const _bind$10 = _M0FP416AlexenderSokolov12moonmetamath3src4core13search__rules(db, target, query, typecode, offset, limit);
      let page;
      if (_bind$10.$tag === 1) {
        const _Ok = _bind$10;
        page = _Ok._0;
      } else {
        const _Err = _bind$10;
        const _e = _Err._0;
        return new _M0DTPB6ResultGURPC14json4JsonRPC14json4JsonRPB5ArrayGRP416AlexenderSokolov12moonmetamath3src4core7MMErrorEERP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(_e);
      }
      return new _M0DTPB6ResultGURPC14json4JsonRPC14json4JsonRPB5ArrayGRP416AlexenderSokolov12moonmetamath3src4core7MMErrorEERP416AlexenderSokolov12moonmetamath3src4core7MMErrorE2Ok({ _0: _M0FP416AlexenderSokolov12moonmetamath3src4core11rules__json(page), _1: _M0DTPC14json4Json4Null__, _2: new _M0TPB5ArrayGRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE([], 0) });
    }
    if (op === "create_goal") {
      const _bind$5 = _M0FP416AlexenderSokolov12moonmetamath3src4core11json__field(req, "include_report");
      let include_report;
      if (_bind$5 === undefined) {
        include_report = false;
      } else {
        const _Some = _bind$5;
        const _value = _Some;
        if (_M0IPC14json4JsonPB2Eq5equal(_value, _M0FP416AlexenderSokolov12moonmetamath3src4core5jbool(true))) {
          include_report = true;
        } else {
          if (_M0IPC14json4JsonPB2Eq5equal(_value, _M0FP416AlexenderSokolov12moonmetamath3src4core5jbool(false))) {
            include_report = false;
          } else {
            return new _M0DTPB6ResultGURPC14json4JsonRPC14json4JsonRPB5ArrayGRP416AlexenderSokolov12moonmetamath3src4core7MMErrorEERP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(_M0FP416AlexenderSokolov12moonmetamath3src4core11wire__error("InputError", "include_report must be a boolean"));
          }
        }
      }
      if (wire_databases.size >= 16) {
        return new _M0DTPB6ResultGURPC14json4JsonRPC14json4JsonRPB5ArrayGRP416AlexenderSokolov12moonmetamath3src4core7MMErrorEERP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(_M0FP416AlexenderSokolov12moonmetamath3src4core11wire__error("ResourceLimit", "Database handle limit reached; reset context"));
      }
      const _bind$6 = _M0FP416AlexenderSokolov12moonmetamath3src4core13field__string(req, "context_label");
      let context;
      if (_bind$6.$tag === 1) {
        const _Ok = _bind$6;
        context = _Ok._0;
      } else {
        const _Err = _bind$6;
        const _e = _Err._0;
        return new _M0DTPB6ResultGURPC14json4JsonRPC14json4JsonRPB5ArrayGRP416AlexenderSokolov12moonmetamath3src4core7MMErrorEERP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(_e);
      }
      const _bind$7 = _M0FP416AlexenderSokolov12moonmetamath3src4core13field__string(req, "new_label");
      let label;
      if (_bind$7.$tag === 1) {
        const _Ok = _bind$7;
        label = _Ok._0;
      } else {
        const _Err = _bind$7;
        const _e = _Err._0;
        return new _M0DTPB6ResultGURPC14json4JsonRPC14json4JsonRPB5ArrayGRP416AlexenderSokolov12moonmetamath3src4core7MMErrorEERP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(_e);
      }
      const goal = new _M0TPB5ArrayGsE([], 0);
      _L$2: {
        _L$3: {
          const _bind$8 = _M0FP416AlexenderSokolov12moonmetamath3src4core11json__field(req, "goal");
          if (_bind$8 === undefined) {
            break _L$3;
          } else {
            const _Some = _bind$8;
            const _x = _Some;
            if (_x.$tag === 5) {
              const _Array = _x;
              const _tokens = _Array._0;
              const _bind$9 = _tokens.len;
              const _bind$10 = _tokens.buf;
              let _tmp = 0;
              while (true) {
                const _ = _tmp;
                if (_ < _bind$9) {
                  const token = _bind$10[_];
                  if (token.$tag === 4) {
                    const _String = token;
                    const _s = _String._0;
                    _M0MPC15array5Array4pushGRP416AlexenderSokolov12moonmetamath3src4core11MMStepEventE(goal, _s);
                  } else {
                    return new _M0DTPB6ResultGURPC14json4JsonRPC14json4JsonRPB5ArrayGRP416AlexenderSokolov12moonmetamath3src4core7MMErrorEERP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(_M0FP416AlexenderSokolov12moonmetamath3src4core11wire__error("InputError", "goal must be an array of strings"));
                  }
                  _tmp = _ + 1 | 0;
                  continue;
                } else {
                  break;
                }
              }
            } else {
              break _L$3;
            }
          }
          break _L$2;
        }
        return new _M0DTPB6ResultGURPC14json4JsonRPC14json4JsonRPB5ArrayGRP416AlexenderSokolov12moonmetamath3src4core7MMErrorEERP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(_M0FP416AlexenderSokolov12moonmetamath3src4core11wire__error("InputError", "goal must be an array of strings"));
      }
      const _bind$8 = _M0FP416AlexenderSokolov12moonmetamath3src4core26create__goal__with__report(db, context, label, goal, limits);
      let _bind$9;
      if (_bind$8.$tag === 1) {
        const _Ok = _bind$8;
        _bind$9 = _Ok._0;
      } else {
        const _Err = _bind$8;
        const _e = _Err._0;
        return new _M0DTPB6ResultGURPC14json4JsonRPC14json4JsonRPB5ArrayGRP416AlexenderSokolov12moonmetamath3src4core7MMErrorEERP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(_e);
      }
      const _created = _bind$9._0;
      const _report = _bind$9._1;
      const id$2 = _M0FP416AlexenderSokolov12moonmetamath3src4core14next__wire__id("db-");
      _M0MPB3Map3setGsRP416AlexenderSokolov12moonmetamath3src4core10MMDatabaseE(wire_databases, id$2, _created.database);
      const _tmp = { _0: "database_id", _1: _M0FP416AlexenderSokolov12moonmetamath3src4core7jstring(id$2) };
      const _tmp$2 = { _0: "target_label", _1: _M0FP416AlexenderSokolov12moonmetamath3src4core7jstring(_created.target_label) };
      const _tmp$3 = { _0: "entry", _1: _M0FP416AlexenderSokolov12moonmetamath3src4core7jstring(_created.entry) };
      const _p = _created.sources;
      const _p$2 = _M0MPC15array5Array20unsafe__make__uninitGRP416AlexenderSokolov12moonmetamath3src4core11MMStepEventE(_p.len);
      const _p$3 = _p.len;
      const _p$4 = _p.buf;
      let _tmp$4 = 0;
      while (true) {
        const _p$5 = _tmp$4;
        if (_p$5 < _p$3) {
          const _p$6 = _p$4[_p$5];
          const _p$7 = _M0FP416AlexenderSokolov12moonmetamath3src4core7jobject(new _M0TPB5ArrayGUsRPC14json4JsonEE([{ _0: "source_id", _1: _M0FP416AlexenderSokolov12moonmetamath3src4core7jstring(_p$6._0) }, { _0: "text", _1: _M0FP416AlexenderSokolov12moonmetamath3src4core7jstring(_p$6._1) }], 2));
          _p$2.buf[_p$5] = _p$7;
          _tmp$4 = _p$5 + 1 | 0;
          continue;
        } else {
          break;
        }
      }
      const _p$5 = _p$2;
      const _tmp$5 = { _0: "sources", _1: new _M0DTPC14json4Json5Array(_p$5) };
      const _tmp$6 = { _0: "goal", _1: _M0FP416AlexenderSokolov12moonmetamath3src4core8jstrings(_created.goal) };
      const _p$6 = _created.active_hypotheses;
      const _p$7 = _M0MPC15array5Array20unsafe__make__uninitGRP416AlexenderSokolov12moonmetamath3src4core11MMStepEventE(_p$6.len);
      const _p$8 = _p$6.len;
      const _p$9 = _p$6.buf;
      let _tmp$7 = 0;
      while (true) {
        const _p$10 = _tmp$7;
        if (_p$10 < _p$8) {
          const _p$11 = _p$9[_p$10];
          const _p$12 = _M0FP416AlexenderSokolov12moonmetamath3src4core7jobject(new _M0TPB5ArrayGUsRPC14json4JsonEE([{ _0: "label", _1: _M0FP416AlexenderSokolov12moonmetamath3src4core7jstring(_p$11._0) }, { _0: "expression", _1: _M0FP416AlexenderSokolov12moonmetamath3src4core8jstrings(_p$11._1) }], 2));
          _p$7.buf[_p$10] = _p$12;
          _tmp$7 = _p$10 + 1 | 0;
          continue;
        } else {
          break;
        }
      }
      const _p$10 = _p$7;
      const _tmp$8 = { _0: "active_hypotheses", _1: new _M0DTPC14json4Json5Array(_p$10) };
      const _p$11 = _created.disjoint;
      const _p$12 = _M0MPC15array5Array20unsafe__make__uninitGRP416AlexenderSokolov12moonmetamath3src4core11MMStepEventE(_p$11.len);
      const _p$13 = _p$11.len;
      const _p$14 = _p$11.buf;
      let _tmp$9 = 0;
      while (true) {
        const _p$15 = _tmp$9;
        if (_p$15 < _p$13) {
          const _p$16 = _p$14[_p$15];
          const _p$17 = _M0FP416AlexenderSokolov12moonmetamath3src4core8jstrings(new _M0TPB5ArrayGsE([_p$16._0, _p$16._1], 2));
          _p$12.buf[_p$15] = _p$17;
          _tmp$9 = _p$15 + 1 | 0;
          continue;
        } else {
          break;
        }
      }
      const _p$15 = _p$12;
      const fields = new _M0TPB5ArrayGUsRPC14json4JsonEE([_tmp, _tmp$2, _tmp$3, _tmp$5, _tmp$6, _tmp$8, { _0: "disjoint", _1: new _M0DTPC14json4Json5Array(_p$15) }], 7);
      if (include_report) {
        _M0MPC15array5Array4pushGRP416AlexenderSokolov12moonmetamath3src4core11MMStepEventE(fields, { _0: "report", _1: _M0FP416AlexenderSokolov12moonmetamath3src4core18goal__report__json(_report) });
      }
      return new _M0DTPB6ResultGURPC14json4JsonRPC14json4JsonRPB5ArrayGRP416AlexenderSokolov12moonmetamath3src4core7MMErrorEERP416AlexenderSokolov12moonmetamath3src4core7MMErrorE2Ok({ _0: _M0FP416AlexenderSokolov12moonmetamath3src4core7jobject(fields), _1: _M0DTPC14json4Json4Null__, _2: new _M0TPB5ArrayGRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE([], 0) });
    }
    if (op === "verify") {
      const report = _M0FP416AlexenderSokolov12moonmetamath3src4core16verify__database(db, limits);
      return new _M0DTPB6ResultGURPC14json4JsonRPC14json4JsonRPB5ArrayGRP416AlexenderSokolov12moonmetamath3src4core7MMErrorEERP416AlexenderSokolov12moonmetamath3src4core7MMErrorE2Ok({ _0: _M0FP416AlexenderSokolov12moonmetamath3src4core12report__json(report), _1: _M0FP416AlexenderSokolov12moonmetamath3src4core7jstring(report.outcome), _2: report.diagnostics });
    }
    if (op === "theorems") {
      const _bind$5 = _M0FP416AlexenderSokolov12moonmetamath3src4core11json__field(req, "query");
      let query;
      if (_bind$5 === undefined) {
        query = "";
      } else {
        const _bind$6 = _M0FP416AlexenderSokolov12moonmetamath3src4core13field__string(req, "query");
        if (_bind$6.$tag === 1) {
          const _Ok = _bind$6;
          query = _Ok._0;
        } else {
          const _Err = _bind$6;
          const _e = _Err._0;
          return new _M0DTPB6ResultGURPC14json4JsonRPC14json4JsonRPB5ArrayGRP416AlexenderSokolov12moonmetamath3src4core7MMErrorEERP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(_e);
        }
      }
      const _bind$6 = _M0FP416AlexenderSokolov12moonmetamath3src4core11json__field(req, "offset");
      let offset;
      if (_bind$6 === undefined) {
        offset = 0;
      } else {
        const _bind$7 = _M0FP416AlexenderSokolov12moonmetamath3src4core10field__int(req, "offset");
        if (_bind$7.$tag === 1) {
          const _Ok = _bind$7;
          offset = _Ok._0;
        } else {
          const _Err = _bind$7;
          const _e = _Err._0;
          return new _M0DTPB6ResultGURPC14json4JsonRPC14json4JsonRPB5ArrayGRP416AlexenderSokolov12moonmetamath3src4core7MMErrorEERP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(_e);
        }
      }
      const _bind$7 = _M0FP416AlexenderSokolov12moonmetamath3src4core11json__field(req, "limit");
      let limit;
      if (_bind$7 === undefined) {
        limit = 20;
      } else {
        const _bind$8 = _M0FP416AlexenderSokolov12moonmetamath3src4core10field__int(req, "limit");
        if (_bind$8.$tag === 1) {
          const _Ok = _bind$8;
          limit = _Ok._0;
        } else {
          const _Err = _bind$8;
          const _e = _Err._0;
          return new _M0DTPB6ResultGURPC14json4JsonRPC14json4JsonRPB5ArrayGRP416AlexenderSokolov12moonmetamath3src4core7MMErrorEERP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(_e);
        }
      }
      if (limit > 100) {
        return new _M0DTPB6ResultGURPC14json4JsonRPC14json4JsonRPB5ArrayGRP416AlexenderSokolov12moonmetamath3src4core7MMErrorEERP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(_M0FP416AlexenderSokolov12moonmetamath3src4core11wire__error("InputError", "Theorem limit must be 0..100"));
      }
      const theorems = new _M0TPB5ArrayGRPC14json4JsonE([], 0);
      let total = 0;
      if (query === "") {
        total = db.theorem_indices.len;
        if (offset < total) {
          const count = limit < (total - offset | 0) ? limit : total - offset | 0;
          let _tmp = 0;
          while (true) {
            const index = _tmp;
            if (index < count) {
              const _bind$8 = db.statements;
              const _bind$9 = db.theorem_indices;
              const _bind$10 = offset + index | 0;
              if (_bind$10 < 0 || _bind$10 >= _bind$9.len) {
                $panic();
              }
              const _bind$11 = _bind$9.buf[_bind$10];
              if (_bind$11 < 0 || _bind$11 >= _bind$8.len) {
                $panic();
              }
              const decl = _bind$8.buf[_bind$11];
              _M0MPC15array5Array4pushGRP416AlexenderSokolov12moonmetamath3src4core11MMStepEventE(theorems, _M0FP416AlexenderSokolov12moonmetamath3src4core22theorem__summary__json(decl));
              _tmp = index + 1 | 0;
              continue;
            } else {
              break;
            }
          }
        }
      } else {
        const _bind$8 = db.statements;
        const _bind$9 = _bind$8.len;
        const _bind$10 = _bind$8.buf;
        let _tmp = 0;
        while (true) {
          const _ = _tmp;
          if (_ < _bind$9) {
            const decl = _bind$10[_];
            _L$2: {
              let _tmp$2;
              const _p = decl.kind;
              const _p$2 = "$p";
              if (!(_p === _p$2)) {
                _tmp$2 = true;
              } else {
                _tmp$2 = !_M0MPC16string6String8contains(decl.label, new _M0TPC16string10StringView(query, 0, query.length)) && !_M0MPC16string6String8contains(_M0MPC15array5Array4joinGsE(decl.expression, _M0FP416AlexenderSokolov12moonmetamath3src4core17dispatch__requestN6recordS7256), new _M0TPC16string10StringView(query, 0, query.length));
              }
              if (_tmp$2) {
                break _L$2;
              }
              if (total >= offset && theorems.len < limit) {
                _M0MPC15array5Array4pushGRP416AlexenderSokolov12moonmetamath3src4core11MMStepEventE(theorems, _M0FP416AlexenderSokolov12moonmetamath3src4core22theorem__summary__json(decl));
              }
              total = total + 1 | 0;
              break _L$2;
            }
            _tmp = _ + 1 | 0;
            continue;
          } else {
            break;
          }
        }
      }
      return new _M0DTPB6ResultGURPC14json4JsonRPC14json4JsonRPB5ArrayGRP416AlexenderSokolov12moonmetamath3src4core7MMErrorEERP416AlexenderSokolov12moonmetamath3src4core7MMErrorE2Ok({ _0: _M0FP416AlexenderSokolov12moonmetamath3src4core7jobject(new _M0TPB5ArrayGUsRPC14json4JsonEE([{ _0: "theorems", _1: new _M0DTPC14json4Json5Array(theorems) }, { _0: "total", _1: _M0FP416AlexenderSokolov12moonmetamath3src4core7jnumber(total) }, { _0: "offset", _1: _M0FP416AlexenderSokolov12moonmetamath3src4core7jnumber(offset) }], 3)), _1: _M0DTPC14json4Json4Null__, _2: new _M0TPB5ArrayGRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE([], 0) });
    }
    if (op === "list") {
      const theorems = new _M0TPB5ArrayGRPC14json4JsonE([], 0);
      const _bind$5 = db.statements;
      const _bind$6 = _bind$5.len;
      const _bind$7 = _bind$5.buf;
      let _tmp = 0;
      while (true) {
        const _ = _tmp;
        if (_ < _bind$6) {
          const decl = _bind$7[_];
          if (decl.kind === "$p") {
            _M0MPC15array5Array4pushGRP416AlexenderSokolov12moonmetamath3src4core11MMStepEventE(theorems, _M0FP416AlexenderSokolov12moonmetamath3src4core7jobject(new _M0TPB5ArrayGUsRPC14json4JsonEE([{ _0: "label", _1: _M0FP416AlexenderSokolov12moonmetamath3src4core7jstring(decl.label) }, { _0: "decl_id", _1: _M0FP416AlexenderSokolov12moonmetamath3src4core7jnumber(decl.order) }, { _0: "status", _1: _M0FP416AlexenderSokolov12moonmetamath3src4core7jstring(decl.status) }, { _0: "goal", _1: _M0FP416AlexenderSokolov12moonmetamath3src4core8jstrings(decl.expression) }, { _0: "proof", _1: _M0FP416AlexenderSokolov12moonmetamath3src4core8jstrings(decl.proof) }], 5)));
          }
          _tmp = _ + 1 | 0;
          continue;
        } else {
          break;
        }
      }
      return new _M0DTPB6ResultGURPC14json4JsonRPC14json4JsonRPB5ArrayGRP416AlexenderSokolov12moonmetamath3src4core7MMErrorEERP416AlexenderSokolov12moonmetamath3src4core7MMErrorE2Ok({ _0: _M0FP416AlexenderSokolov12moonmetamath3src4core7jobject(new _M0TPB5ArrayGUsRPC14json4JsonEE([{ _0: "theorems", _1: new _M0DTPC14json4Json5Array(theorems) }], 1)), _1: _M0DTPC14json4Json4Null__, _2: new _M0TPB5ArrayGRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE([], 0) });
    }
    const _bind$5 = _M0FP416AlexenderSokolov12moonmetamath3src4core13field__string(req, "target_label");
    let target;
    if (_bind$5.$tag === 1) {
      const _Ok = _bind$5;
      target = _Ok._0;
    } else {
      const _Err = _bind$5;
      const _e = _Err._0;
      return new _M0DTPB6ResultGURPC14json4JsonRPC14json4JsonRPB5ArrayGRP416AlexenderSokolov12moonmetamath3src4core7MMErrorEERP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(_e);
    }
    if (op === "replay") {
      const _bind$6 = _M0FP416AlexenderSokolov12moonmetamath3src4core13replay__proof(db, target, limits);
      let session;
      if (_bind$6.$tag === 1) {
        const _Ok = _bind$6;
        session = _Ok._0;
      } else {
        const _Err = _bind$6;
        const _e = _Err._0;
        return new _M0DTPB6ResultGURPC14json4JsonRPC14json4JsonRPB5ArrayGRP416AlexenderSokolov12moonmetamath3src4core7MMErrorEERP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(_e);
      }
      const _tmp = { _0: "view", _1: _M0FP416AlexenderSokolov12moonmetamath3src4core10view__json(session) };
      const _p = session.events;
      const _p$2 = _M0MPC15array5Array20unsafe__make__uninitGRP416AlexenderSokolov12moonmetamath3src4core11MMStepEventE(_p.len);
      const _p$3 = _p.len;
      const _p$4 = _p.buf;
      let _tmp$2 = 0;
      while (true) {
        const _p$5 = _tmp$2;
        if (_p$5 < _p$3) {
          const _p$6 = _p$4[_p$5];
          const _p$7 = _M0FP416AlexenderSokolov12moonmetamath3src4core11event__json(_p$6);
          _p$2.buf[_p$5] = _p$7;
          _tmp$2 = _p$5 + 1 | 0;
          continue;
        } else {
          break;
        }
      }
      const _p$5 = _p$2;
      return new _M0DTPB6ResultGURPC14json4JsonRPC14json4JsonRPB5ArrayGRP416AlexenderSokolov12moonmetamath3src4core7MMErrorEERP416AlexenderSokolov12moonmetamath3src4core7MMErrorE2Ok({ _0: _M0FP416AlexenderSokolov12moonmetamath3src4core7jobject(new _M0TPB5ArrayGUsRPC14json4JsonEE([_tmp, { _0: "events", _1: new _M0DTPC14json4Json5Array(_p$5) }, { _0: "mode", _1: _M0FP416AlexenderSokolov12moonmetamath3src4core7jstring("replay") }], 3)), _1: _M0FP416AlexenderSokolov12moonmetamath3src4core7jstring("valid"), _2: new _M0TPB5ArrayGRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE([], 0) });
    }
    const _tmp = wire_sessions.size;
    const _p = engine.repairs;
    if ((_tmp + _p.size | 0) >= 64) {
      return new _M0DTPB6ResultGURPC14json4JsonRPC14json4JsonRPB5ArrayGRP416AlexenderSokolov12moonmetamath3src4core7MMErrorEERP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(_M0FP416AlexenderSokolov12moonmetamath3src4core11wire__error("ResourceLimit", "Session handle limit reached; reset context"));
    }
    const _bind$6 = _M0FP416AlexenderSokolov12moonmetamath3src4core12start__proof(db, target, limits);
    let session;
    if (_bind$6.$tag === 1) {
      const _Ok = _bind$6;
      session = _Ok._0;
    } else {
      const _Err = _bind$6;
      const _e = _Err._0;
      return new _M0DTPB6ResultGURPC14json4JsonRPC14json4JsonRPB5ArrayGRP416AlexenderSokolov12moonmetamath3src4core7MMErrorEERP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(_e);
    }
    const sid = _M0FP416AlexenderSokolov12moonmetamath3src4core14next__wire__id("session-");
    _M0MPB3Map3setGsUsRP416AlexenderSokolov12moonmetamath3src4core9MMSessionEE(wire_sessions, sid, { _0: id, _1: session });
    return new _M0DTPB6ResultGURPC14json4JsonRPC14json4JsonRPB5ArrayGRP416AlexenderSokolov12moonmetamath3src4core7MMErrorEERP416AlexenderSokolov12moonmetamath3src4core7MMErrorE2Ok({ _0: _M0FP416AlexenderSokolov12moonmetamath3src4core7jobject(new _M0TPB5ArrayGUsRPC14json4JsonEE([{ _0: "session_id", _1: _M0FP416AlexenderSokolov12moonmetamath3src4core7jstring(sid) }, { _0: "view", _1: _M0FP416AlexenderSokolov12moonmetamath3src4core10view__json(session) }], 2)), _1: _M0DTPC14json4Json4Null__, _2: new _M0TPB5ArrayGRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE([], 0) });
  }
  const _bind$3 = _M0FP416AlexenderSokolov12moonmetamath3src4core13field__string(req, "session_id");
  let sid;
  if (_bind$3.$tag === 1) {
    const _Ok = _bind$3;
    sid = _Ok._0;
  } else {
    const _Err = _bind$3;
    const _e = _Err._0;
    return new _M0DTPB6ResultGURPC14json4JsonRPC14json4JsonRPB5ArrayGRP416AlexenderSokolov12moonmetamath3src4core7MMErrorEERP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(_e);
  }
  const _bind$4 = _M0MPB3Map3getGsUsRP416AlexenderSokolov12moonmetamath3src4core9MMSessionEE(wire_sessions, sid);
  let session;
  if (_bind$4 === undefined) {
    return new _M0DTPB6ResultGURPC14json4JsonRPC14json4JsonRPB5ArrayGRP416AlexenderSokolov12moonmetamath3src4core7MMErrorEERP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(_M0FP416AlexenderSokolov12moonmetamath3src4core11wire__error("UnknownSession", "Unknown or expired session handle"));
  } else {
    const _Some = _bind$4;
    const _x = _Some;
    session = _x._1;
  }
  if (op === "close_session") {
    _M0MPB3Map6removeGsUsRP416AlexenderSokolov12moonmetamath3src4core9MMSessionEE(wire_sessions, sid);
    return new _M0DTPB6ResultGURPC14json4JsonRPC14json4JsonRPB5ArrayGRP416AlexenderSokolov12moonmetamath3src4core7MMErrorEERP416AlexenderSokolov12moonmetamath3src4core7MMErrorE2Ok({ _0: _M0DTPC14json4Json4Null__, _1: _M0DTPC14json4Json4Null__, _2: new _M0TPB5ArrayGRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE([], 0) });
  }
  if (op === "apply_label" || op === "preview") {
    const _bind$5 = _M0FP416AlexenderSokolov12moonmetamath3src4core13field__string(req, "label");
    let label;
    if (_bind$5.$tag === 1) {
      const _Ok = _bind$5;
      label = _Ok._0;
    } else {
      const _Err = _bind$5;
      const _e = _Err._0;
      return new _M0DTPB6ResultGURPC14json4JsonRPC14json4JsonRPB5ArrayGRP416AlexenderSokolov12moonmetamath3src4core7MMErrorEERP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(_e);
    }
    if (op === "preview") {
      const _bind$6 = _M0FP416AlexenderSokolov12moonmetamath3src4core14preview__label(session, label);
      let _bind$7;
      if (_bind$6.$tag === 1) {
        const _Ok = _bind$6;
        _bind$7 = _Ok._0;
      } else {
        const _Err = _bind$6;
        const _e = _Err._0;
        return new _M0DTPB6ResultGURPC14json4JsonRPC14json4JsonRPB5ArrayGRP416AlexenderSokolov12moonmetamath3src4core7MMErrorEERP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(_e);
      }
      const _event = _bind$7._0;
      const _view = _bind$7._1;
      return new _M0DTPB6ResultGURPC14json4JsonRPC14json4JsonRPB5ArrayGRP416AlexenderSokolov12moonmetamath3src4core7MMErrorEERP416AlexenderSokolov12moonmetamath3src4core7MMErrorE2Ok({ _0: _M0FP416AlexenderSokolov12moonmetamath3src4core7jobject(new _M0TPB5ArrayGUsRPC14json4JsonEE([{ _0: "event", _1: _M0FP416AlexenderSokolov12moonmetamath3src4core11event__json(_event) }, { _0: "view", _1: _M0FP416AlexenderSokolov12moonmetamath3src4core19session__view__json(_view) }], 2)), _1: _M0DTPC14json4Json4Null__, _2: new _M0TPB5ArrayGRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE([], 0) });
    }
    const _bind$6 = _M0FP416AlexenderSokolov12moonmetamath3src4core12apply__label(session, label);
    let event;
    if (_bind$6.$tag === 1) {
      const _Ok = _bind$6;
      event = _Ok._0;
    } else {
      const _Err = _bind$6;
      const _e = _Err._0;
      return new _M0DTPB6ResultGURPC14json4JsonRPC14json4JsonRPB5ArrayGRP416AlexenderSokolov12moonmetamath3src4core7MMErrorEERP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(_e);
    }
    return new _M0DTPB6ResultGURPC14json4JsonRPC14json4JsonRPB5ArrayGRP416AlexenderSokolov12moonmetamath3src4core7MMErrorEERP416AlexenderSokolov12moonmetamath3src4core7MMErrorE2Ok({ _0: _M0FP416AlexenderSokolov12moonmetamath3src4core7jobject(new _M0TPB5ArrayGUsRPC14json4JsonEE([{ _0: "event", _1: _M0FP416AlexenderSokolov12moonmetamath3src4core11event__json(event) }, { _0: "view", _1: _M0FP416AlexenderSokolov12moonmetamath3src4core10view__json(session) }], 2)), _1: _M0DTPC14json4Json4Null__, _2: new _M0TPB5ArrayGRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE([], 0) });
  }
  if (op === "rewind") {
    const _bind$5 = _M0FP416AlexenderSokolov12moonmetamath3src4core10field__int(req, "successful_step_count");
    let n;
    if (_bind$5.$tag === 1) {
      const _Ok = _bind$5;
      n = _Ok._0;
    } else {
      const _Err = _bind$5;
      const _e = _Err._0;
      return new _M0DTPB6ResultGURPC14json4JsonRPC14json4JsonRPB5ArrayGRP416AlexenderSokolov12moonmetamath3src4core7MMErrorEERP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(_e);
    }
    const _bind$6 = _M0FP416AlexenderSokolov12moonmetamath3src4core6rewind(session, n);
    if (_bind$6.$tag === 1) {
    } else {
      const _Err = _bind$6;
      const _e = _Err._0;
      return new _M0DTPB6ResultGURPC14json4JsonRPC14json4JsonRPB5ArrayGRP416AlexenderSokolov12moonmetamath3src4core7MMErrorEERP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(_e);
    }
    return new _M0DTPB6ResultGURPC14json4JsonRPC14json4JsonRPB5ArrayGRP416AlexenderSokolov12moonmetamath3src4core7MMErrorEERP416AlexenderSokolov12moonmetamath3src4core7MMErrorE2Ok({ _0: _M0FP416AlexenderSokolov12moonmetamath3src4core7jobject(new _M0TPB5ArrayGUsRPC14json4JsonEE([{ _0: "view", _1: _M0FP416AlexenderSokolov12moonmetamath3src4core10view__json(session) }], 1)), _1: _M0DTPC14json4Json4Null__, _2: new _M0TPB5ArrayGRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE([], 0) });
  }
  if (op === "finish") {
    const _bind$5 = _M0FP416AlexenderSokolov12moonmetamath3src4core6finish(session);
    if (_bind$5.$tag === 1) {
    } else {
      const _Err = _bind$5;
      const _e = _Err._0;
      return new _M0DTPB6ResultGURPC14json4JsonRPC14json4JsonRPB5ArrayGRP416AlexenderSokolov12moonmetamath3src4core7MMErrorEERP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(_e);
    }
    return new _M0DTPB6ResultGURPC14json4JsonRPC14json4JsonRPB5ArrayGRP416AlexenderSokolov12moonmetamath3src4core7MMErrorEERP416AlexenderSokolov12moonmetamath3src4core7MMErrorE2Ok({ _0: _M0FP416AlexenderSokolov12moonmetamath3src4core7jobject(new _M0TPB5ArrayGUsRPC14json4JsonEE([{ _0: "view", _1: _M0FP416AlexenderSokolov12moonmetamath3src4core10view__json(session) }], 1)), _1: _M0FP416AlexenderSokolov12moonmetamath3src4core7jstring("valid"), _2: new _M0TPB5ArrayGRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE([], 0) });
  }
  if (op === "export") {
    const _bind$5 = _M0FP416AlexenderSokolov12moonmetamath3src4core13field__string(req, "new_label");
    let label;
    if (_bind$5.$tag === 1) {
      const _Ok = _bind$5;
      label = _Ok._0;
    } else {
      const _Err = _bind$5;
      const _e = _Err._0;
      return new _M0DTPB6ResultGURPC14json4JsonRPC14json4JsonRPB5ArrayGRP416AlexenderSokolov12moonmetamath3src4core7MMErrorEERP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(_e);
    }
    const _bind$6 = _M0FP416AlexenderSokolov12moonmetamath3src4core21export__normal__proof(session, label);
    let result;
    if (_bind$6.$tag === 1) {
      const _Ok = _bind$6;
      result = _Ok._0;
    } else {
      const _Err = _bind$6;
      const _e = _Err._0;
      return new _M0DTPB6ResultGURPC14json4JsonRPC14json4JsonRPB5ArrayGRP416AlexenderSokolov12moonmetamath3src4core7MMErrorEERP416AlexenderSokolov12moonmetamath3src4core7MMErrorE3Err(_e);
    }
    return new _M0DTPB6ResultGURPC14json4JsonRPC14json4JsonRPB5ArrayGRP416AlexenderSokolov12moonmetamath3src4core7MMErrorEERP416AlexenderSokolov12moonmetamath3src4core7MMErrorE2Ok({ _0: _M0FP416AlexenderSokolov12moonmetamath3src4core7jobject(new _M0TPB5ArrayGUsRPC14json4JsonEE([{ _0: "text", _1: _M0FP416AlexenderSokolov12moonmetamath3src4core7jstring(result.text) }, { _0: "new_label", _1: _M0FP416AlexenderSokolov12moonmetamath3src4core7jstring(result.new_label) }, { _0: "source_ids", _1: _M0FP416AlexenderSokolov12moonmetamath3src4core8jstrings(result.source_ids) }], 3)), _1: _M0FP416AlexenderSokolov12moonmetamath3src4core7jstring("valid"), _2: new _M0TPB5ArrayGRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE([], 0) });
  }
  return new _M0DTPB6ResultGURPC14json4JsonRPC14json4JsonRPB5ArrayGRP416AlexenderSokolov12moonmetamath3src4core7MMErrorEERP416AlexenderSokolov12moonmetamath3src4core7MMErrorE2Ok({ _0: _M0FP416AlexenderSokolov12moonmetamath3src4core7jobject(new _M0TPB5ArrayGUsRPC14json4JsonEE([{ _0: "view", _1: _M0FP416AlexenderSokolov12moonmetamath3src4core10view__json(session) }], 1)), _1: _M0DTPC14json4Json4Null__, _2: new _M0TPB5ArrayGRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE([], 0) });
}
function _M0FP416AlexenderSokolov12moonmetamath3src4core16dispatch__engine(engine, request) {
  let req;
  let _try_err;
  _L: {
    _L$2: {
      const _bind = _M0FPC14json13parse_2einner(new _M0TPC16string10StringView(request, 0, request.length), 128, false, false);
      if (_bind.$tag === 1) {
        const _ok = _bind;
        req = _ok._0;
      } else {
        const _err = _bind;
        _try_err = _err._0;
        break _L$2;
      }
      break _L;
    }
    return _M0FP416AlexenderSokolov12moonmetamath3src4core15wire__stringify(_M0FP416AlexenderSokolov12moonmetamath3src4core14wire__response("unknown", "", _M0DTPC14json4Json4Null__, _M0DTPC14json4Json4Null__, new _M0TPB5ArrayGRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE([_M0FP416AlexenderSokolov12moonmetamath3src4core11wire__error("InputError", "Malformed JSON")], 1), false));
  }
  const _bind = _M0FP416AlexenderSokolov12moonmetamath3src4core11json__field(req, "operation");
  let op;
  if (_bind === undefined) {
    op = "unknown";
  } else {
    const _Some = _bind;
    const _x = _Some;
    if (_x.$tag === 4) {
      const _String = _x;
      op = _String._0;
    } else {
      op = "unknown";
    }
  }
  let id;
  _L$2: {
    _L$3: {
      const _bind$2 = _M0FP416AlexenderSokolov12moonmetamath3src4core11json__field(req, "request_id");
      if (_bind$2 === undefined) {
        break _L$3;
      } else {
        const _Some = _bind$2;
        const _x = _Some;
        if (_x.$tag === 4) {
          const _String = _x;
          id = _String._0;
        } else {
          break _L$3;
        }
      }
      break _L$2;
    }
    return _M0FP416AlexenderSokolov12moonmetamath3src4core15wire__stringify(_M0FP416AlexenderSokolov12moonmetamath3src4core14wire__response(op, "", _M0DTPC14json4Json4Null__, _M0DTPC14json4Json4Null__, new _M0TPB5ArrayGRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE([_M0FP416AlexenderSokolov12moonmetamath3src4core11wire__error("InputError", "request_id must be a string")], 1), false));
  }
  const _tmp = _M0FP416AlexenderSokolov12moonmetamath3src4core11json__field(req, "schema_version");
  const _p = undefined;
  if (_M0IP016_24default__implPB2Eq10not__equalGORPC14json4JsonE(_tmp, new _M0DTPC14json4Json6Number(1, _p))) {
    return _M0FP416AlexenderSokolov12moonmetamath3src4core15wire__stringify(_M0FP416AlexenderSokolov12moonmetamath3src4core14wire__response(op, id, _M0DTPC14json4Json4Null__, _M0DTPC14json4Json4Null__, new _M0TPB5ArrayGRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE([_M0FP416AlexenderSokolov12moonmetamath3src4core11wire__error("InputError", "schema_version must equal 1")], 1), false));
  }
  const _bind$2 = _M0FP416AlexenderSokolov12moonmetamath3src4core17dispatch__request(engine, req);
  if (_bind$2.$tag === 1) {
    const _Ok = _bind$2;
    const _x = _Ok._0;
    const _data = _x._0;
    const _outcome = _x._1;
    const _diagnostics = _x._2;
    return _M0FP416AlexenderSokolov12moonmetamath3src4core15wire__stringify(_M0FP416AlexenderSokolov12moonmetamath3src4core14wire__response(op, id, _data, _outcome, _diagnostics, true));
  } else {
    const _Err = _bind$2;
    const _e = _Err._0;
    let _tmp$2;
    const _p$2 = _e.code;
    if (_p$2 === "resource_limit" || _p$2 === "ResourceLimit") {
      _tmp$2 = _M0FP416AlexenderSokolov12moonmetamath3src4core7jstring("resource_limit");
    } else {
      _tmp$2 = _M0DTPC14json4Json4Null__;
    }
    return _M0FP416AlexenderSokolov12moonmetamath3src4core15wire__stringify(_M0FP416AlexenderSokolov12moonmetamath3src4core14wire__response(op, id, _M0DTPC14json4Json4Null__, _tmp$2, new _M0TPB5ArrayGRP416AlexenderSokolov12moonmetamath3src4core7MMErrorE([_e], 1), false));
  }
}
function _M0FP416AlexenderSokolov12moonmetamath3src4core14dispatch__json(request) {
  return _M0FP416AlexenderSokolov12moonmetamath3src4core16dispatch__engine(_M0FP416AlexenderSokolov12moonmetamath3src4core15default__engine, request);
}
function _M0FP216AlexenderSokolov12moonmetamath14dispatch__json(request) {
  return _M0FP416AlexenderSokolov12moonmetamath3src4core14dispatch__json(request);
}
function _M0FP216AlexenderSokolov12moonmetamath11new__engine() {
  return new _M0TP216AlexenderSokolov12moonmetamath6Engine(_M0FP416AlexenderSokolov12moonmetamath3src4core11new__engine());
}
function _M0FP216AlexenderSokolov12moonmetamath16dispatch__engine(engine, request) {
  return _M0FP416AlexenderSokolov12moonmetamath3src4core16dispatch__engine(engine.core, request);
}
function _M0FP216AlexenderSokolov12moonmetamath18create__dispatcher() {
  const engine = _M0FP216AlexenderSokolov12moonmetamath11new__engine();
  return (request) => _M0FP216AlexenderSokolov12moonmetamath16dispatch__engine(engine, request);
}
export { _M0FP216AlexenderSokolov12moonmetamath14dispatch__json as dispatch_json, _M0FP216AlexenderSokolov12moonmetamath18create__dispatcher as create_dispatcher }
