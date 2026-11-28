import assert from 'node:assert/strict';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { getRecord, putRecord } from '../bin/repair-search-journal.mjs';
import { execute, localFile, verifiedSources } from './moon-verify-source.mjs';

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const cases = [
  {
    id: 'metamath', root, symbol: 'src/proof_budget/append.mbt#can_append_tokens',
    source: 'src/proof_budget/append.mbt', original: '  additional <= limit - used', mutation: '  additional < limit - used',
    detects(probe) {
      if (probe.args.length !== 3 || !probe.args.every(value => /^\d+$/.test(value))) return false;
      const [used, additional, limit] = probe.args.map(BigInt);
      return probe.expected === 'true' && used + additional === limit;
    },
  },
  {
    id: 'moontrack', root: resolve(root, '..', 'moontrack'), symbol: 'tracking.mbt#is_valid_transition',
    source: 'tracking.mbt', original: '    (Failed, Running) => true',
    mutation: '    (Failed, Running) => true\n    (Completed, _) => true',
    detects(probe) { return probe.args.length === 2 && probe.args[0] === 'Completed' && probe.expected === 'false'; },
  },
  {
    id: 'metamath-label', root, explicitOnly: true, symbol: 'src/core/environment.mbt#valid_label',
    source: 'src/core/environment.mbt', original: "(c >= 'A' && c <= 'Z')", mutation: "(c >= 'A' && c <= 'Y')",
    detects(probe) {
      return probe.args.length === 1 && /^[A-Za-z0-9_.-]+$/.test(probe.args[0]) &&
        probe.args[0].includes('Z') && probe.expected === 'true';
    },
  },
];

const usage = 'Usage: node scripts/moon-verify-study.mjs --out RUN [--only metamath|moontrack|metamath-label [--project ROOT]] [--with-model --codex-js CLI_JS | --draft DRAFT]';
const [flag, output, ...modelFlags] = process.argv.slice(2);
let only = null, project = null;
if (modelFlags[0] === '--only') {
  [, only] = modelFlags.splice(0, 2);
  if (!cases.some(item => item.id === only)) throw new Error(usage);
}
if (only && modelFlags[0] === '--project') {
  const [, path] = modelFlags.splice(0, 2);
  if (!path || path.startsWith('--')) throw new Error(usage);
  project = resolve(path);
}
const savedDraft = only && modelFlags.length === 2 && modelFlags[0] === '--draft' ? resolve(modelFlags[1]) : null;
const live = modelFlags.length === 3 && modelFlags[0] === '--with-model' && modelFlags[1] === '--codex-js';
if (flag !== '--out' || !output || (modelFlags.length && !savedDraft && !live)) throw new Error(usage);
const out = resolve(output), cli = live ? resolve(modelFlags[2]) : null;
await mkdir(dirname(out), { recursive: true });
await mkdir(out);
const commands = [], rows = [];

async function run(label, args, code = 0) {
  const result = await execute(process.execPath, [join(root, 'scripts', 'moon-verify.mjs'), ...args], { cwd: root, env: process.env, timeout: 180000 });
  commands.push({ label, ...result });
  console.log(`${label}: ${result.stdout.trim() || result.stderr.trim()}`);
  if (code !== null) assert.equal(result.status, code, `${label}: ${result.stderr}\n${result.stdout}`);
  return result;
}

