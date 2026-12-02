# Bounded AI proof completion experiment

This local experiment tests whether a real language model can propose native
Metamath proof actions under a narrow information boundary. The fixed ten small
propositional exercises in `examples/ai/tasks.json` were written for this project.
Each file has exactly one incomplete target, with `$= ? $.` and no reference
proof. Categories include direct axioms, substitutions, active essential
hypotheses, modus ponens, a short inference chain, Hilbert identity and implication
composition. Some inference principles are supplied as axioms. These are exercises
under those declared axioms; they make no new mathematics claim. A model may know
classic results and their proof patterns from training.

The experiment is separate from the interactive browser and has no server,
training process or persistent scheduler. The first genuine fixed ten-task model run completed on 2026-10-24: model10/10, bounded BFS8/10, all claimed successes independently C-verified. See [the actual result report](AI_RESULTS_2026-10-24.md). The run is functional evidence on small self-authored tasks, not a standardized benchmark.

## Information boundary

`bin/ai-policy.mjs` rebuilds the observation recursively from an explicit allowlist:

- Goal token array.
- Active hypothesis labels and token arrays.
- Current proof stack token arrays.
- Native `rules` results: label, kind, conclusion, mandatory hypothesis labels,
  kinds and expressions, and disjoint variable pairs.
- Execution feedback: action index and a short identifier code only.

The model receives none of the load, verify, inspect or rules wire envelopes,
database/session handles, raw sources, parser or verifier diagnostic messages,
notebooks, replay, legacy `list`, original proofs, target-as-premise labels or
future labels. A prior assertion's public rule label can legally also occur in an
original proof; the original proof sequence itself is never supplied. Native
`rules` enforces visibility and trust. The adapter never uses legacy `list`, whose
proof arrays are unsafe for policy observations. Tests plant original-proof
sentinels in nested records and diagnostics, and check a real compressed original
proof is exposed by legacy `list` but absent from the policy observation.

Only exact `{ "actions": [{ "operation": "apply_label", "label": "..." }] }`
objects are accepted. Unknown keys, unavailable labels, other operations and
oversized batches reject the entire batch before any prefix is applied. Actions
are then executed in order by MoonBit. A failed native application stops that
batch and supplies only its code on the next call. The policy cannot choose
arbitrary core operations or access native handles. The trusted runner performs
finish/export once the stack contains exactly the goal.

## Fixed budgets and comparison

Each model task permits at most two calls, at most 64 proposed actions per call,
120 seconds per call and 240 seconds overall. Transport failure and timeout end
the task; there are no automatic transport retries. An invalid action batch or
native application may use the remaining second call. Every declared task is
retained; failures are never dropped from the denominator. A timeout may consume
tokens even if the CLI never reports usage, so `usage_complete: false` means the
recorded token totals are partial. Complete accounting requires both
`input_tokens` and `output_tokens` to be nonnegative safe integers. Missing,
partial or invalid required counts make completeness false. Valid reported
fields are still accumulated individually; optional cached/reasoning counts do
not determine completeness, and invalid optional values are excluded from totals.

The simple baseline is breadth-first search over the same public rule labels and
native stack transitions. It sees no reference proof. Its fixed caps are 5,000
native `apply_label` attempts including replay of queued paths, proof depth 12,
240 seconds, at most six stack entries and at most 64 tokens per stack expression.
It deduplicates identical stacks. Baseline and model have different computational
budgets: this is a transparent small comparison, not a controlled claim of
algorithmic superiority. Baseline results and discovered actions are never passed
to the model.

Every candidate from either route is exported as a standalone `.mm` file and
checked independently by the pinned official C verifier through
`scripts/oracle.mjs`. Only its `valid` result counts as success. A native finish,
existing file or successful process exit alone is insufficient. The oracle's own
stdout, stderr and result record accompany every checked candidate.

`invalid_batches` counts schema/allowlist rejected batches; `invalid_actions`
counts individually invalid action records and native rejected applications;
`rejected_actions` also includes otherwise valid actions discarded with an invalid
batch. `attempted_actions` counts applications actually sent to MoonBit. Logs
record observations, model actions, safe execution feedback, call count, duration,
usage, provenance and warnings. Token totals sum reported usage only. Per-request
monetary cost is unknown for the ChatGPT subscription transport; no dollar amount
is inferred.

## Official Codex CLI transport

