import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { createHash } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { classifyExit, summarize, validateRow, readJournal } from '../../scripts/performance.mjs';

const root = fileURLToPath(new URL('../../', import.meta.url));
mkdirSync(join(root, 'artifacts'), { recursive: true });
const base = mkdtempSync(join(root, 'artifacts', 'performance-tests-'));
const sha = text => createHash('sha256').update(text).digest('hex');
const tiny = '$c t a $. ax $a t a $. th $p t a $= ax $.';
const fixture = join(base, 'tiny.mm');
writeFileSync(fixture, tiny);
const source = { repo: 'synthetic-harness-test', commit: '0'.repeat(40) };
const dataset = { id: 'tiny', tier: 'test', path: fixture, url: 'https://example.invalid/tiny.mm', bytes: Buffer.byteLength(tiny), sha256: sha(tiny), git_blob_sha: createHash('sha1').update(`blob ${Buffer.byteLength(tiny)}\0${tiny}`).digest('hex'), expected_proofs: 1, workload: { target_label: 'th', actions: [{ operation: 'apply_label', label: 'ax' }], query: 'ax' } };
let serial = 0;
function run(engineSource, flags = [], override = {}) {
  const dir = join(base, String(++serial));
  mkdirSync(dir);
  const engine = join(dir, 'engine.mjs'), lock = join(dir, 'lock.json'), out = join(dir, 'out');
  writeFileSync(engine, engineSource);
  writeFileSync(lock, JSON.stringify({ schema_version: 1, source, files: [{ ...dataset, ...override }] }));
  const result = spawnSync(process.execPath, ['scripts/performance.mjs', '--engine', engine, '--lock', lock, '--datasets', 'tiny', '--out', out, ...(flags.includes('--mode') ? [] : ['--mode', 'verify']), ...flags], { cwd: root, encoding: 'utf8', timeout: 20000 });
  assert.equal(result.error, undefined, result.error?.message);
  assert.notEqual(result.status, 2, result.stderr);
  const report = JSON.parse(readFileSync(join(out, 'summary.json'), 'utf8'));
  return { result, report, out, row: report.cells[0].samples[0] };
}
const successfulEngine = `export function dispatch_json(s) { const r=JSON.parse(s); return JSON.stringify({schema_version:1,request_id:r.request_id,operation:r.operation,status:'ok',outcome:r.operation==='verify'?'valid':null,data:r.operation==='load'?{database_id:'db',declaration_count:3,verified_count:0}:{complete:true,declaration_count:3,proof_count:1,verified_count:1,invalid_count:0,incomplete_count:0,not_checked_count:0},diagnostics:[]}); }`;

test('performance classification keeps timeout, OOM, and host failures separate', () => {
  assert.equal(classifyExit({ timedOut: true, exitCode: null, stderr: 'heap out of memory' }), 'timeout');
  assert.equal(classifyExit({ exitCode: 134, stderr: 'FATAL ERROR: Reached heap limit Allocation failed - JavaScript heap out of memory' }), 'oom');
  assert.equal(classifyExit({ exitCode: 2, stderr: 'ordinary failure' }), 'host_failure');
  assert.equal(classifyExit({ exitCode: 0, row: { status: 'completed' } }), 'completed');
  assert.equal(classifyExit({ exitCode: 0 }), 'host_failure');
});

test('journal preserves an unfinished phase as null rather than inventing zero', () => {
  const file = join(base, 'interrupted.jsonl');
  const read = { name: 'read', scope: 'file_io', memory: {} };
  const events = [
    { type: 'phase_start', ...read, at_ms: 0 },
    { type: 'phase_end', ...read, at_ms: 1, status: 'completed', duration_ms: 1 },
    { type: 'phase_start', name: 'load', scope: 'dispatch', at_ms: 2, memory: {} },
  ];
  writeFileSync(file, events.map(event => JSON.stringify(event)).join('\n') + '\n{truncated');
  const phases = readJournal(file).phases;
  assert.deepEqual(phases.map(({ name, status, duration_ms }) => [name, status, duration_ms]), [
    ['read', 'completed', 1],
    ['load', 'interrupted', null],
  ]);
});

