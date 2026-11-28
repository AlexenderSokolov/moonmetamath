import { randomUUID } from 'node:crypto';
import { mkdir, readFile, readdir } from 'node:fs/promises';
import { hostname } from 'node:os';
import { join, resolve } from 'node:path';
import { isDeepStrictEqual } from 'node:util';
import { coreClient, root } from './host.mjs';
import { candidateLabel, openRepairTask, requireFrozenCandidate, snapshot } from './repair-experiment.mjs';
import {
  isTokenCount, LIMITS, observeSearchRepair, SEARCH_REPAIR_INSTRUCTIONS,
  SEARCH_REPAIR_RESPONSE_SCHEMA, usageComplete, validateSearchRepairResponse,
} from './ai-policy.mjs';
import { codexPolicy, decodeCodexReceipt } from './ai-transport.mjs';
import { getRecord, hashBytes, hashJson, isAlive, publish, putRecord, readOptional, takeRun } from './repair-search-journal.mjs';
import { importArchivedRuntime, publishRunDirectory, stageRuntime } from './paired-runtime.mjs';
import { classifyC, cVerifierIdentity, verify } from '../scripts/oracle.mjs';

const model = 'gpt-6.1-sol';
const teardown_ms = 1000;
const modelBudget = { calls: 3, timeout_ms: LIMITS.call_timeout_ms, cumulative_ms: LIMITS.task_timeout_ms };
const coreBudget = { rounds: 4, labels_per_batch: 64, executor_calls: 1024 };
const arms = {
  baseline: { enhanced: false, candidate_limit: 1 },
  feedback: { enhanced: true, candidate_limit: 1 },
  candidates: { enhanced: false, candidate_limit: 2 },
  combined: { enhanced: true, candidate_limit: 2 },
};
const armOrders = [
  ['baseline', 'feedback', 'combined', 'candidates'],
  ['feedback', 'candidates', 'baseline', 'combined'],
  ['candidates', 'combined', 'feedback', 'baseline'],
  ['combined', 'baseline', 'candidates', 'feedback'],
];
const usageKeys = ['input_tokens', 'cached_input_tokens', 'output_tokens', 'reasoning_output_tokens'];
const readJson = async file => JSON.parse(await readFile(file));
const isTokens = list => Array.isArray(list) && list.every(token => typeof token === 'string');

function requireSame(actual, expected, what) {
  if (!isDeepStrictEqual(actual, expected)) throw new Error(`Changed ${what}`);
}

function validateCohort(cohort) {
  const repeats = cohort?.repeats ?? 3;
  if (cohort?.schema_version !== 1 || !Number.isInteger(repeats) || repeats < 1 || repeats > 3 ||
      !Array.isArray(cohort.tasks) || !cohort.tasks.length || cohort.tasks.length > 64) {
    throw new Error('Invalid search cohort');
  }
  const ids = new Set();
  for (const task of cohort.tasks) {
    if (typeof task?.id !== 'string' || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(task.id) ||
        task.id.length > 64 || ids.has(task.id) ||
        (task.partition !== undefined && !['diagnostic', 'holdout'].includes(task.partition)) ||
        typeof task.target_label !== 'string' || !isTokens(task.goal) || !task.goal.length ||
        !isTokens(task.initial_labels ?? []) || !isTokens(task.first_labels) || !task.first_labels.length ||
        task.first_labels.length > coreBudget.labels_per_batch || typeof task.expected_code !== 'string' ||
        !task.answer || !['current', 'checkpoint'].includes(task.answer.base) || !isTokens(task.answer.labels) ||
        !task.answer.labels.length || task.answer.labels.length > coreBudget.labels_per_batch ||
        (task.offline_rounds !== undefined &&
          (!Array.isArray(task.offline_rounds) || task.offline_rounds.length > modelBudget.calls ||
            task.offline_rounds.some(batch => !Array.isArray(batch) || batch.length > 2)))) {
      throw new Error('Invalid frozen search task');
    }
    if (!task.bundle || Object.keys(task.bundle).some(key => !['entry', 'sources'].includes(key)) ||
        typeof task.bundle.entry !== 'string' || !Array.isArray(task.bundle.sources) ||
        task.bundle.sources.some(source => !source || typeof source.source_id !== 'string' || typeof source.text !== 'string')) {
      throw new Error(`Invalid source bundle: ${task.id}`);
    }
    const main = task.bundle.sources.find(source => source.source_id === task.bundle.entry);
    if (!main || hashBytes(main.text) !== task.source_sha256) throw new Error(`Changed main source: ${task.id}`);
    ids.add(task.id);
  }
  return { tasks: cohort.tasks, repeats };
}

