import assert from 'node:assert/strict';
import test from 'node:test';
import { affectedProgramClaims } from '../../scripts/program-verification-impact.mjs';

const append = 'src/proof_budget/append.mbt#can_append_tokens';
const bounded = 'src/core/substitution.mbt#bounded_substitute';
const step = 'src/core/proof_step.mbt#execute_op';
const legacy = 'src/core/repair_search.mbt#try_repair';
const paired = 'src/core/repair_paired.mbt#try_paired_repair';
const checkpoint = 'src/core/repair_paired.mbt#paired_checkpoint';
const charge = 'src/proof_budget/charge.mbt#charge_work';
const plan = 'src/core/goal_search.mbt#goal_plan_json';

function snapshot(changed = '', omitPairEdge = false) {
  const symbols = [append, bounded, step, legacy, paired, checkpoint, charge, plan];
  return {
    symbols: Object.fromEntries(symbols.map(id => [id, { sha256: id === changed ? 'new' : 'old' }])),
    outside_sha256: Object.fromEntries(symbols.map(id => [id.split('#')[0], 'same'])),
    calls: [
      { caller: bounded, callee: append }, { caller: step, callee: bounded },
      { caller: legacy, callee: step }, { caller: paired, callee: step },
      { caller: legacy, callee: charge }, { caller: paired, callee: charge },
      { caller: plan, callee: bounded },
      ...(omitPairEdge ? [] : [{ caller: paired, callee: checkpoint }]),
    ],
  };
}

test('semantic impact follows callers of changed functions, including a deleted edge', () => {
  const before = Object.fromEntries(Object.keys(snapshot().outside_sha256).map(file => [file, 'old']));
  function edits(symbol, omitPairEdge = false) {
    const changed = symbol.split('#')[0];
    const after = { ...before, [changed]: 'new' };
    return affectedProgramClaims(before, after, {
      beforeGraph: snapshot(), afterGraph: snapshot(symbol, omitPairEdge),
    });
  }
  assert.deepEqual(edits(append).map(claim => claim.id), ['substitution', 'repair', 'paired_search', 'goal_planning']);
  assert.deepEqual(edits(step).map(claim => claim.id), ['substitution', 'repair', 'paired_search']);
  assert.deepEqual(edits(charge).map(claim => claim.id), ['repair', 'paired_search']);
  assert.deepEqual(edits(plan).map(claim => claim.id), ['paired_search', 'goal_planning']);
  const [only, ...other] = edits(checkpoint, true);
  assert.deepEqual(other, []);
  assert.equal(only.id, 'paired_search');
  assert.deepEqual(only.paths, [[checkpoint, paired], [paired]]);
  assert.deepEqual(affectedProgramClaims(before, before, {
    beforeGraph: snapshot(), afterGraph: snapshot('', true),
  }).map(claim => claim.id), ['paired_search']);
});

test('unresolved compiler analysis selects every production contract', () => {
  assert.deepEqual(affectedProgramClaims({}, {}, {
    analysisFailed: true,
  }).map(claim => claim.id), ['substitution', 'repair', 'paired_search', 'rule_resolution', 'goal_planning']);
});