test('summary includes completed samples only and rejects unfinished finite phase times', () => {
  assert.throws(() => validateRow({ status: 'completed', phases: [{ name: 'load', status: 'interrupted', duration_ms: 0 }] }), /phase|completed|provenance/i);
  const report = summarize([{ status: 'completed', phases: [{ name: 'load', status: 'completed', duration_ms: 4 }] }, { status: 'completed', phases: [{ name: 'load', status: 'completed', duration_ms: 10 }] }, { status: 'timeout', phases: [{ name: 'load', status: 'interrupted', duration_ms: null }] }]);
  assert.deepEqual(report.phases.load, { n: 2, median_ms: 7, min_ms: 4, max_ms: 10 });
});

test('three fresh sequential processes record counts, phases, provenance and process RSS', () => {
  const { result, report, row, out } = run(successfulEngine);
  assert.equal(result.status, 0, result.stderr);
  const samples = report.cells[0].samples;
  assert.equal(samples.length, 3);
  assert.equal(new Set(samples.map(s => s.child.pid)).size, 3);
  assert.equal(row.status, 'completed');
  assert.equal(row.verify.proof_count, 1);
  assert.equal(row.verify.verified_count, 1);
  assert.equal(row.profile.heap_mib, 512);
  assert.equal(row.profile.timeout_ms, 120000);
  assert.match(row.engine.sha256, /^[a-f0-9]{64}$/);
  assert.equal(row.peak_rss.unit, 'KiB');
  assert.equal(row.peak_rss.scope, 'node_process');
  assert.ok(row.peak_rss.value > 0);
  assert.ok(row.phases.some(p => p.name === 'serialization' && p.status === 'completed'));
  assert.ok(row.phases.some(p => p.name === 'load' && p.scope === 'dispatch'));
  assert.ok(existsSync(join(out, row.logs.telemetry)));
  assert.ok(samples.slice(1).every((s, i) => s.parent.started_at >= samples[i].parent.finished_at));
});

test('checksum mismatch stops a cell before engine import and retains the failed phase', () => {
  const { result, report, row } = run(`throw new Error('engine must not import');`, [], { sha256: '0'.repeat(64) });
  assert.equal(result.status, 1);
  assert.equal(row.status, 'checksum_mismatch');
  assert.equal(report.cells[0].samples.length, 1);
  assert.ok(row.phases.some(p => p.name === 'checksum' && p.status === 'failed'));
  assert.ok(!row.phases.some(p => p.name === 'engine_import'));
});

test('a hard deadline bounds the entire child process and stops the cell after one timeout', () => {
  const stall = 'Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 10000);';
  const beforeLoad = stall + successfulEngine;
  const duringLoad = successfulEngine.replace('const r=JSON.parse(s);', "const r=JSON.parse(s); if(r.operation==='load'){" + stall + '}');
  for (const engine of [beforeLoad, duringLoad]) {
    const { row, report, result } = run(engine, ['--timeout-ms', '600']);
    assert.equal(result.status, 1);
    assert.equal(row.status, 'timeout');
    assert.equal(row.parent.deadline_triggered, true);
    assert.equal(row.parent.exit_code, null);
    assert.equal(report.cells[0].samples.length, 1);
    assert.equal(report.cells[0].stopped_on_first_failure, true);
    // The clock includes startup and journal I/O; no child phase is guaranteed.
    assert.equal(row.verify, null);
  }
});

test('an actual bounded V8 heap exhaustion is classified from retained stderr', () => {
  const engine = successfulEngine.replace("const r=JSON.parse(s);", "const r=JSON.parse(s); if(r.operation==='load'){const keep=[];while(true)keep.push(Array(100000).fill(1));}");
  const { row, report, out } = run(engine, ['--heap-mib', '32', '--timeout-ms', '8000']);
  assert.equal(row.status, 'oom');
  assert.equal(report.cells[0].samples.length, 1);
  assert.match(readFileSync(join(out, row.logs.stderr), 'utf8'), /heap out of memory/i);
  assert.equal(row.phases.find(p => p.name === 'load').duration_ms, null);
});

