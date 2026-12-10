import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import assert from 'node:assert/strict';
import { root } from './common.mjs';
import { cWasmAssetPaths, cWasmDirectory, cWasmManifest, cWasmPayloads, checkCWasmPayload, digest,
  parseCWasmManifest, readCWasm } from './c-wasm-assets.mjs';

export { digest };

export const webAssets = [
  'web/index.html', 'web/favicon.svg', 'web/app.mjs', 'web/views.mjs', 'web/worker.mjs', 'web/worker-client.mjs', 'web/notebook.mjs', 'web/style.css',
  'dist/moonmetamath-core.mjs', 'web/theorems.mjs', 'web/repair.mjs', 'web/repair-candidates.mjs', 'web/c-check.mjs',
  'web/c-check-worker.mjs', 'web/c-proof-input.mjs', 'web/c-verdict.mjs',
  'tests/fixtures/upstream/set-mm/demo0.mm', 'tests/fixtures/upstream/set-mm/miu.mm', 'tests/fixtures/upstream/set-mm/hol.mm',
  'examples/exercises/01-first-steps.mm', 'examples/exercises/02-essential-hypothesis.mm', 'examples/exercises/03-disjoint.mm',
];
export const publishedWebAssets = [...webAssets, ...cWasmAssetPaths];

export function assetHashes() {
  const hashes = Object.fromEntries(webAssets.map(path => [path, digest(readFileSync(join(root, path)))]));
  const wasm = readCWasm(join(root, cWasmDirectory), { required: false });
  for (const [name, bytes] of wasm?.files ?? []) hashes[cWasmDirectory + '/' + name] = digest(bytes);
  return hashes;
}

export async function hostedAssetHashes(base, { requireCWasm = false } = {}) {
  async function read(path, { optional = false, redirect = 'follow' } = {}) {
    const response = await fetch(new URL(path, base), { redirect, signal: AbortSignal.timeout(30000) }).catch(error => {
      throw new Error('Cannot read hosted asset ' + path, { cause: error });
    });
    if (optional && [404, 410].includes(response.status)) return null;
    if (!response.ok) throw new Error(`Cannot read hosted asset ${path}: HTTP ${response.status}`);
    return Buffer.from(await response.arrayBuffer());
  }

  const hashes = {};
  for (const path of webAssets) hashes[path] = digest(await read(path));
  const manifestPath = cWasmDirectory + '/' + cWasmManifest;
  const manifestBytes = await read(manifestPath, { optional: !requireCWasm, redirect: 'error' });
  if (!manifestBytes) return hashes;

  const manifest = parseCWasmManifest(manifestBytes);
  hashes[manifestPath] = digest(manifestBytes);
  for (const name of cWasmPayloads) {
    const path = cWasmDirectory + '/' + name;
    const bytes = await read(path, { redirect: name === 'metamath.wasm' ? 'error' : 'follow' });
    checkCWasmPayload(manifest, name, bytes);
    hashes[path] = digest(bytes);
  }
  return hashes;
}

export function comparePublishedAssets(expected, actual) {
  return publishedWebAssets.map(path => {
    if (!expected[path] || actual[path] !== expected[path]) {
      throw new Error('Public asset differs from exact CI Pages artifact: ' + path);
    }
    return { path, sha256: actual[path], expected_source: 'successful exact-source CI Pages artifact' };
  });
}
const baseChecks = ['lifecycle', 'failed-switch', 'notebook', 'cancel', 'export'];
export function validateBrowserEvidence(receipt, results, currentAssets = assetHashes(), { checkCWasm = false } = {}) {
  const required = checkCWasm ? [...baseChecks, 'c-wasm-files', 'c-wasm-concurrent-export'] : baseChecks;
  assert.equal(receipt.schema_version, 1, 'Unsupported browser receipt');
  assert.deepEqual(receipt.assets, currentAssets, 'Browser evidence does not identify this build/assets');
  assert.equal(results.stats?.unexpected, 0, 'Browser suite must have passed');
  assert.equal(results.stats?.skipped, 0, 'Browser suite must have no skipped tests');
  assert.equal(results.stats?.flaky, 0, 'Browser suite must have no flaky tests');
  const found = new Set();
  function visit(suite) {
    for (const spec of suite.specs ?? []) {
      assert.ok(spec.tests?.length, 'Missing actual browser test');
      for (const test of spec.tests) {
        assert.equal(test.status, 'expected', 'Browser test must have passed');
        assert.equal(test.expectedStatus, 'passed', 'Browser failure is not an accepted test');
        assert.equal(test.results?.length, 1, 'Expected a single browser attempt');
        assert.equal(test.results[0].status, 'passed', 'Browser test must have passed, not skipped');
      }
      for (const id of required) if (new RegExp(`(?:^|\\s)${id}:`).test(spec.title)) found.add(id);
    }
    for (const child of suite.suites ?? []) visit(child);
  }
  visit(results);
  for (const id of required) assert.ok(found.has(id), `Missing mandatory browser check: ${id}`);
  return required;
}

export function readBrowserEvidence(receiptPath) {
  const receipt = JSON.parse(readFileSync(receiptPath, 'utf8'));
  assert.equal(receipt.target, 'local', 'Local acceptance requires a local build receipt');
  const bytes = readFileSync(join(root, receipt.results));
  assert.equal(digest(bytes), receipt.results_sha256, 'Browser report changed');
  validateBrowserEvidence(receipt, JSON.parse(bytes));
  for (const [label, verdictPath, downloadPath] of [
    ['Browser export', receipt.independent_result, receipt.download],
    ['Browser repair export', receipt.repair_independent_result, receipt.repair_download],
    ['Browser paired repair export', receipt.paired_independent_result, receipt.paired_download],
  ]) {
    const checked = JSON.parse(readFileSync(join(root, verdictPath), 'utf8'));
    assert.equal(checked.status, 'valid', `${label} not independently verified`);
    assert.equal(digest(readFileSync(join(root, downloadPath))), checked.inputSha256, `${label} bytes changed`);
  }
  return receipt;
}
