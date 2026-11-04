# Reproducible real-database performance measurements

`databases.lock.json` fixes three complete upstream databases, their bytes/Git blobs,
source commit/license and deterministic late-theorem workloads. Downloads stay in
ignored `.references/performance`; acquisition refuses modified cache bytes.

```sh
node scripts/fetch-performance-data.mjs
node scripts/build.mjs
node scripts/performance.mjs --engine dist/moonmetamath-core.mjs --datasets hol,nf,set --mode verify --out artifacts/performance-default
node scripts/performance.mjs --engine dist/moonmetamath-core.mjs --datasets hol,nf --mode workbench --out artifacts/performance-workbench
```

Each output directory must be new. Default: three fresh Node processes sequentially,
512 MiB V8 old-space, 120 s whole-child deadline, unchanged native limits. Stop each
cell on its first failure; failed phases are not zero-duration successes. RSS is
Node process high-water usage through workload completion, not kernel-only memory
or a hard total-process cap. Cold process does not imply cold filesystem cache.

The fixed workbench program searches rules five times, starts the last theorem,
previews a fixed active hypothesis five times, applies it once, inspects, rewinds
that prefix five times, rewinds to zero and creates the same original goal in its
context. This is a **partial construction workload**, not a completed new proof.

Full `set.mm` exceeds the unchanged default 10,000,000-operation budget. A separate
explicit corpus profile permits 100,000,000 operations; every row records it:

```sh
node scripts/performance.mjs --engine dist/moonmetamath-core.mjs --datasets set --mode verify --max-operations 100000000 --out artifacts/performance-full-set
```

The production defaults are not changed. `--heap-mib 2048` is available for an
explicitly labelled larger-memory diagnostic/comparison, never merged with the
512 MiB rows as a speedup. Use `--engine-meta` for saved-artifact build provenance;
metadata SHA must match actual artifact bytes. Engine and harness hashes, machine,
Node/toolchain, resource profile, per-phase journal and public proof counts are
recorded. Benchmark results are descriptive medians/ranges, not universal claims.

`run_performance.sh` / `.ps1` acquire pinned input, build and run these same commands.
Ordinary CI only tests the bounded runner and semantic regressions; it does not
download or benchmark the large corpus. See `docs/PERFORMANCE.md` for released
measurements, original failures, optimization decisions and reproduction details.

## Interaction and created-goal report comparisons

`--mode interaction` runs `agent-interaction-v1` through the selected engine's
public dispatcher. It retains the existing input lock. Each locked target must
be the last theorem; the query comes from `workload.query`. The old `verify` and
`workbench` workloads and result fields are unchanged.

After load and a fully valid original verify, the workload reads the first and
last empty-query theorem page, collects every theorem summary, starts the locked
target to obtain its public goal, then queries theorem metadata and rules. All
theorem pages use limit 100. Rules use offset 0 and limit 20: empty filters, the
locked query, and an empty query filtered by the public goal's first token.
The creation chain is `create_goal -> report -> all theorem metadata -> start ->
rules`; its final rules request has empty query/typecode filters. Both sessions
are then closed and both databases unloaded.

`--goal-report legacy|included` is accepted only with `--mode interaction`:

- `legacy` (default) calls `create_goal` without `include_report`, then calls
  `verify` on the new database.
- `included` sends `include_report:true` and requires `data.report` from that
  call. It never falls back to a separate verify. The `created.verify` phase is
  absent, rather than represented by a zero duration.

The original report stays in `row.verify` and must be valid. The created report
is saved in `row.interaction.created.verify`, including its actual diagnostics.
Creation replaces the last target with the new incomplete goal: for N original
proofs, both databases have N proofs, while the created report has N-1 verified,
one incomplete, no invalid/not-checked proofs, and `complete:false`. This is a
completed measurement. A missing or inconsistent report fails the sample.

The full-page collectors check totals, offsets, page sizes, declaration order,
unique labels, expected statuses and the absence of proof text. The new metadata
must match the original prefix and the new final goal. A 48,097-proof set library
therefore requires 481 calls per full collection; the separate first/last/query
requests are not included in that count. Empty-library tests make one collection
request and then reject the unavailable locked target.

Interaction stages have `scope:host_interaction`. Their `duration_ms` is the
whole stage wall time; `interaction.stages[name]` separately records summed
`serialization_ms`, `dispatch_ms`, `response_parse_ms`, request count and UTF-8
request/response byte counts. Whole-page collections use one aggregate stage,
not repeated phase names or per-page journal writes. Byte counting and metadata
assertions are included in the stage wall time, outside the three component
timers. These component times, enclosing wall times and process wall time overlap
and must not be added together.

`interaction.created.chain_wall_ms` (also the `created.chain` phase) starts before
serializing create_goal and ends after the created rules response and success
checks. It includes report retrieval, new source-response parsing, all new
metadata pages and the new session. It excludes the original load/verify/start,
original queries, cleanup, journal writes, DOM and network. A durable phase-start
record precedes the timer. The fixed set of internal stage records is buffered
(at most 128 events) and flushed after the timer, also on a caught failure. Fatal
termination retains an interrupted chain with unknown duration.

Original metadata remains in memory through creation and new metadata collection.
The new source bundle and metadata remain until handover/cleanup; large raw JSON
request/response strings are released after parsing. Results contain counts and
assertions, not a second copy of the generated database. The internal prefix,
parse and verify times of create_goal are unmeasured and recorded as null.
Process peak RSS still covers the entire child, including cleanup; it is not a
per-stage or core-only peak. Heap snapshots and V8 old-space limits retain their
separate meanings.

Use the same frozen engine provenance, input lock, harness and resource profile
for each comparison. The separately selected interaction profile is 2048 MiB
old-space, 100,000,000 operations and a 300,000 ms whole-child deadline; it does
not replace the 512 MiB verify gate or alter product defaults. For example:

```sh
node scripts/performance.mjs --engine SAVED.mjs --engine-meta SAVED-meta.json --datasets hol,nf,set --mode interaction --goal-report legacy --heap-mib 2048 --max-operations 100000000 --timeout-ms 300000 --repetitions 3 --out NEW_DIR
```

Run the candidate with `--goal-report included` only when it supports that
contract. Three repetitions mean at most three fresh sequential processes per
dataset: the first failed sample stops that dataset's remaining repetitions;
later datasets still run. Failures remain outside completed-sample median/range
statistics. `summary.phases` includes the aggregate collection and chain wall
times. A T6 comparison changes only the report strategy; a T7 comparison keeps
the same strategy on both sides. Heavy interaction measurements are explicit
commands and are not added to the default CI corpus loop.

The bounded harness tests are `node --test tests/host/performance.test.mjs`.
They use real tiny-core legacy/included report equivalence, a labelled
included-report spy contract, malformed responses and termination probes. The
spy verifies runner requests; it does not measure or prove the production
included-report speedup.