test('a returned invalid outcome is retained with measured dispatch and no repetition retry', () => {
  const { row, report } = run(successfulEngine.replace("?'valid':null", "?'invalid':null").replace('verified_count:1,invalid_count:0', 'verified_count:0,invalid_count:1'));
  assert.equal(row.status, 'invalid');
  assert.equal(row.verify.invalid_count, 1);
  assert.equal(report.cells[0].samples.length, 1);
  assert.ok(row.phases.find(p => p.name === 'verify').duration_ms >= 0);
});

test('actual current core executes the fixed tiny workbench without accessing list/proof', () => {
  const url = pathToFileURL(join(root, 'dist', 'moonmetamath-core.mjs')).href;
  const engine = `import * as core from ${JSON.stringify(url)};
    const dispatch=core.create_dispatcher();
    export function dispatch_json(s){const q=JSON.parse(s);if(q.operation==='list')throw new Error('Proof list forbidden');return dispatch(s);}`;
  const { result, row } = run(engine, ['--mode', 'workbench', '--repetitions', '1']);
  assert.equal(result.status, 0, result.stderr);
  assert.equal(row.status, 'completed');
  assert.equal(row.verify.proof_count, 1);
  for (const name of ['query', 'start', 'preview.1', 'apply.1', 'inspect', 'rewind', 'rewind_zero', 'create_goal']) assert.ok(row.phases.find(p => p.name === name && p.status === 'completed'), name);
  assert.equal(row.phases.find(p => p.name === 'query').details.calls, 5);
  assert.equal(row.phases.find(p => p.name === 'preview.1').details.calls, 5);
  assert.equal(row.phases.find(p => p.name === 'rewind').details.calls, 5);
});

test('a valid response cannot silently undercount a locked independent proof count', () => {
  const { result, row, report } = run(successfulEngine, [], { expected_proofs: 2 });
  assert.equal(result.status, 1);
  assert.equal(row.status, 'host_failure');
  assert.match(row.failure, /proof.*count|expected.*proof/i);
  assert.equal(report.cells[0].samples.length, 1);
});

test('source Git identity is checked independently of matching byte count and SHA256', () => {
  const { row } = run(`throw new Error('must not import');`, [], { git_blob_sha: '0'.repeat(40) });
  assert.equal(row.status, 'checksum_mismatch');
  assert.ok(!row.phases.some(p => p.name === 'engine_import'));
});

test('an engine import failure retains telemetry and stops the cell', () => {
  const { row, report } = run(`throw new Error('deliberate import failure');`);
  assert.equal(row.status, 'host_failure');
  assert.equal(report.cells[0].samples.length, 1);
  assert.equal(row.phases.find(p => p.name === 'engine_import').status, 'failed');
  assert.match(row.failure, /deliberate import failure/);
});

for (const maximum of [null, 100000000]) test(`core operation limits are ${maximum === null ? 'omitted by default' : 'explicitly routed only to supported operations'}`, () => {
  const url = pathToFileURL(join(root, 'dist', 'moonmetamath-core.mjs')).href;
  const engine = `import * as core from ${JSON.stringify(url)};
    const dispatch=core.create_dispatcher(), maximum=${maximum};
    export function dispatch_json(s){
      const q=JSON.parse(s), accepts=['load','verify','start','create_goal'].includes(q.operation);
      if(maximum!==null && accepts){if(q.limits?.max_operations!==maximum||Object.keys(q.limits).length!==1)throw new Error('Missing diagnostic limit');}
      else if('limits' in q)throw new Error('Unexpected native limit override');
      return dispatch(s);
    }`;
  const { row, result } = run(engine, ['--mode', 'workbench', '--repetitions', '1', ...(maximum === null ? [] : ['--max-operations', String(maximum)])]);
  assert.equal(result.status, 0, result.stderr);
  assert.equal(row.status, 'completed');
  assert.deepEqual(row.profile.core_limits, maximum === null ? 'unchanged_defaults' : { max_operations: maximum });
  assert.equal(row.profile.overrides.max_operations, maximum !== null);
  assert.match(row.harness.parent_sha256, /^[a-f0-9]{64}$/);
  assert.match(row.harness.child_sha256, /^[a-f0-9]{64}$/);
  assert.equal(row.workbench.created_target, 'moonmm-perf-goal-v1');
});

