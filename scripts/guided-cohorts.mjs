import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { coreClient } from '../bin/host.mjs';
import { candidateLabel, openRepairTask, requireFrozenCandidate } from '../bin/repair-experiment.mjs';
import { solveProof, retrieveRules, availableActive } from '../bin/proof-solve.mjs';
import { observePaired, openPairedSolve, validatePairedResponse } from '../bin/paired-policy.mjs';
import { decodeCodexReceipt } from '../bin/ai-transport.mjs';
import { getRecord, hashBytes } from '../bin/repair-search-journal.mjs';
import { cVerifierIdentity, verify } from './oracle.mjs';
import { pairedCohort } from './paired-cohort.mjs';

const holdout = {
  hol: ['hbl1', 'ceq2', 'alrimiv', 'isfree'],
  nf: ['simp111', '3imp', '3anbi123i', '3orim123d'],
};
const json = async path => JSON.parse(await readFile(path));

async function save(out, name, value) {
  await writeFile(join(out, name), JSON.stringify(value, null, 2) + '\n', { flag: 'wx' });
}

async function freeze(out) {
  const old = await pairedCohort('formal');
  const sourceById = new Map(old.tasks.map(task => [task.source_id, task]));
  const tasks = Object.entries(holdout).flatMap(([source_id, labels]) => labels.map(target_label => {
    const { bundle, source_sha256 } = sourceById.get(source_id);
    return { id: `${source_id}-${target_label}`, source_id, target_label, bundle, source_sha256 };
  }));
  await mkdir(out);
  await save(out, 'development.json', { ...old, repeats: 1 });
  await save(out, 'holdout.json', { ...old, repeats: 1, study: 'guided-qualification', tasks });
}

async function check(out, cohortFile) {
  const input = await readFile(cohortFile);
  const cohort = JSON.parse(input);
  await mkdir(out);
  const identity = {
    cohort_sha256: hashBytes(input),
    engine_sha256: hashBytes(await readFile(new URL('../dist/moonmetamath-core.mjs', import.meta.url))),
    checker: await cVerifierIdentity(),
    node: process.version,
  };
  await save(out, 'identity.json', identity);
  const rows = [];
  for (const task of cohort.tasks) {
    const directory = join(out, task.id);
    const result = await solveProof({ bundle: task.bundle, target: task.target_label, out: directory, guided: true });
    const first = await getRecord(join(directory, 'round-1', 'execution.json'));
    const row = { task: task.id, source: task.source_id, target: task.target_label, ...result,
      c_status: result.oracle?.status ?? 'not_run', first_plan: first?.planning };
    rows.push(row);
    console.log(JSON.stringify({ task: row.task, status: row.status, c_status: row.c_status,
      executor_calls: row.executor_calls, plan_steps: first?.planning?.candidates[0]?.labels.length,
      goals: first?.planning?.expanded_goals, rules: first?.planning?.inspected_rules }));
  }
  const valid = rows.filter(row => row.c_status === 'valid' && row.status === 'verified');
  const sources = [...new Set(valid.map(row => row.source))];
  const minimum = cohort.study === 'guided-qualification' ? 2 : 4;
  const result = { accepted: valid.length >= minimum && sources.includes('hol') && sources.includes('nf'),
    minimum, verified: valid.length, sources, identity, rows };
  await save(out, 'result.json', result);
  if (!result.accepted) process.exitCode = 1;
}

async function recover(out, original, analysis) {
  await mkdir(out);
  const { rows, declaration } = await json(join(original, 'results.json'));
  const { tasks } = await json(join(original, 'cohort.json'));
  const { rejected } = analysis;
  const req = await coreClient();
  const checker = await cVerifierIdentity();
  const records = [];
  for (const issue of rejected) {
    const row = rows.find(row => row.rounds.some(step => step.dispatch_id === issue.dispatch_id));
    const task = tasks.find(task => task.id === row.task_id);
    const issueIndex = row.rounds.findIndex(step => step.dispatch_id === issue.dispatch_id);
    const step = row.rounds[issueIndex];
    const pathLimit = row.arm.endsWith('_two') ? 2 : 1;
    const opened = await openRepairTask(req, task, { collectRules: false, paired: {
      selection: row.arm.startsWith('evidence') ? 'evidence' : 'progress', path_limit: pathLimit,
    } });
    try {
      let state = opened.initial;
      for (const before of row.rounds.slice(0, issueIndex)) {
        if (!before.proposal) throw new Error('Old prefix lacks a replayable proposal');
        state = await opened.submit(state, before.proposal);
      }
      const active = new Set(state.view.active_hypotheses.map(item => item.label));
      const labels = issue.absent.map(item => item.label);
      if (!labels.every(label => active.has(label))) throw new Error('Original missing label was not active');
      const exact = await opened.rulesExact(labels);
      const { rules } = await retrieveRules(opened, state, step.observation.available_rules);
      const actual = new Set(rules.map(rule => rule.label));
      const raw = await getRecord(join(original, issue.dispatch_id, 'reply.json'));
      const { response } = decodeCodexReceipt(raw.raw);
      const found = labels.every(label => actual.has(label)) && exact.rules.length === new Set(labels).size;
      const record = { task: task.id, dispatch_id: issue.dispatch_id, labels, found, before: step.status };
      try {
        const projected = observePaired({ ...state, view: availableActive(state.view, rules) }, rules,
          row.rounds[issueIndex - 1]?.proposal?.candidates ?? []);
        const proposal = validatePairedResponse(response, projected);
        const result = await opened.submit(state, proposal);
        record.actions_admitted = true;
        record.executed = result.attempts.reduce((total, item) => total + item.attempted, 0);
        record.native_state = result.state;
        record.c_status = 'not_run';
        record.finish_reason = result.paths[0]?.finish_reason ?? result.finish_reason;
        if (result.state === 'candidate') {
          const { text } = await opened.export();
          requireFrozenCandidate(text, opened.canonicalText, candidateLabel, opened.goal);
          const directory = join(out, issue.dispatch_id);
          await mkdir(directory);
          const candidate = join(directory, 'candidate.mm');
          await writeFile(candidate, text, { flag: 'wx' });
          const result = await verify(candidate, join(directory, 'oracle'), 'metamath-exe', { requireProof: true });
          const sha256 = hashBytes(text);
          record.oracle = result;
          record.c_status = result.inputSha256Before === sha256 && result.inputSha256 === sha256 &&
            result.executableSha256Before === checker.executableSha256 && result.executableSha256 === checker.executableSha256
            ? result.status : 'checker_error';
        }
      } catch (error) {
        record.actions_admitted = false;
        record.error = error.message;
      }
      records.push(record);
    } finally { await opened.close(); }
  }
  const found = records.filter(row => row.found).length;
  const finishCases = rows.flatMap(row => {
    const reason = row.final.paths?.[0]?.finish_reason ?? row.final.finish_reason;
    if (!['GoalMismatch', 'ExtraFinalStack'].includes(reason)) return [];
    return [{ task: row.task_id, repeat: row.repeat, arm: row.arm, reason,
      source_sha256: row.source_sha256, goal: row.goal,
      dispatches: row.rounds.map(round => round.dispatch_id), executor_calls: row.executor_calls }];
  });
  await save(out, 'baseline-finish-cases.json', { identity: declaration.identity,
    goal_mismatch: finishCases.filter(row => row.reason === 'GoalMismatch').length,
    extra_stack: finishCases.filter(row => row.reason === 'ExtraFinalStack').length, records: finishCases });
  await save(out, 'result.json', { archived_identity: declaration.identity, total: records.length, found,
    actions_admitted: records.filter(row => row.actions_admitted).length,
    native_complete: records.filter(row => row.native_state === 'candidate').length, records });
  console.log(JSON.stringify({ total: records.length, found }));
  if (records.length !== 27 || found !== 27) process.exitCode = 1;
}

