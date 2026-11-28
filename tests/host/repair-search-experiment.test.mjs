import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdir, mkdtemp, readFile, readdir, stat, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { createHash } from 'node:crypto';
import { pathToFileURL } from 'node:url';
import { coreClient, root } from '../../bin/host.mjs';
import { loadRepairTasks } from '../../bin/repair-tasks.mjs';
import { captureModel, runSearchExperiment } from '../../bin/repair-search-experiment.mjs';
import { observeSearchRepair, validateSearchRepairResponse } from '../../bin/ai-policy.mjs';
import { codexPolicy, decodeCodexReceipt } from '../../bin/ai-transport.mjs';
import { takeRun } from '../../bin/repair-search-journal.mjs';
import { classifyC } from '../../scripts/oracle.mjs';

async function workspace() {
  const parent = join(root, 'artifacts');
  await mkdir(parent, { recursive: true });
  return mkdtemp(join(parent, 'repair-search-host-'));
}

const childProgram = `
  import { appendFile, readFile } from 'node:fs/promises';
  const [url, cohortPath, out, log, stop, resume] = process.argv.slice(1);
  const { runSearchExperiment } = await import(url);
  const fixture = JSON.parse(await readFile(cohortPath));
  await runSearchExperiment({
    out, cohortPath: resume ? undefined : cohortPath, live: true, resume: Boolean(resume),
    checkpoint: stage => { if (stage === stop) process.exit(73); },
    capture: async ({ available_bases }) => {
      await appendFile(log, JSON.stringify(available_bases) + '\\n');
      const reply = { candidates: [fixture.tasks[0].answer] };
      return {
        transport: 'official-codex-cli-chatgpt-auth',
        exit_code: 0, stderr: '', reason: null,
        stdout: [
          {type: 'item.completed', item: {type: 'agent_message', text: JSON.stringify(reply)}},
          {type: 'turn.completed', usage: {input_tokens: 12, output_tokens: 3}}
        ].map(item => JSON.stringify(item)).join('\\n'),
      };
    },
  });
`;

async function controlledTrial(task, directory, stop) {
  const cohort = join(directory, 'case.json');
  await writeFile(cohort, JSON.stringify({ schema_version: 1, repeats: 1, tasks: [task] }), { flag: 'wx' });
  const url = pathToFileURL(join(root, 'bin', 'repair-search-experiment.mjs'));
  const out = join(directory, 'run');
  const log = join(directory, 'fake-model-calls.jsonl');
  const processArgs = ['--input-type=module', '-e', childProgram, url.href, cohort, out, log];
  function child(stage, ...flags) {
    return spawnSync(process.execPath, [...processArgs, stage, ...flags], {
      cwd: root, timeout: 20000, encoding: 'utf8', windowsHide: true,
    });
  }
  const first = child(stop);
  assert.equal(first.status, 73, first.error?.message ?? first.stderr);
  if (stop === 'before_launch_publish') {
    await assert.rejects(stat(out), { code: 'ENOENT' });
    await assert.rejects(stat(log), { code: 'ENOENT' });
  }
  const resumed = stop === 'before_launch_publish' ? child('none') : child('none', 'resume');
  assert.equal(resumed.status, 0, resumed.error?.message ?? resumed.stderr);
  const calls = (await readFile(log, 'utf8')).trim().split('\n');
  assert.equal(calls.length, 4);
  const { rows } = JSON.parse(await readFile(join(out, 'results.json')));
  return { out, rows };
}

test('search evaluation resumes an interrupted process without issuing an already dispatched model round', async t => {
  const request = await coreClient();
  const task = (await loadRepairTasks(request)).find(row => row.id === 'essential-rewind');
  for (const stop of ['before_launch_publish', 'after_launch_publish', 'before_dispatch', 'before_reply', 'after_reply', 'after_c']) {
    await t.test(stop, async () => {
      const directory = await workspace();
      const { out, rows } = await controlledTrial(task, directory, stop);
      assert.equal(rows.length, 4);
      const modelUnknown = stop === 'before_reply';
      assert.equal(rows[0].status, modelUnknown ? 'completion_unknown' : 'verified');
      assert.equal(rows[0].model_calls, 1);
      assert.deepEqual(rows[0].rounds[0].usage, modelUnknown ? null : { input_tokens: 12, output_tokens: 3 });
      assert.ok(rows.slice(1).every(row => row.status === 'verified'));
      const firstTrial = join(out, 'essential-rewind', 'repeat-1', 'baseline');
      if (stop === 'after_c') {
        assert.equal((await readdir(firstTrial)).filter(name => /^c-[a-f0-9-]{36}$/.test(name)).length, 1);
      }
      if (modelUnknown) {
        const summary = JSON.parse(await readFile(join(out, 'summary.json')));
        assert.equal(summary.arms.baseline.model_dispatches, 1);
        assert.equal(summary.arms.baseline.reported_model_durations, 0);
        const report = await readFile(join(out, 'report.md'), 'utf8');
        assert.match(report, /\| baseline \|[^\n]*\| — \(0\/1\) \|/);
        const rejudge = join(directory, 'rejudge');
        const replayed = await runSearchExperiment({
          out: rejudge, replayFrom: out,
          capture: () => { throw new Error('Rejudge must never call the model'); },
        });
        assert.equal(replayed.arms.baseline.status_counts.completion_unknown, 1);
        assert.equal(replayed.arms.combined.verified, 1);
        assert.equal(replayed.transport, 'rejudge');
        await assert.rejects(runSearchExperiment({ out: rejudge, resume: true, live: true }),
          /rejudge directories cannot be resumed/);
        const receipt = rows[1].oracle.directory;
        await writeFile(join(out, task.id, 'repeat-1', rows[1].arm, receipt, 'stdout.txt'), 'changed bytes');
        await assert.rejects(runSearchExperiment({ out: join(directory, 'rejudge-tampered'), replayFrom: out }),
          /Changed independent C receipt/);
      }
    });
  }
});

