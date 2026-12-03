import { randomUUID } from 'node:crypto';
import { mkdir, readFile, readdir } from 'node:fs/promises';
import { hostname } from 'node:os';
import { join } from 'node:path';
import { isDeepStrictEqual } from 'node:util';
import { isTokenCount } from './ai-policy.mjs';
import { decodeModelReceipt } from './ai-transport.mjs';
import { getRecord, isAlive, putRecord } from './repair-search-journal.mjs';

export const USAGE_KEYS = Object.freeze([
  'input_tokens', 'cached_input_tokens', 'output_tokens', 'reasoning_output_tokens',
]);

export function requireSame(actual, expected, subject) {
  if (!isDeepStrictEqual(actual, expected)) throw new Error(`Changed ${subject}`);
}

export function requireCoreOk(response) {
  if (response.status !== 'ok') {
    throw new Error(`Native ${response.operation} rejected: ${response.diagnostics?.[0]?.code ?? 'Unknown'}`);
  }
  return response;
}

export async function callPolicyWithDeadline(policy, observation, timeoutMs) {
  const controller = new AbortController();
  let timer;
  try {
    return await Promise.race([
      Promise.resolve().then(() => policy(observation, { signal: controller.signal, timeout_ms: timeoutMs })),
      new Promise((_, reject) => {
        timer = setTimeout(() => {
          controller.abort();
          reject(Object.assign(new Error('Model call deadline'), { code: 'TIMEOUT' }));
        }, timeoutMs);
      }),
    ]);
  } finally {
    clearTimeout(timer);
  }
}

export function scheduleTrials(tasks, repeats, armOrders) {
  return Array.from({ length: repeats }, (_, index) => tasks.flatMap((task, offset) =>
    armOrders[(index + offset) % armOrders.length].map(arm => ({ task_id: task.id, repeat: index + 1, arm })))).flat();
}

export async function ensureImmutableRecord(path, value, subject) {
  const saved = await getRecord(path);
  if (saved) requireSame(value, saved, subject);
  else await putRecord(path, value);
}

export function measureUsage(raw) {
  let usage = null;
  for (const line of String(raw?.stdout ?? '').split(/\r?\n/)) {
    try {
      const event = JSON.parse(line);
      if (event?.type === 'turn.completed' && event.usage) usage = Object.fromEntries(
        USAGE_KEYS.filter(key => isTokenCount(event.usage[key])).map(key => [key, event.usage[key]]),
      );
    } catch {}
  }
  return usage;
}

export async function modelStoppageGuard(out) {
  const directory = join(out, 'model-stops');
  await mkdir(directory, { recursive: true });
  for (const name of await readdir(directory)) {
    if (!name.endsWith('.json')) continue;
    const guard = await getRecord(join(directory, name));
    if (guard.host !== hostname() || isAlive(guard.pid)) {
      throw new Error(`Previous model termination remains unconfirmed: ${guard.host} PID ${guard.pid}`);
    }
  }
  return pid => putRecord(join(directory, `${randomUUID()}.json`), { pid, host: hostname() });
}

export async function normalizeOracleStatus(oracle, directory, { collapseErrors = false } = {}) {
  let status = oracle.status;
  if (status === 'error' || (collapseErrors && status === 'not_available')) {
    const raw = JSON.parse(await readFile(join(directory, oracle.directory, 'result.json'), 'utf8'));
    if (/ETIMEDOUT/.test(raw.error ?? '')) return 'timeout';
    if (collapseErrors) return 'checker_error';
  }
  return status;
}

export function classifyModelReceipt(raw, validate, {
  decode = decodeModelReceipt,
  transportErrorOnNonZero = true,
  invalidDecodeStatus = 'invalid_response',
  includeInvalidBatchError = false,
  includeReason = false,
  preserveTimeoutDecode = false,
  extractMeta,
  onValid,
} = {}) {
  const usage = measureUsage(raw);
  if (raw.timed_out && !preserveTimeoutDecode) return { status: 'timeout', usage };
  let decoded;
  try { decoded = decode(raw); }
  catch (error) {
    const status = raw.timed_out ? 'timeout'
      : transportErrorOnNonZero && (raw.reason || raw.exit_code !== 0) ? 'transport_error'
        : invalidDecodeStatus;
    return includeReason
      ? { status, reason: error.message }
      : { status, usage };
  }
  const meta = extractMeta ? extractMeta(decoded.response) : undefined;
  try {
    const proposal = validate(decoded.response);
    return onValid
      ? onValid(proposal, { decoded, usage, meta })
      : { status: 'proposed', usage, ...meta, proposal };
  } catch (error) {
    return {
      status: 'invalid_batch',
      usage: includeReason ? (decoded.usage ?? null) : usage,
      ...meta,
      ...(includeInvalidBatchError ? { error: error.message } : {}),
      ...(includeReason ? { reason: error.message } : {}),
    };
  }
}

export async function captureWithTeardownGuard(capture, saveUnconfirmed) {
  try {
    return await capture();
  } catch (error) {
    if (error.code === 'MODEL_TEARDOWN_UNCONFIRMED' && saveUnconfirmed) {
      await saveUnconfirmed(error.workerPid);
    }
    throw error;
  }
}

export async function dispatchJournaledModel({
  dispatchFile,
  replyFile,
  dispatchRecord,
  writeDispatch = record => putRecord(dispatchFile, record),
  writeReply = raw => putRecord(replyFile, raw),
  capture,
  checkpoint = () => {},
  checkpointContext = {},
  saveUnconfirmed,
  emitBeforeReply = false,
}) {
  await checkpoint('before_dispatch', checkpointContext);
  await writeDispatch(dispatchRecord);
  await checkpoint('after_dispatch', checkpointContext);
  const raw = await captureWithTeardownGuard(capture, saveUnconfirmed);
  if (emitBeforeReply) await checkpoint('before_reply', checkpointContext);
  await writeReply(raw);
  await checkpoint('after_reply', checkpointContext);
  return raw;
}
