import { spawn } from 'node:child_process';
import { existsSync } from 'node:fs';
import { lstat, mkdir, readFile, readdir, realpath, writeFile } from 'node:fs/promises';
import { dirname, isAbsolute, join, relative, resolve } from 'node:path';
import { readFileSync } from 'node:fs';
import { root, toolchain } from './common.mjs';
import { hashBytes, hashJson } from '../bin/repair-search-journal.mjs';

const moduleFiles = ['moon.mod', 'moon.mod.json'];
export const packageFiles = ['moon.pkg', 'moon.pkg.json'];
const generated = new Set(['.git', '.agents', '.codex', '.moon', '.mooncakes', '.refs', '.references', '.toolchains',
  '.work', '_build', 'target', 'artifacts', 'dist', 'node_modules']);
const input = /(?:^moon\.(?:mod|pkg)(?:\.json)?$|\.(?:mbt(?:\.md)?|mbti|mbtx|h|c|js|wasm|wat)$)/;
const lock = JSON.parse(readFileSync(join(root, 'scripts', 'toolchain.lock.json')));
const comparer = (a, b) => a < b ? -1 : a > b ? 1 : 0;

export function inside(root, file) {
  const name = relative(root, file).replaceAll('\\', '/');
  return name === '..' || name.startsWith('../') || isAbsolute(name) ? null : name;
}

export function localFile(root, file) {
  if (typeof file !== 'string' || file.includes('\\') || file.includes(':') ||
      file.split('/').some(part => part === '' || part === '.' || part === '..' || part.includes('\0'))) {
    throw new Error(`Non-local source path: ${file}`);
  }
  return join(root, ...file.split('/'));
}

export async function captureSources(project, snapshot) {
  const source = await realpath(project);
  const outputRoot = await realpath(dirname(snapshot));
  if (!moduleFiles.some(file => existsSync(join(source, file)))) throw new Error('Project must contain moon.mod or moon.mod.json.');
  await mkdir(snapshot);
  const files = {}, skipped = [];
  const packageDirs = [];
  async function visit(directory, prefix) {
    const entries = (await readdir(directory, { withFileTypes: true })).sort((a, b) => comparer(a.name, b.name));
    if (prefix && entries.some(entry => moduleFiles.includes(entry.name))) return;
    if (entries.some(entry => packageFiles.includes(entry.name))) packageDirs.push(prefix || '.');
    for (const entry of entries) {
      if (generated.has(entry.name)) continue;
      const file = prefix ? `${prefix}/${entry.name}` : entry.name;
      const path = join(directory, entry.name);
      if (path === outputRoot) continue;
      if (entry.isSymbolicLink()) { skipped.push({ file, reason: 'link_or_reparse_point' }); continue; }
      if (entry.isDirectory()) await visit(path, file);
      else if (entry.isFile() && input.test(entry.name)) {
        if (!(await lstat(path)).isFile()) throw new Error(`Source changed type while reading ${file}.`);
        const data = await readFile(path);
        const output = localFile(snapshot, file);
        await mkdir(dirname(output), { recursive: true });
        await writeFile(output, data, { flag: 'wx' });
        files[file] = hashBytes(data);
      }
    }
  }
  await visit(source, '');
  return { files, package_dirs: packageDirs.sort(comparer), skipped, sha256: hashJson(files) };
}

export async function verifiedSources(snapshot, manifest, destination) {
  if (manifest.sha256 !== hashJson(manifest.files)) throw new Error('Invalid source manifest digest.');
  if (destination) await mkdir(destination);
  const base = await realpath(snapshot);
  for (const [file, digest] of Object.entries(manifest.files)) {
    const path = localFile(snapshot, file);
    if (!(await lstat(path)).isFile() || inside(base, await realpath(path)) !== file) {
      throw new Error(`Snapshot source escapes its archive: ${file}`);
    }
    const data = await readFile(path);
    if (hashBytes(data) !== digest) throw new Error(`Snapshot source changed: ${file}`);
    if (destination) {
      const output = localFile(destination, file);
      await mkdir(dirname(output), { recursive: true });
      await writeFile(output, data, { flag: 'wx' });
    }
  }
}

