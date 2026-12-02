import assert from 'node:assert/strict';
import { mkdir, mkdtemp, readFile, writeFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { coreClient, root } from '../bin/host.mjs';
import { openRepairTask, snapshot } from '../bin/repair-experiment.mjs';
import { addWitnessRetryRequirement, openPairedSolve, validateFocusedWitnessResponse } from '../bin/paired-policy.mjs';
import * as pairedExperiment from '../bin/paired-experiment.mjs';
import { hashBytes, putRecord } from '../bin/repair-search-journal.mjs';
import { checkCandidate } from '../bin/repair-search-experiment.mjs';
import { cVerifierIdentity } from './oracle.mjs';
import { expand } from './proof-dependencies.mjs';

const move = (path, labels) => ({ path_id: path.path_id, base: 'current', labels });
const families = new Set(['EssentialMismatch', 'StackUnderflow', 'TypecodeMismatch', 'DisjointViolation']);

export function freezeWitnessCohorts(source) {
  const { schema_version, tasks } = source;
  if (schema_version !== 1 || !Array.isArray(tasks) || tasks.length !== 12) throw new Error('Expected the frozen twelve-task repair panel');
  const normalized = tasks.map(task => {
    const source_id = task.reference?.corpus?.replace(/\.mm$/, '');
    if (!['hol', 'nf'].includes(source_id) || !Array.isArray(task.initial_labels) || !Array.isArray(task.first_labels) ||
        !families.has(task.expected_code)) throw new Error(`Invalid historical repair seed: ${task.id}`);
    const entry = task.bundle?.sources.find(file => file.source_id === task.bundle.entry);
    if (!entry || hashBytes(Buffer.from(entry.text, 'latin1')) !== task.source_sha256) throw new Error(`Changed historical input: ${task.id}`);
    return { id: task.id, source_id, source_sha256: task.source_sha256, target_label: task.target_label, bundle: task.bundle,
      witness: { initial_labels: task.initial_labels, labels: task.first_labels, code: task.expected_code } };
  });
  if (new Set(normalized.slice(0, 6).map(task => task.witness.code)).size !== families.size) {
    throw new Error('Diagnostic tasks must cover all four native witness families');
  }
  return {
    pilot: { schema_version, study: 'witness-pilot', repeats: 1, tasks: normalized.slice(0, 6) },
    formal: { schema_version, study: 'witness-factorial', repeats: 3, tasks: normalized },
  };
}

// Expanded from the independent-C-checked hol/beta proof. A premature kl lacks
// operands. The repair reaches the same kl naturally, and the rest of this proof
// can continue from that path. The unrelated hal is also a legal candidate.
const betaPrefix = 'hbe hbe hal vx ta kl'.split(' ');
const betaSuffix = ('hal vx tv kc ta ke kt hbe weq hal hbe hal vx ta kl hal vx tv hal hbe vx ta beta.1 wl ' +
  'hal vx wv wc beta.1 hal hbe vx ta beta.1 ax-beta dfov2').split(' ');

export async function runWitnessControls(out) {
  const lock = JSON.parse(await readFile(join(root, 'benchmarks/databases.lock.json'), 'utf8'));
  const hol = lock.files.find(item => item.id === 'hol');
  const source = await readFile(join(root, hol.path));
  assert.equal(hashBytes(source), hol.sha256, 'Changed locked HOL corpus');
  const bundle = { entry: 'hol.mm', sources: [{ source_id: 'hol.mm', text: source.toString('latin1') }] };
  const task = { bundle, target_label: 'beta' };
  const request = await coreClient();
  const identity = await cVerifierIdentity();
  const results = [];
  const exportLabel = 'ai-witness-hol-beta';
  await mkdir(dirname(out), { recursive: true });
  await mkdir(out);
  for (const [selection, path_limit] of [['progress', 1], ['evidence', 1], ['progress', 2], ['evidence', 2]]) {
    const opened = await openRepairTask(request, task, { paired: { selection, path_limit }, collectRules: false, exportLabel });
    try {
      const first = await opened.submit(opened.initial, { candidates: [move(opened.initial.paths[0], ['kl'])] });
      assert.equal(first.paths[0].failure.code, 'StackUnderflow');
      assert.equal(first.paths[0].failure.rule, 'kl');
      const parentPath = first.paths[0];
      const second = await opened.submit(first, { candidates: [move(parentPath, ['hal']), move(parentPath, betaPrefix)] });
      assert.deepEqual(second.attempts.map(attempt => [attempt.status, attempt.evidence]), [
        ['incomplete', 'not_attempted'], ['incomplete', 'resolved'],
      ]);
      assert.equal(second.selected_candidate, selection === 'progress' ? 0 : 1);
      assert.equal(second.paths.length, path_limit);
      const rootContinuing = second.attempts[1].result_path_id;
      const continuing = second.paths.find(path => path.path_id === rootContinuing);
      const result = { selection, path_limit, first: snapshot(first), second: snapshot(second), second_path_retained: !!continuing, c_status: 'not_run' };
      if (continuing) {
        const final = await opened.submit(second, { candidates: [move(continuing, betaSuffix)] });
        assert.equal(final.state, 'candidate');
        const directory = join(out, `${selection}-${path_limit}`);
        await mkdir(directory);
        const proof = await checkCandidate(opened, final, directory, identity, undefined, () => {}, exportLabel);
        assert.equal(proof.oracle.status, 'valid');
        Object.assign(result, { final: snapshot(final), c_status: proof.oracle.status, ...proof });
      } else {
        await assert.rejects(() => opened.submit(second, { candidates: [{ path_id: rootContinuing, base: 'current', labels: betaSuffix }] }), /UnknownRepairPath/);
      }
      results.push(result);
    } finally { await opened.close(); }
  }
  const receipt = { target: 'hol/beta', hol_sha256: hol.sha256, model_calls: 0, results };
  await putRecord(join(out, 'witness-controls.json'), receipt);
  return receipt;
}

const freshHistory = [
  'moonmetamath-paired-20261127/frozen/diagnostic.json',
  'moonmetamath-paired-20261127/frozen/cohort.json',
  'moonmetamath-paired-20261127/live/cohort.json',
  '../moonmetamath/artifacts/repair-live-20261126/results.json',
  'moonmetamath-repair-hard-20261126/frozen/cohort.json',
  'moonmetamath-repair-search-20261126/frozen/cohort.json',
  'moonmetamath-repair-search-20261126/followup-live/cohort.json',
  'moonmetamath-guided-20261128/frozen/development.json',
  'moonmetamath-guided-20261128/frozen/holdout.json',
  'moonmetamath-guided-20261128/witness-cohorts/witness-factorial.json',
  'moonmetamath-guided-20261128/standalone-real-hol/cohort.json',
];
const freshSlots = [
  ['hol', 'TypecodeMismatch'], ['nf', 'EssentialMismatch'], ['nf', 'DisjointViolation'],
  ['nf', 'StackUnderflow'], ['hol', 'EssentialMismatch'], ['nf', 'TypecodeMismatch'],
];
const depthLimit = 8;
const tailLimit = 24;

function callCore(request, operation, fields) {
  const response = request({ operation, ...fields });
  if (response.status !== 'ok') throw new Error(`${operation}: ${JSON.stringify(response.diagnostics)}`);
  return response.data;
}

const historyWorkRoot = () => resolve(root, process.env.MOONMETAMATH_HISTORY_WORK_DIR || join('..', '.work'));

async function readFreshExclusions() {
  const excluded = new Set(['beta', 'eqtri', 'jca', 'luk-2', 'syl']);
  const history = [];
  for (const path of freshHistory) {
    const file = join(historyWorkRoot(), path);
    const bytes = await readFile(file).catch(error => {
      if (error.code === 'ENOENT') return null;
      throw error;
    });
    if (!bytes) {
      history.push({ path, status: 'missing' });
      continue;
    }
    const data = JSON.parse(bytes);
    const entries = data.tasks ?? data.rows ?? data.results ?? (typeof data.target === 'string' ? [data] : []);
    for (const task of entries) {
      for (const label of [task.reference?.theorem, task.context_label, task.target_label, task.theorem,
        task.target, task.initial?.view?.target_label]) {
        if (typeof label === 'string') excluded.add(label);
      }
    }
    history.push({ path, sha256: hashBytes(bytes), entries: entries.length });
  }
  return { excluded, history };
}

function* freshSeeds(request, database_id, target_label, labels, active, code, disjointRules,
  { tail = tailLimit, continuation = 2 } = {}) {
  const session = callCore(request, 'start', { database_id, target_label });
  const { session_id } = session;
  const apply = label => callCore(request, 'apply_label', { session_id, label });
  const rewind = count => callCore(request, 'rewind', { session_id, successful_step_count: count }).view;
  let at = 0;
  try {
    // Leave a checked continuation beyond the repaired action. A bounded
    // late prefix keeps all relevant operands visible and the retry affordable.
    for (let index = Math.max(2, labels.length - tail); index < labels.length - continuation; index++) {
      while (at < index) apply(labels[at++]);
      const rule = labels[index];
      if (code === 'DisjointViolation' && !disjointRules.has(rule)) continue;
      const inspect = () => callCore(request, 'inspect', { session_id }).view;
      const probe = () => request({ operation: 'preview', session_id, label: rule }).diagnostics[0]?.code === code;
      const { event } = callCore(request, 'preview', { session_id, label: rule });
      if (!event.popped || (code === 'DisjointViolation' && event.substitutions.length < 2)) continue;
      if (code === 'StackUnderflow') {
        for (let base = index - 1; base >= Math.max(0, index - 5); base--) {
          const view = rewind(base);
          if (view.stack.length <= depthLimit && probe()) {
            yield { position: index, base, bad: [rule], retryBase: 'current' };
          }
        }
        while ((at = inspect().successful_step_count) < index) apply(labels[at]);
        continue;
      }
      // Replace a short operand-producing suffix with a different visible
      // hypothesis. Replaying the real suffix from the checkpoint is a fix.
      for (let base = index; base >= Math.max(1, index - (code === 'DisjointViolation' ? 7 : 3)); base--) {
        const view = rewind(base);
        if (view.stack.length >= depthLimit) continue;
        for (const label of active) {
          if (label === labels[base]) continue;
          apply(label);
          const remaining = labels.slice(base + 1, index);
          let executed = true;
          for (const step of remaining) {
            if (request({ operation: 'apply_label', session_id, label: step }).status !== 'ok') {
              executed = false;
              break;
            }
          }
          if (executed && inspect().stack.length <= depthLimit && probe()) {
            yield { position: index, base, bad: [label, ...remaining, rule], retryBase: 'checkpoint' };
          }
          rewind(base);
        }
      }
      while ((at = inspect().successful_step_count) < index) apply(labels[at]);
    }
  } finally {
    callCore(request, 'close_session', { session_id });
  }
}

async function preflightFresh(task, labels, seed, identity, out, rejected) {
  const request = await coreClient();
  const exportLabel = `ai-preflight-${task.id}`;
  const open = (selection, pathLimit) => openPairedSolve({ request, bundle: task.bundle,
    target: task.target_label, selection, pathLimit, initialLabels: task.witness.initial_labels, exportLabel });
  const controls = [];
  let firstCandidateText;
  let failure;
  for (const [selection, pathLimit] of [['progress', 2], ['evidence', 1]]) {
    const opened = await open(selection, pathLimit);
    try {
      const seedCandidates = [move(opened.initial.paths[0], seed.bad)];
      const seeded = await opened.submit(opened.initial, { candidates: seedCandidates });
      const parent = seeded.paths[0];
      failure = parent.failure;
      if (failure?.code !== task.witness.code || failure.rule !== labels[seed.position]) return null;
      const frame = parent[seed.retryBase === 'checkpoint' ? 'checkpoint_stack' : 'current_stack'];
      if (!frame || frame.entries.length !== frame.depth) return null;
      const retry = labels.slice(seed.base, seed.position + 1);
      const first = await opened.observe(seeded, seedCandidates);
      const firstWindow = new Set(first.observation.available_rules.map(rule => rule.label));
      if (!retry.every(label => firstWindow.has(label))) {
        rejected.first_window++;
        return null;
      }
      const alternate = first.observation.active_hypotheses.find(hyp => hyp.label !== retry[0] && hyp.label !== failure.rule);
      if (!alternate) return null;
      const base = { path_id: parent.path_id, base: seed.retryBase };
      const firstCandidates = [
        { ...base, labels: [alternate.label] }, { ...base, labels: retry },
      ];
      const second = await opened.submit(seeded, { candidates: firstCandidates });
      if (second.state !== 'open' || second.attempts[0].status !== 'incomplete' ||
          second.attempts[1].status !== 'incomplete' || second.attempts[1].evidence !== 'resolved' ||
          second.selected_candidate !== (selection === 'progress' ? 0 : 1)) return null;
      const branch = second.paths.find(path => path.path_id === second.attempts[1].result_path_id);
      if (!branch || second.paths[selection === 'progress' ? 1 : 0]?.path_id !== branch.path_id) return null;
      const continuation = labels.slice(seed.position + 1);
      const next = await opened.observe(second, firstCandidates, first.observation.available_rules);
      const nextWindow = new Set(next.observation.available_rules.map(rule => rule.label));
      if (!continuation.every(label => nextWindow.has(label))) {
        rejected.second_window++;
        return null;
      }
      const freeLabel = next.observation.active_hypotheses.find(hyp => hyp.label !== continuation[0])?.label;
      if (!freeLabel || continuation.length + 1 > 64) return null;
      const secondCandidates = [move(second.paths[0], [freeLabel]), move(branch, continuation)];
      const final = await opened.submit(second, { candidates: secondCandidates });
      if (final.state !== 'candidate' || final.work_used > 1024) return null;
      const { text } = await opened.export();
      if (firstCandidateText === undefined) firstCandidateText = text;
      else assert.equal(text, firstCandidateText, 'Control paths yielded different exported bytes');
      controls.push({ selection, path_limit: pathLimit, state: snapshot(second), final: snapshot(final),
        first_candidates: firstCandidates, second_candidates: secondCandidates,
        first_window_count: firstWindow.size, second_window_count: nextWindow.size });
      if (controls.length === 2) {
        const directory = join(out, task.id);
        await mkdir(directory);
        const proof = await checkCandidate(opened, final, directory, identity, undefined, () => {}, exportLabel);
        if (proof.oracle.status !== 'valid') throw new Error(`Independent C rejected ${task.id}`);
        await putRecord(join(directory, 'witness.json'), { failure, controls, proof });
        return { proof_sha256: proof.export_sha256, seed_failure: failure.code, rule: failure.rule,
          executor_calls: controls.map(control => control.final.work_used), independent_c: proof.oracle.status };
      }
    } finally {
      await opened.close();
    }
  }
  return null;
}

export async function freezeFreshWitness(out, { holSupplement = false } = {}) {
  const lock = JSON.parse(await readFile(join(root, 'benchmarks/databases.lock.json'), 'utf8'));
  const { excluded, history } = await readFreshExclusions();
  const slug = label => label.toLowerCase().replace(/[^a-z0-9]/g, '-');
  const reserved = new Set();
  if (holSupplement) {
    for (const name of ['witness-pilot.json', 'witness-factorial.json']) {
      const { tasks } = JSON.parse(await readFile(join(out, name)));
      for (const task of tasks) reserved.add(task.id);
    }
  }
  const previousTargets = [...excluded].sort();
  const request = await coreClient();
  const check = (operation, fields) => callCore(request, operation, fields);
  const identity = await cVerifierIdentity();
  const corpora = {};
  for (const id of holSupplement ? ['hol'] : ['hol', 'nf']) {
    const corpus = lock.files.find(row => row.id === id);
    const text = await readFile(join(root, corpus.path), 'latin1');
    assert.equal(hashBytes(Buffer.from(text, 'latin1')), corpus.sha256);
    const { database_id } = check('load', { entry: `${id}.mm`, sources: [{ source_id: `${id}.mm`, text }] });
    assert.equal(check('verify', { database_id }).verified_count, corpus.expected_proofs);
    const theorems = [], disjointTheorems = [];
    for (let offset = 0; offset < Math.min(corpus.expected_proofs, 1200); offset += 100) {
      theorems.push(...check('theorems', { database_id, offset, limit: 100 }).theorems);
    }
    if (id === 'nf') {
      for (let offset = 1500; offset < 1800; offset += 100) {
        disjointTheorems.push(...check('theorems', { database_id, offset, limit: 100 }).theorems);
      }
    }
    corpora[id] = { database_id, theorems, disjointTheorems: id === 'nf' ? disjointTheorems : theorems };
  }

  await mkdir(dirname(out), { recursive: true });
  await mkdir(out, { recursive: true });
  const preflight = await mkdtemp(join(out, holSupplement ? 'hol-supplement-preflight-' : 'preflight-focused-v1-'));
  const tasks = [];
  const attempts = [];
  const rejected = { first_window: 0, second_window: 0 };
  const substitutions = [];
  let exhaustedDisjoint = false;
  async function choose(preferredSource, code) {
    const count = tasks.length;
    const sources = holSupplement ? ['hol'] : [preferredSource, preferredSource === 'hol' ? 'nf' : 'hol'];
    for (const source_id of sources) {
      const { database_id, theorems, disjointTheorems } = corpora[source_id];
      for (const { label: theorem, goal } of code === 'DisjointViolation' ? disjointTheorems : theorems) {
        const id = `${source_id}-${slug(theorem)}`;
        if (excluded.has(theorem) || reserved.has(id) || goal.length < 5) continue;
        const scope = { database_id, target_label: theorem };
        const replay = check('replay', scope);
        if (replay.events.length > 256) continue;
        let labels;
        try { labels = expand(replay.events); }
        catch (error) {
          if (error.message !== 'Expanded proof exceeds 256 actions') throw error;
          continue;
        }
        if (labels.length < (code === 'DisjointViolation' ? 8 : 12) ||
            labels.length > 90 || new Set(labels).size < 6) continue;
        const disjointRules = new Set();
        if (code === 'DisjointViolation') {
          const relevant = [...new Set(labels.slice(-tailLimit, -2))];
          const facts = check('rules_exact', { ...scope, labels: relevant });
          for (const rule of facts.rules) if (rule.disjoint.length) disjointRules.add(rule.label);
          if (!disjointRules.size) continue;
        }
        const active = replay.view.active_hypotheses.map(hyp => hyp.label);
        const target_label = `repair-${id}`;
        for (const seed of freshSeeds(request, database_id, theorem, labels, active, code, disjointRules)) {
          const goalData = check('create_goal', { database_id, context_label: theorem, new_label: target_label, goal });
          check('unload_database', { database_id: goalData.database_id });
          const bundle = { entry: goalData.entry, sources: goalData.sources };
          const task = { id, source_id, target_label, bundle, source_sha256: hashBytes(Buffer.from(bundle.sources[0].text, 'latin1')),
            witness: { initial_labels: labels.slice(0, seed.base), labels: seed.bad, code } };
          const receipt = await preflightFresh(task, labels, seed, identity, preflight, rejected);
          if (!receipt) continue;
          excluded.add(theorem);
          tasks.push(task);
          console.log(JSON.stringify({ id, theorem, code, length: labels.length, position: seed.position, ...receipt }));
          break;
        }
        attempts.push({ source_id, theorem, code, selected: tasks.length > count });
        if (tasks.length > count) return true;
      }
    }
    return false;
  }
  if (holSupplement) {
    const order = ['StackUnderflow', 'EssentialMismatch', 'TypecodeMismatch', 'DisjointViolation'];
    const saturated = new Set();
    while (tasks.length < 3) {
      const before = tasks.length;
      for (const code of order) {
        if (saturated.has(code)) continue;
        if (!(await choose('hol', code))) saturated.add(code);
        if (tasks.length === 3) break;
      }
      if (tasks.length === before) break;
    }
    await putRecord(join(preflight, 'selection.json'), { history, exclusions: [...reserved], attempts, rejected,
      source: lock.source, tasks: tasks.map(task => task.id), model_calls: 0 });
    if (tasks.length === 3) {
      const prior = JSON.parse(await readFile(join(out, 'witness-factorial.json')));
      const mixed = [...tasks];
      for (const task of prior.tasks) if (mixed.length < 12) mixed.push(task);
      assert.equal(new Set(mixed.map(task => task.witness.code)).size, families.size);
      await writeFile(join(out, 'witness-factorial-hol-nf.json'), JSON.stringify({ ...prior, tasks: mixed }, null, 2) + '\n', { flag: 'wx' });
    }
    return tasks;
  }
  for (const [preferredSource, code] of [...freshSlots, ...freshSlots, ...freshSlots]) {
    let selected = !exhaustedDisjoint || code !== 'DisjointViolation' ? await choose(preferredSource, code) : false;
    if (!selected && code === 'DisjointViolation') {
      exhaustedDisjoint = true;
      substitutions.push({ slot: tasks.length + 1, requested: code, replacement: 'StackUnderflow',
        reason: 'No unused disjoint witness satisfied paired native/C and unchanged observation-window preflight.' });
      selected = await choose('hol', 'StackUnderflow');
    }
    if (!selected) {
      await putRecord(join(preflight, 'selection-failure.json'), { preferredSource, code, attempts, rejected });
      throw new Error(`No fresh witness for ${code} in either locked corpus; partial evidence ${preflight}`);
    }
    if (tasks.length === 6) {
      await writeFile(join(out, 'witness-pilot.json'), JSON.stringify({ schema_version: 1, study: 'witness-pilot',
        repeats: 1, witness_policy: 'focused-v1', tasks: tasks.slice(0, 6) }, null, 2) + '\n', { flag: 'wx' });
      await putRecord(join(out, 'pilot-selection.json'), { source: lock.source, history, exclusions: previousTargets,
        preflight, attempts, rejected, substitutions, tasks: tasks.map(task => task.id), model_calls: 0 });
    }
  }
  await writeFile(join(out, 'witness-factorial.json'), JSON.stringify({ schema_version: 1, study: 'witness-factorial',
    repeats: 3, witness_policy: 'focused-v1', tasks: tasks.slice(6) }, null, 2) + '\n', { flag: 'wx' });
  await putRecord(join(out, 'selection.json'), { source: lock.source, history, exclusions: previousTargets,
    selection: 'First unused declaration per ordered corpus and failure-family slot after native and independent-C preflight.',
    max_stack: depthLimit, max_tail: tailLimit, preflight, attempts, rejected, substitutions, pilot: tasks.slice(0, 6).map(task => task.id),
    formal: tasks.slice(6).map(task => task.id), model_calls: 0 });
  return tasks;
}

const hardDesign = {
  quota: { hol: 6, nf: 6 },
  minimum_hol: 4,
  maximum_theorems: { hol: 151, nf: 1800 },
  reference_steps: [23, 256],
  minimum_distinct_labels: 9,
  post_retry_steps: [8, 39],
  minimum_steps_per_followup: 2,
  maximum_mutations_per_base: 2,
  maximum_frame_depth: 8,
  round_label_budget: 64,
  executor_budget: 1024,
  model_rounds: 3,
  witness_policy: 'focused-v1',
  selection: 'Select declarations in locked corpus order. For each declaration, try less represented failure classes first, then by fixed family order. Prefer six in each corpus. If four or five HOL targets pass, take the remaining targets from NF.',
};

function recordMissing(rejected, phase, labels, observation) {
  const allowed = new Set(observation.available_rules.map(rule => rule.label));
  const missing = [...new Set(labels.filter(label => !allowed.has(label)))];
  if (!missing.length) return false;
  rejected[phase]++;
  for (const label of missing) rejected.missing[phase][label] = (rejected.missing[phase][label] ?? 0) + 1;
  return true;
}

async function hardTrial(task, proofLabels, seed, selection, pathLimit, split, rejected, ruleProfile) {
  const exportLabel = `ai-hard-preflight-${task.id}`;
  const opened = await openPairedSolve({ bundle: task.bundle, target: task.target_label,
    initialLabels: task.witness.initial_labels, selection, pathLimit, exportLabel });
  try {
    const foundations = ruleProfile ? await pairedExperiment.witnessContextRules(opened, ruleProfile) : [];
    const seedCandidates = [move(opened.initial.paths[0], seed.bad)];
    const seeded = await opened.submit(opened.initial, { candidates: seedCandidates });
    const parent = seeded.paths[0];
    const failure = parent.failure;
    const frame = parent[seed.retryBase === 'checkpoint' ? 'checkpoint_stack' : 'current_stack'];
    if (!frame || frame.truncated || failure?.code !== task.witness.code ||
        failure.rule !== proofLabels[seed.position]) return {};
    const retry = proofLabels.slice(seed.base, seed.position + 1);
    const tail = proofLabels.slice(seed.position + 1);
    const observed = (await opened.observe(seeded, seedCandidates, [], foundations)).observation;
    if (recordMissing(rejected, 'retry_window', retry, observed)) return {};
    const first = addWitnessRetryRequirement(observed);
    const alternate = first.active_hypotheses.find(hyp => hyp.label !== retry[0] && hyp.label !== failure.rule);
    if (!alternate) return {};
    const base = { path_id: parent.path_id, base: seed.retryBase };
    const firstCandidates = validateFocusedWitnessResponse({
      first_candidate: { ...base, labels: [alternate.label] },
      second_candidate: { ...base, labels: retry },
    }, first).candidates;
    const firstState = await opened.submit(seeded, { candidates: firstCandidates });
    const choice = selection === 'evidence' ? 1 : 0;
    if (firstState.state !== 'open' || firstState.selected_candidate !== choice ||
        firstState.attempts.some(attempt => attempt.status !== 'incomplete') ||
        firstState.attempts[1].evidence !== 'resolved') return {};
    const branch = firstState.paths[selection === 'evidence' ? 0 : 1];
    if (!branch || branch.path_id !== firstState.attempts[1].result_path_id) return {};

    const second = (await opened.observe(firstState, firstCandidates, first.available_rules, foundations)).observation;
    const secondWindow = new Set(second.available_rules.map(rule => rule.label));
    const firstMissing = tail.findIndex(label => !secondWindow.has(label));
    const maxSplit = Math.min(firstMissing === -1 ? tail.length : firstMissing, tail.length - 2);
    const cut = split ?? maxSplit;
    if (cut < hardDesign.minimum_steps_per_followup || cut > maxSplit) {
      recordMissing(rejected, 'second_window', tail.slice(0, split ?? hardDesign.minimum_steps_per_followup), second);
      return {};
    }
    function continuationCandidates(view, state, path, segment) {
      const exploration = view.active_hypotheses.find(hyp => hyp.label !== segment[0]);
      if (!exploration) return null;
      const other = state.paths.find(p => p.path_id !== path.path_id) ?? path;
      return validateFocusedWitnessResponse({
        first_candidate: move(path, segment),
        second_candidate: move(other, [exploration.label]),
      }, view).candidates;
    }
    const secondCandidates = continuationCandidates(second, firstState, branch, tail.slice(0, cut));
    if (!secondCandidates) return {};
    const secondState = await opened.submit(firstState, { candidates: secondCandidates });
    if (secondState.state !== 'open' || secondState.selected_candidate !== 0) return { cut };
    const descendant = secondState.paths.find(path => path.path_id === secondState.attempts[0].result_path_id);
    if (!descendant) return { cut };
    const third = (await opened.observe(secondState, secondCandidates, second.available_rules, foundations)).observation;
    const finalSegment = tail.slice(cut);
    if (recordMissing(rejected, 'third_window', finalSegment, third)) return { cut };
    const thirdCandidates = continuationCandidates(third, secondState, descendant, finalSegment);
    if (!thirdCandidates) return { cut };
    const final = await opened.submit(secondState, { candidates: thirdCandidates });
    if (final.state !== 'candidate' || final.selected_candidate !== 0 || final.work_used > hardDesign.executor_budget) {
      return { cut };
    }
    const { text } = await opened.export();
    return { cut, text, failure, selection, path_limit: pathLimit, first: snapshot(firstState),
      second: snapshot(secondState), final: snapshot(final), first_candidates: firstCandidates,
      second_candidates: secondCandidates, third_candidates: thirdCandidates,
      window_counts: [first.available_rules.length, second.available_rules.length, third.available_rules.length] };
  } finally {
    await opened.close();
  }
}

async function preflightHard(task, labels, seed, identity, out, rejected, ruleProfile) {
  let split;
  for (;;) {
    const progress = await hardTrial(task, labels, seed, 'progress', 2, split, rejected, ruleProfile);
    if (progress.text) {
      const focused = await hardTrial(task, labels, seed, 'evidence', 1, progress.cut, rejected, ruleProfile);
      if (focused.text) {
        assert.equal(focused.text, progress.text, 'Control routes exported distinct proofs');
        const directory = join(out, task.id);
        await mkdir(directory);
        const exportLabel = `ai-hard-preflight-${task.id}`;
        const opened = await openPairedSolve({ bundle: task.bundle, target: task.target_label,
          initialLabels: task.witness.initial_labels, selection: 'progress', pathLimit: 2, exportLabel });
        try {
          let state = await opened.submit(opened.initial, { candidates: [move(opened.initial.paths[0], seed.bad)] });
          for (const candidates of [progress.first_candidates, progress.second_candidates, progress.third_candidates]) {
            state = await opened.submit(state, { candidates });
          }
          assert.equal(state.state, 'candidate');
          assert.equal((await opened.export()).text, progress.text);
          const proof = await checkCandidate(opened, state, directory, identity, undefined, () => {}, exportLabel);
          assert.equal(proof.oracle.status, 'valid');
          const { text: replayed, ...progressControl } = progress;
          const { text: focusedText, ...focusedControl } = focused;
          assert.equal(replayed, focusedText);
          await putRecord(join(directory, 'witness.json'), { failure: progress.failure,
            controls: [progressControl, focusedControl], proof });
          return { rule: progress.failure.rule, code: progress.failure.code, reference_steps: labels.length,
            seeded_reference_position: seed.position,
            post_retry_steps: labels.length - seed.position - 1, continuation_parts: [progress.cut, labels.length - seed.position - 1 - progress.cut],
            executor_calls: [progress.final.work_used, focused.final.work_used], window_counts: progress.window_counts,
            proof_sha256: proof.export_sha256, c_status: proof.oracle.status };
        } finally {
          await opened.close();
        }
      }
    }
    if (!progress.cut || progress.cut <= hardDesign.minimum_steps_per_followup) return null;
    split = progress.cut - 1;
  }
}

function exactGoalRules(request, database_id, target_label, goal) {
  const labels = [];
  for (let offset = 0;; offset += 64) {
    const page = callCore(request, 'rules', { database_id, target_label,
      query: goal.join(' '), typecode: goal[0], limit: 64, offset });
    for (const rule of page.rules) {
      if (rule.conclusion.length === goal.length && rule.conclusion.every((token, index) => token === goal[index])) {
        labels.push({ label: rule.label, mandatory_hypotheses: rule.mandatory_hypotheses.length });
      }
    }
    if (offset + page.rules.length >= page.total || !page.rules.length) return labels;
  }
}

async function followupWindowUpperBound(request, scope, view, labels, ruleProfile) {
  const { goal, active_hypotheses } = view;
  const rulesPage = fields => callCore(request, 'rules', { ...scope, ...fields });
  const foundations = await pairedExperiment.witnessContextRules({ goal, initial: { view }, rulesPage }, ruleProfile);
  const minTail = hardDesign.post_retry_steps[0];
  const tail = labels.slice(-minTail);
  // Any label carried from an earlier round by actual execution is in this
  // reference prefix or is an active hypothesis pushed by the free control.
  const allowed = new Set([...foundations, ...labels.slice(0, -minTail)]);
  for (const hypothesis of active_hypotheses) allowed.add(hypothesis.label);
  function addRows(args) {
    for (const { label } of rulesPage({ limit: 24, ...args }).rules) allowed.add(label);
  }
  const filled = () => tail.every(label => allowed.has(label));
  addRows({ query: goal.join(' '), typecode: goal[0], offset: 0 });
  for (const offset of [24, 48, 72]) {
    addRows({ typecode: goal[0], offset });
    addRows({ offset });
  }
  if (filled()) return [];
  // After the resolving retry, the continuing control's stacks are execution
  // prefixes of this proof. Every other control step only pushes a visible
  // hypothesis. Over-approximate their current and checkpoint top-two
  // expressions by using all reference prefixes and active hypotheses.
  const needles = new Map(active_hypotheses.map(hyp => [hyp.expression.join(' '), hyp.expression[0]]));
  const { session_id } = callCore(request, 'start', scope);
  try {
    for (const label of labels.slice(0, -1)) {
      const { view } = callCore(request, 'apply_label', { session_id, label });
      for (const expression of view.stack.slice(-2)) {
        if (expression.length > 1) needles.set(expression.join(' '), expression[0]);
      }
    }
  } finally {
    callCore(request, 'close_session', { session_id });
  }
  for (const [query, typecode] of needles) {
    addRows({ query, typecode, offset: 0 });
    if (filled()) return [];
  }
  return [...new Set(tail.filter(label => !allowed.has(label)))];
}

export async function freezeHarderWitness(out, { ruleProfile, screenNF = false } = {}) {
  if (ruleProfile && typeof pairedExperiment.witnessContextRules !== 'function') {
    throw new Error('The named witness rule profile is not implemented in the runner yet');
  }
  const lock = JSON.parse(await readFile(join(root, 'benchmarks/databases.lock.json'), 'utf8'));
  const { excluded, history } = await readFreshExclusions();
  const slug = label => label.toLowerCase().replace(/[^a-z0-9]/g, '-');
  const reserved = new Set([...excluded].map(slug));
  for (const path of ['frozen/witness-pilot.json', 'frozen/witness-factorial.json', 'live-formal/cohort.json']) {
    const file = join(historyWorkRoot(), 'moonmetamath-witness-20261128', path);
    const bytes = await readFile(file);
    const { tasks } = JSON.parse(bytes);
    for (const task of tasks) reserved.add(task.id.slice(task.source_id.length + 1));
    history.push({ path: `moonmetamath-witness-20261128/${path}`, sha256: hashBytes(bytes), entries: tasks.length });
  }
  await mkdir(dirname(out), { recursive: true });
  await mkdir(out);
  await putRecord(join(out, 'design.json'), { ...hardDesign, ...(ruleProfile ? { rule_profile: ruleProfile } : {}),
    ...(screenNF ? { nf_upper_window_precheck: 'Reject if the final eight reference actions require a label absent from a superset of all controlled followup observations.' } : {}),
    source: lock.source, history,
    excluded_labels: [...reserved].sort(), model_calls: 0 });
  const request = await coreClient();
  const checked = (operation, fields) => callCore(request, operation, fields);
  const identity = await cVerifierIdentity();
  const results = {};
  const familyOrder = ['StackUnderflow', 'TypecodeMismatch', 'EssentialMismatch', 'DisjointViolation'];
  for (const [source_id, preferredQuota] of Object.entries(hardDesign.quota)) {
    const quota = source_id === 'nf' && results.hol.length >= hardDesign.minimum_hol
      ? 12 - results.hol.length : preferredQuota;
    const pinned = lock.files.find(file => file.id === source_id);
    const bytes = await readFile(join(root, pinned.path));
    assert.equal(hashBytes(bytes), pinned.sha256);
    const { database_id } = checked('load', { entry: `${source_id}.mm`,
      sources: [{ source_id: `${source_id}.mm`, text: bytes.toString('latin1') }] });
    assert.equal(checked('verify', { database_id }).verified_count, pinned.expected_proofs);
    const accepted = [], attempts = [];
    const excludedByWindowBound = [];
    const rejected = { retry_window: 0, second_window: 0, third_window: 0,
      missing: { retry_window: {}, second_window: {}, third_window: {} } };
    const counts = Object.fromEntries(familyOrder.map(code => [code, 0]));
    const preflight = join(out, `preflight-${source_id}`);
    await mkdir(preflight);
    const theorems = [];
    const maximum = hardDesign.maximum_theorems[source_id];
    for (let offset = 0; offset < maximum; offset += 100) {
      theorems.push(...checked('theorems', { database_id, offset, limit: Math.min(100, maximum - offset) }).theorems);
    }
    for (const { label: theorem, goal } of theorems) {
      if (reserved.has(slug(theorem))) continue;
      const scope = { database_id, target_label: theorem };
      const replay = checked('replay', scope);
      const labels = (() => {
        try { return expand(replay.events); }
        catch (error) {
          if (error.message === 'Expanded proof exceeds 256 actions') return [];
          throw error;
        }
      })();
      if (labels.length < hardDesign.reference_steps[0] || labels.length > hardDesign.reference_steps[1] ||
          new Set(labels).size < hardDesign.minimum_distinct_labels) continue;
      if (screenNF && source_id === 'nf') {
        const missing = await followupWindowUpperBound(request, scope, replay.view, labels, ruleProfile);
        if (missing.length) {
          excludedByWindowBound.push({ theorem, reference_steps: labels.length, missing });
          continue;
        }
      }
      const [minimumTail, maximumTail] = hardDesign.post_retry_steps;
      const relevant = [...new Set(labels.slice(-maximumTail - 1, -minimumTail))];
      const disjointRules = new Set();
      for (let offset = 0; offset < relevant.length; offset += 32) {
        for (const rule of checked('rules_exact', { ...scope, labels: relevant.slice(offset, offset + 32) }).rules) {
          if (rule.disjoint.length) disjointRules.add(rule.label);
        }
      }
      const active = replay.view.active_hypotheses.map(hyp => hyp.label);
      const id = `${source_id}-${slug(theorem)}`;
      const target_label = `repair-${id}`;
      let bundle;
      let selected;
      const order = familyOrder.slice().sort((left, right) => counts[left] - counts[right]);
      const warmed = [];
      for (const code of order) {
        if (code === 'DisjointViolation' && !disjointRules.size) continue;
        const tried = new Map();
        for (const seed of freshSeeds(request, database_id, theorem, labels, active, code, disjointRules,
          { tail: maximumTail + 1, continuation: minimumTail })) {
          const key = `${seed.position}/${seed.base}`;
          if ((tried.get(key) ?? 0) >= hardDesign.maximum_mutations_per_base) continue;
          tried.set(key, (tried.get(key) ?? 0) + 1);
          if (!bundle) {
            const result = checked('create_goal', { database_id, context_label: theorem, new_label: target_label, goal });
            bundle = { entry: result.entry, sources: result.sources };
            checked('unload_database', { database_id: result.database_id });
          }
          const task = { id, source_id, target_label, bundle, source_sha256: hashBytes(Buffer.from(bundle.sources[0].text, 'latin1')),
            witness: { initial_labels: labels.slice(0, seed.base), labels: seed.bad, code } };
          const proof = await preflightHard(task, labels, seed, identity, preflight, rejected, ruleProfile);
          if (!proof) continue;
          selected = { task, proof: { ...proof, exact_prior_goal_rules: exactGoalRules(request, database_id, theorem, goal) } };
          counts[code]++;
          break;
        }
        warmed.push({ code, seed_trials: [...tried.values()].reduce((sum, count) => sum + count, 0) });
        if (selected) break;
      }
      attempts.push({ theorem, reference_steps: labels.length, trials: warmed, selected: !!selected });
      if (attempts.length % 20 === 0) {
        console.log(JSON.stringify({ source_id, scanned: attempts.length, last_theorem: theorem, selected: accepted.length,
          window_rejections: [rejected.retry_window, rejected.second_window, rejected.third_window] }));
      }
      if (selected) {
        reserved.add(slug(theorem));
        accepted.push(selected.task);
        await putRecord(join(preflight, id, 'selection.json'), selected.proof);
        console.log(JSON.stringify({ id, ...selected.proof }));
        if (accepted.length >= quota) break;
      }
    }
    checked('unload_database', { database_id });
    results[source_id] = accepted;
    await putRecord(join(out, `selection-${source_id}.json`), { attempts, rejected,
      ...(screenNF ? { excluded_by_window_bound: excludedByWindowBound } : {}), accepted: accepted.map(task => task.id), counts });
    console.log(JSON.stringify({ source_id, selected: accepted.length, examined: attempts.length,
      excluded_by_window_bound: excludedByWindowBound.length, rejected }));
  }
  if (results.hol.length < hardDesign.minimum_hol || results.hol.length + results.nf.length !== 12) {
    throw new Error('No balanced harder cohort satisfied the frozen policy and actual-window preflight');
  }
  const tasks = Object.values(results).flat();
  await writeFile(join(out, 'witness-factorial.json'), JSON.stringify({ schema_version: 1, study: 'witness-factorial',
    repeats: 3, witness_policy: hardDesign.witness_policy, ...(ruleProfile ? { rule_profile: ruleProfile } : {}),
    tasks }, null, 2) + '\n', { flag: 'wx' });
  return tasks;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [flag, ...args] = process.argv.slice(2);
  if (flag === '--controls' && args[0] === '--out' && args.length === 2) {
    const result = await runWitnessControls(resolve(args[1]));
    console.log(JSON.stringify({ target: result.target, results: result.results.map(({ selection, path_limit, c_status }) => ({ selection, path_limit, c_status })) }));
  } else if (flag === '--fresh' && args[0] === '--out' && args.length === 2) {
    await freezeFreshWitness(resolve(args[1]));
  } else if (flag === '--hol-supplement' && args[0] === '--out' && args.length === 2) {
    await freezeFreshWitness(resolve(args[1]), { holSupplement: true });
  } else if (flag === '--harder' && args[0] === '--out' && args.length === 2) {
    await freezeHarderWitness(resolve(args[1]));
  } else if (flag === '--harder-foundations' && args[0] === '--out' && args.length === 2) {
    await freezeHarderWitness(resolve(args[1]), { ruleProfile: 'foundations-24' });
  } else if (flag === '--harder-typed-foundations' && args[0] === '--out' && args.length === 2) {
    await freezeHarderWitness(resolve(args[1]), { ruleProfile: 'typed-foundations-24' });
  } else if (flag === '--harder-typed-recent' && args[0] === '--out' && args.length === 2) {
    await freezeHarderWitness(resolve(args[1]), { ruleProfile: 'typed-recent-8' });
  } else if (flag === '--harder-typed-recent-screened' && args[0] === '--out' && args.length === 2) {
    await freezeHarderWitness(resolve(args[1]), { ruleProfile: 'typed-recent-8', screenNF: true });
  } else if (flag === '--harder-multi-typed-recent' && args[0] === '--out' && args.length === 2) {
    await freezeHarderWitness(resolve(args[1]), { ruleProfile: 'multi-typed-recent-8' });
  } else if (flag === '--harder-multi-typed-recent-screened' && args[0] === '--out' && args.length === 2) {
    await freezeHarderWitness(resolve(args[1]), { ruleProfile: 'multi-typed-recent-8', screenNF: true });
  } else if (flag === '--from' && args[1] === '--out' && args.length === 3) {
    const source = await readFile(resolve(args[0]));
    const { pilot, formal } = freezeWitnessCohorts(JSON.parse(source));
    const out = resolve(args[2]);
    await mkdir(dirname(out), { recursive: true });
    await mkdir(out);
    await writeFile(join(out, 'witness-pilot.json'), JSON.stringify({ ...pilot, historical_sha256: hashBytes(source) }) + '\n', { flag: 'wx' });
    await writeFile(join(out, 'witness-factorial.json'), JSON.stringify({ ...formal, historical_sha256: hashBytes(source) }) + '\n', { flag: 'wx' });
  } else {
    throw new Error('Usage: node scripts/paired-witness-cohort.mjs (--from OLD_COHORT | --controls | --fresh | --hol-supplement | --harder | --harder-foundations | --harder-typed-foundations | --harder-typed-recent | --harder-typed-recent-screened | --harder-multi-typed-recent | --harder-multi-typed-recent-screened) --out DIR');
  }
}
