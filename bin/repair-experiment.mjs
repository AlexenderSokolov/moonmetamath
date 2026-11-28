import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { createHash } from 'node:crypto';
import { isDeepStrictEqual } from 'node:util';
import { coreClient, root } from './host.mjs';
import { loadTasks } from './ai-experiment.mjs';
import { loadRepairTasks } from './repair-tasks.mjs';
import { LIMITS, REPAIR_INSTRUCTIONS, REPAIR_RESPONSE_SCHEMA, observeRepair, validateRepairResponse, usageComplete, isTokenCount } from './ai-policy.mjs';
import { codexPolicy, decodeCodexReceipt } from './ai-transport.mjs';
import { immutableOutput, importArchivedRuntime, publishPairedRejudge, publishPairedRun, readArchivedSource } from './paired-runtime.mjs';
import { getRecord, readOptional, takeRun } from './repair-search-journal.mjs';
import { modelStoppageGuard, solveModelRound, writeSolveRecord } from './solve-archive.mjs';
import { verify } from '../scripts/oracle.mjs';

export const REPAIR_ARMS = Object.freeze({
  original: Object.freeze({ evidence: false, rollback: false }),
  evidence: Object.freeze({ evidence: true, rollback: false }),
  rollback: Object.freeze({ evidence: false, rollback: true }),
  combined: Object.freeze({ evidence: true, rollback: true }),
});
export const candidateLabel = 'ai-repair-candidate';
const originalActionsFile = 'examples/repair-original-actions.json';
const archivedRepair = { kind: 'repair-factorial-archive', entry: 'bin/repair-experiment.mjs' };
const noCheckpoint = () => {};
const usageKeys = ['input_tokens', 'cached_input_tokens', 'output_tokens', 'reasoning_output_tokens'];
const readJson = async file => JSON.parse(await readFile(file, 'utf8'));
const writeJson = (file, value) => writeFile(file, JSON.stringify(value, null, 2) + '\n', { flag: 'wx' });
const sha256 = data => createHash('sha256').update(data).digest('hex');

function requireCore(response) {
  if (response.status !== 'ok') {
    throw new Error(`Native ${response.operation} rejected: ${response.diagnostics?.[0]?.code ?? 'Unknown'}`);
  }
  return response.data;
}

export function snapshot(state) {
  const { repair_id, ...data } = state;
  return data;
}

// Both exporters serialize the fixed declaration prefix identically. Mask only the
// one pending proof slot in the baseline, then compare every other byte exactly.
export function requireFrozenCandidate(text, canonical, label, goal) {
  const marker = `${label} $p ${goal.join(' ')} $= ? $.`;
  const lines = canonical.split('\n');
  const index = lines.indexOf(marker);
  if (index <= 0 || lines.lastIndexOf(marker) !== index) throw new Error('Expected one frozen goal slot');
  const head = lines.slice(0, index).join('\n') + '\n' + marker.slice(0, -4);
  const tail = ' $.\n' + lines.slice(index + 1).join('\n');
  const proof = text.slice(head.length, text.length - tail.length);
  if (!text.startsWith(head) || !text.endsWith(tail) || !/^[A-Za-z0-9_.-]+(?: [A-Za-z0-9_.-]+)*$/.test(proof)) {
    throw new Error('Candidate changed the frozen goal or declaration context');
  }
}

async function loadLockedTasks(request) {
  const repair = await loadRepairTasks(request);
  const original = await loadTasks();
  const locked = await readJson(join(root, originalActionsFile));
  if (repair.length !== 12 || locked.schema_version !== 1 || locked.tasks.length !== original.length) {
    throw new Error('Unexpected repair or original regression cohort size');
  }
  original.forEach((task, index) => {
    const row = locked.tasks[index];
    if (row.id !== task.id || row.source_sha256 !== task.source_sha256 || !Array.isArray(row.labels) ||
        !row.labels.length || row.labels.length > LIMITS.max_actions_per_call || row.labels.some(label => typeof label !== 'string')) {
      throw new Error(`Original regression lock mismatch: ${task.id}`);
    }
    task.answer = { base: 'current', labels: row.labels };
  });
  return { repair, original };
}

