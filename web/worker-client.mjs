export const BUDGETED_OPERATIONS = new Set(['load', 'verify', 'start', 'repair_start', 'replay', 'create_goal']);

export function formatDiagnostics(response) {
  const items = response.diagnostics || [];
  return items.map((d) => `${d.code}: ${d.message}${d.source && d.source !== 'request' ? `（${d.source}:${d.line || 1}:${d.column || 1}）` : ''}`).join('\n') || `请求未完成：${response.outcome || response.status}`;
}

export function validateGoalReport(report) {
  const counts = ['declaration_count', 'proof_count', 'verified_count', 'invalid_count', 'incomplete_count', 'not_checked_count'];
  if (!report || report.outcome !== 'incomplete' || report.complete !== false ||
      counts.some(key => !Number.isSafeInteger(report[key]) || report[key] < 0) ||
      report.incomplete_count !== 1 || report.invalid_count !== 0 || report.not_checked_count !== 0 ||
      report.proof_count !== report.verified_count + 1 || !Array.isArray(report.diagnostics) ||
      report.diagnostics.length !== 1 || report.diagnostics.some(item =>
        !item || item.code !== 'IncompleteProof' || typeof item.message !== 'string' || typeof item.source !== 'string' ||
        !['start', 'end', 'line', 'column'].every(key => Number.isSafeInteger(item[key])) ||
        item.start < 0 || item.end < item.start || item.line < 1 || item.column < 1)) {
    throw new Error('新目标返回了无效的验证报告。');
  }
  return report;
}

export function createWorkerManager({
  getBudget,
  onActiveError,
  onInvalidate,
  createWorker = () => new Worker(new URL('./worker.mjs', import.meta.url), { type: 'module' }),
} = {}) {
  let worker = null;
  let candidate = null;
  let serial = 0;
  let epoch = 0;

  function terminateClient(client, error = new Error('工作线程已终止。')) {
    if (!client) return;
    client.alive = false;
    client.worker.terminate();
    for (const pending of client.pending.values()) pending.reject(error);
    client.pending.clear();
  }

  function invalidate(error) {
    terminateClient(worker, error);
    terminateClient(candidate, error);
    worker = null;
    candidate = null;
    epoch += 1;
    onInvalidate?.();
  }

  function createClient() {
    const instance = createWorker();
    const client = { worker: instance, pending: new Map(), alive: true };
    instance.addEventListener('message', ({ data }) => {
      const pending = client.pending.get(data.request_id);
      if (!pending) return;
      client.pending.delete(data.request_id);
      if (!client.alive || pending.epoch !== epoch) {
        pending.reject(new Error('任务已取消。'));
      } else if (data.schema_version !== 1 || data.operation !== pending.operation) {
        pending.reject(new Error('内核响应协议不匹配。'));
      } else if (data.status !== 'ok') {
        pending.reject(new Error(formatDiagnostics(data)));
      } else pending.resolve(data);
    });
    instance.addEventListener('error', (event) => {
      event.preventDefault?.();
      const error = new Error(`内核启动或运行失败：${event.message || '请确认已构建 dist/moonmetamath-core.mjs，并通过本地服务器打开。'}`);
      if (worker === client) {
        invalidate(error);
        onActiveError?.(error);
      } else terminateClient(client, error);
    });
    return client;
  }

  function requestClient(client, operation, fields = {}) {
    if (!client?.alive) return Promise.reject(new Error('工作线程已终止；请重新加载。'));
    const request_id = `web-${++serial}`;
    return new Promise((resolve, reject) => {
      client.pending.set(request_id, { resolve, reject, operation, epoch });
      const limits = BUDGETED_OPERATIONS.has(operation) && fields.limits === undefined && typeof getBudget === 'function'
        ? { limits: { max_operations: getBudget() } } : {};
      client.worker.postMessage({ schema_version: 1, request_id, operation, ...fields, ...limits });
    });
  }

  function request(operation, fields = {}) {
    if (!worker) return Promise.reject(new Error('工作线程已终止；请重新加载。'));
    return requestClient(worker, operation, fields);
  }

  function requireCurrent(expectedEpoch, client, message = '任务已取消。') {
    if (expectedEpoch !== epoch || !client?.alive) throw new Error(message);
  }

  async function release(client, session, database = null, repair = null) {
    if (!client?.alive) return;
    if (repair && client.alive) {
      await requestClient(client, 'repair_close', { repair_id: repair }).catch(() => {});
    }
    if (session && client.alive) {
      await requestClient(client, 'close_session', { session_id: session }).catch(() => {});
    }
    if (database && client.alive) {
      await requestClient(client, 'unload_database', { database_id: database }).catch(() => {});
    }
  }

  async function runAtomicSwap(expectedEpoch, work, commit, { cancelMessage = '任务已取消。' } = {}) {
    if (expectedEpoch !== epoch) throw new Error(cancelMessage);
    if (candidate) {
      terminateClient(candidate, new Error(cancelMessage));
      candidate = null;
    }
    const next = createClient();
    candidate = next;
    try {
      const result = await work(next, (operation, fields) => requestClient(next, operation, fields));
      if (expectedEpoch !== epoch || candidate !== next || !next.alive) throw new Error(cancelMessage);
      terminateClient(worker);
      worker = next;
      candidate = null;
      commit(result);
      return result;
    } finally {
      if (candidate === next) candidate = null;
      if (worker !== next) terminateClient(next);
    }
  }

  function cancelCandidate(error) {
    if (!candidate) return false;
    const current = candidate;
    candidate = null;
    epoch += 1;
    terminateClient(current, error);
    return true;
  }

  return {
    get epoch() { return epoch; },
    get active() { return worker; },
    get candidate() { return candidate; },
    createClient,
    terminateClient,
    invalidate,
    request,
    requestClient,
    requireCurrent,
    release,
    runAtomicSwap,
    cancelCandidate,
  };
}
