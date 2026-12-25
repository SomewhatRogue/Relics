/**
 * The horn blower: a bull's horn as long as he is, slung across his back with the mouth of it curling up over his head, bound in
 * iron and hide, pale as the moon; a string of teeth on it. He swings it round to his lips to blow (the bone `hn`, crispgobbody.ts).
 */
import * as THREE from 'three';
import { knife, type Bones } from './gobarms';
import { V, blob, loft, thorn, type Part } from './kit';
import { BONE, CLOTH, GOLD, HIDE, IRON, PALE, PIT, RAG } from './paint';

/** From its mouthpiece (0) up to its bell: height, breadth, and how far it has curled forward. */
const RINGS: [number, number, number][] = [[0, 0.014, 0], [0.18, 0.026, -0.035], [0.4, 0.045, -0.04], [0.62, 0.069, 0.01], [0.8, 0.094, 0.12], [0.92, 0.122, 0.27]];
function horn(p: Part): void {
  loft(p, PALE, RINGS.map(([y, r, z]) => [y, r, r, 0, z]), { seg: 9, open: true });
  // The bell turned out toward you, black inside.
  loft(p, PALE, [[0, 0.118, 0.118], [0.09, 0.15, 0.15], [0.115, 0.154, 0.154]], { at: [0, 0.905, 0.25], rot: [0.95, 0, 0], seg: 10, open: true });
  loft(p, PALE, [[0.114, 0.156, 0.156], [0.121, 0.112, 0.112]], { at: [0, 0.905, 0.25], rot: [0.95, 0, 0], seg: 10, open: true });
  loft(p, PIT, [[0.112, 0.118, 0.118], [0.1205, 0.114, 0.114]], { at: [0, 0.905, 0.25], rot: [0.95, 0, 0], seg: 10 });
  for (const [y, r, z, c] of [[0.03, 0.022, -0.006, 0], [0.3, 0.042, -0.04, 1], [0.52, 0.063, -0.018, 0], [0.74, 0.092, 0.078, 1]] as const) loft(p, c ? IRON : HIDE, [[y, r, r, 0, z], [y + 0.05, r + 0.006, r + 0.006, 0, z + 0.012]], { seg: 9, open: true });
  for (const [a, y] of [[0.5, 0.33], [1.6, 0.34], [2.7, 0.33]]) thorn(p, BONE, 0.016, 0.09, [Math.sin(a) * 0.05, y, Math.cos(a) * 0.05 - 0.04], [Math.PI, 0, 0]);
}

export function blower(g: Bones): void {
  knife(g.kn), horn(g.hn);
  // A cap of rag drawn tight, a ring of gold in it; the strap across him.
  blob(g.hd, CLOTH, [0.152, 0.115, 0.18], [0, 0.11, 0.0], [0, 0, 0], (v) => { if (v.y < 0) v.y = 0; if (v.z < 0) v.z *= 1.15; }, false, 9, 6);
  loft(g.hd, RAG, [[0.1, 0.156, 0.184], [0.14, 0.15, 0.178]], { seg: 10, open: true });
  loft(g.erL, GOLD, [[0, 0.03, 0.03], [0.012, 0.03, 0.03]], { at: [0.15, -0.045, 0], rot: [1.5, 0, 0], seg: 6, open: true });
  loft(g.ch, HIDE, [[0.3, 0.02, 0.012, 0.11, 0.1], [0.06, 0.02, 0.012, -0.09, 0.11]], { seg: 4, open: true });
}

const p0 = V(), p1 = V(), q0 = new THREE.Quaternion(), q1 = new THREE.Quaternion(), e = new THREE.Euler();
/** On his back, over the left shoulder, stood up however low he runs (`up` 0), or at his lips, the bell high before him (1). `turn`: the way his chest is turned. */
export function holdHorn(g: Record<string, THREE.Bone>, up: number, turn: number): void {
  p0.set(-0.13, -0.05, -0.17).applyMatrix4(g.ch.matrix), q0.setFromEuler(e.set(0.12, turn - 0.2, -0.36, 'YXZ')), e.order = 'XYZ';
  if (up > 0) g.hd.updateMatrix(), p1.set(0, -0.045, 0.2).applyMatrix4(g.hd.matrix), q1.copy(g.hd.quaternion).multiply(new THREE.Quaternion().setFromEuler(e.set(0.98, 0, 0))), p0.lerp(p1, up), q0.slerp(q1, up);
  g.hn.position.copy(p0), g.hn.quaternion.copy(q0);
}