// Avoid passing service credentials through to a module's executable tests.
export function cleanEnvironment(env) {
  const clean = {};
  for (const key of Object.keys(env)) {
    if (/^(PATH|PATHEXT|SystemRoot|wINDIR|COMSPEC|TEMP|TMP|TMPDIR|MOON_HOME|RUSTUP_HOME|HTTP_PROXY_DISABLED|Z3PATH|LANG|LC_ALL)$/i.test(key)) {
      clean[key] = env[key];
    }
  }
  if (env.USERPROFILE) clean.USERPROFILE = env.USERPROFILE;
  if (env.HOME) clean.HOME = env.HOME;
  return clean;
}

export async function execute(executable, args, { cwd, env, timeout = 120000 }) {
  return new Promise(resolveRun => {
    const started = Date.now();
    const child = spawn(executable, args, { cwd, env, stdio: ['ignore', 'pipe', 'pipe'], windowsHide: true });
    const buffers = { stdout: [], stderr: [] };
    let bytes = 0, error = null, failure = null;
    const stop = reason => {
      if (failure) return;
      failure = reason;
      if (process.platform === 'win32' && child.pid) {
        const killer = spawn('taskkill', ['/PID', String(child.pid), '/T', '/F'], { stdio: 'ignore', windowsHide: true });
        killer.on('error', () => child.kill('SIGKILL'));
        killer.on('close', code => { if (code !== 0 && child.exitCode === null) child.kill('SIGKILL'); });
      } else child.kill('SIGKILL');
    };
    const timer = setTimeout(() => stop('timeout'), timeout);
    for (const channel of ['stdout', 'stderr']) child[channel].on('data', data => {
      bytes += data.length;
      if (bytes > 16 * 1024 * 1024) stop('output_limit');
      else buffers[channel].push(data);
    });
    child.on('error', value => { error = value.message; });
    child.on('close', (status, signal) => {
      clearTimeout(timer);
      resolveRun({ program: executable, args, status, signal, error, failure, duration_ms: Date.now() - started,
        stdout: Buffer.concat(buffers.stdout).toString('utf8'), stderr: Buffer.concat(buffers.stderr).toString('utf8') });
    });
  });
}

export async function moonRuntime() {
  const defaults = toolchain();
  const home = defaults.env.MOON_HOME;
  const compiler = join(home, 'bin', process.platform === 'win32' ? 'moonc.exe' : 'moonc');
  const env = cleanEnvironment(defaults.env);
  const cachedZ3 = join(root, '.references', 'proof-z3-4.15.3', 'z3-4.15.3-x64-win', 'bin', 'z3.exe');
  if (!env.Z3PATH && process.platform === 'win32' && existsSync(cachedZ3)) env.Z3PATH = cachedZ3;
  const core = join(home, 'lib', 'core', 'moon.mod');
  const info = await Promise.all([
    execute(defaults.moon, ['version'], { cwd: root, env }),
    execute(compiler, ['-v'], { cwd: root, env }),
    readFile(core, 'utf8'),
    Promise.all([defaults.moon, compiler, core].map(async file => hashBytes(await readFile(file)))),
  ]);
  const [moonVersion, compilerVersion, coreManifest, [moon_sha256, compiler_sha256, core_manifest_sha256]] = info;
  if (moonVersion.status !== 0 || !moonVersion.stdout.trim().startsWith(`moon ${lock.moon}`) ||
      compilerVersion.status !== 0 || (compilerVersion.stdout + compilerVersion.stderr).trim() !== lock.compiler ||
      !coreManifest.includes(`version = "${lock.core}"`)) throw new Error('MoonBit tooling does not match scripts/toolchain.lock.json.');
  const solverRun = await execute(env.Z3PATH ?? 'z3', ['--version'], { cwd: root, env, timeout: 10000 });
  const solver = solverRun.status === 0 ? { version: solverRun.stdout.trim(),
    sha256: env.Z3PATH ? hashBytes(await readFile(env.Z3PATH)) : null } : null;
  const identity = { moon: lock.moon, moon_sha256, compiler: lock.compiler, compiler_sha256, core: lock.core,
    core_manifest_sha256, solver, node: process.version, platform: process.platform, arch: process.arch };
  return { identity, moon: defaults.moon, env };
}
