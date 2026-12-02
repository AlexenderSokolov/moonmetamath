import { mkdir, readFile } from 'node:fs/promises';
import { randomUUID } from 'node:crypto';
import { dirname, join, resolve } from 'node:path';
import { isDeepStrictEqual as equal } from 'node:util';
import { coreClient, readBundle } from './host.mjs';
import { openRepairTask, requireFrozenCandidate, snapshot } from './repair-experiment.mjs';
import { LIMITS, observeSearchRepair, SEARCH_REPAIR_INSTRUCTIONS, SEARCH_REPAIR_RESPONSE_SCHEMA,
  validateSearchRepairResponse } from './ai-policy.mjs';
import { codexPolicy, DEFAULT_MODEL } from './ai-transport.mjs';
import { classifyModelReceipt, modelStoppageGuard } from './experiment-common.mjs';
import { captureModel, checkCandidate, readModel } from './repair-search-experiment.mjs';
import { getRecord, hashBytes, hashJson, publish, takeRun } from './repair-search-journal.mjs';
import { openSolveArchive, runArchivedSolve, solveModelRound,
  startSolveArchive, writeSolveRecord } from './solve-archive.mjs';
import { cVerifierIdentity, verify } from '../scripts/oracle.mjs';

const model = DEFAULT_MODEL;
const rounds = 3;
const maxRules = 96;
const maxRuleBytes = 48 * 1024;
const pageSize = 24;

export const fixedRuleProfiles = new Set(['foundations-24', 'typed-foundations-24', 'typed-recent-8', 'multi-typed-recent-8']);

export async function witnessContextRules(opened, ruleProfile) {
  if (!ruleProfile) return [];
  if (!fixedRuleProfiles.has(ruleProfile)) throw new Error('Invalid witness rule profile');
  const goalType = opened.goal[0];
  const activeTypes = new Set(opened.initial?.view.active_hypotheses
    .map(hypothesis => hypothesis.expression[0]).filter(type => type && type !== goalType));
  const assertions = rules => rules.filter(rule => rule.kind === '$a' || rule.kind === '$p');
  const goal = await opened.rulesPage({ typecode: goalType, offset: 0, limit: 96 });
  let syntaxRules;
  if (ruleProfile === 'multi-typed-recent-8' && activeTypes.size >= 1) {
    const typeList = [...activeTypes];
    const pages = await Promise.all(typeList.map(typecode => opened.rulesPage({ typecode, offset: 0, limit: 96 })));
    const buckets = pages.map(page => assertions(page.rules).filter(rule => rule.conclusion[0] !== goalType));
    syntaxRules = [];
    const offsets = buckets.map(() => 0);
    while (syntaxRules.length < 24) {
      let progressed = false;
      for (let i = 0; i < buckets.length && syntaxRules.length < 24; i++) {
        if (offsets[i] < buckets[i].length) {
          syntaxRules.push(buckets[i][offsets[i]++]);
          progressed = true;
        }
      }
      if (!progressed) break;
    }
  } else {
    const [onlySyntaxType] = activeTypes;
    const otherPage = ruleProfile !== 'foundations-24' && activeTypes.size === 1
      ? { typecode: onlySyntaxType, offset: 0, limit: 96 } : { offset: 0, limit: 96 };
    const all = await opened.rulesPage(otherPage);
    syntaxRules = assertions(all.rules).filter(rule => rule.conclusion[0] !== goalType).slice(0, 24);
  }
  const foundations = [
    ...assertions(goal.rules).slice(0, 24),
    ...syntaxRules,
  ].map(rule => rule.label);
  if (ruleProfile !== 'typed-recent-8' && ruleProfile !== 'multi-typed-recent-8') return foundations;
  const recent = await opened.rulesPage({ typecode: goalType, offset: Math.max(0, goal.total - 24), limit: 24 });
  return [...new Set([...foundations, ...assertions(recent.rules).slice(-8).map(rule => rule.label)])];
}