function schedule(tasks, repeats) {
  return Array.from({ length: repeats }, (_, index) => tasks.flatMap((task, offset) => {
    const order = armOrders[(index + offset) % armOrders.length];
    return order.map(arm => ({ task_id: task.id, repeat: index + 1, arm }));
  })).flat();
}

async function identities(cli, replayModel) {
  const code = [
    'dist/moonmetamath-core.mjs', 'bin/repair-experiment.mjs', 'bin/repair-search-experiment.mjs',
    'bin/repair-search-journal.mjs', 'bin/ai-policy.mjs', 'bin/ai-transport.mjs', 'bin/host.mjs', 'scripts/oracle.mjs', 'web/c-verdict.mjs',
  ];
  const files = Object.fromEntries(await Promise.all(code.map(async file => [file, hashBytes(await readFile(join(root, file)))])));
  const oracle = await cVerifierIdentity();
  if (!oracle.executableSha256) throw new Error('Independent Metamath C verifier is unavailable');
  return {
    files, oracle, node: process.version, platform: process.platform,
    model: replayModel ?? { name: model, reasoning_effort: 'low', cli_sha256: cli ? hashBytes(await readFile(cli)) : null },
  };
}

async function prepare(request, task) {
  const opened = await openRepairTask(request, task, { search: true });
  try {
    const firstCandidates = [{ base: 'current', labels: task.first_labels }];
    const first = await opened.submit(opened.initial, { candidates: firstCandidates });
    if ((first.attempts[0]?.failure?.code ?? first.failure?.code) !== task.expected_code ||
        first.state !== 'open' || first.next_round !== 2) {
      throw new Error(`Frozen search failure did not reproduce: ${task.id}`);
    }
    const witness = {
      canonical_sha256: hashBytes(opened.canonicalText),
      rules_sha256: hashJson(opened.rules),
      initial_sha256: hashJson(snapshot(opened.initial)),
      first_sha256: hashJson(snapshot(first)),
      observation_sha256: Object.fromEntries(Object.entries(arms).map(([arm, options]) =>
        [arm, hashJson(observeSearchRepair(first, opened.rules, options, firstCandidates))])),
    };
    return { opened, first, firstCandidates, witness };
  } catch (error) {
    await opened.close();
    throw error;
  }
}

async function checkArchivedOracle(directory, stage, expectedSha, oracleIdentity) {
  if (!/^c-[a-f0-9-]{36}$/.test(stage.directory)) throw new Error('Invalid C receipt path');
  const folder = join(directory, stage.directory);
  const oracle = await readJson(join(folder, 'result.json'));
  const [stdout, stderr] = await Promise.all(['stdout.txt', 'stderr.txt'].map(file => readFile(join(folder, file), 'utf8')));
  const exeSha = oracleIdentity.executableSha256;
  if (stage.result_sha256 !== hashJson(oracle) || oracle.inputSha256Before !== expectedSha ||
      oracle.inputSha256 !== expectedSha || oracle.executableSha256Before !== exeSha ||
      oracle.executableSha256 !== exeSha || oracle.stdoutSha256 !== hashBytes(stdout) ||
      oracle.stderrSha256 !== hashBytes(stderr) ||
      !isDeepStrictEqual(oracle.command.slice(1), oracleIdentity.command_template)) {
    throw new Error('Changed independent C receipt or input');
  }
  if (!oracle.error && oracle.status !== 'error' &&
      oracle.status !== classifyC(stdout, stderr, oracle.exitCode, null, { requireProof: true }).status) {
    throw new Error('C receipt classification mismatch');
  }
  return oracle;
}