export async function openRepairTask(request, task, { search = false, paired, collectRules = true, exportLabel = candidateLabel } = {}) {
  requireCore(await request({ operation: 'reset' }));
  const database = requireCore(await request({ operation: 'load', ...task.bundle }));
  const database_id = database.database_id;
  const target_label = task.target_label;
  const report = await request({ operation: 'verify', database_id });
  if (report.status !== 'ok' || !['valid', 'incomplete'].includes(report.outcome)) throw new Error('Unverified task prefix');
  const initial = requireCore(await request({
    operation: 'repair_start', database_id, target_label, initial_labels: task.initial_labels ?? [],
    ...(paired ? { mode: 'paired_search', ...paired } : search ? { mode: 'search' } : {}),
  }));
  const goal = task.goal ?? initial.view.goal;
  if (!goal || initial.view.target_label !== target_label || !isDeepStrictEqual(goal, initial.view.goal)) {
    throw new Error('Native repair session changed the fixed target');
  }
  const rules = [];
  const rulesPage = async fields => requireCore(await request({ operation: 'rules', database_id, target_label, ...fields }));
  const rulesExact = async labels => requireCore(await request({ operation: 'rules_exact', database_id, target_label, labels }));
  for (let offset = 0; collectRules; offset += 100) {
    const page = await rulesPage({ offset, limit: 100 });
    if (page.total > 1000) throw new Error('Rule collection exceeded fixed task bounds');
    rules.push(...page.rules);
    if (rules.length === page.total) break;
    if (!page.rules.length || rules.length > page.total) throw new Error('Incomplete native rule page');
  }

  const canonical = requireCore(await request({
    operation: 'create_goal', database_id, context_label: target_label, new_label: exportLabel, goal,
  }));
  if (canonical.sources.length !== 1) throw new Error('Expected a canonical single-source goal');
  const canonicalText = canonical.sources[0].text;
  requireCore(await request({ operation: 'unload_database', database_id: canonical.database_id }));
  const repair_id = initial.repair_id;
  return {
    initial, rules, rulesPage, rulesExact, goal, canonicalText,
    plan: async () => requireCore(await request({ operation: 'goal_plan', repair_id })),
    submit: async (state, proposal) => requireCore(await request({
      operation: search || paired ? 'repair_try' : 'repair_submit',
      repair_id, expected_round: state.next_round, ...proposal,
    })),
    export: async () => requireCore(await request({ operation: 'repair_export', repair_id, new_label: exportLabel })),
    close: async () => {
      requireCore(await request({ operation: 'repair_close', repair_id }));
      requireCore(await request({ operation: 'unload_database', database_id }));
    },
  };
}

async function callRepairPolicy(policy, observation) {
  const started = Date.now();
  const controller = new AbortController();
  let timer;
  try {
    const response = await Promise.race([
      Promise.resolve().then(() => policy(observation, { signal: controller.signal, timeout_ms: LIMITS.call_timeout_ms })),
      new Promise((_, reject) => {
        timer = setTimeout(() => {
          controller.abort();
          reject(Object.assign(new Error('Model call deadline'), { code: 'TIMEOUT' }));
        }, LIMITS.call_timeout_ms);
      }),
    ]);
    return { ...response, duration_ms: Date.now() - started };
  } catch (error) {
    return { error: String(error.message), timed_out: error.code === 'TIMEOUT', warnings: error.warnings ?? [], duration_ms: Date.now() - started };
  } finally {
    clearTimeout(timer);
  }
}