export async function retrieveRules(opened, state, previous, {
  legacyWindow = false, requestedLabels = [], profileLabels = [], hints = [], subgoals = [],
} = {}) {
  const queries = new Map();
  const add = (query, typecode = '', offset = 0) => {
    const key = JSON.stringify([query, typecode, offset]);
    if (!queries.has(key)) queries.set(key, { query, typecode, offset, limit: pageSize });
  };
  if (legacyWindow || !opened.rulesExact) {
    for (const hyp of state.view.active_hypotheses.slice(0, 12)) add(hyp.label);
  }
  add(opened.goal.join(' '), opened.goal[0]);
  for (const expression of subgoals.slice(0, 12)) {
    const query = expression.join(' ');
    if (Buffer.byteLength(query) <= 1024) add(query, expression[0]);
  }
  for (const attempt of state.attempts.slice(0, 2)) {
    const expected = attempt.failure?.witness?.expected;
    if (expected?.tokens.length > 1 && !expected.truncated) add(expected.tokens.join(' '), expected.tokens[0]);
  }
  for (const path of state.paths ?? [state]) {
    for (const stack of [path.current_stack, ...(state.paths ? [path.checkpoint_stack] : [])]) {
      for (const entry of stack?.entries.slice(-2) ?? []) {
        if (entry.tokens.length > 1 && !entry.truncated) add(entry.tokens.join(' '), entry.tokens[0]);
      }
    }
  }
  const offset = (state.next_round - 1) * pageSize;
  add('', opened.goal[0], offset);
  add('', '', offset);
  const selected = new Map();
  const windows = [];
  let bytes = legacyWindow ? 0 : 2;
  function retain(rule) {
    const size = Buffer.byteLength(JSON.stringify(rule)) + 1;
    if (!selected.has(rule.label) && selected.size < maxRules && bytes + size <= maxRuleBytes) {
      selected.set(rule.label, rule);
      bytes += size;
    }
  }
  const active = state.view.active_hypotheses;
  const exact = new Map();
  const required = new Set();
  const activeLabels = active.map(hyp => hyp.label);
  const failedLabels = [...new Set([
    ...(state.paths ?? [state]).map(path => path.failure?.rule),
    ...(state.attempts ?? []).map(attempt => attempt.failure?.rule),
  ].filter(label => typeof label === 'string'))];
  const excluded = new Map();
  if (!legacyWindow && opened.rulesExact) {
    const preCandidates = new Set([...failedLabels, ...requestedLabels, ...hints, ...activeLabels, ...profileLabels]);
    if (preCandidates.size > maxRules) {
      for (const label of (await opened.rulesExact([])).mandatory) required.add(label);
    }
    const exactLabels = [...new Set([...required, ...failedLabels, ...requestedLabels, ...hints, ...activeLabels, ...profileLabels])];
    let batch = [];
    let batchBytes = 0;
    let admitted = 0;
    async function collect() {
      if (!batch.length) return;
      const response = await opened.rulesExact(batch);
      for (const rule of response.rules) exact.set(rule.label, rule);
      for (const label of response.mandatory) required.add(label);
      for (const label of response.missing) excluded.set(label, 'not_visible');
      for (const label of response.oversized) {
        const single = await opened.rulesExact([label]);
        if (single.rules.length) exact.set(label, single.rules[0]);
        else excluded.set(label, 'rule_bytes');
      }
      windows.push({ exact: batch, matches: response.rules.length, missing: response.missing.length, oversized: response.oversized.length });
      batch = [];
      batchBytes = 0;
    }
    for (const label of exactLabels) {
      const size = Buffer.byteLength(label);
      if (size > maxRuleBytes) { excluded.set(label, 'label_bytes'); continue; }
      if (admitted >= maxRules + 32) { excluded.set(label, 'lookup_limit'); continue; }
      if (batch.length === 32 || size + batchBytes > maxRuleBytes) await collect();
      batch.push(label);
      batchBytes += size;
      admitted++;
    }
    await collect();
    for (const label of [...required, ...failedLabels, ...requestedLabels, ...hints, ...activeLabels]) {
      const rule = exact.get(label);
      if (rule) retain(rule);
    }
  }
  const retrieved = [];
  for (const fields of queries.values()) {
    const page = await opened.rulesPage(fields);
    windows.push({ ...fields, matches: page.total, returned: page.rules.length });
    retrieved.push(...page.rules);
  }
  const byLabel = new Map(retrieved.map(rule => [rule.label, rule]));
  const mandatory = new Map(retrieved.flatMap(rule => rule.mandatory_hypotheses.map(hyp => [hyp.label, hyp])));
  // Exact active labels can be crowded out of a substring query. Mandatory metadata
  // gives their kind; the active view supplies the trusted label and expression.
  for (const hyp of (legacyWindow || !opened.rulesExact ? active.slice(0, 12) : [])) {
    const rule = byLabel.get(hyp.label);
    const info = mandatory.get(hyp.label);
    if (rule) retain(rule);
    else if (info && ['$f', '$e'].includes(info.kind) && equal(info.expression, hyp.expression)) {
      retain({ label: hyp.label, kind: info.kind, conclusion: hyp.expression, mandatory_hypotheses: [], disjoint: [] });
    }
  }
  for (const rule of retrieved) if (equal(rule.conclusion, opened.goal)) retain(rule);
  for (const rule of retrieved) if (subgoals.some(goal => equal(rule.conclusion, goal))) retain(rule);
  // A model can refer to a rule from its previous executed path in the next round.
  for (const rule of previous) retain(rule);
  for (const label of profileLabels) {
    const rule = exact.get(label);
    if (rule) retain(rule);
  }
  for (const rule of retrieved) retain(rule);
  return {
    rules: [...selected.values()], windows, bytes,
    ...(legacyWindow ? {} : {
      excluded_active: activeLabels.filter(label => !selected.has(label)).map(label => ({ label, reason: excluded.get(label) ?? 'window_limit' })),
      excluded_requests: requestedLabels.filter(label => !selected.has(label)).map(label => ({ label, reason: excluded.get(label) ?? 'window_limit' })),
    }),
  };
}

