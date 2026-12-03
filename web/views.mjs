export const statusText = {
  verified: '已验证',
  not_checked: '未检查',
  invalid: '无效',
  incomplete: '未完成',
  valid: '验证通过',
  unsupported: '不支持',
  resource_limit: '达到资源限制',
  cancelled: '已取消',
};

export const expression = (tokens) => Array.isArray(tokens) ? tokens.join(' ') : '';

export function element(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

export function decodeSource(bytes, sourceId) {
  if (bytes.length > 64 * 1024 * 1024) throw new Error(`${sourceId} 超过单文件 64 MiB 限制。`);
  const invalid = bytes.findIndex((byte) => !((byte >= 32 && byte <= 126) || [9, 10, 12, 13].includes(byte)));
  if (invalid !== -1) throw new Error(`${sourceId} 在字节 ${invalid} 包含非 ASCII 字符或不支持的控制字符（BOM 也不允许）。`);
  return new TextDecoder('utf-8', { fatal: true }).decode(bytes);
}

export function matchingTheorems(theorems, rawQuery) {
  const query = String(rawQuery || '').trim().toLowerCase();
  if (!query) return theorems;
  return theorems.filter((theorem) =>
    theorem.label.toLowerCase().includes(query) || expression(theorem.goal).toLowerCase().includes(query));
}

export function replayStack(events, position) {
  const prefix = events.slice(0, position);
  const stack = [];
  for (const event of prefix) {
    stack.splice(stack.length - event.popped, event.popped);
    if (event.pushed) stack.push(event.result);
  }
  return { prefix, stack };
}

export function exportHint(mode, repair, view) {
  if (mode === 'replay') return '可从完成的构造或修复会话导出证明。';
  if (repair) {
    return repair.data.state === 'candidate'
      ? '原生候选已完成。导出可供独立 Metamath 检查。'
      : '修复得到原生候选后，可导出自足 .mm 文件。';
  }
  return view?.state === 'complete'
    ? '核心已确认构造完成。导出包含合法前缀与新标签；独立检查可在 CLI 运行。'
    : '手动构造完成并通过检查后，可导出自足 .mm 文件。';
}

export function renderRulesView($, state, { onSelectRule }) {
  $('rules-list').replaceChildren();
  for (const rule of state.rules) {
    const button = element('button', `rule-item${state.rule?.label === rule.label ? ' selected' : ''}`);
    button.type = 'button';
    button.setAttribute('aria-pressed', String(state.rule?.label === rule.label));
    button.append(element('code', '', rule.label), element('span', 'rule-kind', rule.kind), element('span', 'math', expression(rule.conclusion)));
    button.addEventListener('click', () => onSelectRule(rule));
    $('rules-list').append(button);
  }
  if (!state.rules.length) {
    $('rules-list').append(element('p', 'muted', state.db ? '没有匹配的可见规则。可减少搜索词或清空类型码。' : '选择目标后显示其可见规则。'));
  }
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
}

export function renderTheoremsView($, state, { pageSize, onSelectTheorem }) {
  $('theorem-count').textContent = String(state.theorems.length);
  const matches = matchingTheorems(state.theorems, $('search').value);
  state.theoremMatches = matches.length;
  const lastOffset = Math.max(0, Math.ceil(matches.length / pageSize) - 1) * pageSize;
  state.theoremOffset = Math.min(state.theoremOffset, lastOffset);
  const page = matches.slice(state.theoremOffset, state.theoremOffset + pageSize);
  const list = $('theorems');
  list.replaceChildren();
  for (const theorem of page) {
    const button = element('button', `theorem-item${state.target?.label === theorem.label ? ' selected' : ''}`);
    button.type = 'button';
    button.setAttribute('aria-pressed', String(state.target?.label === theorem.label));
    button.append(element('code', '', theorem.label), element('span', `theorem-status ${theorem.status}`, statusText[theorem.status] || theorem.status));
    button.addEventListener('click', () => onSelectTheorem(theorem));
    list.append(button);
  }
  if (!page.length) list.append(element('p', 'muted', state.theorems.length ? '没有匹配的定理。' : '数据库中没有 $p 定理。'));
  $('theorems-page').textContent = matches.length
    ? `${state.theoremOffset / pageSize + 1} / ${Math.ceil(matches.length / pageSize)} 页 · ${matches.length} 条`
    : '0 / 0 页 · 0 条';
}

export function renderProofView($, { target, mode, repair, view, events }, { onApplyHypothesis }) {
  $('target-label').textContent = target?.label || '选择一个定理';
  $('goal').textContent = expression(view?.goal || target?.goal) || '⊢ …';
  const targetStatus = target?.status;
  $('target-status').textContent = view?.state === 'complete' && mode === 'construct' ? '构造已完成' : statusText[targetStatus] || '未选择';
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
    button.addEventListener('click', () => onApplyHypothesis(hypothesis.label));
    $('hypotheses').append(button);
  }
  const stack = view?.stack || [];
  $('stack-count').textContent = String(stack.length);
  $('stack').replaceChildren();
  if (!stack.length) {
    const empty = element('div', 'empty-state');
    const icon = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    icon.setAttribute('viewBox', '0 0 36 36');
    icon.setAttribute('width', '32');
    icon.setAttribute('height', '32');
    icon.setAttribute('aria-hidden', 'true');
    const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    path.setAttribute('d', 'M7 13l11-5.5L29 13 18 18.5 7 13zm0 6.2l11 5.5 11-5.5M7 25.4l11 5.5 11-5.5');
    path.setAttribute('fill', 'none');
    path.setAttribute('stroke', 'currentColor');
    path.setAttribute('stroke-width', '1.6');
    path.setAttribute('stroke-linecap', 'round');
    path.setAttribute('stroke-linejoin', 'round');
    icon.append(path);
    empty.append(icon, element('strong', '', '栈为空'), element('p', '', '应用假设或断言后，表达式会出现在这里。'));
    $('stack').append(empty);
  } else {
    stack.forEach((tokens, index) => {
      const isTop = index === stack.length - 1;
      const row = element('div', isTop ? 'stack-row stack-top' : 'stack-row');
      row.append(element('span', 'index', String(index + 1).padStart(2, '0')), element('span', 'math', expression(tokens)));
      if (isTop) row.append(element('span', 'stack-top-tag', '栈顶'));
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
  $('history').replaceChildren(...events.map((item) => element('li', '', item.label)));
  $('export-hint').textContent = exportHint(mode, repair, view);
}

export function renderReportView($, response, { formatDiagnostics, onNotice }) {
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
  if (response.diagnostics?.length) onNotice(formatDiagnostics(response));
}

export function renderPreviewView($, label, { ok, response, errorMessage }) {
  const output = $('preview-output');
  output.replaceChildren();
  output.classList.toggle('failed', !ok);
  if (ok) {
    output.append(
      element('strong', '', `${label}：当前栈可执行这一步`),
      element('p', '', '预览结果；应用后才更新当前栈。'),
      element('div', 'detail-label', '预计得到的表达式'),
      element('div', 'math', expression(response.data.event.result)),
      element('p', '', `预计弹出 ${response.data.event.popped} 项、推入 ${response.data.event.pushed} 项；预览后栈共 ${response.data.view.stack.length} 项。`),
    );
  } else {
    output.append(
      element('strong', '', `${label}：当前栈无法执行`),
      element('p', '', errorMessage),
      element('p', '', '当前栈和已确认动作均未改变。检查必要假设顺序、表达式和 $d 约束。'),
    );
  }
  output.hidden = false;
}