test('frozen engine metadata must match its selected artifact before starting any child', () => {
  const dir = join(base, String(++serial));
  mkdirSync(dir);
  const engine = join(dir, 'engine.mjs'), meta = join(dir, 'engine.json'), lock = join(dir, 'lock.json'), out = join(dir, 'out');
  writeFileSync(engine, successfulEngine);
  writeFileSync(meta, JSON.stringify({ artifact_sha256: '0'.repeat(64), source_revision: '0'.repeat(40) }));
  writeFileSync(lock, JSON.stringify({ schema_version: 1, source, files: [dataset] }));
  const result = spawnSync(process.execPath, ['scripts/performance.mjs', '--engine', engine, '--engine-meta', meta, '--lock', lock, '--datasets', 'tiny', '--out', out], { cwd: root, encoding: 'utf8' });
  assert.equal(result.status, 2);
  assert.match(result.stderr, /artifact_sha256 does not match/);
  assert.equal(existsSync(out), false);
});

test('process wall time excludes delayed parent evidence reading after child close', () => {
  const dir = join(base, String(++serial));
  mkdirSync(dir);
  const engine = join(dir, 'engine.mjs'), lock = join(dir, 'lock.json'), wrapper = join(dir, 'delayed-parent.mjs'), out = join(dir, 'out');
  writeFileSync(engine, successfulEngine);
  writeFileSync(lock, JSON.stringify({ schema_version: 1, source, files: [dataset] }));
  writeFileSync(wrapper, `import fs from 'node:fs';
    import {syncBuiltinESMExports} from 'node:module';
    const read=fs.readFileSync;
    fs.readFileSync=function(file,...args){
      if(String(file).endsWith('.telemetry.jsonl')){
        Atomics.wait(new Int32Array(new SharedArrayBuffer(4)),0,0,250);
        console.error('Injected 250ms parent evidence read delay');
      }
      return read.call(this,file,...args);
    };
    syncBuiltinESMExports();
    const {main}=await import(${JSON.stringify(pathToFileURL(join(root, 'scripts', 'performance.mjs')).href)});
    process.exitCode=await main(process.argv.slice(2));`);
  const result = spawnSync(process.execPath, [wrapper, '--engine', engine, '--lock', lock, '--datasets', 'tiny', '--out', out, '--mode', 'verify', '--repetitions', '1'], { cwd: root, encoding: 'utf8' });
  assert.equal(result.status, 0, result.stderr);
  assert.match(result.stderr, /Injected 250ms parent evidence read delay/);
  const row = JSON.parse(readFileSync(join(out, 'summary.json'), 'utf8')).cells[0].samples[0];
  const timestampSpan = Date.parse(row.parent.finished_at) - Date.parse(row.parent.started_at);
  assert.ok(Math.abs(row.parent.process_wall_ms - timestampSpan) < 10, `process wall ${row.parent.process_wall_ms}ms differs from child timestamp span ${timestampSpan}ms`);
});