export async function checkCandidate(opened, state, directory, identity, archived, checkpoint, label = candidateLabel) {
  const candidate = await opened.export();
  if (candidate.new_label !== label) throw new Error('Unexpected search candidate label');
  requireSame(state.view.goal, opened.goal, 'candidate goal');
  requireFrozenCandidate(candidate.text, opened.canonicalText, label, opened.goal);
  const sha = hashBytes(candidate.text);
  if (archived) {
    requireSame(hashBytes(await readFile(join(archived, 'candidate.mm'))), sha, 'archived candidate');
    const previous = await getRecord(join(archived, 'c-verdict.json'));
    if (!previous) throw new Error('Missing archived C receipt');
    await checkArchivedOracle(archived, previous, sha, identity);
  }
  const path = join(directory, 'candidate.mm');
  const existing = await readOptional(path);
  if (!existing) await publish(path, candidate.text);
  else requireSame(hashBytes(existing), sha, 'saved candidate');
  const stageFile = join(directory, 'c-verdict.json');
  let checked = await getRecord(stageFile);
  if (!checked) {
    const attempt = `c-${randomUUID()}`;
    const oracle = await verify(path, join(directory, attempt), 'metamath-exe', { requireProof: true });
    checked = { directory: attempt, result_sha256: hashJson(oracle) };
    await checkArchivedOracle(directory, checked, sha, identity);
    await putRecord(stageFile, checked);
    await checkpoint('after_c', { directory });
  }
  const oracle = await checkArchivedOracle(directory, checked, sha, identity);
  return { export_sha256: sha, oracle: { status: oracle.status, ...checked } };
}

async function preflight(request, task, directory, identity) {
  await mkdir(directory, { recursive: true });
  const file = join(directory, 'context.json');
  const { opened, first, firstCandidates, witness } = await prepare(request, task);
  try {
    const plain = observeSearchRepair(first, opened.rules, arms.baseline, firstCandidates);
    const { checkpoint_stack, finish_reason, ...feedbackOnly } = observeSearchRepair(first, opened.rules, arms.feedback, firstCandidates);
    requireSame(feedbackOnly, plain, 'feedback intervention');
    const { candidate_limit, ...candidateOnly } = observeSearchRepair(first, opened.rules, arms.candidates, firstCandidates);
    const { candidate_limit: plainLimit, ...common } = plain;
    requireSame(candidateOnly, common, 'candidate intervention');
    if (candidate_limit !== 2 || plainLimit !== 1) throw new Error('Wrong candidate limit');
    const intended = validateSearchRepairResponse({ candidates: [task.answer] }, plain);
    const completion = await opened.submit(first, intended);
    if (completion.state !== 'candidate') throw new Error(`Frozen answer did not complete: ${task.id}`);
    const exported = await checkCandidate(opened, completion, directory, identity, undefined, () => {});
    if (exported.oracle.status !== 'valid') throw new Error(`C rejected frozen answer: ${task.id}`);
    const context = { ...witness, answer_sha256: exported.export_sha256 };
    const saved = await getRecord(file);
    if (saved) requireSame(context, saved, 'preflight context');
    else await putRecord(file, context);
    return context;
  } finally {
    await opened.close();
  }
}

export function measureUsage(raw) {
  let usage = null;
  for (const line of String(raw?.stdout ?? '').split(/\r?\n/)) {
    try {
      const event = JSON.parse(line);
      if (event?.type === 'turn.completed' && event.usage) usage = Object.fromEntries(
        usageKeys.filter(key => isTokenCount(event.usage[key])).map(key => [key, event.usage[key]]),
      );
    } catch {}
  }
  return usage;
}

export async function captureModel(policy, observation, timeout_ms) {
  const started = performance.now();
  const controller = new AbortController();
  let childPid;
  let deadline;
  let teardown;
  const unconfirmed = Symbol('unconfirmed model teardown');
  const expiry = new Promise(resolveExpiry => {
    deadline = setTimeout(() => {
      controller.abort();
      teardown = setTimeout(() => resolveExpiry(unconfirmed), teardown_ms);
    }, timeout_ms);
  });
  const invocation = Promise.resolve().then(() => policy(observation, {
    signal: controller.signal, timeout_ms, onSpawn: pid => { childPid = pid; },
  })).catch(error => ({
    transport: 'official-codex-cli-chatgpt-auth', stdout: '', stderr: '',
    exit_code: null, reason: String(error.message).slice(0, 4096), timed_out: controller.signal.aborted,
  }));
  try {
    const raw = await Promise.race([invocation, expiry]);
    if (raw === unconfirmed) {
      const error = new Error('Model termination was not confirmed; the dispatched round remains unresolved');
      error.code = 'MODEL_TEARDOWN_UNCONFIRMED';
      error.workerPid = childPid ?? process.pid;
      throw error;
    }
    return { ...raw, timed_out: raw.timed_out || controller.signal.aborted, duration_ms: Math.round(performance.now() - started) };
  } finally {
    clearTimeout(deadline);
    clearTimeout(teardown);
  }
}

