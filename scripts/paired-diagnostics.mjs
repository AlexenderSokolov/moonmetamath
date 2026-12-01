import { mkdir, readFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { coreClient } from '../bin/host.mjs';
import { LIMITS, SEARCH_REPAIR_INSTRUCTIONS, SEARCH_REPAIR_RESPONSE_SCHEMA,
  validateSearchRepairResponse } from '../bin/ai-policy.mjs';
import { codexPolicy, decodeCodexReceipt, DEFAULT_MODEL } from '../bin/ai-transport.mjs';
import { openRepairTask, requireFrozenCandidate } from '../bin/repair-experiment.mjs';
import { captureModel } from '../bin/repair-search-experiment.mjs';
import { getRecord, hashBytes, hashJson, publish, putRecord, takeRun } from '../bin/repair-search-journal.mjs';
import { observePaired, openPairedSolve, pairedDivergence, PAIRED_INSTRUCTIONS,
  PAIRED_RESPONSE_SCHEMA, validatePairedResponse } from '../bin/paired-policy.mjs';
import { retrieveRules } from '../bin/proof-solve.mjs';
import { cVerifierIdentity, verify } from './oracle.mjs';

const [operation, runArg, sourceArg, cliArg] = process.argv.slice(2);
if (!['collect', 'judge'].includes(operation) || !runArg || !sourceArg || (operation === 'collect') !== !!cliArg) {
  throw new Error('Usage: node scripts/paired-diagnostics.mjs collect RUN COHORT CODEX_JS | judge RUN COHORT');
}
const run = resolve(runArg);
const cohortBytes = await readFile(resolve(sourceArg));
const { tasks } = JSON.parse(cohortBytes);
if (tasks.length !== 4) throw new Error('Expected four frozen diagnostic tasks');
const model = DEFAULT_MODEL;
const exactArrayInstructions = SEARCH_REPAIR_INSTRUCTIONS
  .replace('Use at most candidate_limit candidates', 'Return exactly two nonempty candidates') +
  ' Each plan can be checked on its own. On the same base they must differ before either sequence ends.';
const policies = {
  A: { instructions: SEARCH_REPAIR_INSTRUCTIONS, responseSchema: SEARCH_REPAIR_RESPONSE_SCHEMA },
  B: { instructions: exactArrayInstructions, responseSchema: SEARCH_REPAIR_RESPONSE_SCHEMA },
  C: { instructions: PAIRED_INSTRUCTIONS, responseSchema: PAIRED_RESPONSE_SCHEMA },
};
const readTask = task => join(run, task.id);
const exportLabel = 'paired-diagnostic-candidate';

// The diagnostic starts at an empty stack. Its observation can be frozen and
// sampled before the paired executor is built, then checked against that executor.
async function freezeObservation(task) {
  const opened = await openRepairTask(await coreClient(), task, { search: true, collectRules: false, exportLabel });
  try {
    const state = { ...opened.initial, paths: [{ ...opened.initial, path_id: 'p0' }] };
    const { rules, windows, bytes } = await retrieveRules(opened, state, []);
    return {
      observation: observePaired(state, rules, []), windows, bytes,
      canonical_sha256: hashBytes(opened.canonicalText), visible_rules: (await opened.rulesPage({ limit: 0 })).total,
    };
  } finally { await opened.close(); }
}

function proposalFor(arm, response, observation) {
  if (arm === 'C') return validatePairedResponse(response, observation);
  const { candidates } = validateSearchRepairResponse(response, observation);
  const path_id = observation.paths[0].path_id;
  if (candidates.length === 2) return validatePairedResponse({
    first_candidate: { ...candidates[0], path_id }, second_candidate: { ...candidates[1], path_id },
  }, observation);
  if (arm === 'B' || candidates.length === 0) throw new Error('Model did not provide an executable pair');
  return { candidates: candidates.map(candidate => ({ ...candidate, path_id })) };
}

async function collect() {
  await mkdir(run, { recursive: true });
  const release = await takeRun(run);
  try {
    const cli = resolve(cliArg);
    const declaration = { cohort_sha256: hashBytes(cohortBytes), cli_sha256: hashBytes(await readFile(cli)),
      model, reasoning_effort: 'low', timeout_ms: LIMITS.call_timeout_ms, policies };
    const manifest = join(run, 'launch.json');
    const saved = await getRecord(manifest);
    if (saved ? hashJson(saved) !== hashJson(declaration) : false) throw new Error('Changed diagnostic launch');
    if (!saved) await putRecord(manifest, declaration);
    for (const [i, task] of tasks.entries()) {
      const dir = readTask(task);
      await mkdir(dir, { recursive: true });
      const input = join(dir, 'input.json');
      const frozen = await getRecord(input) ?? await freezeObservation(task);
      if (!(await getRecord(input))) await putRecord(input, frozen);
      const arms = Object.keys(policies);
      const order = arms.slice(i % arms.length).concat(arms.slice(0, i % arms.length));
      for (const arm of order) {
        const folder = join(dir, arm);
        await mkdir(folder, { recursive: true });
        const dispatch = join(folder, 'dispatch.json');
        const reply = join(folder, 'reply.json');
        if (await getRecord(dispatch)) continue;
        await putRecord(dispatch, { arm, observation_sha256: hashJson(frozen.observation) });
        const policy = codexPolicy({ cli, model, captureReceipt: true, ...policies[arm] });
        const raw = await captureModel(policy, frozen.observation, LIMITS.call_timeout_ms);
        await putRecord(reply, { raw });
        let proposed;
        try { proposed = decodeCodexReceipt(raw).response; } catch { /* raw receipt records the failure */ }
        console.log(JSON.stringify({ task: task.id, arm, raw_candidates: rawCount(proposed), model_ms: raw.duration_ms }));
      }
    }
  } finally { await release(); }
}

function rawCount(response) {
  return Array.isArray(response?.candidates) ? response.candidates.length :
    response && Number(!!response.first_candidate) + Number(!!response.second_candidate);
}

async function judge() {
  const launch = await getRecord(join(run, 'launch.json'));
  if (launch.cohort_sha256 !== hashBytes(cohortBytes)) throw new Error('Changed diagnostic cohort');
  const identity = await cVerifierIdentity();
  const results = [];
  const req = await coreClient();
  for (const task of tasks) {
    const frozen = await getRecord(join(readTask(task), 'input.json'));
    for (const arm of Object.keys(policies)) {
      const folder = join(readTask(task), arm);
      const dispatch = await getRecord(join(folder, 'dispatch.json'));
      const reply = await getRecord(join(folder, 'reply.json'));
      if (dispatch?.observation_sha256 !== hashJson(frozen.observation)) throw new Error('Changed diagnostic observation');
      if (!reply) {
        results.push({ task: task.id, arm, status: 'completion_unknown' });
        continue;
      }
      const record = { task: task.id, source_id: task.source_id, arm, status: 'invalid_response', model_ms: reply.raw.duration_ms };
      try {
        let response;
        ({ response, usage: record.usage } = decodeCodexReceipt(reply.raw));
        record.raw_candidates = rawCount(response);
        record.status = 'invalid_batch';
        record.proposal = proposalFor(arm, response, frozen.observation);
      } catch (error) {
        record.reason = error.message;
        results.push(record);
        continue;
      }
      const opened = await openPairedSolve({ request: req, bundle: task.bundle, target: task.target_label,
        selection: 'progress', pathLimit: 1, exportLabel });
      try {
        const { observation } = await opened.observe(opened.initial);
        if (hashJson(observation) !== hashJson(frozen.observation) || hashBytes(opened.canonicalText) !== frozen.canonical_sha256) {
          throw new Error(`Diagnostic state drifted: ${task.id}`);
        }
        const state = await opened.submit(opened.initial, record.proposal);
        Object.assign(record, { ...pairedDivergence(record.proposal.candidates, state), attempts: state.attempts,
          executor_calls: state.work_used, status: state.state, oracle: 'not_run' });
        if (state.state === 'candidate') {
          const path = join(folder, 'candidate.mm');
          const { text } = await opened.export();
          requireFrozenCandidate(text, opened.canonicalText, exportLabel, opened.goal);
          await publish(path, text);
          const oracle = await verify(path, join(folder, 'oracle'), 'metamath-exe', { requireProof: true });
          if (oracle.inputSha256Before !== hashBytes(text) || oracle.inputSha256 !== hashBytes(text) ||
            oracle.executableSha256Before !== identity.executableSha256 || oracle.executableSha256 !== identity.executableSha256) {
            throw new Error('Independent diagnostic C identity changed');
          }
          record.oracle = oracle.status;
        }
        results.push(record);
      } finally { await opened.close(); }
    }
  }
  const sources = [...new Set(results.filter(row => row.arm === 'C' && row.executed_divergence).map(row => row.source_id))];
  const result = { gate_passed: sources.includes('hol') && sources.includes('nf'), sources, results };
  await putRecord(join(run, 'result.json'), result);
  console.log(JSON.stringify({ gate_passed: result.gate_passed, sources, rows: results.map(row =>
    ({ task: row.task, arm: row.arm, status: row.status, submitted: row.raw_candidates, diverged: row.executed_divergence, oracle: row.oracle })) }));
}

await (operation === 'collect' ? collect() : judge());
