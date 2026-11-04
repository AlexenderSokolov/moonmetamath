import { readFileSync, openSync, writeSync, fsyncSync, writeFileSync, renameSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { pathToFileURL } from 'node:url';
import { basename } from 'node:path';
import { performance } from 'node:perf_hooks';

const config = JSON.parse(readFileSync(process.argv[2], 'utf8'));
const journal = openSync(config.journal, 'wx');
const began = performance.now();
let bufferedEvents = null;
function memory() {
  const m = process.memoryUsage();
  return { rss_bytes: m.rss, heap_used_bytes: m.heapUsed, heap_total_bytes: m.heapTotal, external_bytes: m.external, array_buffers_bytes: m.arrayBuffers, process_max_rss_kib: process.resourceUsage().maxRSS };
}
function emit(event) {
  const recorded = { at_ms: performance.now() - began, ...event };
  if (bufferedEvents) {
    if (bufferedEvents.length >= 128) throw new Error('Interaction telemetry buffer exceeded its fixed stage bound.');
    bufferedEvents.push(recorded);
    return;
  }
  writeSync(journal, JSON.stringify(recorded) + '\n');
  fsyncSync(journal); // Telemetry survives fatal V8 termination; outside measured interval.
}
emit({ type: 'ready', wall_ms: Date.now(), pid: process.pid, node: process.version, memory: memory() });
function phase(name, scope, fn, details = value => undefined) {
  emit({ type: 'phase_start', name, scope, memory: memory() });
  const started = performance.now();
  let value;
  try { value = fn(); } catch (error) {
    const duration = performance.now() - started;
    emit({ type: 'phase_end', name, scope, status: 'failed', duration_ms: duration, memory: memory(), details: { error: error.message } });
    throw error;
  }
  const duration = performance.now() - started;
  emit({ type: 'phase_end', name, scope, status: 'completed', duration_ms: duration, memory: memory(), details: details(value) });
  return value;
}
async function importEngine() {
  const name = 'engine_import';
  emit({ type: 'phase_start', name, scope: 'module_import', memory: memory() });
  const started = performance.now();
  try {
    const core = await import(pathToFileURL(config.engine.path).href);
    const dispatch = typeof core.create_dispatcher === 'function' ? core.create_dispatcher() : core.dispatch_json;
    if (typeof dispatch !== 'function') throw new Error('Engine must export dispatch_json or create_dispatcher.');
    emit({ type: 'phase_end', name, status: 'completed', duration_ms: performance.now() - started, memory: memory() });
    return dispatch;
  } catch (error) {
    emit({ type: 'phase_end', name, status: 'failed', duration_ms: performance.now() - started, memory: memory(), details: { error: error.message } });
    throw error;
  }
}
class Stop extends Error { constructor(status, message) { super(message); this.status = status; } }
function checkResponse(result) {
  if (result?.schema_version !== 1 || !['ok', 'error'].includes(result.status) || !Array.isArray(result.diagnostics)) throw new Error('Malformed public response.');
  if (result.status !== 'ok') throw new Stop(result.outcome === 'resource_limit' ? 'resource_limit' : 'host_failure', JSON.stringify(result.diagnostics));
  return result;
}

function runInteraction(row, dispatch, database_id, nextId, limitFields) {
  const w = config.workload, strategy = config.profile.goal_report;
  const interaction = row.interaction = {
    goal_report: strategy, page_size: 100, target_label: w.target_label, fresh_label: w.fresh_label,
    original: {}, created: {}, stages: {}, cleanup: { closed_sessions: 0, unloaded_databases: 0, errors: [] },
    create_goal_internal_timing: { prefix_ms: null, parse_ms: null, verify_ms: null, note: 'Not measured by the public dispatcher.' }
  };
  function measure(name, fn) {
    const stats = { request_count: 0, request_bytes: 0, response_bytes: 0, serialization_ms: 0, dispatch_ms: 0, response_parse_ms: 0, wall_ms: null };
    emit({ type: 'phase_start', name, scope: 'host_interaction', memory: memory() });
    const started = performance.now();
    function request(operation, fields) {
      const request_id = nextId();
      let t = performance.now();
      let encoded = JSON.stringify({ schema_version: 1, request_id, operation, ...fields });
      stats.serialization_ms += performance.now() - t;
      stats.request_bytes += Buffer.byteLength(encoded);
      stats.request_count++;
      let response;
      t = performance.now();
      try { response = dispatch(encoded); } finally { stats.dispatch_ms += performance.now() - t; }
      encoded = null;
      stats.response_bytes += Buffer.byteLength(response);
      let parsed;
      t = performance.now();
      try { parsed = checkResponse(JSON.parse(response)); } finally { stats.response_parse_ms += performance.now() - t; }
      response = null;
      if (parsed.request_id !== request_id || parsed.operation !== operation) throw new Error(`Mismatched response identity for ${name}.`);
      return parsed;
    }
    try {
      const value = fn(request);
      stats.wall_ms = performance.now() - started;
      interaction.stages[name] = stats;
      emit({ type: 'phase_end', name, scope: 'host_interaction', status: 'completed', duration_ms: stats.wall_ms, memory: memory(), details: stats });
      return value;
    } catch (error) {
      stats.wall_ms = performance.now() - started;
      interaction.stages[name] = stats;
      emit({ type: 'phase_end', name, scope: 'host_interaction', status: 'failed', duration_ms: stats.wall_ms, memory: memory(), details: { ...stats, error: error.message } });
      throw error;
    }
  }
  function one(name, operation, fields, validate = () => {}) {
    return measure(name, request => { const response = request(operation, fields); validate(response); return response; });
  }
  function page(data, offset, total) {
    if (!data || !Array.isArray(data.theorems) || !Number.isSafeInteger(data.total) || data.total !== total || data.offset !== offset || data.theorems.length !== Math.min(100, Math.max(0, total - offset))) throw new Error('Invalid theorem page counts/offset.');
    for (const item of data.theorems) if (!item || typeof item.label !== 'string' || !item.label || !Number.isSafeInteger(item.decl_id) || item.decl_id < 0 || !Array.isArray(item.goal) || !item.goal.length || item.goal.some(token => typeof token !== 'string') || !['verified', 'incomplete'].includes(item.status) || Object.hasOwn(item, 'proof')) throw new Error('Invalid theorem metadata or proof in summary.');
    return data.theorems;
  }
  function sameMetadata(left, right) {
    return left.label === right.label && left.decl_id === right.decl_id && left.status === right.status && JSON.stringify(left.goal) === JSON.stringify(right.goal);
  }
  function collect(name, db, count, collection, expected) {
    let pages = 0;
    const values = measure(name, request => {
      const all = [], labels = new Set();
      let previous = -1;
      do {
        const response = request('theorems', { database_id: db, query: '', offset: all.length, limit: 100 });
        const items = page(response.data, all.length, count);
        pages++;
        for (const item of items) {
          if (labels.has(item.label) || item.decl_id <= previous) throw new Error('Duplicate or unordered theorem metadata.');
          if (expected ? !sameMetadata(item, expected(all.length)) : item.status !== 'verified') throw new Error('Theorem metadata disagrees with the verified prefix.');
          labels.add(item.label); previous = item.decl_id; all.push(item);
        }
      } while (all.length < count);
      return all;
    });
    Object.assign(collection, { theorem_total: count, collected_count: values.length, page_count: pages, metadata_checked: true, collection_wall_ms: interaction.stages[name].wall_ms });
    return values;
  }
  function rules(name, db, target_label, query, typecode) {
    return one(name, 'rules', { database_id: db, target_label, query, typecode, offset: 0, limit: 20 }, response => {
      const p = response.data;
      if (!p || !Array.isArray(p.rules) || !Number.isSafeInteger(p.total) || p.total < 0 || p.offset !== 0 || p.rules.length !== Math.min(20, p.total)) throw new Error('Invalid rule page.');
      for (const rule of p.rules) if (typeof rule.label !== 'string' || !Array.isArray(rule.conclusion) || Object.hasOwn(rule, 'proof') || (query && !rule.label.includes(query) && !rule.conclusion.join(' ').includes(query)) || (typecode && rule.conclusion[0] !== typecode)) throw new Error('Invalid filtered rule metadata.');
    });
  }
  function createdReport(report, count) {
    interaction.created.verify = report ?? null;
    interaction.created.report_source = strategy === 'legacy' ? 'verify' : 'create_goal';
    if (!report || typeof report !== 'object') throw new Error('Missing included create_goal report.');
    if (report.outcome !== 'incomplete') throw new Stop(['invalid', 'resource_limit', 'unsupported', 'cancelled'].includes(report.outcome) ? report.outcome : 'host_failure', `Expected incomplete created report, received ${report.outcome}.`);
    if (report.complete !== false || report.proof_count !== count || report.verified_count !== count - 1 || report.incomplete_count !== 1 || report.invalid_count !== 0 || report.not_checked_count !== 0 || !Number.isSafeInteger(report.declaration_count) || report.declaration_count < count || !Array.isArray(report.diagnostics) || report.diagnostics.length !== 1 || report.diagnostics[0].code !== 'IncompleteProof') throw new Error('Created incomplete report has inconsistent proof counts/diagnostics.');
  }
  function chain(fn) {
    emit({ type: 'phase_start', name: 'created.chain', scope: 'host_chain', memory: memory() });
    bufferedEvents = [];
    const started = performance.now();
    let error;
    try { fn(); } catch (caught) { error = caught; }
    const duration = performance.now() - started, after = memory();
    interaction.created.chain_wall_ms = duration;
    const records = bufferedEvents; bufferedEvents = null;
    if (records.length) { writeSync(journal, records.map(record => JSON.stringify(record) + '\n').join('')); fsyncSync(journal); }
    emit({ type: 'phase_end', name: 'created.chain', scope: 'host_chain', status: error ? 'failed' : 'completed', duration_ms: duration, memory: after, ...(error ? { details: { error: error.message } } : {}) });
    if (error) throw error;
  }
  let originalSession = null, createdSession = null, createdDatabase = null;
  let originalTheorems = null, createdTheorems = null, created = null, failure = null;
  try {
    const count = row.verify.proof_count, lastOffset = Math.max(0, Math.floor((count - 1) / 100) * 100);
    const first = one('theorems.first', 'theorems', { database_id, query: '', offset: 0, limit: 100 }, response => page(response.data, 0, count)).data.theorems;
    const last = one('theorems.last', 'theorems', { database_id, query: '', offset: lastOffset, limit: 100 }, response => page(response.data, lastOffset, count)).data.theorems;
    originalTheorems = collect('theorems.collect', database_id, count, interaction.original);
    if (!first.every((item, i) => sameMetadata(item, originalTheorems[i])) || !last.every((item, i) => sameMetadata(item, originalTheorems[lastOffset + i]))) throw new Error('First/last theorem page differs from complete metadata.');
    if (originalTheorems.at(-1)?.label !== w.target_label) throw new Error('Locked target must be the last theorem in interaction workload.');
    const original = one('original.start', 'start', { database_id, target_label: w.target_label, ...limitFields }).data;
    originalSession = original.session_id;
    const goal = original.view?.goal;
    if (typeof originalSession !== 'string' || !Array.isArray(goal) || !goal.length || JSON.stringify(goal) !== JSON.stringify(originalTheorems.at(-1).goal)) throw new Error('Original target session/goal mismatch.');
    const matching = originalTheorems.filter(item => item.label.includes(w.query) || item.goal.join(' ').includes(w.query));
    one('theorems.query', 'theorems', { database_id, query: w.query, offset: 0, limit: 100 }, response => {
      const items = page(response.data, 0, matching.length);
      if (!items.every((item, i) => sameMetadata(item, matching[i]))) throw new Error('Theorem query metadata mismatch.');
    });
    rules('rules.empty', database_id, w.target_label, '', '');
    rules('rules.query', database_id, w.target_label, w.query, '');
    rules('rules.typecode', database_id, w.target_label, '', goal[0]);
    emit({ type: 'interaction_report', data: interaction, memory: memory() });
    chain(() => {
      one('create_goal', 'create_goal', { database_id, context_label: w.target_label, new_label: w.fresh_label, goal, ...limitFields, ...(strategy === 'included' ? { include_report: true } : {}) }, response => {
        created = response.data;
        createdDatabase = created?.database_id;
        if (typeof createdDatabase !== 'string' || created.target_label !== w.fresh_label || typeof created.entry !== 'string' || !Array.isArray(created.sources) || !created.sources.length || created.sources.some(source => typeof source.source_id !== 'string' || typeof source.text !== 'string') || JSON.stringify(created.goal) !== JSON.stringify(goal)) throw new Error('Invalid created database, sources, target or goal.');
        if (strategy === 'included') createdReport(created.report, count);
      });
      if (strategy === 'legacy') one('created.verify', 'verify', { database_id: createdDatabase, ...limitFields }, response => createdReport({ ...response.data, outcome: response.outcome, diagnostics: response.diagnostics }, count));
      createdTheorems = collect('created.theorems.collect', createdDatabase, count, interaction.created, index => index < count - 1 ? originalTheorems[index] : { ...originalTheorems[index], label: w.fresh_label, status: 'incomplete', goal });
      one('created.start', 'start', { database_id: createdDatabase, target_label: w.fresh_label, ...limitFields }, response => {
        createdSession = response.data?.session_id;
        if (typeof createdSession !== 'string' || JSON.stringify(response.data?.view?.goal) !== JSON.stringify(goal)) throw new Error('Created session/goal mismatch.');
      });
      rules('created.rules', createdDatabase, w.fresh_label, '', '');
    });
    originalTheorems = null;
  } catch (error) { failure = error; }
  finally {
    function cleanup(name, operation, fields, counter) {
      try { one(name, operation, fields); interaction.cleanup[counter]++; }
      catch (error) { interaction.cleanup.errors.push({ stage: name, error: error.message }); failure ??= error; }
    }
    if (originalSession) cleanup('cleanup.original.close_session', 'close_session', { session_id: originalSession }, 'closed_sessions');
    if (createdSession) cleanup('cleanup.created.close_session', 'close_session', { session_id: createdSession }, 'closed_sessions');
    cleanup('cleanup.original.unload_database', 'unload_database', { database_id }, 'unloaded_databases');
    if (createdDatabase) cleanup('cleanup.created.unload_database', 'unload_database', { database_id: createdDatabase }, 'unloaded_databases');
    // Keep the new source bundle and metadata alive through the handover/cleanup.
    if (created && createdTheorems) interaction.created.retained_source_bytes = created.sources.reduce((sum, source) => sum + Buffer.byteLength(source.text), 0);
    created = null; createdTheorems = null; originalTheorems = null;
    emit({ type: 'interaction_report', data: interaction, memory: memory() });
  }
  if (failure) throw failure;
}
const row = { schema_version: 1, status: 'host_failure', load: null, verify: null, failure: null };
try {
  let bytes = phase('read', 'file_io', () => readFileSync(config.dataset.path), b => ({ bytes: b.length }));
  phase('checksum', 'host_integrity', () => {
    const digest = createHash('sha256').update(bytes).digest('hex');
    const blob = createHash('sha1').update(`blob ${bytes.length}\0`).update(bytes).digest('hex');
    if (bytes.length !== config.dataset.bytes || digest !== config.dataset.sha256.toLowerCase() || blob !== config.dataset.git_blob_sha.toLowerCase()) throw new Stop('checksum_mismatch', `Locked database checksum mismatch: ${config.dataset.id}`);
    const engine = readFileSync(config.engine.path);
    if (createHash('sha256').update(engine).digest('hex') !== config.engine.sha256) throw new Stop('checksum_mismatch', 'Engine changed after parent fingerprint.');
    return { sha256: digest, git_blob_sha: blob, bytes: bytes.length };
  }, value => value);
  let text = phase('decode', 'host_decode', () => bytes.toString('latin1'));
  bytes = null;
  const dispatch = await importEngine();
  const limitFields = typeof config.profile.core_limits === 'object' ? { limits: config.profile.core_limits } : {};
  let serial = 0;
  function call(name, operation, fields, { repeats = 1 } = {}) {
    let requests = phase(name === 'load' ? 'serialization' : `${name}.serialization`, 'json_serialization', () => Array.from({ length: repeats }, () => JSON.stringify({ schema_version: 1, request_id: String(++serial), operation, ...fields })), values => ({ requests: repeats, request_bytes: values.reduce((n, s) => n + Buffer.byteLength(s), 0) }));
    let responses = phase(name, 'dispatch', () => requests.map(request => dispatch(request)), values => ({ calls: repeats, response_bytes: values.reduce((n, s) => n + Buffer.byteLength(s), 0) }));
    requests = null;
    const parsed = phase(`${name}.response_parse`, 'json_response_parse', () => responses.map(response => checkResponse(JSON.parse(response))), values => ({ calls: repeats, outcome: values.at(-1).outcome }));
    responses = null;
    return parsed.at(-1);
  }
  const entry = basename(config.dataset.path);
  let bundle = { entry, sources: [{ source_id: entry, text }] };
  const loaded = call('load', 'load', { ...bundle, ...limitFields });
  row.load = loaded.data;
  emit({ type: 'load_report', data: row.load, memory: memory() });
  bundle = null; text = null;
  const database_id = loaded.data.database_id;
  const verified = call('verify', 'verify', { database_id, ...limitFields });
  row.verify = { outcome: verified.outcome, ...verified.data };
  emit({ type: 'verify_report', data: row.verify, memory: memory() });
  if (config.dataset.expected_proofs !== undefined && verified.data.proof_count !== config.dataset.expected_proofs) throw new Error(`Public proof count ${verified.data.proof_count} differs from expected proof count ${config.dataset.expected_proofs}.`);
  if (verified.outcome !== 'valid') throw new Stop(['invalid', 'incomplete', 'resource_limit', 'unsupported', 'cancelled'].includes(verified.outcome) ? verified.outcome : 'host_failure', `Verify returned ${verified.outcome}`);
  if (verified.data.complete !== true || verified.data.proof_count !== verified.data.verified_count || verified.data.invalid_count !== 0 || verified.data.incomplete_count !== 0 || verified.data.not_checked_count !== 0) throw new Error('Valid outcome conflicts with public proof counts.');
  if (config.profile.mode === 'workbench') {
    const w = config.workload;
    call('query', 'rules', { database_id, target_label: w.target_label, query: w.query, offset: 0, limit: 20 }, { repeats: w.batch_repeats });
    const started = call('start', 'start', { database_id, target_label: w.target_label, ...limitFields });
    const session_id = started.data.session_id, goal = started.data.view.goal;
    for (let i = 0; i < w.actions.length; i++) {
      call(`preview.${i + 1}`, 'preview', { session_id, label: w.actions[i].label }, { repeats: w.batch_repeats });
      call(`apply.${i + 1}`, 'apply_label', { session_id, label: w.actions[i].label });
    }
    const before = call('inspect', 'inspect', { session_id }).data.view;
    if (before.successful_step_count !== w.actions.length) throw new Error('Fixed actions did not produce the expected prefix length.');
    const rewound = call('rewind', 'rewind', { session_id, successful_step_count: w.actions.length }, { repeats: w.batch_repeats }).data.view;
    if (JSON.stringify(rewound) !== JSON.stringify(before)) throw new Error('Rewind changed the fixed prefix view.');
    const empty = call('rewind_zero', 'rewind', { session_id, successful_step_count: 0 }).data.view;
    if (empty.successful_step_count !== 0 || empty.stack.length !== 0) throw new Error('Rewind to zero did not restore empty construction.');
    const created = call('create_goal', 'create_goal', { database_id, context_label: w.target_label, new_label: w.fresh_label, goal, ...limitFields });
    emit({ type: 'workbench_report', data: { target_label: w.target_label, goal, action_count: w.actions.length, query_repeats: w.batch_repeats, preview_repeats_per_action: w.batch_repeats, rewind_repeats: w.batch_repeats, created_target: created.data.target_label }, memory: memory() });
  }
  if (config.profile.mode === 'interaction') runInteraction(row, dispatch, database_id, () => String(++serial), limitFields);
  row.status = 'completed';
} catch (error) {
  row.status = error.status ?? 'host_failure';
  row.failure = error.message;
  console.error(error.stack ?? error.message);
}
row.peak_rss = { value: process.resourceUsage().maxRSS, unit: 'KiB', scope: 'node_process', collection: 'process.resourceUsage().maxRSS', complete: true };
emit({ type: 'sample_end', status: row.status, memory: memory() });
writeFileSync(config.result + '.tmp', JSON.stringify(row, null, 2) + '\n', { flag: 'wx' });
renameSync(config.result + '.tmp', config.result);
