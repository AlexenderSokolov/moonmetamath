import assert from 'node:assert/strict';
import { mkdir, mkdtemp, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import test from 'node:test';
import { root } from '../../bin/host.mjs';
import { isAlive, publish } from '../../bin/repair-search-journal.mjs';
import { solveModelRound } from '../../bin/solve-archive.mjs';

const modelOutput = { stdout: 'raw transcript', duration_ms: 75 };
const observation = { goal: ['t', 'a'] };
const timeout_ms = 120_000;

test('standalone model journal resumes intent and reply without duplicating dispatch', async t => {
  const temporary = join(root, 'artifacts', 'host-tests', 'solve-archive');
  await mkdir(temporary, { recursive: true });
  for (const [stage, resumed, modelCalls] of [
    ['before_dispatch', { raw: modelOutput }, 1],
    ['after_dispatch', { completion_unknown: true }, 0],
    ['after_reply', { raw: modelOutput }, 1],
  ]) {
    await t.test(stage, async () => {
      const directory = await mkdtemp(join(temporary, 'solve-journal-'));
      let calls = 0;
      const dispatch = async () => { calls++; return modelOutput; };
      const options = { observation, timeout_ms, dispatch };
      await assert.rejects(solveModelRound(directory, { ...options, checkpoint: point => {
        if (point === stage) throw new Error('simulated interruption');
      } }), /simulated interruption/);
      assert.deepEqual(await solveModelRound(directory, options), resumed);
      assert.equal(calls, modelCalls);
      const review = await mkdtemp(join(temporary, 'solve-journal-review-'));
      assert.deepEqual(await solveModelRound(review, { observation, timeout_ms, archive: directory }), resumed);
      assert.equal(calls, modelCalls);
      await assert.rejects(solveModelRound(directory, { ...options, observation: { goal: ['t', 'b'] } }), /Changed saved/);
    });
  }
});

test('isAlive treats EPERM as a live process and ESRCH as exited', t => {
  t.mock.method(process, 'kill', pid => {
    if (pid === 101) throw Object.assign(new Error('not permitted'), { code: 'EPERM' });
    if (pid === 102) throw Object.assign(new Error('no such process'), { code: 'ESRCH' });
    if (pid === 103) throw Object.assign(new Error('invalid'), { code: 'EINVAL' });
    return true;
  });
  assert.equal(isAlive(100), true);
  assert.equal(isAlive(101), true);
  assert.equal(isAlive(102), false);
  assert.throws(() => isAlive(103), /invalid/);
});

test('publish rejects overwriting an existing journal entry without masking the error', async () => {
  const temporary = join(root, 'artifacts', 'host-tests', 'solve-archive');
  await mkdir(temporary, { recursive: true });
  const directory = await mkdtemp(join(temporary, 'publish-'));
  const target = join(directory, 'entry.json');
  await writeFile(target, '{"ok":true}\n');
  await assert.rejects(publish(target, '{"ok":false}\n'), /Journal entry already exists/);
});
