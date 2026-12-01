import assert from 'node:assert/strict';
import test from 'node:test';
import { coreClient } from '../../bin/host.mjs';
import { openRepairTask } from '../../bin/repair-experiment.mjs';
import { availableActive, retrieveRules } from '../../bin/proof-solve.mjs';

test('exact rule resolution admits only the trusted target context', async () => {
  const request = await coreClient();
  const text = '$c t a b $. ${ inactive $e t a $. $} known $a t a $. ${ active $e t a $. target $p t a $= ? $. $} future $a t b $. unknown $p t a $= ? $. blocked $p t a $= ? $.';
  const { data: { database_id } } = request({ operation: 'load', entry: 'probe.mm', sources: [{ source_id: 'probe.mm', text }] });
  request({ operation: 'verify', database_id });
  const fields = { operation: 'rules_exact', database_id, target_label: 'target' };
  const result = request({ ...fields, labels: ['active', 'known', 'unknown', 'inactive', 'target', 'future', 'absent', 'active'] });
  assert.equal(result.status, 'ok', JSON.stringify(result.diagnostics));
  assert.deepEqual(result.data.rules.map(rule => [rule.label, rule.kind]), [['active', '$e'], ['known', '$a']]);
  assert.deepEqual(result.data.missing, ['unknown', 'inactive', 'target', 'future', 'absent']);
  assert.deepEqual(result.data.mandatory, ['active']);
  assert.equal(request({ ...fields, target_label: 'blocked', labels: ['unknown'] }).diagnostics[0].code, 'UnverifiedPrefix');
  assert.equal(request({ ...fields, labels: Array(33).fill('known') }).diagnostics[0].code, 'InputError');
});

test('an overfull scope exposes only observed hypotheses and preserves explicit rule requests', async () => {
  const variables = Array.from({ length: 150 }, (_, index) => `v${index}`);
  const floats = variables.map((name, index) => `f${index} $f t ${name} $.`).join(' ');
  const text = `$c t a c $. $v ${variables.join(' ')} $. ${floats} ` +
    'req $a t a $. hint $a t a $. target $p t v149 $= ? $. future $a t a $.';
  const opened = await openRepairTask(await coreClient(), {
    bundle: { entry: 'case.mm', sources: [{ source_id: 'case.mm', text }] }, target_label: 'target',
  }, { search: true, collectRules: false });
  try {
    const queried = await retrieveRules(opened, opened.initial, [], {
      requestedLabels: ['req', 'future'], hints: ['hint'],
    });
    const rules = new Set(queried.rules.map(rule => rule.label));
    assert.ok(rules.has('f149') && rules.has('req') && rules.has('hint'));
    assert.equal(rules.has('future'), false);
    assert.equal(queried.excluded_requests[0].label, 'future');
    assert.ok(queried.rules.length <= 96 && queried.bytes <= 48 * 1024);
    assert.equal(queried.excluded_active.length +
      availableActive(opened.initial.view, queried.rules).active_hypotheses.length, 150);
    assert.ok(queried.windows.filter(window => window.exact).length <= 5);
  } finally {
    await opened.close();
  }
});

test('a retained witness rule stays selectable through the bounded rule window', async () => {
  const padding = Array.from({ length: 128 }, (_, i) => `fill${i} $a t b $.`).join(' ');
  const text = `$c t a b c d $. ${padding} ` +
    'pada $a t a $. ${ prev $e t a $. premise-rule $a t d $. $} target $p t c $= ? $.';
  const opened = await openRepairTask(await coreClient(), {
    bundle: { entry: 'case.mm', sources: [{ source_id: 'case.mm', text }] }, target_label: 'target',
  }, { paired: { selection: 'evidence', path_limit: 2 }, collectRules: false });
  try {
    const root = opened.initial.paths[0].path_id;
    const state = await opened.submit(opened.initial, {
      candidates: [{ path_id: root, base: 'current', labels: ['premise-rule'] }],
    });
    assert.equal(state.paths[0].failure.code, 'StackUnderflow');
    const legacy = await retrieveRules(opened, state, [], { legacyWindow: true });
    assert.equal(legacy.rules.some(rule => rule.label === 'premise-rule'), false);
    const current = await retrieveRules(opened, state, []);
    assert.equal(current.rules.some(rule => rule.label === 'premise-rule'), true);
    assert.ok(current.rules.length <= 96 && current.bytes <= 48 * 1024);
  } finally {
    await opened.close();
  }
});

test('static profile labels cannot crowd out mandatory hypotheses or failed witness rules under lookup_limit', async () => {
  const variables = Array.from({ length: 85 }, (_, index) => `v${index}`);
  const floats = variables.map((name, index) => `f${index} $f t ${name} $.`).join(' ');
  const padding = Array.from({ length: 60 }, (_, index) => `prof${index} $a t a $.`).join(' ');
  const text = `$c t a b c $. $v ${variables.join(' ')} $. ${floats} ${padding} ` +
    '${ pre $e t a $. witness-rule $a t b $. $} ' +
    '${ must $e t b $. target $p t c $= ? $. $}';
  const opened = await openRepairTask(await coreClient(), {
    bundle: { entry: 'priority.mm', sources: [{ source_id: 'priority.mm', text }] }, target_label: 'target',
  }, { paired: { selection: 'evidence', path_limit: 2 }, collectRules: false });
  try {
    const root = opened.initial.paths[0].path_id;
    const state = await opened.submit(opened.initial, {
      candidates: [{ path_id: root, base: 'current', labels: ['witness-rule'] }],
    });
    const profileLabels = Array.from({ length: 60 }, (_, index) => `prof${index}`);
    // Case 1: passing 60 explicit requestedLabels alongside 86 activeLabels exceeds 128 lookup_limit,
    // so tail mandatory `$e` hypothesis `must` must still be preserved via rulesExact([]).
    const crowded = await retrieveRules(opened, state, [], { requestedLabels: profileLabels });
    const crowdedLabels = new Set(crowded.rules.map(rule => rule.label));
    assert.equal(crowdedLabels.has('must'), true);
    assert.equal(crowdedLabels.has('witness-rule'), true);
    // Case 2: static profileLabels have lower priority than mandatory/failed/requested/active labels,
    // and fill remaining room cleanly.
    const queried = await retrieveRules(opened, state, [], { profileLabels, requestedLabels: ['prof59'] });
    const labels = new Set(queried.rules.map(rule => rule.label));
    assert.equal(labels.has('must'), true);
    assert.equal(labels.has('witness-rule'), true);
    assert.equal(labels.has('prof59'), true);
    assert.equal(labels.has('prof0'), true);
    assert.ok(queried.rules.length <= 96 && queried.bytes <= 48 * 1024);
  } finally {
    await opened.close();
  }
});
