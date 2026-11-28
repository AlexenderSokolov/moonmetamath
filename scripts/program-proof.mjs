import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { basename, dirname, join, resolve } from 'node:path';
import { spawnSync } from 'node:child_process';
import { root, toolchain } from './common.mjs';
import { affectedProgramClaims, impactSeeds, programClaims, programInputHashes } from './program-verification-impact.mjs';
import { extractProgramGraph } from './program-verification-graph.mjs';

const args = process.argv.slice(2);
const options = {};
for (let index = 0; index < args.length; index += 2) {
  const name = args[index];
  const value = args[index + 1];
  if (!['--out', '--z3', '--since'].includes(name) || !value || value.startsWith('--') || name in options) {
    throw new Error('Usage: node scripts/program-proof.mjs [--out NEW_DIRECTORY] [--z3 PATH] [--since RESULT_JSON]');
  }
  options[name] = value;
}

const out = resolve(root, options['--out'] ?? `artifacts/program-proof-${Date.now()}`);
mkdirSync(dirname(out), { recursive: true });
mkdirSync(out);
const receipt = join(out, 'result.json');
writeFileSync(receipt, JSON.stringify({ status: 'running' }) + '\n', { flag: 'wx' });

const proofPackage = 'src/proof_budget';
const sourceFile = join(root, proofPackage, 'append.mbt');
const proofGoal = "can_append_tokens'vc";
const obligations = [proofGoal, "charge_work'vc"];
const tc = toolchain();
const cachedZ3 = join(root, '.references/proof-z3-4.15.3/z3-4.15.3-x64-win/bin/z3.exe');
const configuredZ3 = options['--z3'] ?? process.env.Z3PATH ?? (existsSync(cachedZ3) ? cachedZ3 : null);
const solver = configuredZ3 ? resolve(configuredZ3) : 'z3';
const env = { ...tc.env, ...(configuredZ3 ? { Z3PATH: solver } : {}) };
const summary = { schema_version: 1, goal: proofGoal, obligations, status: 'tool_error', commands: {} };

function sha256(bytes) {
  return createHash('sha256').update(bytes).digest('hex');
}

function run(label, command, commandArgs, cwd = root) {
  const result = spawnSync(command, commandArgs, { cwd, env, encoding: 'utf8', timeout: 60_000 });
  const stdout = `${label}.stdout.txt`;
  const stderr = `${label}.stderr.txt`;
  writeFileSync(join(out, stdout), result.stdout ?? '');
  writeFileSync(join(out, stderr), result.stderr ?? '');
  summary.commands[label] = {
    command: [command, ...commandArgs], cwd, exit_code: result.status,
    error: result.error?.message ?? null, stdout, stderr,
  };
  return result;
}

function prove(label, cwd) {
  const target = join(out, label);
  const result = run(label, tc.moon, ['prove', proofPackage, '--frozen', '--output-json', '--target-dir', target], cwd);
  const report = join(label, 'verif', proofPackage, 'proof_budget.proof.json');
  const data = existsSync(join(out, report)) ? JSON.parse(readFileSync(join(out, report), 'utf8')) : null;
  summary[label] = data ? { report, result: data.result, counts: data.summary, failures: data.failures } : null;
  return { result, data };
}