export function availableActive(view, rules) {
  const allowed = new Set(rules.map(rule => rule.label));
  return { ...view, active_hypotheses: view.active_hypotheses.filter(hyp => allowed.has(hyp.label)) };
}

function directCandidates(observation) {
  if (observation.stack_truncated) return { candidates: [] };
  const rules = observation.available_rules;
  const candidates = [];
  let remaining = LIMITS.max_actions_per_call;
  for (const rule of rules) {
    if (!equal(rule.conclusion, observation.goal)) continue;
    const hypotheses = rule.mandatory_hypotheses;
    const ready = equal(observation.stack, hypotheses.map(hyp => hyp.expression));
    if (!ready && observation.stack.length) continue;
    const prep = ready ? [] : hypotheses.map(hyp => rules.find(push =>
      ['$f', '$e'].includes(push.kind) && equal(push.conclusion, hyp.expression))?.label);
    if (prep.some(label => label === undefined) || prep.length + 1 > remaining) continue;
    candidates.push({ base: 'current', labels: [...prep, rule.label] });
    remaining -= prep.length + 1;
    if (candidates.length === observation.candidate_limit) break;
  }
  return { candidates };
}

const noCheckpoint = () => {};

async function solveContract({ live, paired, guided, ruleProfile }) {
  if (ruleProfile && !fixedRuleProfiles.has(ruleProfile)) throw new Error('Invalid witness rule profile');
  const pairedPolicy = paired && await import('./paired-policy.mjs');
  return {
    rounds, actions_per_round: LIMITS.max_actions_per_call, rule_limit: maxRules, rule_bytes: maxRuleBytes,
    ...(paired?.recoverOverlap ? { paired_overlap_recovery: true } : {}),
    ...(ruleProfile ? { rule_profile: ruleProfile } : {}),
    model: live ? {
      name: model, reasoning_effort: 'low', call_timeout_ms: LIMITS.call_timeout_ms, cumulative_ms: LIMITS.task_timeout_ms,
      instructions: guided ? pairedPolicy.GUIDED_INSTRUCTIONS : pairedPolicy?.PAIRED_INSTRUCTIONS ?? SEARCH_REPAIR_INSTRUCTIONS,
      response_schema: guided ? pairedPolicy.GUIDED_RESPONSE_SCHEMA : pairedPolicy?.PAIRED_RESPONSE_SCHEMA ?? SEARCH_REPAIR_RESPONSE_SCHEMA,
    } : null,
  };
}