async function exportAndCheck(task, state, directory, priorCandidateFile) {
  const candidate = await task.export();
  if (candidate.new_label !== candidateLabel) throw new Error('Unexpected exported repair label');
  if (!isDeepStrictEqual(task.goal, state.view.goal)) throw new Error('Native candidate changed the fixed target');
  requireFrozenCandidate(candidate.text, task.canonicalText, candidateLabel, task.goal);
  if (priorCandidateFile && !(await readFile(priorCandidateFile)).equals(Buffer.from(candidate.text))) {
    throw new Error('Archived candidate differs from replayed candidate');
  }
  const file = join(directory, 'candidate.mm');
  await writeFile(file, candidate.text, { flag: 'wx' });
  const oracle = await verify(file, join(directory, 'oracle'));
  const export_sha256 = sha256(candidate.text);
  if (oracle.inputSha256 !== export_sha256) throw new Error('C checked different candidate bytes');
  return { export_sha256, oracle, status: oracle.status === 'valid' ? 'verified' : 'oracle_failed' };
}

export async function runRepairCase(request, task, arm, directory, policy, replay, journal) {
  const started = Date.now();
  const record = { task_id: task.id, source_sha256: task.source_sha256, arm, status: 'not_completed', model_call: false };
  let opened;
  try {
    opened = await openRepairTask(request, task);
    let state = opened.initial;
    record.initial = snapshot(state);
    if (task.first_labels) {
      state = await opened.submit(state, { base: 'current', labels: task.first_labels });
      record.first = snapshot(state);
      if (state.failure?.code !== task.expected_code || state.state !== 'open' || state.next_round !== 2) {
        throw new Error(`Frozen failure did not reproduce: ${task.id}`);
      }
    }
    const observation = observeRepair(state, { rules: opened.rules }, REPAIR_ARMS[arm]);
    record.observation = observation;
    let proposal;
    if (journal?.model && task.first_labels) {
      record.model_call = true;
      const round = await solveModelRound(directory, { observation, timeout_ms: LIMITS.call_timeout_ms,
        archive: journal.archive, dispatch: journal.capture && (() => journal.capture(observation)),
        checkpoint: journal.checkpoint, saveUnconfirmed: journal.saveUnconfirmed });
      if (round.completion_unknown) record.status = 'completion_unknown';
      else {
        const { raw } = round;
        try {
          record.policy = { ...decodeCodexReceipt(raw), duration_ms: raw.duration_ms };
          try { proposal = validateRepairResponse(record.policy.response, observation); }
          catch { record.status = 'invalid_batch'; }
        } catch (error) {
          record.policy = { error: error.message, duration_ms: raw.duration_ms, usage: journal.readUsage(raw) };
          record.status = raw.timed_out ? 'timeout' : raw.reason || raw.exit_code !== 0 ? 'transport_error' : 'invalid_batch';
        }
      }
    } else if (replay) {
      if (!isDeepStrictEqual(observation, replay.record.observation) ||
          !isDeepStrictEqual(record.initial, replay.record.initial) || !isDeepStrictEqual(record.first, replay.record.first)) {
        throw new Error('Archived observation or fixed batch differs from replay');
      }
      record.policy = replay.record.policy;
      if (replay.record.proposal) proposal = validateRepairResponse(replay.record.proposal, observation);
      else if (!['invalid_batch', 'transport_error', 'timeout'].includes(replay.record.status)) {
        throw new Error('Unexpected archived status without proposal');
      }
    } else if (policy && task.first_labels) {
      record.model_call = true;
      record.policy = await callRepairPolicy(policy, observation);
      if (record.policy.error) record.status = record.policy.timed_out ? 'timeout' : 'transport_error';
      else {
        try { proposal = validateRepairResponse(record.policy.response, observation); }
        catch { record.status = 'invalid_batch'; }
      }
    } else {
      const base = observation.available_bases.includes(task.answer.base) ? task.answer.base : 'current';
      proposal = validateRepairResponse({ base, labels: task.answer.labels }, observation);
      record.policy = { provenance: { transport: 'fixed-offline-actions' } };
    }

    if (proposal) {
      record.proposal = proposal;
      const before = state.work_used;
      const replaySteps = proposal.base === 'checkpoint' ? state.checkpoint : 0;
      state = await opened.submit(state, proposal);
      record.replayed_steps = state.work_used - before >= replaySteps ? replaySteps : 0;
      record.final = snapshot(state);
      if (replay && !isDeepStrictEqual(record.final, replay.record.final)) throw new Error('Archived native result differs from replay');
      if (state.state === 'candidate') {
        if (journal) {
          const checked = await journal.check(opened, state);
          Object.assign(record, checked, { status: checked.c_status === 'valid' ? 'verified' : `oracle_${checked.c_status}` });
        } else Object.assign(record, await exportAndCheck(opened, state, directory, replay?.candidateFile));
      }
    } else if (replay) record.status = replay.record.status;
    record.work_used = state.work_used;
  } catch (error) {
    if (error.code === 'MODEL_TEARDOWN_UNCONFIRMED') throw error;
    // An export or host error can occur after a billed model call and valid native work.
    record.status = 'host_error';
    record.error = String(error.message);
    record.work_used = (record.final ?? record.first ?? record.initial)?.work_used;
  } finally {
    if (opened) {
      try { await opened.close(); }
      catch (error) {
        record.cleanup_error = String(error.message);
        record.status = 'host_error';
      }
    }
  }
  record.replayed_steps ??= 0;
  record.duration_ms = Date.now() - started;
  return record;
}

