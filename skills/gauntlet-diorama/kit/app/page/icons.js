// Owner: page. NEUTRAL icons, 48 x 48: redraw them in the style of the image. Classes: halo (dark gap), rim (main line), slash (shown when switched off).
export const both = (d) => `<path class="halo" d="${d}"/><path class="rim" d="${d}"/>`;
const slash = '<g class="slash"><path class="under" pathLength="1" d="M8 8L40 40"/><path class="over" pathLength="1" d="M8 8L40 40"/></g>';
const wrap = (art, end = '') => `<svg viewBox="0 0 48 48" aria-hidden="true" focusable="false"><g class="art">${art}</g>${end}</svg>`;
export const ICONS = {
  music: wrap(both('M18 35V12L36 8V31M18 35a5 4 0 1 1-10 0a5 4 0 1 1 10 0M36 31a5 4 0 1 1-10 0a5 4 0 1 1 10 0'), slash),
  sounds: wrap(both('M8 19V29H15L24 37V11L15 19ZM30 18Q34 24 30 30M35 13Q42 24 35 35'), slash),
  help: wrap(both('M17 18.500A7 7 0 1 1 27.500 24.500Q24 27 24 30.500M24 37V37.200')),
  film: wrap(both('M15 10L37 24L15 38Z')),
  first: wrap(both('M11 18A15 15 0 1 1 11 30M9 9L11 18L20 17')) };
