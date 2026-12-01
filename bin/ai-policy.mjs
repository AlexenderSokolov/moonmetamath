// Pure policy boundary. No filesystem, core handles, raw sources or proof arrays.
const tokens = value => {
  if (!Array.isArray(value) || value.some(x => typeof x !== 'string')) {
    throw new Error('Expected token array');
  }
  return value.map(x => x);
};
const hypothesis = value => ({ label: String(value.label), expression: tokens(value.expression) });
const ruleHypothesis = value => ({
  label: String(value.label),
  kind: String(value.kind),
  expression: tokens(value.expression),
});
export const LIMITS = Object.freeze({
  max_calls: 2,
  max_actions_per_call: 64,
  call_timeout_ms: 120000,
  task_timeout_ms: 240000,
});
export const isTokenCount = value => Number.isSafeInteger(value) && value >= 0;
// Input/output are required for complete accounting. Cached/reasoning counters
// are optional; their valid values are retained without claiming they were given.
export const usageComplete = usage =>
  usage !== null && typeof usage === 'object' && !Array.isArray(usage) &&
  isTokenCount(usage.input_tokens) && isTokenCount(usage.output_tokens);
export const RESPONSE_SCHEMA = Object.freeze({
  type: 'object',
  additionalProperties: false,
  required: ['actions'],
  properties: {
    actions: {
      type: 'array',
      maxItems: 64,
      items: {
        type: 'object',
        additionalProperties: false,
        required: ['operation', 'label'],
        properties: {
          operation: { type: 'string', enum: ['apply_label'] },
          label: { type: 'string' },
        },
      },
    },
  },
});
export const POLICY_INSTRUCTIONS = `Complete the supplied Metamath proof from the current stack. Return ONLY JSON matching the response schema, with up to 64 apply_label actions. The bottom of the stack is first. A $f or $e rule pushes its conclusion. For an assertion ($a or $p), mandatory_hypotheses consume stack entries in the listed order: $f entries bind variables to token sequences, and $e entries must match the substituted expressions. Push the substituted conclusion. The final stack must contain exactly the goal. Use only available_rules labels. You may use multiple applications of a label. Do not request tools, files, sources, replay, target proofs or additional operations. You have at most two calls total; the next call, if needed, contains current stack and safe error codes. Empty actions gives up this call. These are tiny self-authored exercises, not new mathematics.`;

// Rebuild every nested record; legacy list data has no `rules` and yields no rules.
export function observe(view, rulePage, feedback = []) {
  return {
    goal: tokens(view.goal),
    active_hypotheses: (view.active_hypotheses ?? []).map(hypothesis),
    stack: (view.stack ?? []).map(tokens),
    available_rules: (rulePage.rules ?? []).map(r => ({
      label: String(r.label),
      kind: String(r.kind),
      conclusion: tokens(r.conclusion),
      mandatory_hypotheses: (r.mandatory_hypotheses ?? []).map(ruleHypothesis),
      disjoint: (r.disjoint ?? []).map(pair => tokens(pair)),
    })),
    feedback: feedback.map(f => ({
      action_index: Number.isSafeInteger(f.action_index) && f.action_index >= 0 ? f.action_index : 0,
      code: typeof f.code === 'string' && /^[A-Za-z][A-Za-z0-9_]{0,79}$/.test(f.code) ? f.code : 'ExecutionError',
    })),
  };
}

export function validateResponse(value, labels) {
  const exact = (object, keys) =>
    object !== null && typeof object === 'object' && !Array.isArray(object) &&
    Object.keys(object).length === keys.length && Object.keys(object).every(k => keys.includes(k));
  if (!exact(value, ['actions']) || !Array.isArray(value.actions) || value.actions.length > LIMITS.max_actions_per_call) {
    throw new Error('Invalid action batch');
  }
  return value.actions.map(a => {
    if (!exact(a, ['operation', 'label']) || a.operation !== 'apply_label' || typeof a.label !== 'string' || !labels.has(a.label)) {
      throw new Error('Invalid or unavailable action');
    }
    return { operation: 'apply_label', label: a.label };
  });
}