async function witnessWindow(out, source) {
  const { declaration, rows } = await json(join(source, 'results.json'));
  const { tasks } = await json(join(source, 'cohort.json'));
  const records = [];
  for (const task of tasks) {
    if (!task.witness) throw new Error(`No frozen witness in ${task.id}`);
    const first = rows.find(row => row.task_id === task.id)?.rounds[0];
    const previous = first?.observation;
    if (!previous) throw new Error(`No archived first observation in ${task.id}`);
    const opened = await openPairedSolve({ bundle: task.bundle, target: task.target_label,
      selection: 'progress', pathLimit: 1, initialLabels: task.witness.initial_labels });
    try {
      const seed = [{ path_id: opened.initial.paths[0].path_id, base: 'current', labels: task.witness.labels }];
      const state = await opened.submit(opened.initial, { candidates: seed });
      const { code, rule } = state.paths[0].failure;
      if (code !== task.witness.code || rule !== previous.paths[0].failure.rule) {
        throw new Error(`Frozen witness changed in ${task.id}`);
      }
      const { observation, bytes } = await opened.observe(state, seed);
      const oldVisible = previous.available_rules.some(entry => entry.label === rule);
      const newVisible = observation.available_rules.some(entry => entry.label === rule);
      const archivedCandidates = first.proposal?.candidates ?? [];
      const reached = first.result?.attempts.some((attempt, index) =>
        archivedCandidates[index].labels.slice(0, attempt.attempted).includes(rule)) ?? false;
      const path = state.paths[0];
      const replay = await opened.submit(state, { candidates: [{ path_id: path.path_id,
        base: path.checkpoint_stack ? 'checkpoint' : 'current', labels: task.witness.labels }] });
      const retry = replay.attempts[0];
      if (retry.failure?.code !== code || retry.failure.rule !== rule) {
        throw new Error(`Same witness did not replay in ${task.id}`);
      }
      records.push({ task: task.id, code, rule, old_visible: oldVisible, new_visible: newVisible, bytes,
        projected_rules: observation.available_rules.length,
        archived_first_reply_named_rule: archivedCandidates.some(candidate => candidate.labels.includes(rule)),
        archived_first_reply_reached_rule: reached,
        fixed_input_replay: { evidence: retry.evidence, attempts: retry.attempted, replay_calls: retry.replay_calls } });
    } finally {
      await opened.close();
    }
  }
  await mkdir(out);
  await save(out, 'result.json', { archived_identity: declaration.identity, model_calls: 0, records });
  console.log(JSON.stringify({ tasks: records.length, fixed_window_omissions:
    records.filter(row => !row.old_visible && row.new_visible).length }));
  if (records.some(row => !row.new_visible || row.bytes > 48 * 1024 || row.projected_rules > 96)) process.exitCode = 1;
}

const [mode, out, source, analysis] = process.argv.slice(2);
if (mode === 'freeze' && out && !source) await freeze(resolve(out));
else if (mode === 'check' && out && source && !analysis) await check(resolve(out), resolve(source));
else if (mode === 'recover' && out && source && analysis) await recover(resolve(out), resolve(source), await json(analysis));
else if (mode === 'witness-window' && out && source && !analysis) await witnessWindow(resolve(out), resolve(source));
else throw new Error('Usage: guided-cohorts.mjs freeze OUT | check OUT COHORT | recover OUT OLD_RUN CHOICE_ANALYSIS | witness-window OUT RUN');
