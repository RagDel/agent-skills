// Screenshots. Usage: node tools/shot.mjs <out folder> <views, comma separated> [--t=5] [--size=WxH, default the image's size] [--query=only=body | "--query=az=30&el=10&dist=12&at=x,y,z&zoom=3"] [--root=app] [--sheet=name] [--cell=460] [chrome|msedge]
import fs from 'node:fs'; import path from 'node:path'; import { execFileSync } from 'node:child_process'; import { ENV, ROOT, launch, opt, ready, serve, words } from './env.mjs';
const [out, views = 'front'] = words.filter((w) => !['chrome', 'msedge'].includes(w)); fs.mkdirSync(out, { recursive: true });
const s = await serve(), [w, h] = (opt.size ?? ENV.size.join('x')).split('x').map(Number), b = await launch();
// Up to three pages at the same time: much faster, and frozen pictures do not depend on speed.
const jobs = views.split(',').flatMap((v) => String(opt.t ?? 5).split(',').map((t) => ({ v, t, f: path.join(out, `${v}${String(opt.t ?? '').includes(',') ? '-t' + t : ''}.png`) }))), files = jobs.map((j) => j.f); let bad = 0, info;
await Promise.all(Array.from({ length: Math.min(3, jobs.length) }, async () => {
  const p = await b.newPage({ viewport: { width: w, height: h } });
  p.on('pageerror', (e) => { bad++; console.log('PAGE ERROR', e.message); }); p.on('console', (m) => { if (m.type() === 'error') { bad++; console.log('ERROR', m.text().slice(0, 1500)); } else if (/THREE\.WebGL/.test(m.text())) console.log('note', m.text().slice(0, 300)); });
  for (let j; (j = jobs.shift());) { await p.goto(`${s.url}?ui=${opt.ui ?? 0}&t=${j.t}&dpr=${opt.dpr ?? 1.5}&view=${j.v}${opt.query ? '&' + opt.query : ''}`); await ready(p, 3); await p.screenshot({ path: j.f }); info = await p.evaluate(() => JSON.stringify({ ...window.__diorama.info(), errors: window.__diorama.errors })); }
}));
console.log(info, 'page errors:', bad); await b.close(); s.close();
if (opt.sheet) execFileSync(ENV.python, [path.join(ROOT, 'tools/sheet.py'), path.join(out, opt.sheet + '.png'), String(opt.cell ?? 460), ...files], { stdio: 'inherit' });
process.exitCode = bad ? 1 : 0;