function taskIdentity(task) {
  return {
    id: task.id, category: task.category, target_label: task.target_label, source_sha256: task.source_sha256,
    goal: task.goal ?? null,
    bundle_sha256: sha256(JSON.stringify(task.bundle)),
    initial_labels: task.initial_labels ?? [], first_labels: task.first_labels ?? null, expected_code: task.expected_code ?? null,
    reference: task.reference ?? null,
    offline_answer_sha256: sha256(JSON.stringify(task.answer)),
  };
}

function groupSummary(rows) {
  const status_counts = {};
  const usage = Object.fromEntries(usageKeys.map(key => [key, 0]));
  let recorded_model_calls = 0;
  let usage_complete = true;
  for (const row of rows) {
    status_counts[row.status] = (status_counts[row.status] ?? 0) + 1;
    if (row.model_call && !row.policy) usage_complete = false;
    if (row.policy && row.policy.provenance?.transport !== 'fixed-offline-actions') {
      recorded_model_calls++;
      usage_complete &&= usageComplete(row.policy.usage);
      for (const key of usageKeys) if (isTokenCount(row.policy.usage?.[key])) usage[key] += row.policy.usage[key];
    }
  }
  return {
    declared_tasks: rows.length, verified_successes: status_counts.verified ?? 0, status_counts,
    repeated_failures: rows.filter(row => row.final?.failure && row.final.failure.code === row.first?.failure?.code).length,
    replayed_steps: rows.reduce((sum, row) => sum + (row.replayed_steps ?? 0), 0),
    executor_calls: rows.reduce((sum, row) => sum + (row.work_used ?? 0), 0),
    duration_ms: rows.reduce((sum, row) => sum + (row.duration_ms ?? 0), 0),
    model_calls: rows.filter(row => row.model_call).length, recorded_model_calls, usage, usage_complete,
  };
}

