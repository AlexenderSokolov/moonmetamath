import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { coreClient, root } from '../bin/host.mjs';
import { requireFrozenCandidate } from '../bin/repair-experiment.mjs';
import { verify } from './oracle.mjs';

const usage = 'Usage: node scripts/repair-search-cohort.mjs --diagnostic COHORT.json --out NEW_DIRECTORY';
const flags = new Map();
for (let i = 2; i < process.argv.length; i += 2) {
  const [name, value] = process.argv.slice(i, i + 2);
  if (!['--diagnostic', '--out'].includes(name) || !value || value.startsWith('--') || flags.has(name)) throw new Error(usage);
  flags.set(name, value);
}
if (flags.size !== 2) throw new Error(usage);
const out = resolve(flags.get('--out'));
const req = await coreClient();
const sha = value => createHash('sha256').update(value).digest('hex');
const lock = JSON.parse(await readFile(join(root, 'benchmarks/databases.lock.json'), 'utf8'));
const diagnosticBytes = await readFile(resolve(flags.get('--diagnostic')));
const diagnostic = JSON.parse(diagnosticBytes);
assert.equal(diagnostic.schema_version, 1);
assert.equal(diagnostic.source.commit, lock.source.commit);
assert.equal(diagnostic.tasks.length, 6);
const known = new Set(['syl', 'jca', 'th1', 'theorem1', ...diagnostic.tasks.map(task => task.reference.theorem)]);
const quota = ['nf', 'hol'].flatMap(source => [
  { family: 'EssentialMismatch', mode: 'retain', source },
  { family: 'TypecodeMismatch', mode: 'checkpoint', source },
  { family: 'StackUnderflow', mode: 'retain', source },
]);
const selection = {
  strategy: 'fixed source/class/mode slots; first eligible theorem in declaration order per slot; exclude prior comparison targets',
  sources: { hol: 'all 151 theorems', nf: 'first 300 theorems in declaration order' },
  eligibility: { minReference: 44, maxReference: 110, minDistinctLabels: 9, minVisibleRules: 100, minGoalTokens: 8 },
  remainingLabels: '30 through 58 after the selected sound prefix; at most 59 after batch-start rewind',
  position: 'from max(3, proof length minus 58, floor(length * 0.30)) to min(length minus 30, floor(length * 0.65)); first eligible near miss wins',
  retain: 'one verified reference action then a visible failing alternative, leaving the reference prefix',
  checkpoint: 'one verified reference action, an extra successful push of an active floating hypothesis, then a visible failing alternative',
  candidateRuleOrder: 'same arity as reference next action first, then nearest arity, then code-point label order',
  directShortcut: 'reject if a native preview completes the goal in one step at either offered base',
  oracle: 'validate intended repair and its canonical declaration prefix and target using independent Metamath C',
  quota,
  modelCallsDuringSelection: 0,
};
const order = (a, b) => (a < b ? -1 : a > b ? 1 : 0);
function call(operation, fields) {
  const r = req({ operation, ...fields });
  assert.equal(r.status, 'ok', JSON.stringify({ operation, diagnostics: r.diagnostics }));
  return r.data;
}
function paged(operation, fields, cap = undefined) {
  const rows = [];
  for (let offset = 0; ; offset += 100) {
    const view = call(operation, { ...fields, offset, limit: 100 });
    rows.push(...view[operation]);
    if (rows.length === view.total || (cap !== undefined && rows.length >= cap)) return rows;
    assert.ok(view[operation].length);
  }
}
function expand(events) {
  const stack = [];
  const saved = new Map();
  for (const event of events) {
    const expression = JSON.stringify(event.result);
    if (event.label === 'save_top') {
      saved.set(expression, stack.at(-1));
    } else if (event.label === 'reuse_saved') {
      // A prior derivation of this same expression is valid in this target's scope.
      const prefix = saved.get(expression);
      assert.ok(prefix);
      stack.push(prefix);
    } else {
      const operands = event.popped ? stack.splice(stack.length - event.popped) : [];
      stack.push([...operands.flat(), event.label]);
    }
  }
  assert.equal(stack.length, 1);
  return stack[0];
}
function prepareSource(id) {
  return (async () => {
    const item = lock.files.find(row => row.id === id);
    const text = await readFile(join(root, item.path), 'latin1');
    assert.equal(sha(Buffer.from(text, 'latin1')), item.sha256);
    const { database_id } = call('load', { entry: `${id}.mm`, sources: [{ source_id: `${id}.mm`, text }] });
    const verification = call('verify', { database_id });
    assert.ok(verification.complete);
    assert.equal(verification.verified_count, item.expected_proofs);
    const targets = [];
    for (const { label, goal } of paged('theorems', { database_id }, id === 'nf' ? 300 : undefined)) {
      if (known.has(label) || goal.length < selection.eligibility.minGoalTokens) continue;
      const { events } = call('replay', { database_id, target_label: label });
      const reference = expand(events);
      const length = reference.length;
      const distinct = new Set(reference).size;
      if (length < selection.eligibility.minReference || length > selection.eligibility.maxReference ||
          distinct < selection.eligibility.minDistinctLabels) continue;
      const visible = call('rules', { database_id, target_label: label, offset: 0, limit: 0 }).total;
      if (visible < selection.eligibility.minVisibleRules || visible > 1000) continue;
      targets.push({ label, goal, reference, length, distinct, visible });
    }
    return { item, database_id, targets };
  })();
}
function requirements(rule) { return rule.mandatory_hypotheses.length; }
function isSolved(view) {
  return view.stack.length === 1 && JSON.stringify(view.stack[0]) === JSON.stringify(view.goal);
}
function findSeed(db, target, slot) {
  const target_label = target.label;
  const { database_id } = db;
  const rules = paged('rules', { database_id, target_label });
  const rulesByLabel = new Map(rules.map(rule => [rule.label, rule]));
  const { session_id } = call('start', { database_id, target_label });
  const trial = label => req({ operation: 'preview', session_id, label });
  const rewind = successful_step_count => call('rewind', { session_id, successful_step_count }).view;
  const apply = label => call('apply_label', { session_id, label }).view;
  const beginning = Math.max(3, target.length - 58, Math.floor(target.length * 0.30));
  const ending = Math.min(target.length - 30, Math.floor(target.length * 0.65));
  const shortcut = stackSize => rules.some(rule => {
    if (requirements(rule) !== stackSize || rule.kind === '$f' || rule.kind === '$e') return false;
    const response = trial(rule.label);
    return response.status === 'ok' && isSolved(response.data.view);
  });
  try {
    let progress = 0;
    for (let position = beginning; position <= ending; position++) {
      while (progress < position - 1) apply(target.reference[progress++]);
      const previous = call('inspect', { session_id }).view;
      if (isSolved(previous) || shortcut(previous.stack.length)) continue;
      const base = apply(target.reference[progress++]);
      if (isSolved(base)) continue;
      const alternatives = rules
        .filter(rule => requirements(rule) > 0 && rule.label !== target.reference[position] && (
          slot.family !== 'DisjointViolation' || rule.disjoint.length > 0))
        .sort((a, b) => {
          const expected = requirements(rulesByLabel.get(target.reference[position]));
          return Math.abs(requirements(a) - expected) - Math.abs(requirements(b) - expected) || order(a.label, b.label);
        });
      const pushes = slot.mode === 'retain'
        ? [null]
        : rules.filter(rule => rule.kind === '$f' && rule.label !== target.reference[position]).map(rule => rule.label).sort(order);
      for (const extra of pushes) {
        const view = extra === null ? base : apply(extra);
        if (!shortcut(view.stack.length)) {
          const wrong = alternatives.find(rule =>
            (slot.family === 'StackUnderflow'
              ? requirements(rule) > view.stack.length
              : requirements(rule) <= view.stack.length) &&
            trial(rule.label).diagnostics[0]?.code === slot.family);
          if (wrong) {
            return {
              prefix: target.reference.slice(0, position - 1),
              labels: [target.reference[position - 1], ...(extra === null ? [] : [extra]), wrong.label],
              continuation: target.reference.slice(slot.mode === 'retain' ? position : position - 1),
              visible: rules.length,
              position,
            };
          }
        }
        if (extra !== null) rewind(position);
      }
    }
  } finally {
    call('close_session', { session_id });
  }
}

