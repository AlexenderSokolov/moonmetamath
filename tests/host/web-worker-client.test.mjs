import assert from 'node:assert/strict';
import test from 'node:test';
import { createWorkerManager, formatDiagnostics, validateGoalReport } from '../../web/worker-client.mjs';

function makeFakeWorker(handler) {
  const listeners = new Map();
  let terminated = false;
  return {
    get terminated() { return terminated; },
    addEventListener(type, fn) {
      if (!listeners.has(type)) listeners.set(type, []);
      listeners.get(type).push(fn);
    },
    emit(type, event) {
      for (const fn of listeners.get(type) ?? []) fn(event);
    },
    postMessage(message) {
      handler?.(message, data => this.emit('message', { data }), error => this.emit('error', error));
    },
    terminate() { terminated = true; },
  };
}

test('validateGoalReport accepts a valid single-incomplete goal report and rejects malformed ones', () => {
  const valid = {
    outcome: 'incomplete',
    complete: false,
    declaration_count: 10,
    proof_count: 3,
    verified_count: 2,
    invalid_count: 0,
    incomplete_count: 1,
    not_checked_count: 0,
    diagnostics: [{
      code: 'IncompleteProof', message: 'Proof contains ?', source: 'goal.mm',
      start: 10, end: 11, line: 2, column: 1,
    }],
  };
  assert.equal(validateGoalReport(valid), valid);
  assert.throws(() => validateGoalReport({ ...valid, outcome: 'valid' }), /无效的验证报告/);
  assert.throws(() => validateGoalReport({ ...valid, invalid_count: 1 }), /无效的验证报告/);
  assert.throws(() => validateGoalReport({ ...valid, proof_count: 2 }), /无效的验证报告/);
  assert.throws(() => validateGoalReport({ ...valid, diagnostics: [] }), /无效的验证报告/);
  assert.throws(() => validateGoalReport({ ...valid, diagnostics: [{ ...valid.diagnostics[0], code: 'Other' }] }), /无效的验证报告/);
});

test('formatDiagnostics formats source coordinates or falls back to outcome', () => {
  assert.equal(
    formatDiagnostics({ diagnostics: [{ code: 'UnknownLabel', message: 'bad', source: 'a.mm', line: 3, column: 4 }] }),
    'UnknownLabel: bad（a.mm:3:4）',
  );
  assert.equal(formatDiagnostics({ status: 'error', outcome: 'resource_limit' }), '请求未完成：resource_limit');
});

test('canceling a candidate swap leaves the active worker available', async () => {
  const created = [];
  const manager = createWorkerManager({
    createWorker: () => {
      const id = created.length;
      const worker = makeFakeWorker((message, reply) => {
        if (id === 0) reply({ schema_version: 1, request_id: message.request_id,
          operation: message.operation, status: 'ok', data: { usable: true } });
      });
      created.push(worker);
      return worker;
    },
  });
  await manager.runAtomicSwap(manager.epoch, async (_worker, call) => call('load', {}), () => {});
  const active = manager.active;
  const restore = manager.runAtomicSwap(manager.epoch, async (_worker, call) => call('load', {}), () => {
    assert.fail('canceled candidate must not commit');
  });
  const rejected = assert.rejects(restore, /canceled/);
  assert.equal(manager.cancelCandidate(new Error('canceled')), true);
  await rejected;
  assert.equal(created[1].terminated, true);
  assert.equal(manager.active, active);
  assert.equal(created[0].terminated, false);
  assert.equal((await manager.request('inspect')).data.usable, true);
});

