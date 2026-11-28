import { readTheorems } from './theorems.mjs';
import { createNotebook, restoreNotebook } from './notebook.mjs';
import { advanceRepairHistory, renderRepair, renderRepairBase, renderRepairSettings, startRepairHistory } from './repair.mjs';
import { recoverOverlappingCandidates } from './repair-candidates.mjs';
import { registerCCheckExport } from './c-check.mjs';

const $ = (id) => document.getElementById(id);
const state = {
  worker: null, candidate: null, serial: 0, busy: false, epoch: 0, taskId: 0,
  db: null, bundle: null, uploaded: [], theorems: [], theoremOffset: 0, theoremMatches: 0, target: null,
  session: null, view: null, events: [], repair: null, mode: 'construct', replay: null, position: 0,
  rules: [], rule: null, ruleOffset: 0, ruleTotal: 0, hasLocalSave: false,
};
const LOCAL_SAVE_KEY = 'moonmetamath-work-schema1';
const LOCAL_SAVE_LIMIT = 2 * 1024 * 1024;
const FILE_SAVE_LIMIT = 128 * 1024 * 1024;
const RULE_PAGE_SIZE = 20;
const THEOREM_PAGE_SIZE = 100;
const BUDGETED_OPERATIONS = new Set(['load', 'verify', 'start', 'repair_start', 'replay', 'create_goal']);
const statusText = { verified: '已验证', not_checked: '未检查', invalid: '无效', incomplete: '未完成', valid: '验证通过', unsupported: '不支持', resource_limit: '达到资源限制', cancelled: '已取消' };
const expression = (tokens) => Array.isArray(tokens) ? tokens.join(' ') : '';

