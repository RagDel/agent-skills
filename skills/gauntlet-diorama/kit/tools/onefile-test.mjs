// Opens the one-file page straight from disk, offline, compares its picture with the folder version, and tests sound, buttons and camera in both.
// Usage: node tools/onefile-test.mjs <file.html> <picture folder> [chrome|msedge] [--root=app]
import fs from 'node:fs'; import path from 'node:path'; import { execFileSync } from 'node:child_process'; import { pathToFileURL } from 'node:url'; import { ENV, channel, check, done, launch, ready, serve, volume, words } from './env.mjs';
const [file, pics] = words.filter((w) => !['chrome', 'msedge'].includes(w)); fs.mkdirSync(pics, { recursive: true });
const s = await serve(), disk = pathToFileURL(path.resolve(file)).href, b = await launch(['--autoplay-policy=user-gesture-required']);
  const open = async (url, offline, name) => {
    const c = await b.newContext({ viewport: { width: 1280, height: 900 }, offline }), p = await c.newPage(), errors = [];
    p.on('pageerror', (e) => errors.push(e.message)); p.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
    p.on('request', (r) => { if (offline && !/^(file:|data:|blob:)/.test(r.url())) errors.push('outside request ' + r.url()); });
    const t = Date.now(); await p.goto(url); await ready(p); const ms = Date.now() - t;
    const png = await p.screenshot({ path: name && path.join(pics, name) }); return { p, c, errors, ms, png };
  };
  for (const [kind, url, off] of [['file', disk, true], ['folder', s.url, false]]) {
    const one = await open(url + '?t=5&ui=0&dpr=1', off, `${channel}-${kind}.png`); check(`${kind}: opens without errors`, !one.errors.length, one.errors.length ? one.errors.join(' | ') : one.ms + ' ms'); await one.c.close();
    const { p, c, errors } = await open(url, off), st = () => p.evaluate(() => window.__diorama.ctx.parts.sound?.state()), lv = () => p.evaluate(() => window.__diorama.ctx.parts.sound?.meter());
    const has = await p.evaluate(() => window.__diorama.ctx.parts.sound.has), before = await st(); check(`${kind}: silent before the first click`, before.context !== 'running', before.context);
    await p.mouse.click(300, 860); await p.waitForFunction(() => { const x = window.__diorama.ctx.parts.sound.state(); return x.context === 'running' && x.loops.length && x.loops.every((l) => l.playing); }, null, { timeout: 30000 }).catch(() => {}); await p.waitForTimeout(6000);
    const after = await st(); check(`${kind}: every loop plays after it`, after.context === 'running' && (!has.music || after.musicTime > 0) && after.loops.every((l) => l.playing), { time: after.musicTime, loops: after.loops.length, played: after.played, level: await lv() });
    check(`${kind}: logo in the tab`, await p.evaluate(async () => (await (await fetch(document.querySelector('link[rel=icon]').href)).text()).includes('<svg')));
    if (has.music && has.sounds) {
    await volume(p, 'music', 0); await p.waitForTimeout(1500); let m = await lv(), q = await st(); check(`${kind}: music slider silences only the music`, m.music.rms < -70 && m.sounds.rms > -70 && !q.musicOn && q.soundsOn, m);
    await volume(p, 'music', 70); await volume(p, 'sounds', 0); await p.waitForTimeout(1500); m = await lv(); check(`${kind}: sound slider silences only the sounds`, m.sounds.rms < -70 && m.music.rms > -90, m);
    await volume(p, 'sounds', 70); await p.waitForTimeout(1200); m = await lv(); check(`${kind}: both back on`, m.sounds.rms > -70 && m.music.rms > -90, m); }
    const pos = () => p.evaluate(() => window.__diorama.camera.position.toArray().map((n) => +n.toFixed(2))), p0 = await pos();
    await p.mouse.move(640, 700); await p.mouse.down(); await p.mouse.move(900, 720, { steps: 8 }); await p.mouse.up(); await p.waitForTimeout(900); const p1 = await pos(); check(`${kind}: drag turns the camera`, Math.hypot(p1[0] - p0[0], p1[2] - p0[2]) > 2, [p0, p1]);
    check(`${kind}: no errors at the end`, !errors.length, errors.join(' | ')); await c.close();
  }
const d = +execFileSync(ENV.python, ['-c', `from PIL import Image;import numpy as n,sys;a,b=[n.asarray(Image.open(f).convert('RGB')).astype(int) for f in sys.argv[1:3]];print(abs(a-b).mean())`, path.join(pics, channel + '-file.png'), path.join(pics, channel + '-folder.png')]).toString(); check('same picture from file and folder', d < 0.5, 'mean difference ' + d.toFixed(4) + ' of 255');
await b.close(); s.close(); done();
