// Owner: O. What is under the mouse, and where on the screen a point is seen. The click, the cursor, key V and the tests all ask here.
// Only if this scene bends what is seen (a lens, a mirror, water): look() is called when the camera has moved, seen(p) moves the world point p to where it appears, and pick() must follow the same bending.
import * as THREE from 'three';
export function createPicker(ctx) {
  const ray = new THREE.Raycaster();
  return { look() {}, seen: (p) => p,
    /** The closest hit at pointer (-1 to 1 each), or undefined. */
    pick(pointer) { ray.setFromCamera(pointer, ctx.camera); return ray.intersectObjects(ctx.hits, false).find((h) => h.object.userData.onHit); } };
}
