// Owner: O. Keeps the screen of a phone or tablet on while someone looks: during the film, and for ten minutes after the last touch. Then it may go dark, to spare the battery. The device can refuse.
const REST = 600000;
/** film(): is the film running? */
export function createAwake(film) {
  if (!navigator.wakeLock || !matchMedia('(pointer: coarse)').matches) return;
  let lock = null, asked = false, used = performance.now(); const want = () => !document.hidden && (film() || performance.now() - used < REST);
  async function check() {
    if (!want()) { lock?.release(); lock = null; return; } if (lock || asked) return; asked = true;
    try { const l = lock = await navigator.wakeLock.request('screen'); l.addEventListener('release', () => { if (lock === l) lock = null; }); } catch { /* refused, for example to save the battery */ }
    asked = false;
  }
  addEventListener('pointerdown', () => { used = performance.now(); check(); }, { capture: true, passive: true }); document.addEventListener('visibilitychange', () => { used = performance.now(); check(); }); setInterval(check, 20000); check();
}
