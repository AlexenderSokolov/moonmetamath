import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { createInterface } from 'node:readline';
import test from 'node:test';
import { coreClient } from '../../bin/host.mjs';

const source = '$c t a b c $. axa $a t a $. axb $a t b $. ${ h $e t a $. rule $a t c $. $} target $p t c $= ? $.';
const expectError = (response, code) => {
  assert.equal(response.status, 'error');
  assert.equal(response.diagnostics[0].code, code);
};
async function load(call, text = source) {
  const result = await call('load', { entry: 'case.mm', sources: [{ source_id: 'case.mm', text }] });
  assert.equal(result.status, 'ok');
  return result.data.database_id;
}
const fromCore = async () => {
  const core = await coreClient();
  return (operation, fields) => core({ operation, ...fields });
};

test('repair over JSONL preserves a useful checkpoint and exports only the repaired proof', { timeout: 15000 }, async t => {
  const child = spawn(process.execPath, ['bin/moonmetamath.mjs', 'stdio'], {
    stdio: ['pipe', 'pipe', 'pipe'],
  });
  t.after(() => child.kill());
  const exited = new Promise(resolve => child.on('close', resolve));
  const lines = createInterface({ input: child.stdout })[Symbol.asyncIterator]();
  let id = 0;
  const call = async (operation, fields) => {
    child.stdin.write(JSON.stringify({ schema_version: 1, request_id: String(++id), operation, ...fields }) + '\n');
    return JSON.parse((await lines.next()).value);
  };
  const database_id = await load(call);
  const start = await call('repair_start', { database_id, target_label: 'target', initial_labels: ['axa'] });
  assert.equal(start.status, 'ok');
  const { repair_id } = start.data;
  const submit = (expected_round, base, labels) => call('repair_submit', { repair_id, expected_round, base, labels });
  const failure = await submit(1, 'current', ['axb', 'rule']);
  assert.equal(failure.data.checkpoint, 1);
  assert.equal(failure.data.work_used, 3);
  assert.equal(failure.data.failure.witness.hypothesis, 'h');
  assert.equal(failure.data.failure.witness.stack_index, 1);
  assert.deepEqual(failure.data.failure.witness.expected.tokens, ['t', 'a']);
  assert.deepEqual(failure.data.failure.witness.actual.tokens, ['t', 'b']);
  expectError(await submit(1, 'current', ['rule']), 'InvalidRepairRound');
  expectError(await submit(2, 'checkpoint', ['rule', 'target']), 'ForwardReference');
  assert.deepEqual((await call('repair_inspect', { repair_id })).data, failure.data);
  const candidate = await submit(2, 'checkpoint', ['rule']);
  assert.equal(candidate.data.state, 'candidate');
  assert.deepEqual(candidate.data.view.stack, [['t', 'c']]);
  assert.equal(candidate.data.work_used, 5);
  assert.equal(candidate.data.failure, null);
  const exported = await call('repair_export', { repair_id, new_label: 'candidate' });
  assert.equal(exported.status, 'ok');
  assert.equal(exported.outcome, null);
  assert.match(exported.data.text, /candidate \$p t c \$= axa rule \$\./);
  assert.equal((await call('repair_close', { repair_id })).status, 'ok');
  expectError(await call('repair_inspect', { repair_id }), 'UnknownRepair');
  child.stdin.end();
  assert.equal(await exited, 0);
});