export function readModel(receipt, observation) {
  const usage = measureUsage(receipt.raw);
  if (receipt.raw.timed_out) return { status: 'timeout', usage };
  let decoded;
  try { decoded = decodeCodexReceipt(receipt.raw); }
  catch {
    const status = receipt.raw.timed_out ? 'timeout' :
      receipt.raw.reason || receipt.raw.exit_code !== 0 ? 'transport_error' : 'invalid_response';
    return { status, usage };
  }
  try {
    const proposal = validateSearchRepairResponse(decoded.response, observation);
    return { status: proposal.candidates.length ? 'proposed' : 'gave_up', usage, proposal };
  } catch {
    return { status: 'invalid_batch', usage };
  }
}

async function modelRound({ policy, directory, archive, observation, round, remaining, checkpoint, saveUnconfirmed }) {
  const observed = hashJson(observation);
  const source = archive ?? directory;
  const dispatchFile = join(source, 'dispatch.json');
  let dispatch = await getRecord(dispatchFile);
  if (!dispatch) {
    if (archive) throw new Error('Missing archived dispatch');
    if (!policy) throw new Error('Live resume requires --with-model and the frozen Codex CLI');
    const timeout_ms = Math.min(modelBudget.timeout_ms, remaining);
    dispatch = { round, observation_sha256: observed, timeout_ms };
    await checkpoint('before_dispatch', { directory, round });
    await putRecord(dispatchFile, dispatch);
    await checkpoint('after_dispatch', { directory, round });
    let raw;
    try { raw = await captureModel(policy, observation, timeout_ms); }
    catch (error) {
      if (error.code === 'MODEL_TEARDOWN_UNCONFIRMED') await saveUnconfirmed(error.workerPid);
      throw error;
    }
    await checkpoint('before_reply', { directory, round });
    await putRecord(join(directory, 'reply.json'), { dispatch_sha256: hashJson(dispatch), raw });
    await checkpoint('after_reply', { directory, round });
  }
  requireSame(dispatch, { round, observation_sha256: observed, timeout_ms: Math.min(modelBudget.timeout_ms, remaining) }, 'dispatch identity');
  const receipt = await getRecord(join(source, 'reply.json'));
  if (receipt) requireSame(receipt.dispatch_sha256, hashJson(dispatch), 'reply dispatch binding');
  if (archive) {
    if (!await getRecord(join(directory, 'dispatch.json'))) await putRecord(join(directory, 'dispatch.json'), dispatch);
    if (receipt && !await getRecord(join(directory, 'reply.json'))) await putRecord(join(directory, 'reply.json'), receipt);
  }
  if (!receipt) return { status: 'completion_unknown', usage: null, duration_ms: null };
  return { ...readModel(receipt, observation), duration_ms: receipt.raw.duration_ms };
}

function executionWork(state) {
  return (state.attempts ?? []).reduce((sum, attempt) => sum + attempt.replay_calls, 0);
}

function retryOutcomes(previous, proposal, state) {
  return previous.filter(attempt => attempt.failure?.rule && !attempt.failure.rule_truncated).map(attempt => {
    const { rule, code, action_index } = attempt.failure;
    const outcomes = state.attempts.map((native, index) => {
      const slot = action_index;
      if (!Number.isInteger(slot) || proposal.candidates[index].labels[slot] !== rule || slot >= native.attempted) return 'not_revisited';
      if (slot < native.applied) return 'rule_passed';
      if (native.failure?.action_index === slot && native.failure.code === code) return 'same_rule_and_code_failed';
      return 'different_failure';
    });
    return { previous_candidate: attempt.index, previous_base: attempt.base, action_index, rule, outcomes };
  });
}