export async function runRepairExperiment({ out, policy, model, replayFrom, onProgress = () => {} }) {
  await mkdir(dirname(out), { recursive: true });
  await mkdir(out);
  const request = await coreClient();
  const { repair, original } = await loadLockedTasks(request);
  const locked = {
    schema_version: 1, kind: 'repair-factorial', arms: REPAIR_ARMS,
    repair_tasks: repair.map(taskIdentity), original_tasks: original.map(taskIdentity),
    model_budget: { calls_per_repair_arm: 1, labels: 64, timeout_ms: LIMITS.call_timeout_ms },
    core_budget: { rounds: 2, labels_per_batch: 64, executor_calls: 1024 },
    prompt: REPAIR_INSTRUCTIONS, response_schema: REPAIR_RESPONSE_SCHEMA,
  };
  let previous;
  if (replayFrom) {
    previous = await readJson(join(replayFrom, 'declaration.json'));
    for (const [key, value] of Object.entries(locked)) {
      if (!isDeepStrictEqual(previous[key], value)) throw new Error(`Archived declaration mismatch: ${key}`);
    }
  }
  const declaration = {
    ...locked, started_at: new Date().toISOString(),
    engine_sha256: sha256(await readFile(join(root, 'dist/moonmetamath-core.mjs'))),
    transport: policy ? 'model' : replayFrom ? 'replay' : 'offline',
    requested_model: model ?? previous?.requested_model ?? null,
  };
  await writeJson(join(out, 'declaration.json'), declaration);
  const rows = [];
  for (const task of [...repair, ...original]) {
    const arms = task.first_labels ? Object.keys(REPAIR_ARMS) : ['original'];
    for (const arm of arms) {
      const directory = join(out, task.id, arm);
      await mkdir(directory, { recursive: true });
      const archived = replayFrom && join(replayFrom, task.id, arm);
      let row;
      try {
        let replay;
        if (archived) {
          replay = { record: await readJson(join(archived, 'record.json')), candidateFile: join(archived, 'candidate.mm') };
          if (replay.record.task_id !== task.id || replay.record.source_sha256 !== task.source_sha256 || replay.record.arm !== arm) {
            throw new Error('Archived task identity mismatch');
          }
        }
        row = await runRepairCase(request, task, arm, directory, policy, replay);
      } catch (error) {
        row = { task_id: task.id, source_sha256: task.source_sha256, arm, status: 'host_error', error: String(error.message) };
      }
      await writeJson(join(directory, 'record.json'), row);
      rows.push(row);
      onProgress({ task_id: task.id, arm, status: row.status });
    }
  }
  const summary = summarizeRepair(repair, rows, declaration.transport);
  await writeJson(join(out, 'results.json'), { declaration, rows });
  await writeJson(join(out, 'summary.json'), summary);
  return summary;
}

function summarizeRepair(repair, rows, transport) {
  const failureIds = new Set(repair.map(task => task.id));
  return {
    transport, recorded_attempts: rows.length,
    arms: Object.fromEntries(Object.keys(REPAIR_ARMS).map(arm => [arm,
      groupSummary(rows.filter(row => failureIds.has(row.task_id) && row.arm === arm))])),
    original_regression: groupSummary(rows.filter(row => !failureIds.has(row.task_id))),
    host_errors: rows.filter(row => row.status === 'host_error').length,
  };
}

async function startRepairArchive({ out, live, cli, model, checkpoint = noCheckpoint }) {
  const cohort = await loadLockedTasks(await coreClient());
  const contract = {
    kind: archivedRepair.kind, schema_version: 1, source_transport: live ? 'model' : 'offline',
    model: model ?? null, cli_sha256: cli ? sha256(await readFile(cli)) : null,
    arms: REPAIR_ARMS, prompt: REPAIR_INSTRUCTIONS, response_schema: REPAIR_RESPONSE_SCHEMA,
    model_budget: { calls_per_repair_arm: 1, labels: 64, timeout_ms: LIMITS.call_timeout_ms },
    core_budget: { rounds: 2, labels_per_batch: 64, executor_calls: 1024 },
  };
  await publishPairedRun(root, out, Buffer.from(JSON.stringify(cohort)), contract, checkpoint);
}

async function runArchivedRepair(source, { out = source, replay = false, cli, onProgress, checkpoint = noCheckpoint } = {}) {
  const { launch, cohort } = await readArchivedSource(source, archivedRepair.kind, archivedRepair.entry);
  const runner = await importArchivedRuntime(source, launch.identity, archivedRepair.entry);
  if (replay) await publishPairedRejudge(out, launch, cohort);
  return runner.executePublishedRepair({ source, out, replay, cli, onProgress, checkpoint });
}

