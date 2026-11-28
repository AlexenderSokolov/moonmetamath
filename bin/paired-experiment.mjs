import { randomUUID } from 'node:crypto';
import { mkdir, readFile, readdir } from 'node:fs/promises';
import { hostname } from 'node:os';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { isDeepStrictEqual } from 'node:util';
import { coreClient, root } from './host.mjs';
import { LIMITS } from './ai-policy.mjs';
import { codexPolicy, decodeCodexReceipt } from './ai-transport.mjs';
import { snapshot } from './repair-experiment.mjs';
import { captureModel, checkCandidate, measureUsage } from './repair-search-experiment.mjs';
import { PAIRED_INSTRUCTIONS, PAIRED_RESPONSE_SCHEMA, openPairedSolve, pairedDivergence, validatePairedResponse } from './paired-policy.mjs';
import { FOCUSED_WITNESS_INSTRUCTIONS, FOCUSED_WITNESS_POLICY,
  addWitnessRetryRequirement, validateFocusedWitnessResponse } from './paired-policy.mjs';
import * as guidedPolicy from './paired-policy.mjs';
import { immutableOutput, publishPairedRejudge, publishPairedRun, readPairedSource, runArchivedPaired } from './paired-runtime.mjs';
import { completedForComparison, distinctSecondaryAttempt, pairedReport } from './paired-report.mjs';
import { getRecord, hashBytes, hashJson, isAlive, putRecord, takeRun } from './repair-search-journal.mjs';

const model = 'gpt-6.1-sol';
const modelBudget = { calls: 3, call_timeout_ms: LIMITS.call_timeout_ms, cumulative_ms: LIMITS.task_timeout_ms };
const coreBudget = { rounds: 4, labels_per_batch: LIMITS.max_actions_per_call, executor_calls: 1024 };
const arms = {
  progress_one: { selection: 'progress', pathLimit: 1 },
  evidence_one: { selection: 'evidence', pathLimit: 1 },
  progress_two: { selection: 'progress', pathLimit: 2 },
  evidence_two: { selection: 'evidence', pathLimit: 2 },
};
const armOrders = [
  ['progress_one', 'evidence_one', 'evidence_two', 'progress_two'],
  ['evidence_one', 'progress_two', 'progress_one', 'evidence_two'],
  ['progress_two', 'evidence_two', 'evidence_one', 'progress_one'],
  ['evidence_two', 'progress_one', 'progress_two', 'evidence_one'],
];
const witnessCodes = new Set(['StackUnderflow', 'TypecodeMismatch', 'EssentialMismatch', 'DisjointViolation']);
const ordinaryPolicy = { instructions: PAIRED_INSTRUCTIONS, responseSchema: PAIRED_RESPONSE_SCHEMA, validate: validatePairedResponse };
const witnessPolicy = { ...ordinaryPolicy, instructions: PAIRED_INSTRUCTIONS +
  ' The previous attempt contains a reproduced proof failure. When possible, try the same rule again only after its required hypotheses are ready. Use the other candidate to explore a different sound continuation.' };
const guidedArms = {
  baseline: { selection: 'progress', pathLimit: 1, legacyWindow: true },
  guided: { selection: 'progress', pathLimit: 1, guided: true },
};
const writeJson = (path, value) => immutableOutput(path, JSON.stringify(value, null, 2) + '\n');

const fixedRuleProfiles = new Set(['foundations-24', 'typed-foundations-24', 'typed-recent-8']);

export async function witnessContextRules(opened, ruleProfile) {
  if (!ruleProfile) return [];
  if (!fixedRuleProfiles.has(ruleProfile)) throw new Error('Invalid witness rule profile');
  const goalType = opened.goal[0];
  const activeTypes = new Set(opened.initial?.view.active_hypotheses
    .map(hypothesis => hypothesis.expression[0]).filter(type => type && type !== goalType));
  const [onlySyntaxType] = activeTypes;
  const otherPage = ruleProfile !== 'foundations-24' && activeTypes.size === 1
    ? { typecode: onlySyntaxType, offset: 0, limit: 96 } : { offset: 0, limit: 96 };
  const [goal, all] = await Promise.all([
    opened.rulesPage({ typecode: goalType, offset: 0, limit: 96 }),
    opened.rulesPage(otherPage),
  ]);
  const assertions = rules => rules.filter(rule => rule.kind === '$a' || rule.kind === '$p');
  const foundations = [
    ...assertions(goal.rules).slice(0, 24),
    ...assertions(all.rules).filter(rule => rule.conclusion[0] !== goalType).slice(0, 24),
  ].map(rule => rule.label);
  if (ruleProfile !== 'typed-recent-8') return foundations;
  const recent = await opened.rulesPage({ typecode: goalType, offset: Math.max(0, goal.total - 24), limit: 24 });
  return [...new Set([...foundations, ...assertions(recent.rules).slice(-8).map(rule => rule.label)])];
}

