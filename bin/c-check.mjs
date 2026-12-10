import { spawn } from 'node:child_process';
import { createHash } from 'node:crypto';
import { createReadStream } from 'node:fs';
import { mkdtemp, rmdir, stat, unlink, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { verify } from '../scripts/oracle.mjs';
import { isStandaloneCProof } from '../web/c-proof-input.mjs';

export const maxProofBytes = 64 * 1024 * 1024;
export const defaultTimeoutMs = 120000;
const maxOutputBytes = 1024 * 1024;
const engine = 'metamath-exe';
const digest = bytes => createHash('sha256').update(bytes).digest('hex');

export function cCheckFailure(status, code, message, inputSha256 = null) {
  return { engine, status, code, evidence: [message], inputSha256, stdout: '', stderr: '' };
}

function runChecker(executable, commands, { cwd, timeoutMs, signal }) {
  return new Promise(resolve => {
    const child = spawn(executable, commands, { cwd, windowsHide: true, stdio: ['ignore', 'pipe', 'pipe'] });
    const output = { stdout: [], stderr: [] };
    let remaining = maxOutputBytes;
    let error;
    function stop(code, message) {
      if (error) return;
      error = Object.assign(new Error(message), { code });
      child.kill('SIGKILL');
    }
    const abort = () => stop('CHECK_CANCELLED', 'Independent C check cancelled.');
    const timer = setTimeout(() => stop('CHECK_TIMEOUT', `Independent C checker exceeded ${timeoutMs} ms.`), timeoutMs);
    signal?.addEventListener('abort', abort, { once: true });
    if (signal?.aborted) abort();
    for (const name of ['stdout', 'stderr']) {
      child[name].on('data', chunk => {
        const kept = Math.min(chunk.length, remaining);
        if (kept > 0) output[name].push(chunk.subarray(0, kept));
        remaining -= kept;
        if (kept < chunk.length) stop('CHECK_OUTPUT_LIMIT', 'Independent C output exceeded 1 MiB and was truncated.');
      });
    }
    child.on('error', cause => { error ??= cause; });
    child.once('close', (status, exitSignal) => {
      clearTimeout(timer);
      signal?.removeEventListener('abort', abort);
      resolve({ status, signal: exitSignal, error,
        stdout: Buffer.concat(output.stdout).toString('utf8'), stderr: Buffer.concat(output.stderr).toString('utf8') });
    });
  });
}

export async function checkCProof(bytes, { timeoutMs = defaultTimeoutMs, signal } = {}) {
  if (bytes.length > maxProofBytes) {
    return cCheckFailure('resource_limit', 'CHECK_INPUT_LIMIT', 'Proof exceeds 64 MiB.');
  }
  const inputSha256 = digest(bytes);
  if (signal?.aborted) return cCheckFailure('cancelled', 'CHECK_CANCELLED', 'Independent C check cancelled.', inputSha256);
  if (!isStandaloneCProof(bytes)) {
    return cCheckFailure('unsupported', 'EXPECTED_STANDALONE_PROOF', 'Expected a standalone ASCII .mm without include directives or C include markup.', inputSha256);
  }

  let directory;
  let file;
  let result;
  try {
    directory = await mkdtemp(join(tmpdir(), 'moonmetamath-c-'));
    file = join(directory, 'candidate.mm');
    await writeFile(file, bytes, { flag: 'wx', mode: 0o600 });
    const record = await verify(file, null, engine, { requireProof: true,
      execute: (executable, commands, { cwd }) => runChecker(executable, commands, { cwd, timeoutMs, signal }) });
    const statuses = { CHECK_TIMEOUT: 'timeout', CHECK_CANCELLED: 'cancelled', CHECK_OUTPUT_LIMIT: 'resource_limit' };
    const changed = record.inputSha256Before !== inputSha256 || record.inputSha256 !== inputSha256 ||
      record.executableSha256Before !== record.executableSha256 || (record.status === 'valid' && !record.executableSha256);
    const status = changed ? 'checker_error' : statuses[record.errorCode] ?? (record.status === 'error' ? 'checker_error' : record.status);
    result = {
      engine, status, code: changed ? 'CHECK_IDENTITY_CHANGED' : record.errorCode ?? status.toUpperCase(),
      evidence: changed ? ['Proof bytes or C executable changed during checking.'] : record.evidence,
      inputSha256, executableSha256: record.executableSha256, exitCode: record.exitCode,
      referenceSource: record.source, stdout: record.stdout, stderr: record.stderr,
    };
    if (status === 'not_available') result.evidence.push('Place metamath.exe (Windows) or metamath (other hosts) in .references/metamath-exe/.');
  } catch (error) {
    result = cCheckFailure('checker_error', 'CHECK_IO', error.message, inputSha256);
  } finally {
    try {
      if (file) await unlink(file).catch(error => { if (error.code !== 'ENOENT') throw error; });
      if (directory) await rmdir(directory);
    } catch (error) {
      result.evidence.push(`Could not remove private check staging: ${error.message}`);
    }
  }
  return result;
}

export async function checkCFile(file, options = {}) {
  const path = resolve(file);
  let bytes;
  try {
    const info = await stat(path);
    if (!info.isFile()) return cCheckFailure('input_error', 'CHECK_INPUT_IO', 'The check input must be a regular file.');
    if (info.size > maxProofBytes) return cCheckFailure('resource_limit', 'CHECK_INPUT_LIMIT', 'Proof exceeds 64 MiB.');
    const chunks = [];
    for await (const chunk of createReadStream(path, { end: maxProofBytes, signal: options.signal })) chunks.push(chunk);
    bytes = Buffer.concat(chunks);
  } catch (error) {
    if (options.signal?.aborted) return cCheckFailure('cancelled', 'CHECK_CANCELLED', 'Independent C check cancelled.');
    return cCheckFailure('input_error', 'CHECK_INPUT_IO', error.message);
  }
  return checkCProof(bytes, options);
}
