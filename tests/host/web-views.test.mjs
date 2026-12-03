import test from 'node:test';
import assert from 'node:assert/strict';
import { decodeSource, exportHint, expression, matchingTheorems, replayStack } from '../../web/views.mjs';

test('decodeSource accepts printable ASCII and whitespace and rejects BOM or non-ASCII bytes', () => {
  const valid = new TextEncoder().encode('$c |- ph $.\t\r\n\f');
  assert.equal(decodeSource(valid, 'ok.mm'), '$c |- ph $.\t\r\n\f');
  assert.throws(() => decodeSource(new Uint8Array([0xef, 0xbb, 0xbf]), 'bom.mm'), /非 ASCII/);
  assert.throws(() => decodeSource(new Uint8Array([0x00]), 'nul.mm'), /字节 0/);
});

test('matchingTheorems filters by label or conclusion case-insensitively', () => {
  const items = [
    { label: 'id', goal: ['|-', '(', 'ph', '->', 'ph', ')'] },
    { label: 'mp', goal: ['|-', 'ps'] },
  ];
  assert.deepEqual(matchingTheorems(items, '').map((item) => item.label), ['id', 'mp']);
  assert.deepEqual(matchingTheorems(items, '->').map((item) => item.label), ['id']);
  assert.deepEqual(matchingTheorems(items, 'MP').map((item) => item.label), ['mp']);
});

test('replayStack projects checked core events at any position and formats expressions', () => {
  const events = [
    { label: 'wph', popped: 0, pushed: 1, result: ['wff', 'ph'] },
    { label: 'id', popped: 1, pushed: 1, result: ['|-', '(', 'ph', '->', 'ph', ')'] },
  ];
  assert.deepEqual(replayStack(events, 0), { prefix: [], stack: [] });
  assert.deepEqual(replayStack(events, 1).stack, [['wff', 'ph']]);
  assert.deepEqual(replayStack(events, 2).stack, [['|-', '(', 'ph', '->', 'ph', ')']]);
  assert.equal(expression(['|-', 'ph']), '|- ph');
  assert.equal(expression(null), '');
});

test('exportHint matches replay, repair, and construct completion states', () => {
  assert.match(exportHint('replay', null, null), /构造或修复会话/);
  assert.match(exportHint('construct', { data: { state: 'candidate' } }, null), /原生候选已完成/);
  assert.match(exportHint('construct', { data: { state: 'open' } }, null), /原生候选后/);
  assert.match(exportHint('construct', null, { state: 'complete' }), /核心已确认构造完成/);
  assert.match(exportHint('construct', null, { state: 'open' }), /手动构造完成/);
});