function studyConfiguration(study, witness_policy, ruleProfile) {
  if (study === 'guided-qualification') {
    if (!guidedPolicy.GUIDED_RESPONSE_SCHEMA || typeof guidedPolicy.validateGuidedResponse !== 'function') {
      throw new Error('Goal-directed policy is unavailable');
    }
    return { arms: guidedArms, budget: modelBudget, shared: false,
      policies: { baseline: ordinaryPolicy, guided: { instructions: guidedPolicy.GUIDED_INSTRUCTIONS,
        responseSchema: guidedPolicy.GUIDED_RESPONSE_SCHEMA, validate: guidedPolicy.validateGuidedResponse } } };
  }
  const focused = witness_policy === FOCUSED_WITNESS_POLICY;
  const policy = focused
    ? { ...ordinaryPolicy, instructions: FOCUSED_WITNESS_INSTRUCTIONS, validate: validateFocusedWitnessResponse }
    : study ? witnessPolicy : ordinaryPolicy;
  return { arms, budget: study === 'witness-pilot' ? { ...modelBudget, calls: 2 } : modelBudget,
    shared: true, focused, ruleProfile, policies: Object.fromEntries(Object.keys(arms).map(arm => [arm, policy])) };
}

function policyIdentity(policies) {
  return Object.fromEntries(Object.entries(policies).map(([arm, { instructions, responseSchema }]) =>
    [arm, { prompt: instructions, response_schema: responseSchema }]));
}

function requireSame(actual, expected, subject) {
  if (!isDeepStrictEqual(actual, expected)) throw new Error(`Changed ${subject}`);
}

function readCohort(bytes) {
  const { schema_version, repeats = 3, tasks, study, witness_policy, rule_profile } = JSON.parse(bytes);
  if (schema_version !== 1 || !Number.isInteger(repeats) || repeats < 1 || repeats > 3 ||
      !Array.isArray(tasks) || !tasks.length || tasks.length > 64) throw new Error('Invalid paired cohort');
  const shape = { 'witness-pilot': [6, 1], 'witness-factorial': [12, 3], 'guided-qualification': [8, 1] };
  if (study !== undefined && (!Object.hasOwn(shape, study) || tasks.length !== shape[study][0] || repeats !== shape[study][1])) {
    throw new Error('Invalid qualification cohort size or repetitions');
  }
  const witnessStudy = study === 'witness-pilot' || study === 'witness-factorial';
  if (witness_policy !== undefined && (!witnessStudy || witness_policy !== FOCUSED_WITNESS_POLICY)) {
    throw new Error('Invalid witness policy');
  }
  if (rule_profile !== undefined &&
      (!witnessStudy || witness_policy !== FOCUSED_WITNESS_POLICY || !fixedRuleProfiles.has(rule_profile))) {
    throw new Error('Invalid witness rule profile');
  }
  const labelsValid = (labels, max) => Array.isArray(labels) && labels.length <= max && labels.every(label => typeof label === 'string' && label.length);
  const ids = new Set();
  for (const task of tasks) {
    const { id, source_id, source_sha256, target_label, bundle } = task ?? {};
    if (!/^[a-z0-9]+(?:[.-][a-z0-9]+)*$/.test(id ?? '') || id.length > 64 || ids.has(id) ||
        typeof source_id !== 'string' || typeof target_label !== 'string' || !target_label ||
        !bundle || typeof bundle.entry !== 'string' || !Array.isArray(bundle.sources) ||
        bundle.sources.some(source => typeof source?.source_id !== 'string' || typeof source?.text !== 'string')) {
      throw new Error('Invalid paired cohort theorem');
    }
    const main = bundle.sources.find(source => source.source_id === bundle.entry);
    if (!main || hashBytes(Buffer.from(main.text, 'latin1')) !== source_sha256) throw new Error(`Changed paired source ${id}`);
    const witness = task.witness;
    if (witnessStudy && (!witness || !labelsValid(witness.initial_labels, 960) || !labelsValid(witness.labels, 64) ||
        !witness.labels.length || !witnessCodes.has(witness.code))) throw new Error(`Invalid paired witness seed: ${id}`);
    if (!witnessStudy && witness !== undefined) throw new Error(`Unexpected paired witness seed: ${id}`);
    ids.add(id);
  }
  return { tasks, repeats, study, witness_policy, rule_profile };
}

