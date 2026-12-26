// Owner: page. The mouse cursors of the desktop version. PLACEHOLDER: redraw all five in the style of the image, with a motif of its own, and remove the word PLACEHOLDER from `draw`.
// Each one: SVG, exactly 32 x 32 (browsers hide bigger ones near the window edge), x y = the pixel that points, and the browser's own cursor in case the picture fails.
// Every shape has a dark and a light line, so that it can be seen on any background.
const draw = (d) => `<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 32 32" fill="none" stroke-linecap="round" stroke-linejoin="round"><!--PLACEHOLDER--><path d="${d}" stroke="#101014" stroke-width="5"/><path d="${d}" stroke="#fff" stroke-width="1.8"/></svg>`;
export const CURSORS = {
  /** Over the scene, where nothing can be touched. */
  idle: { svg: draw('M4 4L11 24L15 15L24 11Z'), x: 4, y: 4, instead: 'grab' },
  /** Over a thing, button or slider that answers to a click. */
  point: { svg: draw('M4 4L11 24L15 15L24 11ZM22 20V28M18 24H26'), x: 4, y: 4, instead: 'pointer' },
  /** While the left button turns the scene. */
  turn: { svg: draw('M6 18A10 5 0 1 1 26 18M3 14L6 18L10 15M29 14L26 18L22 15'), x: 16, y: 16, instead: 'grabbing' },
  /** While the right button pans. */
  pan: { svg: draw('M16 4V28M4 16H28M12 8L16 4L20 8M12 24L16 28L20 24M8 12L4 16L8 20M24 12L28 16L24 20'), x: 16, y: 16, instead: 'move' },
  /** While the middle button zooms. */
  zoom: { svg: draw('M16 4V28M11 9L16 4L21 9M11 23L16 28L21 23'), x: 16, y: 16, instead: 'ns-resize' },
};
/** Hands the cursors to the style sheet as --cursor-idle, --cursor-point ... */
export function showCursors() { for (const [name, c] of Object.entries(CURSORS)) document.documentElement.style.setProperty('--cursor-' + name, `url("data:image/svg+xml,${encodeURIComponent(c.svg)}") ${c.x} ${c.y}, ${c.instead}`); }
