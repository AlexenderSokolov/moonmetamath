import { isDeepStrictEqual } from 'node:util';
import { isTokenCount } from './ai-policy.mjs';

const contrasts = [
  ['evidence_at_one', 'progress_one', 'evidence_one'],
  ['evidence_at_two', 'progress_two', 'evidence_two'],
  ['retention_with_progress', 'progress_one', 'progress_two'],
  ['retention_with_evidence', 'evidence_one', 'evidence_two'],
  ['both_against_baseline', 'progress_one', 'evidence_two'],
];
const incomplete = new Set(['completion_unknown', 'transport_error', 'timeout', 'oracle_timeout', 'oracle_error', 'oracle_checker_error', 'oracle_not_available']);
export const completedForComparison = row => Boolean(row) && !incomplete.has(row.status);

export function distinctSecondaryAttempt(attempt, paths) {
  const [primary, alternative] = paths;
  return Boolean(alternative && attempt.path_id === alternative.path_id && attempt.attempted > 0 &&
    attempt.base_id != null && primary.current_base_id != null &&
    attempt.base_id !== primary.current_base_id && attempt.base_id !== primary.checkpoint_base_id);
}

function traceAlternativeLineage(row) {
  const alternatives = new Set();
  const heldDistinct = new Set();
  const continued = [];
  let alternative_completed = false;
  let alternative_c_valid = false;
  for (const round of row.rounds) {
    const paths = round.observation.paths ?? [];
    const [primary, second] = paths;
    const secondId = second?.path_id;
    const secondIsDistinct = Boolean(second && primary && second.current_base_id != null &&
      primary.current_base_id != null && second.current_base_id !== primary.current_base_id &&
      second.current_base_id !== primary.checkpoint_base_id);
    const attempts = round.result?.attempts ?? [];
    const next = new Set(alternatives);
    const nextHeld = new Set();
    const carryableHeld = new Set(heldDistinct);
    if (secondIsDistinct) carryableHeld.add(secondId);
    for (const [index, attempt] of attempts.entries()) {
      if (!attempt.attempted) continue;
      const directlyUsedSecond = secondId === attempt.path_id;
      const distinctBase = distinctSecondaryAttempt(attempt, paths);
      // A trial child's checkpoint is the very base used to create it, so
      // reaching either state still includes the credited alternative base.
      const isDescendant = alternatives.has(attempt.path_id);
      // An unexpanded held secondary path only owns its current base; its checkpoint
      // remains the pre-branch shared ancestor.
      const isHeldCurrent = heldDistinct.has(attempt.path_id) && attempt.base === 'current';
      if (!directlyUsedSecond && !isDescendant && !isHeldCurrent) continue;
      const selected = round.result.selected_candidate === index;
      const completed = selected && round.result.state === 'candidate';
      const c_valid = completed && row.c_status === 'valid';
      continued.push({ round: round.round, candidate: index, path_id: attempt.path_id, base: attempt.base,
        reached_from_second: directlyUsedSecond, distinct_base: distinctBase, selected, c_valid });
      if (distinctBase || isDescendant || isHeldCurrent) {
        if (attempt.result_path_id) next.add(attempt.result_path_id);
        if (distinctBase) carryableHeld.add(attempt.path_id);
        alternative_completed ||= completed;
        alternative_c_valid ||= c_valid;
      }
    }
    for (const path of round.result?.paths ?? []) {
      if (!path.retained_from_path_id) continue;
      if (next.has(path.retained_from_path_id)) {
        next.add(path.path_id);
      } else if (carryableHeld.has(path.retained_from_path_id)) {
        nextHeld.add(path.path_id);
      }
    }
    alternatives.clear();
    for (const id of next) alternatives.add(id);
    heldDistinct.clear();
    for (const id of nextHeld) heldDistinct.add(id);
  }
  return { continued, alternative_completed, alternative_c_valid };
}

