#!/usr/bin/env node
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { resolve, join } from 'node:path';
import { Worker, isMainThread, workerData } from 'node:worker_threads';
import { readBundle, coreClient, exitFor, root, HostError, ResourceLimitError } from './host.mjs';
import { validateActions, validateRepairPlan } from './actions.mjs';
import { runStdio } from './stdio.mjs';

const args = isMainThread ? process.argv.slice(2) : workerData.args;
const buildInfo = join(root, 'dist', 'build.json');
const version = existsSync(buildInfo)
  ? JSON.parse(readFileSync(buildInfo, 'utf8')).version
  : readFileSync(join(root, 'moon.mod'), 'utf8').match(/version\s*=\s*"([^"]+)"/)[1];

function help() {
  console.log(`MoonMetamath ${version}
Usage:
  moonmetamath verify FILE [--format json|text] [--timeout-ms N]
  moonmetamath list FILE [--format json]
  moonmetamath theorems FILE [--query TEXT] [--offset N] [--limit N]
  moonmetamath rules FILE --theorem LABEL [--query TEXT] [--typecode CODE] [--offset N] [--limit N]
  moonmetamath stdio [--timeout-ms N] [--max-line-bytes N]
  moonmetamath replay FILE --theorem LABEL
  moonmetamath session FILE --theorem LABEL --actions ACTIONS.json --export OUT.mm
  moonmetamath repair FILE --theorem LABEL --actions PLAN.json --export OUT.mm
  moonmetamath repair FILE --theorem LABEL --goal-directed [--plan-only | --export OUT.mm]
  moonmetamath check-c EXPORTED.mm [--format json|text] [--timeout-ms N]
  moonmetamath --version
Options: --root DIR, --max-operations N, --timeout-ms N, --format json|text.
Session export: --new-label LABEL (default moonmm-session-1).
Repair export: --new-label LABEL (default moonmm-repair-1).
Paired repair: --recover-overlap submits one candidate for a redundant pair.
Files are read-only. Exports never overwrite existing files.
CLI workers have a 512 MiB heap and default 120000 ms deadline.`);
}

function parseOptions(operation, rest) {
  const allowed = ['--format', '--timeout-ms'];
  if (operation !== 'check-c') allowed.push('--root', '--max-operations');
  if (operation === 'replay' || operation === 'rules') allowed.push('--theorem');
  if (operation === 'theorems' || operation === 'rules') allowed.push('--query', '--offset', '--limit');
  if (operation === 'rules') allowed.push('--typecode');
  if (operation === 'session' || operation === 'repair') allowed.push('--theorem', '--actions', '--export', '--new-label');
  const opts = {};
  for (let i = 0; i < rest.length;) {
    const key = rest[i];
    if (operation === 'repair' && ['--recover-overlap', '--goal-directed', '--plan-only'].includes(key) && !(key in opts)) {
      opts[key] = true;
      i++;
      continue;
    }
    const value = rest[i + 1];
    if (!allowed.includes(key) || !value || value.startsWith('--') || key in opts) {
      throw new Error('Unknown, duplicate or missing option: ' + key);
    }
    opts[key] = value;
    i += 2;
  }
  if (opts['--new-label'] && !opts['--export']) {
    throw new Error('--new-label requires --export.');
  }
  const operations = opts['--max-operations'] === undefined
    ? undefined : Number(opts['--max-operations']);
  if (operations !== undefined &&
      (!Number.isInteger(operations) || operations < 0 || operations > 2147483647)) {
    throw new Error('--max-operations must be 0..2147483647.');
  }
  if (opts['--format'] && !['json', 'text'].includes(opts['--format'])) {
    throw new Error('Format must be json or text.');
  }
  const query = {};
  for (const key of ['--offset', '--limit']) {
    if (opts[key] === undefined) continue;
    const value = Number(opts[key]);
    const maximum = key === '--limit' ? 100 : 2147483647;
    if (!/^\d+$/.test(opts[key]) || !Number.isInteger(value) || value > maximum) {
      throw new Error(`${key} must be an integer in 0..${maximum}.`);
    }
    query[key.slice(2)] = value;
  }
  if (opts['--query'] !== undefined) query.query = opts['--query'];
  if (opts['--typecode'] !== undefined) query.typecode = opts['--typecode'];
  const budget = operations === undefined ? {} : { limits: { max_operations: operations } };
  return { opts, budget, query };
}

function newSessionContext() {
  return {
    phase: 'validation', action_index: null, successful_action_count: 0,
    successful_actions: [], view: null,
  };
}

function readActionFile(path) {
  let text;
  try {
    text = readFileSync(path, 'utf8');
  } catch (error) {
    throw new HostError(`Cannot read actions file: ${error.message}`);
  }
  return JSON.parse(text);
}

