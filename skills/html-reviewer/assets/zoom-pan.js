/* zoom-pan.js: zoom buttons (1x 2x 3x 4x) and middle-mouse panning for every previewed asset. No dependencies.

   In the page:   <script src="zoom-pan.js"></script>
                  <img data-zoom src="sprite.png" alt="Bram">          wrapped by itself when the page has loaded
   In a script:   const v = ZoomPan(canvas, {label: 'Bram', zoom: 3, focus: [32, 30]});  box.append(v.el)
                  v.zoom(4)   v.centre()   ZoomPan.all(2)  zooms every view on the page

   - 1x is the asset's own size. One asset pixel always covers a whole number of screen pixels, also when Windows scales the
     display (at 125%, 1x is one real screen pixel), so pixel art stays sharp and 2x 3x 4x are exact multiples.
   - Hold the middle mouse button on a view: the cursor becomes a hand and the asset moves with it. The wheel still scrolls
     the page and the left button stays free for the page's own use.
   - Zooming keeps whatever is in the middle of the view in the middle. The round arrow puts the asset back.
   - Keyboard, with a view focused: 1 2 3 4, arrow keys, 0 to put it back. One finger moves an asset that does not fit.
   - The asset stays the same element, so an animation on a canvas keeps playing.

   Options: label, width, height (an asset's own size; read from img, canvas or video when left out), zoom (first zoom, 3),
   zooms ([1, 2, 3, 4]), focus ([x, y]: the asset pixel shown in the middle), smooth (true for photos and vector art).
   As attributes: data-zoom="2"  data-smooth  data-focus="32,30".  Height of a view: CSS --zp-h (default 240px). */