function summarize(rows, rounds = rows.flatMap(row => row.rounds)) {
  const stats = {
    trials: rows.length, verified: 0, status_counts: {}, executor_calls: 0, replay_calls: 0,
    trial_elapsed_ms: 0, model_calls: 0, model_ms: 0, model_duration_count: 0,
    usage: Object.fromEntries(['input_tokens', 'cached_input_tokens', 'noncached_input_tokens', 'output_tokens', 'reasoning_output_tokens']
      .map(key => [key, { total: 0, reported: 0 }])),
    raw_submitted_two: 0, submitted_two: 0, executed_two: 0, executed_divergence: 0, comparable_evidence: 0,
    evidence_resolved: 0, repeated_failure: 0, ranking_flips: 0, retained_two: 0, tried_alternative_path: 0, completed_on_alternative: 0,
  };
  for (const row of rows) {
    stats.status_counts[row.status] = (stats.status_counts[row.status] ?? 0) + 1;
    stats.executor_calls += row.executor_calls;
    stats.replay_calls += row.replay_calls;
    stats.trial_elapsed_ms += row.elapsed_ms;
    if (traceAlternativeLineage(row).alternative_completed) stats.completed_on_alternative++;
  }
  stats.verified = stats.status_counts.verified ?? 0;
  for (const round of rounds) {
    if (round.dispatch_id) stats.model_calls++;
    if (round.raw_candidates === 2) stats.raw_submitted_two++;
    if (isTokenCount(round.duration_ms)) {
      stats.model_duration_count++;
      stats.model_ms += round.duration_ms;
    }
    const usage = { ...round.usage };
    if (isTokenCount(usage.input_tokens) && isTokenCount(usage.cached_input_tokens) && usage.cached_input_tokens <= usage.input_tokens) {
      usage.noncached_input_tokens = usage.input_tokens - usage.cached_input_tokens;
    }
    for (const [key, bucket] of Object.entries(stats.usage)) {
      if (!isTokenCount(usage[key])) continue;
      bucket.total += usage[key];
      bucket.reported++;
    }
    for (const key of ['submitted_two', 'executed_two', 'executed_divergence']) {
      if (round.divergence?.[key]) stats[key]++;
    }
    const evidence = round.result?.attempts.map(attempt => attempt.evidence) ?? [];
    if (evidence.some(value => ['resolved', 'repeated'].includes(value))) stats.comparable_evidence++;
    if (evidence.includes('resolved')) stats.evidence_resolved++;
    if (evidence.includes('repeated')) stats.repeated_failure++;
    if (round.ranking?.changed_choice) stats.ranking_flips++;
    if (round.result?.state === 'open' && round.result.paths.length === 2) stats.retained_two++;
    if (round.result?.attempts.some(attempt => distinctSecondaryAttempt(attempt, round.observation.paths))) {
      stats.tried_alternative_path++;
    }
  }
  return stats;
}

function moves(row, selectedOnly) {
  return row.rounds.flatMap(round => (round.result?.attempts ?? []).flatMap((attempt, index) => {
    if (selectedOnly && index !== round.result.selected_candidate) return [];
    const proposal = round.proposal.candidates[index];
    return proposal.labels.slice(0, attempt.attempted).map(label => ({ round: round.round, candidate: index,
      path: proposal.path_id, base: proposal.base, label }));
  }));
}

function firstDifference(left, right) {
  let index = 0;
  while (index < left.length && index < right.length && isDeepStrictEqual(left[index], right[index])) index++;
  if (index === left.length && index === right.length) return null;
  return { index, baseline: left[index] ?? null, treatment: right[index] ?? null };
}

function firstSelectionChange(left, right) {
  const index = left.rounds.findIndex((round, i) => {
    const other = right.rounds[i];
    return round.result && other?.result && isDeepStrictEqual(round.observation, other.observation) &&
      isDeepStrictEqual(round.proposal, other.proposal) && round.result.selected_candidate !== other.result.selected_candidate;
  });
  if (index < 0) return null;
  const a = left.rounds[index], b = right.rounds[index];
  return { round: a.round, baseline: a.result.selected_candidate, treatment: b.result.selected_candidate };
}

function firstRankingFlip(row) {
  const step = row.rounds.find(round => round.ranking?.changed_choice);
  if (!step) return null;
  const { progress_candidate, actual_candidate } = step.ranking;
  const reveal = index => index === null ? null : {
    ...step.proposal.candidates[index], evidence: step.result.attempts[index].evidence,
  };
  return { round: step.round, progress_candidate: reveal(progress_candidate), actual_candidate: reveal(actual_candidate) };
}

function witnessTrial(row) {
  const retried = [];
  const ranking = [];
  for (const round of row.rounds) {
    for (const trace of round.retry_attempts ?? []) {
      retried.push({ round: round.round, ...trace });
    }
    if (round.ranking?.changed_choice) {
      const { progress_candidate, actual_candidate } = round.ranking;
      ranking.push({ round: round.round, progress_candidate, actual_candidate });
    }
  }
  const { continued, alternative_c_valid } = traceAlternativeLineage(row);
  return { task_id: row.task_id, repeat: row.repeat, arm: row.arm, c_status: row.c_status,
    retried, ranking, continued, alternative_c_valid };
}

