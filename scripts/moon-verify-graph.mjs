import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { hashBytes } from '../bin/repair-search-journal.mjs';
import { execute, inside, localFile } from './moon-verify-source.mjs';

const sort = (a, b) => a < b ? -1 : a > b ? 1 : 0;
const functionTag = /^0x100[01]$/i;
const identifier = /^[A-Za-z_]\w*$/;
const isTest = file => /_(?:wb)?test\.mbt(?:\.md)?$/.test(file);

function lineSpan(value) {
  return Array.isArray(value) && value.length === 4 && value.every(x => Number.isSafeInteger(x) && x > 0) && value[0] <= value[2];
}

function sourceSpan(lines, range) {
  const [first, column, last, end] = range;
  if (first === last) return lines[first - 1]?.slice(column - 1, end - 1) ?? '';
  return [lines[first - 1]?.slice(column - 1), ...lines.slice(first, last - 1), lines[last - 1]?.slice(0, end - 1)].join('\n');
}

function kindParts(kind) {
  if (!Array.isArray(kind) || !['Sym', 'SymChild'].includes(kind[0]) ||
      kind.length !== (kind[0] === 'Sym' ? 2 : 3) || !kind.slice(1).every(x => typeof x === 'string')) return null;
  return kind.slice(1);
}

function collectSymbols(state, { packageDirs, raw }) {
  const { sources, symbols, tests, enums, boundary, issues } = state;
  for (const entry of raw) {
    const parts = kindParts(entry.kind);
    if (!parts || !lineSpan(entry.range) || typeof entry.path !== 'string') continue;
    const file = entry.path.replaceAll('\\', '/').replace(/^\/+/, '');
    const lines = sources.get(file);
    if (!lines) continue;
    const folder = packageDirs.find(dir => dir !== '.' && file.startsWith(`${dir}/`)) ?? '.';
    const name = parts.join('::');
    const [line] = entry.range;
    const snippet = sourceSpan(lines, entry.range);
    if (entry.tag === '0x8000' && isTest(file)) {
      if (!tests[file]) tests[file] = [];
      try { tests[file].push(JSON.parse(parts[0])); } catch { /* unnamed test */ }
      continue;
    }
    if (!isTest(file) && entry.tag === '0xd3' && parts.length === 2 && parts.every(x => identifier.test(x)) && snippet.trim() === parts[1]) {
      const key = `${folder}#${parts[0]}`;
      if (!enums[key]) enums[key] = [];
      enums[key].push(parts[1]);
    }
    if (isTest(file) || !functionTag.test(entry.tag) || !parts.every(x => identifier.test(x)) || !lineSpan(entry.name_range)) continue;
    const id = `${file}#${name}`;
    if (symbols[id]) {
      issues.push({ kind: 'ambiguous_definitions', symbol: id });
      continue;
    }
    const [nameLine, nameColumn] = entry.name_range;
    const signature = snippet.split('{', 1)[0].trim().replace(/\s+where$/, '');
    const body = sourceSpan(lines, entry.range);
    const doc = lineSpan(entry.doc_range) ? sourceSpan(lines, entry.doc_range) : '';
    symbols[id] = { id, name, leaf: parts.at(-1), file, line, end: entry.range[2],
      name_line: nameLine, name_column: nameColumn, package: entry.pkg, package_dir: folder,
      signature, sha256: hashBytes(`${doc}\n${body}`) };
    if (!boundary.has(file)) boundary.set(file, []);
    boundary.get(file).push([entry.doc_range?.[0] ?? line, entry.range[2]]);
  }
}

export function stronglyConnected(ids, edges) {
  const outgoing = new Map(ids.map(id => [id, []]));
  const incoming = new Map(ids.map(id => [id, []]));
  for (const { caller, callee } of edges) {
    outgoing.get(caller)?.push(callee);
    incoming.get(callee)?.push(caller);
  }
  const order = [], seen = new Set();
  for (const root of ids) {
    const stack = [[root, false]];
    while (stack.length) {
      const [id, done] = stack.pop();
      if (done) { order.push(id); continue; }
      if (seen.has(id)) continue;
      seen.add(id);
      stack.push([id, true]);
      for (const next of outgoing.get(id) ?? []) if (!seen.has(next)) stack.push([next, false]);
    }
  }
  const groups = [];
  seen.clear();
  for (const root of order.reverse()) {
    if (seen.has(root)) continue;
    const members = [], stack = [root];
    while (stack.length) {
      const id = stack.pop();
      if (seen.has(id)) continue;
      seen.add(id);
      members.push(id);
      for (const next of incoming.get(id) ?? []) if (!seen.has(next)) stack.push(next);
    }
    groups.push({ symbols: members.sort(sort), recursive: members.length > 1 || outgoing.get(root)?.includes(root) === true });
  }
  return groups.sort((a, b) => sort(a.symbols[0], b.symbols[0]));
}