function sameResult({ oracle, ...result }) {
  return { ...result, c_status: oracle?.status ?? null, candidate_sha256: oracle?.inputSha256 ?? null };
}

async function executeSolve({ bundle, target, out, policy, live, paired, guided, ruleProfile, exportLabel, oracleIdentity,
  published = false, replayFrom, checkpoint = noCheckpoint, saveUnconfirmed }) {
  if (ruleProfile && !fixedRuleProfiles.has(ruleProfile)) throw new Error('Invalid witness rule profile');
  const pairedPolicy = paired && await import('./paired-policy.mjs');
  const recoverOverlap = paired?.recoverOverlap
    ? (await import('../web/repair-candidates.mjs')).recoverOverlappingCandidates : null;
  const record = (part, value) => writeSolveRecord(join(out, part), value, replayFrom && join(replayFrom, part));
  const opened = paired ? await pairedPolicy.openPairedSolve({ bundle, target, exportLabel, guided, ...paired }) :
    await openRepairTask(await coreClient(), { bundle, target_label: target }, { search: true, collectRules: false, exportLabel });
  try {
    const { total } = await opened.rulesPage({ limit: 0 });
    const profileLabels = ruleProfile ? await witnessContextRules(opened, ruleProfile) : [];
    await record('input.json', { target, source_sha256: hashJson(bundle), goal: opened.goal, oracle: oracleIdentity,
      context_sha256: hashBytes(opened.canonicalText), visible_rules: total,
      mode: guided ? 'goal_directed' : paired ? 'paired' : live ? 'model' : 'direct',
      ...(paired ? { paired } : {}), ...(ruleProfile ? { rule_profile: ruleProfile } : {}) });
    let state = opened.initial;
    let previousCandidates = [];
    let previousRules = [];
    let requestedLabels = [];
    let modelMs = 0;
    let status = 'not_completed';
    for (let index = 0; index < rounds && state.state === 'open'; index++) {
      const round = `round-${index + 1}`;
      const directory = join(out, round);
      await mkdir(directory, { recursive: true });
      const plan = guided && !live ? await opened.plan() : undefined;
      let projected;
      if (paired) projected = await opened.observe(state, previousCandidates, previousRules, requestedLabels, plan, profileLabels);
      else {
        const { rules, windows, bytes, excluded_active } = await retrieveRules(opened, state, previousRules, { profileLabels });
        const exposed = { ...state, view: availableActive(state.view, rules) };
        projected = { observation: observeSearchRepair(exposed, rules, { enhanced: true, candidate_limit: 2 }, previousCandidates), windows, bytes, excluded_active };
      }
      const { observation } = projected;
      await record(`${round}/input.json`, projected);
      const remaining = LIMITS.task_timeout_ms - modelMs;
      if (live && remaining <= 0) { status = 'model_time_limit'; break; }
      let result;
      if (live) {
        const timeout_ms = Math.min(LIMITS.call_timeout_ms, remaining);
        const { raw, completion_unknown } = await solveModelRound(directory, {
          observation, timeout_ms, archive: replayFrom && join(replayFrom, round),
          dispatch: policy && (() => captureModel(policy, observation, timeout_ms)), checkpoint, saveUnconfirmed,
        });
        modelMs += raw?.duration_ms ?? 0;
        if (completion_unknown) result = { status: 'completion_unknown', usage: null };
        else if (paired) {
          const validation = recoverOverlap ? {
            recoverOverlap: candidates => recoverOverlap(candidates, state.paths),
          } : undefined;
          result = classifyModelReceipt(raw, response => (guided
            ? pairedPolicy.validateGuidedResponse(response, observation, validation)
            : pairedPolicy.validatePairedResponse(response, observation, validation)), {
            transportErrorOnNonZero: false,
            includeReason: true,
            preserveTimeoutDecode: true,
            onValid: (proposal, { decoded }) => {
              const usage = decoded.usage ?? null;
              if (proposal.request_rules) {
                requestedLabels = [...new Set([...requestedLabels, ...proposal.request_rules])];
                return { status: 'requested_rules', usage, request_rules: proposal.request_rules };
              }
              const { candidates, recovery } = proposal;
              return { status: 'proposed', usage, proposal: { candidates }, ...(recovery ? { recovery } : {}) };
            },
          });
        } else result = readModel({ raw }, observation);
      } else if (guided) {
        result = { proposal: { candidates: plan.candidates }, planning: plan,
          status: plan.candidates.length ? 'proposed' : 'no_goal_plan' };
      } else {
        const proposal = validateSearchRepairResponse(directCandidates(observation), observation);
        result = { proposal, status: proposal.candidates.length ? 'proposed' : 'no_direct_candidate' };
      }
      if (result.status === 'proposed') {
        status = 'not_completed';
        state = await opened.submit(state, result.proposal);
        previousCandidates = result.proposal.candidates;
        const labels = new Set(previousCandidates.flatMap((candidate, attempt) =>
          candidate.labels.slice(0, state.attempts[attempt].attempted)));
        previousRules = observation.available_rules.filter(rule => labels.has(rule.label));
        if (paired) result.divergence = pairedPolicy.pairedDivergence(previousCandidates, state);
      } else status = result.status;
      await record(`${round}/execution.json`, { ...result, state: snapshot(state) });
      if (result.status !== 'proposed' && result.status !== 'requested_rules') break;
    }
    let oracle;
    if (state.state === 'candidate') {
      if (published) {
        const checked = await checkCandidate(opened, state, out, oracleIdentity, replayFrom, checkpoint, exportLabel);
        oracle = JSON.parse(await readFile(join(out, checked.oracle.directory, 'result.json'), 'utf8'));
        status = checked.oracle.status === 'valid' ? 'verified' : 'oracle_rejected';
      } else {
        const { text } = await opened.export();
        requireFrozenCandidate(text, opened.canonicalText, exportLabel, opened.goal);
        const candidate = join(out, 'candidate.mm');
        await publish(candidate, text);
        oracle = await verify(candidate, join(out, 'oracle'), 'metamath-exe', { requireProof: true });
        const sha = hashBytes(text);
        status = oracle.status === 'valid' && oracle.inputSha256Before === sha && oracle.inputSha256 === sha &&
          oracle.executableSha256Before === oracleIdentity.executableSha256 && oracle.executableSha256 === oracleIdentity.executableSha256
          ? 'verified' : 'oracle_rejected';
      }
    } else if (state.stop_reason) status = state.stop_reason;
    const result = { target, status, visible_rules: total, executor_calls: state.work_used, ...(oracle ? { export_label: exportLabel, oracle } : {}) };
    if (replayFrom) {
      const source = await getRecord(join(replayFrom, 'result.json'));
      if (!source || !equal(sameResult(source), sameResult(result))) throw new Error('Changed archived solve result');
    }
    await writeSolveRecord(join(out, 'result.json'), result);
    return result;
  } finally {
    await opened.close();
  }
}

