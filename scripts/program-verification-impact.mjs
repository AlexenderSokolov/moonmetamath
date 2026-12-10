import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const shared = [
  'moon.mod', 'scripts/toolchain.lock.json', 'scripts/program-proof.mjs',
  'scripts/program-verification-impact.mjs', 'scripts/program-verification-graph.mjs',
  'tests/host/program-verification-graph.test.mjs', 'scripts/build.mjs', 'scripts/common.mjs',
  'scripts/toolchain.mjs', 'docs/PROGRAM_VERIFICATION.md',
  'src/proof_budget/moon.pkg', 'src/proof_budget/append.mbt',
  'bin/host.mjs', 'src/core/moon.pkg', 'src/core/types.mbt', 'src/core/dispatch.mbt', 'src/core/dispatch_codec.mbt',
  'src/core/parser.mbt', 'src/core/environment.mbt', 'src/core/lexer.mbt', 'src/core/verifier.mbt',
  'src/core/session.mbt', 'src/core/proof_step.mbt', 'src/core/substitution.mbt', 'src/core/export.mbt',
];

const repairInputs = [
  'src/proof_budget/charge.mbt', 'src/core/repair.mbt', 'src/core/repair_wire.mbt',
  'src/core/repair_search.mbt', 'bin/moonmetamath.mjs', 'bin/stdio.mjs', 'bin/stdio-worker.mjs',
];
const goalPlanningSources = [
  'src/core/goal_search.mbt', 'src/core/goal_grammar.mbt', 'src/core/goal_match.mbt',
];
const budgetObligations = ["can_append_tokens'vc", "charge_work'vc"];

export const programClaims = {
  substitution: {
    inputs: [...shared, 'src/core/substitution_wbtest.mbt',
      'examples/program-verification/token-limit.mm', 'tests/host/program-verification.test.mjs', 'scripts/oracle.mjs', 'web/c-verdict.mjs'],
    callers: [
      'src/core/substitution.mbt#bounded_substitute', 'src/core/proof_step.mbt#execute_op',
      'src/core/session.mbt#apply_label_with_witness',
    ],
    rely: 'The caller supplies a parsed expression, a valid substitution map and a nonnegative limit.',
    guarantee: 'An exact-limit substitution preserves token order. A rejected substitution leaves the previous proof state intact.',
    obligations: ["can_append_tokens'vc"],
    test: 'tests/host/program-verification.test.mjs',
    moon_test: 'src/core/substitution_wbtest.mbt',
  },
  repair: {
    inputs: [...shared, ...repairInputs, 'tests/host/repair-search.test.mjs'],
    callers: ['src/core/repair.mbt#submit_repair', 'src/core/repair_search.mbt#try_repair'],
    rely: 'The repair uses the fixed target, an available baseline and visible rule labels.',
    guarantee: 'Each executed or replayed step is charged once, and only the selected proof state is committed.',
    obligations: budgetObligations,
    test: 'tests/host/repair-search.test.mjs',
  },
  paired_search: {
    inputs: [...shared, ...repairInputs, ...goalPlanningSources, 'src/core/repair_paired.mbt', 'src/core/repair_evidence.mbt',
      'tests/host/paired-search.test.mjs', 'tests/host/program-verification-evolution.test.mjs',
      'scripts/program-verification-evolution.mjs', 'scripts/program-verification-workload.mjs',
      'examples/program-verification/path-isolation.mm', 'examples/program-verification/token-limit.mm',
      'scripts/oracle.mjs', 'web/c-verdict.mjs'],
    callers: ['src/core/repair_paired.mbt#try_paired_repair', 'src/core/goal_search.mbt#goal_plan_json'],
    rely: 'Each candidate names a live parent in the frozen round and uses a visible, validated baseline and sequence.',
    guarantee: 'Retained paths have independent checkpoints. Goal planning and stale round rejection preserve the repair state. Both candidates share one budget and a successful export keeps the frozen target.',
    obligations: budgetObligations,
    test: 'tests/host/program-verification-evolution.test.mjs',
    core_test: 'tests/host/paired-search.test.mjs',
  },
  rule_resolution: {
    inputs: ['src/core/types.mbt', 'src/core/dispatch.mbt', 'src/core/dispatch_codec.mbt', 'src/core/rules.mbt', 'src/core/session.mbt', 'src/core/verifier.mbt',
      'src/core/repair_wire.mbt', 'bin/proof-solve.mjs', 'tests/host/rules-exact.test.mjs', 'tests/host/proof-solve.test.mjs'],
    callers: ['src/core/dispatch.mbt#exact_rules_json'],
    rely: 'The caller provides a trusted target prefix and at most 32 exact label queries.',
    guarantee: 'The returned set preserves the production proof-step label visibility, including active hypotheses.',
    obligations: [],
    test: 'tests/host/rules-exact.test.mjs',
    core_test: 'tests/host/proof-solve.test.mjs',
  },
  goal_planning: {
    inputs: ['src/core/types.mbt', 'src/core/dispatch.mbt', 'src/core/dispatch_codec.mbt', ...goalPlanningSources,
      'src/core/session.mbt', 'src/core/substitution.mbt',
      'src/proof_budget/append.mbt', 'src/core/repair_wire.mbt', 'bin/proof-solve.mjs', 'scripts/oracle.mjs', 'web/c-verdict.mjs',
      'examples/program-verification/token-limit.mm', 'tests/host/goal-plan.test.mjs'],
    callers: ['src/core/goal_search.mbt#goal_plan_json'],
    rely: 'Planning reads a fixed repair session and may only reuse recorded, available bases.',
    guarantee: 'A plan bounds rule and subgoal expansion, preserves the session state, and supplies a proof candidate to the normal executor.',
    obligations: ["can_append_tokens'vc"],
    test: 'tests/host/goal-plan.test.mjs',
  },
};

