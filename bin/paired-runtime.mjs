import { chmod, lstat, mkdir, mkdtemp, readFile, rename, stat } from 'node:fs/promises';
import { basename, dirname, join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { setTimeout as delay } from 'node:timers/promises';
import { cVerifierIdentity } from '../scripts/oracle.mjs';
import { hashBytes, hashJson, getRecord, publish, putRecord, readOptional } from './repair-search-journal.mjs';

const entry = 'bin/paired-experiment.mjs';
const scripts = [entry, 'bin/paired-runtime.mjs', 'bin/paired-report.mjs', 'bin/paired-policy.mjs',
  'bin/ai-experiment.mjs', 'bin/ai-policy.mjs', 'bin/ai-transport.mjs', 'bin/experiment-common.mjs', 'bin/host.mjs',
  'bin/repair-experiment.mjs', 'bin/repair-search-experiment.mjs', 'bin/repair-search-journal.mjs',
  'bin/repair-tasks.mjs', 'bin/proof-solve.mjs', 'bin/solve-archive.mjs', 'scripts/oracle.mjs',
  'dist/moonmetamath-core.mjs', 'web/repair-candidates.mjs', 'web/c-verdict.mjs'];
const oraclePath = `.references/metamath-exe/${process.platform === 'win32' ? 'metamath.exe' : 'metamath'}`;

export async function immutableOutput(path, value) {
  const bytes = Buffer.from(value);
  const previous = await readOptional(path);
  if (previous === null) await publish(path, bytes);
  else if (!bytes.equals(previous)) throw new Error(`Changed output ${path}`);
}

async function runtimeFiles(root) {
  return Promise.all([...scripts, oraclePath].map(async path => [path, await readFile(join(root, path))]));
}

async function publishDirectory(staging, out, move) {
  for (let attempt = 0; ; attempt++) {
    try { return await move(staging, out); }
    catch (error) {
      if (attempt === 4 || !['EPERM', 'EBUSY', 'EACCES'].includes(error.code)) throw error;
      // On Windows a scanner can briefly hold a newly staged executable open.
      // Retry the same atomic rename only while the destination is absent.
      try { await lstat(out); }
      catch (destination) {
        if (destination.code !== 'ENOENT') throw destination;
        await delay(25 * 2 ** attempt);
        continue;
      }
      throw error;
    }
  }
}

export async function publishRunDirectory(out, populate, checkpoint, move = rename) {
  await mkdir(dirname(out), { recursive: true });
  try {
    await lstat(out);
    throw new Error(`Run directory already exists: ${out}`);
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
  }
  const staging = await mkdtemp(join(dirname(out), `.${basename(out)}-launch-`));
  await populate(staging);
  await checkpoint('before_launch_publish', { directory: staging });
  await publishDirectory(staging, out, move);
  await checkpoint('after_launch_publish', { directory: out });
}

export async function stageRuntime(root, staging) {
  const files = await runtimeFiles(root);
  const executable = await stat(join(root, oraclePath));
  const oracle = await cVerifierIdentity();
  const hashes = Object.fromEntries(files.map(([path, bytes]) => [path, hashBytes(bytes)]));
  if (hashes[oraclePath] !== oracle.executableSha256) throw new Error('Independent C binary changed during launch');
  await Promise.all(files.map(async ([path, bytes]) => {
    const destination = join(staging, 'runner', path);
    await mkdir(dirname(destination), { recursive: true });
    await publish(destination, bytes);
    if (path === oraclePath && process.platform !== 'win32') await chmod(destination, executable.mode & 0o777);
  }));
  return { files: hashes, oracle, node: process.version, platform: process.platform, arch: process.arch };
}

export async function publishPairedRun(root, out, cohort, init, checkpoint, move = rename) {
  return publishRunDirectory(out, async staging => {
    const identity = await stageRuntime(root, staging);
    const launch = { ...init, cohort_sha256: hashBytes(cohort), identity, run_mode: 'source' };
    await publish(join(staging, 'cohort.json'), cohort);
    await putRecord(join(staging, 'launch.json'), launch);
  }, checkpoint, move);
}

function requireRuntime(identity, runnerEntry) {
  if (!identity || identity.node !== process.version || identity.platform !== process.platform || identity.arch !== process.arch) {
    throw new Error('Archived runtime requires the archived Node version, platform and architecture');
  }
  if (!Object.hasOwn(identity.files, runnerEntry) || identity.files[oraclePath] !== identity.oracle.executableSha256) {
    throw new Error('Archived runtime is missing its runner or independent C binary');
  }
}

export async function readArchivedSource(run, kind, runnerEntry) {
  const launch = await getRecord(join(run, 'launch.json'));
  if (!launch || launch.kind !== kind || launch.run_mode !== 'source') {
    throw new Error(`Expected an original ${kind} run with a published launch record`);
  }
  requireRuntime(launch.identity, runnerEntry);
  const cohort = await readFile(join(run, 'cohort.json'));
  if (hashBytes(cohort) !== launch.cohort_sha256) throw new Error('Changed archived cohort');
  return { launch, cohort };
}

export const readPairedSource = run => readArchivedSource(run, 'paired-solve-factorial', entry);

export async function importArchivedRuntime(source, identity, runnerEntry) {
  requireRuntime(identity, runnerEntry);
  const runtime = join(source, 'runner');
  await Promise.all(Object.entries(identity.files).map(async ([path, expected]) => {
    if (!/^[A-Za-z0-9_.-]+(?:\/[A-Za-z0-9_.-]+)*$/.test(path) || path.split('/').some(part => part === '..' || part === '.')) {
      throw new Error(`Invalid archived runtime path ${path}`);
    }
    const bytes = await readOptional(join(runtime, path));
    if (!bytes || hashBytes(bytes) !== expected) throw new Error(`Changed archived runtime file ${path}`);
  }));
  return import(pathToFileURL(join(runtime, runnerEntry)).href);
}

export async function runArchivedPaired(source, options) {
  const { launch } = await readPairedSource(source);
  const runner = await importArchivedRuntime(source, launch.identity, entry);
  return runner.executePublishedPairedRun(source, options);
}

export async function publishPairedRejudge(out, sourceLaunch, cohort) {
  await mkdir(dirname(out), { recursive: true });
  await mkdir(out);
  const launch = { ...sourceLaunch, run_mode: 'rejudge', source_launch_sha256: hashJson(sourceLaunch) };
  await publish(join(out, 'cohort.json'), cohort);
  await putRecord(join(out, 'launch.json'), launch);
  return launch;
}