async function freezeTask(slot, db, target, seed) {
  const id = `${slot.source}-${target.label.replaceAll('.', '-')}`;
  const target_label = `repair-${id}`;
  const derived = call('create_goal', {
    database_id: db.database_id, context_label: target.label, new_label: target_label,
    goal: target.goal, include_report: true,
  });
  const { entry, sources, database_id } = derived;
  assert.equal(sources.length, 1);
  assert.equal(derived.report.outcome, 'incomplete');
  assert.equal(derived.report.incomplete_count, 1);
  assert.equal(derived.report.invalid_count, 0);
  assert.equal(derived.report.not_checked_count, 0);
  const first = call('repair_start', { database_id, target_label, initial_labels: seed.prefix });
  assert.equal(first.state, 'open');
  const failure = call('repair_submit', {
    repair_id: first.repair_id, expected_round: 1, base: 'current', labels: seed.labels,
  });
  assert.equal(failure.failure.code, slot.family);
  assert.equal(failure.failure.action_index, seed.labels.length - 1);
  assert.equal(failure.checkpoint, seed.prefix.length);
  const answer = { base: slot.mode === 'retain' ? 'current' : 'checkpoint', labels: seed.continuation };
  const candidate = call('repair_submit', { repair_id: first.repair_id, expected_round: 2, ...answer });
  assert.equal(candidate.state, 'candidate');
  const canonical = call('create_goal', { database_id, context_label: target_label, new_label: 'ai-repair-candidate', goal: target.goal });
  const exported = call('repair_export', { repair_id: first.repair_id, new_label: 'ai-repair-candidate' });
  requireFrozenCandidate(exported.text, canonical.sources[0].text, 'ai-repair-candidate', target.goal);
  const evidence = join(out, 'preflight', id);
  await mkdir(evidence, { recursive: true });
  const file = join(evidence, 'known-continuation.mm');
  await writeFile(file, exported.text, { flag: 'wx' });
  const oracle = await verify(file, join(evidence, 'oracle'));
  assert.equal(oracle.status, 'valid', JSON.stringify(oracle));
  await writeFile(join(evidence, 'witness.json'), JSON.stringify({
    failure: failure.failure, checkpoint: failure.checkpoint, stack: failure.view.stack,
    continuation: answer, candidateProofSha256: oracle.inputSha256, independentC: oracle.status,
  }, null, 2) + '\n', { flag: 'wx' });
  call('repair_close', { repair_id: first.repair_id });
  call('unload_database', { database_id: canonical.database_id });
  call('unload_database', { database_id });
  return {
    id, category: slot.family, partition: 'holdout', bundle: { entry, sources }, target_label, goal: target.goal,
    source_sha256: sha(sources[0].text),
    initial_labels: seed.prefix, first_labels: seed.labels, expected_code: slot.family, answer,
    reference: {
      corpus: db.item.id + '.mm', theorem: target.label, commit: lock.source.commit,
      sha256: db.item.sha256, referenceLabels: target.length, distinctLabels: target.distinct,
      remainingLabels: seed.continuation.length, visibleRules: seed.visible,
      injectedAfterReferenceStep: seed.position, seededCheckpoint: failure.checkpoint,
      injectedRule: failure.failure.rule, intendedBase: answer.base,
      candidateProofSha256: oracle.inputSha256,
    },
  };
}