function interactionDataset(count) {
  const text = '$c t a $. ax $a t a $. ' + Array.from({ length: count }, (_, i) => `th${i} $p t a $= ax $.`).join(' ');
  const path = join(base, `interaction-${count}.mm`);
  writeFileSync(path, text);
  return { ...dataset, path, bytes: Buffer.byteLength(text), sha256: sha(text), git_blob_sha: createHash('sha1').update(`blob ${Buffer.byteLength(text)}\0${text}`).digest('hex'), expected_proofs: count, workload: { target_label: `th${count - 1}`, query: 'th1', actions: [{ operation: 'apply_label', label: 'ax' }] } };
}

function interactionEngine({ included = false, forwardIncluded = false, mutation = '', maximum = null, guardJournal = false } = {}) {
  const url = pathToFileURL(join(root, 'dist', 'moonmetamath-core.mjs')).href;
  return `import * as core from ${JSON.stringify(url)};
    import fs from 'node:fs';
    import {syncBuiltinESMExports} from 'node:module';
    const dispatch=core.create_dispatcher(), maximum=${maximum};let chainActive=false;
    const events=new URL('requests.jsonl',import.meta.url);
    ${guardJournal ? `const write=fs.writeSync;fs.writeSync=function(fd,text,...args){if(chainActive&&String(text).includes('"type":"phase_'))throw new Error('Journal write inside created chain');return write.call(this,fd,text,...args);};syncBuiltinESMExports();` : ''}
    export function dispatch_json(s){
      const q=JSON.parse(s);
      if(q.operation==='create_goal')chainActive=true;
      if(q.operation==='list')throw new Error('Proof listing forbidden');
      const accepts=['load','verify','start','create_goal'].includes(q.operation);
      if(maximum!==null&&accepts){if(q.limits?.max_operations!==maximum||Object.keys(q.limits).length!==1)throw new Error('Missing diagnostic limit');}
      else if('limits' in q)throw new Error('Unexpected native limit override');
      fs.appendFileSync(events,JSON.stringify(q.operation==='load'?{...q,sources:undefined}:q)+'\\n');
      const request={...q};${forwardIncluded ? '' : 'delete request.include_report;'}
      const response=JSON.parse(dispatch(JSON.stringify(request)));
      ${included ? `if(q.operation==='create_goal'&&q.include_report===true&&response.status==='ok'){const verified=JSON.parse(dispatch(JSON.stringify({schema_version:1,request_id:'included-report-spy',operation:'verify',database_id:response.data.database_id,...(q.limits?{limits:q.limits}:{})})));if(verified.status!=='ok')throw new Error('Invalid included-report spy response');response.data.report={...verified.data,outcome:verified.outcome,diagnostics:verified.diagnostics};}` : ''}
      ${mutation}
      if(q.operation==='rules'&&q.target_label==='moonmm-perf-goal-v1')chainActive=false;
      return JSON.stringify(response);
    }`;
}

function interactionRequests(out) {
  return readFileSync(join(out, '..', 'requests.jsonl'), 'utf8').trim().split('\n').map(line => JSON.parse(line));
}