(function () {
  'use strict';
  const CSS = '.zp{display:flex;flex-direction:column;gap:6px;min-width:0}' +
    '.zp-view{position:relative;overflow:hidden;height:var(--zp-h,240px);border-radius:4px;background:var(--zp-bg,#52526a)}' +
    '.zp-view:focus-visible{outline:2px solid #8ab4ff;outline-offset:2px}' +
    '.zp-art{position:absolute!important;margin:0!important;max-width:none!important;max-height:none!important;display:block;user-select:none;-webkit-user-drag:none}' +
    '.zp-hand,.zp-hand *{cursor:grabbing!important}' +
    '.zp-bar{display:flex;gap:4px;align-items:center}' +
    '.zp-bar button{min-width:38px;min-height:30px;padding:2px 8px;border:1px solid #555a68;border-radius:4px;background:#33363f;color:#e8e8ee;font:inherit;font-size:13px;cursor:pointer;font-variant-numeric:tabular-nums}' +
    '.zp-bar button:hover{border-color:#e8e8ee}' +
    '.zp-bar button:focus-visible{outline:2px solid #8ab4ff;outline-offset:2px}' +
    '.zp-bar button[aria-pressed="true"]{background:#e8e8ee;border-color:#e8e8ee;color:#1b1d23;font-weight:600}';
  const views = new Set();
  let styled = false;

  function make(tag, cls, attrs, text) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    for (const k in attrs || {}) e.setAttribute(k, attrs[k]);
    if (text) e.textContent = text;
    return e;
  }

  function ZoomPan(art, o) {
    o = o || {};
    if (!styled) { document.head.append(make('style', '', {}, CSS)); styled = true; }
    const zooms = o.zooms || [1, 2, 3, 4], label = o.label || art.getAttribute('alt') || art.getAttribute('aria-label') || 'picture';
    const size = () => [o.width || art.naturalWidth || art.videoWidth || (art.tagName === 'CANVAS' ? art.width : 0) || art.clientWidth || 1,
                        o.height || art.naturalHeight || art.videoHeight || (art.tagName === 'CANVAS' ? art.height : 0) || art.clientHeight || 1];
    const home = () => o.focus || size().map(v => v / 2);
    let z = zooms.includes(o.zoom) ? o.zoom : zooms.includes(3) ? 3 : zooms[0], at = null, drag = null;   // at: asset pixel in the middle; null = home

    const el = make('div', 'zp', {role: 'group', 'aria-label': label}), bar = make('div', 'zp-bar');
    const view = make('div', 'zp-view', {tabindex: '0', title: 'Hold the middle mouse button to move it',
      'aria-label': label + '. Keys 1 to ' + zooms.length + ' zoom, arrow keys move, 0 puts it back.'});
    const buttons = zooms.map(v => {
      const b = make('button', '', {type: 'button', 'aria-label': 'Zoom ' + v + ' times, ' + label}, v + '×');
      b.onclick = () => zoom(v);
      bar.append(b);
      return b;
    });
    const back = make('button', '', {type: 'button', title: 'Put it back in the middle', 'aria-label': 'Put ' + label + ' back in the middle'}, '↺');
    back.onclick = () => { centre(); view.focus({preventScroll: true}); };
    bar.append(back);
    art.classList.add('zp-art');
    art.setAttribute('draggable', 'false');
    if (!o.smooth) art.style.imageRendering = 'pixelated';
    view.append(art);
    el.append(view, bar);

    const perPixel = () => { const d = window.devicePixelRatio || 1; return z * Math.max(1, Math.round(d)) / d; };   // CSS pixels per asset pixel: whole screen pixels, and 4x is exactly four times 1x
    function place() {
      const [w, h] = size(), k = perPixel(), d = window.devicePixelRatio || 1, [x, y] = at || home();
      const snap = v => Math.round(v * d) / d;
      art.style.width = w * k + 'px';
      art.style.height = h * k + 'px';
      art.style.left = snap(view.clientWidth / 2 - x * k) + 'px';
      art.style.top = snap(view.clientHeight / 2 - y * k) + 'px';
      view.style.touchAction = w * k > view.clientWidth || h * k > view.clientHeight ? 'none' : '';
      buttons.forEach((b, i) => b.setAttribute('aria-pressed', String(zooms[i] === z)));
      back.style.visibility = at ? '' : 'hidden';
    }
    function zoom(v) { if (zooms.includes(v)) { z = v; place(); el.dispatchEvent(new CustomEvent('zp-zoom', {bubbles: true, detail: v})); } }
    function centre() { at = null; place(); }
    function move(x, y) { const [w, h] = size(); at = [Math.min(w, Math.max(0, x)), Math.min(h, Math.max(0, y))]; place(); }
    function end() { if (!drag) return; drag = null; view.classList.remove('zp-hand'); }

    view.addEventListener('mousedown', e => { if (e.button === 1) e.preventDefault(); });   // otherwise Windows starts autoscroll
    view.addEventListener('auxclick', e => { if (e.button === 1) e.preventDefault(); });
    view.addEventListener('pointerdown', e => {
      if (e.pointerType === 'mouse' ? e.button !== 1 : view.style.touchAction !== 'none') return;
      const p = at || home();
      drag = {id: e.pointerId, x: e.clientX, y: e.clientY, p, k: perPixel()};
      view.classList.add('zp-hand');
      try { view.setPointerCapture(e.pointerId); } catch (err) { /* the pointer is already gone */ }
    });
    view.addEventListener('pointermove', e => {
      if (!drag || e.pointerId !== drag.id) return;
      if (e.pointerType === 'mouse' && !(e.buttons & 4)) return end();
      move(drag.p[0] - (e.clientX - drag.x) / drag.k, drag.p[1] - (e.clientY - drag.y) / drag.k);
    });
    for (const t of ['pointerup', 'pointercancel', 'lostpointercapture']) view.addEventListener(t, e => { if (drag && e.pointerId === drag.id) end(); });
    view.addEventListener('keydown', e => {
      if (e.target !== view || e.ctrlKey || e.metaKey || e.altKey) return;
      const step = {ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1]}[e.key];
      if (step) { const p = at || home(), n = 24 / perPixel(); move(p[0] + step[0] * n, p[1] + step[1] * n); }
      else if (e.key === '0') centre();
      else if (zooms.includes(+e.key)) zoom(+e.key);
      else return;
      e.preventDefault();
    });
    if (window.ResizeObserver) new ResizeObserver(place).observe(view);
    art.addEventListener('load', place);
    art.addEventListener('loadedmetadata', place);
    const me = {el, view, zoom, centre, place, get value() { return z; }};
    views.add(me);
    place();
    return me;
  }
  ZoomPan.all = v => { for (const x of views) x.el.isConnected ? x.zoom(v) : views.delete(x); };
  ZoomPan.auto = root => {
    for (const a of (root || document).querySelectorAll('[data-zoom]:not(.zp-art)')) {
      const spot = document.createComment('');
      a.before(spot);
      const f = a.dataset.focus ? a.dataset.focus.split(',').map(Number) : undefined;
      spot.replaceWith(ZoomPan(a, {zoom: +a.dataset.zoom || undefined, smooth: 'smooth' in a.dataset, focus: f}).el);
    }
  };
  addEventListener('resize', () => { for (const x of views) x.place(); });      // also when the browser's own zoom changes
  if (document.readyState === 'loading') addEventListener('DOMContentLoaded', () => ZoomPan.auto());
  else ZoomPan.auto();
  window.ZoomPan = ZoomPan;
})();