The real preflight used installed official Codex CLI 0.164.0 with existing ChatGPT
authentication. Direct OpenAI-compatible environment routes returned HTTP 401 in
that environment and were not used. The preflight was a readiness probe, not a
proof result. The adapter launches the JavaScript CLI entry with `process.execPath`
(required on Windows), requests `gpt-6.1-sol` with low reasoning effort and records
the requested model and transport. CLI JSONL does not expose the raw backend model
identifier, so provenance explicitly records `backend_model: "not_exposed"`.

Each call runs in a fresh OS temporary directory containing only a minimal
`AGENTS.md` and the strict response schema. The prompt goes through stdin. It does
not run from this repository. User configuration/rules are ignored; the session
is ephemeral, read-only, without repository discovery. Shell, apps, plugins,
browser use, computer use, multi-agent, image viewing and workspace dependency
tools are explicitly disabled, web search is disabled, and host skill discovery
is skipped. API key/base URL and common credential variables are removed from the
child environment to select the existing official authentication route. No global
configuration or authentication file is changed or logged.

The event parser accepts only assistant/reasoning/warning items and recognized
turn metadata; any tool or command execution item aborts and cannot count as a
model success. It requires a complete turn and exactly one structured assistant
response. Stderr warnings are retained with known credential values and
credential-bearing URLs redacted. Timeout termination includes the spawned process
tree on Windows. Ephemeral `moonmm-policy-*` directories created under `os.tmpdir()`
are removed in a best-effort `finally` handler after each call so temporary policy
files do not accumulate across runs; repository files and output artifacts are never
deleted.

These controls constrain the configured model workflow. They do not make a claim
that the CLI process is an operating-system security sandbox against a malicious
CLI installation. The installed CLI is a trusted local dependency.

## Run and inspect

First build the native core and run focused tests:

```powershell
node scripts/toolchain.mjs install
node scripts/fixtures.mjs fetch --profile october
node scripts/build.mjs
node --test tests/host/ai.test.mjs
```

The fixture step acquires and builds the independent C checker required for
success verification: use gcc on Linux or an installed MSVC developer environment
on Windows (the script builds upstream C in x86 mode). Python is used only for
independent developer reference tests. Product verification itself remains MoonBit.

Run all ten fixed tasks once, using a fresh output directory:

```powershell
node bin/ai-experiment.mjs --out artifacts/ai-2026-10-23 `
  --codex-js C:/Users/20600/AppData/Roaming/npm/node_modules/@openai/codex/bin/codex.js `
  --model gpt-6.1-sol
```

Use `--baseline-only` to run the same fixed tasks without any model calls. This
legacy comparison has no task filter, retry count, or target-proof override.
The runner refuses to overwrite an existing declaration or per-route record.

`declaration.json` freezes the task identifiers, categories, exact source hashes,
prompt and budgets before the first task starts. Each task directory contains
`baseline.json` and `model.json` plus any candidate `.mm` and oracle records.
`results.json` checkpoints all completed tasks. `summary.json` reports the fixed
denominator, verified successes, failures, invalid actions, budget exhaustion,
timeouts, elapsed time and reported tokens. Read per-task records for transport,
schema, native execution and independent verifier failures.

An interrupted run has no final summary; its declaration and completed task files
remain evidence of that incomplete attempt. Re-running uses a new directory and
is a separate declared experiment, never an invisible continuation.

The portable Node24 product archive contains the verifier and browser lab. Run this optional experiment from a source checkout, where scripts/oracle.mjs and acquired independent checker are available; it is not a compiler-free archive command. Public experiment artifacts omit raw machine-path warnings and credentials.

The stated call limit counts policy subprocess invocations. The wrapper does not retry a failed transport, while internal CLI connectivity retries are opaque and bounded by the subprocess deadline. The CLI exposes completed-turn token totals, not individual backend HTTP attempts.

## Opt-in native proof repair

Use `--repair` for four paired conditions on the twelve cases in
[`examples/repair/tasks.json`](../examples/repair/tasks.json). Each condition
starts with the same frozen goal, initial prefix and intentionally failing
first batch. The second batch can receive detailed failure evidence, select the
native checkpoint, do both, or do neither. The original ten exercises are run
separately from an empty stack with the archived actions from the 2026-10-24 run.
The default repair experiment uses fixture actions to validate mechanics. It
does not measure how much either feature helps a model decide what to do.

```powershell
node bin/ai-experiment.mjs --repair --out artifacts/repair-factorial
node bin/ai-experiment.mjs --repair --rejudge artifacts/repair-factorial --out artifacts/repair-rejudge
```