for (const count of [1, 100, 101]) test(`interaction collects ${count} real theorems and runs the legacy creation chain`, () => {
  const { result, row, report, out } = run(interactionEngine(), ['--mode', 'interaction', '--repetitions', '1'], interactionDataset(count));
  assert.equal(result.status, 0, result.stderr);
  assert.equal(row.status, 'completed');
  assert.equal(row.workload.program, 'agent-interaction-v1');
  assert.equal(row.profile.goal_report, 'legacy');
  assert.equal(row.verify.outcome, 'valid');
  assert.equal(row.verify.verified_count, count);
  assert.equal(row.interaction.original.theorem_total, count);
  assert.equal(row.interaction.original.collected_count, count);
  assert.equal(row.interaction.original.page_count, Math.ceil(count / 100));
  assert.equal(row.interaction.created.verify.outcome, 'incomplete');
  assert.equal(row.interaction.created.verify.complete, false);
  assert.equal(row.interaction.created.verify.proof_count, count);
  assert.equal(row.interaction.created.verify.verified_count, count - 1);
  assert.equal(row.interaction.created.verify.incomplete_count, 1);
  assert.ok(row.interaction.created.chain_wall_ms > 0);
  assert.equal(row.interaction.created.report_source, 'verify');
  assert.equal(new Set(row.phases.map(p => p.name)).size, row.phases.length);
  assert.equal(row.interaction.cleanup.closed_sessions, 2);
  assert.equal(row.interaction.cleanup.unloaded_databases, 2);
  assert.equal(row.interaction.stages['theorems.collect'].request_count, Math.ceil(count / 100));
  for (const stage of Object.values(row.interaction.stages)) {
    for (const name of ['serialization_ms', 'dispatch_ms', 'response_parse_ms', 'wall_ms']) assert.ok(Number.isFinite(stage[name]) && stage[name] >= 0, name);
    assert.ok(stage.request_count > 0);
    assert.ok(stage.response_bytes > 0);
  }
  const requests = interactionRequests(out), operations = requests.map(q => q.operation);
  const created = operations.indexOf('create_goal');
  assert.deepEqual(operations.slice(created, created + 2), ['create_goal', 'verify']);
  assert.equal(requests[created].include_report, undefined);
  assert.deepEqual(operations.slice(-4), ['close_session', 'close_session', 'unload_database', 'unload_database']);
  assert.ok(requests.filter(q => q.operation === 'theorems').every(q => q.limit === 100));
  assert.ok(requests.filter(q => q.operation === 'rules').every(q => q.limit === 20 && q.offset === 0));
  assert.equal(report.cells[0].summary.phases['created.chain'].n, 1);
  const invalid = structuredClone(row);delete invalid.interaction;
  assert.throws(() => validateRow(invalid), /interaction/i);
  invalid.interaction = structuredClone(row.interaction);invalid.interaction.created.verify.verified_count++;
  assert.throws(() => validateRow(invalid), /created|incomplete|count/i);
});

test('interaction handles an empty theorem page before rejecting a missing locked target', () => {
  const { row, report, result } = run(interactionEngine(), ['--mode', 'interaction'], interactionDataset(0));
  assert.equal(result.status, 1);
  assert.equal(row.status, 'host_failure');
  assert.equal(row.interaction.original.collected_count, 0);
  assert.equal(row.interaction.original.page_count, 1);
  assert.match(row.failure, /target/i);
  assert.equal(report.cells[0].samples.length, 1);
  assert.equal(report.cells[0].stopped_on_first_failure, true);
});

test('interaction included report follows the explicit spy contract without another public verify', () => {
  const { result, row, out } = run(interactionEngine({ included: true, maximum: 100000000 }), ['--mode', 'interaction', '--goal-report', 'included', '--max-operations', '100000000', '--repetitions', '1'], interactionDataset(101));
  assert.equal(result.status, 0, result.stderr);
  assert.equal(row.profile.goal_report, 'included');
  assert.equal(row.interaction.created.report_source, 'create_goal');
  assert.equal(row.interaction.created.verify.incomplete_count, 1);
  assert.equal(row.phases.some(p => p.name === 'created.verify'), false);
  assert.equal(Object.hasOwn(row.interaction.stages, 'created.verify'), false);
  const requests = interactionRequests(out);
  assert.equal(requests.filter(q => q.operation === 'verify').length, 1);
  assert.equal(requests.find(q => q.operation === 'create_goal').include_report, true);
});

test('actual current core returns equivalent legacy and included reports without an extra verify', () => {
  const input = interactionDataset(101);
  const legacy = run(interactionEngine(), ['--mode', 'interaction', '--repetitions', '1'], input);
  const included = run(interactionEngine({ forwardIncluded: true }), ['--mode', 'interaction', '--goal-report', 'included', '--repetitions', '1'], input);
  assert.equal(legacy.result.status, 0, legacy.row.failure);
  assert.equal(included.result.status, 0, included.row.failure);
  assert.deepEqual(included.row.interaction.created.verify, legacy.row.interaction.created.verify);
  assert.equal(included.row.interaction.created.report_source, 'create_goal');
  assert.equal(included.row.phases.some(p => p.name === 'created.verify'), false);
  assert.equal(interactionRequests(included.out).filter(q => q.operation === 'verify').length, 1);
  assert.equal(interactionRequests(legacy.out).filter(q => q.operation === 'verify').length, 2);
});

