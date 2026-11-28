import { classifyC } from './c-verdict.mjs';

const distribution = new URL('../dist/metamath-wasm/', import.meta.url);
const maxOutput = 1024 * 1024;
const maxProof = 64 * 1024 * 1024;
const encoder = new TextEncoder();
const decoder = new TextDecoder('utf-8', { ignoreBOM: true });

function failure(status, message) {
  return { status, evidence: [message] };
}

async function readAsset(name) {
  const response = await fetch(new URL(name, distribution), { mode: 'same-origin', redirect: 'error' }).catch(error => {
    throw Object.assign(error, { assetUnavailable: true });
  });
  if (!response.ok) {
    throw Object.assign(new Error(`Metamath C WebAssembly asset unavailable (${response.status}): ${name}`), { assetUnavailable: true });
  }
  return response;
}

async function sha256(bytes) {
  if (!crypto.subtle) return null;
  return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', bytes)),
    byte => byte.toString(16).padStart(2, '0')).join('');
}

async function check(buffer) {
  if (buffer.byteLength > maxProof) return failure('resource_limit', '导出文件超过 64 MiB。');
  const bytes = new Uint8Array(buffer);
  const inputSha256 = await sha256(buffer);
  const proof = decoder.decode(bytes);
  if (!proof || /[^\x09\x0a\x0c\x0d\x20-\x7e]/.test(proof) || proof.includes('$[')) {
    return { ...failure('unsupported', '需要不含 $[ 指令的自足 ASCII .mm。'), inputSha256 };
  }

  let executableSha256 = null;
  let createMetamath;
  let wasmBinary;
  try {
    const manifest = await (await readAsset('build.json')).json();
    const expected = manifest.files?.['metamath.wasm'];
    if (manifest.schema_version !== 1 || !/^[a-f0-9]{64}$/.test(expected?.sha256)) throw new Error('检查器的构建声明无效。');
    wasmBinary = new Uint8Array(await (await readAsset('metamath.wasm')).arrayBuffer());
    executableSha256 = await sha256(wasmBinary);
    if (wasmBinary.byteLength !== expected.bytes || (executableSha256 && executableSha256 !== expected.sha256)) {
      throw new Error('WebAssembly 文件与构建声明不一致。');
    }
    ({ default: createMetamath } = await import(new URL('metamath.mjs', distribution).href));
  } catch (error) {
    return { ...failure(error.assetUnavailable ? 'not_available' : 'checker_error', error.message), inputSha256 };
  }

  const streams = { stdout: new Uint8Array(maxOutput), stderr: new Uint8Array(maxOutput) };
  const lengths = { stdout: 0, stderr: 0 };
  let truncated = false;
  function write(stream, byte) {
    if (byte === null) return;
    if (lengths.stdout + lengths.stderr === maxOutput) { truncated = true; return; }
    streams[stream][lengths[stream]++] = byte;
  }
  function writeLine(stream, line) {
    for (const byte of encoder.encode(`${line}\n`)) write(stream, byte);
  }

  let exitCode;
  let failed;
  try {
    const metamath = await createMetamath({ wasmBinary,
      stdin: () => null, stdout: byte => write('stdout', byte), stderr: byte => write('stderr', byte),
      print: line => writeLine('stdout', line), printErr: line => writeLine('stderr', line),
      onExit: status => { exitCode = status; },
    });
    metamath.FS.writeFile('/candidate.mm', bytes);
    const returned = metamath.callMain(['read "candidate.mm"', 'verify proof *', 'exit']);
    if (exitCode === undefined && Number.isInteger(returned)) exitCode = returned;
  } catch (error) {
    failed = error;
  }

  const stdout = decoder.decode(streams.stdout.subarray(0, lengths.stdout));
  const stderr = decoder.decode(streams.stderr.subarray(0, lengths.stderr));
  const verdict = truncated ? failure('resource_limit', '独立 C 输出超过 1 MiB，已截断。') :
    classifyC(stdout, stderr, exitCode, failed, { requireProof: true });
  return { ...verdict, status: verdict.status === 'error' ? 'checker_error' : verdict.status,
    stdout, stderr, inputSha256, executableSha256, exitCode, sourceAvailable: true };
}

self.addEventListener('message', async ({ data }) => {
  try {
    self.postMessage(await check(data));
  } catch (error) {
    self.postMessage(failure('checker_error', error.message));
  }
}, { once: true });
