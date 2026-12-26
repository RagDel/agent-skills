// Opens "<Name> - Drive.html" the way the preview of a file service does: in a locked-down frame, once without and once with a strict content policy. It must load, move and sound in both.
// The real Google Drive cannot be tested from here. Usage: node tools/drive-test.mjs <file.html> <picture folder> [chrome|msedge]
import fs from 'node:fs'; import http from 'node:http'; import path from 'node:path'; import { channel, check, done, launch, words } from './env.mjs';
const [file, pics] = words.filter((w) => !['chrome', 'msedge'].includes(w)), html = fs.readFileSync(file); fs.mkdirSync(pics, { recursive: true });
const POLICY = { open: '', strict: "default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data:; connect-src 'none'; worker-src 'none'; media-src 'none'" };
const s = http.createServer((q, r) => { const [, kind, page] = q.url.split('/'), c = POLICY[kind]; r.writeHead(200, { 'content-type': 'text/html; charset=utf-8', ...(page && c ? { 'content-security-policy': c } : {}) }); r.end(page ? html : `<body style="margin:0"><iframe sandbox="allow-scripts" style="border:0;width:1200px;height:680px" src="/${kind}/page"></iframe>`); });
await new Promise((ok) => s.listen(0, '127.0.0.1', ok)); const b = await launch(['--autoplay-policy=user-gesture-required']);
for (const kind of Object.keys(POLICY)) {
  const p = await b.newPage({ viewport: { width: 1200, height: 680 } }), errors = []; p.on('pageerror', (e) => errors.push(e.message)); p.on('console', (m) => { if (m.type() === 'error') errors.push(m.text().slice(0, 300)); });
  await p.goto(`http://127.0.0.1:${s.address().port}/${kind}`); const f = p.frames().find((x) => x.url().endsWith('/page'));
  const end = await f.waitForFunction(() => { const n = document.getElementById('boot'); return (window.__diorama?.ready && window.__diorama.frames > 5 && 'ready') || (n && !n.hidden && n.textContent); }, null, { timeout: 90000 }).then((h) => h.jsonValue(), (e) => e.message);
  if (!check(`${kind} frame: loads`, end === 'ready', end)) { check(`${kind} frame: no errors`, !errors.length, errors.slice(0, 4).join(' | ')); await p.close(); continue; }
  const frames = () => f.evaluate(() => window.__diorama.frames), n = await frames(); await p.waitForTimeout(1000); check(`${kind} frame: keeps moving`, await frames() > n + 5);
  if (await f.evaluate(() => { const h = window.__diorama.ctx.parts.sound?.has; return !!(h && (h.music || h.sounds)); })) {
    await p.mouse.click(300, 660); const ok = await f.waitForFunction(() => { const x = window.__diorama.ctx.parts.sound.state(); return x.context === 'running' && x.loops.every((l) => l.playing); }, null, { timeout: 30000 }).then(() => true, () => false); await p.waitForTimeout(1500);
    const m = await f.evaluate(() => window.__diorama.ctx.parts.sound.meter()); check(`${kind} frame: sounds after a click`, ok && Math.max(m.music?.rms ?? -99, m.sounds?.rms ?? -99) > -70, m); }
  await p.screenshot({ path: path.join(pics, `${channel}-drive-${kind}.png`) }); const inner = await f.evaluate(() => window.__diorama.errors); check(`${kind} frame: no errors`, !errors.length && !inner.length, [...errors, ...inner].slice(0, 4).join(' | ')); await p.close();
}
await b.close(); s.close(); done();