async function runTrial({ request, task, trial, directory, archive, context, identity, transport, policy, checkpoint, saveUnconfirmed }) {
  await mkdir(directory, { recursive: true });
  const { opened, first, firstCandidates, witness } = await prepare(request, task);
  const { answer_sha256, ...frozenWitness } = context;
  try {
    requireSame(witness, frozenWitness, 'trial context');
    const rounds = [];
    let state = first;
    let previousCandidates = firstCandidates;
    let previousRetries = [];
    let model_ms = 0;
    let model_calls = 0;
    let status = 'not_completed';
    let replayed_steps = executionWork(first);
    const offline = task.offline_rounds ?? [[task.answer]];
    for (let number = 0; number < modelBudget.calls && state.state === 'open'; number++) {
      const started = performance.now();
      const round = state.next_round;
      const observation = observeSearchRepair(state, opened.rules, arms[trial.arm], previousCandidates);
      observation.previous_retries = previousRetries;
      const localRound = join(directory, `round-${round}`);
      const archivedRound = archive ? join(archive, `round-${round}`) : undefined;
      let result;
      if (transport === 'model') {
        if (model_ms >= modelBudget.cumulative_ms) {
          status = 'model_time_limit';
          break;
        }
        await mkdir(localRound, { recursive: true });
        result = await modelRound({ policy, directory: localRound, archive: archivedRound, observation,
          round, remaining: modelBudget.cumulative_ms - model_ms, checkpoint, saveUnconfirmed });
        model_calls++;
        model_ms += result.duration_ms ?? 0;
      } else {
        if (number >= offline.length) break;
        const proposal = validateSearchRepairResponse({
          candidates: offline[number].slice(0, arms[trial.arm].candidate_limit),
        }, observation);
        result = { status: proposal.candidates.length ? 'proposed' : 'gave_up', proposal };
        await mkdir(localRound, { recursive: true });
      }
      const step = { round, observation, ...result };
      if (result.status === 'proposed') {
        state = await opened.submit(state, result.proposal);
        previousCandidates = result.proposal.candidates;
        previousRetries = retryOutcomes(observation.previous_attempts, result.proposal, state);
        step.retry_outcomes = previousRetries;
        step.result = snapshot(state);
        replayed_steps += executionWork(state);
      }
      const stepFile = join(localRound, 'execution.json');
      const savedStep = await getRecord(stepFile);
      const prior = archivedRound && await getRecord(join(archivedRound, 'execution.json'));
      for (const existing of [savedStep, prior]) {
        if (!existing) continue;
        const { elapsed_ms, ...payload } = existing;
        if (!isTokenCount(elapsed_ms)) throw new Error('Invalid archived elapsed time');
        requireSame(step, payload, 'saved native execution');
      }
      if (archivedRound && !prior) throw new Error('Missing archived native execution');
      const timed = { ...step, elapsed_ms: savedStep?.elapsed_ms ?? prior?.elapsed_ms ?? Math.round(performance.now() - started) };
      if (!savedStep) await putRecord(stepFile, timed);
      rounds.push(timed);
      if (result.status !== 'proposed') { status = result.status; break; }
    }
    let checked;
    if (state.state === 'candidate') {
      checked = await checkCandidate(opened, state, directory, identity, archive, checkpoint);
      status = checked.oracle.status === 'valid' ? 'verified' : `oracle_${checked.oracle.status}`;
    }
    const record = {
      ...trial, partition: task.partition ?? 'diagnostic', failure_family: task.expected_code,
      source_sha256: task.source_sha256, status,
      first: snapshot(first), rounds, final: snapshot(state), replayed_steps,
      model_calls, model_ms, executor_calls: state.work_used, ...checked,
    };
    const file = join(directory, 'record.json');
    const saved = await getRecord(file);
    if (saved) requireSame(saved, record, 'search trial record');
    else await putRecord(file, record);
    if (archive) {
      const previous = await getRecord(join(archive, 'record.json'));
      if (!previous) throw new Error('Missing archived trial record');
      const { oracle: priorOracle, status: priorStatus, ...previousLocal } = previous;
      const { oracle, status, ...newLocal } = record;
      requireSame(newLocal, previousLocal, 'archived trial identity');
      if (!oracle) requireSame(status, priorStatus, 'archived terminal status');
    }
    return record;
  } finally {
    await opened.close();
  }
}

