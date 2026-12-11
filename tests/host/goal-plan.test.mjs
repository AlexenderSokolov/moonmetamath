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