function writeExport(file, destination, data) {
  const path = resolve(destination);
  if (existsSync(path) || path === resolve(file)) {
    throw new HostError('Refuse to overwrite export destination.');
  }
  try {
    writeFileSync(path, data.text, { flag: 'wx', encoding: 'ascii' });
  } catch (error) {
    throw new HostError(`Cannot write export: ${error.message}`);
  }
  return path;
}

function runSession(client, database_id, file, opts, budget, context) {
  context.phase = 'validation';
  if (!opts['--actions']) throw new Error('--actions ACTIONS.json is required.');
  const actions = validateActions(readActionFile(opts['--actions']));
  context.phase = 'start';
  let result = client({ operation: 'start', database_id, target_label: opts['--theorem'], ...budget });
  const session_id = result.data?.session_id;
  if (!session_id) return result;
  context.view = result.data.view;
  for (const [index, action] of actions.entries()) {
    context.phase = 'action';
    context.action_index = index;
    result = client({ ...action, session_id });
    if (result.status === 'error') return result;
    context.successful_actions.push(action);
    context.successful_action_count = context.successful_actions.length;
    context.view = result.data.view;
  }
  context.phase = 'finish';
  context.action_index = null;
  result = client({ operation: 'finish', session_id });
  if (result.status === 'error') return result;
  context.view = result.data.view;
  if (!opts['--export']) return result;
  context.phase = 'export';
  result = client({ operation: 'export', session_id, new_label: opts['--new-label'] || 'moonmm-session-1' });
  if (result.status === 'error') return result;
  result.data.export_path = writeExport(file, opts['--export'], result.data);
  return result;
}

async function runRepair(client, database_id, file, opts, budget, plan) {
  const goalDirected = opts['--goal-directed'];
  const recoverOverlap = opts['--recover-overlap']
    ? (await import('../web/repair-candidates.mjs')).recoverOverlappingCandidates : null;
  let result = client({
    operation: 'repair_start', ...(plan?.options ?? { mode: 'search' }), database_id,
    target_label: opts['--theorem'], initial_labels: plan?.initial_labels ?? [], ...budget,
  });
  if (result.status === 'error') return result;
  const repair_id = result.data.repair_id;
  let proof = result.data;
  const recoveries = [];
  const planning = { rounds: [], stop_reason: null };
  const repairData = () => ({ repair: proof, ...(recoverOverlap ? { recoveries } : {}), ...(goalDirected ? { planning } : {}) });
  const report = outcome => ({ ...result, operation: 'repair', outcome, data: repairData() });
  try {
    const rounds = goalDirected ? proof.round_limit : plan.rounds.length;
    for (let index = 0; index < rounds; index++) {
      if (proof.state !== 'open') break;
      let proposals;
      let roundRecord;
      if (goalDirected) {
        result = client({ operation: 'goal_plan', repair_id });
        if (result.status === 'error') return { ...result, repair_context: { round_index: index, ...repairData() } };
        proposals = result.data.candidates;
        roundRecord = { round: proof.next_round, plan: result.data };
        planning.rounds.push(roundRecord);
        if (!proposals.length) {
          planning.stop_reason = 'no_candidates';
          break;
        }
        if (opts['--plan-only']) {
          planning.stop_reason = 'plan_only';
          return report('planned');
        }
      } else proposals = plan.rounds[index].candidates;
      const recovery = recoverOverlap?.(proposals, proof.paths);
      const candidates = recovery ? [proposals[recovery.kept_index]] : proposals;
      result = client({
        operation: 'repair_try', repair_id, expected_round: proof.next_round, candidates,
      });
      if (recovery) recoveries.push({ round_index: index, ...recovery, accepted: result.status !== 'error' });
      if (result.status === 'error') {
        return { ...result, repair_context: { round_index: index, ...repairData() } };
      }
      proof = result.data;
      if (roundRecord) {
        roundRecord.attempts = proof.attempts;
        roundRecord.selected_candidate = proof.selected_candidate;
        roundRecord.work_used = proof.work_used;
        if (proof.state === 'open' && proof.selected_candidate === null) {
          planning.stop_reason = 'no_progress';
          break;
        }
      }
    }
    if (proof.state !== 'candidate') {
      const limited = ['work_limit', 'resource_limit'].includes(proof.stop_reason) ||
        (proof.attempts.length > 0 && proof.attempts.every(attempt =>
          ['work_limit', 'resource_limit'].includes(attempt.status) || attempt.skip_reason === 'work_limit'));
      const outcome = limited ? 'resource_limit' : 'incomplete';
      return report(outcome);
    }
    if (!opts['--export']) return report('candidate');
    result = client({ operation: 'repair_export', repair_id, new_label: opts['--new-label'] || 'moonmm-repair-1' });
    if (result.status === 'error') return goalDirected ? { ...result, repair_context: repairData() } : result;
    const export_path = writeExport(file, opts['--export'], result.data);
    return { ...report('candidate'), data: { ...result.data, export_path, ...repairData() } };
  } finally {
    client({ operation: 'repair_close', repair_id });
  }
}

