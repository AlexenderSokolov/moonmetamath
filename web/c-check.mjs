const get = id => document.getElementById(id);
const statusNames = {
  valid: '独立 C 检查通过', invalid: '独立 C 检查拒绝了证明', incomplete: '独立 C 检查发现未完成的证明',
  timeout: '独立 C 检查超时', resource_limit: '独立 C 检查达到资源限制', cancelled: '独立 C 检查已取消',
  not_available: 'WebAssembly 检查器不可用', checker_error: '独立 C 检查器出错',
  unsupported: '此输入无法由独立 C 检查',
};
let latestExport;
let selectedFile;
let displayed;
let running;
let result;

function render() {
  get('c-check').disabled = !latestExport || !!running;
  get('c-check-file').disabled = !!running;
  get('c-check-file-submit').disabled = !selectedFile || !!running;
  get('c-check-result').hidden = !displayed;
  if (!displayed) return;
  const message = running ? (running === displayed ? '正在独立检查…' : '请等待上一份证明检查结束。') : result ? statusNames[result.status] :
    '可在浏览器中发起独立 C 检查。';
  get('c-check-status').textContent = `${displayed.filename} · ${message}`;
  get('c-check-input-source').textContent = displayed.source === 'file' ? '本机文件' : '刚导出的证明';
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

function show(input) {
  displayed = input;
  result = null;
  get('c-check-output').open = false;
}

export function registerCCheckExport(blob, filename) {
  latestExport = { blob, filename, source: 'export' };
  if (!displayed || displayed.source === 'export') show(latestExport);
  render();
}

function checkInWorker(blob) {
  return new Promise(resolve => {
    let worker;
    let settled = false;
    function finish(checked) {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      worker?.terminate();
      resolve(checked);
    }
    const timer = setTimeout(() => finish({ status: 'timeout', evidence: ['读取文件和独立 C 检查合计超过 120 秒。'] }), 120000);
    Promise.resolve().then(() => blob.arrayBuffer()).then(buffer => {
      if (settled) return;
      worker = new Worker(new URL('./c-check-worker.mjs', import.meta.url), { type: 'module' });
      worker.addEventListener('message', ({ data }) => {
        if (!data || !Object.hasOwn(statusNames, data.status) || !Array.isArray(data.evidence)) {
          finish({ status: 'checker_error', evidence: ['检查线程返回了不可识别的结果。'] });
        } else finish(data);
      }, { once: true });
      worker.addEventListener('error', event => {
        event.preventDefault();
        finish({ status: 'checker_error', evidence: [event.message || '检查线程未能启动。'] });
      }, { once: true });
      worker.postMessage(buffer, [buffer]);
    }).catch(error => finish({ status: 'checker_error', evidence: [error.message] }));
  });
}

async function check(input) {
  if (!input || running) return;
  show(input);
  running = input;
  render();
  const checked = input.blob.size > 64 * 1024 * 1024
    ? { status: 'resource_limit', evidence: ['证明文件超过 64 MiB。'] }
    : await checkInWorker(input.blob);
  if (displayed === input) result = checked;
  if (input === selectedFile) {
    selectedFile = null;
    get('c-check-file').value = '';
  }
  running = null;
  render();
}

get('c-check').addEventListener('click', () => check(latestExport));
get('c-check-file').addEventListener('change', event => {
  const file = event.currentTarget.files?.[0];
  selectedFile = file ? { blob: file, filename: file.name, source: 'file' } : null;
  if (selectedFile) show(selectedFile);
  else if (displayed?.source === 'file') show(latestExport);
  render();
});
get('c-check-file-form').addEventListener('submit', event => {
  event.preventDefault();
  check(selectedFile);
});
