// Owner: O. The one source of positions, camera and picture settings. The image is mapped into the world through the opening camera.
import * as THREE from 'three';
export const IMG = { w: __W__, h: __H__ };
/** Set these two so that the image's own horizon and viewpoint fit. PITCH: how far the camera looks down, radians (0 = level, 0.6 = isometric, negative = up). EYE: height of the point it looks at, the middle of the image. */
const PITCH = 0.06, EYE = 0, DIST = 34, c = Math.cos(PITCH), s = Math.sin(PITCH);
/** unit = image pixels per world unit around the point looked at (the longer side of the image is about 16.7 units, in an open world 35, which gives a wider lens). */
export const CAM = { unit: __UNIT__, dist: DIST, pitch: PITCH, y: EYE + DIST * s, z: DIST * c };
export const FOV = 2 * Math.atan(IMG.h / 2 / CAM.unit / DIST) * 180 / Math.PI;
export const TARGET = new THREE.Vector3(0, EYE, 0);
/** 0: a diorama, seen from outside. Above 0: an open world to fly through (core/travel.js), and this is its radius: the camera never goes further from the point 0, 0, 0. */
export const WORLD = __WORLD__;
/** near and far: camera distances. up and down: polar angles that limit the tilt; they always leave room for the opening view. roam: how far the point looked at may move when the user pans, x y z; it stays inside the picture, so the scene never gets lost. The camera can therefore be up to far + roam away from the middle: backdrops must reach further. clip and depth: nearest and farthest thing that is drawn. In an open world only near, far, over (height above the ground), clip and depth count. */
export const LIMITS = WORLD ? { near: .35, far: WORLD * .94, up: .04, down: Math.PI - .04, over: .5, clip: .04, depth: WORLD * 4.5 } : { near: 8, far: 46, up: Math.max(0.05, Math.min(0.55, Math.PI / 2 - PITCH - 0.15)), down: Math.min(3, Math.max(1.86, Math.PI / 2 - PITCH + 0.15)), roam: [0.45 * IMG.w / CAM.unit, 0.45 * IMG.h / CAM.unit, 0.45 * Math.min(IMG.w, IMG.h) / CAM.unit], clip: .1, depth: 140 };
/** Settings of core/post.js; zero switches an effect off. ink: dark contour where the depth jumps. glow: light around colours above cut. Choose them from the image. */
export const LOOK = { background: 0x101014, ink: 0, glow: 0, cut: 0.98, vignette: 0 };
const ray = (px, py) => { const u = (px - IMG.w / 2) / CAM.unit / DIST, v = (IMG.h / 2 - py) / CAM.unit / DIST; return [u, -s + v * c, -c - v * s]; };
/** World point at image pixel (px,py) of the opening view, on the upright plane at depth z. */
export function ref(px, py, z = 0) { const [x, y, d] = ray(px, py), t = (z - CAM.z) / d; return new THREE.Vector3(x * t, CAM.y + y * t, z); }
/** The same on level ground at height y: for floors, tables and scenes seen from above. The pixel must lie below the horizon. */
export function refGround(px, py, y = 0) { const [x, h, d] = ray(px, py), t = (y - CAM.y) / h; if (!(t > 0)) throw new Error(`pixel ${px},${py} does not meet the ground at ${y}`); return new THREE.Vector3(x * t, y, CAM.z + d * t); }
/** World units per image pixel at depth z, in the middle of the image. */
export const refScale = (z = 0) => (CAM.z - z) / c / DIST / CAM.unit;
/** Small seeded random generator, so every load and every screenshot is identical. */
export function rng(seed = 1) { let a = seed >>> 0; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