export const impactSeeds = [
  'src/proof_budget/append.mbt#can_append_tokens',
  'src/proof_budget/charge.mbt#charge_work',
  'src/core/substitution.mbt#bounded_substitute',
  'src/core/repair_paired.mbt#paired_checkpoint',
  'src/core/repair_paired.mbt#retain_paired_paths',
  'src/core/repair_evidence.mbt#review_repair_obligation',
  ...Object.values(programClaims).flatMap(claim => claim.callers),
];

export function programInputHashes(root) {
  const files = new Set(Object.values(programClaims).flatMap(claim => claim.inputs));
  return Object.fromEntries([...files].map(file => [file,
    createHash('sha256').update(readFileSync(join(root, file))).digest('hex')]));
}

function callPaths(before, after) {
  const callers = new Map();
  for (const { caller, callee } of [...before.calls, ...after.calls]) {
    if (!callers.has(callee)) callers.set(callee, new Set());
    callers.get(callee).add(caller);
  }
  const changed = new Set([...new Set([...Object.keys(before.symbols), ...Object.keys(after.symbols)])]
    .filter(id => before.symbols[id]?.sha256 !== after.symbols[id]?.sha256));
  const edgeKey = ({ caller, callee }) => `${caller}\u0000${callee}`;
  const oldEdges = new Set(before.calls.map(edgeKey));
  const newEdges = new Set(after.calls.map(edgeKey));
  for (const edge of [...oldEdges, ...newEdges]) {
    if (oldEdges.has(edge) !== newEdges.has(edge)) changed.add(edge.split('\u0000')[0]);
  }
  const impacts = new Map();
  for (const source of changed) {
    const seen = new Set([source]);
    const paths = [[source]];
    for (const path of paths) {
      const last = path.at(-1);
      if (!impacts.has(last)) impacts.set(last, []);
      impacts.get(last).push(path);
      for (const caller of callers.get(last) ?? []) {
        if (seen.has(caller)) continue;
        seen.add(caller);
        paths.push([...path, caller]);
      }
    }
  }
  return impacts;
}

export function affectedProgramClaims(before, after, { beforeGraph, afterGraph, analysisFailed = false } = {}) {
  const semantic = beforeGraph && afterGraph && !analysisFailed;
  const impacts = semantic ? callPaths(beforeGraph, afterGraph) : new Map();
  const publicBoundary = new Set(['src/core/dispatch.mbt', 'src/core/dispatch_codec.mbt', 'src/core/repair_wire.mbt']);
  const changedByFile = file => before?.[file] !== after[file] &&
    (!semantic || publicBoundary.has(file) || !beforeGraph.outside_sha256[file] ||
      beforeGraph.outside_sha256[file] !== afterGraph.outside_sha256[file]);
  return Object.entries(programClaims).flatMap(([id, claim]) => {
    const paths = claim.callers.flatMap(caller => impacts.get(caller) ?? []);
    const changed = [...new Set([
      ...claim.inputs.filter(changedByFile),
      ...paths.map(path => path[0].split('#')[0]),
    ])];
    if (!analysisFailed && changed.length === 0) return [];
    return [{ id, changed, paths, obligations: claim.obligations, test: claim.test,
      ...(claim.core_test ? { core_test: claim.core_test } : {}),
      ...(claim.moon_test ? { moon_test: claim.moon_test } : {}) }];
  });
}