await mkdir(dirname(out), { recursive: true });
await mkdir(out);
const sources = {};
for (const id of Object.keys(selection.sources)) sources[id] = await prepareSource(id);
const chosen = [];
const attempts = [];
for (const slot of quota) {
  const db = sources[slot.source];
  const previousCount = chosen.length;
  for (const target of db.targets) {
    if (known.has(target.label)) continue;
    const seed = findSeed(db, target, slot);
    attempts.push({ slot, target: target.label, referenceLabels: target.length, found: Boolean(seed) });
    if (!seed) continue;
    const task = await freezeTask(slot, db, target, seed);
    chosen.push(task);
    known.add(target.label);
    console.log(JSON.stringify({ id: task.id, category: task.category, ...task.reference }));
    break;
  }
  if (chosen.length === previousCount) {
    await writeFile(join(out, 'selection-failure.json'), JSON.stringify({ slot, attempts }, null, 2) + '\n', { flag: 'wx' });
    throw new Error(`No feasible slot: ${JSON.stringify(slot)}`);
  }
}
const tasks = [...diagnostic.tasks.map(task => ({ ...task, partition: 'diagnostic' })), ...chosen];
const result = { schema_version: 1, repeats: 3, source: lock.source, diagnostic_sha256: sha(diagnosticBytes), selection, attempts, tasks };
await writeFile(join(out, 'cohort.json'), JSON.stringify(result, null, 2) + '\n', { flag: 'wx' });
