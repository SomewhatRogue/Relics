/**
 * Today's jointed goblin (gob3d.ts, posed by gobpose3d.ts) read as a plain pose, as rigread.ts reads a hero: for every
 * state the crisp one has no pose of its own for (held overhead, thrown, pinned, netted, asleep, feeding, a stone
 * thrown). Its legs are shorter than the crisp one's and its limbs one straight piece each, so what is read is which way
 * each limb points: the hips where they are, the hands from the shoulder, the feet from the hip, in the crisp lengths.
 */
import * as THREE from 'three';
import type { FoeFig } from '../goblins3d';
import { HIPX, SHX, SHY } from './crispgob';
import { V, clamp } from './kit';
import type { KP } from './pose';

/** On gob3d.ts's pivots: the hips, the hand down the arm, the sole down the leg; and the crisp leg against that one. */
const HIPS = 0.36, HAND = 0.53, SOLE = 0.36, LONG = 1.19;
/** The mock's ribs bend further than today's and its head is held up from them, not set on level. */
const BEND = 0.2, HEAD_UP = -0.5;
const PLANTED = 0.03, FREE = 0.12;

const inv = new THREE.Matrix4(), m = new THREE.Matrix4(), ch = new THREE.Matrix4(), pm = new THREE.Matrix4(), q = new THREE.Quaternion(), qc = new THREE.Quaternion(), e = new THREE.Euler(), sc = V(), p0 = V(), one = V(1, 1, 1);
const a = V(), b = V(), z = V(), x = V(), X = V(1, 0, 0);
const at = (o: THREE.Object3D) => m.multiplyMatrices(inv, o.matrixWorld);
/** `o`'s turn against the figure, `more` further bent at its own waist or neck, into `out`; the turn itself left in `q`. */
const turn = (out: number[], o: THREE.Object3D, more = 0): void => {
  at(o).decompose(p0, q, sc);
  if (more) q.multiply(qc.setFromAxisAngle(X, more));
  e.setFromQuaternion(q, 'YXZ');
  (out[0] = e.x), (out[1] = e.y), (out[2] = e.z);
};

/** Read `f` (posed this frame) into `out`, in the crisp figure's own space. */
export function readGob(f: FoeFig, out: KP, sort = ''): KP {
  f.root.updateMatrixWorld(true);
  inv.copy(f.root.matrixWorld).invert();
  a.set(0, HIPS, 0).applyMatrix4(at(f.body));
  (out.pel[0] = a.x), (out.pel[1] = a.y * LONG), (out.pel[2] = a.z);
  turn(out.pr, f.body), pm.compose(p0.fromArray(out.pel), q, one);
  turn(out.ch, f.tor, BEND), ch.compose(a.set(0, 0.04, 0).applyMatrix4(pm), q, one);
  turn(out.hd, f.head, HEAD_UP);
  for (const s of [0, 1]) {
    const o = s ? out.hL : out.hR, pole = s ? out.eL : out.eR;
    a.set(0, -HAND, 0).transformDirection(at(s ? f.aL : f.aR));
    // (A straight arm says nothing of its elbow: a little short of its reach, bent out and back.)
    b.set(s ? SHX : -SHX, SHY, 0).applyMatrix4(ch).addScaledVector(a, 0.5);
    (o[0] = b.x), (o[1] = Math.max(0.03, b.y)), (o[2] = b.z);
    z.set(s ? 0.8 : -0.8, 0.2, -0.6).transformDirection(ch);
    (pole[0] = z.x), (pole[1] = z.y), (pole[2] = z.z);
  }
  a.set(0, -1, 0).transformDirection(at(f.wpn));
  (out.wR[0] = a.x), (out.wR[1] = a.y), (out.wR[2] = a.z);
  // (What the left hand has: a bow stands along the hand's own up, anything else faces its front.)
  a.set(0, sort === 'bow' ? 1 : 0, sort === 'bow' ? 0 : 1).transformDirection(at(f.off));
  (out.sh[0] = a.x), (out.sh[1] = a.y), (out.sh[2] = a.z);
  for (const i of [0, 1]) {
    const o = i ? out.fR : out.fL;
    at(f.legs[i]);
    a.set(0, -1, 0).transformDirection(m), x.set(1, 0, 0).transformDirection(m), z.set(0, 0, 1).transformDirection(m);
    b.set(i ? -HIPX : HIPX, 0, 0).applyMatrix4(pm).addScaledVector(a, SOLE * LONG * 0.98);
    const up = clamp((b.y - PLANTED) / (FREE - PLANTED)), yaw = Math.atan2(-x.z, x.x), pitch = Math.atan2(-z.y, z.x * Math.sin(yaw) + z.z * Math.cos(yaw)) * up;
    (o[0] = b.x), (o[1] = Math.max(0, b.y - 0.045 * up)), (o[2] = b.z), (o[3] = pitch), (o[4] = yaw + (i ? -0.25 : 0.25) * (1 - up));
  }
  const c = out.face;
  (c[0] = 0.4), (c[1] = -0.4), (c[2] = 0.15), (c[3] = 1.1), (c[4] = 1);
  return out;
}
