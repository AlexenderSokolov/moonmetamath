const baseName = { current: '当前栈', checkpoint: '回退后的栈' };
const attemptName = {
  candidate: '得到完整候选',
  incomplete: '尚未完成',
  failed: '规则失败',
  resource_limit: '达到资源限制',
  work_limit: '执行额度不足',
  skipped: '未执行',
  replay_failed: '回退重放失败',
};
const skipExplanation = {
  work_limit: '剩余额度不足以完成重放并至少试一步',
  round_stopped: '本轮已提前结束',
};
const finishExplanation = {
  EmptyFinalStack: '证明栈为空',
  ExtraFinalStack: '证明栈仍有多项',
  GoalMismatch: '栈顶表达式与目标不一致',
};
const evidenceName = {
  resolved: '已核验同一失败义务通过',
  repeated: '同一失败义务再次失败',
  other_failure: '复核时出现其他失败',
  different_instance: '遇到不同实例',
  not_attempted: '未重试原失败义务',
  unavailable: '无可比的失败证据',
};

function requireHistory(labels, length) {
  if (!labels || labels.length !== length) {
    throw new Error('内核返回的证明步数与已选标签不一致，请关闭修复后重试。');
  }
  return labels;
}

function applyHistory(labels, checkpoint, candidate, applied) {
  if (!labels || !candidate || !Number.isInteger(applied) || applied < 0 || applied > candidate.labels.length ||
      (candidate.base === 'checkpoint' && (!Number.isInteger(checkpoint) || checkpoint < 0 || checkpoint > labels.length))) {
    throw new Error('内核返回的候选选择无效，请关闭修复后重试。');
  }
  const prefix = candidate.base === 'checkpoint' ? labels.slice(0, checkpoint) : labels;
  return [...prefix, ...candidate.labels.slice(0, applied)];
}

export function startRepairHistory(data, labels) {
  requireHistory(labels, data.view.successful_step_count);
  const pathLabels = new Map();
  if (data.mode === 'paired_search') pathLabels.set(data.paths[0].path_id, labels);
  return { data, labels, pathLabels, reasons: [] };
}

export function advanceRepairHistory(previous, data, candidates, recovery) {
  if (data.mode !== 'paired_search') {
    const index = data.selected_candidate;
    const labels = index === null ? previous.labels :
      applyHistory(previous.labels, previous.data.checkpoint, candidates[index], data.attempts[index]?.applied);
    const execution = data.attempts.map((attempt, index) => ({
      submitted: candidates[index].labels,
      labels: candidates[index].labels.slice(0, attempt.attempted),
    }));
    return { ...startRepairHistory(data, labels), execution };
  }
  const pathsBefore = new Map(previous.data.paths.map(path => [path.path_id, path]));
  const [primary, alternate] = previous.data.paths;
  const primaryBases = [primary.current_base_id, primary.checkpoint_base_id];
  const execution = [];
  const candidatesById = new Map();
  for (const [index, attempt] of data.attempts.entries()) {
    const candidate = candidates[index];
    const parent = pathsBefore.get(attempt.path_id);
    if (!parent || candidate?.path_id !== attempt.path_id || candidate.base !== attempt.base ||
        !Number.isInteger(attempt.attempted) || attempt.attempted < 0 || attempt.attempted > candidate.labels.length) {
      throw new Error('内核返回的候选路径无效，请关闭修复后重试。');
    }
    execution.push({
      submitted: candidate.labels,
      labels: candidate.labels.slice(0, attempt.attempted),
      alternateUsed: attempt.attempted > 0 && attempt.path_id === alternate?.path_id &&
        attempt.base_id != null && !primaryBases.includes(attempt.base_id),
    });
    if (attempt.result_path_id) {
      candidatesById.set(attempt.result_path_id,
        applyHistory(previous.pathLabels.get(attempt.path_id), parent.checkpoint, candidate, attempt.applied));
    }
  }
  const pathLabels = new Map(data.paths.map(path => {
    const labels = candidatesById.get(path.path_id) ?? previous.pathLabels.get(path.retained_from_path_id);
    return [path.path_id, requireHistory(labels, path.successful_step_count)];
  }));
  const reasons = data.attempts.map(attempt => {
    if (pathLabels.has(attempt.result_path_id)) return `保留为路径 ${attempt.result_path_id}`;
    if (attempt.skip_reason) return null;
    if (!attempt.result_path_id) {
      const held = data.paths.find(path => path.retained_from_path_id === attempt.path_id);
      return held ? `原路径保留为 ${held.path_id}` : '本次未产生可保留的路径';
    }
    if (data.state === 'candidate') {
      return attempt.status === 'candidate' ? '已采用提交顺序更靠前的完成候选' : '已采用完成候选';
    }
    const labels = candidatesById.get(attempt.result_path_id);
    const duplicate = [...pathLabels.values()].some(retained =>
      retained.length === labels.length && retained.every((label, index) => label === labels[index]));
    return duplicate ? '成功前缀与已保留路径相同' : `已按排序保留 ${data.path_limit} 条路径`;
  });
  const labels = requireHistory(pathLabels.get(data.paths[0].path_id), data.view.successful_step_count);
  return { data, labels, pathLabels, reasons, execution, recovery };
}

