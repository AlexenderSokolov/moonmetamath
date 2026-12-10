import { spawn, spawnSync } from 'node:child_process';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { createInterface } from 'node:readline';
import { isDeepStrictEqual } from 'node:util';
import { readBundle } from '../bin/host.mjs';
import { verify } from './oracle.mjs';

export class ContractViolation extends Error {
  constructor(requirement, observed) {
    super(requirement);
    this.requirement = requirement;
    this.observed = observed;
  }
}

function requireContract(condition, requirement, observed) {
  if (!condition) throw new ContractViolation(requirement, observed);
}

async function withJsonl(workspace, work) {
  const child = spawn(process.execPath, ['bin/moonmetamath.mjs', 'stdio', '--timeout-ms', '6000'], {
    cwd: workspace, stdio: ['pipe', 'pipe', 'pipe'], windowsHide: true,
  });
  let stderr = '';
  child.stderr.setEncoding('utf8').on('data', data => { stderr += data; });
  const closed = new Promise(resolve => {
    child.once('error', error => resolve({ error }));
    child.once('close', status => resolve({ status }));
  });
  const lines = createInterface({ input: child.stdout })[Symbol.asyncIterator]();
  let serial = 0;
  async function call(operation, fields = {}) {
    const request_id = String(++serial);
    child.stdin.write(JSON.stringify({ schema_version: 1, request_id, operation, ...fields }) + '\n');
    const line = await lines.next();
    if (line.done) {
      const result = await closed;
      throw new Error(`JSONL exited before ${operation}: ${result.error ?? result.status}. ${stderr}`);
    }
    const response = JSON.parse(line.value);
    if (response.request_id !== request_id) throw new Error(`Unexpected JSONL reply for ${operation}`);
    return response;
  }
  try {
    const result = await work(call);
    child.stdin.end();
    const exit = await closed;
    if (exit.status !== 0) throw new Error(`JSONL exit failed: ${exit.error ?? exit.status}. ${stderr}`);
    return result;
  } finally {
    if (child.exitCode === null && child.signalCode === null) child.kill();
    await closed;
  }
}

async function callOk(call, operation, fields) {
  const response = await call(operation, fields);
  if (response.status !== 'ok') throw new Error(`${operation}: ${JSON.stringify(response.diagnostics)}`);
  return response.data;
}

async function oracle(file, directory) {
  const result = await verify(file, directory, 'metamath-exe', { requireProof: true });
  requireContract(result.status === 'valid', 'independent-c-acceptance', result);
  return result;
}

export async function exactBoundaryWorkload(workspace, out) {
  await mkdir(out, { recursive: true });
  const source = readBundle(join(workspace, 'examples/program-verification/token-limit.mm'));
  const exported = await withJsonl(workspace, async call => {
    const { database_id } = await callOk(call, 'load', source);
    await callOk(call, 'verify', { database_id });
    const { session_id } = await callOk(call, 'start', {
      database_id, target_label: 'goal', limits: { max_expression_tokens: 3 },
    });
    await callOk(call, 'apply_label', { session_id, label: 'seed' });
    const response = await call('apply_label', { session_id, label: 'dup' });
    requireContract(response.status === 'ok' &&
      JSON.stringify(response.data?.view?.stack) === '[["t","a","a"]]', 'exact-limit-admitted', response);
    await callOk(call, 'finish', { session_id });
    return callOk(call, 'export', { session_id, new_label: 'boundary-candidate' });
  });
  const file = join(out, 'candidate.mm');
  await writeFile(file, exported.text, { flag: 'wx' });
  return { requirement: 'exact-limit-admitted', oracle: await oracle(file, join(out, 'independent')) };
}

const candidate = (path, base, ...labels) => ({ path_id: path.path_id, base, labels });