export const REPAIR_RESPONSE_SCHEMA = Object.freeze({
  type: 'object', additionalProperties: false, required: ['base', 'labels'],
  properties: {
    base: { type: 'string', enum: ['current', 'checkpoint'] },
    labels: { type: 'array', maxItems: 64, items: { type: 'string' } },
  },
});
export const REPAIR_INSTRUCTIONS = `Complete the fixed Metamath proof from the supplied stack. The bottom of the stack is first. Use the assertion's mandatory hypotheses in order ($f binds variables, substituted $e must match). Finish with exactly one expression equal to the goal. Return only JSON with base and at most 64 rule labels from available_rules. Choose current to retain the current stack, or checkpoint only if listed in available_bases and you need to return to the previous batch's starting stack. The failure record describes the state at that failure. Do not request tools, files, replay, original proofs or other operations.`;

const nonnegative = value => Number.isSafeInteger(value) && value >= 0;
const textWithinBudget = value => typeof value === 'string' && Buffer.byteLength(value) <= 256;

function witnessExpression(value) {
  if (!Array.isArray(value?.tokens) || value.tokens.length > 64 ||
      !value.tokens.every(textWithinBudget) || !nonnegative(value.token_count) ||
      value.token_count < value.tokens.length || typeof value.truncated !== 'boolean' ||
      (!value.truncated && value.token_count !== value.tokens.length)) return undefined;
  return { tokens: [...value.tokens], token_count: value.token_count, truncated: value.truncated };
}

// Project native repair state into the same public proof vocabulary as ordinary observations.
export function observeRepair(state, rulePage, { evidence, rollback }) {
  const failure = state.failure;
  const observation = observe(state.view, rulePage, failure ? [failure] : []);
  observation.available_bases = ['current'];
  if (rollback && nonnegative(state.checkpoint)) {
    observation.available_bases.push('checkpoint');
    observation.checkpoint_step_count = state.checkpoint;
  }
  if (evidence && failure) enrichRepairFailure(observation.feedback[0], failure);
  return observation;
}

function enrichRepairFailure(feedback, failure) {
    const witness = failure.witness;
    if (textWithinBudget(failure.rule)) feedback.rule = failure.rule;
    if (failure.rule_truncated === true) feedback.rule_truncated = true;
    if (nonnegative(failure.successful_step_count)) feedback.successful_step_count = failure.successful_step_count;
    if (witness && ['EssentialMismatch', 'TypecodeMismatch', 'StackUnderflow', 'DisjointViolation'].includes(feedback.code)) {
      if (textWithinBudget(witness.hypothesis)) feedback.hypothesis = witness.hypothesis;
      if (witness.hypothesis_truncated === true) feedback.hypothesis_truncated = true;
      for (const key of ['stack_index', 'required_stack_depth', 'actual_stack_depth']) {
        if (nonnegative(witness[key])) feedback[key] = witness[key];
      }
      for (const key of ['expected', 'actual']) {
        const expression = witnessExpression(witness[key]);
        if (expression) feedback[key] = expression;
      }
      if (typeof witness.reason === 'string' && /^[a-z0-9_]{1,64}$/.test(witness.reason)) feedback.reason = witness.reason;
    }
  return feedback;
}

export function validateRepairResponse(value, observation) {
  if (!value || Object.keys(value).length !== 2 || !Object.hasOwn(value, 'base') ||
      !Object.hasOwn(value, 'labels') || !observation.available_bases.includes(value.base) ||
      !Array.isArray(value.labels) || value.labels.length > LIMITS.max_actions_per_call) {
    throw new Error('Invalid repair proposal');
  }
  const labels = new Set(observation.available_rules.map(rule => rule.label));
  const proposed = Array.from(value.labels);
  if (!proposed.every(label => typeof label === 'string' && labels.has(label))) throw new Error('Unavailable repair label');
  return { base: value.base, labels: proposed };
}

