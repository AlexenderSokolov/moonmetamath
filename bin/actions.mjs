const object = item => item !== null && typeof item === 'object' && !Array.isArray(item);
const exactFields = (item, fields) =>
  Object.keys(item).length === fields.length && Object.keys(item).every(key => fields.includes(key));

// Validate the complete action file before applying any prefix.
export function validateActions(value) {
  let actions;
  if (Array.isArray(value)) actions = value;
  else {
    if (!object(value) || !exactFields(value, ['schema_version', 'actions']) ||
        value.schema_version !== 1 || !Array.isArray(value.actions)) {
      throw new Error('Actions wrapper must contain only schema_version:1 and an actions array.');
    }
    actions = value.actions;
  }
  return actions.map((action, index) => {
    const invalid = message => {
      const error = new Error(`Invalid action at index ${index}: ${message}`);
      error.action_index = index;
      throw error;
    };
    if (!object(action)) invalid('expected an action object.');
    switch (action.operation) {
      case 'apply_label':
        if (!exactFields(action, ['operation', 'label']) || typeof action.label !== 'string') {
          invalid('apply_label requires only operation and a string label.');
        }
        return { operation: 'apply_label', label: action.label };
      case 'rewind':
        if (!exactFields(action, ['operation', 'successful_step_count']) ||
            !Number.isSafeInteger(action.successful_step_count) || action.successful_step_count < 0) {
          invalid('rewind requires only operation and a nonnegative safe integer successful_step_count.');
        }
        return { operation: 'rewind', successful_step_count: action.successful_step_count };
      case 'finish':
        if (!exactFields(action, ['operation'])) invalid('finish permits only operation.');
        return { operation: 'finish' };
      default:
        invalid('operation must be apply_label, rewind or finish.');
    }
  });
}

export function validateRepairPlan(value) {
  function assertLabels(labels, minimum, maximum, field) {
    if (!Array.isArray(labels) || labels.length < minimum || labels.length > maximum ||
        labels.some(label => typeof label !== 'string' || label.length === 0)) {
      throw new Error(`${field} must contain ${minimum}..${maximum} nonempty string labels.`);
    }
  }
  if (!object(value) ||
      Object.keys(value).some(key => !['schema_version', 'initial_labels', 'rounds', 'mode', 'selection', 'path_limit'].includes(key)) ||
      (Object.hasOwn(value, 'schema_version') && value.schema_version !== 1) ||
      !Array.isArray(value.rounds) || value.rounds.length > 4) {
    throw new Error('Repair plan requires up to four rounds and supports version 1.');
  }
  const mode = Object.hasOwn(value, 'mode') ? value.mode : 'search';
  if (!['search', 'paired_search'].includes(mode)) throw new Error('Repair mode must be search or paired_search.');
  const options = { mode };
  const paired = mode === 'paired_search';
  if (paired) {
    options.selection = Object.hasOwn(value, 'selection') ? value.selection : 'progress';
    options.path_limit = Object.hasOwn(value, 'path_limit') ? value.path_limit : 2;
    if (!['progress', 'evidence'].includes(options.selection) || ![1, 2].includes(options.path_limit)) {
      throw new Error('Paired repair requires progress or evidence selection and a path_limit of 1 or 2.');
    }
  } else if (Object.hasOwn(value, 'selection') || Object.hasOwn(value, 'path_limit')) {
    throw new Error('selection and path_limit require paired_search.');
  }
  const candidateFields = paired ? ['path_id', 'base', 'labels'] : ['base', 'labels'];
  const initial_labels = Object.hasOwn(value, 'initial_labels') ? value.initial_labels : [];
  assertLabels(initial_labels, 0, 1024, 'Initial prefix');
  for (const [roundIndex, round] of value.rounds.entries()) {
    const name = `Repair round ${roundIndex + 1}`;
    if (!object(round) || !exactFields(round, ['candidates']) ||
        !Array.isArray(round.candidates) || round.candidates.length < 1 || round.candidates.length > 2) {
      throw new Error(`${name} requires one or two candidates.`);
    }
    let labels = 0;
    for (const [index, candidate] of round.candidates.entries()) {
      const candidateName = `${name}, candidate ${index + 1}`;
      if (!object(candidate) || !exactFields(candidate, candidateFields) ||
          !['current', 'checkpoint'].includes(candidate.base) ||
          (paired && (typeof candidate.path_id !== 'string' || !candidate.path_id.trim()))) {
        throw new Error(`${candidateName} requires ${candidateFields.join(', ')} and a valid base (current or checkpoint).`);
      }
      assertLabels(candidate.labels, 1, 64, candidateName);
      labels += candidate.labels.length;
    }
    if (labels > 64) throw new Error(`${name} exceeds 64 total labels.`);
  }
  return { options, initial_labels, rounds: value.rounds };
}
