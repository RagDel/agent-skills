// Owner: page. Key V: as long as it is held, a line of light runs around everything that answers a click. Its two colours are --mark and --mark-core in page.css: they must stand out from this scene.
import * as THREE from 'three';
const IN = .18, OUT = .22;
/** Outline of a cloud of points on the screen (convex hull). */
function hull(p) {
  p.sort((a, b) => a[0] - b[0] || a[1] - b[1]); const half = (q) => { const h = []; for (const a of q) { while (h.length > 1) { const [x, y] = h[h.length - 1], [u, w] = h[h.length - 2]; if ((x - u) * (a[1] - w) - (y - w) * (a[0] - u) <= 0) h.pop(); else break; } h.push(a); } h.pop(); return h; };
  return half(p).concat(half(p.reverse()));
}
export function createHighlight(ctx) {
  const cv = document.createElement('canvas'), g = cv.getContext('2d'), { camera, picker } = ctx, p = new THREE.Vector3(), q = new THREE.Vector2(), m4 = new THREE.Matrix4(); cv.id = 'marks'; cv.setAttribute('aria-hidden', 'true'); document.getElementById('scene').after(cv);
  let age = -1, level = 0, held = false, turn = 0, groups = [], glow = '', core = ''; const W = () => innerWidth, H = () => innerHeight;
  /** Meshes with the same reaction are one thing. */
  function collect() { const by = new Map(); for (const o of ctx.hits) { const u = o.userData; if (!u.onHit || u.silent) continue; if (!by.has(u.onHit)) by.set(u.onHit, { part: u.part, all: [], seen: false }); by.get(u.onHit).all.push(o); } groups = [...by.values()]; }
  function outline(t) {
    t.lines = []; let size = 0; for (const o of t.all) { const a = o.geometry.attributes.position, step = Math.max(1, Math.floor(a.count / 420)), n = o.isInstancedMesh ? o.count : 1;
      for (let k = 0; k < n; k++) { const pts = []; if (o.isInstancedMesh) { o.getMatrixAt(k, m4); m4.premultiply(o.matrixWorld); } else m4.copy(o.matrixWorld);
        for (let i = 0; i < a.count; i += step) { picker.seen(p.fromBufferAttribute(a, i).applyMatrix4(m4)); p.applyMatrix4(camera.matrixWorldInverse); if (p.z > -camera.near) continue; p.applyMatrix4(camera.projectionMatrix); pts.push([(p.x + 1) / 2 * W(), (1 - p.y) / 2 * H()]); }
        if (pts.length < 3) continue; const h = hull(pts); if (h.length < 3) continue; let x = 0, y = 0, r = 0; for (const e of h) { x += e[0] / h.length; y += e[1] / h.length; } for (const e of h) r = Math.max(r, Math.hypot(e[0] - x, e[1] - y)); size = Math.max(size, r); h.mid = [x, y]; h.r = r; t.lines.push(h); } }
    t.size = size;
    // something tiny gets a circle that can be seen
    if (size < 11 && t.lines.length) { const [x, y] = t.lines[0].mid, h = Array.from({ length: 24 }, (_, i) => [x + 11 * Math.cos(i * Math.PI / 12), y + 11 * Math.sin(i * Math.PI / 12)]); h.mid = [x, y]; h.r = 11; h.tiny = true; t.lines = [h]; }
  }
  /** Can any part of it be clicked right now? Tried at its middle and on the way to its rim. */
  function open(t) {
    const free = (u, w) => { if (u < 0 || w < 0 || u > W() || w > H()) return false; const hit = picker.pick(q.set(u / W() * 2 - 1, 1 - w / H() * 2)); return !!hit && t.all.includes(hit.object); };
    const few = t.lines.length > 3; for (const h of t.lines) { const [x, y] = h.mid; if (free(x, y)) return true; if (h.tiny) continue; for (let i = 0; i < (few ? 4 : 16); i++) { const e = h[Math.floor(i * h.length / (few ? 4 : 8)) % h.length], k = i < 8 ? .6 : .93; if (free(x + (e[0] - x) * k, y + (e[1] - y) * k)) return true; } } return false;
  }
  function draw(a) {
    const r = Math.min(devicePixelRatio || 1, 2), w = Math.round(W() * r), h = Math.round(H() * r); if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; } g.setTransform(r, 0, 0, r, 0, 0); g.clearRect(0, 0, W(), H()); g.lineJoin = 'round';
    /* rounds each corner over at most 9 pixels, so that boxes stay boxes */ const cut = (b, c) => { const k = Math.min(.5, 9 / Math.max(1e-3, Math.hypot(c[0] - b[0], c[1] - b[1]))); return [b[0] + (c[0] - b[0]) * k, b[1] + (c[1] - b[1]) * k]; }, trace = (L) => { const n = L.length; for (let i = 0; i < n; i++) { const b = L[i], u = cut(b, L[(i + n - 1) % n]), w = cut(b, L[(i + 1) % n]); if (i) g.lineTo(...u); else g.moveTo(...u); g.quadraticCurveTo(b[0], b[1], ...w); } g.closePath(); };
    // From big to small, so that a small thing shows on a big one. The inside of each thing is wiped out again: only the line around all its pieces together stays.
    for (const t of [...groups].sort((a, b) => b.size - a.size)) { if (!t.seen || !t.lines.length) continue; const all = () => { g.beginPath(); for (const L of t.lines) trace(L); };
      g.globalCompositeOperation = 'source-over'; g.globalAlpha = a; all(); g.strokeStyle = 'rgba(4,6,12,.8)'; g.lineWidth = 11; g.stroke(); g.shadowColor = glow; g.shadowBlur = 16 * r; g.strokeStyle = glow; g.lineWidth = 6.5; g.stroke(); g.shadowBlur = 0; g.strokeStyle = core; g.lineWidth = 2.6; g.stroke();
      g.globalCompositeOperation = 'destination-out'; g.globalAlpha = 1; for (const L of t.lines) { g.beginPath(); trace(L); g.fill(); } }
    g.globalCompositeOperation = 'source-over';
    g.globalAlpha = 1;
  }
  return { get on() { return age >= 0; }, names: () => (age >= 0 ? groups.filter((t) => t.seen).map((t) => t.part) : []),
    show() { const css = getComputedStyle(document.documentElement); glow = css.getPropertyValue('--mark').trim() || '#8fe9ff'; core = css.getPropertyValue('--mark-core').trim() || '#fff'; held = true; if (age < 0) { collect(); turn = 0; age = level = 0; } cv.style.display = 'block'; },
    hide() { held = false; },
    update(dt) {
      if (age < 0) return; const first = age === 0; age += dt; level = Math.min(1, level + (held ? dt / IN : -dt / OUT)); if (level <= 0) { age = -1; groups = []; cv.style.display = 'none'; return; }
      camera.updateMatrixWorld(); picker.look(); for (const t of groups) outline(t);
      // which ones are free is asked for all of them at the start, then for three in every frame
      if (first) for (const t of groups) t.seen = open(t); else for (let i = 0; i < 3; i++) { const t = groups[turn++ % groups.length]; t.seen = open(t); }
      draw(ctx.reduced ? 1 : level * (.86 + .14 * Math.cos(age * 5)));
    } };
}