function compare(rows, comparisons) {
  const groups = new Map();
  for (const row of rows) {
    const key = `${row.task_id}:${row.repeat}`;
    if (!groups.has(key)) groups.set(key, {});
    groups.get(key)[row.arm] = row;
  }
  return [...groups.values()].flatMap(group => comparisons.map(([contrast, baseline, treatment]) => {
    const left = group[baseline], right = group[treatment];
    const a = left.status === 'verified', b = right.status === 'verified';
    const result = !completedForComparison(left) || !completedForComparison(right) ? 'incomplete_pair' :
      a === b ? (a ? 'both_verified' : 'neither_verified') : b ? 'treatment_win' : 'reverse_win';
    return { task_id: left.task_id, repeat: left.repeat, contrast, baseline, treatment, result,
      first_executed_difference: firstDifference(moves(left, false), moves(right, false)),
      first_selected_difference: firstDifference(moves(left, true), moves(right, true)),
      same_proposal_selection_change: firstSelectionChange(left, right),
      first_ranking_flip: { baseline: firstRankingFlip(left), treatment: firstRankingFlip(right) },
    };
  }));
}

function pairedTallies(pairs, comparisons) {
  return Object.fromEntries(comparisons.map(([contrast]) => {
    const selected = pairs.filter(pair => pair.contrast === contrast);
    const byTask = new Map();
    const counts = { treatment_win: 0, reverse_win: 0, both_verified: 0, neither_verified: 0, incomplete_pair: 0 };
    for (const pair of selected) {
      counts[pair.result]++;
      const task = byTask.get(pair.task_id) ?? { treatment_win: 0, reverse_win: 0, incomplete_pair: 0 };
      if (Object.hasOwn(task, pair.result)) task[pair.result]++;
      byTask.set(pair.task_id, task);
    }
    const repeated = [...byTask.entries()].filter(([, task]) => task.treatment_win >= 2 && !task.reverse_win && !task.incomplete_pair)
      .map(([task]) => task);
    return [contrast, { ...counts, repeated, stable: repeated.length >= 2 }];
  }));
}

