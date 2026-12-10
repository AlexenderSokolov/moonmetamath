import assert from 'node:assert/strict';
import { appendFile, mkdir, mkdtemp, readFile, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import test from 'node:test';
import { root } from '../../bin/host.mjs';
import { getRecord, putRecord } from '../../bin/repair-search-journal.mjs';
import { execute } from '../../scripts/moon-verify-source.mjs';

const entry = join(root, 'scripts', 'moon-verify.mjs');

async function fixture() {
  const parent = join(root, 'artifacts');
  await mkdir(parent, { recursive: true });
  const directory = await mkdtemp(join(parent, 'moon-verify-multipackage-'));
  const project = join(directory, 'module');
  async function file(path, text) {
    const name = join(project, path);
    await mkdir(dirname(name), { recursive: true });
    await writeFile(name, text);
  }
  await file('moon.mod', 'name = "local/moon-verify-fixture"\nversion = "0.1.0"\n');
  await file('base/moon.pkg', '');
  await file('other/moon.pkg', '');
  await file('consumer/moon.pkg', 'import {\n  "local/moon-verify-fixture/base",\n  "local/moon-verify-fixture/other",\n}\n');
  await file('base/value.mbt', 'pub fn same(n : Int) -> Int { n + 1 }\n');
  await file('other/value.mbt', 'pub fn same(n : Int) -> Int { n + 7 }\n');
  const methods = `///|\npub fn from_base(n : Int) -> Int { @base.same(n) }\n\n///|\npub fn from_other(n : Int) -> Int { @other.same(n) }\n\n///|\npub fn cycle_a(n : Int) -> Int { if n < 1 { 0 } else { cycle_b(n - 1) } }\n\n///|\npub fn cycle_b(n : Int) -> Int { if n < 1 { 0 } else { cycle_a(n - 1) } }\n`;
  await file('consumer/api.mbt', methods);
  await file('consumer/api_test.mbt', 'test "distinct aliases" {\n  assert_eq(from_other(2), 9)\n}\n');
  return { directory, project, file, methods };
}

async function cli(expected, ...args) {
  const run = await execute(process.execPath, [entry, ...args], { cwd: root, env: process.env, timeout: 90000 });
  assert.equal(run.status, expected, `${args.join(' ')}\n${run.stderr}\n${run.stdout}`);
  return run;
}

function contract(id, name, line, expected) {
  return { id, symbol: `consumer/api.mbt#${name}`, rely: 'The test supplies 2.', guarantee: `Returns ${expected} for this input.`,
    evidence: [{ file: 'consumer/api.mbt', line, end_line: line }],
    probes: [{ args: ['2'], expected }], tests: [], proof: null };
}

test('MoonBit tool resolves cross-package homonyms and SCCs, then rechecks a deleted edge and replays its violation', async () => {
  const { directory, project, file, methods } = await fixture();
  const before = join(directory, 'scan'), after = join(directory, 'changed-scan');
  await cli(0, 'scan', '--project', project, '--out', before);
  const { graph } = await getRecord(join(before, 'scan.json'));
  assert.equal(graph.status, 'extracted');
  assert.deepEqual(graph.calls.filter(x => x.callee.endsWith('#same')).map(x => [x.caller, x.callee]), [
    ['consumer/api.mbt#from_base', 'base/value.mbt#same'], ['consumer/api.mbt#from_other', 'other/value.mbt#same'],
  ]);
  assert.deepEqual(graph.components.find(group => group.recursive)?.symbols, ['consumer/api.mbt#cycle_a','consumer/api.mbt#cycle_b']);
  const contracts = { schema_version: 1, status: 'reviewed', contracts: [contract('base', 'from_base', 2, '3'), contract('other','from_other',5,'9')] };
  const contractFile = join(directory, 'contracts.json');
  await writeFile(contractFile, JSON.stringify(contracts));
  const verified = join(directory, 'verified'), violation = join(directory, 'violation');
  await cli(0, 'verify', '--scan', before, '--contracts', contractFile, '--out', verified);
  assert.deepEqual((await getRecord(join(verified, 'result.json'))).receipts.map(item => item.status), ['tested','tested']);
  await file('consumer/api.mbt', methods.replace('@base.same(n)', 'n'));
  await cli(0, 'scan', '--project', project, '--out', after);
  const changed = await getRecord(join(after, 'scan.json'));
  assert(!changed.graph.calls.some(edge => edge.caller === 'consumer/api.mbt#from_base'));
  await cli(1, 'verify', '--scan', after, '--contracts', contractFile, '--since', verified, '--out', violation);
  const result = await getRecord(join(violation, 'result.json'));
  assert.deepEqual(result.impact.affected, ['base']);
  assert.equal(result.receipts[0].observed, '2');
  assert.equal(result.receipts[0].status, 'counterexample');
  const replay = join(directory, 'replay');
  await cli(0, 'replay', violation, '--out', replay);
  const replayed = await getRecord(join(replay, 'result.json'));
  assert.equal(replayed.status, 'reproduced');
  assert.equal(replayed.model_calls, 0);
  assert.equal(replayed.receipts[0].observed, '2');
  await appendFile(join(violation, 'source', 'consumer', 'api.mbt'), '\n// archive tamper\n');
  await cli(2, 'replay', violation, '--out', join(directory, 'rejected-replay'));
});

test('a focused scan rechecks a contract after a cross-package callee changes', async () => {
  const { directory, project, file } = await fixture();
  const focus = 'consumer/api.mbt#from_base';
  const before = join(directory, 'scan'), after = join(directory, 'changed-scan');
  const input = join(directory, 'contracts.json');
  const baseline = join(directory, 'verified');
  await writeFile(input, JSON.stringify({
    schema_version: 1, status: 'reviewed', contracts: [contract('base', 'from_base', 2, '3')],
  }));
  await cli(0, 'scan', '--project', project, '--focus', focus, '--out', before);
  const { graph } = await getRecord(join(before, 'scan.json'));
  assert.equal(graph.status, 'extracted');
  assert.deepEqual(graph.checked_symbols, [focus]);
  await cli(0, 'verify', '--scan', before, '--contracts', input, '--out', baseline);
  const verified = await getRecord(join(baseline, 'result.json'));
  assert.equal(verified.status, 'verified');
  assert.equal(verified.receipts[0].observed, '3');

  const unchanged = join(directory, 'unchanged');
  await cli(0, 'verify', '--scan', before, '--contracts', input, '--since', baseline, '--out', unchanged);
  const unchangedRun = await getRecord(join(unchanged, 'result.json'));
  assert.equal(unchangedRun.status, 'no_affected_contracts');
  assert.deepEqual(unchangedRun.receipts, []);

  await file('base/value.mbt', 'pub fn same(n : Int) -> Int { n + 2 }\n');
  await cli(0, 'scan', '--project', project, '--focus', focus, '--out', after);
  const violation = join(directory, 'violation');
  await cli(1, 'verify', '--scan', after, '--contracts', input, '--since', baseline, '--out', violation);
  const result = await getRecord(join(violation, 'result.json'));
  assert.deepEqual(result.impact, { affected: ['base'], reasons: ['source_changed_in_focused_scan'] });
  assert.equal(result.receipts[0].observed, '4');
  const replay = join(directory, 'replay');
  await cli(0, 'replay', violation, '--out', replay);
  const replayed = await getRecord(join(replay, 'result.json'));
  assert.equal(replayed.status, 'reproduced');
  assert.equal(replayed.receipts[0].observed, '4');
});

test('incremental verification rechecks contracts across targets and with a targetless baseline', async () => {
  const { directory, project } = await fixture();
  const jsScan = join(directory, 'js-scan'), wasmScan = join(directory, 'wasm-scan');
  const input = join(directory, 'contracts.json');
  const baseline = join(directory, 'js-verified');
  await writeFile(input, JSON.stringify({
    schema_version: 1, status: 'reviewed', contracts: [contract('base', 'from_base', 2, '3')],
  }));
  await cli(0, 'scan', '--project', project, '--target', 'js', '--out', jsScan);
  await cli(0, 'verify', '--scan', jsScan, '--contracts', input, '--out', baseline);
  await cli(0, 'scan', '--project', project, '--target', 'wasm-gc', '--out', wasmScan);
  const wasm = join(directory, 'wasm-rechecked');
  await cli(0, 'verify', '--scan', wasmScan, '--contracts', input, '--since', baseline, '--out', wasm);
  const result = await getRecord(join(wasm, 'result.json'));
  assert.equal(result.target, 'wasm-gc');
  assert.equal(result.status, 'verified');
  assert.deepEqual(result.impact, { affected: ['base'], reasons: ['target_changed'] });
  assert.equal(result.receipts[0].observed, '3');

  const oldRun = await getRecord(join(baseline, 'result.json'));
  const legacy = join(directory, 'targetless-baseline.json');
  delete oldRun.target;
  await putRecord(legacy, oldRun);
  const rechecked = join(directory, 'legacy-rechecked');
  await cli(0, 'verify', '--scan', jsScan, '--contracts', input, '--since', legacy, '--out', rechecked);
  const migrated = await getRecord(join(rechecked, 'result.json'));
  assert.equal(migrated.status, 'verified');
  assert.deepEqual(migrated.impact, { affected: ['base'], reasons: ['baseline_target_missing'] });
  assert.equal(migrated.receipts[0].observed, '3');
});

test('a function passed as a value schedules conservative module tests and a bounded proposal is still a draft', async () => {
  const { directory, project, file, methods } = await fixture();
  await file('consumer/api.mbt', methods + '\n///|\npub fn as_value() -> (Int) -> Int { @base.same }\n');
  const scan = join(directory, 'scan');
  await cli(0, 'scan', '--project', project, '--out', scan);
  const scanRecord = await getRecord(join(scan, 'scan.json'));
  assert.equal(scanRecord.graph.status, 'conservative');
  assert(scanRecord.graph.issues.some(item => item.kind === 'function_value' && item.symbol === 'base/value.mbt#same'));
  const proposal = join(directory, 'proposal');
  await cli(0, 'propose', '--scan', scan, '--symbol', 'consumer/api.mbt#from_base', '--out', proposal);
  const draft = await getRecord(join(proposal, 'draft.json'));
  assert.equal(draft.status, 'needs_expected_behavior');
  assert.equal(draft.model_calls, 0);
  const manifest = { schema_version: 1, status: 'reviewed', contracts: [contract('base', 'from_base', 2, '3')] };
  const input = join(directory, 'contracts.json');
  await writeFile(input, JSON.stringify(manifest));
  const result = join(directory, 'result');
  await cli(0, 'verify', '--scan', scan, '--contracts', input, '--out', result);
  assert((await getRecord(join(result, 'result.json'))).receipts.some(item => item.kind === 'conservative_project_tests' && item.status === 'tested'));
  const unsafe = JSON.parse(await readFile(input, 'utf8'));
  unsafe.contracts[0].probes[0].args = ['2); panic()'];
  await writeFile(input, JSON.stringify(unsafe));
  await cli(2, 'verify', '--scan', scan, '--contracts', input, '--out', join(directory, 'rejected'));
});

test('replay actually reruns a recorded compiler failure', async () => {
  const { directory, project, file } = await fixture();
  await file('consumer/api.mbt', 'pub fn broken() -> Bool { 1 }\n');
  const scan = join(directory, 'failed-scan'), result = join(directory, 'failed-result'), replay = join(directory, 'failed-replay');
  const contracts = join(directory, 'contracts.json');
  await writeFile(contracts, '{ "schema_version": 1, "status": "reviewed", "contracts": [] }');
  await cli(2, 'scan', '--project', project, '--out', scan);
  await cli(2, 'verify', '--scan', scan, '--contracts', contracts, '--out', result);
  await cli(0, 'replay', result, '--out', replay);
  const checked = await getRecord(join(replay, 'compiler-evidence.json'));
  assert.notEqual(checked.status, 0);
  assert.match(checked.stderr, /Expr Type Mismatch/i);
});

test('proposeContract records complete provenance metadata and DEFAULT_MODEL on model drafts', async () => {
  const { directory, project } = await fixture();
  const scan = join(directory, 'scan');
  await cli(0, 'scan', '--project', project, '--out', scan);
  const fakeCli = join(directory, 'fake-codex.mjs');
  await writeFile(fakeCli, `
    process.stdin.resume();
    process.stdin.on('end', () => {
      const suggestion = {
        rely: 'n is an Int.',
        guarantee: 'Returns n + 1.',
        evidence: ['declaration'],
        probe: { args: ['2'], expected: '3' },
      };
      console.log(JSON.stringify({ type: 'item.completed', item: { type: 'agent_message', text: JSON.stringify(suggestion) } }));
      console.log(JSON.stringify({ type: 'turn.completed', usage: { input_tokens: 20, output_tokens: 10 } }));
    });
  `);
  const out = join(directory, 'model-proposal');
  await cli(0, 'propose', '--scan', scan, '--symbol', 'consumer/api.mbt#from_base', '--with-model', '--codex-js', fakeCli, '--out', out);
  const draft = await getRecord(join(out, 'draft.json'));
  assert.equal(draft.status, 'draft');
  assert.equal(draft.provenance?.transport, 'official-codex-cli-chatgpt-auth');
  assert.equal(typeof draft.provenance?.requested_model, 'string');
  assert.equal(draft.provenance?.tools, 'disabled');
});