async function runFileCCheck(file, opts) {
  const { checkCFile, defaultTimeoutMs } = await import('./c-check.mjs');
  const timeoutMs = opts['--timeout-ms'] === undefined ? defaultTimeoutMs : Number(opts['--timeout-ms']);
  if (!Number.isInteger(timeoutMs) || timeoutMs < 1 || timeoutMs > 300000) throw new Error('--timeout-ms must be 1..300000.');
  const controller = new AbortController();
  const interrupt = () => controller.abort();
  process.once('SIGINT', interrupt);
  let checked;
  try {
    checked = await checkCFile(file, { timeoutMs, signal: controller.signal });
  } finally {
    process.removeListener('SIGINT', interrupt);
  }
  const outcomes = { valid: 'valid', invalid: 'invalid', incomplete: 'incomplete',
    unsupported: 'unsupported', timeout: 'resource_limit', resource_limit: 'resource_limit', cancelled: 'cancelled' };
  const outcome = outcomes[checked.status] ?? null;
  const result = { schema_version: 1, operation: 'check-c', status: outcome ? 'ok' : 'error', outcome,
    data: checked, diagnostics: checked.status === 'valid' ? [] : checked.evidence.map(message => ({ code: checked.code, message })) };
  if (opts['--format'] === 'text') {
    console.log([`Independent C check: ${checked.status}`, ...checked.evidence,
      checked.inputSha256 && `Proof SHA-256: ${checked.inputSha256}`,
      checked.executableSha256 && `Checker SHA-256: ${checked.executableSha256}`,
      checked.stdout && `C stdout\n${checked.stdout}`, checked.stderr && `C stderr\n${checked.stderr}`].filter(Boolean).join('\n'));
  } else console.log(JSON.stringify(result));
  process.exitCode = outcome ? exitFor(result) : 3;
}

const VALUE_OPTIONS = new Set([
  '--format', '--timeout-ms', '--root', '--max-operations', '--theorem',
  '--query', '--offset', '--limit', '--typecode', '--actions', '--export', '--new-label',
]);

function scanCliFlags(argv) {
  let helpRequested = argv.length === 0;
  let versionRequested = false;
  let timeoutValue;
  const start = argv[0] && !argv[0].startsWith('--') ? (argv[1] && !argv[1].startsWith('--') ? 2 : 1) : 0;
  for (let i = start; i < argv.length; i++) {
    const token = argv[i];
    if (token === '--help') { helpRequested = true; continue; }
    if (token === '--version') { versionRequested = true; continue; }
    if (VALUE_OPTIONS.has(token)) {
      if (token === '--timeout-ms' && timeoutValue === undefined) timeoutValue = argv[i + 1];
      i++;
    }
  }
  return { helpRequested, versionRequested, timeoutValue };
}