async function runCase(item) {
  const home = join(out, item.id);
  await mkdir(home);
  const dirs = Object.fromEntries(['scan','verified','variant-source','variant-scan','variant-result','restored-source',
    'restored-scan','restored-result','replay'].map(key => [key, join(home, key)]));
  const contracts = join(root, 'examples', 'program-verification', 'moon-verify', `${item.id}.json`);
  await run(`${item.id}/scan`, ['scan', '--project', project ?? item.root, '--focus', item.symbol, '--out', dirs.scan]);
  const scan = await getRecord(join(dirs.scan, 'scan.json'));
  const caller = scan.graph.calls.find(edge => edge.callee === item.symbol && edge.kind === 'call');
  assert(caller, `${item.id}: expected a real production caller.`);
  let paid = 0, accepted = null, selected = contracts;
  if (cli || savedDraft) {
    for (let attempt = 1; attempt <= (savedDraft ? 1 : 4); attempt++) {
      const draftOut = savedDraft ?? join(home, `draft-${attempt}`);
      if (cli) await run(`${item.id}/draft-${attempt}`, ['propose', '--scan', dirs.scan, '--symbol', item.symbol, '--out', draftOut,
        '--with-model', '--codex-js', cli], null);
      const draft = await getRecord(join(draftOut, 'draft.json'));
      if (cli) paid += draft?.model_calls ?? 0;
      if (draft?.status !== 'draft' || draft.source_sha256 !== scan.manifest.sha256 ||
          draft.symbol !== item.symbol || !item.detects(draft.suggestion.probe)) continue;
      const curated = JSON.parse(await readFile(contracts, 'utf8'));
      const contract = curated.contracts[0];
      if (!contract.probes.some(probe => JSON.stringify(probe) === JSON.stringify(draft.suggestion.probe))) {
        contract.probes.push(draft.suggestion.probe);
      }
      const evidence = { file: caller.file, line: caller.line, end_line: caller.line };
      if (!contract.evidence.some(span => span.file === evidence.file && span.line <= evidence.line && span.end_line >= evidence.end_line)) {
        contract.evidence.push(evidence);
      }
      selected = join(home, 'reviewed-with-model-probe.json');
      await writeFile(selected, JSON.stringify(curated, null, 2) + '\n', { flag: 'wx' });
      accepted = { draft: join(draftOut, 'draft.json'), usage: draft.usage, probe: draft.suggestion.probe,
        review: 'The proposed expected value was independently checked against the existing reviewed contract and the identified caller.', caller };
      break;
    }
  } else await run(`${item.id}/draft`, ['propose', '--scan', dirs.scan, '--out', join(home, 'draft')]);

  await run(`${item.id}/verified`, ['verify', '--scan', dirs.scan, '--contracts', selected, '--out', dirs.verified]);
  const source = join(dirs.scan, 'source');
  await verifiedSources(source, scan.manifest, dirs['variant-source']);
  const variant = localFile(dirs['variant-source'], item.source);
  const original = await readFile(variant, 'utf8');
  assert.equal(original.split(item.original).length, 2, 'The study mutation must act on exactly one declaration.');
  const lineEnding = original.includes('\r\n') ? '\r\n' : '\n';
  const mutated = original.replace(item.original, item.mutation.replaceAll('\n', lineEnding));
  await writeFile(variant, mutated);
  await run(`${item.id}/variant-scan`, ['scan', '--project', dirs['variant-source'], '--focus', item.symbol, '--out', dirs['variant-scan']]);
  await run(`${item.id}/variant`, ['verify', '--scan', dirs['variant-scan'], '--contracts', selected,
    '--since', dirs.verified, '--out', dirs['variant-result']], 1);
  const variantResult = await getRecord(join(dirs['variant-result'], 'result.json'));
  assert(variantResult.receipts.some(receipt => receipt.kind === 'probe' && receipt.status === 'counterexample'));
  if (accepted) assert(variantResult.receipts.some(receipt => receipt.kind === 'probe' && receipt.status === 'counterexample' &&
    JSON.stringify(receipt.probe) === JSON.stringify(accepted.probe)));
  if (item.id === 'moontrack') assert(variantResult.receipts.some(receipt => receipt.kind === 'project_test' && receipt.status === 'counterexample'));
  await run(`${item.id}/replay`, ['replay', dirs['variant-result'], '--out', dirs.replay]);
  const reproduced = await getRecord(join(dirs.replay, 'result.json'));
  assert.equal(reproduced.status, 'reproduced');

  const variantScan = await getRecord(join(dirs['variant-scan'], 'scan.json'));
  await verifiedSources(join(dirs['variant-scan'], 'source'), variantScan.manifest, dirs['restored-source']);
  const restored = localFile(dirs['restored-source'], item.source);
  await writeFile(restored, original);
  await run(`${item.id}/restored-scan`, ['scan', '--project', dirs['restored-source'], '--focus', item.symbol, '--out', dirs['restored-scan']]);
  await run(`${item.id}/restored`, ['verify', '--scan', dirs['restored-scan'], '--contracts', selected,
    '--since', dirs['variant-result'], '--out', dirs['restored-result']]);
  const restoredResult = await getRecord(join(dirs['restored-result'], 'result.json'));
  assert.equal(restoredResult.manifest.sha256, scan.manifest.sha256);
  const row = { project: item.id, caller, graph_status: scan.graph.status, source_sha256: scan.manifest.sha256,
    symbols: Object.keys(scan.graph.symbols).length, references: scan.graph.calls.length, model_calls: paid, accepted_proposal: accepted,
    original_status: 'verified', variant_status: variantResult.status, restored_status: restoredResult.status, replay_status: reproduced.status,
    reproduced_probes: reproduced.receipts.filter(receipt => receipt.kind === 'probe' && receipt.status === 'counterexample') };
  rows.push(row);
}

let error = null;
for (const item of cases.filter(item => only ? item.id === only : !item.explicitOnly)) {
  try { await runCase(item); }
  catch (failure) { error ??= failure.message; }
}
await putRecord(join(out, 'commands.json'), { commands });
const status = error ? 'tool_error' : (cli || savedDraft) && rows.some(row => !row.accepted_proposal) ? 'model_gate_not_met' : 'passed';
await putRecord(join(out, 'study.json'), { schema_version: 1, status, error, rows, model_calls: rows.reduce((sum, row) => sum + row.model_calls, 0) });
if (status !== 'passed') { console.error(error ?? status); process.exitCode = 1; }