export async function pathIsolationWorkload(workspace, out) {
  await mkdir(out, { recursive: true });
  const fixture = join(workspace, 'examples/program-verification/path-isolation.mm');
  const exportLabel = 'evolution-candidate';
  const exported = await withJsonl(workspace, async call => {
    const { database_id } = await callOk(call, 'load', readBundle(fixture));
    await callOk(call, 'verify', { database_id });
    const started = await callOk(call, 'repair_start', {
      database_id, target_label: 'target', mode: 'paired_search', selection: 'progress', path_limit: 2,
    });
    const { repair_id } = started;
    const submit = (state, candidates) => callOk(call, 'repair_try', {
      repair_id, expected_round: state.next_round, candidates,
    });
    const [initial] = started.paths;
    const first = await submit(started, [candidate(initial, 'current', 'axa'), candidate(initial, 'current', 'axb', 'liftb')]);
    requireContract(first.paths.length === 2, 'two-distinct-paths-retained', first);
    requireContract(first.work_used === 3, 'shared-work-first-round', first);
    const a = first.paths.find(path => path.successful_step_count === 1);
    const b = first.paths.find(path => path.successful_step_count === 2);
    requireContract(a && b, 'two-distinct-paths-retained', first.paths);
    const second = await submit(first, [candidate(a, 'current', 'lifta'), candidate(b, 'current', 'noise')]);
    const [rootA, rootB] = [1, 2].map(checkpoint => second.paths.find(path => path.checkpoint === checkpoint));
    requireContract(rootA && rootB && second.work_used === 5, 'distinct-checkpoint-lengths', second);
    const inspect = () => callOk(call, 'repair_inspect', { repair_id });
    const before = await inspect();
    const plan = await callOk(call, 'goal_plan', { repair_id });
    const afterPlan = await inspect();
    requireContract(isDeepStrictEqual(before, afterPlan), 'goal-plan-preserves-repair', { before, after: afterPlan });
    const planned = plan.candidates.find(item => isDeepStrictEqual(item, candidate(rootB, 'checkpoint', 'final')));
    requireContract(planned, 'goal-plan-uses-own-checkpoint', plan);

    const candidates = [candidate(rootA, 'current', 'noise'), planned];
    const staleRound = first.next_round;
    const stale = await call('repair_try', { repair_id, expected_round: staleRound, candidates });
    const afterStale = await inspect();
    const diagnostic = stale.diagnostics[0]?.code;
    requireContract(stale.status === 'error' && diagnostic === 'InvalidRepairRound', 'stale-round-rejected', {
      request_round: staleRound, next_round: before.next_round, response: stale,
    });
    requireContract(isDeepStrictEqual(before, afterStale), 'stale-round-preserves-repair', { before, after: afterStale });

    const completion = await call('repair_try', {
      repair_id, expected_round: before.next_round, candidates,
    });
    const data = completion.data;
    requireContract(completion.status === 'ok' && data.state === 'candidate' && data.selected_candidate === 1 &&
      data.attempts[1].replay_calls === 2 && data.work_used === 9, 'path-checkpoint-own', completion);
    return {
      export: await callOk(call, 'repair_export', { repair_id, new_label: exportLabel }),
      checkpoints: second.paths.map(path => ({ steps: path.successful_step_count, checkpoint: path.checkpoint })),
      attempts: data.attempts, work_used: data.work_used,
      before_final_round: {
        next_round: before.next_round, work_used: before.work_used, planned_candidate: planned,
        stale_round: { expected_round: staleRound, diagnostic },
      },
    };
  });
  const pairedFile = join(out, 'paired.mm');
  await writeFile(pairedFile, exported.export.text, { flag: 'wx' });
  const pairedOracle = await oracle(pairedFile, join(out, 'paired-c'));

  const plan = join(out, 'single-path.json');
  await writeFile(plan, JSON.stringify({ rounds: [
    { candidates: [{ base: 'current', labels: ['axb', 'liftb'] }] },
    { candidates: [{ base: 'current', labels: ['final'] }] },
  ] }), { flag: 'wx' });
  const legacyFile = join(out, 'legacy.mm');
  const legacy = spawnSync(process.execPath, [
    'bin/moonmetamath.mjs', 'repair', fixture, '--theorem', 'target', '--actions', plan,
    '--export', legacyFile, '--new-label', exportLabel,
  ], { cwd: workspace, encoding: 'utf8', timeout: 15000 });
  if (legacy.error || legacy.status !== 0) throw new Error(`Legacy CLI repair failed: ${legacy.error ?? legacy.stdout + legacy.stderr}`);
  const legacyOracle = await oracle(legacyFile, join(out, 'legacy-c'));
  requireContract((await readFile(legacyFile)).equals(await readFile(pairedFile)), 'same-frozen-export', legacyOracle);
  return {
    requirement: 'path-checkpoint-own', checkpoints: exported.checkpoints, attempts: exported.attempts,
    before_final_round: exported.before_final_round, work_used: exported.work_used, paired: pairedOracle, legacy: legacyOracle,
  };
}
