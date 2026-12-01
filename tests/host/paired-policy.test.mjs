import assert from 'node:assert/strict';
import { mkdtemp } from 'node:fs/promises';
import { join } from 'node:path';
import test from 'node:test';
import { root } from '../../bin/host.mjs';
import { addWitnessRetryRequirement, observePaired, openPairedSolve, pairedDivergence, validatePairedResponse } from '../../bin/paired-policy.mjs';
import { solveProof } from '../../bin/proof-solve.mjs';
import { proofDependencies } from '../../scripts/proof-dependencies.mjs';

const text = '$c t a b c $. axa $a t a $. axb $a t b $. ${ h $e t a $. finish $a t c $. $} target $p t c $= axa finish $.';
const bundle = { entry: 'sample.mm', sources: [{ source_id: 'sample.mm', text }] };

test('paired model boundary rejects duplicates, prefixes, unknown paths and hidden labels', async () => {
  const opened = await openPairedSolve({ bundle, target: 'target', selection: 'evidence', pathLimit: 2 });
  try {
    const { observation } = await opened.observe(opened.initial);
    assert.deepEqual(observation.goal, ['t', 'c']);
    assert.equal(observation.paths.length, 1);
    assert.equal(observation.available_rules.some(rule => rule.label === 'target'), false);
    assert.equal(Object.hasOwn(observation, 'sources'), false);
    assert.equal(Object.hasOwn(observation, 'selection'), false);
    const path_id = observation.paths[0].path_id;
    const pair = labels => ({ first_candidate: { path_id, base: 'current', labels: ['axa'] },
      second_candidate: { path_id, base: 'current', labels } });
    assert.throws(() => validatePairedResponse(pair(['axa']), observation), /different action/);
    assert.throws(() => validatePairedResponse(pair(['axa', 'finish']), observation), /different action/);
    assert.throws(() => validatePairedResponse(pair(['target']), observation), /Unavailable repair label/);
    const wrongPath = pair(['axb']);
    wrongPath.second_candidate.path_id = 'stale';
    assert.throws(() => validatePairedResponse(wrongPath, observation), /Unavailable proof path/);
    const proposal = validatePairedResponse(pair(['axb']), observation);
    const state = await opened.submit(opened.initial, proposal);
    assert.equal(pairedDivergence(proposal.candidates, state).executed_divergence, true);
    const next = await opened.observe(state, proposal.candidates, observation.available_rules);
    assert.equal(next.observation.paths.length, 2);
    assert.deepEqual(next.observation.previous_attempts.map(value => value.executed_labels), [['axa'], ['axb']]);
    const [left, right] = next.observation.paths;
    assert.equal(left.checkpoint_base_id, right.checkpoint_base_id);
    assert.throws(() => validatePairedResponse({ first_candidate: { path_id: left.path_id, base: 'checkpoint', labels: ['axa'] },
      second_candidate: { path_id: right.path_id, base: 'checkpoint', labels: ['axa'] } }, next.observation), /different action/);
  } finally { await opened.close(); }
});

test('paired file solver verifies first completion even when the sibling fails', async () => {
  const parent = await mkdtemp(join(root, 'artifacts', 'paired-model-'));
  const result = await solveProof({ bundle, target: 'target', out: join(parent, 'run'),
    paired: { selection: 'evidence', pathLimit: 2 }, policy: async observation => {
      const path_id = observation.paths[0].path_id;
      const response = { first_candidate: { path_id, base: 'current', labels: ['axa', 'finish'] },
        second_candidate: { path_id, base: 'current', labels: ['axb', 'finish'] } };
      return { transport: 'official-codex-cli-chatgpt-auth', exit_code: 0, stderr: '', reason: null,
        stdout: [{ type: 'item.completed', item: { type: 'agent_message', text: JSON.stringify(response) } },
          { type: 'turn.completed', usage: { input_tokens: 9, output_tokens: 4 } }].map(event => JSON.stringify(event)).join('\n') };
    } });
  assert.equal(result.status, 'verified');
  assert.equal(result.executor_calls, 4);
  assert.equal(result.oracle.status, 'valid');
});

