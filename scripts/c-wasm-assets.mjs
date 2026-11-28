import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

export const cWasmDirectory = 'dist/metamath-wasm';
export const cWasmManifest = 'build.json';
export const cWasmPayloads = ['metamath.mjs', 'metamath.wasm', 'source.tar.gz'];
export const cWasmAssetPaths = [cWasmManifest, ...cWasmPayloads].map(name => cWasmDirectory + '/' + name);
export const digest = bytes => createHash('sha256').update(bytes).digest('hex');

export function parseCWasmManifest(bytes) {
  let manifest;
  try {
    manifest = JSON.parse(bytes);
  } catch (error) {
    throw new Error('Invalid Metamath C WebAssembly manifest: ' + cWasmManifest, { cause: error });
  }
  if (manifest?.schema_version !== 1) {
    throw new Error('Unrecognized Metamath C WebAssembly manifest: ' + cWasmManifest);
  }
  return manifest;
}

export function checkCWasmPayload(manifest, name, bytes) {
  const expected = manifest.files?.[name];
  if (bytes.length !== expected?.bytes || digest(bytes) !== expected.sha256) {
    throw new Error('Metamath C WebAssembly file differs from its build manifest: ' + name);
  }
}

export function readCWasm(directory, { required = true } = {}) {
  let manifestBytes;
  try {
    manifestBytes = readFileSync(join(directory, cWasmManifest));
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
    if (!required) return null;
    throw new Error('Missing Metamath C WebAssembly build.json. Run node scripts/build-c-wasm.mjs.', { cause: error });
  }
  const manifest = parseCWasmManifest(manifestBytes);
  const files = [[cWasmManifest, manifestBytes]];
  for (const name of cWasmPayloads) {
    const bytes = readFileSync(join(directory, name));
    checkCWasmPayload(manifest, name, bytes);
    files.push([name, bytes]);
  }
  return { files, identity: manifest.files };
}

export function writeCWasm(directory, assets) {
  mkdirSync(directory, { recursive: true });
  for (const [name, bytes] of assets.files) writeFileSync(join(directory, name), bytes);
}