test('tiny theorem limit and Int.MAX boundaries stay outside the measured interaction workload', async () => {
  const core = await import(pathToFileURL(join(root, 'dist', 'moonmetamath-core.mjs')).href), dispatch = core.create_dispatcher();
  let requestId = 0;
  const request = fields => JSON.parse(dispatch(JSON.stringify({ schema_version: 1, request_id: String(++requestId), ...fields })));
  const loaded = request({ operation: 'load', entry: 'tiny.mm', sources: [{ source_id: 'tiny.mm', text: tiny }] });
  assert.equal(loaded.status, 'ok');
  const database_id = loaded.data.database_id;
  const zero = request({ operation: 'theorems', database_id, limit: 0 });
  assert.equal(zero.status, 'ok');
  assert.equal(zero.data.total, 1);
  assert.deepEqual(zero.data.theorems, []);
  const far = request({ operation: 'theorems', database_id, offset: 2147483647, limit: 100 });
  assert.equal(far.status, 'ok');
  assert.deepEqual(far.data.theorems, []);
  const invalid = request({ operation: 'theorems', database_id, limit: 2147483647 });
  assert.equal(invalid.status, 'error');
  assert.equal(invalid.diagnostics[0].code, 'InputError');
  assert.equal(request({ operation: 'unload_database', database_id }).status, 'ok');
});

const badCreatedCountReport = { outcome: 'incomplete', complete: false, declaration_count: 103, proof_count: 101, verified_count: 101, invalid_count: 0, incomplete_count: 1, not_checked_count: 0, diagnostics: [{ code: 'IncompleteProof', message: 'Retain the received count failure', source: 'goal.mm', start: 1, end: 2, line: 1, column: 2 }] };
for (const [label, included, mutation, pattern, expectedReport] of [
  ['missing included report', false, '', /report/i],
  ['wrong created count', true, `if(q.operation==='create_goal'&&response.data.report)response.data.report=${JSON.stringify(badCreatedCountReport)};`, /count|incomplete/i, badCreatedCountReport],
  ['duplicate theorem', true, "if(q.operation==='theorems'&&q.offset===100&&response.data.theorems.length){response.data.theorems[0]={...response.data.theorems[0],label:'th0'};}", /duplicate|theorem|metadata/i],
  ['proof in summary', true, "if(q.operation==='theorems'&&response.data.theorems.length)response.data.theorems[0].proof=['ax'];", /proof|metadata/i],
]) test(`interaction preserves ${label} as a failed sample and stops repetitions`, () => {
  const { result, row, report } = run(interactionEngine({ included, mutation }), ['--mode', 'interaction', '--goal-report', 'included'], interactionDataset(101));
  assert.equal(result.status, 1);
  assert.equal(row.status, 'host_failure');
  assert.match(row.failure, pattern);
  assert.equal(report.cells[0].samples.length, 1);
  assert.equal(report.cells[0].stopped_on_first_failure, true);
  assert.ok(row.interaction.cleanup.unloaded_databases >= 1);
  if (expectedReport) {
    assert.deepEqual(row.interaction.created.verify, expectedReport);
    assert.equal(row.interaction.created.report_source, 'create_goal');
  }
});

