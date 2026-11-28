import assert from 'node:assert/strict';
import test from 'node:test';
import { waitForPagesArtifact } from '../../.github/actions/wait-pages-artifact/index.mjs';

const pages = { name: 'github-pages', id: 42 };
const options = { pause: async () => {}, log: () => {} };

test('Pages waits through stale listings and accepts only the uploaded ID', async () => {
  const lists = [[], [{ name: 'verified-site', id: 41 }], [pages]];
  const delays = [];
  let lookups = 0;
  await waitForPagesArtifact(async () => ({ artifacts: lists[lookups++] }), '42', {
    ...options,
    pause: async ms => { delays.push(ms); },
  });
  assert.equal(lookups, 3);
  assert.deepEqual(delays, [5000, 5000]);
});

test('Pages stops after a bounded wait if the artifact is still missing', async () => {
  let lookups = 0, waits = 0;
  await assert.rejects(waitForPagesArtifact(async () => {
    lookups++;
    return { artifacts: [] };
  }, '42', { ...options, pause: async () => { waits++; } }), /42 did not become visible after 13 lookups/);
  assert.equal(lookups, 13);
  assert.equal(waits, 12);
});

test('Pages rejects missing IDs, stale IDs, and ambiguous names before deployment', async () => {
  await assert.rejects(waitForPagesArtifact(() => assert.fail('invalid ID reached API'), '', options), /invalid uploaded Pages artifact ID/);
  await assert.rejects(waitForPagesArtifact(async () => ({ artifacts: [pages] }), '43', options), /42 differs from upload 43/);
  await assert.rejects(waitForPagesArtifact(async () => ({ artifacts: [pages, { ...pages, id: 41 }] }), '42', options), /More than one github-pages/);
});