const get = id => document.getElementById(id);

function add(parent, tag, text, className) {
  const element = document.createElement(tag);
  element.textContent = text;
  if (className) element.className = className;
  parent.append(element);
  return element;
}

function showTokens(value) {
  const text = value.tokens.join(' ');
  return value.truncated
    ? `${text}${text ? ' ' : ''}…（原有 ${value.token_count} 个 token）` : text || 'ε';
}

function renderStack(element, summary, empty) {
  element.replaceChildren();
  if (!summary?.depth) {
    add(element, 'p', summary ? '空栈' : empty, 'muted');
    return;
  }
  add(element, 'p', `共 ${summary.depth} 项${summary.truncated ? '，摘要已截断' : ''}`, 'muted');
  for (const [index, entry] of summary.entries.entries()) {
    add(element, 'p', `${summary.start_index + index + 1}. ${showTokens(entry)}`, 'math');
  }
}

function renderFailure(element, failure) {
  const location = Number.isInteger(failure.action_index)
    ? `第 ${failure.action_index + 1} 个标签 ${failure.rule}` : failure.message;
  add(element, 'p', [failure.code, location].filter(Boolean).join(' · '));
  if (failure.message && failure.message !== location) add(element, 'p', failure.message);
  const detail = failure.witness;
  if (!detail) return;
  if (Number.isInteger(detail.stack_index)) add(element, 'p', `失败时的栈位 ${detail.stack_index + 1}`);
  if (detail.hypothesis) add(element, 'p', `必需假设 ${detail.hypothesis}`);
  if (detail.expected) add(element, 'p', `期望 ${showTokens(detail.expected)}`, 'math');
  if (detail.actual) add(element, 'p', `实际 ${showTokens(detail.actual)}`, 'math');
  if (Number.isInteger(detail.required_stack_depth)) {
    add(element, 'p', `需要栈深 ${detail.required_stack_depth}，实际 ${detail.actual_stack_depth}`);
  }
  if (detail.reason) add(element, 'p', detail.reason);
}

function finishDescription(code) {
  return finishExplanation[code] ? `${finishExplanation[code]}（${code}）` : code;
}

