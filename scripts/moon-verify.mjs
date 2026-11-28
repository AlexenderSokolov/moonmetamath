import { mkdir, readFile, stat } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { isDeepStrictEqual } from 'node:util';
import { hashBytes, hashJson, getRecord, publish, putRecord } from '../bin/repair-search-journal.mjs';
import { captureSources, execute, localFile, moonRuntime, verifiedSources } from './moon-verify-source.mjs';
import { changedContracts, scanGraph } from './moon-verify-graph.mjs';
import { proposeContract, runContracts, validateContracts } from './moon-verify-contract.mjs';

const usage = `Usage:
  node scripts/moon-verify.mjs scan --project ROOT --out RUN [--target js|wasm-gc] [--focus FILE#SYMBOL]
  node scripts/moon-verify.mjs propose --scan RUN --out DRAFT [--symbol FILE#SYMBOL] [--with-model --codex-js CLI_JS]
  node scripts/moon-verify.mjs verify --scan RUN --contracts FILE --out RESULT [--since RECEIPT]
  node scripts/moon-verify.mjs replay RUN --out RESULT`;

const filesToArchive = [
  'moon.mod', 'scripts/common.mjs', 'scripts/toolchain.lock.json', 'scripts/moon-verify.mjs', 'scripts/moon-verify-source.mjs',
  'scripts/moon-verify-graph.mjs', 'scripts/moon-verify-contract.mjs', 'bin/repair-search-journal.mjs',
  'bin/ai-policy.mjs', 'bin/ai-transport.mjs',
];
const baseDir = dirname(dirname(fileURLToPath(import.meta.url)));

function requireEqual(actual, expected, label) {
  if (!isDeepStrictEqual(actual, expected)) throw new Error(`Cannot reproduce: ${label} changed.`);
}

async function createRun(out) {
  await mkdir(dirname(out), { recursive: true });
  await mkdir(out);
}

async function record(file, kind) {
  const value = await getRecord(file);
  if (!value || value.schema_version !== 1 || (kind && value.kind !== kind)) throw new Error(`Invalid ${kind ?? 'run'} receipt: ${file}.`);
  return value;
}

async function archiveTool(out) {
  const runner = join(out, 'runner');
  const files = {};
  for (const file of filesToArchive) {
    const data = await readFile(localFile(baseDir, file));
    const to = localFile(runner, file);
    await mkdir(dirname(to), { recursive: true });
    await publish(to, data);
    files[file] = hashBytes(data);
  }
  return { entry: 'scripts/moon-verify.mjs', files };
}

async function scanModule(args, runtime) {
  await createRun(args.out);
  const source = join(args.out, 'source');
  const manifest = await captureSources(args.project, source);
  const scratch = join(args.out, 'work');
  await verifiedSources(source, manifest, scratch);
  const { commands, ...graph } = await scanGraph(scratch, manifest, runtime, args.target, args.focus);
  const result = { schema_version: 1, kind: 'moon-verify-scan', status: graph.status, target: args.target,
    toolchain: runtime.identity, manifest, graph };
  await putRecord(join(args.out, 'compiler-evidence.json'), { commands });
  await putRecord(join(args.out, 'scan.json'), result);
  return result;
}

async function readScan(path, runtime) {
  const scan = await record(join(path, 'scan.json'), 'moon-verify-scan');
  requireEqual(runtime.identity, scan.toolchain, 'scan toolchain');
  await verifiedSources(join(path, 'source'), scan.manifest);
  return scan;
}

function receiptStatus(receipts, graph) {
  if (graph.status === 'check_failed' || receipts.some(x => x.status === 'tool_error')) return 'tool_error';
  if (receipts.some(x => x.status === 'counterexample')) return 'counterexample';
  if (receipts.some(x => x.status === 'not_proved')) return 'not_proved';
  if (receipts.some(x => x.status === 'coverage_insufficient')) return 'coverage_insufficient';
  return receipts.length ? 'verified' : 'no_affected_contracts';
}

function checkIdentity(command) {
  return {
    status: command.status, failure: command.failure, error: command.error,
    diagnostics: [...command.stderr.matchAll(/^Error: \[(\d+)\]/gm)].map(match => match[1]),
  };
}