To measure model choices, pass `--with-model --codex-js PATH --model MODEL`
to a new repair run. It makes at most 48 model calls, one for each repair task
and condition after the fixed first batch. The original-ten regression remains
offline. The model receives a selected observation, including a checkpoint
option only when offered by the core, and submits only `{base, labels}`. A
transport error, timeout or invalid proposal is retained without a retry.
The checked fixture answers and original source proofs stay on the host.

Each task/condition directory keeps `record.json` with the native states, bounded
observation, proposal, recorded model usage, failure and replay work. A candidate
must match the canonical declaration prefix and fixed goal before the host runs
the independent C checker. `candidate.mm` and the checker output are retained.
`--rejudge` requires a matching declaration, reconstructs both batches without
model calls, compares the resulting native state and candidate bytes, and runs
C again. Rejudge records carry historical usage separately from current model
calls. The default CLI and its legacy comparison keep their original behavior.

## Resumable search repair factorial

The next-round observation identifies each executed candidate by base and
selection, with only the labels actually attempted and its own failure. The
retry record reports what happened when the same rule was retried at the
corresponding position. It does not identify different stack states as one
proof obligation. The treatment that adds feedback still controls checkpoint
stack detail and final-stack diagnostics.

Pass `--cohort FILE` to evaluate the opt-in search operation. All four arms may
rewind and submit multiple rounds. They independently vary enhanced feedback
(checkpoint preview and `finish` diagnosis) and the number of proposals per
round (one or two). Each arm receives the same ordered visible rules and fixed
initial failure. Preflight compares what the arms will see, reconstructs the
frozen failure, and runs the independent C checker on the intended completion.

```powershell
node bin/ai-experiment.mjs --repair --cohort FROZEN.json --out artifacts/search-offline
node bin/ai-experiment.mjs --repair --resume artifacts/search-offline
node bin/ai-experiment.mjs --repair --rejudge artifacts/search-offline --out artifacts/search-rejudge
```

A cohort has `schema_version: 1`, optional `repeats` (1 to 3, default 3),
and a `tasks` array. Each task declares `id`, `bundle` (`entry` and `sources`
with `source_id` and `text`), `source_sha256` for the entry bytes,
`target_label`, exact `goal` tokens, optional `initial_labels`, fixed
`first_labels` and `expected_code`. The `answer` is a known valid
`{base, labels}` completion. Set `partition` to `diagnostic` or `holdout`
(defaults to `diagnostic`). The offline runner submits the answer once by
default. For a controlled multi-round test, use `offline_rounds` as an
array of up to three candidate arrays. The one-candidate arm uses the first
candidate in each array. Offline scores exercise mechanics and oracle wiring.

For a live comparison explicitly add `--with-model --codex-js PATH` when
starting or resuming. Search runs use `gpt-6.1-sol`, low reasoning effort,
up to three model calls per trial, 120 seconds per call, and 240 seconds of
cumulative model time. Candidate labels are capped at 64 in aggregate per
batch. The core caps each trial at 1,024 executor calls, including the fixed
prefix, failed attempts, replay, and discarded candidates. Runs alternate
arm order and execute trials serially.

`launch.json` and `declaration.json` bind the cohort, interventions, runner,
engine, verifier executable, actual CLI entry bytes, and budgets.
`preflight/` records each frozen context and reference C receipt. A trial
has one directory per round with an exclusive `dispatch.json`, a
`reply.json` containing the response before action parsing and visible
usage, and an `execution.json` containing the native result. Journal files
wrap their payload with its SHA-256. If a process exits after dispatch
and before a complete reply is saved, the trial reports
`completion_unknown`, counts one dispatch and leaves its usage unknown.
Other trials can continue. If a reply is saved, resume rebuilds local
state from the prior actions without resending that model request.
When a model subprocess does not confirm exit after cancellation, the
runner stops before any further dispatch. Resume checks that the recorded
local worker is no longer running.

The independent C adapter checks the same candidate and executable bytes
before and after each run. The trial binds raw C stdout and stderr, the
canonical candidate bytes, and the result. Rejudge reconstructs all local
steps, validates archived receipts and invokes C in the new directory;
it does not initialize a model transport. Search resume and rejudge
require the frozen identities to match. Legacy runs retain their existing
offline rejudge behavior. A search rejudge uses an original search run
as its source. Its output directory cannot resume as a live experiment.
Startup publishes the cohort and launch declaration together. A crash before
publication leaves the requested run path free. After publication the same
directory can be resumed. Historical rejudge requires the matching runner,
MoonBit build and C executable referenced by the frozen declaration.