export async function solveProof(options) {
  await mkdir(dirname(options.out), { recursive: true });
  await mkdir(options.out);
  return executeSolve({
    ...options, live: Boolean(options.policy), guided: options.guided ?? false,
    exportLabel: `moonmm-solve-${randomUUID()}`, oracleIdentity: await cVerifierIdentity(),
  });
}

export async function executePublishedSolve({ source, out, rejudge = false, cli, checkpoint = noCheckpoint }) {
  const frozen = await openSolveArchive(source, { cli });
  const { launch, bundle, target, paired, guided, ruleProfile, exportLabel } = frozen;
  const live = launch.transport === 'model';
  if (!live && cli) throw new Error('Cannot add model calls to an offline solve');
  const contract = await solveContract({ live, paired, guided, ruleProfile });
  if (!equal(contract, launch.contract)) throw new Error('Changed archived solve contract');
  const policy = !rejudge && live && cli ? codexPolicy({
    cli, model: contract.model.name, captureReceipt: true,
    instructions: contract.model.instructions, responseSchema: contract.model.response_schema,
  }) : undefined;
  const release = await takeRun(out);
  try {
    const saveUnconfirmed = live && !rejudge ? await modelStoppageGuard(out) : undefined;
    return await executeSolve({
      bundle, target, out, policy, live, paired, guided, ruleProfile, exportLabel, oracleIdentity: launch.identity.oracle,
      published: true, replayFrom: rejudge ? source : undefined, checkpoint, saveUnconfirmed,
    });
  } finally {
    await release();
  }
}

