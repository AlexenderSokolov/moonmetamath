import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { join } from 'node:path';
import test from 'node:test';
import { cWasmAssetPaths, cWasmManifest, cWasmPayloads, digest, readCWasm, writeCWasm } from '../../scripts/c-wasm-assets.mjs';
import { comparePublishedAssets, hostedAssetHashes, publishedWebAssets, webAssets } from '../../scripts/browser-receipt.mjs';
import { root } from '../../scripts/common.mjs';

const payloads = cWasmPayloads.map(name => [name, Buffer.from(name)]);
const files = Object.fromEntries(payloads.map(([name, bytes]) => [name, { bytes: bytes.length, sha256: digest(bytes) }]));
const manifest = Buffer.from(JSON.stringify({ schema_version: 1, files }));
const bundle = { files: [[cWasmManifest, manifest], ...payloads], identity: files };

test('the distribution copies exact bytes and rejects partial or changed Wasm bundles', () => {
  const parent = join(root, 'artifacts');
  mkdirSync(parent, { recursive: true });
  const directory = mkdtempSync(join(parent, 'c-wasm-assets-'));
  assert.equal(readCWasm(directory, { required: false }), null);
  assert.throws(() => readCWasm(directory), /Missing.*build\.json/);

  writeFileSync(join(directory, cWasmManifest), manifest);
  assert.throws(() => readCWasm(directory, { required: false }), /ENOENT.*metamath\.mjs/);
  writeCWasm(directory, bundle);
  assert.deepEqual(readCWasm(directory), bundle);
  writeFileSync(join(directory, 'metamath.wasm'), 'short');
  assert.throws(() => readCWasm(directory), /differs.*metamath\.wasm/);
  writeFileSync(join(directory, 'metamath.wasm'), Buffer.alloc(files['metamath.wasm'].bytes));
  assert.throws(() => readCWasm(directory), /differs.*metamath\.wasm/);
  writeFileSync(join(directory, cWasmManifest), 'null');
  assert.throws(() => readCWasm(directory), /Unrecognized.*build\.json/);
});

test('hosted receipts require all Wasm assets once declared and compare with the exact CI build', async t => {
  const site = new Map(webAssets.map(path => [path, Buffer.from(path)]));
  let redirectedAsset;
  const server = createServer((request, response) => {
    const path = request.url.slice('/site/'.length);
    if (path === redirectedAsset) return response.writeHead(302, { Location: '/site/redirected' }).end();
    if (path === 'redirected') return response.end(site.get(redirectedAsset));
    if (site.has(path)) response.end(site.get(path));
    else response.writeHead(404).end();
  });
  await new Promise((resolve, reject) => server.once('error', reject).listen(0, '127.0.0.1', resolve));
  t.after(() => new Promise(resolve => server.close(resolve)));
  const base = new URL('http://127.0.0.1:' + server.address().port + '/site/');
  assert.deepEqual(Object.keys(await hostedAssetHashes(base)), webAssets);
  await assert.rejects(hostedAssetHashes(base, { requireCWasm: true }), /build\.json.*404/);

  site.set(cWasmAssetPaths[0], manifest);
  await assert.rejects(hostedAssetHashes(base), /metamath\.mjs.*404/);
  for (const [index, [, bytes]] of payloads.entries()) site.set(cWasmAssetPaths[index + 1], bytes);
  const frozen = Object.fromEntries([...site].map(([path, bytes]) => [path, digest(bytes)]));
  const observed = await hostedAssetHashes(base, { requireCWasm: true });
  assert.deepEqual(Object.keys(observed), publishedWebAssets);
  assert.equal(comparePublishedAssets(frozen, observed).length, publishedWebAssets.length);
  assert.throws(() => comparePublishedAssets({}, observed), /exact CI Pages artifact: web\/index\.html/);
  const source = cWasmAssetPaths.at(-1);
  assert.throws(() => comparePublishedAssets(frozen, { ...observed, [source]: 'changed' }), /source\.tar\.gz/);
  for (const name of [cWasmAssetPaths[0], cWasmAssetPaths[2]]) {
    redirectedAsset = name;
    await assert.rejects(hostedAssetHashes(base), new RegExp('Cannot read hosted asset ' + name));
  }
  redirectedAsset = undefined;
  site.set(source, Buffer.alloc(site.get(source).length, 1));
  await assert.rejects(hostedAssetHashes(base, { requireCWasm: true }), /differs.*source\.tar\.gz/);
});
