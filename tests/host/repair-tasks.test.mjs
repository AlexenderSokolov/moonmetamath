import assert from 'node:assert/strict';
import { mkdir, mkdtemp, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { test } from 'node:test';
import { coreClient, root } from '../../bin/host.mjs';
import { loadRepairTasks } from '../../bin/repair-tasks.mjs';
import { verify } from '../../scripts/oracle.mjs';

function ok(result) {
  assert.equal(result.status, 'ok', JSON.stringify(result.diagnostics));
  return result.data;
}

test('the twelve locked repair seeds fail at a reproducible step and their fixed repairs pass the independent checker', async () => {
  const request = await coreClient();
  const tasks = await loadRepairTasks(request);
  assert.equal(tasks.filter(task => task.category === 'controlled').length, 8);
  assert.deepEqual(tasks.filter(task => task.reference).map(task => task.reference.theorem), ['th1', 'theorem1', 'syl', 'jca']);
  assert.equal(tasks.filter(task => task.answer.base === 'checkpoint').length, 4);

  const artifactRoot = join(root, 'artifacts');
  await mkdir(artifactRoot, { recursive: true });
  const directory = await mkdtemp(join(artifactRoot, 'repair-fixture-oracle-'));
  for (const task of tasks) {
    const { database_id } = ok(request({ operation: 'load', ...task.bundle }));
    const report = request({ operation: 'verify', database_id });
    assert.equal(report.outcome, 'incomplete', task.id);
    assert.equal(report.data.incomplete_count, 1, task.id);
    const { session_id, view: initial } = ok(request({ operation: 'start', database_id, target_label: task.target_label }));
    assert.deepEqual(initial.goal, task.goal, task.id);
    const step = label => request({ operation: 'apply_label', session_id, label });
    for (const label of [...task.initial_labels, ...task.first_labels.slice(0, -1)]) ok(step(label));
    const before = ok(request({ operation: 'inspect', session_id })).view;
    const failed = step(task.first_labels.at(-1));
    assert.equal(failed.status, 'error', task.id);
    assert.equal(failed.diagnostics[0].code, task.expected_code, task.id);
    assert.deepEqual(ok(request({ operation: 'inspect', session_id })).view, before, task.id);

    if (task.answer.base === 'checkpoint') {
      ok(request({ operation: 'rewind', session_id, successful_step_count: task.initial_labels.length }));
    }
    for (const label of task.answer.labels) ok(step(label));
    assert.equal(ok(request({ operation: 'finish', session_id })).view.state, 'complete', task.id);
    const candidate = ok(request({ operation: 'export', session_id, new_label: 'repair-proof' }));
    const positive = join(directory, `${task.id}-repaired.mm`);
    const negative = join(directory, `${task.id}-failed.mm`);
    const source = task.bundle.sources[0].text;
    assert.equal(source.split('$= ? $.').length, 2, task.id);
    await writeFile(positive, candidate.text, { flag: 'wx' });
    const failedProof = [...task.initial_labels, ...task.first_labels].join(' ');
    await writeFile(negative, source.replace('$= ? $.', () => `$= ${failedProof} $.`), { flag: 'wx' });
    assert.equal((await verify(positive, join(directory, `${task.id}-positive`))).status, 'valid', task.id);
    assert.equal((await verify(negative, join(directory, `${task.id}-negative`))).status, 'invalid', task.id);
    ok(request({ operation: 'close_session', session_id }));
    ok(request({ operation: 'unload_database', database_id }));
  }
});