function schedule(tasks, repeats, study) {
  const orders = study === 'guided-qualification' ? [['baseline', 'guided'], ['guided', 'baseline']] : armOrders;
  return Array.from({ length: repeats }, (_, i) => tasks.flatMap((task, offset) =>
    orders[(i + offset) % orders.length].map(arm => ({ task_id: task.id, repeat: i + 1, arm })))).flat();
}

async function reusedRecord(path, value, subject) {
  const saved = await getRecord(path);
  if (saved) requireSame(value, saved, subject);
  else await putRecord(path, value);
}

function decodeReply(raw, observation, validate) {
  const usage = measureUsage(raw);
  if (raw.timed_out) return { status: 'timeout', usage };
  let value;
  try { value = decodeCodexReceipt(raw).response; }
  catch {
    return { status: raw.reason || raw.exit_code !== 0 ? 'transport_error' : 'invalid_response', usage };
  }
  const raw_candidates = Number(!!value?.first_candidate) + Number(!!value?.second_candidate);
  try {
    const proposal = validate(value, observation);
    return proposal.request_rules ? { status: 'requested_rules', usage, raw_candidates, request_rules: proposal.request_rules } :
      { status: 'proposed', usage, raw_candidates, proposal };
  }
  catch (error) { return { status: 'invalid_batch', usage, raw_candidates, error: error.message }; }
}

async function modelRound({ dispatch_id, context, directory, archive, policy, validate, timeout_ms, checkpoint, saveUnconfirmed }) {
  const source = archive ?? directory;
  const dispatchFile = join(source, 'dispatch.json');
  const expected = { dispatch_id, observation_sha256: hashJson(context.observation), timeout_ms };
  let dispatch = await getRecord(dispatchFile);
  const alreadyDispatched = Boolean(dispatch);
  if (!dispatch) {
    if (archive) throw new Error(`Missing archived dispatch ${dispatch_id}`);
    if (!policy) throw new Error('Resume with the frozen --with-model and --codex-js CLI_JS');
    await mkdir(directory, { recursive: true });
    await reusedRecord(join(directory, 'input.json'), context, 'dispatch input');
    await checkpoint('before_dispatch', { dispatch_id });
    await putRecord(dispatchFile, expected);
    await checkpoint('after_dispatch', { dispatch_id });
    dispatch = expected;
    let raw;
    try { raw = await captureModel(policy, context.observation, timeout_ms); }
    catch (error) {
      if (error.code === 'MODEL_TEARDOWN_UNCONFIRMED') await saveUnconfirmed(error.workerPid);
      throw error;
    }
    await checkpoint('before_reply', { dispatch_id });
    await putRecord(join(directory, 'reply.json'), { dispatch_sha256: hashJson(dispatch), raw });
    await checkpoint('after_reply', { dispatch_id });
  } else {
    const savedInput = await getRecord(join(source, 'input.json'));
    requireSame(context, savedInput, 'archived observation and rule windows');
  }
  requireSame(dispatch, expected, 'model dispatch');
  const receipt = await getRecord(join(source, 'reply.json'));
  if (!receipt) return { roundResult: { dispatch_id, status: 'completion_unknown', usage: null, duration_ms: null }, elapsedBeforeRun: 0 };
  requireSame(receipt.dispatch_sha256, hashJson(dispatch), 'reply dispatch identity');
  const result = decodeReply(receipt.raw, context.observation, validate);
  // A previously saved response can be re-executed without a new model call.
  const elapsedBeforeRun = alreadyDispatched ? receipt.raw.duration_ms ?? 0 : 0;
  return { roundResult: { dispatch_id, ...result, duration_ms: receipt.raw.duration_ms }, elapsedBeforeRun };
}

function offlineRound(task, arm, index, observation, validate) {
  const batch = (Array.isArray(task.offline_rounds) ? task.offline_rounds : task.offline_rounds?.[arm])?.[index];
  if (!batch) return null;
  const [first_candidate, second_candidate] = batch;
  const proposal = validate({ first_candidate, second_candidate }, observation);
  return { status: 'proposed', usage: null, duration_ms: null, proposal };
}

