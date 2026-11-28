import assert from 'node:assert/strict';
import { spawn, spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { createInterface } from 'node:readline';
import test from 'node:test';
import { root } from '../../bin/host.mjs';
import { verify } from '../../scripts/oracle.mjs';
import { validateRepairPlan } from '../../bin/actions.mjs';

const source = '$c t a b c $. axa $a t a $. axb $a t b $. ${ h $e t a $. rule $a t c $. $} target $p t c $= ? $.';
const plan = {
  schema_version: 1,
  initial_labels: [],
  rounds: [
    { candidates: [{ base: 'current', labels: ['axb', 'rule'] }] },
    { candidates: [
      { base: 'current', labels: ['axa', 'rule'] },
      { base: 'checkpoint', labels: ['axa', 'rule'] },
    ] },
  ],
};

function prepare() {
  const artifacts = join(root, 'artifacts');
  mkdirSync(artifacts, { recursive: true });
  const dir = mkdtempSync(join(artifacts, 'repair-cli-'));
  const file = join(dir, 'case.mm');
  const actions = join(dir, 'plan.json');
  const out = join(dir, 'cli.mm');
  writeFileSync(file, source);
  writeFileSync(actions, JSON.stringify(plan));
  function repair(...extra) {
    const run = spawnSync(process.execPath, [
      'bin/moonmetamath.mjs', 'repair', file, '--theorem', 'target',
      '--actions', actions, '--export', out, '--new-label', 'repair-candidate', ...extra,
    ], { cwd: root, encoding: 'utf8', timeout: 15000 });
    assert.ifError(run.error);
    return { ...run, response: JSON.parse(run.stdout) };
  }
  return { dir, actions, out, repair };
}

function openStdio(t) {
  const child = spawn(process.execPath, ['bin/moonmetamath.mjs', 'stdio'], {
    cwd: root, stdio: ['pipe', 'pipe', 'pipe'],
  });
  t.after(() => child.kill());
  const exited = new Promise(resolve => child.once('close', resolve));
  const responses = createInterface({ input: child.stdout })[Symbol.asyncIterator]();
  let serial = 0;
  async function call(operation, fields) {
    child.stdin.write(JSON.stringify({ schema_version: 1, request_id: String(++serial), operation, ...fields }) + '\n');
    const { value } = await responses.next();
    const response = JSON.parse(value);
    assert.equal(response.status, 'ok', value);
    return response.data;
  }
  return { call, async close() { child.stdin.end(); assert.equal(await exited, 0); } };
}

test('file CLI and real JSONL export identical repaired bytes accepted by Metamath C', { timeout: 20000 }, async t => {
  const paths = prepare();
  const result = paths.repair();
  assert.equal(result.status, 0, result.stdout + result.stderr);
  assert.equal(result.response.outcome, 'candidate');
  const { repair, text } = result.response.data;
  assert.equal(repair.selected_candidate, 1);
  assert.equal(repair.attempts[0].finish_reason, 'ExtraFinalStack');
  assert.match(text, /repair-candidate \$p t c \$= axa rule \$\./);
  assert.deepEqual(readFileSync(paths.out), Buffer.from(text, 'ascii'));

  const { call, close } = openStdio(t);
  const { database_id } = await call('load', { entry: 'case.mm', sources: [{ source_id: 'case.mm', text: source }] });
  await call('verify', { database_id });
  let state = await call('repair_start', { database_id, target_label: 'target', mode: 'search', initial_labels: [] });
  const { repair_id } = state;
  for (const round of plan.rounds) {
    state = await call('repair_try', { repair_id, expected_round: state.next_round, ...round });
  }
  assert.equal(state.work_used, repair.work_used);
  assert.deepEqual(state.view.stack, repair.view.stack);
  assert.equal((await call('repair_export', { repair_id, new_label: 'repair-candidate' })).text, text);
  await call('repair_close', { repair_id });
  await close();
  const oracle = await verify(paths.out, join(paths.dir, 'independent'));
  assert.equal(oracle.status, 'valid', JSON.stringify(oracle));

  const overwrite = paths.repair();
  assert.equal(overwrite.status, 3, overwrite.stdout + overwrite.stderr);
  assert.deepEqual(readFileSync(paths.out), Buffer.from(text, 'ascii'));
});

test('file repair validates the whole planned request and leaves incomplete output unwritten', () => {
  const paths = prepare();
  writeFileSync(paths.actions, JSON.stringify({
    rounds: [
      { candidates: [{ base: 'current', labels: ['axa', 'rule'] }] },
      { candidates: [{ base: 'current', labels: ['rule'], repair_id: 'foreign' }] },
    ],
  }));
  const malformed = paths.repair();
  assert.equal(malformed.status, 2, malformed.stdout + malformed.stderr);
  assert.equal(malformed.response.diagnostics[0].code, 'INPUT_ERROR');
  assert.equal(existsSync(paths.out), false);

  writeFileSync(paths.actions, JSON.stringify({ rounds: plan.rounds.slice(0, 1) }));
  const incomplete = paths.repair();
  assert.equal(incomplete.status, 4, incomplete.stdout + incomplete.stderr);
  assert.equal(incomplete.response.outcome, 'incomplete');
  assert.equal(incomplete.response.data.repair.attempts[0].failure.code, 'EssentialMismatch');
  assert.equal(existsSync(paths.out), false);
});

test('file repair distinguishes exhausted candidates from available incomplete paths', () => {
  const { actions, out, repair } = prepare();
  const limited = { initial_labels: ['axa'], rounds: [{ candidates: [{ base: 'current', labels: ['rule'] }] }] };
  writeFileSync(actions, JSON.stringify(limited));
  const exhausted = repair('--max-operations', '1');
  assert.equal(exhausted.response.data.repair.attempts[0].failure.code, 'ResourceLimit');
  assert.equal(exhausted.response.outcome, 'resource_limit');
  assert.equal(exhausted.status, 5);
  assert.equal(existsSync(out), false);

  writeFileSync(actions, JSON.stringify({ rounds: [{ candidates: [
    { base: 'current', labels: ['axa', 'rule'] }, { base: 'current', labels: ['axb'] },
  ] }] }));
  const mixed = repair('--max-operations', '1');
  assert.deepEqual(mixed.response.data.repair.attempts.map(row => row.status), ['resource_limit', 'incomplete']);
  assert.equal(mixed.status, 4);
  writeFileSync(actions, JSON.stringify(limited));
  assert.equal(repair('--max-operations', '2').status, 0);
});

test('paired plan preserves the legacy shape and rejects mixed configuration or path fields', () => {
  assert.deepEqual(validateRepairPlan({ rounds: [] }).options, { mode: 'search' });
  assert.deepEqual(validateRepairPlan({ mode: 'paired_search', rounds: [] }).options,
    { mode: 'paired_search', selection: 'progress', path_limit: 2 });
  for (const choices of [
    { selection: 'progress' },
    { path_limit: 2 },
    { mode: 'paired_search', selection: 'none' },
    { mode: 'paired_search', path_limit: '2' },
  ]) assert.throws(() => validateRepairPlan({ ...choices, rounds: [] }));
  const round = { candidates: [{ base: 'current', labels: ['axa'] }] };
  assert.throws(() => validateRepairPlan({ mode: 'paired_search', rounds: [round] }), /path_id/);
  round.candidates[0].path_id = 'p0';
  assert.throws(() => validateRepairPlan({ rounds: [round] }), /base/);
});

test('the frozen paired file plan and stdio both export the completed held path', { timeout: 20000 }, async t => {
  const base = join(root, 'examples', 'repair');
  const actions = join(base, 'paired-plan.json');
  const sourceId = 'paired-workbench.mm';
  const file = join(base, sourceId);
  const frozen = JSON.parse(readFileSync(actions, 'utf8'));
  const { mode, selection, path_limit, initial_labels, rounds } = frozen;
  const parent = join(root, '..', '.work', 'moonmetamath-guided-20261128', 'paired-product');
  mkdirSync(parent, { recursive: true });
  const dir = mkdtempSync(join(parent, 'file-wire-'));
  const output = join(dir, 'cli.mm');
  const new_label = 'paired-workbench-result';
  const run = spawnSync(process.execPath, [
    'bin/moonmetamath.mjs', 'repair', file, '--theorem', 'target',
    '--actions', actions, '--export', output, '--new-label', new_label,
  ], { cwd: root, encoding: 'utf8', timeout: 15000 });
  assert.ifError(run.error);
  assert.equal(run.status, 0, run.stdout + run.stderr);
  const cli = JSON.parse(run.stdout);
  assert.equal(cli.outcome, 'candidate');
  assert.equal(cli.data.repair.mode, mode);
  assert.equal(cli.data.repair.work_used, 8);
  assert.equal(cli.data.repair.selected_candidate, 1);

  const { call, close } = openStdio(t);
  const text = readFileSync(file, 'ascii');
  const { database_id } = await call('load', { entry: sourceId, sources: [{ source_id: sourceId, text }] });
  await call('verify', { database_id });
  let state = await call('repair_start', { database_id, target_label: 'target', mode, selection, path_limit, initial_labels });
  const { repair_id } = state;
  for (const [index, round] of rounds.entries()) {
    state = await call('repair_try', { repair_id, expected_round: state.next_round, ...round });
    if (index === 1) {
      const held = state.paths.find(path => path.retained_from_path_id === 'p1-1');
      assert.equal(held?.failure.rule, 'need-b');
      assert.equal(held?.path_id, 'p2-hold-1');
    }
  }
  assert.equal(state.state, 'candidate');
  assert.equal(state.attempts[0].replay_calls, 1);
  assert.equal(state.attempts[1].path_id, 'p2-hold-1');
  assert.equal(state.attempts[1].evidence_rule, 'need-b');
  const exported = await call('repair_export', { repair_id, new_label });
  const jsonlFile = join(dir, 'stdio.mm');
  writeFileSync(jsonlFile, exported.text, { flag: 'wx', encoding: 'ascii' });
  await call('repair_close', { repair_id });
  await close();
  assert.match(exported.text, /paired-workbench-result \$p t c \$= axa keep rule \$\./);
  assert.deepEqual(readFileSync(output), readFileSync(jsonlFile));
  for (const [name, candidate] of [['file', output], ['stdio', jsonlFile]]) {
    const oracle = await verify(candidate, join(dir, `c-${name}`), 'metamath-exe', { requireProof: true });
    assert.equal(oracle.status, 'valid', JSON.stringify(oracle));
  }
});
