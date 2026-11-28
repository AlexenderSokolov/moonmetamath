import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { createInterface } from 'node:readline';
import test from 'node:test';
import { coreClient } from '../../bin/host.mjs';

const source = [
  '$c t a b c $.',
  'axa $a t a $. axb $a t b $.',
  '${ h $e t a $. keep $a t a $. rule $a t c $. $}',
  'target $p t c $= ? $. future $a t a $.',
].join(' ');

function error(response, code) {
  assert.equal(response.status, 'error');
  assert.equal(response.diagnostics[0].code, code);
}

function data(response) {
  assert.equal(response.status, 'ok', JSON.stringify(response.diagnostics));
  return response.data;
}

async function fromCore() {
  const core = await coreClient();
  return (operation, fields) => core({ operation, ...fields });
}

async function start(call, { text = source, ...options } = {}) {
  const { database_id } = data(await call('load', {
    entry: 'case.mm',
    sources: [{ source_id: 'case.mm', text }],
  }));
  const state = data(await call('repair_start', {
    database_id,
    target_label: 'target',
    mode: 'search',
    ...options,
  }));
  const { repair_id } = state;
  return {
    state, repair_id,
    step: (expected_round, candidates) => call('repair_try', { repair_id, expected_round, candidates }),
    inspect: () => call('repair_inspect', { repair_id }),
  };
}

const trial = (base, ...labels) => ({ base, labels });

test('JSONL search isolates alternatives and exports only the completed path', { timeout: 15000 }, async t => {
  const child = spawn(process.execPath, ['bin/moonmetamath.mjs', 'stdio'], { stdio: ['pipe', 'pipe', 'pipe'] });
  t.after(() => child.kill());
  const exited = new Promise(resolve => child.on('close', resolve));
  const lines = createInterface({ input: child.stdout })[Symbol.asyncIterator]();
  let request = 0;
  const call = async (operation, fields) => {
    child.stdin.write(JSON.stringify({ schema_version: 1, request_id: String(++request), operation, ...fields }) + '\n');
    return JSON.parse((await lines.next()).value);
  };
  const session = await start(call, { initial_labels: ['axa'] });
  assert.equal(session.state.mode, 'search');
  assert.equal(session.state.round_limit, 4);
  assert.equal(session.state.finish_reason, 'GoalMismatch');
  const first = data(await session.step(1, [trial('current', 'axb', 'rule')]));
  assert.equal(first.checkpoint, 1);
  assert.deepEqual(first.checkpoint_stack.entries.map(entry => entry.tokens), [['t', 'a']]);
  assert.deepEqual(first.current_stack.entries.map(entry => entry.tokens), [['t', 'a'], ['t', 'b']]);
  assert.equal(first.work_used, 3);
  assert.equal(first.attempts[0].status, 'failed');
  assert.equal(first.attempts[0].failure.code, 'EssentialMismatch');
  assert.equal(first.attempts[0].failure.witness.stack_index, 1);
  assert.equal(first.finish_reason, 'ExtraFinalStack');

  error(await session.step(1, [trial('checkpoint', 'rule')]), 'InvalidRepairRound');
  for (const [label, code] of [['target', 'ForwardReference'], ['future', 'ForwardReference'],
    ['h', 'InactiveHypothesis'], ['missing', 'UnknownLabel']]) {
    error(await session.step(2, [trial('checkpoint', 'rule'), trial('current', label)]), code);
  }
  error(await session.step(2, [trial('checkpoint', 'rule'), trial('current', ...Array(64).fill('axa'))]), 'InputError');
  assert.deepEqual(data(await session.inspect()), first);
  const result = data(await session.step(2, [
    trial('current', 'axa', 'rule'),
    trial('checkpoint', 'rule', 'axb'),
  ]));
  assert.equal(result.state, 'candidate');
  assert.equal(result.selected_candidate, 1);
  assert.equal(result.checkpoint_stack, null);
  assert.deepEqual(result.view.stack, [['t', 'c']]);
  assert.equal(result.work_used, 7);
  assert.deepEqual(result.attempts.map(({ status, attempted, applied, replay_calls }) => [status, attempted, applied, replay_calls]),
    [['incomplete', 2, 2, 0], ['candidate', 1, 1, 1]]);
  const exported = data(await call('repair_export', { repair_id: session.repair_id, new_label: 'candidate' }));
  assert.match(exported.text, /candidate \$p t c \$= axa rule \$\./);
  const other = await fromCore();
  error(await other('repair_inspect', { repair_id: session.repair_id }), 'UnknownRepair');
  data(await call('repair_close', { repair_id: session.repair_id }));
  error(await session.inspect(), 'UnknownRepair');
  child.stdin.end();
  assert.equal(await exited, 0);
});

test('a completed first path stops immediately and a resource-limited path leaves its sibling eligible', async () => {
  const call = await fromCore();
  const session = await start(call, { initial_labels: ['axa'], limits: { max_stack_items: 1 } });
  error(await call('repair_submit', {
    repair_id: session.repair_id, expected_round: 1, base: 'current', labels: ['rule'],
  }), 'InputError');
  const complete = data(await session.step(1, [trial('current', 'rule'), trial('current', 'rule')]));
  assert.equal(complete.selected_candidate, 0);
  assert.equal(complete.work_used, 2);
  assert.equal(complete.attempts[1].status, 'skipped');
  assert.equal(complete.attempts[1].skip_reason, 'round_stopped');
  assert.equal(complete.attempts[1].attempted, 0);

  const sibling = await start(call, { initial_labels: ['axa'], limits: { max_stack_items: 1 } });
  const tried = data(await sibling.step(1, [trial('current', 'axb'), trial('current', 'rule')]));
  assert.equal(tried.selected_candidate, 1);
  assert.equal(tried.attempts[0].status, 'resource_limit');
  assert.equal(tried.work_used, 3);
  assert.deepEqual(tried.view.stack, [['t', 'c']]);
  data(await call('reset'));
  error(await sibling.inspect(), 'UnknownRepair');
});