async function evidenceHashes(snapshot, contracts) {
  const sources = new Map();
  const hashes = {};
  for (const contract of contracts) {
    for (const { file, line, end_line: end } of contract.evidence) {
      if (!sources.has(file)) sources.set(file, (await readFile(localFile(snapshot, file), 'utf8')).split(/\r?\n/));
      hashes[`${file}:${line}-${end}`] = hashJson(sources.get(file).slice(line - 1, end));
    }
  }
  return hashes;
}

async function verifyModule(args, runtime) {
  const scan = await readScan(args.scan, runtime);
  const source = join(args.scan, 'source');
  const input = JSON.parse(await readFile(args.contracts, 'utf8'));
  const oldPath = args.since && (await stat(args.since)).isDirectory() ? join(args.since, 'result.json') : args.since;
  const oldRun = oldPath ? await record(oldPath, 'moon-verify-result') : null;
  if (oldRun) requireEqual(runtime.identity, oldRun.toolchain, 'baseline toolchain');
  await createRun(args.out);
  const archive = await archiveTool(args.out);
  const ownedSource = join(args.out, 'source');
  await verifiedSources(source, scan.manifest, ownedSource);
  const contracts_sha256 = hashJson(input);
  const changed_files = oldRun ? [...new Set([...Object.keys(oldRun.manifest.files), ...Object.keys(scan.manifest.files)])]
    .filter(file => oldRun.manifest.files[file] !== scan.manifest.files[file]).sort() : Object.keys(scan.manifest.files).sort();
  const state = { ...scan, contracts_sha256, changed_files };
  await putRecord(join(args.out, 'contracts.json'), { reviewed: input });
  const work = join(args.out, 'work');
  await verifiedSources(ownedSource, scan.manifest, work);
  let impact, receipts, failedCheck = null;
  if (scan.graph.status === 'check_failed') {
    impact = { affected: [], reasons: ['check_failed'] };
    receipts = [];
    const sourceCheck = (await getRecord(join(args.scan, 'compiler-evidence.json')))?.commands[0];
    if (!sourceCheck || sourceCheck.status === 0) throw new Error('The failed scan lacks its compiler evidence.');
    await putRecord(join(args.out, 'compiler-evidence.json'), sourceCheck);
    failedCheck = checkIdentity(sourceCheck);
  } else {
    const reviewed = await validateContracts(input, ownedSource, scan);
    state.evidence_sha256 = await evidenceHashes(ownedSource, reviewed.contracts);
    impact = changedContracts(oldRun, state, reviewed.contracts);
    if (oldRun && !['verified','no_affected_contracts'].includes(oldRun.status)) {
      const affected = new Set(impact.affected);
      for (const item of oldRun.receipts) if (!['proved','tested'].includes(item.status)) {
        if (item.contract) affected.add(item.contract);
        else for (const contract of reviewed.contracts) affected.add(contract.id);
      }
      impact.affected = reviewed.contracts.filter(contract => affected.has(contract.id)).map(contract => contract.id);
      impact.reasons.push('retry_previous_unresolved_checks');
    }
    receipts = await runContracts({ reviewed, scan, impact, snapshot: work, out: args.out, runtime });
  }
  const result = { ...state, kind: 'moon-verify-result', status: receiptStatus(receipts, scan.graph),
    baseline_sha256: oldRun ? hashJson(oldRun) : null, impact, receipts, failed_check: failedCheck, archive, model_calls: 0 };
  await putRecord(join(args.out, 'result.json'), result);
  return result;
}

function comparable(result) {
  return result.map(({ log, ...item }) => item);
}

export async function replayRun(run, out, runtime) {
  const original = await record(join(run, 'result.json'), 'moon-verify-result');
  requireEqual(runtime.identity, original.toolchain, 'archived toolchain');
  const { reviewed } = await getRecord(join(run, 'contracts.json'));
  requireEqual(hashJson(reviewed), original.contracts_sha256, 'archived reviewed contracts');
  const source = join(run, 'source');
  await verifiedSources(source, original.manifest);
  await createRun(out);
  const work = join(out, 'work');
  await verifiedSources(source, original.manifest, work);
  let receipts, actualStatus, matched;
  if (original.graph.status === 'check_failed') {
    const checked = await execute(runtime.moon, ['check', '--frozen', '--target', original.target], { cwd: work, env: runtime.env });
    await putRecord(join(out, 'compiler-evidence.json'), checked);
    receipts = [];
    actualStatus = checked.status === 0 ? 'compiled' : 'tool_error';
    matched = checked.status !== 0 && isDeepStrictEqual(checkIdentity(checked), original.failed_check);
  } else {
    await validateContracts(reviewed, source, original);
    receipts = await runContracts({ reviewed, scan: original, impact: original.impact, snapshot: work, out, runtime });
    actualStatus = receiptStatus(receipts, original.graph);
    matched = isDeepStrictEqual(comparable(original.receipts), comparable(receipts)) && actualStatus === original.status;
  }
  const result = { kind: 'moon-verify-replay', schema_version: 1, status: matched ? 'reproduced' : 'different',
    original_status: original.status, actual_status: actualStatus, original_sha256: hashJson(original),
    toolchain: runtime.identity, source_sha256: original.manifest.sha256, contracts_sha256: original.contracts_sha256,
    original_receipts: original.receipts, receipts, model_calls: 0 };
  await putRecord(join(out, 'result.json'), result);
  return result;
}

