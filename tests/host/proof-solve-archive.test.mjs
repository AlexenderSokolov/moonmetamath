import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdir, mkdtemp, readFile, readdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import test from 'node:test';
import { root } from '../../bin/host.mjs';
import { runPublishedSolve } from '../../bin/proof-solve.mjs';
import { getRecord } from '../../bin/repair-search-journal.mjs';
import { runArchivedSolve } from '../../bin/solve-archive.mjs';

const text = '$c t a c $. seed $a t a $. ${ h $e t a $. conclude $a t c $. $} target $p t c $= ? $.';
const bundle = { entry: 'solve.mm', sources: [{ source_id: 'solve.mm', text }] };
const target = 'target';

async function workDirectory() {
  const parent = join(root, 'artifacts', 'host-tests', 'standalone-solve');
  await mkdir(parent, { recursive: true });
  return mkdtemp(join(parent, 'check-'));
}

function command(...args) {
  const output = spawnSync(process.execPath, ['bin/ai-experiment.mjs', '--solve', ...args], {
    cwd: root, encoding: 'utf8', timeout: 15000,
  });
  assert.ifError(output.error);
  assert.equal(output.status, 0, output.stdout + output.stderr);
  return JSON.parse(output.stdout);
}

async function fakeCli(dir) {
  const cli = join(dir, 'model.mjs');
  const calls = join(dir, 'calls.txt');
  await writeFile(cli, `
    import { appendFileSync } from 'node:fs';
    for await (const chunk of process.stdin) void chunk;
    appendFileSync(${JSON.stringify(calls)}, 'call\\n');
    const response = { candidates: [{ base: 'current', labels: ['seed', 'conclude'] }] };
    for (const event of [
      { type: 'item.completed', item: { type: 'agent_message', text: JSON.stringify(response) } },
      { type: 'turn.completed', usage: { input_tokens: 9, output_tokens: 2 } },
    ]) console.log(JSON.stringify(event));
  `);
  return { cli, calls };
}

function stopAt(stage) {
  return name => { if (name === stage) throw new Error(`Stop at ${stage}`); };
}

test('standalone CLI archive rejudges its frozen source after the original file changes', { timeout: 25000 }, async () => {
  const dir = await workDirectory();
  const file = join(dir, 'solve.mm');
  const out = join(dir, 'run');
  const replay = join(dir, 'rejudge');
  await writeFile(file, text);
  const original = command(file, '--theorem', target, '--out', out, '--goal-directed');
  assert.equal(original.status, 'verified');
  const launch = await getRecord(join(out, 'launch.json'));
  assert.equal(launch.kind, 'proof-solve');
  assert.equal(launch.transport, 'offline');
  assert.equal(launch.export_label, original.export_label);
  assert.ok(launch.identity.files['dist/moonmetamath-core.mjs']);
  assert.equal((await getRecord(join(out, 'round-1/execution.json'))).planning.candidates[0].labels.at(-1), 'conclude');
  await writeFile(file, '$c replaced $.');
  assert.equal(command('--resume', out).oracle.inputSha256, original.oracle.inputSha256);
  const replayed = command('--rejudge', out, '--out', replay);
  assert.equal(replayed.status, 'verified');
  assert.equal(replayed.oracle.inputSha256, original.oracle.inputSha256);
  assert.deepEqual(await readFile(join(replay, 'candidate.mm')), await readFile(join(out, 'candidate.mm')));
});

test('a saved standalone model reply and C receipt resume without another call', { timeout: 25000 }, async () => {
  const dir = await workDirectory();
  const { cli, calls } = await fakeCli(dir);
  const out = join(dir, 'run');
  const replay = join(dir, 'rejudge');
  await assert.rejects(runPublishedSolve({ bundle, target, out, live: true, cli, checkpoint: stopAt('after_reply') }), /Stop at after_reply/);
  assert.equal(await readFile(calls, 'utf8'), 'call\n');
  await assert.rejects(runArchivedSolve(out, { checkpoint: stopAt('after_c') }), /Stop at after_c/);
  const stage = await getRecord(join(out, 'c-verdict.json'));
  assert.ok(stage);
  const original = await runArchivedSolve(out);
  assert.equal(original.status, 'verified');
  assert.deepEqual(await getRecord(join(out, 'c-verdict.json')), stage);
  assert.equal((await readdir(out)).filter(name => /^c-/.test(name) && name !== 'c-verdict.json').length, 1);
  const replayed = await runArchivedSolve(out, { out: replay, rejudge: true });
  assert.equal(replayed.status, 'verified');
  assert.equal(replayed.oracle.inputSha256, original.oracle.inputSha256);
  assert.equal(await readFile(calls, 'utf8'), 'call\n');
});

test('an archived dispatch without a reply records unknown completion without retrying', { timeout: 25000 }, async () => {
  const dir = await workDirectory();
  const { cli, calls } = await fakeCli(dir);
  const out = join(dir, 'run');
  await assert.rejects(runPublishedSolve({
    bundle, target, out, live: true, cli, checkpoint: stopAt('after_dispatch'),
  }), /Stop at after_dispatch/);
  await assert.rejects(runArchivedSolve(out, { out: join(dir, 'unfinalized'), rejudge: true }), /Resume the original solve run/);
  const otherCli = join(dir, 'other.mjs');
  await writeFile(otherCli, 'throw new Error("Must not run");');
  await assert.rejects(runArchivedSolve(out, { cli: otherCli }), /Changed archived model CLI/);
  const result = await runArchivedSolve(out, { cli });
  assert.equal(result.status, 'completion_unknown');
  assert.equal(result.executor_calls, 0);
  assert.equal((await getRecord(join(out, 'round-1/execution.json'))).usage, null);
  await assert.rejects(readFile(calls, 'utf8'), { code: 'ENOENT' });
  const replayed = await runArchivedSolve(out, { out: join(dir, 'rejudge'), rejudge: true });
  assert.deepEqual(replayed, result);
});

test('standalone CLI --rule-profile freezes profile in launch contract and survives resume and rejudge', { timeout: 25000 }, async () => {
  const dir = await workDirectory();
  const file = join(dir, 'solve.mm');
  const out = join(dir, 'run');
  const replay = join(dir, 'rejudge');
  await writeFile(file, text);
  const original = command(file, '--theorem', target, '--out', out, '--goal-directed', '--rule-profile', 'multi-typed-recent-8');
  assert.equal(original.status, 'verified');
  const launch = await getRecord(join(out, 'launch.json'));
  assert.equal(launch.rule_profile, 'multi-typed-recent-8');
  assert.equal(launch.contract.rule_profile, 'multi-typed-recent-8');
  assert.equal(command('--resume', out).oracle.inputSha256, original.oracle.inputSha256);
  const replayed = command('--rejudge', out, '--out', replay);
  assert.equal(replayed.status, 'verified');
  assert.equal(replayed.oracle.inputSha256, original.oracle.inputSha256);
  const bad = spawnSync(process.execPath, [
    'bin/ai-experiment.mjs', '--solve', file, '--theorem', target, '--out', join(dir, 'bad'), '--rule-profile', 'bogus',
  ], { cwd: root, encoding: 'utf8', timeout: 15000 });
  assert.notEqual(bad.status, 0);
  assert.match(bad.stderr, /Invalid witness rule profile/);
});