test('search response cannot use other labels or exceed trial capacity', () => {
  const stack = { depth: 0, start_index: 0, truncated: false, entries: [] };
  const observation = observeSearchRepair({
    view: { goal: ['t', 'a'], stack: [] }, current_stack: stack, checkpoint: 0, checkpoint_stack: stack,
    finish_reason: 'EmptyFinalStack',
  }, [{ label: 'ax', kind: '$a', conclusion: ['t', 'a'] }], { enhanced: true, candidate_limit: 1 });
  assert.deepEqual(observation.checkpoint_stack, stack);
  assert.equal(observation.finish_reason, 'EmptyFinalStack');
  const valid = { base: 'checkpoint', labels: ['ax'] };
  assert.doesNotThrow(() => validateSearchRepairResponse({ candidates: [valid] }, observation));
  for (const candidates of [
    [valid, valid],
    [{ base: 'current', labels: [] }],
    [{ base: 'current', labels: ['hidden'] }],
    [{ base: 'current', labels: Array(65).fill('ax') }],
  ]) assert.throws(() => validateSearchRepairResponse({ candidates }, observation));
});

test('an unselected failure stays attached to its executed candidate', async () => {
  const request = await coreClient();
  const text = '$c t a b c $. axa $a t a $. axb $a t b $. ${ ha $e t a $. rule $a t c $. $} goal $p t c $= ? $.';
  const { data: { database_id } } = request({ operation: 'load', entry: 'case.mm', sources: [{ source_id: 'case.mm', text }] });
  request({ operation: 'verify', database_id });
  const { data: { repair_id } } = request({ operation: 'repair_start', mode: 'search', database_id, target_label: 'goal' });
  const candidates = [{ base: 'current', labels: ['axa'] }, { base: 'current', labels: ['axb', 'rule', 'axa'] }];
  const { data: state } = request({ operation: 'repair_try', repair_id, expected_round: 1, candidates });
  assert.equal(state.selected_candidate, 0);
  const view = observeSearchRepair(state, [], { enhanced: true, candidate_limit: 2 }, candidates);
  assert.deepEqual(view.stack, [['t', 'a']]);
  assert.deepEqual(view.feedback, []);
  assert.deepEqual(view.previous_attempts.map(a => [a.selected, a.executed_labels, a.failure?.actual?.tokens]), [
    [true, ['axa'], undefined], [false, ['axb', 'rule'], ['t', 'b']],
  ]);
  assert.deepEqual(view.stack_entries, [{ token_count: 2, truncated: false }]);
});

test('offline factorial exposes both interventions and C accepts the completed second candidate', async () => {
  const request = await coreClient();
  const task = (await loadRepairTasks(request)).find(row => row.id === 'essential-rewind');
  task.offline_rounds = [[{ base: 'current', labels: task.answer.labels }, task.answer]];
  const directory = await workspace();
  const cohortPath = join(directory, 'case.json');
  await writeFile(cohortPath, JSON.stringify({ schema_version: 1, repeats: 1, tasks: [task] }), { flag: 'wx' });
  const out = join(directory, 'run');
  const summary = await runSearchExperiment({ out, cohortPath });
  assert.equal(summary.arms.baseline.verified, 0);
  assert.equal(summary.arms.feedback.verified, 0);
  assert.equal(summary.arms.candidates.verified, 1);
  assert.equal(summary.arms.combined.verified, 1);
  const { rows } = JSON.parse(await readFile(join(out, 'results.json')));
  const selected = rows.find(row => row.arm === 'combined').rounds[0];
  assert.equal(selected.result.selected_candidate, 1);
  assert.equal(selected.result.attempts[0].finish_reason, 'ExtraFinalStack');
  assert.equal(selected.result.attempts[1].status, 'candidate');
  assert.ok(selected.observation.checkpoint_stack);
  assert.equal(rows.find(row => row.arm === 'baseline').rounds[0].observation.checkpoint_stack, undefined);
  const release = await takeRun(out);
  try {
    await assert.rejects(runSearchExperiment({ out, resume: true }), /active writer/);
  } finally {
    await release();
  }
});

