import assert from 'node:assert/strict';
import { mkdir, mkdtemp } from 'node:fs/promises';
import { join } from 'node:path';
import test from 'node:test';
import { root } from '../../bin/host.mjs';
import { exactBoundaryWorkload, pathIsolationWorkload } from '../../scripts/program-verification-workload.mjs';

async function newOutput() {
  const artifacts = join(root, 'artifacts');
  await mkdir(artifacts, { recursive: true });
  return mkdtemp(join(artifacts, 'program-contract-'));
}

test('public JSONL admits exact-limit substitution and C accepts the exported target', { timeout: 20000 }, async () => {
  const result = await exactBoundaryWorkload(root, await newOutput());
  assert.equal(result.oracle.status, 'valid');
});

test('single-path file workflow and paired JSONL preserve the target through checkpoint evolution', { timeout: 20000 }, async () => {
  const result = await pathIsolationWorkload(root, await newOutput());
  const { planned_candidate, ...round } = result.before_final_round;
  assert.deepEqual(round, {
    next_round: 3,
    work_used: 5,
    stale_round: { expected_round: 2, diagnostic: 'InvalidRepairRound' },
  });
  assert.equal(planned_candidate.base, 'checkpoint');
  assert.deepEqual(planned_candidate.labels, ['final']);
  assert.equal(result.work_used, 9);
  assert.deepEqual(result.checkpoints.map(path => path.checkpoint).sort(), [1, 2]);
  assert.equal(result.paired.status, 'valid');
  assert.equal(result.legacy.inputSha256, result.paired.inputSha256);
});