export async function executePublishedRepair({ source, out, replay, cli, onProgress = () => {}, checkpoint = noCheckpoint }) {
  const { launch, cohort } = await readArchivedSource(source, archivedRepair.kind, archivedRepair.entry);
  const { repair, original } = JSON.parse(cohort);
  const live = launch.source_transport === 'model';
  if (!replay && live && (!cli || sha256(await readFile(cli)) !== launch.cli_sha256)) throw new Error('Use the frozen --codex-js to resume this repair run');
  const policy = !replay && live ? codexPolicy({ cli, model: launch.model, instructions: launch.prompt,
    responseSchema: launch.response_schema, captureReceipt: true }) : undefined;
  const { captureModel, checkCandidate, measureUsage } = await import('./repair-search-experiment.mjs');
  const declaration = { ...launch, run_mode: replay ? 'rejudge' : 'source', transport: replay ? 'rejudge' : launch.source_transport,
    repair_tasks: repair.map(taskIdentity), original_tasks: original.map(taskIdentity) };
  const release = await takeRun(out);
  try {
    await immutableOutput(join(out, 'declaration.json'), JSON.stringify(declaration, null, 2) + '\n');
    const request = await coreClient();
    const saveUnconfirmed = live && !replay ? await modelStoppageGuard(out) : undefined;
    const rows = [];
    for (const task of [...repair, ...original]) {
      for (const arm of (task.first_labels ? Object.keys(REPAIR_ARMS) : ['original'])) {
        const directory = join(out, task.id, arm);
        const archive = replay ? join(source, task.id, arm) : undefined;
        await mkdir(directory, { recursive: true });
        const file = join(directory, 'record.json');
        const saved = await getRecord(file);
        const prior = archive && await getRecord(join(archive, 'record.json'));
        if (archive && !prior) throw new Error(`Missing archived repair result for ${task.id}/${arm}`);
        const journal = { model: live, archive, checkpoint, saveUnconfirmed, readUsage: measureUsage,
          capture: policy && (observed => captureModel(policy, observed, LIMITS.call_timeout_ms)),
          check: async (opened, state) => {
            const checked = await checkCandidate(opened, state, directory, launch.identity.oracle, archive, checkpoint);
            let c_status = checked.oracle.status;
            if (['error', 'not_available'].includes(c_status)) {
              const raw = await readJson(join(directory, checked.oracle.directory, 'result.json'));
              c_status = /ETIMEDOUT/.test(raw.error ?? '') ? 'timeout' : 'checker_error';
            }
            return { ...checked, c_status };
          } };
        const row = await runRepairCase(request, task, arm, directory, null, null, journal);
        row.c_status ??= 'not_run';
        row.duration_ms = prior?.duration_ms ?? saved?.duration_ms ?? row.duration_ms;
        if (prior) {
          const semantic = ({ oracle, ...rest }) => ({ ...rest, c_raw_status: oracle?.status });
          if (!isDeepStrictEqual(semantic(prior), semantic(row))) throw new Error(`Changed archived repair result for ${task.id}/${arm}`);
        }
        await writeSolveRecord(file, row);
        rows.push(row);
        onProgress({ task_id: task.id, arm, status: row.status });
      }
    }
    const summary = { ...summarizeRepair(repair, rows, declaration.transport),
      current_model_dispatches: replay ? 0 : undefined };
    await immutableOutput(join(out, 'results.json'), JSON.stringify({ declaration, rows }, null, 2) + '\n');
    await immutableOutput(join(out, 'summary.json'), JSON.stringify(summary, null, 2) + '\n');
    return summary;
  } finally { await release(); }
}

