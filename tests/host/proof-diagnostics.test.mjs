import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { spawn, spawnSync } from 'node:child_process';
import { createInterface } from 'node:readline';
import { root, coreClient } from '../../bin/host.mjs';

// Inputs live under this round's artifacts; outputs are never deleted.
const dir = join(root, 'artifacts', 'proof-diagnostics-large-library', 'host-tests-' + Date.now());
mkdirSync(dir, { recursive: true });
const NL = String.fromCharCode(10);
const CRLF = String.fromCharCode(13) + NL;

// The shared fixture puts the failing proof on line 4, where the declaration's
// own span is 18..36 (bytes) and the proof starts at byte 30.
const fixture = proof => '$c t $.' + NL + 'a $a t $.' + NL + 'p $p t $=' + NL + '  ' + proof + ' $.' + NL;
const ordinaryText = fixture('a missing');
const compressedText = fixture('( a ) U?');

// Dispatcher, CLI and stdio must agree on these values. They are written out
// literally rather than recomputed by the new locator helpers.
const ordinarySpan = { code: 'UnknownLabel', source: 'probe.mm', start: 32, end: 39, line: 4, column: 5 };
const compressedSpan = { code: 'DanglingCompressedPrefix', source: 'probe.mm', start: 37, end: 38, line: 4, column: 10 };
const includeSpan = { code: 'UnknownLabel', source: 'child.mm', start: 32, end: 39, line: 4, column: 5 };

function pick(diagnostic) {
  return {
    code: diagnostic.code, source: diagnostic.source, start: diagnostic.start,
    end: diagnostic.end, line: diagnostic.line, column: diagnostic.column,
  };
}

async function dispatcherSpan(entry, sources) {
  const client = await coreClient();
  client({ operation: 'reset' });
  const load = client({ operation: 'load', entry, sources });
  assert.equal(load.status, 'ok', JSON.stringify(load.diagnostics));
  const verify = client({ operation: 'verify', database_id: load.data.database_id });
  assert.equal(verify.outcome, 'invalid');
  assert.equal(verify.diagnostics.length, 1);
  return pick(verify.diagnostics[0]);
}

test('dispatcher reports ordinary, compressed and included proof failures at the triggering token', async () => {
  assert.deepEqual(await dispatcherSpan('probe.mm', [{ source_id: 'probe.mm', text: ordinaryText }]), ordinarySpan);
  assert.deepEqual(await dispatcherSpan('probe.mm', [{ source_id: 'probe.mm', text: compressedText }]), compressedSpan);
  assert.deepEqual(await dispatcherSpan('main.mm', [
    { source_id: 'main.mm', text: '$[ child.mm $]' + NL },
    { source_id: 'child.mm', text: ordinaryText },
  ]), includeSpan);
});

function cli(args) {
  const result = spawnSync(process.execPath, ['bin/moonmetamath.mjs', ...args], {
    cwd: root, encoding: 'utf8', timeout: 60000,
  });
  return { ...result, json: JSON.parse(result.stdout.trim()) };
}

test('file CLI keeps the same code, span, outcome and exit code', () => {
  const ordinaryFile = join(dir, 'ord.mm');
  const compressedFile = join(dir, 'comp.mm');
  const childFile = join(dir, 'child.mm');
  const mainFile = join(dir, 'main.mm');
  writeFileSync(ordinaryFile, ordinaryText);
  writeFileSync(compressedFile, compressedText);
  writeFileSync(childFile, ordinaryText);
  writeFileSync(mainFile, '$[ child.mm $]' + NL);
  for (const [file, expected] of [
    [ordinaryFile, { ...ordinarySpan, source: 'ord.mm' }],
    [compressedFile, { ...compressedSpan, source: 'comp.mm' }],
    [mainFile, includeSpan],
  ]) {
    const result = cli(['verify', file]);
    assert.equal(result.status, 1, result.stdout + result.stderr);
    assert.equal(result.json.operation, 'verify');
    assert.equal(result.json.outcome, 'invalid');
    assert.deepEqual(pick(result.json.diagnostics[0]), expected);
  }
});