function element(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function notice(message, info = false) {
  $('notice-content').textContent = message;
  $('notice').classList.toggle('info', info);
  $('notice').hidden = false;
}
function clearNotice() { $('notice').hidden = true; }
function diagnostics(response) {
  const items = response.diagnostics || [];
  return items.map((d) => `${d.code}: ${d.message}${d.source && d.source !== 'request' ? `（${d.source}:${d.line || 1}:${d.column || 1}）` : ''}`).join('\n') || `请求未完成：${response.outcome || response.status}`;
}

function createWorkerClient() {
  const worker = new Worker(new URL('./worker.mjs', import.meta.url), { type: 'module' });
  const client = { worker, pending: new Map(), alive: true };
  worker.addEventListener('message', ({ data }) => {
    const pending = client.pending.get(data.request_id);
    if (!pending) return;
    client.pending.delete(data.request_id);
    if (!client.alive || pending.epoch !== state.epoch) {
      pending.reject(new Error('任务已取消。'));
    } else if (data.schema_version !== 1 || data.operation !== pending.operation) {
      pending.reject(new Error('内核响应协议不匹配。'));
    } else if (data.status !== 'ok') {
      pending.reject(new Error(diagnostics(data)));
    } else pending.resolve(data);
  });
  worker.addEventListener('error', (event) => {
    event.preventDefault();
    const error = new Error(`内核启动或运行失败：${event.message || '请确认已构建 dist/moonmetamath-core.mjs，并通过本地服务器打开。'}`);
    if (state.worker === client) {
      invalidateWorker(error);
      notice(error.message);
    } else terminateClient(client, error);
  });
  return client;
}

function terminateClient(client, error = new Error('工作线程已终止。')) {
  if (!client) return;
  client.alive = false;
  client.worker.terminate();
  for (const pending of client.pending.values()) pending.reject(error);
  client.pending.clear();
}

function invalidateWorker(error) {
  terminateClient(state.worker, error);
  terminateClient(state.candidate, error);
  state.worker = null;
  state.candidate = null;
  state.epoch += 1;
  state.db = null;
  state.session = null;
  state.repair = null;
  renderControls();
}

function request(operation, fields = {}) {
  if (!state.worker) return Promise.reject(new Error('工作线程已终止；请重新加载。'));
  return requestClient(state.worker, operation, fields);
}

function requestClient(client, operation, fields = {}) {
  if (!client.alive) return Promise.reject(new Error('工作线程已终止；请重新加载。'));
  const request_id = `web-${++state.serial}`;
  return new Promise((resolve, reject) => {
    client.pending.set(request_id, { resolve, reject, operation, epoch: state.epoch });
    const limits = BUDGETED_OPERATIONS.has(operation)
      ? { limits: { max_operations: Number($('operation-budget').value) } } : {};
    client.worker.postMessage({ schema_version: 1, request_id, operation, ...fields, ...limits });
  });
}

async function task(label, action) {
  if (state.busy) return;
  const taskId = ++state.taskId;
  const epoch = state.epoch;
  state.busy = true;
  clearNotice();
  $('activity').textContent = label;
  $('activity').classList.add('busy');
  renderControls();
  try { await action(epoch); }
  catch (error) { if (epoch === state.epoch) notice(error.message || String(error)); }
  finally {
    if (taskId !== state.taskId) return;
    state.busy = false;
    $('activity').classList.remove('busy');
    $('activity').textContent = state.db ? '就绪' : '未加载数据库';
    renderControls();
  }
}

function renderControls() {
  const busy = state.busy;
  const active = !!state.db && !!state.target;
  const construct = active && state.mode === 'construct' && !!state.session;
  const repair = state.mode === 'construct' ? state.repair?.data : null;
  const open = construct && !repair && state.view?.state !== 'complete';
  for (const id of ['load-builtin', 'builtin', 'files', 'construct-tab', 'replay-tab', 'operation-budget']) $(id).disabled = busy;
  $('load-upload').disabled = busy || !state.uploaded.length;
  $('entry').disabled = busy || !state.uploaded.length;
  $('verify').disabled = busy || !state.db;
  $('search').disabled = busy || !state.theorems.length;
  $('theorems-prev').disabled = busy || !state.db || state.theoremOffset === 0;
  $('theorems-next').disabled = busy || !state.db || state.theoremOffset + THEOREM_PAGE_SIZE >= state.theoremMatches;
  $('cancel').disabled = !busy;
  $('restart').disabled = busy || !active || !!repair;
  $('apply').disabled = $('label').disabled = busy || !open;
  $('finish').disabled = busy || !open;
  $('rewind').disabled = busy || !construct || !!repair || !state.events.length;
  $('run-replay').disabled = busy || !active;
  $('export').disabled = busy || !construct ||
    (repair ? repair.state !== 'candidate' : state.view?.state !== 'complete');
  $('export-label').disabled = busy || state.mode !== 'construct';
  for (const id of ['new-goal-label', 'new-goal-expression', 'create-goal']) $(id).disabled = busy || !active;
  for (const id of ['rule-query', 'rule-typecode', 'find-rules']) $(id).disabled = busy || !active;
  $('preview-rule').disabled = $('apply-rule').disabled = busy || !open || !state.rule;
  $('rules-prev').disabled = busy || !active || state.ruleOffset === 0;
  $('rules-next').disabled = busy || !active || state.ruleOffset + state.rules.length >= state.ruleTotal;
  $('save-work').disabled = busy || !construct || !state.bundle;
  $('import-work').disabled = busy;
  $('import-work').parentElement.classList.toggle('disabled', busy);
  $('restore-last').disabled = busy || !state.hasLocalSave;
  const steps = state.mode === 'replay'
    ? (state.replay ? state.position : 0) : (repair?.view || state.view)?.successful_step_count || 0;
  $('step-count').textContent = `${steps} 步已确认`;
  $('proof-grid').hidden = !!repair;
  renderRepair(state.repair?.data, busy || !construct, state.repair);
  for (const node of document.querySelectorAll('.theorem-item')) node.disabled = busy || !state.db;
  for (const node of document.querySelectorAll('.hypothesis')) node.disabled = busy || !open;
  for (const node of document.querySelectorAll('.rule-item')) node.disabled = busy || !active;
}

function clearPreview() { $('preview-output').hidden = true; $('preview-output').replaceChildren(); }

function renderRules() {
  $('rules-list').replaceChildren();
  for (const rule of state.rules) {
    const button = element('button', `rule-item${state.rule?.label === rule.label ? ' selected' : ''}`);
    button.type = 'button';
    button.setAttribute('aria-pressed', String(state.rule?.label === rule.label));
    button.append(element('code', '', rule.label), element('span', 'rule-kind', rule.kind), element('span', 'math', expression(rule.conclusion)));
    button.addEventListener('click', () => { state.rule = rule; clearPreview(); renderRules(); });
    $('rules-list').append(button);
  }
  if (!state.rules.length) $('rules-list').append(element('p', 'muted', state.db ? '没有匹配的可见规则。可减少搜索词或清空类型码。' : '选择目标后显示其可见规则。'));
  $('rules-count').textContent = state.ruleTotal ? `${state.ruleOffset + 1}–${state.ruleOffset + state.rules.length} / ${state.ruleTotal} 条` : '0 条';
  const detail = $('rule-detail');
  detail.replaceChildren();
  const rule = state.rule;
  if (!rule) detail.append(element('p', 'muted', '选择规则，查看其必要假设与结论。'));
  else {
    detail.append(element('strong', 'rule-title', `${rule.label} · ${rule.kind}`), element('div', 'detail-label', '必要假设（按栈顺序）'));
    if (!rule.mandatory_hypotheses.length) detail.append(element('p', 'muted', '无必要假设'));
    for (const hypothesis of rule.mandatory_hypotheses) {
      const row = element('div', 'rule-hypothesis');
      row.append(element('code', '', `${hypothesis.label} ${hypothesis.kind}`), element('span', 'math', expression(hypothesis.expression)));
      detail.append(row);
    }
    detail.append(element('div', 'detail-label', '结论'), element('div', 'math', expression(rule.conclusion)), element('div', 'detail-label', '$d 不交变量约束'));
    detail.append(element('p', 'math', rule.disjoint.length ? rule.disjoint.map((pair) => pair.join(' ≠ ')).join('；') : '无'));
  }
  renderControls();
}

async function searchRules(offset = 0) {
  const epoch = state.epoch;
  const response = await request('rules', { database_id: state.db, target_label: state.target.label,
    query: $('rule-query').value.trim(), typecode: $('rule-typecode').value.trim(), offset, limit: RULE_PAGE_SIZE });
  if (epoch !== state.epoch) return;
  state.rules = response.data.rules;
  state.ruleOffset = response.data.offset;
  state.ruleTotal = response.data.total;
  state.rule = state.rules.find((rule) => rule.label === state.rule?.label) || state.rules[0] || null;
  clearPreview();
  renderRules();
}

function matchingTheorems() {
  const query = $('search').value.trim().toLowerCase();
  if (!query) return state.theorems;
  return state.theorems.filter(theorem =>
    theorem.label.toLowerCase().includes(query) || expression(theorem.goal).toLowerCase().includes(query));
}

function revealTargetPage() {
  let matches = matchingTheorems();
  let index = matches.findIndex(theorem => theorem.label === state.target?.label);
  if (index < 0 && state.target) {
    $('search').value = '';
    matches = state.theorems;
    index = matches.findIndex(theorem => theorem.label === state.target.label);
  }
  state.theoremOffset = index < 0 ? 0 : Math.floor(index / THEOREM_PAGE_SIZE) * THEOREM_PAGE_SIZE;
}

function renderTheorems() {
  $('theorem-count').textContent = String(state.theorems.length);
  const matches = matchingTheorems();
  state.theoremMatches = matches.length;
  const lastOffset = Math.max(0, Math.ceil(matches.length / THEOREM_PAGE_SIZE) - 1) * THEOREM_PAGE_SIZE;
  state.theoremOffset = Math.min(state.theoremOffset, lastOffset);
  const page = matches.slice(state.theoremOffset, state.theoremOffset + THEOREM_PAGE_SIZE);
  const list = $('theorems');
  list.replaceChildren();
  for (const theorem of page) {
    const button = element('button', `theorem-item${state.target?.label === theorem.label ? ' selected' : ''}`);
    button.type = 'button';
    button.setAttribute('aria-pressed', String(state.target?.label === theorem.label));
    button.append(element('code', '', theorem.label), element('span', `theorem-status ${theorem.status}`, statusText[theorem.status] || theorem.status));
    button.addEventListener('click', () => task('恢复目标活动上下文…', () => selectTarget(theorem)));
    list.append(button);
  }
  if (!page.length) list.append(element('p', 'muted', state.theorems.length ? '没有匹配的定理。' : '数据库中没有 $p 定理。'));
  $('theorems-page').textContent = matches.length
    ? `${state.theoremOffset / THEOREM_PAGE_SIZE + 1} / ${Math.ceil(matches.length / THEOREM_PAGE_SIZE)} 页 · ${matches.length} 条`
    : '0 / 0 页 · 0 条';
  renderControls();
}

function renderView(view = state.view, events = state.events) {
  $('target-label').textContent = state.target?.label || '选择一个定理';
  $('goal').textContent = expression(view?.goal || state.target?.goal) || '⊢ …';
  const targetStatus = state.target?.status;
  $('target-status').textContent = view?.state === 'complete' && state.mode === 'construct' ? '构造已完成' : statusText[targetStatus] || '未选择';
  $('target-status').className = `badge ${targetStatus || 'neutral'}`;
  const hypotheses = view?.active_hypotheses || [];
  $('hypothesis-count').textContent = String(hypotheses.length);
  $('hypotheses').replaceChildren();
  if (!view) $('hypotheses').append(element('span', 'muted', '开始会话后显示目标的活动上下文。'));
  else if (!hypotheses.length) $('hypotheses').append(element('span', 'muted', '当前目标没有活动假设。'));
  else for (const hypothesis of hypotheses) {
    const button = element('button', 'hypothesis');
    button.type = 'button';
    button.title = `应用假设 ${hypothesis.label}`;
    button.append(element('code', '', hypothesis.label), element('span', 'math', expression(hypothesis.expression)));
    button.addEventListener('click', () => apply(hypothesis.label));
    $('hypotheses').append(button);
  }
  const stack = view?.stack || [];
  $('stack-count').textContent = String(stack.length);
  $('stack').replaceChildren();
  if (!stack.length) {
    const empty = element('div', 'empty-state');
    empty.append(element('span', '', '∅'), element('strong', '', '栈为空'), element('p', '', '应用假设或断言后，表达式会出现在这里。'));
    $('stack').append(empty);
  } else {
    stack.forEach((tokens, index) => {
      const row = element('div', 'stack-row');
      row.append(element('span', 'index', String(index + 1).padStart(2, '0')), element('span', 'math', expression(tokens)));
      $('stack').append(row);
    });
    $('stack').append(element('div', 'stack-caption', '栈顶在下方 ↓'));
  }
  const event = events.at(-1);
  $('event-label').textContent = event?.label || '等待动作';
  $('event').replaceChildren();
  if (!event) $('event').append(element('p', 'muted', '成功步骤将显示必要假设、同时代换及栈变化。'));
  else {
    $('event').append(element('p', 'event-meta', `弹出 ${event.popped} 项 · 推入 ${event.pushed} 项`));
    $('event').append(element('div', 'detail-label', '必要假设'), element('p', 'muted', event.hypotheses?.join(' · ') || '无'));
    $('event').append(element('div', 'detail-label', '同时代换'));
    if (!event.substitutions?.length) $('event').append(element('p', 'muted', '无变量代换'));
    for (const sub of event.substitutions || []) {
      const row = element('div', 'substitution');
      row.append(element('code', '', sub.variable), element('span', 'muted', '↦'), element('span', 'math', expression(sub.expression) || 'ε（空表达式）'));
      $('event').append(row);
    }
    $('event').append(element('div', 'detail-label', '得到表达式'), element('div', 'math', expression(event.result)));
  }
  $('history').replaceChildren(...events.map((event) => element('li', '', event.label)));
  if (state.mode === 'replay') {
    $('export-hint').textContent = '可从完成的构造或修复会话导出证明。';
  } else if (state.repair) {
    $('export-hint').textContent = state.repair.data.state === 'candidate'
      ? '原生候选已完成。导出可供独立 Metamath 检查。'
      : '修复得到原生候选后，可导出自足 .mm 文件。';
  } else {
    $('export-hint').textContent = view?.state === 'complete'
      ? '核心已确认构造完成。导出包含合法前缀与新标签；独立检查可在 CLI 运行。'
      : '手动构造完成并通过检查后，可导出自足 .mm 文件。';
  }
  renderControls();
}

function renderReport(response) {
  const report = response.data;
  const holder = $('report');
  holder.replaceChildren();
  holder.append(element('div', 'report-heading', `${statusText[response.outcome] || response.outcome} · ${report.complete ? '检查完整' : '检查未完整通过'}`));
  const counts = element('div', 'report-counts');
  for (const [key, label] of [['verified_count', '已验证'], ['invalid_count', '无效'], ['incomplete_count', '未完成'], ['not_checked_count', '未检查']]) {
    const cell = element('span', '', label);
    cell.append(element('b', '', String(report[key] ?? '—')));
    counts.append(cell);
  }
  holder.append(counts);
  if (response.diagnostics?.length) notice(diagnostics(response));
}

async function refreshList() {
  state.theorems = (await readTheorems(request, state.db)).data.theorems;
  if (state.target) state.target = state.theorems.find((t) => t.label === state.target.label) || null;
  renderTheorems();
}

function requireCurrent(epoch, client) {
  if (epoch !== state.epoch || !client.alive) throw new Error('任务已取消。');
}

async function release(client, session, database = null, repair = null) {
  if (!client?.alive) return;
  if (repair) await requestClient(client, 'repair_close', { repair_id: repair });
  if (session) await requestClient(client, 'close_session', { session_id: session });
  if (database && client.alive) await requestClient(client, 'unload_database', { database_id: database });
}

async function prepareTarget(client, database, theorem, epoch) {
  let session = null;
  try {
    const started = await requestClient(client, 'start', { database_id: database, target_label: theorem.label });
    session = started.data.session_id;
    const rules = await requestClient(client, 'rules', { database_id: database, target_label: theorem.label,
      query: $('rule-query').value.trim(), typecode: $('rule-typecode').value.trim(), offset: 0, limit: RULE_PAGE_SIZE });
    requireCurrent(epoch, client);
    return { session, view: started.data.view, rules: rules.data };
  } catch (error) {
    await release(client, session);
    throw error;
  }
}

function commitTarget(theorem, prepared) {
  state.target = theorem;
  state.session = prepared?.session || null;
  state.repair = null;
  state.view = prepared?.view || null;
  state.events = [];
  state.replay = null;
  state.position = 0;
  state.rules = prepared?.rules.rules || [];
  state.rule = state.rules[0] || null;
  state.ruleOffset = prepared?.rules.offset || 0;
  state.ruleTotal = prepared?.rules.total || 0;
  clearPreview();
  $('replay-controls').hidden = true;
  $('new-goal-expression').value = expression(state.view?.goal);
  revealTargetPage();
  renderTheorems();
  renderRules();
  renderCurrentView();
}

async function selectTarget(theorem) {
  const epoch = state.epoch, client = state.worker, previous = state.session;
  const previousRepair = state.repair?.data.repair_id;
  const prepared = await prepareTarget(client, state.db, theorem, epoch);
  requireCurrent(epoch, client);
  commitTarget(theorem, prepared);
  await release(client, previous, null, previousRepair);
}

async function loadBundle(bundle) {
  const epoch = state.epoch, candidate = createWorkerClient();
  state.candidate = candidate;
  try {
    const loaded = await requestClient(candidate, 'load', { entry: bundle.entry, sources: bundle.sources });
    const database = loaded.data.database_id;
    const verified = await requestClient(candidate, 'verify', { database_id: database });
    const listed = await readTheorems((op, fields) => requestClient(candidate, op, fields), database);
    const theorem = listed.data.theorems[0] || null;
    const prepared = theorem ? await prepareTarget(candidate, database, theorem, epoch) : null;
    requireCurrent(epoch, candidate);
    terminateClient(state.worker);
    state.worker = candidate;
    state.candidate = null;
    state.db = database;
    state.bundle = bundle;
    state.theorems = listed.data.theorems;
    $('database-info').textContent = `${bundle.entry} · ${bundle.sources.length} 个源文件 · ${loaded.data.declaration_count} 条声明`;
    $('search').value = '';
    renderReport(verified);
    commitTarget(theorem, prepared);
  } finally {
    if (state.candidate === candidate) state.candidate = null;
    if (state.worker !== candidate) terminateClient(candidate);
  }
}

function decodeSource(bytes, sourceId) {
  if (bytes.length > 64 * 1024 * 1024) throw new Error(`${sourceId} 超过单文件 64 MiB 限制。`);
  const invalid = bytes.findIndex((byte) => !((byte >= 32 && byte <= 126) || [9, 10, 12, 13].includes(byte)));
  if (invalid !== -1) throw new Error(`${sourceId} 在字节 ${invalid} 包含非 ASCII 字符或不支持的控制字符（BOM 也不允许）。`);
  return new TextDecoder('utf-8', { fatal: true }).decode(bytes);
}

async function loadBuiltin() {
  const name = $('builtin').value;
  const epoch = state.epoch;
  const path = `../tests/fixtures/upstream/set-mm/${name}.mm`;
  const response = await fetch(new URL(path, import.meta.url));
  if (!response.ok) throw new Error(`示例库读取失败 (${response.status})。请先获取项目测试数据。`);
  const bytes = new Uint8Array(await response.arrayBuffer());
  if (epoch !== state.epoch) return;
  await loadBundle({ entry: `${name}.mm`, sources: [{ source_id: `${name}.mm`, text: decodeSource(bytes, `${name}.mm`) }] });
}

function apply(label) {
  if (!label.trim() || state.busy || !state.session || state.repair || state.mode !== 'construct') return;
  return task(`检查标签 ${label.trim()}…`, async () => {
    const response = await request('apply_label', { session_id: state.session, label: label.trim() });
    state.view = response.data.view;
    state.events.push(response.data.event);
    clearPreview();
    $('label').value = '';
    renderCurrentView();
    // Focus only once the task's finally has enabled the input again.
    setTimeout(() => { if (!$('label').disabled) $('label').focus(); }, 0);
  });
}

function download(text, filename, type) {
  const blob = new Blob([text], { type });
  const url = URL.createObjectURL(blob);
  const link = element('a');
  link.href = url;
  link.download = filename;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  return blob;
}

function inspectLocalSave() {
  try {
    const saved = localStorage.getItem(LOCAL_SAVE_KEY);
    state.hasLocalSave = !!saved;
    $('local-save-info').textContent = saved
      ? '本机有一份上次保存。点击“恢复本机上次保存”会重新验证和重放；当前工作在恢复成功后替换。仅保存按钮会更新它，大小上限 2 MiB。'
      : '保存时，至多 2 MiB 的工作文件也会存入本机浏览器。';
  } catch {
    state.hasLocalSave = false;
    $('local-save-info').textContent = '浏览器不允许访问本机存储；仍可下载和导入工作文件。';
  }
}

async function restoreWork(document, epoch) {
  if (epoch !== state.epoch) return;
  const candidate = createWorkerClient();
  state.candidate = candidate;
  try {
    const restored = await restoreNotebook(document, ({ operation, ...fields }) => {
      if (epoch !== state.epoch || state.candidate !== candidate) throw new Error('恢复已取消。');
      return requestClient(candidate, operation, fields);
    });
    if (epoch !== state.epoch || state.candidate !== candidate || !candidate.alive) throw new Error('恢复已取消。');
    // Commit only a completely verified/replayed candidate; failed imports never
    // replace the active Worker or its opaque handles and confirmed state.
    terminateClient(state.worker);
    state.worker = candidate;
    state.candidate = null;
    state.bundle = restored.bundle;
    state.db = restored.database_id;
    state.session = restored.session_id;
    state.repair = null;
    state.view = restored.view;
    state.events = restored.events;
    state.theorems = restored.theorems;
    state.target = restored.target;
    state.replay = null;
    state.position = 0;
    state.rule = null;
    state.rules = [];
    state.ruleTotal = state.ruleOffset = 0;
    $('replay-controls').hidden = true;
    $('search').value = '';
    $('new-goal-expression').value = expression(state.view.goal);
    $('database-info').textContent = `${state.bundle.entry} · ${state.bundle.sources.length} 个源文件 · 从工作文件重新验证`;
    renderReport(restored.report);
    revealTargetPage();
    renderTheorems();
    renderRules();
    setMode('construct');
    notice(`已重新验证并恢复 ${state.events.length} 步${state.view.state === 'complete' ? '，完成状态已再次检查' : '，可继续构造'}。`, true);
  } finally {
    if (state.candidate === candidate) state.candidate = null;
    if (state.worker !== candidate) terminateClient(candidate);
  }
  // Rule browsing is supplementary. A later lookup error cannot turn a
  // successfully committed restore into an apparently failed atomic restore.
  try { await searchRules(); }
  catch (error) { if (epoch === state.epoch) notice(`工作已恢复；规则列表暂未加载：${error.message}`); }
}

function setMode(mode) {
  state.mode = mode;
  $('construct-tab').setAttribute('aria-selected', String(mode === 'construct'));
  $('replay-tab').setAttribute('aria-selected', String(mode === 'replay'));
  $('construct-panel').hidden = mode !== 'construct';
  $('replay-panel').hidden = mode !== 'replay';
  clearNotice();
  renderCurrentView();
}

function renderCurrentView() {
  if (state.mode === 'replay' && state.replay) renderReplay();
  else if (state.mode === 'construct' && state.repair) renderView(state.repair.data.view, []);
  else renderView(state.mode === 'replay' && state.view ? { ...state.view, stack: [], successful_step_count: 0 } : state.view, state.mode === 'replay' ? [] : state.events);
}

function renderReplay() {
  const { view, events } = state.replay;
  const prefix = events.slice(0, state.position);
  const stack = [];
  for (const event of prefix) {
    stack.splice(stack.length - event.popped, event.popped);
    if (event.pushed) stack.push(event.result);
  }
  // These are snapshots of already checked core events, never a second verifier.
  renderView({ ...view, stack, successful_step_count: prefix.length, state: 'replay' }, prefix);
  $('replay-position').value = String(state.position);
  $('replay-progress').textContent = `${state.position} / ${events.length}`;
  $('replay-prev').disabled = state.position === 0;
  $('replay-next').disabled = state.position === events.length;
  for (const [index, button] of [...$('proof-labels').children].entries()) button.classList.toggle('current', index === state.position - 1);
}

$('dismiss').addEventListener('click', clearNotice);
$('load-builtin').addEventListener('click', () => task('读取示例库…', loadBuiltin));
$('files').addEventListener('change', () => {
  state.uploaded = [...$('files').files];
  $('entry').replaceChildren(...state.uploaded.map((file) => {
    const option = element('option', '', file.webkitRelativePath || file.name);
    option.value = file.webkitRelativePath || file.name;
    return option;
  }));
  renderControls();
});
$('load-upload').addEventListener('click', () => task('读取已选择的文件集合…', async () => {
  const epoch = state.epoch;
  if (state.uploaded.reduce((total, file) => total + file.size, 0) > 128 * 1024 * 1024) throw new Error('文件集合超过 128 MiB 限制。');
  const sources = [];
  const names = new Set();
  for (const file of state.uploaded) {
    const source_id = file.webkitRelativePath || file.name;
    if (names.has(source_id)) throw new Error(`重复源文件名：${source_id}。请使用唯一文件名。`);
    names.add(source_id);
    sources.push({ source_id, text: decodeSource(new Uint8Array(await file.arrayBuffer()), source_id) });
  }
  if (epoch !== state.epoch) return;
  await loadBundle({ entry: $('entry').value, sources });
}));
$('verify').addEventListener('click', () => task('按声明次序验证数据库…', async () => {
  const response = await request('verify', { database_id: state.db });
  renderReport(response);
  await refreshList();
  renderCurrentView();
}));
$('search').addEventListener('input', () => {
  state.theoremOffset = 0;
  renderTheorems();
});
$('theorems-prev').addEventListener('click', () => {
  state.theoremOffset = Math.max(0, state.theoremOffset - THEOREM_PAGE_SIZE);
  renderTheorems();
});
$('theorems-next').addEventListener('click', () => {
  state.theoremOffset += THEOREM_PAGE_SIZE;
  renderTheorems();
});
$('rules-form').addEventListener('submit', (event) => { event.preventDefault(); task('查找目标上下文中的可见规则…', () => searchRules()); });
$('rules-prev').addEventListener('click', () => task('读取上一页规则…', () => searchRules(Math.max(0, state.ruleOffset - RULE_PAGE_SIZE))));
$('rules-next').addEventListener('click', () => task('读取下一页规则…', () => searchRules(state.ruleOffset + RULE_PAGE_SIZE)));
$('apply-rule').addEventListener('click', () => { if (state.rule) apply(state.rule.label); });
$('preview-rule').addEventListener('click', () => task('在副本中检查这一步…', async () => {
  const label = state.rule.label;
  clearPreview();
  try {
    const response = await request('preview', { session_id: state.session, label });
    const output = $('preview-output');
    output.classList.remove('failed');
    output.append(element('strong', '', `${label}：当前栈可执行这一步`), element('p', '', '预览结果；应用后才更新当前栈。'), element('div', 'detail-label', '预计得到的表达式'), element('div', 'math', expression(response.data.event.result)), element('p', '', `预计弹出 ${response.data.event.popped} 项、推入 ${response.data.event.pushed} 项；预览后栈共 ${response.data.view.stack.length} 项。`));
    output.hidden = false;
  } catch (error) {
    if (!state.session) throw error;
    $('preview-output').classList.add('failed');
    $('preview-output').append(element('strong', '', `${label}：当前栈无法执行`), element('p', '', error.message), element('p', '', '当前栈和已确认动作均未改变。检查必要假设顺序、表达式和 $d 约束。'));
    $('preview-output').hidden = false;
  }
}));
$('new-goal-form').addEventListener('submit', (event) => {
  event.preventDefault();
  task('继承当前上下文并创建新目标…', async (epoch) => {
    const new_label = $('new-goal-label').value.trim();
    const goalText = $('new-goal-expression').value.trim();
    if (!new_label || !goalText) throw new Error('请填写新目标标签和目标表达式。');
    const client = state.worker, previousSession = state.session, previousDatabase = state.db;
    const previousRepair = state.repair?.data.repair_id;
    let created = null, prepared = null, committed = false;
    try {
      const response = await requestClient(client, 'create_goal', { database_id: previousDatabase, context_label: state.target.label, new_label, goal: goalText.split(/\s+/), include_report: true });
      created = response.data;
      const report = created.report;
      const counts = ['declaration_count', 'proof_count', 'verified_count', 'invalid_count', 'incomplete_count', 'not_checked_count'];
      if (!report || report.outcome !== 'incomplete' || report.complete !== false ||
          counts.some(key => !Number.isSafeInteger(report[key]) || report[key] < 0) ||
          report.incomplete_count !== 1 || report.invalid_count !== 0 || report.not_checked_count !== 0 ||
          report.proof_count !== report.verified_count + 1 || !Array.isArray(report.diagnostics) ||
          report.diagnostics.length !== 1 || report.diagnostics.some(item =>
            !item || item.code !== 'IncompleteProof' || typeof item.message !== 'string' || typeof item.source !== 'string' ||
            !['start', 'end', 'line', 'column'].every(key => Number.isSafeInteger(item[key])) ||
            item.start < 0 || item.end < item.start || item.line < 1 || item.column < 1)) {
        throw new Error('新目标返回了无效的验证报告。');
      }
      const listed = await readTheorems((op, fields) => requestClient(client, op, fields), created.database_id);
      const target = listed.data.theorems.find((theorem) => theorem.label === created.target_label);
      if (!target) throw new Error('新目标未出现在核心定理列表中，当前工作已保留。');
      prepared = await prepareTarget(client, created.database_id, target, epoch);
      requireCurrent(epoch, client);
      state.bundle = { entry: created.entry, sources: created.sources.map(({ source_id, text }) => ({ source_id, text })) };
      state.db = created.database_id;
      state.theorems = listed.data.theorems;
      commitTarget(target, prepared);
      committed = true;
      $('database-info').textContent = `${created.entry} · 继承上下文的新目标`;
      renderReport({ data: report, outcome: report.outcome, diagnostics: report.diagnostics });
      setMode('construct');
      await release(client, previousSession, previousDatabase, previousRepair);
      notice(`已创建 ${created.target_label}，继承活动假设及 $d 约束。目标当前未完成。`, true);
    } finally {
      if (created && !committed) await release(client, prepared?.session, created.database_id);
    }
  });
});
$('save-work').addEventListener('click', () => task('保存源文件与当前动作前缀…', async (epoch) => {
  const labels = state.repair?.labels || state.events.map(event => event.label);
  const saved = await createNotebook({ bundle: state.bundle, target_label: state.target.label,
    actions: labels.map(label => ({ operation: 'apply_label', label })),
    completed: state.repair ? state.repair.data.state === 'candidate' : state.view.state === 'complete' });
  if (epoch !== state.epoch) return;
  const text = JSON.stringify(saved);
  download(text, `${state.target.label}-work.json`, 'application/json');
  let message = '已生成工作文件，可在导入时重新验证和重放。';
  if (new TextEncoder().encode(text).length <= LOCAL_SAVE_LIMIT) {
    try { localStorage.setItem(LOCAL_SAVE_KEY, text); message += ' 本机上次保存也已更新，可刷新后恢复。'; }
    catch { message += ' 浏览器本机存储不可用；请保留下载文件。'; }
  } else message += ' 此文件超过 2 MiB，仅提供下载；本机上次保存未覆盖。';
  inspectLocalSave();
  notice(message, true);
}));
$('import-work').addEventListener('change', () => {
  const file = $('import-work').files[0];
  if (!file) return;
  task('在独立内核中验证并恢复工作…', async (epoch) => {
    try {
      if (file.size > FILE_SAVE_LIMIT) throw new Error('工作文件超过 128 MiB 限制。当前工作已保留。');
      const text = await file.text();
      if (epoch !== state.epoch) return;
      let document;
      try { document = JSON.parse(text); }
      catch { throw new Error('工作文件不是有效的 JSON。当前工作已保留。'); }
      await restoreWork(document, epoch);
    } finally { $('import-work').value = ''; }
  });
});
$('restore-last').addEventListener('click', () => task('重新验证本机上次保存…', async (epoch) => {
  const text = localStorage.getItem(LOCAL_SAVE_KEY);
  if (!text) { inspectLocalSave(); throw new Error('本机没有可恢复的保存文件。'); }
  if (new TextEncoder().encode(text).length > LOCAL_SAVE_LIMIT) throw new Error('本机保存超出 2 MiB 限制；请从工作文件导入。');
  await restoreWork(JSON.parse(text), epoch);
}));
$('apply-form').addEventListener('submit', (event) => { event.preventDefault(); apply($('label').value); });
$('construct-tab').addEventListener('click', () => setMode('construct'));
$('replay-tab').addEventListener('click', () => setMode('replay'));
$('restart').addEventListener('click', () => task('创建新的空栈会话…', () => selectTarget(state.target)));
$('rewind').addEventListener('click', () => task('重放成功动作前缀…', async () => {
  const successful_step_count = state.events.length - 1;
  const response = await request('rewind', { session_id: state.session, successful_step_count });
  state.events = state.events.slice(0, successful_step_count);
  state.view = response.data.view;
  clearPreview();
  renderCurrentView();
}));
$('finish').addEventListener('click', () => task('检查最终栈与目标是否一致…', async () => {
  const response = await request('finish', { session_id: state.session });
  state.view = response.data.view;
  clearPreview();
  renderCurrentView();
  notice('构造完成：最终栈与目标一致。现在可以下载普通 .mm 证明。', true);
}));
$('repair-mode').addEventListener('change', renderRepairSettings);
for (const index of [1, 2]) {
  $(`repair-path-${index}`).addEventListener('change', () => renderRepairBase(state.repair?.data, index));
}
function fillRepairCandidates(candidates) {
  for (const [index, slot] of [1, 2].entries()) {
    const candidate = candidates[index];
    if (candidate?.path_id) $(`repair-path-${slot}`).value = candidate.path_id;
    renderRepairBase(state.repair.data, slot);
    $(`repair-base-${slot}`).value = candidate?.base ?? 'current';
    $(`repair-labels-${slot}`).value = candidate?.labels.join(' ') ?? '';
  }
}

async function startRepair() {
  const labels = state.events.map(event => event.label);
  const mode = $('repair-mode').value;
  const response = await request('repair_start', {
    mode, database_id: state.db, target_label: state.target.label, initial_labels: labels,
    ...(mode === 'paired_search' ? {
      selection: $('repair-selection').value, path_limit: Number($('repair-path-limit').value),
    } : {}),
  });
  state.repair = startRepairHistory(response.data, labels);
  $('repair-overlap').checked = false;
  fillRepairCandidates([]);
  clearPreview();
  renderCurrentView();
}

$('repair-start').addEventListener('click', () => task('创建修复会话…', startRepair));
$('repair-plan').addEventListener('click', () => task('从当前目标生成证明候选…', async () => {
  if (!state.repair) await startRepair();
  const repair = state.repair;
  if (repair.data.state !== 'open') return;
  const { data } = await request('goal_plan', { repair_id: repair.data.repair_id });
  repair.planning = data;
  if (data.candidates.length) fillRepairCandidates(data.candidates);
  renderCurrentView();
}));
$('repair-close').addEventListener('click', () => task('关闭修复会话…', async () => {
  await request('repair_close', { repair_id: state.repair.data.repair_id });
  state.repair = null;
  renderCurrentView();
}));
$('repair-form').addEventListener('submit', event => {
  event.preventDefault();
  task('试执行本轮候选…', async () => {
    const previous = state.repair;
    const paired = previous.data.mode === 'paired_search';
    const proposals = [];
    for (const index of [1, 2]) {
      const text = $(`repair-labels-${index}`).value.trim();
      if (!text) {
        if (index === 1) throw new Error('请填写候选 1 的规则标签。');
        break;
      }
      proposals.push({
        base: $(`repair-base-${index}`).value, labels: text.split(/\s+/),
        ...(paired ? { path_id: $(`repair-path-${index}`).value } : {}),
      });
    }
    const recovery = paired && $('repair-overlap').checked && recoverOverlappingCandidates(proposals, previous.data.paths);
    const candidates = recovery ? [proposals[recovery.kept_index]] : proposals;
    const response = await request('repair_try', {
      repair_id: previous.data.repair_id, expected_round: previous.data.next_round, candidates,
    });
    $('repair-overlap').checked = false;
    state.repair = advanceRepairHistory(previous, response.data, candidates, recovery);
    if (previous.planning?.candidates.length) fillRepairCandidates([]);
    renderCurrentView();
  });
});
$('export').addEventListener('click', () => task('生成自足普通证明文件…', async () => {
  const new_label = $('export-label').value.trim();
  if (!new_label) throw new Error('请填写一个新的定理标签。');
  const response = state.repair
    ? await request('repair_export', { repair_id: state.repair.data.repair_id, new_label })
    : await request('export', { session_id: state.session, new_label });
  const filename = `${new_label}.mm`;
  const blob = download(response.data.text, filename, 'text/plain;charset=us-ascii');
  registerCCheckExport(blob, filename);
  notice('已生成下载文件。', true);
}));
$('run-replay').addEventListener('click', () => task('检查数据库原证明并生成回放…', async () => {
  const response = await request('replay', { database_id: state.db, target_label: state.target.label });
  state.replay = response.data;
  state.position = 0;
  $('replay-position').max = String(state.replay.events.length);
  $('replay-controls').hidden = false;
  $('proof-labels').replaceChildren(...state.replay.events.map((event, index) => {
    const button = element('button', '', event.label);
    button.type = 'button';
    button.title = `查看第 ${index + 1} 步：${event.label}`;
    button.addEventListener('click', () => { state.position = index + 1; renderReplay(); });
    return button;
  }));
  renderReplay();
}));
$('replay-position').addEventListener('input', () => { state.position = Number($('replay-position').value); renderReplay(); });
$('replay-prev').addEventListener('click', () => { if (state.position > 0) { state.position -= 1; renderReplay(); } });
$('replay-next').addEventListener('click', () => { if (state.position < state.replay.events.length) { state.position += 1; renderReplay(); } });
$('cancel').addEventListener('click', () => {
  invalidateWorker(new Error('已取消：活动及恢复工作线程已终止。显示的只是最后确认视图；请重新加载数据库或恢复保存文件。'));
  state.taskId += 1;
  state.busy = false;
  renderControls();
  $('activity').classList.remove('busy');
  $('activity').textContent = '已取消 · 原数据库与会话句柄已失效';
  notice('已终止活动及恢复工作线程。最后确认视图保留为只读；继续操作须重新加载数据库或恢复保存文件。', true);
});

inspectLocalSave();
renderControls();
task('读取 demo0 示例并启动原生核心…', loadBuiltin);