// Compare the two selectors on the same already-executed attempts. No branch is replayed.
function rankComparison(state, selection) {
  const progressRank = { candidate: 3, incomplete: 2, failed: 1, resource_limit: 1, work_limit: 1 };
  let progress_candidate = null;
  let best = 0;
  for (const [index, attempt] of state.attempts.entries()) {
    const rank = attempt.result_path_id ? progressRank[attempt.status] : 0;
    if (rank > best) { best = rank; progress_candidate = index; }
  }
  const actual_candidate = state.selected_candidate;
  const changed_choice = actual_candidate !== progress_candidate;
  if (selection === 'progress' && changed_choice) throw new Error('Native progress order changed from the experiment contract');
  return { selection, actual_candidate, progress_candidate, changed_choice };
}

function retryAttempts(observation, proposal, state) {
  return state.attempts.flatMap((attempt, index) => {
    const candidate = proposal.candidates[index];
    const failure = observation.paths.find(path => path.path_id === candidate.path_id)?.failure;
    const rule = attempt.evidence_rule ?? failure?.rule;
    if (!rule) return [];
    const action_index = candidate.labels.indexOf(rule);
    return [{ candidate: index, path_id: candidate.path_id, base: candidate.base, rule,
      action_index: action_index < 0 ? null : action_index, reached: action_index >= 0 && action_index < attempt.attempted,
      outcome: attempt.evidence }];
  });
}

