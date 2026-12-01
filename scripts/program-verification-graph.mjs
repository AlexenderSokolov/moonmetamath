import { createHash } from 'node:crypto';
import { readFileSync, realpathSync } from 'node:fs';
import { join, relative, sep } from 'node:path';

const symbolPattern = /\bfn(?:\[[^\]]*\])?\s+([a-zA-Z_]\w*(?:::[a-zA-Z_]\w*)?)(?=\s*\()/;
const digest = text => createHash('sha256').update(text).digest('hex');
const isProduction = file => (file === 'api.mbt' || /^src\/(?:core|js_bridge|proof_budget)\/[^/]+\.mbt$/.test(file)) &&
  !/_(?:wb)?test\.mbt$/.test(file);

function sourceOutline(file, original, outline) {
  const lines = original.split(/\r?\n/);
  const declarations = outline.split(/^[ \t]*\|\.\.\.[ \t]*\r?$/m).flatMap(block => {
    const parts = [...block.matchAll(/^\s*(\d+)[ \t]*\|([^\r\n]+)$/gm)];
    if (!parts.length) return [];
    return [{ first: Number(parts[0][1]), parts }];
  });
  if (!declarations.length) throw new Error(`Empty MoonBit outline: ${file}`);
  const functions = declarations.flatMap((declaration, index) => {
    const signature = declaration.parts.find(part => symbolPattern.test(part[2]));
    if (!signature) return [];
    const line = Number(signature[1]);
    const name = signature[2].match(symbolPattern)[1];
    const next = declarations[index + 1]?.first ?? lines.length + 1;
    let end = next - 1;
    while (end > line && (lines[end - 1].startsWith('///') || !lines[end - 1].trim())) end--;
    return [{ id: `${file}#${name}`, name, file, line, end, sha256: digest(lines.slice(line - 1, end).join('\n')) }];
  });
  return { lines, functions };
}

function outputOf(result, operation) {
  if (result?.status !== 0) throw new Error(`MoonBit semantic analysis failed: ${operation}`);
  return result.stdout;
}

export function extractProgramGraph(root, seeds, runMoon) {
  const canonicalRoot = realpathSync(root);
  outputOf(runMoon('check', ['check', '--frozen', '--target', 'js']), 'check');
  const files = new Map();
  const symbols = new Map();
  const calls = [];
  const queue = [];
  function load(file) {
    if (!files.has(file)) {
      const outline = outputOf(runMoon(`outline-${file.replaceAll('/', '-')}`,
        ['ide', 'outline', file, '--no-check', '--target', 'js']), `outline ${file}`);
      files.set(file, sourceOutline(file, readFileSync(join(root, file), 'utf8'), outline));
    }
    return files.get(file);
  }
  function visit(symbol) {
    if (!symbol) throw new Error('MoonBit reference is outside an identified production function');
    if (symbols.has(symbol.id)) return;
    symbols.set(symbol.id, symbol);
    queue.push(symbol);
  }
  for (const id of seeds) {
    const file = id.split('#')[0];
    const symbol = load(file).functions.find(candidate => candidate.id === id);
    if (!symbol) throw new Error(`Missing production function: ${id}`);
    visit(symbol);
  }
  for (const symbol of queue) {
    const references = outputOf(runMoon(`refs-${symbol.id.replace(/[^a-zA-Z0-9_.-]/g, '-')}`,
      ['ide', 'find-references', symbol.name, '--loc', `${symbol.file}:${symbol.line}`, '--no-check', '--target', 'js']),
    `references ${symbol.id}`);
    const locations = [...references.matchAll(/^(.+\.mbt):(\d+):(\d+)-\d+:\d+:[ \t]*\r?$/gm)];
    const declared = references.match(/^Found (\d+) references? for symbol /m);
    if (!declared || Number(declared[1]) !== locations.length) throw new Error(`Unrecognized references output: ${symbol.id}`);
    for (const [, path, lineText, columnText] of locations) {
      let resolved = path;
      try { resolved = realpathSync(path); } catch {}
      const file = relative(canonicalRoot, resolved).split(sep).join('/');
      if (!isProduction(file)) continue;
      const line = Number(lineText);
      const caller = load(file).functions.find(fn => fn.line <= line && line <= fn.end);
      visit(caller);
      if (caller.id === symbol.id && line === symbol.line) continue;
      calls.push({ caller: caller.id, callee: symbol.id, file, line, column: Number(columnText) });
    }
  }
  const outside = Object.fromEntries([...files].map(([file, { lines, functions }]) => {
    const tracked = functions.filter(fn => symbols.has(fn.id));
    const uncovered = lines.filter((_line, index) => !tracked.some(fn => fn.line <= index + 1 && index < fn.end));
    return [file, digest(uncovered.join('\n'))];
  }));
  return {
    symbols: Object.fromEntries(symbols),
    calls, outside_sha256: outside,
  };
}