const cliFlags = scanCliFlags(args);
const sessionContext = args[0] === 'session' ? newSessionContext() : null;
if (isMainThread && args[0] === 'stdio') {
  await runStdio(args.slice(1));
} else if (isMainThread && args.length && args[0] !== 'check-c' && !cliFlags.helpRequested && !cliFlags.versionRequested) {
  const timeout = cliFlags.timeoutValue === undefined ? 120000 : Number(cliFlags.timeoutValue);
  if (!Number.isInteger(timeout) || timeout < 1 || timeout > 300000) {
    console.log(JSON.stringify({
      schema_version: 1, operation: args[0], status: 'error', outcome: null, data: null,
      diagnostics: [{ code: 'INPUT_ERROR', message: '--timeout-ms must be 1..300000' }],
    }));
    process.exitCode = 2;
  } else {
    const worker = new Worker(new URL(import.meta.url), {
      workerData: { args }, resourceLimits: { maxOldGenerationSizeMb: 512 },
    });
    let stopped = false;
    let timer;
    function stop(outcome, message) {
      if (stopped) return;
      stopped = true;
      clearTimeout(timer);
      worker.terminate();
      console.log(JSON.stringify({
        schema_version: 1, operation: args[0], status: 'ok', outcome,
        data: { complete: false }, diagnostics: [{ code: 'ResourceLimit', message }],
      }));
      process.exitCode = 5;
    }
    timer = setTimeout(() => stop('resource_limit', 'CLI worker exceeded its deadline.'), timeout);
    process.once('SIGINT', () => stop('cancelled', 'CLI worker was cancelled.'));
    worker.on('error', error => {
      if (error.code === 'ERR_WORKER_OUT_OF_MEMORY') {
        stop('resource_limit', error.message);
        return;
      }
      if (stopped) return;
      stopped = true;
      clearTimeout(timer);
      console.log(JSON.stringify({
        schema_version: 1, operation: args[0], status: 'error', outcome: null, data: null,
        diagnostics: [{ code: 'HOST_IO', message: error.message }],
      }));
      process.exitCode = 3;
    });
    worker.on('exit', code => {
      clearTimeout(timer);
      if (!stopped) process.exitCode = code;
    });
  }
} else {
  try {
    if (cliFlags.helpRequested) {
      help();
    } else if (cliFlags.versionRequested) {
      console.log(`MoonMetamath ${version}`);
    } else if (args[0] === 'check-c') {
      const [, file, ...rest] = args;
      if (!file || file.startsWith('--')) throw new Error('check-c requires an exported .mm file.');
      await runFileCCheck(file, parseOptions('check-c', rest).opts);
    } else {
      const [operation, file, ...rest] = args;
      if (!['verify', 'list', 'theorems', 'rules', 'replay', 'session', 'repair'].includes(operation) || !file || file.startsWith('--')) {
        throw new Error('Expected a command and FILE. Use --help.');
      }
      const { opts, budget, query } = parseOptions(operation, rest);
      if (['rules', 'replay', 'session', 'repair'].includes(operation) && !opts['--theorem']) {
        throw new Error('--theorem LABEL is required.');
      }
      let repairPlan;
      if (operation === 'repair') {
        if (opts['--goal-directed']) {
          if (opts['--actions'] || opts['--recover-overlap'] || (opts['--plan-only'] && opts['--export'])) {
            throw new Error('Use --goal-directed without --actions or --recover-overlap. Choose either --plan-only or --export.');
          }
        } else {
          if (opts['--plan-only']) throw new Error('--plan-only requires --goal-directed.');
          if (!opts['--actions'] || !opts['--export']) throw new Error('Repair requires --actions PLAN.json and --export OUT.mm.');
          repairPlan = validateRepairPlan(readActionFile(opts['--actions']));
        }
        if (opts['--recover-overlap'] && repairPlan?.options.mode !== 'paired_search') {
          throw new Error('--recover-overlap requires a paired_search repair plan.');
        }
      }
      const client = await coreClient();
      if (sessionContext) sessionContext.phase = 'load';
      let result = client({ operation: 'load', ...readBundle(file, opts['--root']), ...budget });
      if (result.status !== 'error') {
        const database_id = result.data.database_id;
        if (operation === 'list' || operation === 'theorems') {
          result = client({ operation, database_id, ...query });
        } else {
          if (sessionContext) sessionContext.phase = 'verify';
          result = client({ operation: 'verify', database_id, ...budget });
          if (result.status !== 'error' && operation !== 'verify') {
            if (operation === 'replay') {
              result = client({ operation: 'replay', database_id, target_label: opts['--theorem'], ...budget });
            } else if (operation === 'rules') {
              result = client({ operation: 'rules', database_id, target_label: opts['--theorem'], ...query });
            } else if (operation === 'repair') {
              const verification = result;
              result = await runRepair(client, database_id, file, opts, budget, repairPlan);
              if (opts['--goal-directed'] && verification.outcome === 'resource_limit' &&
                  result.operation === 'repair_start' && result.diagnostics.some(item => item.code === 'UnverifiedPrefix')) {
                result = { ...result, outcome: 'resource_limit',
                  repair_context: { verification: { data: verification.data, diagnostics: verification.diagnostics } } };
              }
            } else {
              result = runSession(client, database_id, file, opts, budget, sessionContext);
            }
          }
        }
      }
      if (sessionContext && result.status === 'error') result.session_context = sessionContext;
      const outputData = opts['--goal-directed'] ? result.repair_context ?? result.data : result.data;
      const output = opts['--format'] === 'text'
        ? `${result.operation}: ${result.outcome ?? result.status}\n${JSON.stringify(outputData, null, 2)}\n${result.diagnostics.map(d => d.message).join('\n')}`
        : JSON.stringify(result);
      console.log(output);
      process.exitCode = exitFor(result);
    }
  } catch (error) {
    if (sessionContext && Number.isInteger(error.action_index)) sessionContext.action_index = error.action_index;
    const resourceLimit = error instanceof ResourceLimitError;
    const code = resourceLimit ? 'resource_limit' : error instanceof HostError ? 'HOST_IO' : 'INPUT_ERROR';
    console.log(JSON.stringify({
      schema_version: 1, operation: args[0] ?? 'help', status: 'error',
      outcome: resourceLimit ? 'resource_limit' : null, data: null,
      diagnostics: [{ code, message: error.message }],
      ...(sessionContext ? { session_context: sessionContext } : {}),
    }));
    process.exitCode = resourceLimit ? 5 : error instanceof HostError ? 3 : 2;
  }
}