`results.json` contains all trial observations, proposals, choices,
validation outcomes and work counters. `pairs.json` records the first
selected-move difference for the paired contrasts. `summary.json` and
`report.md` summarize trials and known usage. The live report records
repeatable pair wins and reversals by theorem and by diagnostic or holdout
partition. The report distinguishes known totals from unavailable
measurements.

## Solve an arbitrary goal with bounded rule retrieval

```sh
node bin/ai-experiment.mjs --solve path/to/input.mm --theorem LABEL --out NEW_DIR
node bin/ai-experiment.mjs --solve path/to/input.mm --theorem LABEL --out NEW_DIR --with-model --codex-js CLI_JS
node bin/ai-experiment.mjs --solve path/to/input.mm --theorem LABEL --out NEW_DIR --goal-directed
node bin/ai-experiment.mjs --solve --resume RUN --with-model --codex-js CLI_JS
node bin/ai-experiment.mjs --solve --rejudge RUN --out NEW_REJUDGE_DIR
```

The solve entry starts with the selected goal and an empty stack. It needs no
pre-supplied proof or expected action. Each round queries the trusted context
for active hypotheses, matches to the goal, current stack and failed premises,
and bounded fallback pages. The proposal allowlist contains at most 96 rules
and 48 KiB of projected rule data. Round receipts record the query windows,
selected labels, termination and the independent C result. Without the model
flag it attempts a deterministic exact-conclusion match with visible hypotheses.
The model mode uses three proposals under the existing time and action budgets.

The locked `nf/luk-2` example has 1,432 visible rules. Its two-label candidate
passed independent C both with the direct strategy and with a real model call.

`--goal-directed` enables the native planner. It matches visible conclusions
against the goal, plans mandatory premises in order, and considers the
current stack and its available checkpoint. A `--with-model` run receives
bounded instantiated premise hints under the paired policy. It can spend a
call to request up to eight exact rule labels. A returned label becomes
available for submission when its rule appears in the next observation.
The window prioritizes exact labels from retained failure witnesses, so
retesting the visible rule does not depend on a substring hit. Omitted active
hypotheses and unavailable requests are recorded per round.

Fresh solve runs archive the frozen input, protocol, engine and C executable.
Resume reuses saved replies and runs any outstanding local work. A dispatch
with an unknown completion consumes the call and is not repeated. Rejudge
uses the archived version and makes zero additional model calls.

## Paired search from an empty stack

```sh
node bin/ai-experiment.mjs --solve FILE --theorem LABEL --out NEW_DIR --with-model --codex-js CLI_JS --paired --selection evidence --paths 2
node scripts/paired-cohort.mjs --out NEW_FROZEN_DIR
node scripts/paired-diagnostics.mjs collect DIAGNOSTIC_RUN NEW_FROZEN_DIR/diagnostic.json CLI_JS
node scripts/paired-diagnostics.mjs judge DIAGNOSTIC_RUN NEW_FROZEN_DIR/diagnostic.json
node bin/ai-experiment.mjs --solve-cohort --cohort NEW_FROZEN_DIR/cohort.json --out NEW_RUN --with-model --codex-js CLI_JS
node bin/ai-experiment.mjs --solve-cohort --resume NEW_RUN --with-model --codex-js CLI_JS
node bin/ai-experiment.mjs --solve-cohort --rejudge NEW_RUN --out NEW_REJUDGE_DIR
node bin/ai-experiment.mjs --proof-dependencies FILE --theorem LABEL --out NEW_GRAPH_DIR
```

The diagnostic captures the original optional-array policy, an explicit pair
request with that schema, and the required two-slot policy on identical starting
states. Its judge executes the raw proposals using the paired search contract.
The factorial uses the required two-slot policy in all four arms and varies
evidence ranking and the number of paths retained. Each repetition shares the
first reply among the four arms. Its usage is charged in each trial's budget,
and the dispatch is counted once. Subsequent replies follow each arm's own
state. `--with-model` explicitly enables model requests.

An individual live paired `--solve` can opt in to `--recover-overlap`. When two
valid proposals use the same native baseline and one sequence is a prefix of
the other, the solver submits the longer sequence, or the first for a tie. It
records the original slot indices and baseline under `recovery` in
`execution.json`. The raw reply, usage, original action limit, native budget and
independent C requirement still apply. New solve archives include the recovery
contract in `launch.json`. Factorial runs use their strict paired contract.

The offline graph command runs the expanded proof through the public
construction path and independent C. `graph.json` records stack producer and
consumer positions, and the first diagnostic after each of up to eight isolated
action removals.