function summarizeRows(rows) {
  const status_counts = {};
  const tokens = Object.fromEntries(usageKeys.map(key => [key, { known_total: 0, reported: 0 }]));
  let exact_usage_calls = 0;
  let model_dispatches = 0;
  let model_ms = 0;
  let reported_model_durations = 0;
  let elapsed_ms = 0;
  let executor_calls = 0;
  let replayed_steps = 0;
  for (const row of rows) {
    status_counts[row.status] = (status_counts[row.status] ?? 0) + 1;
    model_dispatches += row.model_calls;
    model_ms += row.model_ms;
    executor_calls += row.executor_calls;
    replayed_steps += row.replayed_steps;
    for (const step of row.rounds) {
      elapsed_ms += step.elapsed_ms;
      if (isTokenCount(step.duration_ms)) reported_model_durations++;
      if (usageComplete(step.usage)) exact_usage_calls++;
      for (const key of usageKeys) {
        if (!isTokenCount(step.usage?.[key])) continue;
        tokens[key].known_total += step.usage[key];
        tokens[key].reported++;
      }
    }
  }
  return { trials: rows.length, verified: status_counts.verified ?? 0, status_counts, model_dispatches,
    exact_usage_calls, usage: tokens, model_ms, reported_model_durations, round_elapsed_ms: elapsed_ms, executor_calls, replayed_steps };
}

function moves(row) {
  return row.rounds.flatMap(step => {
    const selected = step.result?.selected_candidate;
    if (!Number.isInteger(selected)) return [];
    const proposal = step.proposal.candidates[selected];
    return [[proposal.base, ...proposal.labels.slice(0, step.result.attempts[selected].applied)]];
  }).flat();
}

const valid = row => row.status === 'verified';
const comparable = row => !['completion_unknown', 'transport_error', 'timeout', 'oracle_error', 'oracle_not_available'].includes(row.status);
const contrasts = [
  ['feedback_at_one', 'baseline', 'feedback'],
  ['feedback_at_two', 'candidates', 'combined'],
  ['candidates_with_baseline_feedback', 'baseline', 'candidates'],
  ['candidates_with_enhanced_feedback', 'feedback', 'combined'],
  ['both_against_baseline', 'baseline', 'combined'],
];

function compareRows(rows) {
  const bundle = new Map();
  for (const row of rows) {
    const key = `${row.task_id}:${row.repeat}`;
    if (!bundle.has(key)) bundle.set(key, {});
    bundle.get(key)[row.arm] = row;
  }
  return [...bundle.values()].flatMap(group => contrasts.map(([contrast, first, second]) => {
    const left = group[first];
    const right = group[second];
    const a = moves(left), b = moves(right);
    let index = 0;
    while (index < a.length && index < b.length && a[index] === b[index]) index++;
    const first_difference = index === a.length && index === b.length ? null :
      { position: index, baseline: a[index] ?? null, treatment: b[index] ?? null };
    const result = !comparable(left) || !comparable(right) ? 'incomplete_pair' :
      valid(left) === valid(right) ? (valid(left) ? 'both_verified' : 'neither_verified') :
        valid(right) ? 'treatment_win' : 'reverse_win';
    return { task_id: left.task_id, partition: left.partition, failure_family: left.failure_family,
      repeat: left.repeat, contrast, baseline: first, treatment: second, result, first_difference };
  }));
}

function repeatability(pairs) {
  const counts = new Map();
  for (const pair of pairs) {
    const key = `${pair.contrast}:${pair.task_id}`;
    const tally = counts.get(key) ?? { contrast: pair.contrast, task_id: pair.task_id, partition: pair.partition,
      failure_family: pair.failure_family, wins: 0, reversals: 0, incomplete: 0 };
    if (pair.result === 'treatment_win') tally.wins++;
    if (pair.result === 'reverse_win') tally.reversals++;
    if (pair.result === 'incomplete_pair') tally.incomplete++;
    counts.set(key, tally);
  }
  const task_findings = [...counts.values()].map(row => ({ ...row, repeatable: row.wins >= 2 && !row.reversals && !row.incomplete }));
  const families = new Map();
  for (const row of task_findings.filter(item => item.repeatable)) {
    const key = `${row.contrast}:${row.partition}:${row.failure_family}`;
    const group = families.get(key) ?? { contrast: row.contrast, partition: row.partition,
      failure_family: row.failure_family, tasks: [] };
    group.tasks.push(row.task_id);
    families.set(key, group);
  }
  return { task_findings, family_findings: [...families.values()].filter(group => group.tasks.length >= 2) };
}

