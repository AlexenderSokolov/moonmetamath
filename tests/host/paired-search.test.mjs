import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { mkdir, mkdtemp, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { createInterface } from 'node:readline';
import test from 'node:test';
import { coreClient } from '../../bin/host.mjs';
import { root } from '../../scripts/common.mjs';
import { verify } from '../../scripts/oracle.mjs';

const source = [
  '$c t a b c $. axa $a t a $. axb $a t b $.',
  '${ h $e t a $. keep $a t a $. rule $a t c $. $}',
  'target $p t c $= ? $. future $a t a $.',
].join(' ');

function data(response) {
  assert.equal(response.status, 'ok', JSON.stringify(response.diagnostics));
  return response.data;
}

function error(response, code) {
  assert.equal(response.status, 'error');
  assert.equal(response.diagnostics[0].code, code);
}

async function newCall() {
  const core = await coreClient();
  return (operation, fields) => core({ operation, ...fields });
}

async function start(call, { text = source, initial_labels = [], selection = 'progress', path_limit = 2 } = {}) {
  const { database_id } = data(await call('load', {
    entry: 'case.mm', sources: [{ source_id: 'case.mm', text }],
  }));
  const initial = data(await call('repair_start', {
    database_id, target_label: 'target', initial_labels, mode: 'paired_search', selection, path_limit,
  }));
  const { repair_id } = initial;
  const request = (operation, fields) => call(operation, { repair_id, ...fields });
  return {
    initial, request,
    round: (expected_round, candidates) => request('repair_try', { expected_round, candidates }),
    inspect: () => request('repair_inspect'),
    exportCandidate: () => request('repair_export', { new_label: 'verified-candidate' }),
  };
}

const move = (path_id, base, ...labels) => ({ path_id, base, labels });
const stack = path => path.current_stack.entries.map(entry => entry.tokens);

test('goal planning can finish from an existing mandatory stack, including a goal with extra entries', async () => {
  for (const example of [
    { text: '$c t p a c $. aa $a t a $. pp $a p a $. ${ $v x $. fx $f t x $. hp $e p x $. finish $a t c $. $} target $p t c $= ? $.',
      prefix: ['aa', 'pp'], rule: 'finish' },
    { text: '$c t a c $. aa $a t a $. cc $a t c $. ${ ea $e t a $. ec $e t c $. clean $a t c $. $} target $p t c $= ? $.',
      prefix: ['aa', 'cc'], rule: 'clean' },
  ]) {
    const session = await start(await newCall(), { text: example.text, initial_labels: example.prefix });
    const plan = data(await session.request('goal_plan'));
    assert.deepEqual(plan.candidates[0].labels, [example.rule]);
    assert.deepEqual(data(await session.inspect()), session.initial);
    const result = data(await session.round(1, plan.candidates));
    assert.equal(result.state, 'candidate');
    await acceptCandidate(session, [...example.prefix, example.rule]);
  }
});

test('goal planning includes a late exact rule and submits only one alias of a shared checkpoint', async () => {
  const filler = Array.from({ length: 4096 }, (_, i) => `fill${i} $a t a $.`).join(' ');
  const wide = await start(await newCall(), { text: `$c t a c $. ${filler} late $a t c $. target $p t c $= ? $.` });
  const exact = data(await wide.request('goal_plan'));
  assert.deepEqual(exact.candidates[0].labels, ['late']);
  assert.ok(exact.inspected_rules <= 4096);

  const text = '$c t a b c d $. aa $a t a $. bb $a t b $. dd $a t d $. ${ req $e t a $. finish $a t c $. $} target $p t c $= ? $.';
  const session = await start(await newCall(), { text });
  const root = session.initial.paths[0].path_id;
  const branched = data(await session.round(1, [move(root, 'current', 'bb', 'finish'), move(root, 'current', 'dd', 'finish')]));
  assert.equal(branched.paths.length, 2);
  assert.equal(branched.paths[0].checkpoint_base_id, branched.paths[1].checkpoint_base_id);
  const plan = data(await session.request('goal_plan'));
  assert.equal(plan.candidates.length, 1);
  assert.equal(plan.candidates[0].base, 'checkpoint');
  assert.equal(data(await session.round(2, plan.candidates)).state, 'candidate');
});

async function acceptCandidate(session, expectedLabels) {
  const candidate = data(await session.exportCandidate());
  assert.ok(candidate.text.includes(`verified-candidate $p t c $= ${expectedLabels.join(' ')} $.`));
  const parent = join(root, '..', '.work', 'moonmetamath-paired-search', 'host-fixtures');
  await mkdir(parent, { recursive: true });
  const directory = await mkdtemp(join(parent, 'checked-'));
  const file = join(directory, 'candidate.mm');
  await writeFile(file, candidate.text, { flag: 'wx' });
  const oracle = await verify(file, join(directory, 'oracle'), 'metamath-exe', { requireProof: true });
  assert.equal(oracle.status, 'valid', JSON.stringify(oracle));
}

test('paired JSONL tries both siblings after a finish and exports the first completed candidate', { timeout: 20000 }, async t => {
  const child = spawn(process.execPath, ['bin/moonmetamath.mjs', 'stdio'], { cwd: root, stdio: ['pipe', 'pipe', 'pipe'] });
  t.after(() => child.kill());
  const exited = new Promise(resolve => child.on('close', resolve));
  const lines = createInterface({ input: child.stdout })[Symbol.asyncIterator]();
  let request = 0;
  const call = async (operation, fields) => {
    child.stdin.write(JSON.stringify({ schema_version: 1, request_id: String(++request), operation, ...fields }) + '\n');
    return JSON.parse((await lines.next()).value);
  };
  const session = await start(call, { initial_labels: ['axa'] });
  const id = session.initial.paths[0].path_id;
  error(await session.round(1, [move(id, 'current', 'rule'), move(id, 'current', 'future')]), 'ForwardReference');
  error(await session.round(1, [move(id, 'current', 'rule'), move(id, 'current', 'rule', 'keep')]), 'InputError');
  assert.deepEqual(data(await session.inspect()), session.initial);
  const result = data(await session.round(1, [move(id, 'current', 'rule'), move(id, 'current', 'keep', 'rule')]));
  assert.equal(result.state, 'candidate');
  assert.equal(result.selected_candidate, 0);
  assert.equal(result.work_used, 4);
  assert.deepEqual(result.attempts.map(value => [value.status, value.attempted]), [['candidate', 1], ['candidate', 2]]);
  await acceptCandidate(session, ['axa', 'rule']);
  data(await session.request('repair_close'));
  error(await session.inspect(), 'UnknownRepair');
  child.stdin.end();
  assert.equal(await exited, 0);
});

test('ranking can retain the second path and replay each sibling from its own checkpoint', async () => {
  for (const path_limit of [1, 2]) {
    const session = await start(await newCall(), { path_limit });
    const rootPath = session.initial.paths[0].path_id;
    const first = data(await session.round(1, [move(rootPath, 'current', 'axb'), move(rootPath, 'current', 'axa', 'keep')]));
    assert.equal(first.selected_candidate, 0);
    assert.equal(first.paths.length, path_limit);
    const selected = first.paths[0].path_id;
    const sibling = first.attempts[1].result_path_id;
    if (path_limit === 1) {
      error(await session.round(2, [move(sibling, 'current', 'rule')]), 'UnknownRepairPath');
      const tried = data(await session.round(2, [move(selected, 'current', 'rule')]));
      assert.equal(tried.state, 'open');
      assert.equal(tried.attempts[0].failure.code, 'EssentialMismatch');
      continue;
    }
    error(await session.round(2, [move(rootPath, 'current', 'rule')]), 'UnknownRepairPath');
    const second = data(await session.round(2, [move(selected, 'current', 'axb'), move(sibling, 'current', 'keep')]));
    assert.deepEqual(second.paths.map(path => path.checkpoint), [1, 2]);
    assert.deepEqual(second.paths.map(stack), [[['t', 'b'], ['t', 'b']], [['t', 'a']]]);
    const [a, b] = second.paths;
    const result = data(await session.round(3, [move(a.path_id, 'checkpoint', 'rule'), move(b.path_id, 'checkpoint', 'rule')]));
    assert.equal(result.selected_candidate, 1);
    assert.equal(result.attempts[0].failure.witness.actual.tokens[1], 'b');
    assert.deepEqual(result.attempts.map(value => value.replay_calls), [1, 2]);
    assert.equal(result.work_used, 10);
    await acceptCandidate(session, ['axa', 'keep', 'rule']);
  }
});

test('one shared budget reserves the second attempt and never charges a skipped attempt', async () => {
  for (const repeat of [1021, 1022]) {
    const session = await start(await newCall(), { initial_labels: ['axa', ...Array(repeat).fill('keep')] });
    const id = session.initial.paths[0].path_id;
    const result = data(await session.round(1, [move(id, 'current', 'keep', 'keep'), move(id, 'current', 'rule')]));
    assert.equal(result.work_used, 1024);
    assert.equal(result.attempts[0].attempted, 1);
    assert.equal(result.attempts[0].status, 'work_limit');
    if (repeat === 1021) {
      assert.equal(result.selected_candidate, 1);
      assert.equal(result.attempts[1].status, 'candidate');
      assert.equal(result.attempts[1].attempted, 1);
    } else {
      assert.equal(result.state, 'exhausted');
      assert.equal(result.attempts[1].attempted, 0);
      assert.equal(result.attempts[1].skip_reason, 'work_limit');
    }
  }
});

test('different paths with the same replay prefix share a baseline and reject duplicate continuations atomically', async () => {
  const session = await start(await newCall());
  const id = session.initial.paths[0].path_id;
  const first = data(await session.round(1, [move(id, 'current', 'axb'), move(id, 'current', 'axa')]));
  const [left, right] = first.paths;
  assert.notEqual(left.current_base_id, right.current_base_id);
  assert.equal(left.checkpoint_base_id, right.checkpoint_base_id);
  error(await session.round(2, [
    move(left.path_id, 'checkpoint', 'axa'), move(right.path_id, 'checkpoint', 'axa', 'rule'),
  ]), 'InputError');
  assert.deepEqual(data(await session.inspect()), first);
  const second = data(await session.round(2, [
    move(left.path_id, 'checkpoint', 'axb'), move(right.path_id, 'checkpoint', 'axa', 'rule'),
  ]));
  assert.deepEqual(second.attempts.map(attempt => attempt.base_id), [left.checkpoint_base_id, right.checkpoint_base_id]);
  assert.equal(second.state, 'candidate');
  assert.equal(second.selected_candidate, 1);
});

test('when both candidates fail immediately the parent remains unchanged with the latest branch failure', async () => {
  const session = await start(await newCall());
  const rootPath = session.initial.paths[0].path_id;
  const result = data(await session.round(1, [move(rootPath, 'current', 'rule'), move(rootPath, 'current', 'keep')]));
  assert.equal(result.work_used, 2);
  assert.equal(result.selected_candidate, null);
  assert.deepEqual(result.attempts.map(value => [value.applied, value.failure.rule]), [[0, 'rule'], [0, 'keep']]);
  assert.deepEqual(stack(result.paths[0]), []);
  assert.equal(result.paths[0].failure.rule, 'keep');
  assert.equal(result.paths[0].failure_base, 'current');
  error(await session.round(2, [move(rootPath, 'current', 'axa')]), 'UnknownRepairPath');
  const next = data(await session.round(2, [move(result.paths[0].path_id, 'current', 'axa', 'keep')]));
  assert.equal(next.attempts[0].evidence_rule, 'keep');
  assert.equal(next.attempts[0].evidence, 'resolved');
});

test('evidence changes the ordering of two unfinished paths after checking the original mandatory hypothesis', async () => {
  for (const selection of ['progress', 'evidence']) {
    const session = await start(await newCall(), { selection, path_limit: 1 });
    const id = session.initial.paths[0].path_id;
    const first = data(await session.round(1, [move(id, 'current', 'axb', 'rule')]));
    const parent = first.paths[0];
    assert.equal(parent.failure.code, 'EssentialMismatch');
    const result = data(await session.round(2, [move(parent.path_id, 'current', 'axb'), move(parent.path_id, 'current', 'axa', 'rule')]));
    assert.equal(result.state, 'open');
    assert.deepEqual(result.attempts.map(value => value.evidence), ['not_attempted', 'resolved']);
    assert.equal(result.selected_candidate, selection === 'evidence' ? 1 : 0);
  }
});

test('compares every native witness family, including repeated failures and changed essential substitutions', async () => {
  const fixtures = [
    {
      text: source, expected: 'StackUnderflow', first: ['rule'], repeated: ['rule'], repair: ['axa', 'keep'],
      retry: ['axa', 'axb', 'rule'], outcome: 'other_failure',
    },
    {
      text: '$c t u a b c $. $v x $. tx $f t x $. av $a t a $. bad $a u b $. dup $a t x x $. target $p t c $= ? $.',
      expected: 'TypecodeMismatch', first: ['bad', 'dup'], repeated: ['dup'], repair: ['av', 'dup'],
    },
    {
      text: '$c t c $. $v x y $. tx $f t x $. ty $f t y $. ground $a t c $. ${ $d x y $. both $a t x y $. $} $d x y $. target $p t c $= ? $.',
      expected: 'DisjointViolation', first: ['tx', 'tx', 'both'], repeated: ['both'], repair: ['ty', 'both'],
      retry: ['ground', 'both'], outcome: 'different_instance',
    },
    {
      text: '$c t v w c d $. $v x $. tx $f t x $. av $a t v $. aw $a t w $. ${ h $e t x $. use $a t d $. $} target $p t c $= ? $.',
      expected: 'EssentialMismatch', first: ['av', 'aw', 'use'], repeated: ['use'], repair: ['av', 'av', 'use'],
      retry: ['aw', 'aw', 'use'], outcome: 'different_instance',
    },
  ];
  for (const fixture of fixtures) {
    const session = await start(await newCall(), { text: fixture.text, selection: 'evidence' });
    const id = session.initial.paths[0].path_id;
    const first = data(await session.round(1, [move(id, 'current', ...fixture.first)]));
    assert.equal(first.paths[0].failure.code, fixture.expected);
    const path = first.paths[0].path_id;
    const retry = data(await session.round(2, [move(path, 'current', ...fixture.repeated), move(path, 'current', ...fixture.repair)]));
    assert.equal(retry.attempts[0].evidence, 'repeated');
    assert.equal(retry.attempts[1].evidence, fixture.expected === 'StackUnderflow' ? 'not_attempted' : 'resolved');
    if (fixture.retry) {
      const alternative = await start(await newCall(), { text: fixture.text, selection: 'evidence' });
      const prior = data(await alternative.round(1, [move(alternative.initial.paths[0].path_id, 'current', ...fixture.first)]));
      const parent = prior.paths[0].path_id;
      const second = data(await alternative.round(2, [move(parent, 'current', ...fixture.retry)]));
      assert.equal(second.attempts[0].evidence, fixture.outcome);
    }
  }
  const underflow = await start(await newCall());
  const first = data(await underflow.round(1, [move(underflow.initial.paths[0].path_id, 'current', 'rule')]));
  const second = data(await underflow.round(2, [move(first.paths[0].path_id, 'current', 'axa', 'rule')]));
  assert.equal(second.attempts[0].evidence, 'resolved');
});

test('a clipped mandatory-hypothesis witness earns no evidence credit', async () => {
  const big = 'long'.repeat(70);
  const text = `$c t a b c ${big} $. seed $a t ${big} $. wrong $a t b $. ${'${'} h $e t ${big} $. rule $a t a $. $} target $p t c $= ? $.`;
  const session = await start(await newCall(), { text, selection: 'evidence' });
  const first = data(await session.round(1, [move(session.initial.paths[0].path_id, 'current', 'wrong', 'rule')]));
  assert.equal(first.attempts[0].failure.witness.expected.truncated, true);
  const second = data(await session.round(2, [move(first.paths[0].path_id, 'current', 'seed', 'rule')]));
  assert.equal(second.attempts[0].evidence, 'unavailable');
});
