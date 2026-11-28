import { mkdir } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { coreClient, readBundle } from '../bin/host.mjs';
import { requireFrozenCandidate } from '../bin/repair-experiment.mjs';
import { hashBytes, hashJson, publish, putRecord } from '../bin/repair-search-journal.mjs';
import { cVerifierIdentity, verify } from './oracle.mjs';

const maximumActions = 256;
const perturbationCount = 8;

// A re-used expression can use the last saved derivation of the same tokens.
// The expanded sequence is then checked from scratch and the graph describes it.
export function expand(events) {
  const stack = [];
  const saved = new Map();
  for (const event of events) {
    const key = JSON.stringify(event.result);
    if (event.label === 'save_top' && event.pushed === 0) {
      saved.set(key, stack.at(-1));
    } else if (event.label === 'reuse_saved' && event.hypotheses.length === 0 && saved.has(key)) {
      stack.push(saved.get(key));
    } else {
      const inputs = event.popped ? stack.splice(stack.length - event.popped) : [];
      stack.push({ inputs, label: event.label });
    }
  }
  if (stack.length !== 1) throw new Error('Replay did not end at a single proof expression');
  const pending = [[stack[0], false]];
  const labels = [];
  while (pending.length) {
    const [node, visited] = pending.pop();
    if (visited) labels.push(node.label);
    else {
      pending.push([node, true]);
      for (let i = node.inputs.length - 1; i >= 0; i--) pending.push([node.inputs[i], false]);
    }
    if (labels.length + pending.length > maximumActions) throw new Error('Expanded proof exceeds 256 actions');
  }
  return labels;
}

export async function proofDependencies({ bundle, target, out }) {
  const request = await coreClient();
  function checked(operation, fields) {
    const response = request({ operation, ...fields });
    if (response.status !== 'ok') throw new Error(`${operation}: ${response.diagnostics[0]?.code}`);
    return response.data;
  }
  const { database_id } = checked('load', bundle);
  const scope = { database_id, target_label: target };
  checked('verify', { database_id });
  const replay = checked('replay', scope);
  const goal = replay.view.goal;
  const labels = expand(replay.events);
  const new_label = `moonmm-dependencies-${hashJson({ bundle, target }).slice(0, 24)}`;
  const canonical = checked('create_goal', { database_id, context_label: target, new_label, goal });
  const prefix = canonical.sources[0].text;
  checked('unload_database', { database_id: canonical.database_id });
  const nodes = [];
  const edges = [];

  function replayExpanded(removed = -1) {
    const { session_id } = checked('start', scope);
    const fields = { session_id };
    const stack = [];
    try {
      for (const [position, label] of labels.entries()) {
        if (position === removed) continue;
        const response = request({ operation: 'apply_label', ...fields, label });
        if (response.status !== 'ok') return { status: 'failed', position, label, diagnostic: response.diagnostics[0] };
        if (removed < 0) {
          const { event } = response.data;
          const inputs = event.popped ? stack.splice(stack.length - event.popped) : [];
          inputs.forEach((from, hypothesis_index) => edges.push({ from, to: position, hypothesis_index }));
          stack.push(position);
          nodes.push({ position, label, expression: event.result, hypotheses: event.hypotheses });
        }
      }
      const finished = request({ operation: 'finish', ...fields });
      if (finished.status !== 'ok') return { status: 'failed', position: labels.length, label: null, diagnostic: finished.diagnostics[0] };
      return removed < 0 ? { status: 'complete', candidate: checked('export', { ...fields, new_label }).text } : { status: 'complete' };
    } finally { checked('close_session', fields); }
  }

  const baseline = replayExpanded();
  if (baseline.status !== 'complete') throw new Error('Expanded proof did not finish');
  const { candidate } = baseline;
  requireFrozenCandidate(candidate, prefix, new_label, goal);
  await mkdir(dirname(out), { recursive: true });
  await mkdir(out);
  const identity = await cVerifierIdentity();
  const file = join(out, 'candidate.mm');
  await publish(file, candidate);
  const oracle = await verify(file, join(out, 'oracle'), 'metamath-exe', { requireProof: true });
  const sha = hashBytes(candidate);
  if (oracle.status !== 'valid' || oracle.inputSha256Before !== sha || oracle.inputSha256 !== sha ||
      oracle.executableSha256Before !== identity.executableSha256 || oracle.executableSha256 !== identity.executableSha256) {
    throw new Error(`Independent C did not accept expanded replay: ${oracle.status}`);
  }
  const positions = [...new Set(edges.map(edge => edge.from))].sort((left, right) => left - right).slice(0, perturbationCount);
  const deletions = positions.map(removed => ({ removed, ...replayExpanded(removed) }));
  checked('unload_database', { database_id });
  const result = { target, goal, source_sha256: hashJson(bundle), canonical_sha256: hashBytes(prefix),
    candidate_sha256: sha, oracle, nodes, edges, deletions };
  await putRecord(join(out, 'graph.json'), result);
  return result;
}

export async function proofDependenciesMain(args) {
  const [file, theoremFlag, target, outFlag, output] = args;
  if (!file || theoremFlag !== '--theorem' || !target || outFlag !== '--out' || !output || args.length !== 5) {
    throw new Error('Usage: node bin/ai-experiment.mjs --proof-dependencies FILE --theorem LABEL --out NEW_DIRECTORY');
  }
  const result = await proofDependencies({ bundle: readBundle(resolve(file)), target, out: resolve(output) });
  console.log(JSON.stringify({ target, nodes: result.nodes.length, edges: result.edges.length,
    deletions: result.deletions.length, oracle: result.oracle.status }));
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) await proofDependenciesMain(process.argv.slice(2));