function renderPlanning(plan, { disabled = false, open = false, onInspectRule, onAppendRule } = {}) {
  const holder = get('repair-planning');
  const wasOpen = holder.querySelector('details')?.open ?? false;
  holder.replaceChildren();
  holder.hidden = !plan;
  if (!plan) return;
  add(holder, 'p', plan.candidates.length
    ? `已填入 ${plan.candidates.length} 条候选。可编辑后试执行。`
    : '本轮规划未找到候选。可以继续手动输入标签。');
  add(holder, 'p', [
    `查看 ${plan.inspected_rules} 条规则，展开 ${plan.expanded_goals} 个子目标`,
    finishDescription(plan.finish_reason),
  ].filter(Boolean).join(' · '), 'muted');
  if (plan.subgoals.length) {
    const details = add(holder, 'details', '');
    details.open = wasOpen;
    add(details, 'summary', '规划涉及的规则与必要前提');
    for (const hint of plan.subgoals) {
      if (onInspectRule || (onAppendRule && open)) {
        const row = add(details, 'div', '', 'repair-subgoal-row');
        if (onInspectRule) {
          const button = add(row, 'button', hint.rule, 'button quiet small math repair-subgoal-rule');
          button.type = 'button';
          button.disabled = disabled;
          button.title = `在规则栏查找 ${hint.rule}`;
          button.addEventListener('click', () => onInspectRule(hint.rule));
        } else {
          add(row, 'p', hint.rule, 'math');
        }
        if (onAppendRule && open) {
          const append = add(row, 'button', '加入候选 1', 'button secondary small repair-subgoal-append');
          append.type = 'button';
          append.disabled = disabled;
          append.title = `将 ${hint.rule} 追加到候选 1`;
          append.addEventListener('click', () => onAppendRule(hint.rule));
        }
      } else {
        add(details, 'p', hint.rule, 'math');
      }
      for (const premise of hint.premises) add(details, 'p', premise.join(' '), 'math');
    }
  }
}

export function renderRepairSettings() {
  get('repair-paired-options').hidden = get('repair-mode').value !== 'paired_search';
}

export function renderRepairBase(repair, index) {
  const base = get(`repair-base-${index}`);
  const path = repair?.mode === 'paired_search'
    ? repair.paths.find(path => path.path_id === get(`repair-path-${index}`).value) : repair;
  base.options[1].disabled = !Number.isInteger(path?.checkpoint);
  if (base.options[1].disabled) base.value = 'current';
}

function renderPaths(repair, pathLabels) {
  const holder = get('repair-paths');
  holder.replaceChildren();
  for (const [index, path] of repair.paths.entries()) {
    const article = add(holder, 'article', '', 'repair-path');
    article.dataset.repairPath = path.path_id;
    add(article, 'h4', `路径 ${path.path_id}${index === 0 ? ' · 当前采用' : ' · 后备'}`);
    add(article, 'p', [
      `${path.successful_step_count} 个成功步骤`,
      path.retained_from_path_id ? `沿用 ${path.retained_from_path_id}` : null,
      finishDescription(path.finish_reason),
    ].filter(Boolean).join(' · '), 'muted');
    const stacks = add(article, 'div', '', 'repair-columns');
    for (const [heading, summary] of [['当前栈', path.current_stack], ['回退后的栈', path.checkpoint_stack]]) {
      const section = add(stacks, 'div', '');
      add(section, 'h4', heading);
      const stack = add(section, 'div', '');
      renderStack(stack, summary, '本轮暂无检查点');
    }
    if (path.failure) {
      const detail = add(article, 'details', '');
      add(detail, 'summary', `最近失败 · ${baseName[path.failure_base] ?? ''} · ${path.failure.code}`);
      renderFailure(detail, path.failure);
    }
    if (pathLabels?.has(path.path_id)) {
      const history = add(article, 'details', '');
      add(history, 'summary', '已确认的动作');
      add(history, 'p', pathLabels.get(path.path_id).join(' ') || '暂无动作', 'math');
    }
  }
}