async function runTrial({ task, trial, request, out, replayFrom, launch, config, modelPolicy, checkpoint, saveUnconfirmed }) {
  const started = performance.now();
  const prefix = [task.id, `repeat-${trial.repeat}`];
  const directory = join(out, ...prefix, trial.arm);
  const archive = replayFrom && join(replayFrom, ...prefix, trial.arm);
  await mkdir(directory, { recursive: true });
  const exportLabel = `ai-paired-candidate-${hashJson({ id: task.id, target: task.target_label }).slice(0, 24)}`;
  const arm = config.arms[trial.arm];
  const opened = await openPairedSolve({ request, bundle: task.bundle, target: task.target_label, exportLabel,
    initialLabels: task.witness?.initial_labels, ...arm });
  try {
    const context = { source_id: task.source_id, source_sha256: task.source_sha256, target_label: task.target_label,
      goal: opened.goal, canonical_sha256: hashBytes(opened.canonicalText), visible_rules: opened.visibleRules };
    await reusedRecord(join(out, 'task-contexts', `${task.id}.json`), context, 'task context');
    if (replayFrom) requireSame(context, await getRecord(join(replayFrom, 'task-contexts', `${task.id}.json`)), 'archived task context');
    const rounds = [];
    let state = opened.initial;
    let previousCandidates = [];
    let previousRules = [];
    const requested = new Set(await witnessContextRules(opened, config.ruleProfile));
    let seed;
    let replay_calls = 0;
    let model_ms = 0;
    let earlierTime = 0;
    let status = 'not_completed';
    if (task.witness) {
      previousCandidates = [{ path_id: state.paths[0].path_id, base: 'current', labels: task.witness.labels }];
      state = await opened.submit(state, { candidates: previousCandidates });
      if (state.state !== 'open' || state.attempts[0]?.failure?.code !== task.witness.code ||
          state.paths[0]?.failure?.code !== task.witness.code) throw new Error(`Frozen witness was not reproduced: ${task.id}`);
      seed = snapshot(state);
    }
    const { budget } = config;
    for (let i = 0; i < budget.calls && state.state === 'open'; i++) {
      const startedRound = performance.now();
      const round = state.next_round;
      const input = await opened.observe(state, previousCandidates, previousRules, [...requested]);
      if (config.focused && i === 0) input.observation = addWitnessRetryRequirement(input.observation);
      const localStage = launch.study ? `call-${i + 1}` : `round-${round}`;
      const localRound = join(directory, localStage);
      const archivedRound = archive && join(archive, localStage);
      let result, previousModelTime = 0;
      if (launch.transport === 'model') {
        const remaining = budget.cumulative_ms - model_ms;
        if (remaining <= 0) { status = 'model_time_limit'; break; }
        const pieces = i === 0 && config.shared ? [...prefix, 'shared-round-1'] : [...prefix, trial.arm, localStage];
        const reply = await modelRound({ dispatch_id: pieces.join('/'), context: input,
          directory: join(out, ...pieces), archive: replayFrom && join(replayFrom, ...pieces), policy: modelPolicy,
          validate: config.policies[trial.arm].validate,
          timeout_ms: Math.min(budget.call_timeout_ms, remaining), checkpoint, saveUnconfirmed });
        result = reply.roundResult;
        previousModelTime = reply.elapsedBeforeRun;
        model_ms += result.duration_ms ?? 0;
      } else {
        result = offlineRound(task, trial.arm, i, input.observation, config.policies[trial.arm].validate);
        if (!result) break;
      }
      const step = { round, ...(launch.study ? { model_call: i + 1 } : {}), ...input, ...result };
      if (result.status === 'proposed') {
        state = await opened.submit(state, result.proposal);
        step.result = snapshot(state);
        step.divergence = pairedDivergence(result.proposal.candidates, state);
        step.ranking = rankComparison(state, arm.selection);
        if (config.focused) step.retry_attempts = retryAttempts(input.observation, result.proposal, state);
        replay_calls += state.attempts.reduce((sum, attempt) => sum + attempt.replay_calls, 0);
        previousCandidates = result.proposal.candidates;
        previousRules = input.observation.available_rules;
      }
      if (result.status === 'requested_rules') {
        result.request_rules.forEach(label => requested.add(label));
        step.requested_for_next_call = [...requested];
        if (i + 1 === budget.calls) status = 'rule_request_budget';
      }
      await mkdir(localRound, { recursive: true });
      const file = join(localRound, 'execution.json');
      const saved = await getRecord(file);
      const original = archivedRound && await getRecord(join(archivedRound, 'execution.json'));
      if (archivedRound && !original) throw new Error('Missing archived paired execution');
      const actualElapsed = Math.round(performance.now() - startedRound);
      const elapsed_ms = original?.elapsed_ms ?? saved?.elapsed_ms ?? actualElapsed + previousModelTime;
      const timed = { ...step, elapsed_ms };
      if (original) requireSame(timed, original, 'archived paired execution');
      if (saved) requireSame(timed, saved, 'resumed paired execution');
      else await putRecord(file, timed);
      earlierTime += elapsed_ms - actualElapsed;
      rounds.push(timed);
      if (!['proposed', 'requested_rules'].includes(result.status)) { status = result.status; break; }
    }
    let checked;
    let c_status = 'not_run';
    if (state.state === 'candidate') {
      checked = await checkCandidate(opened, state, directory, launch.identity.oracle, archive, checkpoint, exportLabel);
      c_status = checked.oracle.status;
      if (c_status === 'error') {
        const raw = JSON.parse(await readFile(join(directory, checked.oracle.directory, 'result.json')));
        if (/ETIMEDOUT/.test(raw.error ?? '')) c_status = 'timeout';
      }
      if (launch.study && ['error', 'not_available'].includes(c_status)) c_status = 'checker_error';
      status = c_status === 'valid' ? 'verified' : `oracle_${c_status}`;
    } else if (state.stop_reason) status = state.stop_reason;
    const output = join(directory, 'record.json');
    const saved = await getRecord(output);
    const original = archive && await getRecord(join(archive, 'record.json'));
    if (archive && !original) throw new Error('Missing archived paired trial');
    const record = { ...trial, ...context, status, c_status, executor_calls: state.work_used, replay_calls, model_ms,
      elapsed_ms: original?.elapsed_ms ?? saved?.elapsed_ms ?? Math.max(0, Math.round(performance.now() - started + earlierTime)),
      ...(seed ? { seed } : {}), rounds, final: snapshot(state), ...checked };
    if (original) {
      const { oracle: archivedOracle, ...rest } = original;
      const { oracle: replayedOracle, ...current } = record;
      requireSame(current, rest, 'archived trial, C classification and export');
      requireSame(replayedOracle?.status, archivedOracle?.status, 'archived C verdict');
    }
    if (saved) requireSame(record, saved, 'resumed paired trial');
    else await putRecord(output, record);
    return record;
  } finally {
    await opened.close();
  }
}

async function modelGuard(out) {
  const directory = join(out, 'model-stops');
  await mkdir(directory, { recursive: true });
  for (const file of await readdir(directory)) {
    if (!file.endsWith('.json')) continue;
    const guard = await getRecord(join(directory, file));
    if (guard.host !== hostname() || isAlive(guard.pid)) {
      throw new Error(`Previous model termination remains unconfirmed: ${guard.host} PID ${guard.pid}`);
    }
  }
  return pid => putRecord(join(directory, `${randomUUID()}.json`), { pid, host: hostname() });
}