async function archivedReplay(run, out, runtime) {
  const { archive } = await record(join(run, 'result.json'), 'moon-verify-result');
  if (!archive || archive.entry !== 'scripts/moon-verify.mjs') throw new Error('Run has no MoonBit verifier archive.');
  requireEqual(Object.keys(archive.files).sort(), [...filesToArchive].sort(), 'archived runner file list');
  const runner = join(run, 'runner');
  for (const [file, expected] of Object.entries(archive.files)) {
    const actual = hashBytes(await readFile(localFile(runner, file)));
    requireEqual(actual, expected, `archived runner file ${file}`);
  }
  const archived = await import(pathToFileURL(localFile(runner, archive.entry)).href);
  return archived.replayRun(run, out, runtime);
}

function parseArgs(argv) {
  const [mode, ...rest] = argv;
  const allowed = {
    scan: ['project','out','target','focus'],
    propose: ['scan','out','symbol','with-model','codex-js'],
    verify: ['scan','contracts','out','since'],
    replay: ['out'],
  };
  if (!Object.hasOwn(allowed, mode)) throw new Error(usage);
  const args = { mode };
  if (mode === 'replay') {
    if (!rest[0] || rest[0].startsWith('--')) throw new Error(usage);
    args.run = resolve(rest.shift());
  }
  for (let i = 0; i < rest.length; i++) {
    const flag = rest[i], key = flag.slice(2);
    if (!flag.startsWith('--') || !allowed[mode].includes(key) || Object.hasOwn(args, key)) throw new Error(usage);
    if (key === 'with-model') { args[key] = true; continue; }
    const value = rest[++i];
    if (!value || value.startsWith('--')) throw new Error(usage);
    args[key] = ['focus','target','symbol'].includes(key) ? value : resolve(value);
  }
  const required = { scan: ['project','out'], propose: ['scan','out'], verify: ['scan','out','contracts'], replay: ['run','out'] };
  if (required[mode].some(key => !args[key]) || !!args['with-model'] !== !!args['codex-js']) throw new Error(usage);
  args.target ??= 'js';
  if (!['js','wasm-gc'].includes(args.target)) throw new Error(usage);
  return args;
}

async function main() {
  if (process.argv.length === 3 && ['-h','--help'].includes(process.argv[2])) { console.log(usage); return; }
  const args = parseArgs(process.argv.slice(2));
  const runtime = await moonRuntime();
  let result;
  if (args.mode === 'scan') result = await scanModule(args, runtime);
  if (args.mode === 'verify') result = await verifyModule(args, runtime);
  if (args.mode === 'replay') result = await archivedReplay(args.run, args.out, runtime);
  if (args.mode === 'propose') {
    const scan = await readScan(args.scan, runtime);
    await createRun(args.out);
    result = await proposeContract({ scan, snapshot: join(args.scan, 'source'), out: args.out, symbolId: args.symbol, model: args['codex-js'] });
  }
  console.log(JSON.stringify({ status: result.status, out: args.out, ...result.graph && { symbols: Object.keys(result.graph.symbols).length,
    references: result.graph.calls.length }, ...result.model_calls !== undefined && { model_calls: result.model_calls } }));
  if (['counterexample','different'].includes(result.status)) process.exitCode = 1;
  if (['check_failed','not_proved','tool_error','coverage_insufficient','invalid_draft','timeout'].includes(result.status)) process.exitCode = 2;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1])) {
  main().catch(error => { console.error(error.message); process.exitCode = 2; });
}
