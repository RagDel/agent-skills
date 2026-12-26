// Shared by all tools: options, the programs that setup found on this PC (tools/env.json), browser start, page opening.
import { chromium } from 'playwright-core'; import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url'; import { start } from '../serve.mjs';
export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), ENV = JSON.parse(fs.readFileSync(path.join(ROOT, 'tools/env.json'), 'utf8'));
const args = process.argv.slice(2); export const words = args.filter((a) => !a.startsWith('--')), opt = Object.fromEntries(args.filter((a) => a.startsWith('--')).map((a) => { const [k, ...v] = a.slice(2).split('='); return [k, v.join('=') || true]; }));
/** --root must be the folder that holds index.html. */
export const APP = path.resolve(opt.root ?? path.join(ROOT, 'app')); if (!fs.existsSync(path.join(APP, 'index.html'))) throw new Error(`No index.html in ${APP}: --root must be the folder that holds index.html`);
export const channel = words.find((w) => ['chrome', 'msedge'].includes(w)) ?? ENV.browsers[0];
export const launch = (extra = [], ch = channel) => chromium.launch({ channel: ch, headless: true, args: [...(process.platform === 'win32' ? ['--use-angle=d3d11'] : []), '--enable-gpu', '--ignore-gpu-blocklist', '--mute-audio', ...extra] });
export const serve = async (root = APP) => { const s = await start(0, root); return { url: `http://127.0.0.1:${s.address().port}/`, close: () => s.close() }; };
export const ready = (p, frames = 5) => p.waitForFunction((n) => window.__diorama?.ready && window.__diorama.frames > n, frames, { timeout: 90000 });
/** Sets a volume through the page itself: opens the slider of 'music' or 'sounds' if it is hidden, and moves it (0 to 100). */
export const volume = async (p, id, v) => { if (await p.locator(`#${id}-level`).isHidden()) await p.click('#' + id); await p.locator(`#${id}-level`).fill(String(v)); };
let fails = 0; export const check = (name, ok, info = '') => { if (!ok) fails++; console.log(ok ? 'ok  ' : 'FAIL', channel, name, typeof info === 'string' ? info : JSON.stringify(info)); return ok; };
export const done = (note = '') => { console.log(channel, fails ? `${fails} FAILED` : 'ALL PASSED', note); process.exit(fails ? 1 : 0); };
/** Runs in the page: one screen point for every touchable part that can be seen now, nearest to the middle of its visible area. */
export const spots = (p) => p.evaluate(() => { const { THREE, picker } = window.__diorama.ctx, v = new THREE.Vector2(), out = {}, w = innerWidth, h = innerHeight, d = Math.max(8, Math.min(w, h) / 80);
  picker.look(); for (let y = d / 2; y < h; y += d) for (let x = d / 2; x < w; x += d) { if (document.elementFromPoint(x, y)?.id !== 'scene') continue; v.set(x / w * 2 - 1, 1 - y / h * 2); const k = picker.pick(v); if (k && !k.object.userData.silent) (out[String(k.object.userData.part).split(':')[0]] ??= []).push([x, y]); }
  return Object.fromEntries(Object.entries(out).map(([k, a]) => { const mx = a.reduce((s, q) => s + q[0], 0) / a.length, my = a.reduce((s, q) => s + q[1], 0) / a.length; return [k, a.reduce((b, q) => (Math.hypot(q[0] - mx, q[1] - my) < Math.hypot(b[0] - mx, b[1] - my) ? q : b))]; })); });