function report(summary) {
  const header = [
    '# MoonMetamath 搜索修复评测',
    '',
    `来源 ${summary.transport}，共 ${summary.recorded_attempts} 个试验单元。`,
    '',
    '| 组别 | C 通过／试验单元 | 派发次数 | 完整用量返回次数 | 已知输入 token | 已知输出 token | 执行器调用 | 重放 | 已知模型毫秒（已知次数／派发） |',
    '| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |',
  ];
  const armsRows = Object.entries(summary.arms).map(([name, arm]) =>
    `| ${name} | ${arm.verified}/${arm.trials} | ${arm.model_dispatches} | ${arm.exact_usage_calls} | ${arm.usage.input_tokens.known_total} | ${arm.usage.output_tokens.known_total} | ${arm.executor_calls} | ${arm.replayed_steps} | ${arm.reported_model_durations ? arm.model_ms : '—'} (${arm.reported_model_durations}/${arm.model_dispatches}) |`);
  const tasks = summary.task_rows.map(({ task_id, by_arm }) =>
    `| ${task_id} | ${Object.keys(arms).map(arm => `${by_arm[arm].verified}/${by_arm[arm].trials}`).join(' | ')} |`);
  return [...header, ...armsRows, '', '| 任务 | baseline | feedback | candidates | combined |',
    '| --- | ---: | ---: | ---: | ---: |', ...tasks, '',
    '已知用量仅汇总有记录的计数。离线和离线复判没有发起新的模型调用。',
    '逐次候选、基线、诊断、裁决、用量和耗时在 results.json，逐对首处分歧在 pairs.json。',
    '',
  ].join('\n');
}

async function writeOutput(file, payload) {
  const bytes = Buffer.from(payload);
  const previous = await readOptional(file);
  if (!previous) await publish(file, bytes);
  else requireSame(hashBytes(bytes), hashBytes(previous), 'saved report');
}

async function initializeRun(out, cohort, launch, checkpoint) {
  await publishRunDirectory(out, async staging => {
    await writeOutput(join(staging, 'cohort.json'), cohort);
    await writeOutput(join(staging, 'launch.json'), launch);
    if (JSON.parse(launch).run_mode === 'source') {
      const identity = await stageRuntime(root, staging);
      await putRecord(join(staging, 'runtime.json'), { launch_sha256: hashBytes(launch), identity });
    }
  }, checkpoint);
}

async function archivedRepairRunner(source) {
  const runtime = await getRecord(join(source, 'runtime.json'));
  if (!runtime) return null;
  const launch = await readFile(join(source, 'launch.json'));
  if (hashBytes(launch) !== runtime.launch_sha256) throw new Error('Changed archived repair launch');
  return importArchivedRuntime(source, runtime.identity, 'bin/repair-search-experiment.mjs');
}

