// Small local server for the diorama. Usage: node serve.mjs [port] [--open]
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url'; import { spawn } from 'node:child_process';
const here = path.dirname(fileURLToPath(import.meta.url));
const TYPE = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json', '.glb': 'model/gltf-binary', '.mp3': 'audio/mpeg', '.ogg': 'audio/ogg', '.wav': 'audio/wav', '.m4a': 'audio/mp4', '.png': 'image/png', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.ico': 'image/x-icon', '.bin': 'application/octet-stream' };
export function start(port = 8123, root = path.join(here, 'app')) {
  const s = http.createServer((q, r) => { const p = decodeURIComponent(new URL(q.url, 'http://x').pathname), f = path.join(root, p.endsWith('/') ? p + 'index.html' : p);
    if (!f.startsWith(root)) { r.writeHead(403).end(); return; }
    fs.readFile(f, (e, d) => { if (e) { r.writeHead(404).end('not found'); return; } r.writeHead(200, { 'content-type': TYPE[path.extname(f)] ?? 'application/octet-stream', 'cache-control': 'no-store' }); r.end(d); }); });
  return new Promise((ok, no) => { s.on('error', no); s.listen(port, '127.0.0.1', () => ok(s)); });
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2), want = +args.find((a) => /^\d+$/.test(a)) || 8123; let s;
  try { s = await start(want); } catch { s = await start(0); }
  const url = `http://localhost:${s.address().port}/`; console.log(`The diorama is running at ${url}\nClose this window to stop it.`);
  if (args.includes('--open')) { const [c, ...a] = { win32: ['cmd', '/c', 'start', '', url], darwin: ['open', url] }[process.platform] ?? ['xdg-open', url]; spawn(c, a, { detached: true, stdio: 'ignore' }); }
}
