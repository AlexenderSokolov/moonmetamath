const get = id => document.getElementById(id);
const statusNames = {
  valid: '独立 C 检查通过', invalid: '独立 C 检查拒绝了证明', incomplete: '独立 C 检查发现未完成的证明',
  timeout: '独立 C 检查超时', resource_limit: '独立 C 检查达到资源限制', cancelled: '独立 C 检查已取消',
  not_available: 'WebAssembly 检查器不可用', checker_error: '独立 C 检查器出错',
  unsupported: '此输入无法由独立 C 检查',
};
let latest;
let running;
let result;

function render() {
  get('c-check').disabled = !latest || !!running;
  get('c-check-result').hidden = !latest;
  if (!latest) return;
  const message = running ? (running === latest ? '正在独立检查…' : '请等待上一份证明检查结束。') : result ? statusNames[result.status] :
    '可在浏览器中发起独立 C 检查。';
  get('c-check-status').textContent = `${latest.filename} · ${message}`;
  const diagnostics = get('c-check-diagnostics');
  diagnostics.replaceChildren();
  for (const text of result?.evidence ?? []) {
    const item = document.createElement('li');
    item.textContent = text;
    diagnostics.append(item);
  }
  const identity = [result?.inputSha256 && `证明 SHA-256 ${result.inputSha256}`,
    result?.executableSha256 && `检查器 WebAssembly SHA-256 ${result.executableSha256}`].filter(Boolean);
  get('c-check-identity').textContent = identity.join('\n');
  const raw = [result?.stdout && `C stdout\n${result.stdout}`, result?.stderr && `C stderr\n${result.stderr}`].filter(Boolean).join('\n');
  get('c-check-output').hidden = !raw;
  get('c-check-raw').textContent = raw;
  get('c-check-source').hidden = !result?.sourceAvailable;
}

export function registerCCheckExport(blob, filename) {
  latest = { blob, filename };
  result = null;
  render();
}

function checkInWorker(buffer) {
  return new Promise(resolve => {
    const worker = new Worker(new URL('./c-check-worker.mjs', import.meta.url), { type: 'module' });
    function finish(checked) {
      clearTimeout(timer);
      worker.terminate();
      resolve(checked);
    }
    const timer = setTimeout(() => finish({ status: 'timeout', evidence: ['独立 C 检查超过 120 秒。'] }), 120000);
    worker.addEventListener('message', ({ data }) => {
      if (!data || !Object.hasOwn(statusNames, data.status) || !Array.isArray(data.evidence)) {
        finish({ status: 'checker_error', evidence: ['检查线程返回了不可识别的结果。'] });
      } else finish(data);
    }, { once: true });
    worker.addEventListener('error', event => {
      event.preventDefault();
      finish({ status: 'checker_error', evidence: [event.message || '检查线程未能启动。'] });
    }, { once: true });
    try {
      worker.postMessage(buffer, [buffer]);
    } catch (error) {
      finish({ status: 'checker_error', evidence: [error.message] });
    }
  });
}

get('c-check').addEventListener('click', async () => {
  if (!latest || running) return;
  const exported = latest;
  if (exported.blob.size > 64 * 1024 * 1024) {
    result = { status: 'resource_limit', evidence: ['导出的证明超过 64 MiB。'] };
    render();
    return;
  }

  running = exported;
  result = null;
  render();
  let checked;
  try {
    checked = await checkInWorker(await exported.blob.arrayBuffer());
  } catch (error) {
    checked = { status: 'checker_error', evidence: [error.message] };
  } finally {
    if (latest === exported) result = checked;
    running = null;
    render();
  }
});
