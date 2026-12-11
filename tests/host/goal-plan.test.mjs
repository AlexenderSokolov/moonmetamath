import assert from 'node:assert/strict';
import { mkdir, mkdtemp, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import test from 'node:test';
import { coreClient, readBundle, root } from '../../bin/host.mjs';
import { verify } from '../../scripts/oracle.mjs';

test('goal planning builds subproofs without consuming repair state and exports only an executed proof', async () => {
  const request = await coreClient();
  function call(operation, fields) {
    const result = request({ operation, ...fields });
    assert.equal(result.status, 'ok', JSON.stringify(result.diagnostics));
    return result.data;
  }
  const { database_id } = call('load', readBundle(join(root, 'examples/program-verification/token-limit.mm')));
  const { repair_id } = call('repair_start', { database_id, target_label: 'goal', mode: 'search' });
  const state = call('repair_inspect', { repair_id });
  const plan = call('goal_plan', { repair_id });
  assert.deepEqual(plan.candidates, [{ base: 'current', labels: ['seed', 'dup'] }]);
  assert.ok(plan.inspected_rules <= 4096);
  assert.ok(plan.expanded_goals <= 512);
  assert.ok(plan.goal_visits <= 1536);
  assert.ok(plan.rule_checks <= 16384);
  assert.ok(plan.pattern_steps <= 131072);
  assert.deepEqual(call('goal_plan', { repair_id }), plan);
  assert.deepEqual(call('repair_inspect', { repair_id }), state);
  call('repair_try', { repair_id, expected_round: 1, candidates: plan.candidates });
  const exported = call('repair_export', { repair_id, new_label: 'verified-goal-plan' });
  assert.match(exported.text, /verified-goal-plan \$p t a a \$= seed dup \$\./);
  const parent = join(root, 'artifacts');
  await mkdir(parent, { recursive: true });
  const directory = await mkdtemp(join(parent, 'goal-plan-'));
  const candidate = join(directory, 'candidate.mm');
  await writeFile(candidate, exported.text, { flag: 'wx' });
  const judge = await verify(candidate, join(directory, 'oracle'), 'metamath-exe', { requireProof: true });
  assert.equal(judge.status, 'valid', JSON.stringify(judge));
});

test('goal planning reuses the remainder of an accepted long proof prefix', async () => {
  const request = await coreClient();
  function call(operation, fields) {
    const result = request({ operation, ...fields });
    assert.equal(result.status, 'ok', JSON.stringify(result.diagnostics));
    return result.data;
  }
  const branch = term => [
    '${',
    ...Array.from({ length: 31 }, (_, i) => `${term}-${i} $e t leaf $.`),
    `join-${term} $a t ${term} $.`,
    '$}',
  ].join(' ');
  const text = [
    '$c t leaf left right goal $. seed $a t leaf $. alternate $a t leaf $.',
    branch('left'),
    branch('right'),
    '${ l $e t left $. r $e t right $. finish $a t goal $. $}',
    'target $p t goal $= ? $.',
  ].join('\n') + '\n';
  const { database_id } = call('load', { entry: 'long.mm', sources: [{ source_id: 'long.mm', text }] });
  const proof = [...Array(31).fill('seed'), 'join-left', ...Array(31).fill('seed'), 'join-right', 'finish'];
  const { repair_id } = call('repair_start', { database_id, target_label: 'target', mode: 'search' });
  const first = call('goal_plan', { repair_id });
  assert.deepEqual(first.candidates, [{ base: 'current', labels: proof.slice(0, 64) }]);
  assert.deepEqual(call('goal_plan', { repair_id }), first);
  call('repair_try', { repair_id, expected_round: 1, candidates: first.candidates });
  const state = call('repair_inspect', { repair_id });
  const continuation = call('goal_plan', { repair_id });
  assert.deepEqual(call('repair_inspect', { repair_id }), state);
  assert.deepEqual(continuation.candidates, [{ base: 'current', labels: ['finish'] }]);
  assert.equal(continuation.rule_checks, 0);
  assert.equal(continuation.pattern_steps, 0);
  call('repair_try', { repair_id, expected_round: 2, candidates: continuation.candidates });
  const exported = call('repair_export', { repair_id, new_label: 'long-proof' });
  assert.ok(exported.text.includes('$= ' + proof.join(' ') + ' $.'));

  const changed = call('repair_start', { database_id, target_label: 'target', mode: 'search' }).repair_id;
  const other = call('goal_plan', { repair_id: changed }).candidates[0];
  other.labels[0] = 'alternate';
  call('repair_try', { repair_id: changed, expected_round: 1, candidates: [other] });
  const changedState = call('repair_inspect', { repair_id: changed });
  assert.deepEqual(changedState.view.stack, state.view.stack);
  const replanned = call('goal_plan', { repair_id: changed });
  assert.deepEqual(call('repair_inspect', { repair_id: changed }), changedState);
  assert.deepEqual(replanned.candidates[0], continuation.candidates[0]);
  assert.ok(replanned.rule_checks > 0);
});

test('a long proof plan yields to executable alternatives at proof limits', async () => {
  const request = await coreClient();
  function call(operation, fields) {
    const result = request({ operation, ...fields });
    assert.equal(result.status, 'ok', JSON.stringify(result.diagnostics));
    return result.data;
  }
  const repeated = (label, result) => [
    '${',
    ...Array.from({ length: 32 }, (_, i) => `${label}-${i} $e t leaf $.`),
    `${label} $a t ${result} $.`,
    '$}',
  ].join(' ');
  const text = [
    '$c t wff base leaf mid extra goal $. $v ph $. wph $f wff ph $.',
    'start $a t base $.',
    '${ input $e t base $. step $a t leaf $. $}',
    repeated('pack', 'mid extra'),
    '${ packed $e t mid extra $. slow $a t goal $. $}',
    repeated('fast', 'goal'),
    'target $p t goal $= ? $.',
  ].join('\n') + '\n';
  const { database_id } = call('load', { entry: 'limits.mm', sources: [{ source_id: 'limits.mm', text }] });
  const prefix = Array.from({ length: 32 }, () => ['start', 'step']).flat();
  const plan = repair_id => call('goal_plan', { repair_id });
  const attempt = (repair_id, expected_round, candidates) =>
    call('repair_try', { repair_id, expected_round, candidates });
  const start = limits => {
    const { repair_id } = call('repair_start', { database_id, target_label: 'target', mode: 'search', limits });
    const first = plan(repair_id);
    assert.deepEqual(first.candidates, [{ base: 'current', labels: prefix }]);
    assert.equal(attempt(repair_id, 1, first.candidates).work_used, 64);
    return repair_id;
  };
  const fast = { base: 'current', labels: ['fast'] };
  const limited = start({ max_operations: 65 });
  assert.deepEqual(plan(limited).candidates[0], fast);
  const completed = attempt(limited, 2, [fast]);
  assert.equal(completed.state, 'candidate');
  assert.equal(completed.work_used, 65);

  const expressionLimited = start({ max_expression_tokens: 2 });
  const alternative = plan(expressionLimited);
  assert.deepEqual(alternative.candidates[0], fast);
  assert.equal(attempt(expressionLimited, 2, alternative.candidates).state, 'candidate');
});