test('a correct partial batch can be continued and an empty failed prefix offers no rewind', async () => {
  const call = await fromCore();
  const database_id = await load(call);
  const { repair_id } = (await call('repair_start', { database_id, target_label: 'target' })).data;
  const submit = (expected_round, base, labels) => call('repair_submit', { repair_id, expected_round, base, labels });
  const failure = await submit(1, 'current', ['rule']);
  assert.equal(failure.data.checkpoint, null);
  assert.deepEqual(failure.data.failure.witness, { required_stack_depth: 1, actual_stack_depth: 0 });
  expectError(await submit(2, 'checkpoint', ['axa', 'rule']), 'InvalidCheckpoint');
  assert.equal((await submit(2, 'current', ['axa', 'rule'])).data.state, 'candidate');

  const another = (await call('repair_start', { database_id, target_label: 'target' })).data.repair_id;
  await call('repair_submit', { repair_id: another, expected_round: 1, base: 'current', labels: ['axa'] });
  const continued = await call('repair_submit', { repair_id: another, expected_round: 2, base: 'current', labels: ['rule'] });
  assert.equal(continued.data.state, 'candidate');
  assert.equal(continued.data.work_used, 2);
});

test('repair refuses unaffordable replay without rewinding proof state', async () => {
  const call = await fromCore();
  const database_id = await load(call);
  const { repair_id } = (await call('repair_start', {
    database_id, target_label: 'target', initial_labels: Array(961).fill('axb'),
  })).data;
  const failed = await call('repair_submit', { repair_id, expected_round: 1, base: 'current', labels: ['axb', 'rule'] });
  assert.equal(failed.data.checkpoint, 961);
  assert.equal(failed.data.work_used, 963);
  const exhausted = await call('repair_submit', { repair_id, expected_round: 2, base: 'checkpoint', labels: ['rule'] });
  assert.equal(exhausted.data.state, 'exhausted');
  assert.equal(exhausted.data.stop_reason, 'work_limit');
  assert.deepEqual(exhausted.data.view, failed.data.view);
  assert.equal(exhausted.data.work_used, 963);
});

test('repair handles share the regular session cap and database lifecycle', async () => {
  const call = await fromCore();
  const other = await fromCore();
  const database_id = await load(call);
  const target = { database_id, target_label: 'target' };
  expectError(await call('repair_start', { ...target, initial_labels: ['rule'] }), 'StackUnderflow');
  const { repair_id } = (await call('repair_start', target)).data;
  expectError(await other('repair_inspect', { repair_id }), 'UnknownRepair');
  expectError(await call('unload_database', { database_id }), 'DatabaseInUse');
  for (let i = 0; i < 63; i++) assert.equal((await call('start', target)).status, 'ok');
  expectError(await call('start', target), 'ResourceLimit');
  expectError(await call('repair_start', target), 'ResourceLimit');
  assert.equal((await call('repair_close', { repair_id })).status, 'ok');
  const next = await call('repair_start', target);
  assert.equal(next.status, 'ok');
  assert.equal((await call('reset')).status, 'ok');
  expectError(await call('repair_inspect', { repair_id: next.data.repair_id }), 'UnknownRepair');
});

test('repair evidence clips tokens without changing older action diagnostics', async () => {
  const call = await fromCore();
  const longToken = 'a'.repeat(270);
  const wide = Array(67).fill(longToken).join(' ');
  const database_id = await load(call, `$c t ${longToken} b c $. axb $a t b $. ${'${'} h $e t ${wide} $. rule $a t c $. $} target $p t c $= ? $.`);
  const target = { database_id, target_label: 'target' };
  const { repair_id } = (await call('repair_start', target)).data;
  const failure = await call('repair_submit', { repair_id, expected_round: 1, base: 'current', labels: ['axb', 'rule'] });
  const expected = failure.data.failure.witness.expected;
  assert.equal(expected.token_count, 68);
  assert.equal(expected.tokens.length, 64);
  assert.equal(expected.tokens[1].length, 256);
  assert.equal(expected.truncated, true);
  const { session_id } = (await call('start', target)).data;
  assert.equal((await call('apply_label', { session_id, label: 'axb' })).status, 'ok');
  const old = await call('apply_label', { session_id, label: 'rule' });
  expectError(old, 'EssentialMismatch');
  assert.equal(Object.hasOwn(old.diagnostics[0], 'witness'), false);
});
