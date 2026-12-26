// Turns a packed "<Name>.html" into "<Name> - Drive.html" for previews that forbid scripts from data: addresses, such as the one of Google Drive.
// All modules become plain functions in one ordinary script, and sounds and models are read from memory, not fetched. Usage: node tools/drive.mjs "<Name>.html"
import fs from 'node:fs'; import path from 'node:path'; import { spawnSync } from 'node:child_process'; import { createRequire } from 'node:module'; import { fileURLToPath } from 'node:url';
const src = process.argv[2]; if (!src) throw new Error('Usage: node tools/drive.mjs "<Name>.html"');
// The parser acorn is a part of Node itself, but only visible with this option.
if (!process.execArgv.includes('--expose-internals')) process.exit(spawnSync(process.execPath, ['--expose-internals', fileURLToPath(import.meta.url), src], { stdio: 'inherit' }).status ?? 1);
const acorn = createRequire(import.meta.url)('internal/deps/acorn/acorn/dist/acorn');
let h = fs.readFileSync(src, 'utf8'); const swap = (a, b) => { if (h.split(a).length !== 2) throw new Error('not found once: ' + String(a).slice(0, 80)); h = h.replace(a, () => b); };
const mapTag = /<script type="importmap">(.*?)<\/script>/s.exec(h); if (!mapTag) throw new Error('no import map: not a packed diorama');
const mods = Object.entries(JSON.parse(mapTag[1]).imports).map(([id, url]) => [id, Buffer.from(url.slice(url.indexOf(',') + 1), 'base64').toString('utf8')]), known = new Set(mods.map(([id]) => id)), q = JSON.stringify;
// Every name that a declaration binds, also inside [a, , b] and { a: { b } }.
const bound = (p) => !p ? [] : p.type === 'Identifier' ? [p.name] : p.type === 'ArrayPattern' ? p.elements.flatMap(bound) : p.type === 'ObjectPattern' ? p.properties.flatMap((x) => bound(x.value ?? x)) : bound(p.type === 'RestElement' ? p.argument : p.left);
function convert(id, s) {
  const tree = acorn.parse(s, { ecmaVersion: 'latest', sourceType: 'module' }), edits = [], heads = [], outs = [], name = (n) => n.name ?? n.value; let n = 0, waits = false;
  const need = (node) => { if (!known.has(node.value)) throw new Error(`${id}: unknown import ${node.value}`); return `__need(${q(node.value)})`; }, out = (as, v) => outs.push(`${q(as)}:()=>${v}`), cut = (a, b, t = '') => edits.push([a, b, t]);
  for (const x of tree.body) {
    if (x.type === 'ImportDeclaration') {
      const named = []; for (const i of x.specifiers) if (i.type === 'ImportNamespaceSpecifier') heads.push(`const ${i.local.name}=${need(x.source)};`); else named.push(`${q(i.type === 'ImportDefaultSpecifier' ? 'default' : name(i.imported))}:${i.local.name}`);
      heads.push(named.length ? `const {${named}}=${need(x.source)};` : x.specifiers.length ? '' : need(x.source) + ';'); cut(x.start, x.end);
    } else if (x.type === 'ExportNamedDeclaration') {
      if (x.source) { const v = '__from' + n++; heads.push(`const ${v}=${need(x.source)};`); for (const i of x.specifiers) out(name(i.exported), `${v}[${q(name(i.local))}]`); cut(x.start, x.end); }
      else if (x.declaration) { const d = x.declaration; if (d.type === 'VariableDeclaration') for (const v of d.declarations) for (const w of bound(v.id)) out(w, w); else out(d.id.name, d.id.name); cut(x.start, d.start); }
      else { for (const i of x.specifiers) out(name(i.exported), name(i.local)); cut(x.start, x.end); }
    } else if (x.type === 'ExportDefaultDeclaration') { const v = x.declaration.id?.name ?? '__default'; out('default', v); cut(x.start, x.declaration.start, x.declaration.id ? '' : 'const __default='); }
    else if (x.type === 'ExportAllDeclaration') throw new Error(id + ': export * is not supported');
  }
  (function walk(x, inside) { if (!x || typeof x !== 'object') return; if (Array.isArray(x)) return x.forEach((y) => walk(y, inside)); if (typeof x.type !== 'string') return;
    if (x.type === 'ImportExpression') { if (x.source.type !== 'Literal') throw new Error(id + ': import() of an expression'); cut(x.start, x.end, `Promise.resolve().then(()=>${need(x.source)})`); return; }
    if (!inside && (x.type === 'AwaitExpression' || (x.type === 'ForOfStatement' && x.await))) waits = true;
    const deep = inside || /Function/.test(x.type); for (const k in x) if (k !== 'type') walk(x[k], deep); })(tree.body, false);
  for (const [a, b, t] of edits.sort((a, b) => b[0] - a[0])) s = s.slice(0, a) + t + s.slice(b);
  if (waits && outs.length && !tree.body.every((x) => x.type !== 'ImportDeclaration') && id !== 'app/main.js') throw new Error(id + ': waits at the top level');
  return `${q(id)}:${waits ? 'async ' : ''}function(__need,__out){'use strict';__out({${outs}});${heads.join('')}\n${s}\n}`;
}
// Inside a page the words </script and <!-- would end or confuse the script; the added backslash changes nothing in a text.
const body = mods.map(([id, s]) => convert(id, s)).join(',\n').replace(/<\/(script)/gi, '<\\/$1').replace(/<!--/g, '<\\!--');
const run = `<script>(function () { 'use strict'; var M = {${body}}, done = {};
function need(id) { if (done[id]) return done[id].out; var m = done[id] = { out: {} }, names = [];
  m.wait = M[id](need, function (g) { for (var k in g) { names.push(k); Object.defineProperty(m.out, k, { get: g[k], enumerable: true, configurable: true }); } });
  if (!m.wait) names.forEach(function (k) { Object.defineProperty(m.out, k, { value: m.out[k], enumerable: true }); }); return m.out; }
Promise.resolve().then(function () { need('app/main.js'); return done['app/main.js'].wait; }).catch(function (e) { console.error(e); bootFailed(e); }); })();</script>`;
swap(mapTag[0], ''); swap(/<script type="module">import\('app\/main\.js'\).*?<\/script>/s.exec(h)?.[0] ?? 'start line', run);
// Sounds and models: the page may be forbidden to fetch even from itself, so everything it holds in memory is handed over directly.
swap('<script>window.__asset = function', `<script>(function () { var held = {}, make = URL.createObjectURL, drop = URL.revokeObjectURL, plain = window.fetch;
URL.createObjectURL = function (b) { var u = make.call(URL, b); if (b instanceof Blob) held[u] = b; return u; }; URL.revokeObjectURL = function (u) { delete held[u]; drop.call(URL, u); };
window.fetch = function (u, o) { var b = held[u instanceof Request ? u.url : String(u)]; return b ? Promise.resolve(new Response(b, { headers: { 'content-type': b.type } })) : plain.call(window, u, o); }; })();
window.__asset = function`);
// If it still fails, the page says why.
swap('function early() { if (!d.dataset.ready) bootFailed(); }', 'function early(e) { if (!d.dataset.ready) bootFailed(e); }'); swap('function bootFailed() {', 'function bootFailed(e) {');
swap("'The scene could not load. Please open this file in a current Chrome or Edge.'", "'The scene could not load here. Please download this file and open it in Chrome or Edge. (' + String(e && (e.message || (e.reason && e.reason.message)) || 'unknown reason').slice(0, 160) + ')'");
const out = src.replace(/\.html$/i, '') + ' - Drive.html'; fs.writeFileSync(out, h); console.log(`${mods.length} modules in one script: ${path.basename(out)}, ${(fs.statSync(out).size / 1e6).toFixed(1)} MB`);