export function studyQualification(study, rows, witness_policy) {
  if (study === 'guided-qualification') {
    const verified = row => row?.status === 'verified' && row.c_status === 'valid';
    const baseline = new Map(rows.filter(row => row.arm === 'baseline').map(row => [row.task_id, row]));
    const guided = rows.filter(row => row.arm === 'guided');
    const comparable = guided.filter(row => completedForComparison(row) && completedForComparison(baseline.get(row.task_id)));
    const wins = comparable.filter(row => verified(row) && !verified(baseline.get(row.task_id)));
    const losses = comparable.filter(row => !verified(row) && verified(baseline.get(row.task_id)));
    const successes = guided.filter(verified);
    const passes = [...new Set(successes.map(row => row.source_id))].sort();
    return { passed: baseline.size === 8 && guided.length === 8 && successes.length >= 2 &&
        passes.includes('hol') && passes.includes('nf') && wins.length > losses.length,
      proof_successes: successes.length, passing_corpora: passes, wins: wins.length, losses: losses.length };
  }
  if (study === 'witness-pilot') {
    const comparable = new Set(), alternatives = new Set(), flips = new Set();
    let valid = 0;
    for (const row of rows) {
      if (row.c_status === 'valid' && row.status === 'verified') valid++;
      for (const round of row.rounds) {
        const attempts = round.result?.attempts ?? [];
        if (attempts.some(attempt => ['resolved', 'repeated'].includes(attempt.evidence))) comparable.add(row.task_id);
        if (round.ranking?.changed_choice) flips.add(row.task_id);
        const second = round.observation.paths[1]?.path_id;
        if (second && attempts.some(attempt => witness_policy
          ? distinctSecondaryAttempt(attempt, round.observation.paths)
          : attempt.path_id === second && attempt.attempted > 0)) alternatives.add(row.task_id);
      }
    }
    return { passed: rows.length === 24 && comparable.size >= 2 && flips.size >= 1 && alternatives.size >= 2 && valid >= 1,
      comparable_tasks: [...comparable].sort(), ranking_flip_tasks: [...flips].sort(),
      second_path_tasks: [...alternatives].sort(), valid_candidates: valid };
  }
}

const witnessPolicyFiles = ['bin/paired-policy.mjs', 'bin/proof-solve.mjs', 'bin/ai-policy.mjs', 'bin/ai-transport.mjs'];
const witnessFileIdentity = files => Object.fromEntries(witnessPolicyFiles.map(file => [file, files[file]]));

async function qualifyFormalLaunch(gates, witness_policy, formalTasks, modelIdentity) {
  const sources = {};
  for (const study of ['guided-qualification', 'witness-pilot']) {
    const run = gates?.[study];
    if (!run) throw new Error(`Missing passed ${study} run`);
    const { launch, cohort } = await readPairedSource(run);
    if (launch.study !== study || launch.transport !== 'model') throw new Error(`Not a live ${study} run`);
    if (study === 'witness-pilot') {
      requireSame(launch.witness_policy, witness_policy, 'pilot witness policy version');
      requireSame(launch.policies, policyIdentity(studyConfiguration(study, witness_policy).policies), 'pilot witness policy');
      if (witness_policy) {
        requireSame(launch.model, modelIdentity, 'pilot model and transport identity');
        const theoremKey = task => `${task.source_id}/${task.target_label}`;
        const pilotTheorems = new Set(readCohort(cohort).tasks.map(theoremKey));
        if (formalTasks.some(task => pilotTheorems.has(theoremKey(task)))) {
          throw new Error('The formal witness panel overlaps the qualifying pilot');
        }
      }
    }
    const results = await readFile(join(run, 'results.json'));
    const { declaration, rows } = JSON.parse(results);
    requireSame(declaration, launch, `${study} declaration`);
    requireSame(rows.map(({ task_id, repeat, arm }) => ({ task_id, repeat, arm })), launch.schedule, `${study} completed schedule`);
    for (const row of rows) {
      const record = await getRecord(join(run, row.task_id, `repeat-${row.repeat}`, row.arm, 'record.json'));
      requireSame(record, row, `${study} journal`);
    }
    const gate = studyQualification(study, rows, launch.witness_policy);
    if (!gate.passed) throw new Error(`Qualification did not pass: ${study}`);
    sources[study] = { launch_sha256: hashJson(launch), results_sha256: hashBytes(results),
      engine_sha256: launch.identity.files['dist/moonmetamath-core.mjs'],
      oracle_sha256: launch.identity.oracle.executableSha256,
      ...(study === 'witness-pilot' && witness_policy ? { policy_sha256: hashJson(launch.policies),
        policy_files: witnessFileIdentity(launch.identity.files), model: launch.model } : {}), gate };
  }
  return sources;
}

