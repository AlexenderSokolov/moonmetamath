import { randomUUID } from 'node:crypto';
import { mkdir, readFile, readdir } from 'node:fs/promises';
import { hostname } from 'node:os';
import { join } from 'node:path';
import { root } from './host.mjs';
import { importArchivedRuntime, publishPairedRejudge, publishPairedRun, readArchivedSource } from './paired-runtime.mjs';
import { getRecord, hashBytes, hashJson, isAlive, putRecord } from './repair-search-journal.mjs';

const kind = 'proof-solve';
const entry = 'bin/proof-solve.mjs';
const noCheckpoint = () => {};

export async function startSolveArchive({ out, bundle, target, guided, paired, live, cli, contract,
  checkpoint = noCheckpoint }) {
  if (live && !cli) throw new Error('A live solve archive requires --codex-js');
  const source = Buffer.from(JSON.stringify({ bundle, target }, null, 2) + '\n');
  const cli_sha256 = cli ? hashBytes(await readFile(cli)) : null;
  const export_label = `moonmm-solve-${hashBytes(source).slice(0, 24)}`;
  await publishPairedRun(root, out, source, { kind, schema_version: 1, export_label,
    transport: live ? 'model' : 'offline', guided: Boolean(guided), paired: paired || false, contract, cli_sha256 }, checkpoint);
}

export async function openSolveArchive(source, { cli } = {}) {
  const { launch, cohort } = await readArchivedSource(source, kind, entry);
  if (cli && hashBytes(await readFile(cli)) !== launch.cli_sha256) throw new Error('Changed archived model CLI');
  const { bundle, target } = JSON.parse(cohort);
  return { launch, bundle, target, guided: launch.guided, paired: launch.paired, exportLabel: launch.export_label };
}

export async function runArchivedSolve(source, { out = source, rejudge = false, cli,
  checkpoint = noCheckpoint } = {}) {
  const { launch, cohort } = await readArchivedSource(source, kind, entry);
  if (rejudge && cli) throw new Error('A solve rejudge does not take a model CLI');
  if (rejudge && !await getRecord(join(source, 'result.json'))) throw new Error('Resume the original solve run before rejudging it');
  const runner = await importArchivedRuntime(source, launch.identity, entry);
  if (rejudge) await publishPairedRejudge(out, launch, cohort);
  return runner.executePublishedSolve({ source, out, rejudge, cli, checkpoint });
}

export async function writeSolveRecord(file, value, archiveFile) {
  const identity = hashJson(value);
  if (archiveFile) {
    const archived = await getRecord(archiveFile);
    if (!archived || hashJson(archived) !== identity) throw new Error(`Changed archived solve evidence ${archiveFile}`);
  }
  const saved = await getRecord(file);
  if (saved) {
    if (hashJson(saved) !== identity) throw new Error(`Changed saved solve evidence ${file}`);
  } else await putRecord(file, value);
}

export async function modelStoppageGuard(out) {
  const directory = join(out, 'model-stops');
  await mkdir(directory, { recursive: true });
  for (const name of await readdir(directory)) {
    if (!name.endsWith('.json')) continue;
    const guard = await getRecord(join(directory, name));
    if (guard.host !== hostname() || isAlive(guard.pid)) {
      throw new Error(`Previous model termination remains unconfirmed: ${guard.host} PID ${guard.pid}`);
    }
  }
  return pid => putRecord(join(directory, `${randomUUID()}.json`), { pid, host: hostname() });
}

export async function solveModelRound(directory, { observation, timeout_ms, dispatch, archive,
  checkpoint = noCheckpoint, saveUnconfirmed }) {
  // Persist intent before any provider action. A missing result after intent is an unknown
  // completion and consumes the call, even after a restart.
  await mkdir(directory, { recursive: true });
  const file = name => join(directory, name);
  const original = name => join(archive, name);
  if (archive && !await getRecord(original('dispatch.json'))) throw new Error('Missing archived solve dispatch');
  const intent = { observation_sha256: hashJson(observation), timeout_ms };
  const saved = await getRecord(file('dispatch.json'));
  if (!saved && !archive && !dispatch) throw new Error('Provide the frozen --codex-js to dispatch the next solve call');
  await checkpoint('before_dispatch', { directory });
  await writeSolveRecord(file('dispatch.json'), intent, archive && original('dispatch.json'));
  const archivedRaw = archive && await getRecord(original('reply.json'));
  if (archivedRaw) await writeSolveRecord(file('reply.json'), archivedRaw);
  const storedRaw = await getRecord(file('reply.json'));
  if (storedRaw) return { raw: storedRaw };
  if (archive || saved) return { completion_unknown: true };
  await checkpoint('after_dispatch', { directory });
  let raw;
  try { raw = await dispatch(); }
  catch (error) {
    if (error.code === 'MODEL_TEARDOWN_UNCONFIRMED' && saveUnconfirmed) await saveUnconfirmed(error.workerPid);
    throw error;
  }
  await writeSolveRecord(file('reply.json'), raw);
  await checkpoint('after_reply', { directory });
  return { raw };
}
