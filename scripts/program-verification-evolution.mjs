import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { cp, mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { root, toolchain } from './common.mjs';
import { affectedProgramClaims, impactSeeds, programInputHashes } from './program-verification-impact.mjs';
import { extractProgramGraph } from './program-verification-graph.mjs';
import { ContractViolation, exactBoundaryWorkload, pathIsolationWorkload } from './program-verification-workload.mjs';

const [flag, path, ...extra] = process.argv.slice(2);
if (flag !== '--out' || !path || path.startsWith('--') || extra.length !== 0) {
  throw new Error('Usage: node scripts/program-verification-evolution.mjs --out NEW_DIRECTORY');
}
const out = resolve(path);
await mkdir(dirname(out), { recursive: true });
await mkdir(out);
const record = { schema_version: 1, status: 'running', baseline: {}, mutations: [] };

const tc = toolchain();
const env = { ...tc.env, MOONMETAMATH_TOOLCHAIN_HOME: tc.env.MOON_HOME };
const mirrorInputs = [
  'moon.mod', 'moon.pkg', 'README.md', 'api.mbt', 'src', 'examples/program-verification',
  'bin/moonmetamath.mjs', 'bin/actions.mjs', 'bin/host.mjs', 'bin/stdio.mjs', 'bin/stdio-worker.mjs',
  'scripts/build.mjs', 'scripts/common.mjs', 'scripts/toolchain.mjs', 'scripts/toolchain.lock.json',
];
const mutations = [
  {
    id: 'exact-limit', file: 'src/proof_budget/append.mbt',
    pattern: /additional <= limit - used/g, replacement: 'additional < limit - used',
    affected: ['substitution', 'repair', 'paired_search', 'goal_planning'],
    workload: exactBoundaryWorkload, violation: 'exact-limit-admitted',
  },
  {
    id: 'charge-work', file: 'src/proof_budget/charge.mbt',
    pattern: /used \+ amount(?=\r?\n})/g, replacement: 'used + amount - 1',
    affected: ['repair', 'paired_search'],
    workload: pathIsolationWorkload, violation: 'shared-work-first-round',
  },
  {
    id: 'sibling-checkpoint', file: 'src/core/repair_paired.mbt',
    pattern: /paired_checkpoint\(parent, candidate.base\),/g,
    replacement: 'paired_checkpoint(parents[0], candidate.base),',
    affected: ['paired_search'],
    workload: pathIsolationWorkload, violation: 'path-checkpoint-own',
  },
  {
    id: 'stale-round', file: 'src/core/repair_paired.mbt',
    pattern: /expected_round != repair\.rounds \+ 1 \|\| (?=repair_state\(repair\) != "open")/g,
    replacement: '',
    affected: ['paired_search'],
    workload: pathIsolationWorkload, violation: 'stale-round-rejected',
  },
];

function sha256(bytes) {
  return createHash('sha256').update(bytes).digest('hex');
}

async function copyWorkspace(source, workspace) {
  await mkdir(workspace);
  for (const file of mirrorInputs) {
    const directory = join(workspace, file);
    await mkdir(dirname(directory), { recursive: true });
    await cp(join(source, file), directory, { recursive: true, force: false, errorOnExist: true });
  }
}

function graph(workspace, logs) {
  return extractProgramGraph(workspace, impactSeeds, (label, args) =>
    run(workspace, logs, `graph-${label}`, tc.moon, args));
}

function run(workspace, logs, label, command, args) {
  const result = spawnSync(command, args, { cwd: workspace, env, encoding: 'utf8', timeout: 30000 });
  logs[label] = { command: [command, ...args], exit_code: result.status,
    stdout: result.stdout, stderr: result.stderr, error: result.error?.message };
  return result;
}

function build(workspace, logs, label) {
  const built = run(workspace, logs, 'build', process.execPath, ['scripts/build.mjs']);
  if (built.status !== 0) throw new Error(`Failed to build isolated source: ${label}`);
}

try {
  const baselineHashes = programInputHashes(root);
  record.inputs_sha256 = baselineHashes;
  record.baseline.commands = {};
  const baselineWorkspace = join(out, 'source-baseline');
  await copyWorkspace(root, baselineWorkspace);
  assert.deepEqual(programInputHashes(root), baselineHashes, 'Production inputs changed during freeze');
  record.baseline.call_graph = graph(baselineWorkspace, record.baseline.commands);
  build(baselineWorkspace, record.baseline.commands, 'baseline');
  record.baseline.boundary = await exactBoundaryWorkload(baselineWorkspace, join(out, 'exact-production'));
  record.baseline.evolution = await pathIsolationWorkload(baselineWorkspace, join(out, 'evolution-production'));
  const baselineGraph = record.baseline.call_graph;

  for (const mutation of mutations) {
    const { id, file, pattern, replacement, affected, workload, violation } = mutation;
    const evidence = { id, file, commands: {}, status: 'running' };
    record.mutations.push(evidence);
    const workspace = join(out, `source-${id}`);
    await copyWorkspace(baselineWorkspace, workspace);
    const path = join(workspace, file);
    const original = await readFile(path, 'utf8');
    assert.equal(sha256(original), baselineHashes[file], `Frozen source changed: ${file}`);
    assert.equal([...original.matchAll(pattern)].length, 1, `Expected one revision site: ${id}`);
    const mutated = original.replace(pattern, replacement);
    await writeFile(path, mutated);
    evidence.source_sha256 = sha256(mutated);
    const after = { ...baselineHashes, [file]: evidence.source_sha256 };
    const afterGraph = graph(workspace, evidence.commands);
    evidence.affected = affectedProgramClaims(baselineHashes, after, { beforeGraph: baselineGraph, afterGraph });
    assert.deepEqual(evidence.affected.map(claim => claim.id), affected);
    assert.ok(evidence.affected.every(claim => claim.paths.length > 0), 'Expected semantic paths for every selected contract');
    build(workspace, evidence.commands, id);

    try {
      await workload(workspace, join(out, `workload-${id}`));
    } catch (error) {
      if (!(error instanceof ContractViolation) || error.requirement !== violation) throw error;
      evidence.violation = { requirement: error.requirement, observed: error.observed };
    }
    if (!evidence.violation) throw new Error(`Public workload did not reject revision: ${id}`);
    evidence.status = 'detected';
  }
  assert.deepEqual(programInputHashes(root), baselineHashes, 'Production sources changed during contract evolution');
  record.status = 'accepted';
} catch (error) {
  record.status = 'failed';
  record.error = error.stack;
  process.exitCode = 1;
} finally {
  const file = join(out, 'result.json');
  await writeFile(file, JSON.stringify(record, null, 2) + '\n', { flag: 'wx' });
  console.log(`${record.status}: ${file}`);
  if (record.error) console.error(record.error);
}