export async function scanGraph(snapshot, manifest, runtime, target, focus) {
  const commands = [];
  const run = async (args, cwd = snapshot) => {
    const result = await execute(runtime.moon, args, { cwd, env: runtime.env });
    commands.push({ ...result, cwd: inside(snapshot, cwd) || '.' });
    return result;
  };
  const sources = new Map(await Promise.all(Object.keys(manifest.files).filter(file => /\.mbt(?:\.md)?$/.test(file))
    .map(async file => [file, (await readFile(localFile(snapshot, file), 'utf8')).split(/\r?\n/)])));
  const state = { sources, symbols: {}, tests: {}, enums: {}, boundary: new Map(), issues: [...manifest.skipped] };
  const { symbols, tests, enums, boundary, issues } = state;
  const edges = [], packages = [], referenced = [];
  const check = await run(['check', '--frozen', '--target', target]);
  if (check.status !== 0) issues.push({ kind: 'check_failed', command: 0 });
  else {
    const index = await run(['ide', 'gen-symbols', '--no-check', '--target', target]);
    let raw;
    if (index.status !== 0) issues.push({ kind: 'symbol_index_unavailable' });
    else {
      try { raw = (await readFile(join(snapshot, 'symbols.jsonl'), 'utf8')).trim().split(/\r?\n/).filter(Boolean).map(line => JSON.parse(line)); }
      catch { issues.push({ kind: 'symbol_index_unreadable' }); }
    }
    if (raw) collectSymbols(state, { packageDirs: [...manifest.package_dirs].sort((a, b) => b.length - a.length), raw });
    for (const folder of manifest.package_dirs) {
      const symbol = Object.values(symbols).find(item => item.package_dir === folder);
      packages.push({ directory: folder, name: symbol?.package ?? null });
    }
    // Literate or backend-specific files absent from the selected typed inventory
    // are conservatively covered by the package tests.
    for (const [file, lines] of sources) {
      if (!isTest(file) && !boundary.has(file) && lines.some(line => /\bfn\s+/.test(line))) {
        issues.push({ kind: 'missing_function_inventory', file });
      }
    }
  }

  if (focus && !symbols[focus] && check.status === 0) throw new Error(`Unknown focus symbol: ${focus}`);
  if (focus && symbols[focus]) {
    const outline = await run(['ide', 'outline', symbols[focus].file, '--no-check', '--target', target]);
    if (outline.status !== 0) issues.push({ kind: 'outline_unavailable', file: symbols[focus].file });
  }
  const visited = new Set(), ids = Object.keys(symbols).sort(sort);
  const queue = focus ? (symbols[focus] ? [focus] : []) : [...ids];
  for (const id of queue) visited.add(id);
  const byFile = new Map();
  for (const s of Object.values(symbols)) {
    if (!byFile.has(s.file)) byFile.set(s.file, []);
    byFile.get(s.file).push(s);
  }
  async function references(id) {
    const symbol = symbols[id];
    // The positional leaf resolves methods, overloads and same-name functions.
    // A qualified query in this Moon version can resolve the receiver type instead.
    const column = symbol.name_column + (symbol.leaf.length > 1 ? 1 : 0);
    const result = await run(['ide', 'find-references', symbol.leaf, '--loc', `${symbol.file}:${symbol.name_line}:${column}`,
      '--no-check', '--target', target]);
    const hits = [...result.stdout.matchAll(/^(.+\.mbt(?:\.md)?):(\d+):(\d+)-(\d+):(\d+):[ \t]*\r?$/gm)];
    const declared = result.stdout.match(/^Found (\d+) references? for symbol/m);
    if (result.status !== 0 || !declared || Number(declared[1]) !== hits.length) {
      issues.push({ kind: 'references_unavailable', symbol: id });
      return;
    }
    referenced.push(id);
    for (const [, path, lineText, columnText, endLineText, endColumnText] of hits) {
      const file = inside(snapshot, path);
      if (!file || !sources.has(file) || isTest(file)) continue;
      const line = Number(lineText), col = Number(columnText);
      const lines = sources.get(file);
      const text = sourceSpan(lines, [line, col, Number(endLineText), Number(endColumnText)]);
      if (!new RegExp(`(?:^|[^A-Za-z0-9_])${symbol.leaf}$`).test(text)) {
        issues.push({ kind: 'unresolved_reference_span', symbol: id, file, line, column: col });
        continue;
      }
      if (file === symbol.file && line === symbol.name_line && col <= symbol.name_column && col + text.length > symbol.name_column) continue;
      const caller = byFile.get(file)?.filter(fn => fn.line <= line && line <= fn.end).sort((a, b) => b.line - a.line)[0];
      if (!caller) { issues.push({ kind: 'unresolved_reference_owner', symbol: id, file, line, column: col }); continue; }
      const kind = /^\s*\(/.test(lines[Number(endLineText) - 1]?.slice(Number(endColumnText) - 1) ?? '') ? 'call' : 'reference';
      if (kind === 'reference') issues.push({ kind: 'function_value', symbol: id, file, line, column: col });
      edges.push({ caller: caller.id, callee: id, kind, file, line, column: col });
      if (!visited.has(caller.id)) { visited.add(caller.id); queue.push(caller.id); }
    }
  }
  const limit = 2048;
  for (let start = 0; start < Math.min(queue.length, limit);) {
    const batch = queue.slice(start, Math.min(start + 4, limit));
    await Promise.all(batch.map(references));
    start += batch.length;
  }
  if (queue.length > limit) issues.push({ kind: 'reference_limit', limit, total: queue.length });
  const edgeKey = edge => `${edge.caller}\u0000${edge.callee}\u0000${edge.line}\u0000${edge.column}`;
  const calls = [...new Map(edges.map(edge => [edgeKey(edge), edge])).values()].sort((a, b) => sort(edgeKey(a), edgeKey(b)));
  const issueKey = item => `${item.kind ?? ''}\u0000${item.symbol ?? ''}\u0000${item.file ?? ''}\u0000${String(item.line ?? '').padStart(8, '0')}\u0000${String(item.column ?? '').padStart(8, '0')}`;
  issues.sort((a, b) => sort(issueKey(a), issueKey(b)));
  const outside_sha256 = Object.fromEntries([...sources].map(([file, lines]) => [file, hashBytes(lines.filter((_, index) =>
    !(boundary.get(file) ?? []).some(([first, last]) => first <= index + 1 && last >= index + 1)).join('\n'))]));
  return {
    status: check.status !== 0 ? 'check_failed' : issues.length ? 'conservative' : 'extracted',
    scope: focus ?? 'module', packages, symbols, tests, enums, checked_symbols: referenced.sort(sort), calls,
    components: stronglyConnected(ids, calls), outside_sha256, issues, commands,
  };
}

export function changedContracts(oldRun, scan, contracts) {
  const affected = contracts.map(contract => contract.id);
  if (!oldRun) return { affected, reasons: ['initial_verification'] };
  if (!oldRun.target) return { affected, reasons: ['baseline_target_missing'] };
  if (oldRun.target !== scan.target) return { affected, reasons: ['target_changed'] };
  const before = oldRun.graph, after = scan.graph;
  if (oldRun.contracts_sha256 !== scan.contracts_sha256) return { affected, reasons: ['contracts_changed'] };
  if (before.status !== 'extracted' || after.status !== 'extracted' || before.scope !== after.scope) {
    return { affected, reasons: ['analysis_incomplete'] };
  }
  // A focused scan follows callers and may omit the functions they depend on.
  if (after.scope !== 'module' && scan.changed_files.length > 0) {
    return { affected, reasons: ['source_changed_in_focused_scan'] };
  }
  const ids = [...new Set([...Object.keys(before.symbols), ...Object.keys(after.symbols)])];
  const changed = new Set(ids.filter(id => before.symbols[id]?.sha256 !== after.symbols[id]?.sha256));
  const outside = new Set([...Object.keys(before.outside_sha256), ...Object.keys(after.outside_sha256)]);
  if ([...outside].some(file => before.outside_sha256[file] !== after.outside_sha256[file]) ||
      scan.changed_files.some(file => !outside.has(file))) {
    return { affected, reasons: ['change_outside_known_functions'] };
  }
  const beforeEdges = new Set(before.calls.map(edge => `${edge.caller}\u0000${edge.callee}`));
  const afterEdges = new Set(after.calls.map(edge => `${edge.caller}\u0000${edge.callee}`));
  for (const edge of [...beforeEdges, ...afterEdges]) if (beforeEdges.has(edge) !== afterEdges.has(edge)) changed.add(edge.split('\u0000')[0]);
  const reverse = new Map();
  for (const edge of [...before.calls, ...after.calls]) {
    if (!reverse.has(edge.callee)) reverse.set(edge.callee, new Set());
    reverse.get(edge.callee).add(edge.caller);
  }
  const paths = new Map([...changed].map(id => [id, [id]]));
  for (const [id, path] of paths) for (const caller of reverse.get(id) ?? []) if (!paths.has(caller)) paths.set(caller, [...path, caller]);
  const evidenceChanged = ({ file, line, end_line: end }) => {
    if (!oldRun.evidence_sha256) return scan.changed_files.includes(file);
    const key = `${file}:${line}-${end}`;
    return oldRun.evidence_sha256[key] !== scan.evidence_sha256[key];
  };
  return { affected: contracts.filter(item => paths.has(item.symbol) || item.evidence.some(evidenceChanged))
    .map(item => item.id), reasons: [...changed].sort(sort), paths: Object.fromEntries(paths) };
}
