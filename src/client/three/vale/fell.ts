/**
 * Where heroes lie fallen, for the grass and the corn (valeground.ts `paint`): it is beaten flat round each of them, further on the side
 * toward the camera, so a friend who is down is plain to see in long grass. Drawing only: nothing in the room hides them.
 */
import * as THREE from 'three';
import type { Hero } from '../../../sim/types';

/** The most in a party. */
const MOST = 4;
/** Each one down: where (x, z), and how flat it lies there now (0 to 1). */
export const FELL = { uFell: { value: Array.from({ length: MOST }, () => new THREE.Vector3()) } };

/** Once a frame. (It goes down with them, and springs up slowly after.) */
export function beatDown(all: readonly Hero[], dt: number): void {
  const v = FELL.uFell.value, up = Math.max(0, dt) / 1.2;
  for (const s of v) s.z = Math.max(0, s.z - up);
  for (const h of all) {
    if (h.act !== 'down') continue;
    // (Its own place kept; else the flattest is not taken from another.)
    let s = v.find((q) => q.z > 0 && Math.hypot(q.x - h.x, q.y - h.y) < 0.6);
    s ??= v.reduce((a, b) => (b.z < a.z ? b : a));
    s.set(h.x, h.y, Math.min(1, Math.max(s.z + up, h.actT / 0.4)));
  }
}

/** For the vertex shader: `position.xz` the blade's place, `over` how high the point stands over its own ground. */
export const FELL_GLSL = {
  head: `uniform vec3 uFell[${MOST}];\n`,
  body: `for (int i = 0; i < ${MOST}; i++) {
        vec3 f = uFell[i]; if (f.z <= 0.0) continue;
        vec2 by = position.xz - f.xy; float in_ = clamp((1.0 - length(vec2(by.x / 2.1, (by.y - 0.45) / 1.75))) * 3.0, 0.0, 1.0) * f.z;
        transformed.y -= over * 0.86 * in_; transformed.xz += normalize(by + vec2(0.001)) * over * 0.5 * in_;
      }`,
};
