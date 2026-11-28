import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { appendFile, copyFile, mkdir, mkdtemp, readFile, readdir, rename, stat, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import test from 'node:test';
import { pathToFileURL } from 'node:url';
import { root } from '../../bin/host.mjs';
import { hashBytes, getRecord } from '../../bin/repair-search-journal.mjs';
import { publishPairedRun } from '../../bin/paired-runtime.mjs';

const text = '$c t a b c $. axa $a t a $. axb $a t b $. axc $a t c $. goal $p t c $= ? $.\n';
const task = { id: 'fixture', source_id: 'fixture', source_sha256: hashBytes(text), target_label: 'goal',
  bundle: { entry: 'fixture.mm', sources: [{ source_id: 'fixture.mm', text }] } };

const fake = `
  import { appendFile } from 'node:fs/promises';
  const [url, cohortPath, out, log, stop, resume] = process.argv.slice(1);
  const { runPairedExperiment } = await import(url);
  const capture = async observation => {
    await appendFile(log, JSON.stringify(observation.paths.map(path => path.path_id)) + '\\n');
    const path_id = observation.paths[0].path_id;
    const reply = { first_candidate: { path_id, base: 'current', labels: ['axc'] },
      second_candidate: { path_id, base: 'current', labels: ['axb'] } };
    return { transport: 'official-codex-cli-chatgpt-auth', exit_code: 0, stderr: '', reason: null,
      stdout: [
        { type: 'item.completed', item: { type: 'agent_message', text: JSON.stringify(reply) } },
        { type: 'turn.completed', usage: { input_tokens: 12, cached_input_tokens: 10, output_tokens: 3 } },
      ].map(item => JSON.stringify(item)).join('\\n') };
  };
  await runPairedExperiment({ out, cohortPath: resume ? undefined : cohortPath, live: true, resume: Boolean(resume), capture,
    checkpoint: checkpoint => { if (checkpoint === stop) process.exit(73); } });
`;

function node(program, args) {
  return spawnSync(process.execPath, ['--input-type=module', '-e', program, ...args], {
    cwd: root, encoding: 'utf8', windowsHide: true, timeout: 30_000,
  });
}

test('staged launch retries a transient rename without publishing partial metadata', async () => {
  const { directory } = await fixture();
  const out = join(directory, 'run');
  const cohort = Buffer.from(JSON.stringify({ schema_version: 1, repeats: 1, tasks: [task] }));
  let moves = 0;
  await publishPairedRun(root, out, cohort, { kind: 'paired-solve-factorial' }, () => {}, async (staging, destination) => {
    assert.equal(destination, out);
    await assert.rejects(stat(out), { code: 'ENOENT' });
    if (++moves === 1) throw Object.assign(new Error('Temporary rename lock'), { code: 'EPERM' });
    await rename(staging, out);
  });
  assert.equal(moves, 2);
  assert.equal((await getRecord(join(out, 'launch.json'))).cohort_sha256, hashBytes(cohort));
});

async function readJson(path) { return JSON.parse(await readFile(path)); }

async function fixture() {
  const base = join(root, 'artifacts');
  await mkdir(base, { recursive: true });
  const directory = await mkdtemp(join(base, 'paired-experiment-host-'));
  const cohortPath = join(directory, 'cohort.json');
  await writeFile(cohortPath, JSON.stringify({ schema_version: 1, repeats: 1, tasks: [task] }), { flag: 'wx' });
  const out = join(directory, 'run');
  const log = join(directory, 'fake-calls.jsonl');
  const url = pathToFileURL(join(root, 'bin', 'paired-experiment.mjs')).href;
  const child = (stop, ...resume) => node(fake, [url, cohortPath, out, log, stop, ...resume]);
  return { child, directory, out, log };
}

test('paired runner shares the first dispatch, resumes each interruption and executes the sibling after proof completion', async t => {
  for (const stop of ['before_launch_publish', 'after_launch_publish', 'before_dispatch', 'after_dispatch', 'before_reply', 'after_reply', 'after_c']) {
    await t.test(stop, async () => {
      const { child, out, log } = await fixture();
      const interrupted = child(stop);
      assert.equal(interrupted.status, 73, interrupted.error?.message ?? interrupted.stderr);
      if (stop === 'before_launch_publish') await assert.rejects(stat(out), { code: 'ENOENT' });
      const resumed = stop === 'before_launch_publish' ? child('none') : child('none', 'resume');
      assert.equal(resumed.status, 0, resumed.error?.message ?? resumed.stderr);
      if (stop === 'after_dispatch') await assert.rejects(stat(log), { code: 'ENOENT' });
      else assert.equal((await readFile(log, 'utf8')).trim().split('\n').length, 1);
      const { rows } = await readJson(join(out, 'results.json'));
      const summary = await readJson(join(out, 'summary.json'));
      assert.equal(rows.length, 4);
      assert.equal(summary.source_model_dispatches, 1);
      assert.equal(summary.accounted_model_calls, 4);
      const unknown = ['after_dispatch', 'before_reply'].includes(stop);
      assert.equal(summary.source_dispatches_without_reply, Number(unknown));
      if (unknown) {
        assert.ok(rows.every(row => row.status === 'completion_unknown' && row.c_status === 'not_run'));
        assert.ok(rows.every(row => row.rounds[0].usage === null));
      } else {
        assert.ok(rows.every(row => row.status === 'verified' && row.c_status === 'valid'));
        assert.ok(rows.every(row => row.rounds[0].divergence.executed_divergence && row.executor_calls === 2));
        assert.equal(summary.actual_model_usage.noncached_input_tokens.total, 2);
      }
      if (stop === 'after_c') {
        const firstTrial = join(out, 'fixture', 'repeat-1', 'progress_one');
        assert.equal((await readdir(firstTrial)).filter(name => /^c-[a-f0-9-]{36}$/.test(name)).length, 1);
      }
      const launch = await getRecord(join(out, 'launch.json'));
      assert.equal(launch.identity.files['dist/moonmetamath-core.mjs'], hashBytes(await readFile(join(out, 'runner', 'dist', 'moonmetamath-core.mjs'))));
    });
  }
});

test('paired rejudge uses the archived host, MoonBit engine and C after the current runtime is removed from the path', async () => {
  const { child, directory, out } = await fixture();
  const initial = child('none');
  assert.equal(initial.status, 0, initial.error?.message ?? initial.stderr);
  const table = (await readFile(join(out, 'report.md'), 'utf8')).split('\n');
  const header = table.find(row => row.startsWith('| 组别 |'));
  const arm = table.find(row => row.startsWith('| progress_one |'));
  assert.equal(arm.split('|').length, header.split('|').length);
  const launcher = join(directory, 'different-checkout');
  for (const relative of ['bin/paired-runtime.mjs', 'bin/repair-search-journal.mjs', 'scripts/oracle.mjs', 'web/c-verdict.mjs']) {
    const file = join(launcher, relative);
    await mkdir(dirname(file), { recursive: true });
    await copyFile(join(root, relative), file);
  }
  const replay = `
    const [url, out, source] = process.argv.slice(1);
    const { runArchivedPaired } = await import(url);
    await runArchivedPaired(source, { out, replayFrom: source,
      capture: () => { throw new Error('Unexpected model dispatch during rejudge'); } });
  `;
  const url = pathToFileURL(join(launcher, 'bin', 'paired-runtime.mjs')).href;
  const rejudge = join(directory, 'review');
  const replayed = node(replay, [url, rejudge, out]);
  assert.equal(replayed.status, 0, replayed.error?.message ?? replayed.stderr);
  const summary = await readJson(join(rejudge, 'summary.json'));
  assert.equal(summary.current_model_dispatches, 0);
  assert.equal(summary.source_model_dispatches, 1);
  const originalRows = (await readJson(join(out, 'results.json'))).rows;
  const rows = (await readJson(join(rejudge, 'results.json'))).rows;
  assert.deepEqual(rows.map(row => [row.c_status, row.export_sha256]), originalRows.map(row => [row.c_status, row.export_sha256]));
  for (const row of rows) {
    const receipt = await readJson(join(rejudge, row.task_id, 'repeat-1', row.arm, row.oracle.directory, 'result.json'));
    assert.ok(receipt.command[0].startsWith(join(out, 'runner')));
  }
  await appendFile(join(out, 'runner', 'dist', 'moonmetamath-core.mjs'), '\n// changed archived engine\n');
  const rejected = node(replay, [url, join(directory, 'tampered'), out]);
  assert.notEqual(rejected.status, 0);
  assert.match(rejected.stderr, /Changed archived runtime file/);
});