test('persistent stdio process reports the same spans using handles from responses', async () => {
  const entry = "import {runStdio} from './bin/stdio.mjs';await runStdio(process.argv.slice(1));";
  const child = spawn(process.execPath, ['--input-type=module', '-e', entry], { stdio: ['pipe', 'pipe', 'pipe'] });
  const deadline = setTimeout(() => child.kill('SIGKILL'), 60000);
  const iterator = createInterface({ input: child.stdout })[Symbol.asyncIterator]();
  const ended = new Promise(resolve => child.on('close', resolve));
  let sequence = 0;
  async function call(operation, fields = {}) {
    sequence += 1;
    const request = JSON.stringify({ schema_version: 1, request_id: 'span-' + sequence, operation, ...fields });
    child.stdin.write(request + NL);
    const response = JSON.parse((await iterator.next()).value);
    assert.equal(response.request_id, 'span-' + sequence);
    return response;
  }
  try {
    for (const [source, sources, expected] of [
      ['probe.mm', [{ source_id: 'probe.mm', text: ordinaryText }], ordinarySpan],
      ['probe.mm', [{ source_id: 'probe.mm', text: compressedText }], compressedSpan],
      ['main.mm', [
        { source_id: 'main.mm', text: '$[ child.mm $]' + NL },
        { source_id: 'child.mm', text: ordinaryText },
      ], includeSpan],
    ]) {
      await call('reset');
      const load = await call('load', { entry: source, sources });
      assert.equal(load.status, 'ok', JSON.stringify(load.diagnostics));
      const database_id = load.data.database_id;
      const verify = await call('verify', { database_id });
      assert.equal(verify.outcome, 'invalid');
      assert.deepEqual(pick(verify.diagnostics[0]), expected);
      assert.equal((await call('unload_database', { database_id })).status, 'ok');
    }
  } finally {
    child.stdin.end();
    await ended;
    clearTimeout(deadline);
  }
});

// Session fixture: the declaration span is 18..34, or 18..36 while the proof
// body is still open. Interactive errors deliberately keep that whole
// declaration span instead of moving to the failing proof token.
const sessionText = '$c t $.' + NL + 'a $a t $.' + NL + 'p $p t $=' + NL + '  a a $.' + NL;
const sessionSpan = { start: 18, end: 36, line: 3, column: 1 };

test('interactive failures keep the declaration span and leave the session untouched', async () => {
  const client = await coreClient();
  client({ operation: 'reset' });
  const load = client({ operation: 'load', entry: 'probe.mm', sources: [{ source_id: 'probe.mm', text: sessionText }] });
  const database_id = load.data.database_id;
  const started = client({ operation: 'start', database_id, target_label: 'p' });
  const session_id = started.data.session_id;
  const initial = started.data.view;

  const badPreview = client({ operation: 'preview', session_id, label: 'missing' });
  assert.equal(badPreview.status, 'error');
  assert.equal(badPreview.outcome, null);
  assert.deepEqual(pick(badPreview.diagnostics[0]), { ...sessionSpan, code: 'UnknownLabel', source: 'probe.mm' });
  assert.deepEqual(client({ operation: 'inspect', session_id }).data.view, initial);

  assert.equal(client({ operation: 'apply_label', session_id, label: 'a' }).status, 'ok');
  const afterOne = client({ operation: 'inspect', session_id }).data.view;
  assert.equal(afterOne.successful_step_count, 1);

  const badApply = client({ operation: 'apply_label', session_id, label: 'missing' });
  assert.equal(badApply.status, 'error');
  assert.deepEqual(pick(badApply.diagnostics[0]), { ...sessionSpan, code: 'UnknownLabel', source: 'probe.mm' });
  assert.deepEqual(client({ operation: 'inspect', session_id }).data.view, afterOne);

  assert.equal(client({ operation: 'apply_label', session_id, label: 'a' }).status, 'ok');
  const afterTwo = client({ operation: 'inspect', session_id }).data.view;
  assert.equal(afterTwo.successful_step_count, 2);

  const extra = client({ operation: 'finish', session_id });
  assert.equal(extra.status, 'error');
  assert.deepEqual(pick(extra.diagnostics[0]), { ...sessionSpan, code: 'ExtraFinalStack', source: 'probe.mm' });
  assert.deepEqual(client({ operation: 'inspect', session_id }).data.view, afterTwo);

  const rewound = client({ operation: 'rewind', session_id, successful_step_count: 1 });
  assert.equal(rewound.status, 'ok');
  assert.equal(rewound.data.view.successful_step_count, 1);
  const finished = client({ operation: 'finish', session_id });
  assert.equal(finished.status, 'ok');
  assert.equal(finished.data.view.state, 'complete');
  const complete = finished.data.view;

  const closed = { ...sessionSpan, code: 'SessionClosed', source: 'probe.mm' };
  assert.deepEqual(pick(client({ operation: 'apply_label', session_id, label: 'a' }).diagnostics[0]), closed);
  assert.deepEqual(client({ operation: 'inspect', session_id }).data.view, complete);
  assert.deepEqual(pick(client({ operation: 'preview', session_id, label: 'a' }).diagnostics[0]), closed);
  assert.deepEqual(client({ operation: 'inspect', session_id }).data.view, complete);
});

