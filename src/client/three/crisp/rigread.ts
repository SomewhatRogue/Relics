/**
 * Today's jointed figure read as a plain pose (docs/design/crisp-figures.md, "The skeleton"): its hips, chest, head, hands,
 * weapon, shield and feet, taken from where its pivots stand in the world against its root, so any move the game poses it
 * in works, a roll or a tumble too. The crisp body then draws the pose. Only reads; the figure is left as it was posed.
 */
import * as THREE from 'three';
import type { KnightFig } from '../knight3d';
import { V, clamp } from './kit';
import type { KP } from './pose';

type Rig = Pick<KnightFig, 'root' | 'body' | 'pelvis' | 'head' | 'aR' | 'aL' | 'foreR' | 'foreL' | 'held' | 'off' | 'shins'>;
/** Hips, forearm and sole on the pivots of knight3d.ts and its like; the crisp boot's ankle over its sole. */
const HIPS = 0.29, FORE = 0.3, SOLE = 0.44, ANKLE = 0.09;
/** A sole nearer the ground than the first of these is planted and lies flat; past the second it hangs from the shin. */
const PLANTED = 0.03, FREE = 0.14;

const inv = new THREE.Matrix4(), m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), sc = V(), p0 = V();
const a = V(), b = V(), c = V(), x = V(), z = V();
const put = (o: number[], v: THREE.Vector3) => void ((o[0] = v.x), (o[1] = v.y), (o[2] = v.z));
/** `o`'s place in the root's space, into `m`. */
const at = (o: THREE.Object3D) => m.multiplyMatrices(inv, o.matrixWorld);
const turn = (out: number[], o: THREE.Object3D): void => {
  at(o).decompose(p0, q, sc);
  e.setFromQuaternion(q, 'YXZ');
  (out[0] = e.x), (out[1] = e.y), (out[2] = e.z);
};

/** Read `f` (posed this frame) into `out`, in the figure's own space. */
export function readRig(f: Rig, out: KP): KP {
  f.root.updateMatrixWorld(true);
  inv.copy(f.root.matrixWorld).invert();
  put(out.pel, a.set(0, HIPS, 0).applyMatrix4(at(f.pelvis)));
  turn(out.pr, f.pelvis), turn(out.ch, f.body), turn(out.hd, f.head);
  for (const s of [0, 1]) {
    const arm = s ? f.aL : f.aR, fore = s ? f.foreL : f.foreR, pole = s ? out.eL : out.eR;
    a.setFromMatrixPosition(at(arm));
    b.setFromMatrixPosition(at(fore));
    c.set(0, -FORE, 0).applyMatrix4(m);
    put(s ? out.hL : out.hR, c);
    // The way the elbow bends; a straight arm says nothing, so out and back a little then.
    put(pole, b.sub(a.add(c).multiplyScalar(0.5)).add(x.set(s ? 0.02 : -0.02, -0.012, -0.012)));
  }
  put(out.wR, a.set(0, -1, 0).transformDirection(at(f.held)));
  put(out.sh, a.set(0, 0, 1).transformDirection(at(f.off)));
  f.shins.forEach((shin, i) => {
    const o = i ? out.fR : out.fL;
    at(shin);
    a.set(0, -SOLE, 0).applyMatrix4(m), b.set(0, ANKLE - SOLE, 0).applyMatrix4(m);
    x.set(1, 0, 0).transformDirection(m), z.set(0, 0, 1).transformDirection(m);
    const yaw = Math.atan2(-x.z, x.x), up = clamp((a.y - PLANTED) / (FREE - PLANTED)), pitch = Math.atan2(-z.y, z.x * Math.sin(yaw) + z.z * Math.cos(yaw)) * up;
    // (Planted, the ankle stands over the sole; free, it is where the shin puts it. The boot lifts off its toe: crispknight.ts.)
    o[0] = a.x + (b.x - a.x) * up;
    o[1] = Math.max(0, a.y) * (1 - up) + (b.y - ANKLE) * up - (pitch > 0 ? Math.sin(pitch) * 0.12 : 0);
    o[2] = a.z + (b.z - a.z) * up;
    (o[3] = pitch), (o[4] = yaw);
  });
  return out;
}
