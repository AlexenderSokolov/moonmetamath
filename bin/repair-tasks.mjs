import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { root } from './host.mjs';

const fixtureRoot = join(root, 'examples', 'repair');
const upstreamCommit = 'b4c3130f3b8081e1e4a33b47321141359e3380ae';
const errorCodes = new Set(['EssentialMismatch', 'StackUnderflow', 'TypecodeMismatch', 'DisjointViolation']);
const sha256 = bytes => createHash('sha256').update(bytes).digest('hex');
const sameTokens = (left, right) => JSON.stringify(left) === JSON.stringify(right);
const labels = (value, minimum) => Array.isArray(value) && value.length >= minimum && value.length <= 64 &&
  value.every(label => typeof label === 'string' && /^[A-Za-z0-9_.-]+$/.test(label));

function requireMatch(input, expected, subject) {
  const observed = sha256(input);
  if (observed !== expected) throw new Error(`Locked repair fixture ${subject} differs: expected ${expected}, got ${observed}`);
}

async function checked(request, body) {
  const result = await request(body);
  if (result.status !== 'ok') {
    throw new Error(`Repair fixture ${body.operation} failed (${result.diagnostics?.[0]?.code ?? 'unknown'})`);
  }
  return result.data;
}

async function loadControlled(task, sources) {
  const source = Object.hasOwn(sources, task.file) ? sources[task.file] : undefined;
  if (!source || !/^[a-z-]+\.mm$/.test(task.file)) throw new Error(`Unknown controlled fixture for ${task.id}`);
  const bytes = await readFile(join(fixtureRoot, task.file));
  requireMatch(bytes, source.source_sha256, task.id);
  return {
    bundle: { entry: task.file, sources: [{ source_id: task.file, text: bytes.toString('utf8') }] },
    target_label: 'target',
    goal: source.goal,
    source_sha256: source.source_sha256,
  };
}

async function loadReal(request, task, upstreamFixtures) {
  const fixed = upstreamFixtures.find(fixture => fixture.id === task.upstream_fixture);
  if (!fixed || fixed.source?.repo !== 'metamath/set.mm' || fixed.source.commit !== upstreamCommit ||
      !/^tests\/fixtures\/upstream\/set-mm\/[a-z0-9-]+\.mm$/.test(fixed.path)) {
    throw new Error(`Unknown upstream fixture for ${task.id}`);
  }
  const sourceId = fixed.source.path;
  const bytes = await readFile(join(root, fixed.path));
  requireMatch(bytes, fixed.sha256, fixed.id);
  const { database_id } = await checked(request, {
    operation: 'load', entry: sourceId, sources: [{ source_id: sourceId, text: bytes.toString('latin1') }],
  });
  let derivedId;
  try {
    const report = await request({ operation: 'verify', database_id });
    if (report.status !== 'ok' || report.outcome !== 'valid' || report.data?.complete !== true) {
      throw new Error(`Locked source for ${task.id} did not verify completely`);
    }
    const summary = await checked(request, { operation: 'theorems', database_id, query: task.context_label, limit: 100 });
    const original = summary.theorems.find(theorem => theorem.label === task.context_label);
    if (!original || original.status !== 'verified' || !sameTokens(original.goal, task.goal)) {
      throw new Error(`Locked theorem ${task.context_label} differs for ${task.id}`);
    }
    const targetLabel = `repair-${task.id}`;
    const derived = await checked(request, {
      operation: 'create_goal', database_id, context_label: task.context_label, new_label: targetLabel,
      goal: task.goal, include_report: true,
    });
    derivedId = derived.database_id;
    if (derived.target_label !== targetLabel || derived.sources.length !== 1 ||
        derived.sources[0].source_id !== derived.entry || derived.report?.outcome !== 'incomplete' ||
        derived.report.incomplete_count !== 1 || derived.report.not_checked_count !== 0 || derived.report.invalid_count !== 0) {
      throw new Error(`Unexpected derived context for ${task.id}`);
    }
    requireMatch(derived.sources[0].text, task.source_sha256, task.id);
    return {
      bundle: { entry: derived.entry, sources: derived.sources },
      target_label: targetLabel,
      goal: task.goal,
      source_sha256: task.source_sha256,
      reference: { fixture_id: fixed.id, commit: upstreamCommit, sha256: fixed.sha256, theorem: task.context_label },
    };
  } finally {
    if (derivedId) await checked(request, { operation: 'unload_database', database_id: derivedId });
    await checked(request, { operation: 'unload_database', database_id });
  }
}

// The owner of this dataset may replay answer. Never serialize fixture records as model observations.
export async function loadRepairTasks(request) {
  const manifest = JSON.parse(await readFile(join(fixtureRoot, 'tasks.json'), 'utf8'));
  const upstream = JSON.parse(await readFile(join(root, 'tests', 'fixtures', 'manifest.json'), 'utf8'));
  if (manifest.schema_version !== 1 || manifest.tasks.length !== 12 || !manifest.controlled_sources) {
    throw new Error('Expected twelve locked repair tasks');
  }
  const seen = new Set();
  const tasks = [];
  for (const task of manifest.tasks) {
    if (typeof task.id !== 'string' || !/^[a-z0-9-]+$/.test(task.id) || seen.has(task.id) ||
        !errorCodes.has(task.expected_code) || !labels(task.initial_labels ?? [], 0) ||
        !labels(task.first_labels, 2) || !labels(task.answer?.labels, 1) ||
        !['current', 'checkpoint'].includes(task.answer.base) || Boolean(task.file) === Boolean(task.upstream_fixture)) {
      throw new Error(`Invalid locked repair task: ${task.id}`);
    }
    seen.add(task.id);
    const source = task.file ? await loadControlled(task, manifest.controlled_sources) : await loadReal(request, task, upstream.fixtures);
    tasks.push({
      id: task.id,
      category: task.file ? 'controlled' : 'real',
      ...source,
      initial_labels: task.initial_labels ?? [],
      first_labels: task.first_labels,
      expected_code: task.expected_code,
      answer: task.answer,
    });
  }
  if (tasks.filter(task => task.category === 'controlled').length !== 8) throw new Error('Expected eight controlled repair tasks');
  return tasks;
}
