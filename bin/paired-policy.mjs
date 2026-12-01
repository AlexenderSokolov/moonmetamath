import { coreClient } from './host.mjs';
import { openRepairTask } from './repair-experiment.mjs';
import { LIMITS, observe, observeRepair, stackPreview, validateRepairResponse } from './ai-policy.mjs';
import { availableActive, retrieveRules } from './proof-solve.mjs';

const maxStateBytes = 32 * 1024;
const candidateFields = {
  type: 'object', additionalProperties: false, required: ['path_id', 'base', 'labels'],
  properties: {
    path_id: { type: 'string' },
    base: { type: 'string', enum: ['current', 'checkpoint'] },
    labels: { type: 'array', minItems: 1, maxItems: 64, items: { type: 'string' } },
  },
};

export const PAIRED_INSTRUCTIONS = [
  'Build a proof of the supplied Metamath goal. Use only available_rules.',
  'Floating hypotheses bind variables. Essential hypotheses must match substituted stack entries.',
  'An assertion consumes its mandatory hypotheses in order. Finish with exactly one expression equal to goal.',
  'Return two distinct executable plans in preference order. Specify first_candidate and second_candidate.',
  'For each plan choose a listed path_id and one of that path’s available_bases.',
  'Advance each plan with at least one label. Both plans together may use at most 64 labels.',
  'Explore genuinely different proof steps. On the same base one plan must not be a prefix of the other.',
  'If two paths are promising you may extend each separately. Stack entries are ordered bottom to top.',
  'previous_attempts contains only executed labels. Failures apply to their own path and base.',
  'Do not request tools, source files, original proofs or any other operation.',
].join(' ');

export const PAIRED_RESPONSE_SCHEMA = Object.freeze({
  type: 'object', additionalProperties: false, required: ['first_candidate', 'second_candidate'],
  properties: { first_candidate: candidateFields, second_candidate: candidateFields },
});

export const FOCUSED_WITNESS_POLICY = 'focused-v1';
export const FOCUSED_WITNESS_INSTRUCTIONS = PAIRED_INSTRUCTIONS + [
  ' If retry_requirement is present, follow this slot order regardless of your preference.',
  ' Use first_candidate to explore a different proof route without the named rule.',
  ' A relevant legal prefix is sufficient for the exploration candidate.',
  ' Use second_candidate on the named path to prepare the required operands and execute retry_requirement.rule exactly.',
  ' Prefer a checkpoint when it allows rebuilding the invalid operands. The stack is bottom to top, and you cannot discard individual entries.',
  ' Use the rule definition, the failure and the chosen base stack to check the mandatory hypothesis order before proposing labels.',
  ' Extend a valid reuse of that rule towards the goal if there is room. Include operands before the rule, not bare retries with an unchanged invalid suffix.',
  ' If retry_requirement is absent, continue a retained path towards the goal. Consider each current stack before paying to replay its checkpoint.',
].join('');

export const GUIDED_INSTRUCTIONS = PAIRED_INSTRUCTIONS +
  ' Choose submit with two candidates and empty request_rules, or request_rules with null candidates and up to eight exact labels. ' +
  'A lookup consumes this call. Only submit labels present in the current available_rules. ' +
  'goal_options lists possible rules and instantiated prerequisites. Use these to derive the mandatory hypotheses in order.';

export const GUIDED_RESPONSE_SCHEMA = Object.freeze({
  type: 'object', additionalProperties: false,
  required: ['action', 'first_candidate', 'second_candidate', 'request_rules'],
  properties: {
    action: { type: 'string', enum: ['submit', 'request_rules'] },
    first_candidate: { anyOf: [candidateFields, { type: 'null' }] },
    second_candidate: { anyOf: [candidateFields, { type: 'null' }] },
    request_rules: { type: 'array', maxItems: 8, items: { type: 'string' } },
  },
});

export function validateGuidedResponse(value, observation, options) {
  if (!value || Object.keys(value).length !== 4 || !Object.hasOwn(value, 'first_candidate') ||
      !Object.hasOwn(value, 'second_candidate') || !Array.isArray(value.request_rules)) {
    throw new Error('Invalid guided action');
  }
  if (value.action === 'submit' && !value.request_rules.length) {
    const { first_candidate, second_candidate } = value;
    return validatePairedResponse({ first_candidate, second_candidate }, observation, options);
  }
  if (value.action === 'request_rules' && value.first_candidate === null && value.second_candidate === null &&
      value.request_rules.length >= 1 && value.request_rules.length <= 8 &&
      value.request_rules.every(label => typeof label === 'string' && /^[A-Za-z0-9_.-]{1,256}$/.test(label)) &&
      new Set(value.request_rules).size === value.request_rules.length) {
    return { request_rules: [...value.request_rules] };
  }
  throw new Error('Expected either a paired submission or bounded exact labels');
}

function differentStep(left, right) {
  for (let index = 0; index < Math.min(left.length, right.length); index++) {
    if (left[index] !== right[index]) return index;
  }
  return -1;
}

