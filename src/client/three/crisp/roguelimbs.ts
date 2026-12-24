/** The crisp Rogue's arms and legs solved from a pose: each knee and elbow found between its two ends, the bones laid along them, and (for a blade's trail) where a fist would be in any pose without moving a bone. */
import * as THREE from 'three';
import { V, aim, joint } from './kit';
import type { KP } from './pose';
import { FA, HIPX, SHX, SHY, SN, TH, UA } from './rogueshape';

type Bones = Record<string, THREE.Bone>;
export type Side = 'R' | 'L';
/** From the forearm's end to the middle of the fist; the ankle over the sole. */
const HAND = 0.03, SOLE = 0.076;
const S = V(), h = V(), e = V(), t = V(), k = V(), pole = V(), fwd = V(), hip = V(), foot = V(), c0 = V(), X = V(1, 0, 0), ONE = V(1, 1, 1);
const m = new THREE.Matrix4(), q = new THREE.Quaternion(), q2 = new THREE.Quaternion(), eu = new THREE.Euler();

export function leg(g: Bones, p: KP, s: Side): void {
  const x = s === 'R' ? -1 : 1, f = s === 'R' ? p.fR : p.fL, F = g['ft' + s], lying = Math.abs(p.pr[2]) > 0.8, flat = p.pr[0] > 0.7;
  hip.set(x * HIPX, 0, 0).applyMatrix4(g.pel.matrix);
  foot.set(f[0], f[1] + SOLE + (f[3] > 0 ? Math.sin(Math.min(1.5, f[3])) * 0.12 : 0), f[2]);
  // Knees bend the way the hips face, the feet turning them out; lying down (or stretched out in the air), the way he lies.
  lying ? q.copy(g.pel.quaternion) : q.setFromEuler(eu.set(flat ? p.pr[0] : p.pr[0] * 0.4, 0, 0));
  const w = lying ? 0 : f[4];
  fwd.set(Math.sin(w), 0, Math.cos(w)).applyQuaternion(q);
  joint(hip, foot, TH, SN, t.set(Math.sin(w) + x * 0.22, 0.1, Math.cos(w)).applyQuaternion(q), k);
  aim(g['th' + s], hip, k, fwd), aim(g['sn' + s], k, foot, fwd);
  F.position.copy(foot);
  if (lying) F.quaternion.copy(g['sn' + s].quaternion).multiply(q2.setFromAxisAngle(X, 0.5));
  else F.rotation.set(f[3], f[4], 0, 'YXZ');
}

/** One arm to `to` (the forearm's end; pulled in if it is out of reach); its fist into `fist`, the way its forearm goes into `fore`. */
export function arm(g: Bones, p: KP, s: Side, to: THREE.Vector3, fist: THREE.Vector3, fore: THREE.Vector3): void {
  S.set((s === 'R' ? -1 : 1) * SHX, SHY, -0.005).applyMatrix4(g.ch.matrix);
  joint(S, to, UA, FA, pole.fromArray(s === 'R' ? p.eR : p.eL), e);
  fore.copy(to).sub(e).normalize();
  // (Both turned by the crook of the elbow, which never lies along either of them.)
  t.copy(S).add(to).multiplyScalar(0.5).sub(e);
  if (t.lengthSq() < 1e-4) t.copy(pole).negate();
  aim(g['ua' + s], S, e, t), aim(g['fa' + s], e, to, t);
  fist.copy(to).addScaledVector(fore, HAND);
}

/** Where a fist would be in this pose, and the way its forearm would go: no bone is moved. */
export function fistIn(p: KP, s: Side, fist: THREE.Vector3, fore: THREE.Vector3): void {
  q.setFromEuler(eu.set(p.pr[0], p.pr[1], p.pr[2], 'YXZ')), c0.set(0, 0.1, 0).applyQuaternion(q).add(t.fromArray(p.pel));
  m.compose(c0, q.setFromEuler(eu.set(p.ch[0], p.ch[1], p.ch[2], 'YXZ')), ONE);
  S.set((s === 'R' ? -1 : 1) * SHX, SHY, -0.005).applyMatrix4(m), h.fromArray(s === 'R' ? p.hR : p.hL);
  joint(S, h, UA, FA, pole.fromArray(s === 'R' ? p.eR : p.eL), e);
  fore.copy(h).sub(e).normalize(), fist.copy(h).addScaledVector(fore, HAND);
}
