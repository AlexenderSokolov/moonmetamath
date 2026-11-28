import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { root } from '../bin/host.mjs';

const compilerVersion = '4.0.23';
const repository = 'metamath/metamath-exe';
const commit = '9898f5d1bb27045d764dd01672862a1c2a3b4f5e';
const sha256 = bytes => createHash('sha256').update(bytes).digest('hex');
const buildDirectory = resolve(root, 'dist/metamath-wasm');
const sourceDirectory = join(buildDirectory, 'source');
const lock = JSON.parse(readFileSync(join(root, 'tests/fixtures/manifest.json'), 'utf8'));
const sources = lock.supportFiles.filter(({ source }) => source.repo === repository && source.commit === commit &&
  /^(LICENSE\.TXT|README\.TXT|build\.sh|src\/[\w-]+\.[ch])$/.test(source.path));
if (!sources.some(({ source }) => source.path === 'src/metamath.c') ||
    !sources.some(({ source }) => source.path === 'LICENSE.TXT')) throw new Error('Pinned Metamath C source lock is missing.');

const localSdk = join(root, `.references/emsdk-${compilerVersion}`);
const localDriver = join(localSdk, 'upstream', 'emscripten', 'emcc.py');
const localConfig = join(localSdk, '.emscripten');
const useLocal = !process.env.EMCC && existsSync(localDriver) && existsSync(localConfig);
const activatedDriver = process.env.EMSDK && join(process.env.EMSDK, 'upstream', 'emscripten', 'emcc.py');
const defaultDriver = process.platform === 'win32' && activatedDriver && existsSync(activatedDriver) ? activatedDriver : 'emcc';
const emcc = process.env.EMCC || (useLocal ? localDriver : defaultDriver);
const pythonDriver = emcc.endsWith('.py');
const localPython = join(localSdk, 'python/3.13.3_64bit/python.exe');
const command = pythonDriver ? process.env.EMSDK_PYTHON || process.env.PYTHON ||
  (useLocal && existsSync(localPython) ? localPython : 'python') : emcc;
const prefix = pythonDriver ? [emcc] : [];
const env = useLocal ? { ...process.env, EM_CONFIG: localConfig } : process.env;

const detected = spawnSync(command, [...prefix, '--version'], { encoding: 'utf8', env });
if (detected.error || detected.status !== 0 || !/\b4\.0\.23\b/.test(detected.stdout)) {
  throw new Error(`Emscripten ${compilerVersion} required. Activate that SDK or set EMCC to its compiler. ` +
    (detected.error?.message || detected.stderr || detected.stdout || 'Compiler unavailable.'));
}

for (const { path, source, sha256: expected } of sources) {
  const bytes = readFileSync(resolve(root, path));
  if (sha256(bytes) !== expected) throw new Error(`Pinned Metamath C input differs: ${path}`);
  const copy = join(sourceDirectory, source.path);
  mkdirSync(dirname(copy), { recursive: true });
  writeFileSync(copy, bytes);
}

// Use the synchronous command-line code path inside the Worker. The upstream
// interactive browser terminal requires an async input import and Asyncify.
const flags = ['-std=c99', '-O2', '-U__EMSCRIPTEN__', '-sMODULARIZE=1', '-sEXPORT_ES6=1', '-sENVIRONMENT=worker',
  '-sINVOKE_RUN=0', '-sEXIT_RUNTIME=1', '-sFORCE_FILESYSTEM=1', '-sEXPORTED_RUNTIME_METHODS=FS,callMain',
  '-sALLOW_MEMORY_GROWTH=1', '-sMAXIMUM_MEMORY=536870912', '-sSTACK_SIZE=4194304'];
const compilationUnits = sources.map(({ source }) => source.path).filter(path => path.endsWith('.c'));
const args = [...flags, ...compilationUnits, '-o', '../metamath.mjs'];
const compiled = spawnSync(command, [...prefix, ...args], { cwd: sourceDirectory, env, stdio: 'inherit' });
if (compiled.error || compiled.status !== 0) throw compiled.error ?? new Error(`Emscripten exited ${compiled.status}`);

writeFileSync(join(sourceDirectory, 'BUILD.txt'), `Metamath C / WebAssembly\n${repository}@${commit}\n` +
  `Build from this directory with Emscripten ${compilerVersion}:\nemcc ${args.join(' ')}\n`);
const archive = spawnSync('tar', ['-czf', join(buildDirectory, 'source.tar.gz'), '-C', sourceDirectory,
  'BUILD.txt', ...sources.map(({ source }) => source.path)], { stdio: 'inherit' });
if (archive.error || archive.status !== 0) throw archive.error ?? new Error(`Source archive creation exited ${archive.status}`);

const files = Object.fromEntries(['metamath.mjs', 'metamath.wasm', 'source.tar.gz'].map(file => {
  const bytes = readFileSync(join(buildDirectory, file));
  return [file, { sha256: sha256(bytes), bytes: bytes.length }];
}));
const manifest = {
  schema_version: 1, source: { repo: repository, commit, license: 'GPL-2.0-or-later' },
  compiler: detected.stdout.split(/\r?\n/)[0], emcc_args: args, files,
  source_files: Object.fromEntries(sources.map(({ source, sha256: digest }) => [source.path, digest])),
};
writeFileSync(join(buildDirectory, 'build.json'), JSON.stringify(manifest, null, 2) + '\n');
console.log(`Built Metamath C WebAssembly (${files['metamath.wasm'].bytes} bytes) in dist/metamath-wasm.`);
