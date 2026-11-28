import { existsSync, mkdirSync, copyFileSync, readdirSync, writeFileSync, readFileSync, mkdtempSync } from 'node:fs';
import { join, resolve, relative, dirname } from 'node:path';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { root, version, run } from './common.mjs';
import { packageDocs, checkPackageLinks } from './package-docs.mjs';

const at = process.argv.indexOf('--out');
const out = resolve(root, at < 0 ? `artifacts/package-${Date.now()}` : process.argv[at + 1]);
const requireCWasm = process.argv.includes('--require-c-wasm');
mkdirSync(out, { recursive: true });
const stage = join(mkdtempSync(join(out, 'staging-')), `moonmetamath-${version}`);
mkdirSync(stage, { recursive: true });

function readCWasm(directory, required) {
  const manifestPath = join(directory, 'build.json');
  if (!existsSync(manifestPath)) {
    if (required) throw new Error('Build the static C checker first with node scripts/build-c-wasm.mjs.');
    return null;
  }
  const manifestBytes = readFileSync(manifestPath);
  const manifest = JSON.parse(manifestBytes);
  if (manifest.schema_version !== 1) throw new Error('Unrecognized static C checker build manifest.');
  const files = ['metamath.mjs', 'metamath.wasm', 'source.tar.gz'].map(name => {
    const bytes = readFileSync(join(directory, name));
    const expected = manifest.files?.[name];
    if (bytes.length !== expected?.bytes || createHash('sha256').update(bytes).digest('hex') !== expected.sha256) {
      throw new Error(`Static C checker file differs from its build manifest: ${name}`);
    }
    return [name, bytes];
  });
  return { files: [['build.json', manifestBytes], ...files], identity: manifest.files };
}

function copy(source, destination) {
  mkdirSync(destination, { recursive: true });
  for (const entry of readdirSync(source, { withFileTypes: true })) {
    const from = join(source, entry.name);
    const to = join(destination, entry.name);
    if (entry.isDirectory()) copy(from, to);
    else copyFileSync(from, to);
  }
}
function copyFile(file) {
  mkdirSync(dirname(join(stage, file)), { recursive: true });
  copyFileSync(join(root, file), join(stage, file));
}
for (const directory of ['web', 'LICENSES', 'benchmarks', 'examples']) {
  copy(join(root, directory), join(stage, directory));
}
for (const file of [
  'dist/build.json', 'dist/moonmetamath-core.mjs',
  'bin/host.mjs', 'bin/moonmetamath.mjs', 'bin/actions.mjs', 'bin/c-check.mjs',
  'bin/stdio.mjs', 'bin/stdio-worker.mjs', 'LICENSE',
  ...packageDocs, 'tests/fixtures/manifest.json', 'scripts/toolchain.lock.json', 'scripts/serve.mjs', 'scripts/oracle.mjs',
]) copyFile(file);
for (const name of ['demo0.mm', 'miu.mm', 'hol.mm', 'LICENSE']) {
  copyFile(`tests/fixtures/upstream/set-mm/${name}`);
}
const cWasm = readCWasm(join(root, 'dist/metamath-wasm'), requireCWasm);
if (cWasm) {
  const destination = join(stage, 'dist/metamath-wasm');
  mkdirSync(destination, { recursive: true });
  for (const [name, bytes] of cWasm.files) writeFileSync(join(destination, name), bytes);
}
const documentLinks = checkPackageLinks(stage);
writeFileSync(join(stage, 'USAGE.txt'), `MoonMetamath ${version}\nRequires Node.js 24.\nnode bin/moonmetamath.mjs --help\nnode bin/moonmetamath.mjs verify tests/fixtures/upstream/set-mm/hol.mm\nnode scripts/serve.mjs --port 4173\nBrowser C checking uses dist/metamath-wasm when included. The CLI check-c command uses a separately supplied native Metamath executable.\nDevelopment commands in PROJECT.md require a source checkout.\nSee docs/CLI.md and docs/THIRD_PARTY.md.\n`);

