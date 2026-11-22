// Minimal static server for local testing. Serves the project at "/" and also at a subpath
// (default "/sub/path/") so both deployments can be exercised. No dependencies.
//   node tools/serve.mjs [port] [subpath]
import http from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const TYPES = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8', '.svg': 'image/svg+xml', '.json': 'application/json', '.webmanifest': 'application/manifest+json',
  '.md': 'text/markdown; charset=utf-8', '.txt': 'text/plain; charset=utf-8', '.png': 'image/png',
};
const ALLOWED_TOP = new Set(['index.html', 'studio.html', 'manifest.webmanifest', 'sw.js', 'css', 'js', 'assets', 'LICENSES.md', 'app.js', 'studio.js']); // the last two: the built game

export function createServer({ subpath = '/sub/path/', root = ROOT } = {}) {
  return http.createServer(async (req, res) => {
    try {
      let url = decodeURIComponent(new URL(req.url, 'http://x').pathname);
      if (url.startsWith(subpath)) url = '/' + url.slice(subpath.length);
      if (url === '/' || url === '') url = '/index.html';
      const rel = path.normalize(url).replace(/^([/\\])+/, '');
      if (rel.startsWith('..') || !ALLOWED_TOP.has(rel.split(/[/\\]/)[0])) { res.writeHead(404); res.end('Not found'); return; }
      const file = path.join(root, rel);
      const data = await fs.readFile(file);
      res.writeHead(200, { 'Content-Type': TYPES[path.extname(file)] || 'application/octet-stream', 'Cache-Control': 'no-store' });
      res.end(data);
    } catch {
      res.writeHead(404);
      res.end('Not found');
    }
  });
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  const port = Number(process.argv[2] || 8080);
  const subpath = process.argv[3] || '/sub/path/';
  createServer({ subpath }).listen(port, '127.0.0.1', () => {
    console.log(`Drop the Beat: http://localhost:${port}/  (also at http://localhost:${port}${subpath})`);
  });
}
