// Owner: O. Double click or double tap in a diorama: the camera comes closer to the thing and looks at it, inside the normal limits. (An open world uses travel.js instead.)
import * as THREE from 'three';
import { LIMITS, TARGET } from './layout.js';
export function createApproach(ctx, controls) {
  const { camera } = ctx, ball = new THREE.Sphere(), from = new THREE.Vector3(), to = new THREE.Vector3(), dir = new THREE.Vector3(); let k = 1, r0 = 0, r1 = 0;
  return { get on() { return k < 1; }, stop() { k = 1; },
    /** h: a hit of the picker. A thing may stand a little outside the limits of panning. Gives the point it will look at. */
    visit(h) {
      const o = h.object; o.geometry.boundingSphere ?? o.geometry.computeBoundingSphere(); ball.copy(o.geometry.boundingSphere).applyMatrix4(o.matrixWorld);
      from.copy(controls.target); to.copy(h.point); for (let i = 0; i < 3; i++) { const m = TARGET.getComponent(i), a = LIMITS.roam[i] * 1.6; to.setComponent(i, Math.min(m + a, Math.max(m - a, to.getComponent(i)))); }
      dir.copy(camera.position).sub(controls.target); r0 = dir.length(); dir.divideScalar(r0); r1 = Math.max(LIMITS.near, Math.min(r0 * .6, ball.radius * 4)); k = 0; return to;
    },
    update(dt) { if (k >= 1) return; k = Math.min(1, k + dt / (ctx.reduced ? .01 : 1.3)); const e = k * k * k * (k * (k * 6 - 15) + 10); controls.target.lerpVectors(from, to, e); camera.position.copy(controls.target).addScaledVector(dir, r0 + (r1 - r0) * e); } };
}