test('complete partial batches outrank failed ones and a no-progress round expires its input checkpoint', async () => {
  const call = await fromCore();
  const session = await start(call);
  assert.equal(session.state.finish_reason, 'EmptyFinalStack');
  const selected = data(await session.step(1, [trial('current', 'axb', 'rule'), trial('current', 'axa')]));
  assert.equal(selected.selected_candidate, 1);
  assert.equal(selected.checkpoint, 0);
  assert.equal(selected.checkpoint_stack.depth, 0);
  assert.equal(selected.finish_reason, 'GoalMismatch');
  assert.deepEqual(selected.view.stack, [['t', 'a']]);

  const unchanged = data(await session.step(2, [trial('checkpoint', 'axa'), trial('checkpoint', 'rule')]));
  assert.equal(unchanged.selected_candidate, null);
  assert.equal(unchanged.checkpoint, null);
  assert.equal(unchanged.checkpoint_stack, null);
  assert.equal(unchanged.attempts[1].failure.code, 'StackUnderflow');
  assert.equal(unchanged.attempts[1].finish_reason, 'EmptyFinalStack');
  assert.deepEqual(unchanged.view, selected.view);
  error(await session.step(3, [trial('checkpoint', 'rule')]), 'InvalidCheckpoint');
  assert.equal(data(await session.step(3, [trial('current', 'rule')])).state, 'candidate');

  const capped = await start(call);
  for (let round = 1; round <= 4; round++) {
    const failed = data(await capped.step(round, [trial('current', 'rule')]));
    assert.equal(failed.work_used, round);
    assert.equal(failed.state, round === 4 ? 'exhausted' : 'open');
    assert.equal(failed.stop_reason, round === 4 ? 'round_limit' : null);
  }
});

test('search replay reserves room for at least one action and counts the final allowed call', async () => {
  const call = await fromCore();
  const initial_labels = ['axa', ...Array(510).fill('keep')];
  const exact = await start(call, { initial_labels });
  assert.equal(data(await exact.step(1, [trial('current', 'keep')])).checkpoint, 511);
  const finished = data(await exact.step(2, [trial('checkpoint', 'rule')]));
  assert.equal(finished.state, 'candidate');
  assert.equal(finished.work_used, 1024);
  assert.equal(finished.attempts[0].replay_calls, 511);
  assert.equal(finished.attempts[0].attempted, 1);

  const excessive = await start(call, { initial_labels });
  assert.equal(data(await excessive.step(1, [trial('current', 'keep', 'keep')])).checkpoint, 511);
  const fallback = data(await excessive.step(2, [trial('checkpoint', 'rule'), trial('current', 'rule')]));
  assert.equal(fallback.state, 'candidate');
  assert.equal(fallback.selected_candidate, 1);
  assert.equal(fallback.work_used, 514);
  assert.equal(fallback.attempts[0].skip_reason, 'work_limit');
  assert.equal(fallback.attempts[0].replay_calls, 0);

  const last = await start(call, { initial_labels: ['axa', ...Array(1022).fill('keep')] });
  const spent = data(await last.step(1, [trial('current', 'axb', 'rule'), trial('current', 'rule')]));
  assert.equal(spent.state, 'exhausted');
  assert.equal(spent.work_used, 1024);
  assert.equal(spent.stop_reason, 'work_limit');
  assert.equal(spent.attempts[0].status, 'work_limit');
  assert.equal(spent.attempts[0].attempted, 1);
  assert.equal(spent.selected_candidate, null);
  assert.deepEqual(spent.view.stack, [['t', 'a']]);
});

test('search snapshots preserve counts and bound serialized stack bytes even for escaped tokens', async () => {
  const call = await fromCore();
  const token = '\\'.repeat(270);
  const expr = Array(67).fill(token).join(' ');
  const text = `$c t c ${token} $. wide $a t ${expr} $. target $p t c $= ? $.`;
  const { state, step, inspect } = await start(call, { text, initial_labels: Array(9).fill('wide') });
  const summary = state.current_stack;
  assert.equal(summary.depth, 9);
  assert.equal(summary.entries.length, 8);
  assert.equal(summary.start_index, 1);
  assert.equal(summary.truncated, true);
  assert.equal(summary.entries.at(-1).token_count, 68);
  assert.equal(summary.entries.at(-1).tokens[1].length, 256);
  assert.equal(summary.entries.at(-1).truncated, true);
  assert.ok(Buffer.byteLength(JSON.stringify(summary)) <= 16 * 1024);
  assert.deepEqual(state.view.stack, summary.entries.map(entry => entry.tokens));
  const advanced = data(await step(1, [trial('current', 'wide')]));
  assert.equal(advanced.current_stack.depth, 10);
  assert.deepEqual(advanced.checkpoint_stack, summary);
  assert.deepEqual(data(await inspect()), advanced);
});