export async function runSearchExperiment({
  out, cohortPath, replayFrom, resume = false, live = false, cli, capture,
  onProgress = () => {}, checkpoint = () => {}, archived = false,
}) {
  if (!archived && (resume || replayFrom)) {
    const runner = await archivedRepairRunner(replayFrom ?? out);
    if (runner) return runner.runSearchExperiment({ out, replayFrom, resume, live, cli, capture, onProgress, checkpoint, archived: true });
  }
  const previous = replayFrom ? await readJson(join(replayFrom, 'declaration.json')) : null;
  if (previous && previous.run_mode !== 'source') throw new Error('Rejudge requires an original search run');
  if (resume) {
    const launchBytes = await readOptional(join(out, 'launch.json'));
    if (!launchBytes) throw new Error('Run initialization did not publish a launch record; use the original command with a new output directory');
    if (JSON.parse(launchBytes).run_mode !== 'source') throw new Error('Offline rejudge directories cannot be resumed');
  }
  const bytes = await readFile(join(replayFrom ?? out, 'cohort.json'))
    .catch(error => {
      if (cohortPath && error.code === 'ENOENT') return readFile(cohortPath);
      throw error;
    });
  const { tasks, repeats } = validateCohort(JSON.parse(bytes));
  const identity = await identities(cli, previous?.identity?.model);
  const transport = previous?.source_transport ?? (live ? 'model' : 'offline');
  const locked = {
    schema_version: 1, kind: 'repair-search-factorial',
    cohort_sha256: hashBytes(bytes), identity, source_transport: transport, arms,
    prompt: SEARCH_REPAIR_INSTRUCTIONS, response_schema: SEARCH_REPAIR_RESPONSE_SCHEMA,
    model_budget: modelBudget, core_budget: coreBudget, repeats,
    schedule: schedule(tasks, repeats),
  };
  const launch = { ...locked, run_mode: replayFrom ? 'rejudge' : 'source',
    ...(previous ? { archived_declaration_sha256: hashJson(previous) } : {}) };
  const launchBytes = JSON.stringify(launch, null, 2) + '\n';
  if (!resume) {
    await initializeRun(out, bytes, launchBytes, checkpoint);
    if (!replayFrom) {
      const runner = await archivedRepairRunner(out);
      return runner.runSearchExperiment({ out, resume: true, live, cli, capture, onProgress, checkpoint, archived: true });
    }
  }
  const release = await takeRun(out);
  try {
    requireSame(await readJson(join(out, 'launch.json')), launch, 'launch identity');
    const stopped = join(out, 'model-stops');
    await mkdir(stopped, { recursive: true });
    for (const file of await readdir(stopped)) {
      if (!file.endsWith('.json')) continue;
      const guard = await getRecord(join(stopped, file));
      if (guard.host !== hostname() || isAlive(guard.pid)) {
        throw new Error(`Previous model termination remains unconfirmed: ${guard.host} PID ${guard.pid}`);
      }
    }
    const saveUnconfirmed = pid => putRecord(join(stopped, `${randomUUID()}.json`), { pid, host: hostname() });
    const request = await coreClient();
    const context = {};
    if (previous) {
      const { context: originalContext, run_mode: originalMode, ...original } = previous;
      requireSame(locked, original, 'archived experiment identity');
    }
    for (const task of tasks) {
      context[task.id] = await preflight(request, task, join(out, 'preflight', task.id), identity.oracle);
    }
    if (previous) requireSame(context, previous.context, 'archived task contexts');
    const declaration = { ...launch, context };
    await writeOutput(join(out, 'declaration.json'), JSON.stringify(declaration, null, 2) + '\n');
    const policy = !previous && live ? (capture ?? codexPolicy({
      cli: resolve(cli), model, instructions: SEARCH_REPAIR_INSTRUCTIONS,
      responseSchema: SEARCH_REPAIR_RESPONSE_SCHEMA, captureReceipt: true,
    })) : undefined;
    const byTask = new Map(tasks.map(task => [task.id, task]));
    const rows = [];
    for (const trial of locked.schedule) {
      const relative = join(trial.task_id, `repeat-${trial.repeat}`, trial.arm);
      const row = await runTrial({
        request, task: byTask.get(trial.task_id), trial, context: context[trial.task_id],
        identity: identity.oracle, directory: join(out, relative),
        archive: replayFrom && join(replayFrom, relative), transport, policy, checkpoint, saveUnconfirmed,
      });
      rows.push(row);
      onProgress({ ...trial, status: row.status, executor_calls: row.executor_calls,
        replayed_steps: row.replayed_steps, model_calls: row.model_calls });
    }
    const pairs = compareRows(rows);
    const summary = {
      transport: replayFrom ? 'rejudge' : transport, recorded_attempts: rows.length,
      arms: Object.fromEntries(Object.keys(arms).map(arm => [arm, summarizeRows(rows.filter(row => row.arm === arm))])),
      task_rows: tasks.map(task => ({
        task_id: task.id, by_arm: Object.fromEntries(Object.keys(arms).map(arm =>
          [arm, summarizeRows(rows.filter(row => row.task_id === task.id && row.arm === arm))])),
      })),
      oracle_errors: rows.filter(row => row.status.startsWith('oracle_')).length,
      host_errors: 0,
      ...(transport === 'model' ? repeatability(pairs) : {}),
    };
    await writeOutput(join(out, 'pairs.json'), JSON.stringify(pairs, null, 2) + '\n');
    await writeOutput(join(out, 'summary.json'), JSON.stringify(summary, null, 2) + '\n');
    await writeOutput(join(out, 'results.json'), JSON.stringify({ declaration, rows }, null, 2) + '\n');
    await writeOutput(join(out, 'report.md'), report(summary));
    return summary;
  } finally {
    await release();
  }
}