export const SEARCH_REPAIR_INSTRUCTIONS = [
  'Complete the fixed Metamath proof. Use the assertion’s mandatory hypotheses in order.',
  'Floating hypotheses bind variables. Substituted essential hypotheses must match stack entries.',
  'The full final stack must contain exactly one expression, equal to goal.',
  'Return candidates in preference order with bases from available_bases and labels from available_rules.',
  'Each candidate must have at least one label. Use at most candidate_limit candidates and 64 labels in total per response.',
  'Choose current to extend the committed stack, or checkpoint to start from the saved batch boundary.',
  'A stack preview can omit bottom entries or truncate tokens. Check total depth and truncation markers.',
  'previous_attempts records actual labels and failures by candidate. An unselected failure belongs to that path only.',
  'feedback describes the selected path when it failed. stack_entries marks individual truncated expressions.',
  'Use an empty candidates array to give up. Do not request tools, files, original proofs, or other operations.',
].join(' ');

export const SEARCH_REPAIR_RESPONSE_SCHEMA = Object.freeze({
  type: 'object', additionalProperties: false, required: ['candidates'],
  properties: { candidates: { type: 'array', maxItems: 2, items: {
    type: 'object', additionalProperties: false, required: ['base', 'labels'],
    properties: {
      base: { type: 'string', enum: ['current', 'checkpoint'] },
      labels: { type: 'array', minItems: 1, maxItems: 64, items: { type: 'string' } },
    },
  } } },
});

export function stackPreview(value) {
  if (!nonnegative(value?.depth) || !nonnegative(value.start_index) ||
      typeof value.truncated !== 'boolean' || !Array.isArray(value.entries) ||
      value.entries.length > 8 || value.start_index + value.entries.length !== value.depth) {
    throw new Error('Invalid native stack preview');
  }
  const entries = value.entries.map(witnessExpression);
  if (entries.some(entry => entry === undefined)) throw new Error('Invalid native stack expression');
  const preview = { depth: value.depth, start_index: value.start_index, truncated: value.truncated, entries };
  return preview;
}

const finishCodes = ['EmptyFinalStack', 'ExtraFinalStack', 'GoalMismatch'];

export function observeSearchRepair(state, rules, { enhanced, candidate_limit }, previousCandidates = []) {
  const failure = state.attempts?.[state.selected_candidate]?.failure ?? null;
  const current = stackPreview(state.current_stack);
  const observation = observeRepair({ ...state, failure }, { rules }, { evidence: true, rollback: true });
  observation.stack_depth = current.depth;
  observation.stack_start_index = current.start_index;
  observation.stack_truncated = current.truncated;
  observation.stack_entries = current.entries.map(({ token_count, truncated }) => ({ token_count, truncated }));
  observation.previous_attempts = (state.attempts ?? []).map((attempt, index) => {
    const candidate = previousCandidates[index];
    if (candidate?.base !== attempt.base || !nonnegative(attempt.attempted) ||
        attempt.attempted > Math.min(candidate.labels.length, LIMITS.max_actions_per_call)) {
      throw new Error('Native candidate trace does not match its submission');
    }
    const raw = attempt.failure;
    return {
      index, base: attempt.base, selected: index === state.selected_candidate, status: attempt.status,
      applied: attempt.applied, executed_labels: candidate.labels.slice(0, attempt.attempted).map(label => textWithinBudget(label) ? label : null),
      failure: raw ? enrichRepairFailure({ code: raw.code, ...(nonnegative(raw.action_index) ? { action_index: raw.action_index } : {}) }, raw) : null,
    };
  });
  observation.candidate_limit = candidate_limit;
  if (enhanced) {
    if (observation.available_bases.includes('checkpoint')) observation.checkpoint_stack = stackPreview(state.checkpoint_stack);
    if (finishCodes.includes(state.finish_reason)) observation.finish_reason = state.finish_reason;
  }
  return observation;
}

export function validateSearchRepairResponse(value, observation) {
  if (!value || Object.keys(value).length !== 1 || !Array.isArray(value.candidates) ||
      value.candidates.length > observation.candidate_limit) throw new Error('Invalid search candidate batch');
  const candidates = value.candidates.map(candidate => validateRepairResponse(candidate, observation));
  if (candidates.some(candidate => candidate.labels.length === 0) ||
      candidates.reduce((sum, candidate) => sum + candidate.labels.length, 0) > LIMITS.max_actions_per_call) {
    throw new Error('Invalid search label allowance');
  }
  return { candidates };
}