const help = [
  'Usage: node bin/ai-experiment.mjs --repair --out NEW_DIRECTORY [--with-model --codex-js CLI_JS [--model MODEL]]',
  '       node bin/ai-experiment.mjs --repair --cohort FILE --out NEW_DIRECTORY [--with-model --codex-js CLI_JS]',
  '       node bin/ai-experiment.mjs --repair --resume RUN [--with-model --codex-js CLI_JS]',
  '       node bin/ai-experiment.mjs --repair --rejudge RUN --out NEW_DIRECTORY',
].join('\n');
export async function repairMain(args) {
  if (args.length === 1 && args[0] === '--help') return console.log(help);
  const options = new Map();
  for (let i = 0; i < args.length; i++) {
    const flag = args[i];
    if (options.has(flag)) throw new Error(help);
    if (flag === '--with-model') options.set(flag, true);
    else {
      if (!['--out', '--codex-js', '--model', '--rejudge', '--cohort', '--resume'].includes(flag) || !args[i + 1] || args[i + 1].startsWith('--')) throw new Error(help);
      options.set(flag, args[++i]);
    }
  }
  const live = options.has('--with-model');
  const cohort = options.get('--cohort');
  const resume = options.get('--resume');
  const rejudge = options.get('--rejudge');
  const historical = resume || rejudge;
  const archivedLaunch = historical && await readOptional(join(resolve(historical), 'launch.json'));
  const archivedFactorial = archivedLaunch && JSON.parse(archivedLaunch).value?.kind === archivedRepair.kind;
  const onProgress = item => console.log(JSON.stringify(item));
  if (archivedFactorial) {
    if ((resume && (rejudge || cohort || options.has('--out'))) || (rejudge && !options.has('--out')) ||
        options.has('--model') || (rejudge && (live || options.has('--codex-js'))) ||
        live !== options.has('--codex-js')) throw new Error(help);
    const summary = await runArchivedRepair(resolve(historical), { out: resolve(options.get('--out') ?? historical),
      replay: Boolean(rejudge), cli: options.get('--codex-js'), onProgress });
    console.log(JSON.stringify(summary, null, 2));
    if (summary.host_errors) process.exitCode = 1;
    return;
  }
  const searchReplay = rejudge && (await readJson(join(resolve(rejudge), 'declaration.json'))).kind === 'repair-search-factorial';
  if (cohort || resume || searchReplay) {
    if ((resume && (options.has('--out') || cohort || rejudge)) ||
        (!resume && !options.has('--out')) || (cohort && rejudge) ||
        (rejudge && live) || (live && !options.has('--codex-js')) ||
        (!live && options.has('--codex-js')) || options.has('--model')) throw new Error(help);
    const { runSearchExperiment } = await import('./repair-search-experiment.mjs');
    const summary = await runSearchExperiment({
      out: options.has('--out') ? resolve(options.get('--out')) : resolve(resume),
      cohortPath: cohort ? resolve(cohort) : undefined,
      replayFrom: rejudge ? resolve(rejudge) : undefined,
      resume: Boolean(resume), live, cli: options.get('--codex-js'),
      onProgress,
    });
    console.log(JSON.stringify(summary, null, 2));
    if (summary.host_errors || summary.oracle_errors) process.exitCode = 1;
    return;
  }
  if (!options.has('--out') || (live && (!options.has('--codex-js') || options.has('--rejudge'))) ||
      (!live && (options.has('--codex-js') || options.has('--model')))) throw new Error(help);
  const model = live ? options.get('--model') ?? 'gpt-6.1-sol' : undefined;
  const out = resolve(options.get('--out'));
  const cli = options.get('--codex-js');
  let summary;
  if (rejudge) {
    summary = await runRepairExperiment({ out, replayFrom: resolve(rejudge), onProgress });
  } else {
    await startRepairArchive({ out, live, cli, model });
    summary = await runArchivedRepair(out, { cli, onProgress });
  }
  console.log(JSON.stringify(summary, null, 2));
  if (summary.host_errors || summary.original_regression.verified_successes !== 10 ||
      Object.values(summary.arms).some(arm => arm.status_counts.oracle_failed)) process.exitCode = 1;
}
