import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, mkdir, readFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { resolve, join } from 'node:path';
import { acquire } from '../../scripts/fixtures.mjs';

await mkdir(resolve('artifacts'), { recursive: true });
const directory = await mkdtemp(resolve('artifacts/fixture-acquisition-'));
const source = { repo: 'example/pinned', commit: '0123456789012345678901234567890123456789', license: 'CC0-1.0' };
const gitBlob = bytes => createHash('sha1').update(`blob ${bytes.length}\0`).update(bytes).digest('hex');

test('a pinned empty Git blob is acquired when the raw endpoint is unavailable', async t => {
  const requests = [];
  t.mock.method(globalThis, 'fetch', async url => {
    requests.push(url);
    return new Response('Unavailable', { status: 501 });
  });
  const destination = join(directory, 'empty.mm');
  const result = await acquire(source, 'verify-tests/empty.mm', destination, 'e69de29bb2d1d6434b8b29ae775ad8c2e48c5391');
  assert.equal(result.bytes, 0);
  assert.equal(result.sha256, 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855');
  assert.deepEqual(await readFile(destination), Buffer.alloc(0));
  assert.equal(requests.length, 0);
});

test('an empty-looking filename without the empty blob identity still fails on HTTP 501', async t => {
  t.mock.method(globalThis, 'fetch', async () => new Response('Unavailable', { status: 501 }));
  await assert.rejects(acquire(source, 'empty.mm', join(directory, 'unknown.mm')), /Fetch failed 501/);
  await assert.rejects(acquire(source, 'empty.mm', join(directory, 'nonempty.mm'), gitBlob(Buffer.from('x'))), /Fetch failed 501/);
});

test('nonempty pinned blobs still use the source response bytes', async t => {
  const bytes = Buffer.from('$c t $.\n');
  const requests = [];
  t.mock.method(globalThis, 'fetch', async url => {
    requests.push(url);
    return new Response(bytes);
  });
  const destination = join(directory, 'normal.mm');
  const result = await acquire(source, 'normal.mm', destination, gitBlob(bytes));
  assert.deepEqual(result.data, bytes);
  assert.deepEqual(await readFile(destination), bytes);
  assert.equal(requests.length, 1);
});
