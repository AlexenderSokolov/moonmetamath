import { readFile, mkdir, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { root } from '../bin/host.mjs';
import { hashBytes } from '../bin/repair-search-journal.mjs';

export async function pairedCohort(group) {
  const goals = JSON.parse(await readFile(join(root, 'examples/repair/paired-goals.json')));
  const lock = JSON.parse(await readFile(join(root, 'benchmarks/databases.lock.json')));
  if (goals.source_commit !== lock.source.commit || !['diagnostic', 'formal'].includes(group)) {
    throw new Error('Invalid paired cohort or database lock');
  }
  const tasks = [];
  for (const [source_id, labels] of Object.entries(goals[group])) {
    const source = lock.files.find(item => item.id === source_id);
    const bytes = await readFile(join(root, source.path));
    if (bytes.length !== source.bytes || hashBytes(bytes) !== source.sha256) throw new Error(`Changed ${source_id} input`);
    const entry = `${source_id}.mm`;
    const text = bytes.toString('latin1');
    const source_sha256 = hashBytes(text);
    const bundle = { entry, sources: [{ source_id: entry, text }] };
    labels.forEach((target_label, index) => tasks.push({
      id: `${source_id}-${target_label.replaceAll('.', '-').toLowerCase()}`,
      source_id, source_sha256, target_label, bundle,
      difficulty: group === 'formal' ? (index < 3 ? 'shorter' : 'longer') : 'diagnostic',
    }));
  }
  return { schema_version: 1, repeats: group === 'formal' ? 3 : 1, source: lock.source, tasks };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [flag, out] = process.argv.slice(2);
  if (flag !== '--out' || !out || process.argv.length !== 4) throw new Error('Usage: node scripts/paired-cohort.mjs --out NEW_DIRECTORY');
  const formal = await pairedCohort('formal');
  const diagnostic = await pairedCohort('diagnostic');
  await mkdir(out);
  await writeFile(join(out, 'cohort.json'), JSON.stringify(formal) + '\n', { flag: 'wx' });
  await writeFile(join(out, 'diagnostic.json'), JSON.stringify(diagnostic) + '\n', { flag: 'wx' });
}