test('interaction preserves unexpected created outcomes with the received report and its source', () => {
  for (const strategy of ['legacy', 'included']) for (const outcome of ['invalid', 'resource_limit']) {
    const expected = { outcome, complete: false, declaration_count: 3, proof_count: 1, verified_count: 0, invalid_count: outcome === 'invalid' ? 1 : 0, incomplete_count: 0, not_checked_count: outcome === 'resource_limit' ? 1 : 0, diagnostics: [{ code: outcome === 'invalid' ? 'UnknownLabel' : 'ResourceLimit', message: `Retain ${outcome} diagnostics`, source: 'goal.mm', start: 1, end: 2, line: 1, column: 2 }] };
    const mutation = `const failureReport=${JSON.stringify(expected)};
      if(q.operation==='create_goal'&&response.data.report)response.data.report=failureReport;
      if(q.operation==='verify'&&response.outcome==='incomplete'){const {outcome,diagnostics,...data}=failureReport;Object.assign(response,{outcome,diagnostics,data});}`;
    const { result, row, report } = run(interactionEngine({ included: true, mutation }), ['--mode', 'interaction', '--goal-report', strategy], interactionDataset(1));
    assert.equal(result.status, 1);
    assert.equal(row.status, outcome);
    assert.deepEqual(row.interaction.created.verify, expected);
    assert.equal(row.interaction.created.report_source, strategy === 'legacy' ? 'verify' : 'create_goal');
    assert.equal(report.cells[0].samples.length, 1);
    assert.equal(report.cells[0].stopped_on_first_failure, true);
  }
});

test('interaction chain excludes journal writes and preserves buffered failed phases', () => {
  const { result, row } = run(interactionEngine({ guardJournal: true }), ['--mode', 'interaction', '--repetitions', '1'], interactionDataset(1));
  assert.equal(result.status, 0, result.stderr);
  assert.ok(row.interaction.created.chain_wall_ms > 0 && row.interaction.created.chain_wall_ms < row.parent.process_wall_ms);
  const failed = run(interactionEngine({ mutation: "if(q.operation==='rules'&&q.target_label==='moonmm-perf-goal-v1')throw new Error('created rules failure');" }), ['--mode', 'interaction', '--repetitions', '1'], interactionDataset(1)).row;
  assert.equal(failed.status, 'host_failure');
  assert.equal(failed.phases.find(p => p.name === 'create_goal').status, 'completed');
  assert.equal(failed.phases.find(p => p.name === 'created.rules').status, 'failed');
  assert.equal(failed.phases.find(p => p.name === 'created.chain').status, 'failed');
});

test('interaction abrupt termination retains an interrupted chain with unknown duration', () => {
  const { row, report } = run(interactionEngine({ mutation: "if(q.operation==='create_goal')process.exit(2);" }), ['--mode', 'interaction'], interactionDataset(1));
  assert.equal(row.status, 'host_failure');
  assert.equal(report.cells[0].samples.length, 1);
  const chain = row.phases.find(p => p.name === 'created.chain');
  assert.equal(chain.status, 'interrupted');
  assert.equal(chain.duration_ms, null);
  assert.equal(row.peak_rss.complete, false);
});

test('goal-report is rejected outside interaction and rejects unknown strategies before output creation', () => {
  for (const flags of [['--mode', 'verify', '--goal-report', 'legacy'], ['--goal-report', 'included'], ['--mode', 'interaction', '--goal-report', 'unknown']]) {
    const out = join(base, `invalid-options-${++serial}`);
    const result = spawnSync(process.execPath, ['scripts/performance.mjs', '--engine', 'unused.mjs', '--datasets', 'tiny', '--out', out, ...flags], { cwd: root, encoding: 'utf8' });
    assert.equal(result.status, 2);
    assert.match(result.stderr, /goal-report|goal_report/i);
    assert.equal(existsSync(out), false);
  }
});

test('legacy modes do not acquire interaction fields or goal-report configuration', () => {
  const { row, result } = run(successfulEngine, ['--repetitions', '1']);
  assert.equal(result.status, 0, result.stderr);
  assert.equal(Object.hasOwn(row, 'interaction'), false);
  assert.equal(Object.hasOwn(row.profile, 'goal_report'), false);
  assert.equal(Object.hasOwn(row.profile.overrides, 'goal_report'), false);
  assert.equal(row.workload.program, 'safe-public-operations-v1');
});