export async function runPublishedSolve(options) {
  await startSolveArchive({ ...options, contract: await solveContract(options) });
  return runArchivedSolve(options.out, { cli: options.cli, checkpoint: options.checkpoint });
}

const help = 'Usage: node bin/ai-experiment.mjs --solve FILE --theorem LABEL --out NEW_DIRECTORY [--goal-directed] [--rule-profile foundations-24|typed-foundations-24|typed-recent-8|multi-typed-recent-8] [--with-model --codex-js CLI_JS] [--paired [--selection progress|evidence] [--paths 1|2]] [--recover-overlap]\n' +
  '       node bin/ai-experiment.mjs --solve --resume RUN [--with-model --codex-js CLI_JS]\n' +
  '       node bin/ai-experiment.mjs --solve --rejudge RUN --out NEW_DIRECTORY';

function solveOptions(args, switches, values) {
  const options = new Map();
  for (let index = 0; index < args.length; index++) {
    const flag = args[index];
    if (options.has(flag)) throw new Error(help);
    if (switches.includes(flag)) options.set(flag, true);
    else {
      const value = args[++index];
      if (!values.includes(flag) || !value || value.startsWith('--')) throw new Error(help);
      options.set(flag, value);
    }
  }
  return options;
}

async function newSolve(file, rest) {
  const options = solveOptions(rest, ['--with-model', '--paired', '--goal-directed', '--recover-overlap'],
    ['--theorem', '--out', '--codex-js', '--selection', '--paths', '--rule-profile']);
  const live = options.has('--with-model');
  if (!file || file.startsWith('--') || !options.has('--out') || !options.has('--theorem') || live !== options.has('--codex-js')) throw new Error(help);
  const guided = options.has('--goal-directed');
  const paired = options.has('--paired') || guided && live;
  const recoverOverlap = options.has('--recover-overlap');
  const ruleProfile = options.get('--rule-profile');
  if (ruleProfile && !fixedRuleProfiles.has(ruleProfile)) throw new Error('Invalid witness rule profile');
  if (recoverOverlap && (!paired || !live)) throw new Error('--recover-overlap requires a live paired solve.');
  if ((paired && !live && !guided) || (!paired && (options.has('--selection') || options.has('--paths')))) throw new Error(help);
  const selection = options.get('--selection') ?? 'progress';
  const pathCount = options.get('--paths') ?? '1';
  if (!['progress', 'evidence'].includes(selection) || !['1', '2'].includes(pathCount)) throw new Error(help);
  return runPublishedSolve({
    bundle: readBundle(resolve(file)), target: options.get('--theorem'), out: resolve(options.get('--out')),
    live, cli: live ? resolve(options.get('--codex-js')) : undefined, guided, ruleProfile,
    paired: paired && { selection, pathLimit: Number(pathCount), ...(recoverOverlap ? { recoverOverlap } : {}) },
  });
}

async function recoverSolve(mode, source, rest) {
  if (!source || source.startsWith('--')) throw new Error(help);
  if (mode === '--rejudge') {
    const flags = solveOptions(rest, [], ['--out']);
    if (!flags.has('--out')) throw new Error(help);
    return runArchivedSolve(resolve(source), { rejudge: true, out: resolve(flags.get('--out')) });
  }
  const flags = solveOptions(rest, ['--with-model'], ['--codex-js']);
  if (flags.has('--with-model') !== flags.has('--codex-js')) throw new Error(help);
  return runArchivedSolve(resolve(source), { cli: flags.has('--codex-js') ? resolve(flags.get('--codex-js')) : undefined });
}

export async function solveMain(args) {
  const [first, ...rest] = args;
  const result = first === '--resume' || first === '--rejudge'
    ? await recoverSolve(first, rest[0], rest.slice(1)) : await newSolve(first, rest);
  console.log(JSON.stringify(result, null, 2));
  if (result.status !== 'verified') process.exitCode = 1;
}