export function renderRepair(repair, disabled, history, actions = {}) {
  get('repair-start').hidden = !!repair;
  get('repair-start').disabled = disabled;
  get('repair-close').hidden = !repair;
  get('repair-close').disabled = disabled;
  get('repair-work').hidden = !repair;
  get('repair-settings').hidden = !!repair;
  for (const id of ['repair-mode', 'repair-selection', 'repair-path-limit']) get(id).disabled = disabled;
  renderRepairSettings();
  const open = !!repair && repair.state === 'open';
  const paired = repair?.mode === 'paired_search';
  get('repair-plan').disabled = disabled || (!!repair && !open);
  renderPlanning(history?.planning, { disabled, open, ...actions });
  get('repair-overlap-field').hidden = !paired || !open;
  get('repair-overlap').disabled = disabled || !paired || !open;
  for (const i of [1, 2]) {
    get(`repair-path-field-${i}`).hidden = !paired;
    const path = get(`repair-path-${i}`);
    path.disabled = disabled || !open;
    const prior = path.value;
    path.replaceChildren(...(paired ? repair.paths.map(item => {
      const choice = document.createElement('option');
      choice.value = item.path_id;
      choice.textContent = `${item.path_id} · ${item.successful_step_count} 步`;
      return choice;
    }) : []));
    if (paired) path.value = repair.paths.some(item => item.path_id === prior)
      ? prior : (repair.paths[i - 1] ?? repair.paths[0]).path_id;
    const base = get(`repair-base-${i}`);
    base.disabled = disabled || !open;
    renderRepairBase(repair, i);
    get(`repair-labels-${i}`).disabled = disabled || !open;
  }
  get('repair-submit').disabled = disabled || !open;
  get('repair-stacks').hidden = paired;
  get('repair-paths').hidden = !paired;
  if (!repair) return;
  const status = {
    open: `待执行第 ${repair.next_round} / ${repair.round_limit} 轮`,
    candidate: '已得到原生候选，可导出或保存',
    exhausted: `修复已停止（${repair.stop_reason}）`,
  };
  get('repair-status').textContent = [
    status[repair.state], `已确认 ${repair.view.successful_step_count} 步`,
    `已用 ${repair.work_used} / ${repair.work_limit} 次执行`,
    paired ? `保留 ${repair.paths.length} / ${repair.path_limit} 条路径` : finishDescription(repair.finish_reason),
    history?.recovery ? `本轮仅提交原候选 ${history.recovery.kept_index + 1}` : null,
  ].filter(Boolean).join(' · ');
  if (paired) renderPaths(repair, history?.pathLabels);
  else {
    renderStack(get('repair-current-stack'), repair.current_stack, '当前栈不可用');
    renderStack(get('repair-checkpoint-stack'), repair.checkpoint_stack, '本轮暂无检查点');
  }
  const attempts = get('repair-attempts');
  attempts.replaceChildren();
  for (const [index, attempt] of repair.attempts.entries()) {
    const selected = index === repair.selected_candidate;
    const li = add(attempts, 'li', '', selected ? 'selected' : '');
    li.dataset.status = attempt.status;
    const path = paired ? ` · 路径 ${attempt.path_id}` : '';
    const number = history?.recovery ? history.recovery.kept_index + 1 : index + 1;
    add(li, 'strong', `候选 ${number}${path} · ${baseName[attempt.base]} · ${attemptName[attempt.status]}${selected ? ' · 已选中' : ''}`);
    add(li, 'p', `执行 ${attempt.attempted} 次，成功 ${attempt.applied} 步，回退重放 ${attempt.replay_calls} 次`, 'muted');
    const execution = history?.execution?.[index];
    if (execution?.alternateUsed) {
      add(li, 'p', selected && attempt.status === 'candidate' ? '从后备路径的独有基线完成' : '已从后备路径的独有基线续证');
    }
    if (execution) {
      const actions = add(li, 'details', '');
      add(actions, 'summary', '提交与实际执行的标签');
      if (execution.labels.length) add(actions, 'p', `实际执行　${execution.labels.join(' ')}`, 'math');
      if (execution.labels.length < execution.submitted.length) {
        add(actions, 'p', `完整提交　${execution.submitted.join(' ')}`, 'math');
      }
    }
    if (skipExplanation[attempt.skip_reason]) add(li, 'p', skipExplanation[attempt.skip_reason]);
    if (attempt.finish_reason) add(li, 'p', finishDescription(attempt.finish_reason));
    if (paired && evidenceName[attempt.evidence]) {
      add(li, 'p', [evidenceName[attempt.evidence], attempt.evidence_rule].filter(Boolean).join(' · '));
    }
    if (history?.reasons[index]) add(li, 'p', history.reasons[index]);
    if (attempt.failure) renderFailure(li, attempt.failure);
  }
}