test('CLI action_index still counts requested actions while proof diagnostics count source bytes', () => {
  const file = join(dir, 'session.mm');
  const actions = join(dir, 'actions.json');
  writeFileSync(file, sessionText);
  writeFileSync(actions, JSON.stringify([
    { operation: 'apply_label', label: 'a' },
    { operation: 'apply_label', label: 'missing' },
  ]));
  const result = cli(['session', file, '--theorem', 'p', '--actions', actions]);
  assert.equal(result.status, 1, result.stdout + result.stderr);
  assert.equal(result.json.operation, 'apply_label');
  assert.deepEqual(pick(result.json.diagnostics[0]), { ...sessionSpan, code: 'UnknownLabel', source: 'session.mm' });
  const context = result.json.session_context;
  assert.equal(context.phase, 'action');
  assert.equal(context.action_index, 1);
  assert.equal(context.successful_action_count, 1);
  assert.deepEqual(context.successful_actions, [{ operation: 'apply_label', label: 'a' }]);
  assert.equal(context.view.successful_step_count, 1);
  assert.deepEqual(context.view.stack, [['t']]);
});

// Two proof pairs known to be equivalent: one hypothesis-free, one driven by an
// essential hypothesis. Each pair must agree across both proof styles, LF and
// CRLF, extra spacing/comments, and a consistent renaming of labels and
// variables. The event lists are not required to match item for item.
const pairs = [
  {
    target: 'th',
    goal: ['|-', 'p'],
    setup: ['$c wff |- $.', '$v p $.', 'wp $f wff p $.', 'ax $a |- p $.'],
    proofs: [
      'th $p |- p $= wp ax $.',
      'th $p |- p $= ( ax ) AB $.',
      '$( note $) th $p |- p $= wp  ax $.',
      'th $p |- p $= (  ax  )   AB   $.',
    ],
    renamed: {
      setup: ['$c wff |- $.', '$v q $.', 'wq $f wff q $.', 'axq $a |- q $.'],
      proofs: ['thx $p |- q $= wq axq $.', 'thx $p |- q $= ( axq ) AB $.'],
    },
  },
  {
    target: 'id',
    goal: ['|-', 'p'],
    setup: ['$c wff |- $.', '$v p $.', 'wp $f wff p $.', 'hyp $e |- p $.'],
    proofs: [
      'id $p |- p $= hyp $.',
      'id $p |- p $= ( ) B $.',
      '$( note $) id $p |- p $= hyp $.',
      'id $p |- p $= (  )  B  $.',
    ],
    renamed: {
      setup: ['$c wff |- $.', '$v q $.', 'wq $f wff q $.', 'hypq $e |- q $.'],
      proofs: ['idx $p |- q $= hypq $.', 'idx $p |- q $= ( ) B $.'],
    },
  },
];

async function replayShape(lines, newline, target) {
  const client = await coreClient();
  client({ operation: 'reset' });
  const load = client({ operation: 'load', entry: 'v.mm', sources: [{ source_id: 'v.mm', text: lines.join(newline) + newline }] });
  assert.equal(load.status, 'ok', JSON.stringify(load.diagnostics));
  const database_id = load.data.database_id;
  const verify = client({ operation: 'verify', database_id });
  const replay = client({ operation: 'replay', database_id, target_label: target });
  assert.equal(replay.status, 'ok', JSON.stringify(replay.diagnostics));
  return {
    outcome: verify.outcome,
    target: replay.data.view.target_label,
    goal: replay.data.view.goal,
    stack: replay.data.view.stack,
  };
}

test('equivalent ordinary and compressed proofs agree across layout and renaming', async () => {
  for (const pair of pairs) {
    const expected = { outcome: 'valid', target: pair.target, goal: pair.goal, stack: [pair.goal] };
    const renameTarget = pair.renamed.proofs[0].split(' ')[0];
    const renamedExpected = { outcome: 'valid', target: renameTarget, goal: ['|-', 'q'], stack: [['|-', 'q']] };
    for (const newline of [NL, CRLF]) {
      const layout = newline === NL ? 'LF' : 'CRLF';
      for (const proof of pair.proofs) {
        assert.deepEqual(
          await replayShape(pair.setup.concat(proof), newline, pair.target), expected, proof + ' with ' + layout,
        );
      }
      for (const proof of pair.renamed.proofs) {
        assert.deepEqual(
          await replayShape(pair.renamed.setup.concat(proof), newline, renameTarget), renamedExpected,
          proof + ' with ' + layout,
        );
      }
    }
  }
});
