import assert from 'node:assert/strict';
import { copyFile, mkdir, mkdtemp, readFile, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import test from 'node:test';
import { coreClient, readBundle, root } from '../../bin/host.mjs';
import { verify } from '../../scripts/oracle.mjs';
import { affectedProgramClaims, programInputHashes } from '../../scripts/program-verification-impact.mjs';

test('actual edits in an isolated copy select the affected production obligations', async () => {
  const before = programInputHashes(root);
  await mkdir(join(root, 'artifacts'), { recursive: true });
  const directory = await mkdtemp(join(root, 'artifacts', 'program-impact-'));
  for (const file of Object.keys(before)) {
    const destination = join(directory, file);
    await mkdir(dirname(destination), { recursive: true });
    await copyFile(join(root, file), destination);
  }
  assert.deepEqual(affectedProgramClaims(before, programInputHashes(directory)), []);
  const append = join(directory, 'src/proof_budget/append.mbt');
  const original = await readFile(append, 'utf8');
  assert.match(original, /additional <= limit - used/);
  await writeFile(append, original.replace('additional <= limit - used', 'additional < limit - used'));
  assert.deepEqual(affectedProgramClaims(before, programInputHashes(directory)).map(claim => claim.id),
    ['substitution', 'repair', 'paired_search', 'goal_planning']);
  await copyFile(join(root, 'src/proof_budget/append.mbt'), append);
  const charge = join(directory, 'src/proof_budget/charge.mbt');
  const charging = await readFile(charge, 'utf8');
  assert.match(charging, /\n  used \+ amount\n/);
  await writeFile(charge, charging.replace('\n  used + amount\n', '\n  used + amount - 1\n'));
  const claims = affectedProgramClaims(before, programInputHashes(directory));
  assert.deepEqual(claims.map(claim => claim.id), ['repair', 'paired_search']);
  assert.ok(claims.every(claim => claim.obligations.includes("charge_work'vc")));
});

test('substitution accepts the exact limit and preserves the preceding step above it', async () => {
  const request = await coreClient();
  const source = readBundle(join(root, 'examples/program-verification/token-limit.mm'));
  const loaded = request({ operation: 'load', ...source });
  assert.equal(loaded.status, 'ok');

  for (const limit of [2, 3]) {
    const started = request({
      operation: 'start',
      database_id: loaded.data.database_id,
      target_label: 'goal',
      limits: { max_expression_tokens: limit },
    });
    assert.equal(started.status, 'ok');
    const session_id = started.data.session_id;
    const seed = request({ operation: 'apply_label', session_id, label: 'seed' });
    assert.equal(seed.status, 'ok');
    const substitution = request({ operation: 'apply_label', session_id, label: 'dup' });
    if (limit === 2) {
      assert.equal(substitution.status, 'error');
      assert.equal(substitution.outcome, 'resource_limit');
      assert.equal(substitution.diagnostics[0].code, 'ResourceLimit');
      const after = request({ operation: 'inspect', session_id });
      assert.deepEqual(after.data.view, seed.data.view);
      assert.deepEqual(after.data.view.stack, [['t', 'a']]);
    } else {
      assert.equal(substitution.status, 'ok');
      const finished = request({ operation: 'finish', session_id });
      assert.equal(finished.status, 'ok');
      assert.deepEqual(finished.data.view.stack, [['t', 'a', 'a']]);
      assert.equal(finished.data.view.successful_step_count, 2);
      const exported = request({ operation: 'export', session_id, new_label: 'at-limit' });
      assert.equal(exported.status, 'ok');
      assert.match(exported.data.text, /at-limit \$p t a a \$= seed dup \$\./);
      const parent = join(root, 'artifacts');
      await mkdir(parent, { recursive: true });
      const output = await mkdtemp(join(parent, 'program-boundary-'));
      const file = join(output, 'at-limit.mm');
      await writeFile(file, exported.data.text);
      const checked = await verify(file, join(output, 'oracle'));
      assert.equal(checked.status, 'valid', JSON.stringify(checked));
    }
    assert.equal(request({ operation: 'close_session', session_id }).status, 'ok');
  }
});
