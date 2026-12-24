/**
 * Both hands on one weapon: a plain pose says where the right hand is and the weapon's line from it (pose.ts), so the
 * left is found on that line, as near where the pose wants it as the grip and his reach let it be.
 */
import * as THREE from 'three';
import { clamp } from './kit';

const d = new THREE.Vector3();
/**
 * The left hand's place into `out`: on the line back from `fist` against the weapon's way `along` (a unit), `lo` to `hi`
 * behind it, nearest `want`, no further than `reach` from the shoulder (or as near the shoulder as the grip comes).
 */
export function onGrip(fist: THREE.Vector3, along: THREE.Vector3, want: THREE.Vector3, shoulder: THREE.Vector3, reach: number, lo: number, hi: number, out: THREE.Vector3): THREE.Vector3 {
  const mid = -d.copy(shoulder).sub(fist).dot(along), off2 = d.lengthSq() - mid * mid, room = reach * reach - off2;
  const half = Math.sqrt(Math.max(0, room)), near = clamp(-d.copy(want).sub(fist).dot(along), mid - half, mid + half);
  return out.copy(fist).addScaledVector(along, -clamp(near, lo, hi));
}