const zip = join(out, `moonmetamath-${version}-node24.zip`);
const python = process.env.PYTHON || 'python';
run(python, ['-c', 'import sys,zipfile,pathlib; src=pathlib.Path(sys.argv[1]); z=zipfile.ZipFile(sys.argv[2],"w",zipfile.ZIP_DEFLATED); [(z.write(p,p.relative_to(src.parent))) for p in sorted(src.rglob("*")) if p.is_file()]; z.close()', stage, zip]);
const unpack = mkdtempSync(join(out, 'unpacked-'));
run(python, ['-c', 'import sys,zipfile; zipfile.ZipFile(sys.argv[1]).extractall(sys.argv[2])', zip, unpack]);
const extracted = join(unpack, `moonmetamath-${version}`);
checkPackageLinks(extracted);
const bundledCWasm = readCWasm(join(extracted, 'dist/metamath-wasm'), cWasm !== null);
writeFileSync(join(unpack, 'mini.mm'), '$c |- a $. ax $a |- a $. th $p |- a $= ax $.');
writeFileSync(join(unpack, 'actions.json'), JSON.stringify({ schema_version: 1, actions: [{ operation: 'apply_label', label: 'ax' }, { operation: 'finish' }] }));
const checks = [];
for (const args of [
  ['--help'], ['--version'], ['verify', 'tests/fixtures/upstream/set-mm/hol.mm'],
  ['theorems', 'tests/fixtures/upstream/set-mm/hol.mm', '--offset', '150', '--limit', '1'],
  ['rules', 'tests/fixtures/upstream/set-mm/demo0.mm', '--theorem', 'th1', '--query', 'tt', '--limit', '1'],
  ['session', join(unpack, 'mini.mm'), '--theorem', 'th', '--actions', join(unpack, 'actions.json'), '--export', join(unpack, 'candidate.mm'), '--new-label', 'portable-proof'],
  ['verify', join(unpack, 'candidate.mm')],
  ['repair', 'examples/repair/essential-and-stack.mm', '--theorem', 'target', '--actions', 'examples/repair/search-plan.json', '--export', join(unpack, 'repaired.mm'), '--new-label', 'portable-repair'],
  ['verify', join(unpack, 'repaired.mm')],
  ['repair', 'examples/repair/paired-workbench.mm', '--theorem', 'target', '--actions', 'examples/repair/paired-plan.json', '--export', join(unpack, 'paired.mm'), '--new-label', 'paired-workbench-result'],
  ['verify', join(unpack, 'paired.mm')],
]) {
  const result = spawnSync(process.execPath, ['bin/moonmetamath.mjs', ...args], {
    cwd: extracted, env: { ...process.env, MOON_HOME: 'unavailable', PATH: join(out, 'no-compiler') }, encoding: 'utf8',
  });
  checks.push({ args, exitCode: result.status, stdout: result.stdout, stderr: result.stderr });
  if (result.error || result.status !== 0) throw new Error(`Unpacked CLI failed: ${result.error?.message || result.stderr}`);
  if (args[0] === '--version' && result.stdout.trim() !== `MoonMetamath ${version}`) {
    throw new Error(`Unpacked CLI version differs: expected ${version}, got ${result.stdout.trim()}`);
  }
  if (args[0] === 'verify') {
    const response = JSON.parse(result.stdout);
    const expected = args[1].includes('hol.mm') ? 151 : 1;
    if (response.outcome !== 'valid' || response.data.verified_count !== expected) throw new Error('Unpacked proof verdict mismatch');
  }
  if (args[0] === 'theorems') {
    const response = JSON.parse(result.stdout);
    if (response.data.total !== 151 || response.data.offset !== 150 || response.data.theorems.length !== 1 || Object.hasOwn(response.data.theorems[0], 'proof')) throw new Error('Unpacked theorem page mismatch');
  }
  if (args[0] === 'rules') {
    const response = JSON.parse(result.stdout);
    if (response.status !== 'ok' || response.data.rules.length !== 1) throw new Error('Unpacked rules query failed');
  }
  if (args[0] === 'session') {
    const response = JSON.parse(result.stdout);
    if (response.outcome !== 'valid' || response.operation !== 'export') throw new Error('Unpacked export failed');
  }
  if (args[0] === 'repair') {
    const response = JSON.parse(result.stdout);
    const expectedMode = args[1].includes('paired-workbench') ? 'paired_search' : 'search';
    if (response.outcome !== 'candidate' || response.data.repair.mode !== expectedMode) {
      throw new Error('Unpacked repair failed');
    }
  }
}
run(process.execPath, ['scripts/agent-smoke.mjs', '--package', extracted, '--out', join(out, 'stdio')]);
const sha256 = createHash('sha256').update(readFileSync(zip)).digest('hex');
writeFileSync(join(out, 'SHA256SUMS.txt'), `${sha256}  ${zip.split(/[\\/]/).at(-1)}\n`);
const result = { schema_version: 1, version, pass: true, documentLinks, archive: relative(root, zip), sha256,
  browserCWasm: bundledCWasm?.identity ?? null, checks };
writeFileSync(join(out, 'result.json'), JSON.stringify(result, null, 2) + '\n');
console.log(JSON.stringify({ pass: true, archive: result.archive, documentLinks: documentLinks.length, checks: checks.length }));
