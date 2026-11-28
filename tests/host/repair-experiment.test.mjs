import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdir, mkdtemp } from 'node:fs/promises';
import { join } from 'node:path';
import { coreClient, root } from '../../bin/host.mjs';
import { observeRepair, validateRepairResponse } from '../../bin/ai-policy.mjs';
import { loadRepairTasks } from '../../bin/repair-tasks.mjs';
import { REPAIR_ARMS, requireFrozenCandidate, runRepairCase } from '../../bin/repair-experiment.mjs';

test('repair observation projects bounded witness data, never opaque handles or source and proof fields', () => {
  const secret = 'UNTRUSTED_WIRE_FIELD';
  const native = {
    repair_id: secret, checkpoint: 1,
    view: { goal: ['t', 'c'], stack: [['t', 'b']], sources: [secret] },
    failure: {
      code: 'EssentialMismatch', action_index: 1, rule: 'finish', successful_step_count: 2,
      message: secret, witness: {
        stack_index: 0, hypothesis: 'hyp', expected: { tokens: ['t', 'a'], token_count: 2, truncated: false, proof: secret },
        actual: { tokens: ['t', 'b'], token_count: 2, truncated: false, sources: [secret] }, proof: secret,
      },
    },
  };
  const rules = { rules: [{ label: 'finish', kind: '$a', conclusion: ['t', 'c'], proof: secret }] };
  const original = observeRepair(native, rules, REPAIR_ARMS.original);
  assert.deepEqual(original.feedback, [{ code: 'EssentialMismatch', action_index: 1 }]);
  assert.deepEqual(original.available_bases, ['current']);
  const combined = observeRepair(native, rules, REPAIR_ARMS.combined);
  assert.deepEqual(combined.available_bases, ['current', 'checkpoint']);
  assert.deepEqual(combined.feedback[0].expected.tokens, ['t', 'a']);
  assert.equal(combined.checkpoint_step_count, 1);
  assert.doesNotMatch(JSON.stringify(combined), new RegExp(secret));
  assert.throws(() => validateRepairResponse({ base: 'checkpoint', labels: ['finish'] }, original));
  assert.throws(() => validateRepairResponse({ base: 'current', labels: ['hidden-answer'] }, combined));
  assert.throws(() => validateRepairResponse({ base: 'current', labels: ['finish'], command: secret }, combined));
  native.failure.witness.expected = { tokens: ['x'.repeat(257)], token_count: 1, truncated: false };
  assert.equal(observeRepair(native, rules, REPAIR_ARMS.evidence).feedback[0].expected, undefined);
});

test('candidate binding rejects new trusted statements and weak or renamed goals', () => {
  const canonical = '$( Generated $)\n$c t a b $.\n${\nax $a t a $.\ntrial $p t a $= ? $.\n$}\n';
  const correct = canonical.replace('$= ? $.', '$= ax $.');
  assert.doesNotThrow(() => requireFrozenCandidate(correct, canonical, 'trial', ['t', 'a']));
  for (const changed of [
    correct.replace('trial $p t a', 'trial $p t b'),
    correct.replace('trial $p', 'other $p'),
    correct.replace('ax $a t a', 'ax $a t b'),
    correct.replace('trial $p', 'additional $a t a $.\ntrial $p'),
    correct.replace('$= ax $.', '$= ax $.\nnew $a t a $.'),
  ]) assert.throws(() => requireFrozenCandidate(changed, canonical, 'trial', ['t', 'a']), /changed the frozen/);
});

test('same candidate labels fail when retained and verify after selecting the native checkpoint, then replay byte-exactly', async () => {
  const request = await coreClient();
  const task = (await loadRepairTasks(request)).find(row => row.id === 'essential-rewind');
  const parent = join(root, 'artifacts');
  await mkdir(parent, { recursive: true });
  const directory = await mkdtemp(join(parent, 'repair-host-test-'));
  const originalDir = join(directory, 'original');
  const combinedDir = join(directory, 'combined');
  const replayDir = join(directory, 'replayed');
  await Promise.all([originalDir, combinedDir, replayDir].map(dir => mkdir(dir)));
  const original = await runRepairCase(request, task, 'original', originalDir);
  assert.equal(original.status, 'not_completed');
  const combined = await runRepairCase(request, task, 'combined', combinedDir, async observation => {
    assert.deepEqual(observation.available_bases, ['current', 'checkpoint']);
    assert.equal(observation.feedback[0].code, 'EssentialMismatch');
    assert.deepEqual(observation.feedback[0].expected.tokens, ['t', 'a']);
    return { response: { base: 'checkpoint', labels: original.proposal.labels }, usage: { input_tokens: 1, output_tokens: 2 } };
  });
  assert.equal(combined.status, 'verified');
  assert.equal(combined.oracle.status, 'valid');
  assert.equal(combined.model_call, true);
  assert.equal(combined.replayed_steps, (task.initial_labels ?? []).length);
  const rejudged = await runRepairCase(request, task, 'combined', replayDir, undefined, {
    record: combined, candidateFile: join(combinedDir, 'candidate.mm'),
  });
  assert.equal(rejudged.status, 'verified');
  assert.equal(rejudged.export_sha256, combined.export_sha256);
  assert.equal(rejudged.model_call, false);
  assert.deepEqual(rejudged.final, combined.final);
});

test('host failures after a model proposal retain the response, usage and attempted work', async () => {
  const native = await coreClient();
  const task = (await loadRepairTasks(native)).find(row => row.id === 'essential-rewind');
  const request = message => ['repair_export', 'repair_close'].includes(message.operation) ? {
    operation: message.operation, status: 'error', diagnostics: [{ code: 'InjectedHostFailure' }],
  } : native(message);
  const parent = join(root, 'artifacts');
  await mkdir(parent, { recursive: true });
  const directory = await mkdtemp(join(parent, 'repair-host-failure-test-'));
  const proposal = { base: 'checkpoint', labels: task.answer.labels };
  const result = await runRepairCase(request, task, 'combined', directory, async () => ({
    response: proposal, usage: { input_tokens: 7, output_tokens: 5 },
  }));
  assert.equal(result.status, 'host_error');
  assert.match(result.error, /repair_export/);
  assert.match(result.cleanup_error, /repair_close/);
  assert.equal(result.model_call, true);
  assert.deepEqual(result.policy.response, proposal);
  assert.deepEqual(result.policy.usage, { input_tokens: 7, output_tokens: 5 });
  assert.deepEqual(result.proposal, proposal);
  assert.equal(result.final.state, 'candidate');
  assert.equal(result.work_used, result.final.work_used);
  assert.equal(result.oracle, undefined);
});
