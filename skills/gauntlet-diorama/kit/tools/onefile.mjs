// Packs app/ into one web page that opens without a server: "<Name>.html" in the project folder. Usage: node tools/onefile.mjs [--root=app]
import fs from 'node:fs'; import path from 'node:path'; import { APP as app, ENV, ROOT } from './env.mjs'; const out = path.join(ROOT, ENV.name + '.html');
const rel = (f) => path.relative(app, f).replaceAll('\\', '/'), b64 = (x) => Buffer.from(x).toString('base64');
const bare = { three: 'vendor/three/build/three.module.js' }, addons = 'vendor/three/addons/';
const mods = new Map(), assets = new Map(), swap = (s, a, b) => { if (!s.includes(a)) throw new Error('not found: ' + a); return s.replace(a, () => b); };
function add(id) {
  if (mods.has(id)) return; mods.set(id, '');
  const target = (spec) => { const t = bare[spec] ?? (spec.startsWith('three/addons/') ? addons + spec.slice(13) : /^\.\.?\//.test(spec) ? rel(path.resolve(app, path.dirname(id), spec)) : null);
    if (!t) throw new Error(`${id}: unknown import ${spec}`); add(t); return 'app/' + t; };
  let s = fs.readFileSync(path.join(app, id), 'utf8');
  s = s.replace(/((?:^|;)[ \t]*(?:(?:import|export)\b[^;'"`]*?\bfrom\s*|import\s*)|^\}\s*from\s*)(['"])([^'"\n]+)\2/gm, (m, a, q, spec) => `${a}'${target(spec)}'`);
  s = s.replace(/\bimport\(\s*(['"])([^'"\n]+)\1\s*\)/g, (m, q, spec) => `import('${target(spec)}')`);
  s = s.replace(/new URL\('([^']+)', import\.meta\.url\)\.href/g, (m, spec) => { const f = rel(path.resolve(app, path.dirname(id), spec)); assets.set(f, fs.readFileSync(path.join(app, f))); return `window.__asset('${f}')`; });
  const code = s.replace(/\/\*[\s\S]*?\*\//g, ''); if (/import\.meta/.test(code)) throw new Error(id + ': import.meta left'); const left = /(?:\bfrom\s*|\bimport\s*\(?\s*)['"`](\.\.?\/[^'"`]*)/.exec(code); if (left) throw new Error(`${id}: the packer missed the import of ${left[1]}; put it on a line of its own`);
  mods.set(id, s);
}
add('main.js');
const map = { imports: Object.fromEntries([...mods].map(([id, s]) => ['app/' + id, 'data:text/javascript;charset=utf-8;base64,' + b64(s)])) };
const TYPE = { '.mp3': 'audio/mpeg', '.ogg': 'audio/ogg', '.m4a': 'audio/mp4', '.wav': 'audio/wav', '.glb': 'model/gltf-binary', '.png': 'image/png', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.bin': 'application/octet-stream', '.json': 'application/json', '.svg': 'image/svg+xml' };
for (const f of assets.keys()) if (!TYPE[path.extname(f)]) throw new Error('unknown file type: ' + f);
let h = fs.readFileSync(path.join(app, 'index.html'), 'utf8');
h = swap(h, '<link rel="stylesheet" href="./page/page.css">', `<style>${fs.readFileSync(path.join(app, 'page/page.css'), 'utf8')}</style>`);
h = swap(h, "location.protocol === 'file:' ? 'Please open this with “Start diorama”.' : 'The scene could not load. Please reload the page.'", "'The scene could not load. Please open this file in a current Chrome or Edge.'");
const logo = 'data:image/svg+xml;base64,' + b64(fs.readFileSync(path.join(app, 'logo.svg'))); for (const a of ['href="./logo.svg"', 'src="./logo.svg"']) h = swap(h, a, a.replace('./logo.svg', logo));
h = h.replace(/<script type="importmap">.*?<\/script>/s, () => `<script type="importmap">${JSON.stringify(map)}</script>`);
const data = [...assets].map(([f, x]) => `<script type="text/plain" data-asset="${f}" data-type="${TYPE[path.extname(f)]}">${b64(x)}</script>`).join('\n');
const get = `<script>window.__asset = function (f) { var c = window.__asset; if (c[f]) return c[f]; var n = document.querySelector('[data-asset="' + f + '"]'), s = atob(n.textContent), a = new Uint8Array(s.length); for (var i = 0; i < s.length; i++) a[i] = s.charCodeAt(i); n.remove(); return c[f] = URL.createObjectURL(new Blob([a], { type: n.dataset.type })); };</script>`;
h = swap(h, '<script type="module" src="./main.js" onerror="bootFailed()"></script>', `${data}\n${get}\n<script type="module">import('app/main.js').catch(function (e) { console.error(e); bootFailed(); });</script>`);
fs.writeFileSync(out, h);
console.log(mods.size + ' modules,', [...assets.keys()].join(', ') || 'no assets', (fs.statSync(out).size / 1e6).toFixed(1) + ' MB');