export async function executePublishedPairedRun(source, { out = source, replayFrom, live, cli, capture,
  checkpoint = () => {}, onProgress = () => {} } = {}) {
  const frozen = await readPairedSource(source);
  const { tasks, repeats, study, witness_policy, rule_profile } = readCohort(frozen.cohort);
  const config = studyConfiguration(study, witness_policy, rule_profile);
  const sourceLaunch = frozen.launch;
  requireSame(study, sourceLaunch.study, 'paired study');
  requireSame(witness_policy, sourceLaunch.witness_policy, 'witness policy version');
  requireSame(rule_profile, sourceLaunch.rule_profile, 'witness rule profile');
  requireSame(schedule(tasks, repeats, study), sourceLaunch.schedule, 'paired schedule');
  requireSame(config.arms, sourceLaunch.arms, 'paired arms');
  requireSame(coreBudget, sourceLaunch.core_budget, 'paired execution budget');
  requireSame(config.budget, sourceLaunch.model_budget, 'paired model budget');
  if (study === 'witness-factorial' && sourceLaunch.transport === 'model') {
    for (const gate of ['guided-qualification', 'witness-pilot']) {
      const qualification = sourceLaunch.qualifications?.[gate];
      if (!qualification?.gate.passed || qualification.engine_sha256 !== sourceLaunch.identity.files['dist/moonmetamath-core.mjs'] ||
          qualification.oracle_sha256 !== sourceLaunch.identity.oracle.executableSha256 ||
          (gate === 'witness-pilot' && witness_policy && qualification.policy_sha256 !== hashJson(sourceLaunch.policies))) {
        throw new Error(`Frozen qualification does not match the formal runtime: ${gate}`);
      }
      if (gate === 'witness-pilot' && witness_policy) {
        requireSame(qualification.policy_files, witnessFileIdentity(sourceLaunch.identity.files), 'formal witness policy files');
        requireSame(qualification.model, sourceLaunch.model, 'formal model and transport identity');
      }
    }
  }
  if (study) requireSame(policyIdentity(config.policies), sourceLaunch.policies, 'paired policies');
  else {
    requireSame(PAIRED_INSTRUCTIONS, sourceLaunch.prompt, 'paired policy');
    requireSame(PAIRED_RESPONSE_SCHEMA, sourceLaunch.response_schema, 'paired response schema');
  }
  let modelPolicies;
  if (!replayFrom && sourceLaunch.transport === 'model') {
    if (!live || (!cli && !capture)) throw new Error('Resume with the frozen --with-model and --codex-js CLI_JS');
    const cliHash = cli ? hashBytes(await readFile(cli)) : null;
    requireSame(cliHash, sourceLaunch.model.cli_sha256, 'Codex CLI identity');
    modelPolicies = Object.fromEntries(Object.entries(config.policies).map(([arm, { instructions, responseSchema }]) =>
      [arm, capture ?? codexPolicy({ cli, model, instructions, responseSchema, captureReceipt: true })]));
  }
  if (!replayFrom && live && !modelPolicies) throw new Error('Cannot add model calls to an offline run');
  const launch = replayFrom ? await publishPairedRejudge(out, sourceLaunch, frozen.cohort) : sourceLaunch;
  const release = await takeRun(out);
  try {
    const saveUnconfirmed = await modelGuard(out);
    await mkdir(join(out, 'task-contexts'), { recursive: true });
    const request = await coreClient();
    const byTask = new Map(tasks.map(task => [task.id, task]));
    const rows = [];
    for (const trial of launch.schedule) {
      onProgress({ ...trial, state: 'started', completed: rows.length, total: launch.schedule.length });
      const row = await runTrial({ task: byTask.get(trial.task_id), trial, request, out, replayFrom,
        launch, config, modelPolicy: modelPolicies?.[trial.arm], checkpoint, saveUnconfirmed });
      rows.push(row);
      onProgress({ ...trial, status: row.status, c_status: row.c_status, executor_calls: row.executor_calls,
        replay_calls: row.replay_calls, completed: rows.length, total: launch.schedule.length });
    }
    const qualification = studyQualification(study, rows, witness_policy);
    const { summary, pairs, report, witnessTrials } = pairedReport(rows, Object.keys(config.arms),
      replayFrom ? 'rejudge' : launch.transport, qualification);
    await writeJson(join(out, 'declaration.json'), launch);
    await writeJson(join(out, 'summary.json'), summary);
    await writeJson(join(out, 'pairs.json'), pairs);
    if (witnessTrials) await writeJson(join(out, 'witness-trials.json'), witnessTrials);
    await writeJson(join(out, 'results.json'), { declaration: launch, rows });
    await immutableOutput(join(out, 'report.md'), report);
    return summary;
  } finally {
    await release();
  }
}

