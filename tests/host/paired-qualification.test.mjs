import assert from 'node:assert/strict';
import { mkdir, mkdtemp, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import test from 'node:test';
import { root } from '../../bin/host.mjs';
import { runPairedExperiment, studyQualification, witnessContextRules } from '../../bin/paired-experiment.mjs';
import { pairedReport } from '../../bin/paired-report.mjs';
import { hashBytes } from '../../bin/repair-search-journal.mjs';

const text = '$c t a b c $. axa $a t a $. axb $a t b $. ${ h1 $e t a $. h2 $e t a $. rule $a t c $. $} goal $p t c $= ? $.\n';
const task = { source_id: 'hol', source_sha256: hashBytes(text), target_label: 'goal',
  bundle: { entry: 'fixture.mm', sources: [{ source_id: 'fixture.mm', text }] },
  witness: { initial_labels: ['axb'], labels: ['rule'], code: 'StackUnderflow' } };

async function panel(study, repetitions, size, specimen = task, witness_policy, rule_profile) {
  const base = join(root, 'artifacts', 'host-tests', 'qualification');
  await mkdir(base, { recursive: true });
  const dir = await mkdtemp(join(base, 'qualification-'));
  const cohortPath = join(dir, 'cohort.json');
  const tasks = Array.from({ length: size }, (_, index) => ({ ...specimen, id: `fixture-${index}` }));
  await writeFile(cohortPath, JSON.stringify({ schema_version: 1, study, repeats: repetitions, tasks, witness_policy, rule_profile }), { flag: 'wx' });
  return { dir, cohortPath };
}

test('focused witness pilot requires the exact rule in the second candidate and records native reach', async () => {
  const { dir, cohortPath } = await panel('witness-pilot', 1, 6, task, 'focused-v1', 'foundations-24');
  const out = join(dir, 'run');
  let calls = 0;
  const result = await runPairedExperiment({ out, cohortPath, live: true, capture: async observation => {
    const path = observation.paths[0];
    if (path.failure) {
      assert.deepEqual(observation.retry_requirement, { path_id: path.path_id, rule: 'rule', code: 'StackUnderflow' });
    } else {
      assert.equal(observation.retry_requirement, undefined);
    }
    const make = label => ({ path_id: path.path_id, base: 'current', labels: [label] });
    calls++;
    if (calls === 1) return reply({ first_candidate: make('rule'), second_candidate: make('axa') });
    return reply({ first_candidate: make('axb'), second_candidate: make('rule') });
  } });
  const { rows, declaration } = JSON.parse(await readFile(join(out, 'results.json')));
  assert.equal(declaration.rule_profile, 'foundations-24');
  const rejected = rows.filter(row => row.task_id === 'fixture-0');
  assert.equal(rejected.length, 4);
  assert.ok(rejected.every(row => row.rounds[0].status === 'invalid_batch' && !row.rounds[0].result));
  const accepted = rows.find(row => row.task_id === 'fixture-1');
  assert.deepEqual(accepted.rounds[0].retry_attempts.map(({ reached, outcome }) => [reached, outcome]),
    [[false, 'not_attempted'], [true, 'repeated']]);
  assert.equal(result.current_model_dispatches, 26);
  const review = await runPairedExperiment({ out: join(dir, 'review'), replayFrom: out });
  assert.equal(review.current_model_dispatches, 0);
});

test('foundations use bounded declaration-order pages with no reference labels', async () => {
  const definitions = (type, prefix) => Array.from({ length: 27 }, (_, index) =>
    ({ label: prefix + index, kind: index % 2 ? '$a' : '$p', conclusion: [type, 'x'] }));
  const goal = definitions('|-', 'judgement-');
  const syntax = definitions('wff', 'syntax-');
  const calls = [];
  const opened = {
    goal: ['|-', 'x'],
    async rulesPage(fields) {
      calls.push(fields);
      return { rules: fields.typecode ? [{ kind: '$e' }, ...goal] : [{ kind: '$f' }, ...goal, ...syntax] };
    },
  };
  assert.deepEqual(await witnessContextRules(opened), []);
  assert.deepEqual(calls, []);
  assert.deepEqual(await witnessContextRules(opened, 'foundations-24'),
    [...goal.slice(0, 24), ...syntax.slice(0, 24)].map(rule => rule.label));
  assert.deepEqual(calls, [{ typecode: '|-', offset: 0, limit: 96 }, { offset: 0, limit: 96 }]);
});

test('typed foundations recover the sole active syntax type beyond the global page', async () => {
  const queries = [];
  const rule = (label, type) => ({ label, kind: '$a', conclusion: [type, 'x'] });
  const opened = {
    goal: ['|-', 'x'],
    initial: { view: { active_hypotheses: [{ expression: ['wff', 'x'] }, { expression: ['|-', 'x'] }] } },
    async rulesPage(page) {
      queries.push(page);
      return { rules: page.typecode === 'wff' ? [rule('construct', 'wff')] : [rule('premise', '|-')] };
    },
  };
  assert.deepEqual(await witnessContextRules(opened, 'foundations-24'), ['premise']);
  assert.deepEqual(await witnessContextRules(opened, 'typed-foundations-24'), ['premise', 'construct']);
  assert.deepEqual(queries.at(-1), { typecode: 'wff', offset: 0, limit: 96 });
  opened.initial.view.active_hypotheses.push({ expression: ['type', 'a'] });
  assert.deepEqual(await witnessContextRules(opened, 'typed-foundations-24'), ['premise']);
  assert.deepEqual(queries.at(-1), { offset: 0, limit: 96 });
});

test('recent profile keeps foundations and at most eight trailing visible assertions', async () => {
  const queries = [];
  const proof = number => ({ label: `proof-${number}`, kind: '$p', conclusion: ['|-', 'x'] });
  const opened = {
    goal: ['|-', 'x'],
    initial: { view: { active_hypotheses: [{ expression: ['wff', 'x'] }] } },
    async rulesPage(page) {
      queries.push(page);
      if (page.typecode === 'wff') return { rules: [{ label: 'syntax', kind: '$a', conclusion: ['wff', 'x'] }] };
      if (page.offset === 96) return { total: 120, rules: Array.from({ length: 24 }, (_, i) => proof(96 + i)) };
      return { total: 120, rules: Array.from({ length: 96 }, (_, i) => proof(i)) };
    },
  };
  assert.deepEqual(await witnessContextRules(opened, 'typed-recent-8'), [
    ...Array.from({ length: 24 }, (_, i) => `proof-${i}`),
    'syntax', ...Array.from({ length: 8 }, (_, i) => `proof-${112 + i}`),
  ]);
  assert.deepEqual(queries.at(-1), { typecode: '|-', offset: 96, limit: 24 });
});

function reply(value) {
  return { transport: 'official-codex-cli-chatgpt-auth', exit_code: 0, stderr: '', reason: null,
    stdout: [{ type: 'item.completed', item: { type: 'agent_message', text: JSON.stringify(value) } },
      { type: 'turn.completed', usage: { input_tokens: 10, cached_input_tokens: 2, output_tokens: 3 } }]
      .map(event => JSON.stringify(event)).join('\n') };
}

test('witness pilot seeds native failures and bills one shared first dispatch per theorem', async () => {
  const { dir, cohortPath } = await panel('witness-pilot', 1, 6);
  const out = join(dir, 'run');
  let calls = 0;
  const summary = await runPairedExperiment({ out, cohortPath, live: true, capture: async observation => {
    calls++;
    const path = observation.paths[0];
    if (path.path_id.startsWith('p1-')) {
      assert.equal(path.current_stack.depth, 1);
      assert.equal(path.failure.code, 'StackUnderflow');
    }
    const make = label => ({ path_id: path.path_id, base: 'current', labels: [label] });
    return reply({ first_candidate: make('axb'), second_candidate: make('rule') });
  } });
  assert.equal(calls, 30);
  assert.equal(summary.recorded_attempts, 24);
  assert.equal(summary.current_model_dispatches, 30);
  assert.equal(summary.qualification.passed, false);
  assert.equal(summary.accounted_model_calls, 48);
  const { rows } = JSON.parse(await readFile(join(out, 'results.json')));
  assert.ok(rows.every(row => row.seed.work_used === 2 && row.seed.attempts[0].failure.code === 'StackUnderflow' &&
    row.rounds.length === 2 && row.rounds[0].result.attempts.every(attempt => attempt.attempted === 1)));
  const review = await runPairedExperiment({ out: join(dir, 'review'), replayFrom: out });
  assert.equal(review.current_model_dispatches, 0);
  assert.deepEqual(review.qualification, summary.qualification);
});

test('formal live witness run requires both accepted pilot runs before any dispatch', async () => {
  const { dir, cohortPath } = await panel('witness-factorial', 3, 12);
  const out = join(dir, 'run');
  let calls = 0;
  await assert.rejects(runPairedExperiment({ out, cohortPath, live: true, capture: async () => { calls++; } }),
    /Missing passed guided-qualification/);
  assert.equal(calls, 0);
  await assert.rejects(readFile(join(out, 'launch.json')), { code: 'ENOENT' });
});

test('guided rule requests consume a model call and keep the native round open until a submission', async () => {
  const { witness, ...cold } = task;
  const { dir, cohortPath } = await panel('guided-qualification', 1, 8, cold);
  const out = join(dir, 'run');
  const guidedObservations = [];
  const result = await runPairedExperiment({ out, cohortPath, live: true, capture: async (observation) => {
    const path = observation.paths[0];
    const make = label => ({ path_id: path.path_id, base: 'current', labels: [label] });
    const proposal = { first_candidate: make('rule'), second_candidate: make('axb') };
    if (!Object.hasOwn(observation, 'goal_options')) return reply(proposal);
    guidedObservations.push(observation);
    if (guidedObservations.length % 3 === 1) {
      return reply({ action: 'request_rules', request_rules: ['axa'], first_candidate: null, second_candidate: null });
    }
    return reply({ action: 'submit', request_rules: [], ...proposal });
  } });
  const { rows } = JSON.parse(await readFile(join(out, 'results.json')));
  assert.equal(guidedObservations.length, 24);
  assert.equal(result.current_model_dispatches, 48);
  for (const row of rows.filter(item => item.arm === 'guided')) {
    assert.equal(row.rounds[0].status, 'requested_rules');
    assert.equal(row.rounds[0].round, row.rounds[1].round);
    assert.equal(row.rounds[1].model_call, 2);
    assert.ok(row.rounds[1].observation.available_rules.some(rule => rule.label === 'axa'));
  }
  const review = await runPairedExperiment({ out: join(dir, 'review'), replayFrom: out });
  assert.equal(review.current_model_dispatches, 0);
});

test('qualification requires corpus coverage and does not count a transport failure as a baseline loss', () => {
  const baseline = Array.from({ length: 8 }, (_, index) => ({ task_id: `case-${index}`, arm: 'baseline',
    source_id: index < 4 ? 'hol' : 'nf', status: 'transport_error', c_status: 'not_run' }));
  const guided = baseline.map((row, index) => ({ ...row, arm: 'guided',
    status: index % 4 === 0 ? 'verified' : 'not_completed', c_status: index % 4 === 0 ? 'valid' : 'not_run' }));
  const known = studyQualification('guided-qualification', [...baseline, ...guided]);
  assert.equal(known.proof_successes, 2);
  assert.equal(known.wins, 0);
  assert.equal(known.passed, false);
  baseline[0].status = 'not_completed';
  assert.equal(studyQualification('guided-qualification', [...baseline, ...guided]).passed, true);
});

test('witness qualification counts distinct secondary bases, not checkpoint aliases', () => {
  const rows = Array.from({ length: 24 }, (_, index) => ({
    task_id: `fixture-${Math.floor(index / 4)}`,
    status: index === 0 ? 'verified' : 'not_completed', c_status: index === 0 ? 'valid' : 'not_run',
    rounds: [{
      observation: { paths: [{ path_id: 'p2-0', current_base_id: 'b0', checkpoint_base_id: 'b1' },
        { path_id: 'p2-1', current_base_id: 'b2', checkpoint_base_id: 'b1' }] },
      ranking: { changed_choice: index === 0 },
      result: { attempts: [{ path_id: 'p2-1', base_id: 'b1', attempted: 1, evidence: 'resolved' }] },
    }],
  }));
  const qualify = () => studyQualification('witness-pilot', rows, 'focused-v1');
  assert.equal(qualify().passed, false);
  assert.deepEqual(qualify().second_path_tasks, []);
  rows[0].rounds[0].result.attempts[0].base_id = 'b2';
  rows[4].rounds[0].result.attempts[0].base_id = 'b2';
  assert.deepEqual(qualify().second_path_tasks, ['fixture-0', 'fixture-1']);
  assert.equal(qualify().passed, true);
});

test('paired report arm summary excludes primary checkpoint aliases from alternative path counts', () => {
  const makeRow = (arm, attemptBaseId) => ({
    task_id: 'fixture-0', repeat: 1, arm, status: 'verified', c_status: 'valid',
    executor_calls: 2, replay_calls: 0, elapsed_ms: 10,
    rounds: [{
      round: 2,
      observation: {
        paths: [
          { path_id: 'p2-0', current_base_id: 'b0', checkpoint_base_id: 'b1' },
          { path_id: 'p2-1', current_base_id: 'b2', checkpoint_base_id: 'b1' },
        ],
      },
      proposal: { candidates: [{ path_id: 'p2-1', base: attemptBaseId === 'b1' ? 'checkpoint' : 'current', labels: ['rule'] }] },
      result: {
        state: 'candidate', selected_candidate: 0, paths: [],
        attempts: [{ path_id: 'p2-1', base_id: attemptBaseId, base: attemptBaseId === 'b1' ? 'checkpoint' : 'current', attempted: 1, evidence: 'resolved' }],
      },
    }],
  });
  const arms = ['progress_one', 'evidence_one', 'progress_two', 'evidence_two'];
  const aliasRows = arms.map(arm => makeRow(arm, 'b1'));
  const { summary: aliasSummary } = pairedReport(aliasRows, arms, 'offline');
  assert.equal(aliasSummary.arms.evidence_two.tried_alternative_path, 0);
  assert.equal(aliasSummary.arms.evidence_two.completed_on_alternative, 0);

  const distinctRows = arms.map(arm => makeRow(arm, 'b2'));
  const { summary: distinctSummary } = pairedReport(distinctRows, arms, 'offline');
  assert.equal(distinctSummary.arms.evidence_two.tried_alternative_path, 1);
  assert.equal(distinctSummary.arms.evidence_two.completed_on_alternative, 1);
});

test('multi-typed-recent-8 balances multiple syntax typecodes for HOL and multi-type NF corpora', async () => {
  const rule = (label, type) => ({ label, kind: '$a', conclusion: [type, 'x'] });
  const queries = [];
  const opened = {
    goal: ['|-', 'x'],
    initial: {
      view: {
        active_hypotheses: [
          { expression: ['type', 'al'] },
          { expression: ['var', 'x'] },
          { expression: ['term', 'A'] },
        ],
      },
    },
    async rulesPage(page) {
      queries.push(page);
      if (page.typecode === 'type') return { total: 2, rules: [rule('hb', 'type'), rule('ht', 'type')] };
      if (page.typecode === 'var') return { total: 0, rules: [] };
      if (page.typecode === 'term') return { total: 30, rules: Array.from({ length: 30 }, (_, i) => rule(`term-${i}`, 'term')) };
      if (page.offset === 96) return { total: 120, rules: Array.from({ length: 24 }, (_, i) => ({ label: `thm-${96 + i}`, kind: '$p', conclusion: ['|-', 'x'] })) };
      return { total: 120, rules: Array.from({ length: 96 }, (_, i) => ({ label: `thm-${i}`, kind: '$p', conclusion: ['|-', 'x'] })) };
    },
  };
  const labels = await witnessContextRules(opened, 'multi-typed-recent-8');
  assert.ok(labels.includes('hb') && labels.includes('ht'));
  assert.ok(labels.includes('term-0') && labels.includes('term-21'));
  assert.equal(labels.includes('term-22'), false);
  assert.ok(labels.includes('thm-119'));
  assert.equal(labels.length, 24 + 24 + 8);
});

test('paired report tracks cross-round alternative completions, held lineage after 0-progress failure, and excludes aliases in markdown', () => {
  const arms = ['progress_one', 'evidence_one', 'progress_two', 'evidence_two'];
  const crossRoundRow = arm => ({
    task_id: 'cross-0', repeat: 1, arm, status: 'verified', c_status: 'valid',
    executor_calls: 4, replay_calls: 0, elapsed_ms: 20,
    rounds: [
      {
        round: 2,
        observation: {
          retry_requirement: { path_id: 'p1-0', rule: 'r', code: 'StackUnderflow' },
          paths: [
            { path_id: 'p1-0', current_base_id: 'b0', checkpoint_base_id: 'b1' },
            { path_id: 'p1-1', current_base_id: 'b2', checkpoint_base_id: 'b1' },
          ],
        },
        proposal: {
          candidates: [
            { path_id: 'p1-1', base: 'checkpoint', labels: ['alias'] },
            { path_id: 'p1-1', base: 'current', labels: ['alt'] },
          ],
        },
        result: {
          state: 'open', selected_candidate: 1,
          paths: [
            { path_id: 'p2-1', current_base_id: 'b3', checkpoint_base_id: 'b2' },
            { path_id: 'p2-hold-1', retained_from_path_id: 'p1-1', current_base_id: 'b2', checkpoint_base_id: 'b1' },
          ],
          attempts: [
            { path_id: 'p1-1', base_id: 'b1', base: 'checkpoint', attempted: 1, evidence: 'not_attempted', result_path_id: null },
            { path_id: 'p1-1', base_id: 'b2', base: 'current', attempted: 1, evidence: 'resolved', result_path_id: 'p2-1' },
          ],
        },
      },
      {
        round: 3,
        observation: {
          paths: [
            { path_id: 'p2-1', current_base_id: 'b3', checkpoint_base_id: 'b2' },
            { path_id: 'p2-hold-1', current_base_id: 'b2', checkpoint_base_id: 'b1' },
          ],
        },
        proposal: { candidates: [{ path_id: 'p2-1', base: 'current', labels: ['done'] }] },
        result: {
          state: 'candidate', selected_candidate: 0, paths: [],
          attempts: [{ path_id: 'p2-1', base_id: 'b3', base: 'current', attempted: 1, evidence: 'unavailable', result_path_id: 'p3-0' }],
        },
      },
    ],
  });
  const rows = arms.map(crossRoundRow);
  const { summary, witnessTrials, report } = pairedReport(rows, arms, 'offline');
  assert.equal(summary.arms.evidence_two.completed_on_alternative, 1);
  assert.equal(witnessTrials.find(t => t.arm === 'evidence_two').alternative_c_valid, true);
  // Markdown witness table column 6 must count only distinct_base (1/1), not primary-checkpoint alias (2/1).
  const rowLine = report.split('\n').filter(line => line.startsWith('| cross-0 | 1 | evidence_two |')).at(-1);
  assert.match(rowLine, /\| 1／1 \| 是 \|$/);

  // Held path lineage survives a 0-progress failure on a distinct secondary path.
  const heldRow = arm => ({
    task_id: 'held-0', repeat: 1, arm, status: 'verified', c_status: 'valid',
    executor_calls: 4, replay_calls: 0, elapsed_ms: 20,
    rounds: [
      {
        round: 2,
        observation: {
          retry_requirement: { path_id: 'p1-0', rule: 'r', code: 'StackUnderflow' },
          paths: [
            { path_id: 'p1-0', current_base_id: 'b0', checkpoint_base_id: 'b1' },
            { path_id: 'p1-1', current_base_id: 'b2', checkpoint_base_id: 'b1' },
          ],
        },
        proposal: { candidates: [{ path_id: 'p1-1', base: 'current', labels: ['bad'] }] },
        result: {
          state: 'open', selected_candidate: null,
          paths: [
            { path_id: 'p2-hold-0', retained_from_path_id: 'p1-0', current_base_id: 'b0', checkpoint_base_id: 'b1' },
            { path_id: 'p2-hold-1', retained_from_path_id: 'p1-1', current_base_id: 'b2', checkpoint_base_id: 'b1' },
          ],
          attempts: [{ path_id: 'p1-1', base_id: 'b2', base: 'current', attempted: 1, evidence: 'repeated', result_path_id: null }],
        },
      },
      {
        round: 3,
        observation: {
          paths: [
            { path_id: 'p2-hold-1', current_base_id: 'b2', checkpoint_base_id: 'b1' },
          ],
        },
        proposal: { candidates: [{ path_id: 'p2-hold-1', base: 'current', labels: ['done'] }] },
        result: {
          state: 'candidate', selected_candidate: 0, paths: [],
          attempts: [{ path_id: 'p2-hold-1', base_id: 'b2', base: 'current', attempted: 1, evidence: 'resolved', result_path_id: 'p3-0' }],
        },
      },
    ],
  });
  const heldReport = pairedReport(arms.map(heldRow), arms, 'offline');
  assert.equal(heldReport.summary.arms.evidence_two.completed_on_alternative, 1);
  assert.equal(heldReport.witnessTrials.find(t => t.arm === 'evidence_two').alternative_c_valid, true);

  // Completing on a held unexpanded secondary path's shared checkpoint alias must NOT credit the alternative path.
  const heldCheckpointAliasRow = arm => {
    const row = heldRow(arm);
    row.rounds[1].proposal.candidates[0].base = 'checkpoint';
    row.rounds[1].result.attempts[0] = { path_id: 'p2-hold-1', base_id: 'b1', base: 'checkpoint', attempted: 1, evidence: 'resolved', result_path_id: 'p3-0' };
    return row;
  };
  const aliasHeldReport = pairedReport(arms.map(heldCheckpointAliasRow), arms, 'offline');
  assert.equal(aliasHeldReport.summary.arms.evidence_two.completed_on_alternative, 0);
  assert.equal(aliasHeldReport.witnessTrials.find(t => t.arm === 'evidence_two').alternative_c_valid, false);
});