try {
  summary.inputs_sha256 = programInputHashes(root);
  const baselinePath = options['--since'];
  const previous = baselinePath ? JSON.parse(readFileSync(resolve(baselinePath))) : null;
  if (previous && previous.status !== 'proved_with_runtime_negative_control') throw new Error('Expected a successful baseline proof receipt');
  summary.contracts = Object.fromEntries(Object.entries(programClaims).map(([id, { callers, rely, guarantee }]) =>
    [id, { callers, rely, guarantee }]));
  const source = readFileSync(sourceFile, 'utf8');
  summary.production_sha256 = sha256(source);
  const pinned = run('pinned-toolchain', process.execPath, ['scripts/toolchain.mjs', 'verify']);
  if (pinned.status !== 0) throw new Error('Pinned MoonBit toolchain verification failed.');
  const version = run('moon-version', tc.moon, ['version', '--all']);
  if (version.status !== 0) throw new Error('Could not record MoonBit toolchain identity.');
  summary.toolchain = version.stdout.trim();
  let graph;
  try {
    graph = extractProgramGraph(root, impactSeeds, (label, args) => run(`graph-${label}`, tc.moon, args));
    summary.call_graph = { status: 'extracted', ...graph };
  } catch (error) {
    summary.call_graph = { status: 'conservative_checks', reason: error.message };
  }
  const previousGraph = previous?.call_graph;
  summary.affected_claims = affectedProgramClaims(previous?.inputs_sha256, summary.inputs_sha256, {
    beforeGraph: previousGraph?.status === 'extracted' ? previousGraph : undefined,
    afterGraph: graph,
    analysisFailed: !graph || previousGraph?.status === 'conservative_checks',
  });
  const z3 = run('z3-version', solver, ['--version']);
  if (z3.status !== 0) {
    summary.status = z3.error?.code === 'ENOENT' ? 'solver_unavailable' : 'tool_error';
    throw new Error('Z3 is unavailable. Pass --z3 PATH or run with Z3 on PATH.');
  }
  summary.solver = { name: basename(solver), version: z3.stdout.trim(), sha256: configuredZ3 ? sha256(readFileSync(solver)) : null };

  const positive = prove('production', root);
  if (positive.result.status !== 0 || positive.data?.result !== 'success' || positive.data.summary.valid !== obligations.length) {
    summary.status = positive.data?.result === 'proof_failure' && !positive.data.summary.failure ? 'not_proved' : 'tool_error';
    throw new Error('The production budget obligations did not prove. See the proof report and logs.');
  }

  const inclusive = 'additional <= limit - used';
  if (source.split(inclusive).length !== 2) throw new Error('Expected exactly one inclusive production comparison.');
  const mutantSource = source.replace(inclusive, 'additional < limit - used');
  const mutant = join(out, 'mutant-source');
  const mutantPackage = join(mutant, proofPackage);
  mkdirSync(mutantPackage, { recursive: true });
  writeFileSync(join(mutant, 'moon.mod'), readFileSync(join(root, 'moon.mod')));
  writeFileSync(join(mutantPackage, 'moon.pkg'), readFileSync(join(root, proofPackage, 'moon.pkg')));
  writeFileSync(join(mutantPackage, 'append.mbt'), mutantSource);
  summary.mutant_sha256 = sha256(mutantSource);
  const negative = prove('mutant', mutant);

  // Replay a fixed boundary input against the actual isolated mutant. A solver timeout
  // on the mutant is an unproved obligation, and is never recorded as a solver model.
  writeFileSync(join(mutantPackage, 'boundary_wbtest.mbt'), `test "mutant rejects exact-boundary append" {
  assert_false(can_append_tokens(1, 2, 3))
}\n`);
  const replay = run('mutant-boundary', tc.moon, ['test', '--target', 'js', '--frozen', '--target-dir', join(out, 'mutant-execution')], mutant);
  const failedPostcondition = negative.data?.failures?.some(failure => failure.goal === proofGoal && failure.explanation === 'postcondition');
  const boundaryReplayed = replay.status === 0 && /Total tests: 1, passed: 1, failed: 0\./.test(replay.stdout);
  if (negative.result.status !== 1 || negative.data?.result !== 'proof_failure' || negative.data.summary.valid !== 0 || negative.data.summary.failure || !failedPostcondition || !boundaryReplayed) {
    summary.status = 'negative_control_unconfirmed';
    throw new Error('Expected the mutant postcondition to remain unproved and its boundary behavior to replay.');
  }
  summary.boundary_counterexample = { used: 1, additional: 2, limit: 3, expected: true, actual: false, source: 'fixed_runtime_replay' };
  if ((previous || !graph) && summary.affected_claims.length > 0) {
    const build = run('runtime-build', process.execPath, ['scripts/build.mjs']);
    if (build.status !== 0) throw new Error('Failed to build the affected runtime checks.');
    for (const claim of summary.affected_claims) {
      const check = run(`runtime-${claim.id}`, process.execPath,
        ['--test', claim.test, ...(claim.core_test ? [claim.core_test] : [])]);
      if (check.status !== 0) throw new Error(`Affected runtime check failed: ${claim.id}`);
      if (claim.moon_test) {
        const internal = run(`whitebox-${claim.id}`, tc.moon,
          ['test', claim.moon_test, '--target', 'js', '--frozen', '--target-dir', join(out, `whitebox-${claim.id}`)]);
        if (internal.status !== 0 || !/Total tests: [1-9]\d*, passed: [1-9]\d*, failed: 0\./.test(internal.stdout)) {
          throw new Error(`Affected white-box check failed or ran no test: ${claim.id}`);
        }
      }
    }
  }
  if (JSON.stringify(programInputHashes(root)) !== JSON.stringify(summary.inputs_sha256)) {
    summary.status = 'stale';
    throw new Error('A source, specification or fixture changed during verification.');
  }
  summary.status = 'proved_with_runtime_negative_control';
} catch (error) {
  summary.error = error.message;
  process.exitCode = 1;
} finally {
  writeFileSync(receipt, JSON.stringify(summary, null, 2) + '\n');
  console.log(`${summary.status}: ${receipt}`);
  if (summary.error) console.error(summary.error);
}