## Qualify goal guidance, evidence ranking and path retention

```sh
node scripts/guided-cohorts.mjs freeze NEW_GOALS
node scripts/guided-cohorts.mjs check DEVELOPMENT_CHECK NEW_GOALS/development.json
node scripts/guided-cohorts.mjs check HOLDOUT_CHECK NEW_GOALS/holdout.json
node scripts/paired-witness-cohort.mjs --from HISTORICAL_REPAIR_COHORT --out NEW_WITNESSES
node scripts/paired-witness-cohort.mjs --controls --out NEW_CONTROLS
node scripts/guided-cohorts.mjs witness-window WINDOW_CHECK ARCHIVED_WITNESS_PILOT
```

The `hol/beta` control introduces a native stack-underflow witness for `kl`.
The two frozen candidates advance independently. Progress ranking selects
`hal`. Evidence ranking selects the candidate that resolves the same `kl`
obligation. The latter candidate also survives when progress ranking retains
two paths. Extending that path produces a candidate that independent C accepts.
The control records both candidate attempts, the selection, and the C results.
The window check replays the six frozen seeds and checks whether each rule
named by the failing witness can be submitted. It compares the archived
observation to current retrieval without a model request.

Start model qualification after the engineering acceptance checks pass.

```sh
node bin/ai-experiment.mjs --solve-cohort --cohort NEW_GOALS/holdout.json --out GUIDED_PILOT --with-model --codex-js CLI_JS
node bin/ai-experiment.mjs --solve-cohort --cohort NEW_WITNESSES/witness-pilot.json --out WITNESS_PILOT --with-model --codex-js CLI_JS
node bin/ai-experiment.mjs --solve-cohort --cohort NEW_WITNESSES/witness-factorial.json --out FORMAL --with-model --codex-js CLI_JS --guided-gate GUIDED_PILOT --witness-gate WITNESS_PILOT
```

The goal-guidance pilot uses eight frozen empty-stack goals and bills up to
48 calls across two strategies. Exact rule requests consume a model call and
keep the same native proof round open. The witness pilot replays each of six
frozen failure seeds using the native executor. Its four arms share the first
reply and can bill up to 30 calls in total. The formal model run checks both
completed pilot receipts and their engine and C identities before dispatch.
Each run records C outcomes, first executed and selected move differences,
evidence comparisons, path use, and per-trial and deduplicated usage.

A cohort can set `witness_policy: "focused-v1"` to diagnose same-obligation
repair. The seed uses a rule needed by an independently checked mathematical
continuation. The first observation designates the failed rule and parent path.
The first slot explores a different rule, and the second prepares the operands
and attempts the designated rule. Later calls can continue either retained
path. The two selectors see the same first reply in the same slot order.

The report distinguishes naming the designated rule, reaching it in the native
execution prefix, and obtaining comparable evidence. Distinct secondary-base
use excludes aliases of a primary checkpoint. The formal run checks the
focused policy, host policy files, model identity, and disjoint pilot and formal
theorem labels before using the pilot receipt. The independent C checker
decides completion.

An individual `--solve` run can also pass `--rule-profile <profile>` (accepting
`foundations-24`, `typed-foundations-24`, `typed-recent-8`, or `multi-typed-recent-8`)
to apply a fixed rule retrieval profile; the chosen profile is frozen in `launch.json`
and preserved across `--resume` and `--rejudge`.

For a harder HOL/NF cohort, `node scripts/paired-witness-cohort.mjs
--harder-foundations --out NEW_DIR` (or `--harder-multi-typed-recent-screened`
for `multi-typed-recent-8`) runs the offline selection and independent
C preflight. The `foundations-24` rule profile retains up to 24 early assertions
of the goal type and 24 early assertions of other types, in declaration order,
as the search window advances; `multi-typed-recent-8` distributes the 24 syntax
slots round-robin across all active non-goal types and appends the 8 most recent
goal-type assertions. It uses visible declarations without reading
reference proofs. All arms use the same profile and the same 96-rule and 48 KiB
limits. The launch binds the profile with the cohort. Model prompts, call
limits, and action and execution budgets are the same as the focused formal
run with the default window. The archived profile is part of a replay input.

New `--repair` runs archive their frozen task bundles, Node modules, MoonBit
engine and C executable when the launch is published. The same archive drives
`--repair --resume` and `--repair --rejudge`. A dispatched trial with a missing
reply is recorded as `completion_unknown`. Rejudging uses the archived proof
actions and selected candidate bytes and records zero new model dispatches.