test('a legal long executed label is clipped before the next paired model observation', async () => {
  const label = 'x'.repeat(33_000);
  const source = text.replace('axa $a', `${label} $a`).replace('$= axa', `$= ${label}`);
  const opened = await openPairedSolve({ bundle: { entry: 'long.mm', sources: [{ source_id: 'long.mm', text: source }] },
    target: 'target', selection: 'progress', pathLimit: 1 });
  try {
    const { observation } = await opened.observe(opened.initial);
    const path_id = observation.paths[0].path_id;
    const proposal = validatePairedResponse({ first_candidate: { path_id, base: 'current', labels: [label] },
      second_candidate: { path_id, base: 'current', labels: ['axb'] } }, observation);
    const state = await opened.submit(opened.initial, proposal);
    const next = await opened.observe(state, proposal.candidates, observation.available_rules);
    assert.deepEqual(next.observation.previous_attempts[0].executed_labels, [null]);
    assert.equal(next.observation.previous_attempts[0].labels_truncated, true);
  } finally { await opened.close(); }
});

test('offline proof graph matches the native stack edge and localizes removal failure', async () => {
  const parent = await mkdtemp(join(root, 'artifacts', 'proof-graph-'));
  const result = await proofDependencies({ bundle, target: 'target', out: join(parent, 'run') });
  assert.deepEqual(result.nodes.map(node => node.label), ['axa', 'finish']);
  assert.deepEqual(result.edges, [{ from: 0, to: 1, hypothesis_index: 0 }]);
  assert.equal(result.deletions[0].position, 1);
  assert.equal(result.deletions[0].diagnostic.code, 'StackUnderflow');
  assert.equal(result.oracle.status, 'valid');
});

test('single-path checkpoint alias is rejected before kernel submit and addWitnessRetryRequirement does not mutate input', async () => {
  const observation = observePaired({
    view: { goal: ['t', 'c'], active_hypotheses: [], disjoint: [], successful_step_count: 0 },
    paths: [{
      path_id: 'p1-0',
      current_base_id: 'b0',
      checkpoint_base_id: 'b0',
      current_stack: { depth: 0, start_index: 0, truncated: false, entries: [] },
      checkpoint_stack: { depth: 0, start_index: 0, truncated: false, entries: [] },
      finish_reason: null,
      failure: { code: 'StackUnderflow', rule: 'finish', action_index: 0 },
      failure_base: 'current',
    }],
    attempts: [],
  }, [{ label: 'axa', kind: '$a', conclusion: ['t', 'a'], mandatory_hypotheses: [], disjoint: [] },
      { label: 'finish', kind: '$a', conclusion: ['t', 'c'], mandatory_hypotheses: [], disjoint: [] }], []);
  assert.throws(() => validatePairedResponse({
    first_candidate: { path_id: 'p1-0', base: 'current', labels: ['axa'] },
    second_candidate: { path_id: 'p1-0', base: 'checkpoint', labels: ['axa'] },
  }, observation), /different action/);

  // Force limitedState trimming and verify original observation is untouched.
  const largeStack = { depth: 400, start_index: 0, truncated: false,
    entries: Array.from({ length: 400 }, (_, i) => ({ tokens: ['t', 'x'.repeat(120), String(i)], truncated: false })) };
  const input = {
    available_rules: [{ label: 'finish' }],
    paths: [{ path_id: 'p1-0', current_stack: largeStack, checkpoint_stack: null,
      failure: { code: 'StackUnderflow', rule: 'finish', action_index: 0 } }],
    previous_attempts: [],
  };
  const beforeLen = input.paths[0].current_stack.entries.length;
  const wrapped = addWitnessRetryRequirement(input);
  assert.equal(input.paths[0].current_stack.entries.length, beforeLen);
  assert.ok(wrapped.paths[0].current_stack.entries.length < beforeLen);
});