function markdown(summary, rows, pairs, witnessTrials) {
  const lines = ['# MoonMetamath 成对求证评测', '',
    `共 ${rows.length} 个试验单元，组内计入 ${summary.accounted_model_calls} 次模型调用。原始运行占用 ${summary.source_model_dispatches} 个派发名额，其中 ${summary.source_dispatches_without_reply} 个没有完整回复凭据。复判新增调用为 ${summary.transport === 'rejudge' ? 0 : '不适用'}。`, '',
    '| 组别 | C 通过 | 计入调用 | 输入／缓存／非缓存／输出 token | 执行器／重放 | 模型毫秒 | 总毫秒 | 回复两条／合法两条／执行两条／到达分歧 | 可比证据／改排序 | 保留两条／使用次路径 |',
    '| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |'];
  const token = bucket => bucket.reported ? bucket.total : '—';
  const tokenLine = stats => ['input_tokens', 'cached_input_tokens', 'noncached_input_tokens', 'output_tokens']
    .map(key => token(stats[key])).join('／');
  for (const [arm, stats] of Object.entries(summary.arms)) {
    const usage = tokenLine(stats.usage);
    lines.push(`| ${arm} | ${stats.verified}/${stats.trials} | ${stats.model_calls} | ${usage} | ${stats.executor_calls}／${stats.replay_calls} | ${stats.model_duration_count ? stats.model_ms : '—'} | ${stats.trial_elapsed_ms} | ${stats.raw_submitted_two}／${stats.submitted_two}／${stats.executed_two}／${stats.executed_divergence} | ${stats.comparable_evidence}／${stats.ranking_flips} | ${stats.retained_two}／${stats.tried_alternative_path} |`);
  }
  lines.push('', `去重后的输入／缓存／非缓存／输出 token 为 ${tokenLine(summary.actual_model_usage)}。`,
    '', '| 比较 | 处理组独赢 | 对照组独赢 | 双通过 | 双未通过 | 缺失 | 重复收益定理 |', '| --- | ---: | ---: | ---: | ---: | ---: | --- |');
  for (const [name, counts] of Object.entries(summary.contrasts)) {
    lines.push(`| ${name} | ${counts.treatment_win} | ${counts.reverse_win} | ${counts.both_verified} | ${counts.neither_verified} | ${counts.incomplete_pair} | ${counts.repeated.join('、') || '—'} |`);
  }
  lines.push('', '| 定理 | 重复 | 组别 | 独立 C | 终止 | 输入／缓存／非缓存／输出 token | 执行器／重放 | 模型毫秒 | 总毫秒 |',
    '| --- | ---: | --- | --- | --- | ---: | ---: | ---: | ---: |');
  for (const row of rows) {
    const stats = summarize([row]);
    const usage = tokenLine(stats.usage);
    lines.push(`| ${row.task_id} | ${row.repeat} | ${row.arm} | ${row.c_status} | ${row.status} | ${usage} | ${row.executor_calls}／${row.replay_calls} | ${stats.model_duration_count ? stats.model_ms : '—'} | ${row.elapsed_ms} |`);
  }
  if (witnessTrials) {
    lines.push('', '| 定理 | 重复 | 组别 | 实际到达义务（轮、规则、结果） | 证据换选（进展 → 实际） | 次路径实际执行／入选 | 次路径独有基线及后代 C 有效 |',
      '| --- | ---: | --- | --- | --- | ---: | ---: |');
    for (const trial of witnessTrials) {
      const reached = trial.retried.filter(attempt => attempt.reached)
        .map(attempt => `${attempt.round} ${attempt.rule} ${attempt.outcome}`).join('、') || '—';
      const flips = trial.ranking.map(item => `${item.round} ${item.progress_candidate + 1} → ${item.actual_candidate + 1}`)
        .join('、') || '—';
      const used = trial.continued.filter(item => item.distinct_base);
      lines.push(`| ${trial.task_id} | ${trial.repeat} | ${trial.arm} | ${reached} | ${flips} | ${used.length}／${used.filter(item => item.selected).length} | ${trial.alternative_c_valid ? '是' : '否'} |`);
    }
  }
  if (summary.qualification) {
    const qualification = summary.qualification;
    lines.push('', `门槛判定为${qualification.passed ? '通过' : '未通过'}。`);
    if (Object.hasOwn(qualification, 'proof_successes')) {
      lines.push(`目标导向组 ${qualification.proof_successes}/8 通过 C，覆盖 ${qualification.passing_corpora.join('、') || '0 套语料'}。` +
        `目标导向组独赢 ${qualification.wins} 对，对照组独赢 ${qualification.losses} 对。`);
    } else {
      lines.push(`可比义务 ${qualification.comparable_tasks.length} 题，排序换选 ${qualification.ranking_flip_tasks.length} 题，` +
        `实际使用次路径 ${qualification.second_path_tasks.length} 题，C 通过 ${qualification.valid_candidates} 个组内单元。`);
    }
  }
  if (pairs.some(pair => pair.first_executed_difference || pair.first_selected_difference)) {
    const move = step => step ? `第 ${step.round} 轮 ${step.path}/${step.base} ${step.label}` : '—';
    const diff = pair => pair ? `${move(pair.baseline)} → ${move(pair.treatment)}` : '—';
    lines.push('', '| 定理 | 重复 | 比较 | 首处执行差异 | 首处选中差异 |', '| --- | ---: | --- | --- | --- |');
    for (const pair of pairs) {
      lines.push(`| ${pair.task_id} | ${pair.repeat} | ${pair.contrast} | ${diff(pair.first_executed_difference)} | ${diff(pair.first_selected_difference)} |`);
    }
  }
  lines.push('', '逐轮规则窗口、候选原样、证据复核、路径去留和独立 C 凭据见 `results.json` 与各试验目录。首处实际动作和选中动作差异见 `pairs.json`。', '');
  return lines.join('\n');
}

export function pairedReport(rows, armNames, transport, qualification) {
  const comparisons = armNames.includes('guided') ? [['guided_search', 'baseline', 'guided']] : contrasts;
  const pairs = compare(rows, comparisons);
  const allRounds = rows.flatMap(row => row.rounds);
  const witnessTrials = allRounds.some(round => round.observation.retry_requirement) ? rows.map(witnessTrial) : null;
  const unique = new Map(allRounds.filter(round => round.dispatch_id).map(round => [round.dispatch_id, round]));
  const summary = { transport, recorded_attempts: rows.length,
    accounted_model_calls: allRounds.filter(round => round.dispatch_id).length,
    source_model_dispatches: unique.size,
    source_dispatches_without_reply: [...unique.values()].filter(round => round.status === 'completion_unknown').length,
    current_model_dispatches: transport === 'rejudge' ? 0 : unique.size,
    actual_model_usage: summarize([], [...unique.values()]).usage,
    arms: Object.fromEntries(armNames.map(arm => [arm, summarize(rows.filter(row => row.arm === arm))])),
    contrasts: pairedTallies(pairs, comparisons),
    ...(qualification ? { qualification } : {}),
  };
  return { summary, pairs, witnessTrials, report: markdown(summary, rows, pairs, witnessTrials) };
}
