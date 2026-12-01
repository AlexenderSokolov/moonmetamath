import { createServer } from 'node:http';
import { readFileSync, realpathSync, statSync } from 'node:fs';
import { basename, extname, resolve, sep } from 'node:path';
import { root } from '../bin/host.mjs';
import { cCheckFailure, checkCProof, maxProofBytes } from '../bin/c-check.mjs';

const at = process.argv.indexOf('--port');
const port = Number(at < 0 ? 4173 : process.argv[at + 1]);
if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error('Invalid --port');
const origins = new Set(['127.0.0.1', 'localhost'].map(host => new URL(`http://${host}:${port}`).origin));
const publicDirectories = ['web', 'dist', 'tests/fixtures/upstream/set-mm', 'examples/exercises']
  .map(directory => {
    const target = resolve(root, directory);
    try { return realpathSync(target) + sep; } catch { return target + sep; }
  });
const mime = { '.html': 'text/html; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.mm': 'text/plain; charset=us-ascii', '.json': 'application/json; charset=utf-8', '.wasm': 'application/wasm' };
const responseHeaders = { 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' };
let checking = false;

function sendCheck(res, statusCode, checked) {
  if (res.destroyed) return;
  res.writeHead(statusCode, { ...responseHeaders, 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(checked));
}

async function handleCheck(req, res) {
  if (req.method !== 'POST') {
    res.writeHead(405, { Allow: 'POST' }).end();
    return;
  }
  const origin = req.headers.origin;
  if (!origins.has(origin) || new URL(origin).host !== req.headers.host) {
    sendCheck(res, 403, cCheckFailure('unsupported', 'CHECK_ORIGIN', 'Use the same-origin local MoonMetamath workbench.'));
    return;
  }
  if (req.headers['content-type'] !== 'application/octet-stream') {
    sendCheck(res, 415, cCheckFailure('unsupported', 'CHECK_CONTENT_TYPE', 'Send the bytes of a standalone .mm export.'));
    return;
  }
  const tooLarge = () => cCheckFailure('resource_limit', 'CHECK_INPUT_LIMIT', 'Proof exceeds 64 MiB.');
  if (Number(req.headers['content-length']) > maxProofBytes) {
    sendCheck(res, 413, tooLarge());
    return;
  }
  if (checking) {
    sendCheck(res, 409, cCheckFailure('busy', 'CHECK_BUSY', 'Another independent check is in progress.'));
    return;
  }

  checking = true;
  const controller = new AbortController();
  const disconnect = () => { if (!res.writableEnded) controller.abort(); };
  res.once('close', disconnect);
  try {
    const chunks = [];
    let length = 0;
    for await (const chunk of req.iterator({ destroyOnReturn: false })) {
      length += chunk.length;
      if (length > maxProofBytes) {
        res.setHeader('Connection', 'close');
        sendCheck(res, 413, tooLarge());
        return;
      }
      chunks.push(chunk);
    }
    const checked = await checkCProof(Buffer.concat(chunks, length), { signal: controller.signal });
    sendCheck(res, 200, checked);
  } catch {
    sendCheck(res, 500, cCheckFailure('checker_error', 'CHECK_REQUEST_IO', 'Could not read the submitted proof.'));
  } finally {
    res.removeListener('close', disconnect);
    checking = false;
  }
}

createServer({ requestTimeout: 30000, headersTimeout: 10000 }, (req, res) => {
  try {
    let pathname = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
    if (pathname === '/api/check-c') {
      void handleCheck(req, res);
      return;
    }
    if (req.method !== 'GET' && req.method !== 'HEAD') {
      res.writeHead(405, { Allow: 'GET, HEAD' }).end();
      return;
    }
    if (pathname === '/') { res.writeHead(302, { Location: '/web/' }).end(); return; }
    if (pathname.endsWith('/')) pathname += 'index.html';
    // Check both the requested URL and the canonical path, including symlink targets.
    if (!['/web/', '/dist/', '/tests/fixtures/upstream/set-mm/', '/examples/exercises/'].some(prefix => pathname.startsWith(prefix))) {
      throw new Error('Not public');
    }
    const file = realpathSync(resolve(root, '.' + pathname));
    const stat = statSync(file);
    if (!publicDirectories.some(directory => file.startsWith(directory)) ||
        basename(file).toLowerCase() === 'peano.mm' || !stat.isFile()) throw new Error('Not public');
    const headers = { ...responseHeaders, 'Content-Type': mime[extname(file)] ?? 'application/octet-stream' };
    if (req.method === 'HEAD') {
      res.writeHead(200, { ...headers, 'Content-Length': stat.size });
      res.end();
      return;
    }
    const data = readFileSync(file);
    res.writeHead(200, { ...headers, 'Content-Length': data.length });
    res.end(data);
  } catch {
    res.writeHead(404, { 'Content-Type': 'text/plain' }).end('Not found');
  }
}).listen(port, '127.0.0.1', () => console.log(`MoonMetamath: http://127.0.0.1:${port}/web/`));