export async function runPairedExperiment({ out, cohortPath, replayFrom, resume = false, live = false, cli, gates,
  capture, checkpoint = () => {}, onProgress = () => {} }) {
  if (!out || (replayFrom && (resume || live || cohortPath)) || (resume && cohortPath)) {
    throw new Error('Invalid paired experiment mode');
  }
  if (!replayFrom && !resume) {
    if (!cohortPath || (live && !cli && !capture)) throw new Error('Paired run requires --cohort and a model CLI if live');
    const cohort = await readFile(cohortPath);
    const { tasks, repeats, study, witness_policy, rule_profile } = readCohort(cohort);
    const config = studyConfiguration(study, witness_policy, rule_profile);
    const modelIdentity = { name: model, reasoning_effort: 'low', cli_sha256: cli ? hashBytes(await readFile(cli)) : null };
    const qualifications = live && study === 'witness-factorial'
      ? await qualifyFormalLaunch(gates, witness_policy, tasks, modelIdentity) : undefined;
    const init = { schema_version: 1, kind: 'paired-solve-factorial', transport: live ? 'model' : 'offline',
      model: modelIdentity,
      model_budget: config.budget, core_budget: coreBudget,
      ...(study ? { study, policies: policyIdentity(config.policies) } : { prompt: PAIRED_INSTRUCTIONS, response_schema: PAIRED_RESPONSE_SCHEMA }),
      ...(witness_policy ? { witness_policy } : {}),
      ...(rule_profile ? { rule_profile } : {}),
      ...(qualifications ? { qualifications } : {}), arms: config.arms, schedule: schedule(tasks, repeats, study) };
    await publishPairedRun(root, out, cohort, init, checkpoint);
  }
  return runArchivedPaired(replayFrom ?? out, { out, replayFrom, live, cli, capture, checkpoint, onProgress });
}

const help = 'Usage: node bin/ai-experiment.mjs --solve-cohort --cohort FILE --out NEW_DIR [--with-model --codex-js CLI_JS [--guided-gate RUN --witness-gate RUN]]\n' +
  '       node bin/ai-experiment.mjs --solve-cohort --resume RUN [--with-model --codex-js CLI_JS]\n' +
  '       node bin/ai-experiment.mjs --solve-cohort --rejudge RUN --out NEW_DIR';

export async function pairedExperimentMain(args) {
  const flags = new Map();
  for (let i = 0; i < args.length; i++) {
    const key = args[i];
    if (flags.has(key)) throw new Error(help);
    if (key === '--with-model') { flags.set(key, true); continue; }
    const value = args[++i];
    if (!['--out', '--cohort', '--resume', '--rejudge', '--codex-js', '--guided-gate', '--witness-gate'].includes(key) ||
        !value || value.startsWith('--')) throw new Error(help);
    flags.set(key, resolve(value));
  }
  const resume = flags.get('--resume');
  const replayFrom = flags.get('--rejudge');
  const out = flags.get('--out') ?? resume;
  const cohortPath = flags.get('--cohort');
  const live = flags.has('--with-model');
  const cli = flags.get('--codex-js');
  const gates = { 'guided-qualification': flags.get('--guided-gate'), 'witness-pilot': flags.get('--witness-gate') };
  if (!out || live !== Boolean(cli) || (resume && flags.has('--out')) ||
      ((gates['guided-qualification'] || gates['witness-pilot']) && (!live || !cohortPath || !gates['guided-qualification'] || !gates['witness-pilot'])) ||
      Number(Boolean(resume)) + Number(Boolean(replayFrom)) + Number(Boolean(cohortPath)) !== 1 || (replayFrom && live)) throw new Error(help);
  const summary = await runPairedExperiment({ out, cohortPath, replayFrom, resume: Boolean(resume), live, cli, gates,
    onProgress: item => console.log(JSON.stringify(item)) });
  console.log(JSON.stringify(summary, null, 2));
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  pairedExperimentMain(process.argv.slice(2)).catch(error => { console.error(error.message); process.exitCode = 1; });
}
