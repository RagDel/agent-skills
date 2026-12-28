// Owner: O. How often a picture is drawn. Auto shows each picture for the same whole number of screen changes, about 60 a second: 60 on a screen of 60, 120 or 240 Hz, 72 on 144. The choice on the sheet of controls (key C) is remembered.
const KEY = '__SLUG__.pace', NAMES = ['auto', 'screen', '30'], SLOW = 21;
/** free: a test sets size or time itself, so every picture is drawn. sharpness(k): k times as many pixels each way, and false when that changes nothing. full(): is the sharpness complete? */
export function createPace(free, sharpness, full) {
  let mode = 'auto', half = false, step = 1000 / 60, call = 0, last = 0, drawn = 0, sum = 0, count = 0, slow = 0, calm = 0, wait = 6, tried = false, low = false; const gaps = [];
  try { const v = localStorage.getItem(KEY); if (NAMES.includes(v)) mode = v; } catch { /* private window */ }
  /** So many screen changes for one picture. */
  const every = () => (mode === 'screen' ? 1 : Math.max(1, Math.floor(1000 / step / (mode === '30' || half ? 27 : 54))));
  return { get mode() { return mode; },
    /** What the PC had to give up: 0 nothing, 1 extra sharpness, 2 also half of the pictures, 3 and it is still slow. */
    get level() { return low ? 3 : half ? 2 : full() ? 0 : 1; },
    /** A choice on the sheet starts afresh, with full sharpness. */
    set(name) { mode = name; half = tried = low = false; sum = count = slow = calm = 0; wait = 6; sharpness(9); try { localStorage.setItem(KEY, name); } catch { /* private window */ } },
    /** Asked at every screen change: is it time for a picture? */
    due(now) {
      if (free) return true;
      // The rate of the screen is measured all the time, because the window may move to another one. Late calls are ignored.
      const gap = now - call; call = now; if (gap > 1) gaps.push(gap); if (gaps.length === 60) { const usual = gaps.sort((a, b) => a - b).filter((x) => x <= gaps[15] * 1.5); step = usual.reduce((a, b) => a + b) / usual.length; gaps.length = 0; }
      const ms = now - last; if (ms < (every() - .5) * step) return false; last = now;
      if (++drawn < 90) return true; sum += Math.min(ms, 250); count++; if (sum < 2500) return true;
      // Slow twice in a row, about five seconds: first less extra sharpness, then 30 pictures a second. After 15 calm seconds one step comes back; if that was too much, the next try waits three times as long.
      const mean = sum / count, bad = mean > (half || mode === '30' ? SLOW * 2 : SLOW); sum = count = 0; low &&= bad; slow = bad ? slow + 1 : 0; calm = bad ? 0 : calm + 1;
      if (slow === 2) { slow = 0; if (tried) wait *= 3; tried = false; if (!sharpness(2 / 3)) { if (mode === 'auto' && !half) half = true; else low = mean > SLOW * 2; } }
      else if (calm >= wait) { calm = 0; if (half) { half = false; tried = true; } else tried = sharpness(1.5); }
      return true;
    } };
}
