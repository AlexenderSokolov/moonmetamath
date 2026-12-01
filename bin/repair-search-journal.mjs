import { createHash, randomUUID } from 'node:crypto';
import { mkdir, open, readFile, readdir, rename, rmdir, unlink } from 'node:fs/promises';
import { hostname } from 'node:os';
import { basename, dirname, join } from 'node:path';

export const hashBytes = bytes => createHash('sha256').update(bytes).digest('hex');

function ordered(value) {
  if (Array.isArray(value)) return value.map(ordered);
  if (value && typeof value === 'object') return Object.fromEntries(
    Object.keys(value).sort().map(key => [key, ordered(value[key])]),
  );
  return value;
}

export const hashJson = value => hashBytes(JSON.stringify(ordered(value)));

export async function readOptional(file) {
  try { return await readFile(file); }
  catch (error) { if (error.code !== 'ENOENT') throw error; }
  return null;
}

// Called under the single-writer claim. A crash can leave a temporary file,
// never a partial public record.
export async function publish(file, bytes) {
  const temporary = join(dirname(file), `.${basename(file)}.${randomUUID()}.pending`);
  const handle = await open(temporary, 'wx');
  try {
    try {
      await handle.writeFile(bytes);
      await handle.sync();
    } finally {
      await handle.close();
    }
    if (await readOptional(file)) throw new Error(`Journal entry already exists: ${file}`);
    await rename(temporary, file);
  } catch (error) {
    await unlink(temporary).catch(() => {});
    throw error;
  }
}

export async function putRecord(file, value) {
  await publish(file, JSON.stringify({ sha256: hashJson(value), value }, null, 2) + '\n');
}

export async function getRecord(file) {
  const bytes = await readOptional(file);
  if (!bytes) return null;
  const receipt = JSON.parse(bytes);
  if (receipt.value == null || receipt.sha256 !== hashJson(receipt.value)) {
    throw new Error(`Changed journal receipt: ${file}`);
  }
  return receipt.value;
}

export function isAlive(pid) {
  try { process.kill(pid, 0); return true; }
  catch (error) {
    if (error.code === 'EPERM') return true;
    if (error.code !== 'ESRCH') throw error;
  }
  return false;
}

export async function takeRun(out) {
  const directory = join(out, 'writers');
  await mkdir(directory, { recursive: true });
  const latest = Math.max(0, ...(await readdir(directory)).flatMap(name => {
    const match = /^([1-9]\d*)$/.exec(name);
    return match ? [Number(match[1])] : [];
  }));
  if (latest) {
    const owner = await getRecord(join(directory, String(latest), 'owner.json'));
    const finished = await getRecord(join(directory, String(latest), 'released.json'));
    if (finished && finished.owner_sha256 !== hashJson(owner)) throw new Error('Changed writer release');
    if (!finished && (owner.host !== hostname() || isAlive(owner.pid))) {
      throw new Error(`Run has an active writer: ${owner.host} PID ${owner.pid}`);
    }
  }
  const claim = join(directory, String(latest + 1));
  const pending = join(directory, `.${randomUUID()}.pending`);
  const owner = { pid: process.pid, host: hostname() };
  await mkdir(pending);
  const pendingOwner = join(pending, 'owner.json');
  await putRecord(pendingOwner, owner);
  // Renaming a populated directory cannot replace another populated claim.
  try { await rename(pending, claim); }
  catch (error) {
    await unlink(pendingOwner).catch(() => {});
    await rmdir(pending).catch(() => {});
    if (await getRecord(join(claim, 'owner.json'))) throw new Error('Concurrent run writer', { cause: error });
    throw error;
  }
  return () => putRecord(join(claim, 'released.json'), { owner_sha256: hashJson(owner) });
}
