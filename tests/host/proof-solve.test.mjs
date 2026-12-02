import assert from 'node:assert/strict';
import { mkdtemp, readFile } from 'node:fs/promises';
import { join } from 'node:path';
import test from 'node:test';
import { root } from '../../bin/host.mjs';
import { solveProof } from '../../bin/proof-solve.mjs';

test('unknown-goal model intake searches a bounded visible window in a wide theory', async () => {
  const filler = Array.from({ length: 1001 }, (_, index) => `ax${index} $a t a $.`).join('\n');
  const text = `$c t a c $. ${filler} goal-rule $a t c $. target $p t c $= ? $. future $a t c $.`;
  const parent = await mkdtemp(join(root, 'artifacts', 'proof-solve-'));
  const out = join(parent, 'run');
  let calls = 0;
  const result = await solveProof({ bundle: { entry: 'wide.mm', sources: [{ source_id: 'wide.mm', text }] },
    target: 'target', out, policy: async observation => {
      calls++;
      assert.equal(observation.available_rules.some(rule => rule.label === 'goal-rule'), true);
      assert.equal(observation.available_rules.some(rule => ['target', 'future'].includes(rule.label)), false);
      assert.ok(observation.available_rules.length <= 96);
      assert.equal(Object.hasOwn(observation, 'answer'), false);
      assert.equal(Object.hasOwn(observation, 'sources'), false);
      return { transport: 'official-codex-cli-chatgpt-auth', exit_code: 0, stderr: '', reason: null,
        stdout: [
          { type: 'item.completed', item: { type: 'agent_message', text: JSON.stringify({ candidates: [
            { base: 'current', labels: ['goal-rule'] },
          ] }) } },
          { type: 'turn.completed', usage: { input_tokens: 7, output_tokens: 2 } },
        ].map(event => JSON.stringify(event)).join('\n') };
    } });
  assert.equal(calls, 1);
  assert.equal(result.visible_rules, 1002);
  assert.equal(result.status, 'verified');
  assert.equal(result.oracle.status, 'valid');
  const { value: input } = JSON.parse(await readFile(join(out, 'round-1/input.json')));
  assert.ok(input.bytes <= 48 * 1024);
  assert.ok(input.windows.some(window => window.matches === 1002));
});

test('an exact active hypothesis cannot be crowded out by earlier substring hits', async () => {
  const filler = Array.from({ length: 60 }, (_, index) => `oldh${index} $a t b $.`).join('\n');
  const text = `$c t a b z $. ${filler} ai-repair-candidate $p t b $= oldh0 $. \${ h $e t a $. goal-rule $a t z $. target $p t z $= ? $. $}`;
  const parent = await mkdtemp(join(root, 'artifacts', 'proof-solve-'));
  const out = join(parent, 'run');
  const result = await solveProof({ bundle: { entry: 'scope.mm', sources: [{ source_id: 'scope.mm', text }] }, target: 'target', out });
  assert.equal(result.status, 'verified');
  assert.match(result.export_label, /^moonmm-solve-/);
  const { value: step } = JSON.parse(await readFile(join(out, 'round-1/execution.json')));
  assert.deepEqual(step.proposal.candidates[0].labels, ['h', 'goal-rule']);
});

test('guided solve resets status from requested_rules when later rounds submit without completing', async () => {
  const text = '$c t a b c $. axa $a t a $. axb $a t b $. target $p t c $= ? $.';
  const parent = await mkdtemp(join(root, 'artifacts', 'proof-solve-'));
  const out = join(parent, 'run');
  let round = 0;
  const result = await solveProof({
    bundle: { entry: 'reset.mm', sources: [{ source_id: 'reset.mm', text }] },
    target: 'target', out,
    paired: { selection: 'evidence', pathLimit: 2 }, guided: true,
    policy: async observation => {
      round++;
      const path_id = observation.paths[0].path_id;
      const payload = round === 1
        ? { action: 'request_rules', first_candidate: null, second_candidate: null, request_rules: ['axa'] }
        : {
          action: 'submit', request_rules: [],
          first_candidate: { path_id, base: 'current', labels: ['axa'] },
          second_candidate: { path_id, base: 'current', labels: ['axb'] },
        };
      return {
        transport: 'official-codex-cli-chatgpt-auth', exit_code: 0, stderr: '', reason: null,
        stdout: [
          { type: 'item.completed', item: { type: 'agent_message', text: JSON.stringify(payload) } },
          { type: 'turn.completed', usage: { input_tokens: 10, output_tokens: 5 } },
        ].map(event => JSON.stringify(event)).join('\n'),
      };
    },
  });
  assert.equal(result.status, 'not_completed');
});

test('solveProof applies multi-typed-recent-8 ruleProfile across multiple syntax types', async () => {
  const filler = Array.from({ length: 40 }, (_, i) => `pad${i} $a |- a $.`).join('\n');
  const text = `$c var type term |- a b $. $v x al A $. vx $f var x $. hal $f type al $. ta $f term A $.
    ht $a type b $. kt $a term a $. ${filler}
    \${ h1 $e |- a $. recent-win $a |- b $. $}
    target $p |- b $= ? $.`;
  const parent = await mkdtemp(join(root, 'artifacts', 'proof-solve-'));
  const out = join(parent, 'run');
  let seen = [];
  await solveProof({
    bundle: { entry: 'multi.mm', sources: [{ source_id: 'multi.mm', text }] },
    target: 'target', out, ruleProfile: 'multi-typed-recent-8',
    policy: async observation => {
      seen = observation.available_rules.map(rule => rule.label);
      return {
        transport: 'official-codex-cli-chatgpt-auth', exit_code: 0, stderr: '', reason: null,
        stdout: [
          { type: 'item.completed', item: { type: 'agent_message', text: JSON.stringify({ candidates: [{ base: 'current', labels: ['pad0'] }] }) } },
          { type: 'turn.completed', usage: { input_tokens: 5, output_tokens: 2 } },
        ].map(event => JSON.stringify(event)).join('\n'),
      };
    },
  });
  assert.ok(seen.includes('ht'), 'expected type syntax rule from multi-typed-recent-8');
  assert.ok(seen.includes('kt'), 'expected term syntax rule from multi-typed-recent-8');
  assert.ok(seen.includes('recent-win'), 'expected recent goal rule from multi-typed-recent-8');
  const { value: input } = JSON.parse(await readFile(join(out, 'input.json'), 'utf8'));
  assert.equal(input.rule_profile, 'multi-typed-recent-8');
});