test('worker manager isolates failed swaps, checks schema-1 protocol, and cancels via epoch', async () => {
  const created = [];
  let invalidated = 0;
  const manager = createWorkerManager({
    getBudget: () => 5000,
    onInvalidate: () => { invalidated++; },
    createWorker: () => {
      const id = created.length;
      const worker = makeFakeWorker((message, reply) => {
        if (id === 0) {
          queueMicrotask(() => reply({
            schema_version: 1, request_id: message.request_id, operation: message.operation,
            status: 'ok', data: { ok: true, limits: message.limits ?? null },
          }));
        } else if (id === 1) {
          queueMicrotask(() => reply({
            schema_version: 1, request_id: message.request_id, operation: 'wrong_op',
            status: 'ok', data: {},
          }));
        }
      });
      created.push(worker);
      return worker;
    },
  });

  let committed = null;
  await manager.runAtomicSwap(manager.epoch, async (_candidate, call) => {
    const res = await call('load', { entry: 'a.mm' });
    assert.deepEqual(res.data.limits, { max_operations: 5000 });
    const saved = await call('repair_start', { limits: { max_operations: 2000 } });
    assert.deepEqual(saved.data.limits, { max_operations: 2000 });
    return res.data;
  }, result => { committed = result; });
  assert.equal(committed.ok, true);
  assert.equal(created[0].terminated, false);

  await assert.rejects(
    manager.runAtomicSwap(manager.epoch, async (_candidate, call) => call('load', {}), () => {
      assert.fail('failed swap must not commit');
    }),
    /协议不匹配/,
  );
  assert.equal(created[1].terminated, true);
  assert.equal(created[0].terminated, false);

  const pending = manager.request('inspect', { session_id: 's-1' });
  manager.invalidate(new Error('cancelled'));
  await assert.rejects(pending, /cancelled/);
  assert.equal(created[0].terminated, true);
  assert.equal(invalidated, 1);
  assert.equal(manager.epoch, 1);
});

test('worker manager release isolates per-handle failures and concurrent swaps terminate superseded candidates', async () => {
  const created = [];
  const calls = [];
  let releaseSecond;
  const manager = createWorkerManager({
    createWorker: () => {
      const id = created.length;
      const worker = makeFakeWorker((message, reply) => {
        calls.push([id, message.operation]);
        if (id === 0) {
          queueMicrotask(() => {
            if (message.operation === 'repair_close') {
              reply({ schema_version: 1, request_id: message.request_id, operation: message.operation,
                status: 'error', diagnostics: [{ code: 'UnknownRepair', message: 'already closed' }] });
            } else {
              reply({ schema_version: 1, request_id: message.request_id, operation: message.operation, status: 'ok', data: {} });
            }
          });
        } else if (id === 1) {
          // Hang until superseded by concurrent swap.
          releaseSecond = () => reply({ schema_version: 1, request_id: message.request_id, operation: message.operation, status: 'ok', data: {} });
        } else if (id === 2) {
          queueMicrotask(() => reply({ schema_version: 1, request_id: message.request_id, operation: message.operation, status: 'ok', data: { ok: 2 } }));
        }
      });
      created.push(worker);
      return worker;
    },
  });

  await manager.runAtomicSwap(manager.epoch, async (_c, call) => call('load', {}), () => {});
  await manager.release(manager.active, 's-1', 'db-1', 'r-1');
  assert.deepEqual(calls.filter(([id]) => id === 0).map(([, op]) => op), ['load', 'repair_close', 'close_session', 'unload_database']);

  const firstSwap = manager.runAtomicSwap(manager.epoch, async (_c, call) => call('load', {}), () => {});
  const secondSwap = manager.runAtomicSwap(manager.epoch, async (_c, call) => call('load', {}), () => {});
  await assert.rejects(firstSwap, /已取消|终止/);
  await secondSwap;
  assert.equal(created[1].terminated, true);
  assert.equal(created[2].terminated, false);
  // Stale expectedEpoch rejects before terminating or spawning any worker.
  const beforeCount = created.length;
  await assert.rejects(
    manager.runAtomicSwap(manager.epoch - 1, async () => assert.fail('must not run'), () => {}),
    /已取消/,
  );
  assert.equal(created.length, beforeCount);
  assert.equal(created[2].terminated, false);
  releaseSecond?.();
});