test('frozen HOL eqtri requires the second candidate and a follow-up round, with C and strict replay', async () => {
  const task = JSON.parse(await readFile(join(root, 'examples/repair/hol-eqtri-multiround.json')));
  const hol = await readFile(join(root, 'tests/fixtures/upstream/set-mm/hol.mm'));
  assert.equal(createHash('sha256').update(hol).digest('hex'), task.reference.sha256);
  const request = await coreClient();
  const { data: { database_id } } = request({ operation: 'load', entry: 'hol.mm', sources: [{ source_id: 'hol.mm', text: hol.toString('latin1') }] });
  assert.equal(request({ operation: 'verify', database_id }).outcome, 'valid');
  const { data: bundle } = request({ operation: 'create_goal', database_id, context_label: task.reference.theorem,
    new_label: task.target_label, goal: task.goal });
  task.bundle = { entry: bundle.entry, sources: bundle.sources };
  const directory = await workspace();
  const cohortPath = join(directory, 'cohort.json');
  await writeFile(cohortPath, JSON.stringify({ schema_version: 1, repeats: 1, tasks: [task] }), { flag: 'wx' });
  const out = join(directory, 'run');
  const summary = await runSearchExperiment({ out, cohortPath });
  assert.equal(summary.arms.baseline.verified, 0);
  assert.equal(summary.arms.combined.verified, 1);
  const { rows } = JSON.parse(await readFile(join(out, 'results.json')));
  const row = rows.find(row => row.arm === 'combined');
  assert.equal(row.rounds.length, 2);
  assert.equal(row.rounds[0].result.attempts[0].status, 'failed');
  assert.equal(row.rounds[0].result.selected_candidate, 1);
  assert.ok(row.rounds[0].result.attempts.every(a => a.attempted > 0));
  assert.equal(row.rounds[1].observation.previous_attempts[1].selected, true);
  assert.equal(row.rounds[1].result.state, 'candidate');
  assert.equal(row.oracle.status, 'valid');
  const rejudge = join(directory, 'rejudge');
  const replayed = await runSearchExperiment({ out: rejudge, replayFrom: out });
  assert.deepEqual(replayed.arms, summary.arms);
});

test('Codex transport can preserve a malformed model reply and visible usage before parsing it', async () => {
  const directory = await workspace();
  const cli = join(directory, 'test-codex.cjs');
  await writeFile(cli, `
    process.stdin.resume();
    process.stdin.on('end', () => {
      for (const event of [
        { type: 'item.completed', item: { type: 'reasoning', text: 'reasoning-marker' } },
        { type: 'item.completed', item: { type: 'agent_message', text: 'reply-with-bad-json' } },
        { type: 'turn.completed', usage: { input_tokens: 9, output_tokens: 4 } },
      ]) console.log(JSON.stringify(event));
    });`, { flag: 'wx' });
  const receipt = await codexPolicy({ cli, captureReceipt: true })({});
  assert.doesNotMatch(receipt.stdout, /reasoning-marker/);
  assert.match(receipt.stdout, /reply-with-bad-json/);
  assert.match(receipt.stdout, /"input_tokens":9/);
  assert.throws(() => decodeCodexReceipt(receipt), SyntaxError);
});

test('a model transport that ignores abort cannot hold the search runner indefinitely', async () => {
  let signalled;
  const stubborn = (_view, { signal }) => {
    signal.addEventListener('abort', () => { signalled = true; });
    return new Promise(() => {});
  };
  await assert.rejects(captureModel(stubborn, {}, 10), { code: 'MODEL_TEARDOWN_UNCONFIRMED', workerPid: process.pid });
  assert.equal(signalled, true);
});

test('a search candidate requires real proof completion while empty databases remain valid for the ordinary C adapter', () => {
  const empty = 'MM> verify proof *\nNo $p statements were found\n';
  const completed = 'MM> verify proof *\nAll proofs in the database were verified in 0.00 s.\n';
  const vacuous = `The source has 2 statements; 1 are $a and 0 are $p.\n${completed}`;
  const full = `The source has 3 statements; 1 are $a and 1 are $p.\n${completed}`;
  assert.equal(classifyC(empty, '', 0).status, 'valid');
  assert.equal(classifyC(empty, '', 0, null, { requireProof: true }).status, 'error');
  assert.equal(classifyC(vacuous, '', 0, null, { requireProof: true }).status, 'incomplete');
  assert.equal(classifyC(full, '', 0, null, { requireProof: true }).status, 'valid');
});
