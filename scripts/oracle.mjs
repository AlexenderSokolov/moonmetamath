import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { resolve, dirname, relative, basename } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { classifyC } from '../web/c-verdict.mjs';

export { classifyC };

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const source = { repo: 'metamath/metamath-exe', commit: '9898f5d1bb27045d764dd01672862a1c2a3b4f5e', license: 'GPL-2.0-or-later' };
const posix = value => value.replaceAll('\\', '/');
const enginePath = resolve(root, '.references/metamath-exe', process.platform === 'win32' ? 'metamath.exe' : 'metamath');
const sha256 = data => createHash('sha256').update(data).digest('hex');

async function executableDigest(path) {
  try { return sha256(await readFile(path)); }
  catch (error) { if (error.code === 'ENOENT') return null; throw error; }
}

export async function cVerifierIdentity() {
  return { engine: 'metamath-exe', source, executableSha256: await executableDigest(enginePath),
    command_template: ['read "candidate.mm"', 'verify proof *', 'exit'] };
}

export async function verify(file, out, engine = 'metamath-exe', { requireProof = false, execute = spawnSync } = {}) {
  if (!['metamath-exe', 'mmreference'].includes(engine)) throw new Error(`Unsupported engine: ${engine}`);
  const input = resolve(root, file);
  if (/[\r\n"]/.test(input)) throw new Error('Reference adapter requires a path without newline or double quote.');
  const commands = engine === 'metamath-exe' ? [`read "${basename(input)}"`, 'verify proof *', 'exit'] : [resolve(root, '.references/mmreference/mmreference.py'), input];
  const executable = engine === 'metamath-exe' ? enginePath : process.env.PYTHON || 'python';
  const cwd = dirname(input);
  const checkedExecutable = engine === 'metamath-exe' ? executable : commands[0];
  const inputSha256Before = sha256(await readFile(input));
  const executableSha256Before = await executableDigest(checkedExecutable);
  const run = await execute(executable, commands, { cwd, encoding: 'utf8', input: '', timeout: 120000, maxBuffer: 32 * 1024 * 1024 });
  const stdout = run.stdout || '', stderr = run.stderr || '';
  let classified;
  if (engine === 'metamath-exe') classified = classifyC(stdout, stderr, run.status, run.error, { requireProof });
  else {
    const lines = stdout.trim().split(/\r?\n/);
    const match = lines.length === 1 && lines[0].match(/^(verify|error|warn)\t/);
    classified = run.error || run.status !== 0 || !match ? { status: run.error?.code === 'ENOENT' ? 'not_available' : 'error', evidence: [run.error?.message || stderr || 'No recognized reference result'] } : { status: { verify: 'valid', error: 'invalid', warn: 'incomplete' }[match[1]], evidence: lines };
  }
  const inputSha256 = sha256(await readFile(input));
  const executableSha256 = await executableDigest(checkedExecutable);
  if (inputSha256Before !== inputSha256 || executableSha256Before !== executableSha256) {
    classified = { status: 'error', evidence: ['Candidate or verifier changed during the proof check'] };
  }
  const engineSource = engine === 'metamath-exe' ? source : { repo: 'LegionMammal978/mm-verifier-tests', commit: '9b4165b8c9ac7a27c18dcf836c42979ca4b7a67f', license: 'CC0-1.0' };
  const result = {
    schemaVersion: 1, engine, source: engineSource,
    executable: engine === 'metamath-exe' ? posix(relative(root, enginePath)) : executable,
    executableSha256, executableSha256Before, file: posix(relative(root, input)), inputSha256, inputSha256Before,
    stdoutSha256: sha256(stdout), stderrSha256: sha256(stderr),
    command: [executable, ...commands], cwd, exitCode: run.status, signal: run.signal, error: run.error?.message ?? null,
    ...classified,
  };
  if (out === null) return { ...result, stdout, stderr, errorCode: run.error?.code ?? null };
  await mkdir(out, { recursive: true });
  await writeFile(resolve(out, 'stdout.txt'), stdout);
  await writeFile(resolve(out, 'stderr.txt'), stderr);
  await writeFile(resolve(out, 'result.json'), JSON.stringify(result, null, 2) + '\n');
  return result;
}

async function main() {
  const args = process.argv.slice(2);
  function option(name, fallback) { const index = args.indexOf(name); return index < 0 ? fallback : args[index + 1]; }
  const out = resolve(root, option('--out', `artifacts/reference-${args[0] || 'run'}-${Date.now()}`));
  const engine = option('--engine', 'metamath-exe');
  if (args[0] === 'verify') {
    const file = option('--file'); if (!file) throw new Error('verify requires --file');
    const result = await verify(file, out, engine); console.log(JSON.stringify(result, null, 2));
    process.exitCode = result.status === 'valid' ? 0 : result.status === 'incomplete' ? 2 : 1;
  } else if (args[0] === 'self-test') {
    const bodies = {
      valid: '$c |- a b $. ax $a |- a $. ok $p |- a $= ax $.\n',
      invalid: '$c |- a b $. ax $a |- a $. bad $p |- b $= ax $.\n',
      incomplete: '$c |- a $. unfinished $p |- a $= ? $.\n',
    };
    await mkdir(out, { recursive: true });
    const results = [];
    for (const [expected, body] of Object.entries(bodies)) {
      const file = resolve(out, `${expected}.mm`); await writeFile(file, body);
      const result = await verify(file, resolve(out, expected), engine); results.push({ expected, ...result, pass: result.status === expected });
    }
    await writeFile(resolve(out, 'results.json'), JSON.stringify({ pass: results.every(x => x.pass), results }, null, 2) + '\n');
    console.log(JSON.stringify(results.map(({ expected, status, pass }) => ({ expected, status, pass })), null, 2));
    if (results.some(x => !x.pass)) process.exitCode = 1;
  } else if (args[0] === 'fixtures') {
    const manifest = JSON.parse(await readFile(resolve(root, option('--manifest', 'tests/fixtures/manifest.json')), 'utf8'));
    const results = [];
    for (const fixture of manifest.fixtures.filter(x => x.applicable !== false)) {
      const data = await readFile(resolve(root, fixture.path));
      if (createHash('sha256').update(data).digest('hex') !== fixture.sha256) throw new Error(`Fixture content changed: ${fixture.id}`);
      const result = await verify(fixture.path, resolve(out, fixture.id), engine);
      results.push({ id: fixture.id, expected: fixture.expected, status: result.status, pass: fixture.expected === result.status, log: posix(relative(root, resolve(out, fixture.id))) });
      console.log(`${fixture.id}: ${result.status} (expected ${fixture.expected})`);
    }
    await writeFile(resolve(out, 'results.json'), JSON.stringify({ schemaVersion: 1, engine, source, pass: results.every(x => x.pass), results }, null, 2) + '\n');
    if (results.some(x => !x.pass)) process.exitCode = 1;
  } else throw new Error('Usage: node scripts/oracle.mjs self-test|fixtures|verify [--file FILE] [--manifest FILE] [--engine metamath-exe] [--out DIR]');
}
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main().catch(error => { console.error(error.stack); process.exitCode = 1; });