function sameBase(first, second, paths = []) {
  const alias = candidate => paths.find(path => path.path_id === candidate.path_id)?.[`${candidate.base}_base_id`];
  const firstAlias = alias(first);
  const secondAlias = alias(second);
  return firstAlias != null && secondAlias != null ? firstAlias === secondAlias :
    first.path_id === second.path_id && first.base === second.base;
}

export function validatePairedResponse(value, observation, { recoverOverlap } = {}) {
  if (!value || Object.keys(value).length !== 2 || !value.first_candidate || !value.second_candidate) {
    throw new Error('Expected two named candidates');
  }
  const candidates = [value.first_candidate, value.second_candidate].map(candidate => {
    if (Object.keys(candidate).length !== 3 || !Object.hasOwn(candidate, 'path_id')) {
      throw new Error('Invalid paired candidate');
    }
    const { path_id, base, labels } = candidate;
    const path = observation.paths.find(item => item.path_id === path_id);
    if (!path) throw new Error('Unavailable proof path');
    const proposal = validateRepairResponse({ base, labels }, { ...observation, available_bases: path.available_bases });
    if (!proposal.labels.length) throw new Error('Empty paired candidate');
    return { path_id, ...proposal };
  });
  const [first, second] = candidates;
  if (first.labels.length + second.labels.length > LIMITS.max_actions_per_call) {
    throw new Error('Paired label budget exceeded');
  }
  const recovery = recoverOverlap?.(candidates);
  if (recovery) return { candidates: [candidates[recovery.kept_index]], recovery };
  if (sameBase(first, second, observation.paths) && differentStep(first.labels, second.labels) < 0) {
    throw new Error('Same-base candidates need a different action before either ends');
  }
  return { candidates };
}

export function pairedDivergence(candidates, state) {
  if (candidates.length !== 2) return { submitted_two: false, executed_two: false, executed_divergence: false };
  const [first, second] = candidates;
  const [left, right] = state.attempts ?? [];
  const index = differentStep(first.labels, second.labels);
  const separateBases = left?.base_id != null && right?.base_id != null
    ? left.base_id !== right.base_id
    : !sameBase(first, second, state.paths);
  const executed = left?.attempted > 0 && right?.attempted > 0;
  return {
    submitted_two: true, executed_two: executed,
    executed_divergence: executed && (separateBases || (index >= 0 && left.attempted > index && right.attempted > index)),
    first_difference: separateBases ? { first_base: [first.path_id, first.base], second_base: [second.path_id, second.base] }
      : index < 0 ? null : { action_index: index, first_label: first.labels[index], second_label: second.labels[index] },
  };
}

function limitedState(paths, previous_attempts, retry_requirement) {
  const state = { paths, previous_attempts };
  const size = () => Buffer.byteLength(JSON.stringify({ ...state, retry_requirement }));
  const stacks = paths.flatMap(path => [path.current_stack, path.checkpoint_stack]).filter(Boolean);
  let nextStack = 0;
  while (size() > maxStateBytes && stacks.some(stack => stack.entries.length)) {
    const stack = stacks[nextStack % stacks.length];
    nextStack++;
    if (stack.entries.length) {
      stack.entries.shift();
      stack.start_index++;
      stack.truncated = true;
    }
  }
  if (size() > maxStateBytes) {
    // Byte-heavy witnesses can exceed the joint limit even without stack previews.
    for (const attempt of [...previous_attempts, ...paths]) {
      if (attempt.failure) {
        const { code, rule, action_index } = attempt.failure;
        attempt.failure = { code, rule, action_index, truncated: true };
      }
      if (attempt.executed_labels?.length > 8) {
        attempt.executed_labels = attempt.executed_labels.slice(0, 8);
        attempt.labels_truncated = true;
      }
      if (size() <= maxStateBytes) break;
    }
  }
  if (size() > maxStateBytes) throw new Error('Paired feedback exceeds its byte budget');
  return state;
}

export function addWitnessRetryRequirement(observation) {
  const [path] = observation.paths;
  const { rule, code } = path?.failure ?? {};
  if (observation.paths.length !== 1 || typeof rule !== 'string' || typeof code !== 'string' ||
      !observation.available_rules.some(entry => entry.label === rule)) {
    throw new Error('Expected one visible seeded witness rule');
  }
  const retry_requirement = { path_id: path.path_id, rule, code };
  const state = limitedState(structuredClone(observation.paths), structuredClone(observation.previous_attempts), retry_requirement);
  return { ...observation, ...state, retry_requirement };
}

export function validateFocusedWitnessResponse(value, observation) {
  const proposal = validatePairedResponse(value, observation);
  const retry = observation.retry_requirement;
  if (retry) {
    const [exploration, focused] = proposal.candidates;
    if (focused.path_id !== retry.path_id || !focused.labels.includes(retry.rule) ||
        exploration.labels.includes(retry.rule)) {
      throw new Error(`The second candidate must retry ${retry.rule} on ${retry.path_id}. The first candidate must explore a different rule.`);
    }
  }
  return proposal;
}

