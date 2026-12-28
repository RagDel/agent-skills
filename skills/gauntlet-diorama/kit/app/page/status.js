// Owner: page. A short line in the corner, switched on and off on the sheet of controls (key C) and remembered: pictures a second, and whether this device shows the scene at full quality (core/pace.js). So a visitor knows that a loss comes from the device and not from the scene.
const KEY = '__SLUG__.status', SAY = ['Full quality', 'Less sharp', 'Less sharp, max 30 fps', 'Device overloaded'];
export function createStatus(pace) {
  const el = document.createElement('div'); el.id = 'status'; el.innerHTML = '<i></i><span></span>'; document.body.append(el); const text = el.lastChild; let on = false, since = 0, last = 0, n = 0, fps = 0;
  try { on = localStorage.getItem(KEY) === '1'; } catch { /* private window */ }
  const paint = () => { el.classList.toggle('shown', on && fps > 0); el.dataset.level = pace.level; text.textContent = `${fps} fps \u00b7 ${SAY[pace.level]}`; };
  return { get on() { return on; }, toggle() { on = !on; try { localStorage.setItem(KEY, on ? '1' : '0'); } catch { /* private window */ } paint(); },
    /** Called for every picture. After a pause, such as a hidden tab, counting starts afresh. */
    update(now) { if (now - last > 1500) { since = now; n = 0; } else n++; last = now; if (now - since >= 1000) { fps = Math.round(n * 1000 / (now - since)); since = now; n = 0; if (on) paint(); } } };
}