function safeFailure(view, failure) {
  return observeRepair({ view, failure }, {}, { evidence: true, rollback: false }).feedback[0] ?? null;
}

export function observePaired(state, rules, previous) {
  const common = observe({ ...state.view, stack: [] }, { rules });
  const paths = state.paths.map(path => ({
    path_id: path.path_id,
    available_bases: path.checkpoint_stack ? ['current', 'checkpoint'] : ['current'],
    successful_step_count: path.successful_step_count ?? path.view?.successful_step_count,
    current_stack: stackPreview(path.current_stack),
    checkpoint_stack: path.checkpoint_stack ? stackPreview(path.checkpoint_stack) : null,
    finish_reason: path.finish_reason,
    failure: safeFailure(state.view, path.failure),
    ...(['current', 'checkpoint'].includes(path.failure_base) ? { failure_base: path.failure_base } : {}),
    ...(path.current_base_id != null && (state.paths.length > 1 || path.checkpoint_base_id != null)
      ? { current_base_id: path.current_base_id, checkpoint_base_id: path.checkpoint_base_id } : {}),
  }));
  const attempts = state.attempts.map((attempt, index) => {
    const candidate = previous[index];
    if (!candidate || candidate.path_id !== attempt.path_id || candidate.base !== attempt.base ||
        !Number.isInteger(attempt.attempted) || attempt.attempted < 0 || attempt.attempted > candidate.labels.length) {
      throw new Error('Paired attempt does not match submitted candidate');
    }
    const executed = candidate.labels.slice(0, attempt.attempted);
    const preview = executed.map(label => Buffer.byteLength(label) <= 256 ? label : null);
    return {
      path_id: attempt.path_id, base: attempt.base, result_path_id: attempt.result_path_id,
      status: attempt.status, executed_labels: preview,
      ...(preview.includes(null) ? { labels_truncated: true } : {}),
      failure: safeFailure(state.view, attempt.failure),
    };
  });
  // Keep the single-root fields for the diagnostic legacy prompt on the same observation.
  return { ...common, available_bases: paths[0]?.available_bases ?? [], candidate_limit: 2,
    ...limitedState(paths, attempts) };
}

export async function openPairedSolve({ request, bundle, target, selection, pathLimit, exportLabel, initialLabels = [],
  guided = false, legacyWindow = false }) {
  const opened = await openRepairTask(request ?? await coreClient(), { bundle, target_label: target, initial_labels: initialLabels }, {
    paired: { selection, path_limit: pathLimit }, collectRules: false, exportLabel,
  });
  const visibleRules = (await opened.rulesPage({ limit: 0 })).total;
  return { ...opened, exportLabel, visibleRules, async observe(state, previousCandidates = [], previousRules = [], requestedLabels = [], suppliedPlan, profileLabels = []) {
    const used = new Set(previousCandidates.flatMap((candidate, index) =>
      candidate.labels.slice(0, state.attempts[index].attempted)));
    const plan = guided ? suppliedPlan ?? await opened.plan() : null;
    const subgoals = new Map();
    for (const { premises } of plan?.subgoals ?? []) {
      for (const expression of premises) subgoals.set(JSON.stringify(expression), expression);
    }
    const { rules, windows, bytes, excluded_active, excluded_requests } = await retrieveRules(opened, state,
      previousRules.filter(rule => used.has(rule.label)), {
        legacyWindow, requestedLabels, profileLabels, hints: plan?.subgoals.map(hint => hint.rule), subgoals: [...subgoals.values()],
      });
    const observation = observePaired({ ...state, view: legacyWindow ? state.view : availableActive(state.view, rules) },
      rules, previousCandidates);
    if (guided) {
      const allowed = new Set(rules.map(rule => rule.label));
      const bytes = Buffer.byteLength(JSON.stringify({ paths: observation.paths, previous_attempts: observation.previous_attempts }));
      const options = [];
      const exclusions = [];
      let remaining = maxStateBytes - bytes - 80;
      for (const request of excluded_requests) {
        const size = Buffer.byteLength(JSON.stringify(request)) + 1;
        if (size > remaining) continue;
        exclusions.push(request);
        remaining -= size;
      }
      for (const hint of plan.subgoals) {
        const size = Buffer.byteLength(JSON.stringify(hint)) + 1;
        if (!allowed.has(hint.rule) || size > remaining) continue;
        options.push(hint);
        remaining -= size;
      }
      observation.goal_options = options;
      observation.unavailable_requests = exclusions;
    }
    return { observation, windows, bytes, ...(legacyWindow ? {} : { excluded_active, excluded_requests }),
      ...(guided ? { planning: { inspected_rules: plan.inspected_rules, expanded_goals: plan.expanded_goals,
        pattern_steps: plan.pattern_steps } } : {}) };
  } };
}
