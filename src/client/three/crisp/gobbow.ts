/**
 * The archer's gear and how it is held: a bow as tall as the goblin, two long ribs bound at the grip (the one bright thing
 * on it), each rib a bone of its own so it bends; a string in two lengths, from the ribs' ends to wherever its fingers have it;
 * the arrow; a quiver over the right shoulder; a dark hood, its ears through the sides, its eyes all that shows inside.
 */
import * as THREE from 'three';
import type { Bones } from './gobarms';
import { V, aim, blob, clamp, cut, horn, loft, thorn, type Part } from './kit';
import { BONE, CLOTH, HAIR, HIDE, IRON, PALE, RAG, WOOD } from './paint';

/** A rib's end from the grip, along the bow and back from it; the string's rest behind the grip; a full draw, and how far a rib bends to it. */
const TIP = 0.63, BACK = 0.17, FULL = 0.62, BEND = 0.34;
/** An arrow's length from its nock. */
const LONG = 0.8;

function rib(p: Part, s: number): void {
  const ring = ([y, x, z, back]: number[]): [number, number, number, number, number] => [y * s, x, z, 0, back];
  loft(p, PALE, [[0.02, 0.028, 0.03, 0], [0.16, 0.038, 0.034, 0.045], [0.34, 0.037, 0.032, 0.02], [0.5, 0.032, 0.028, -0.07], [TIP, 0.025, 0.022, -BACK]].map(ring), { seg: 6 });
  // (The ends turned forward again, to a point.)
  loft(p, PALE, [[TIP - 0.01, 0.025, 0.022, -BACK], [TIP + 0.06, 0.019, 0.018, -BACK + 0.005], [TIP + 0.13, 0.003, 0.004, -BACK + 0.075]].map(ring), { seg: 5 });
  for (const [y, z] of [[0.22, 0.055], [0.4, 0.0]]) loft(p, HIDE, [[y * s, 0.035, 0.04, 0, z], [(y + 0.035) * s, 0.034, 0.039, 0, z - 0.008]], { seg: 6, open: true });
  thorn(p, PALE, 0.02, 0.09, [0, 0.3 * s, 0.05], [Math.PI / 2 - s * 0.5, 0, 0]);
}

/** The arrow (its nock at the fist, its -y the point): a thick shaft, three ragged vanes, a barbed head of bone. */
function arrow(p: Part): void {
  loft(p, WOOD, [[0.02, 0.011, 0.011], [-LONG + 0.1, 0.011, 0.011]], { seg: 5, open: true });
  for (const a of [0, 2.1, 4.2]) cut(p, PALE, [[0.01, -0.01], [0.042, -0.0], [0.036, -0.1], [0.01, -0.15]], 0.006, [0, 0, 0], [0, a, 0]);
  for (const a of [0, Math.PI / 2]) cut(p, PALE, [[-0.008, -LONG + 0.12], [-0.045, -LONG + 0.17], [-0.03, -LONG + 0.09], [0, -LONG], [0.03, -LONG + 0.09], [0.045, -LONG + 0.17], [0.008, -LONG + 0.12]], 0.012, [0, 0, 0], [0, a, 0]);
}

/** A long bag of hide across the back, its mouth over the right shoulder, five arrows' feathers standing out of it. */
function quiver(ch: Part): void {
  const o = { at: [0.05, 0.17, -0.2] as [number, number, number], rot: [0.12, 0, 0.88] as [number, number, number] };
  loft(ch, HIDE, [[0.23, 0.074, 0.056], [0.1, 0.066, 0.052], [-0.2, 0.045, 0.036], [-0.25, 0.02, 0.018]], { seg: 8, ...o });
  loft(ch, RAG, [[0.245, 0.08, 0.062], [0.2, 0.079, 0.061]], { seg: 8, ...o });
  for (const [x, z, h] of [[-0.036, 0.012, 0.03], [0.0, -0.024, 0.07], [0.036, 0.014, 0.01], [0.008, 0.026, 0.045]]) {
    loft(ch, WOOD, [[0.36 + h, 0.009, 0.009, x, z], [0.2, 0.009, 0.009, x, z]], { seg: 4, open: true, ...o });
    loft(ch, BONE, [[0.42 + h, 0.012, 0.008, x * 1.3, z], [0.39 + h, 0.03, 0.01, x * 1.3, z], [0.31 + h, 0.026, 0.01, x * 1.1, z], [0.28 + h, 0.006, 0.006, x, z]], { seg: 4, ...o });
  }
}

/** A cowl: sharp along the crown and drawn to a point behind, down past the jaw at the sides, its lip a beak over the brow. */
function hood(h: Part): void {
  blob(h, CLOTH, [0.17, 0.19, 0.205], [0, 0.082, -0.004], [0, 0, 0], (v) => {
    if (v.z > 0.25) (v.y = Math.max(v.y, 0.3)), (v.z *= 1 - (v.y - 0.3) * 0.3);
    else if (v.y < -0.2) v.y *= 1.35;
    if (v.y > 0) (v.x *= 1 - v.y * 0.72), (v.z -= 0.35 * v.y * v.y);
  }, false, 12, 8);
  for (const s of [1, -1]) {
    // The lip: from the temples down to a point between the eyes; and the cheeks of it, hung beside the jaw.
    cut(h, CLOTH, ([[0, -0.045], [0.02, 0.09], [0.1, 0.075], [0.162, -0.005], [0.1, 0.028]] as [number, number][]).map(([a, b]) => [a * s, b]), 0.05, [0, 0.112, 0.2], [0.42, s * 0.62, 0], 0.006);
    cut(h, CLOTH, ([[0, 0.06], [0.075, 0.05], [0.1, -0.12], [0.03, -0.2], [0.015, -0.09]] as [number, number][]).map(([a, b]) => [a * s, b]), 0.03, [s * 0.116, 0.03, 0.05], [0, s * 1.05, 0], 0.004);
  }
  loft(h, CLOTH, [[0, 0.08, 0.075], [0.1, 0.055, 0.045, 0, -0.012], [0.22, 0.028, 0.024, 0, -0.05], [0.34, 0.003, 0.003, 0, -0.13]], { at: [0, 0.14, -0.1], rot: [-1.6, 0, 0], seg: 6 });
}

export function archer(g: Bones): void {
  rib(g.bU, 1), rib(g.bL, -1);
  loft(g.bw, HIDE, [[0.085, 0.034, 0.04], [0.03, 0.028, 0.034], [-0.03, 0.028, 0.034], [-0.085, 0.034, 0.04]], { seg: 7 });
  for (const s of [g.sU, g.sL]) loft(s, HAIR, [[0, 0.0085, 0.0085], [-1, 0.0085, 0.0085]], { seg: 4, open: true });
  arrow(g.ar), quiver(g.ch), hood(g.hd);
  // A strap for the quiver, and a plate of iron on the forearm the string would strip.
  loft(g.faL, IRON, [[-0.09, 0.052, 0.054], [-0.15, 0.047, 0.05], [-0.21, 0.038, 0.04]], { seg: 6, open: true });
  horn(g.uaL, IRON, 0.03, 0.09, [0.03, 0.02, 0], [0, 0, -0.9], 0, 4);
}

/** What its hands are at: `nock` the string in its fingers (1) or let be, `arrow` one in hand, `shiver` the string's ringing since it was let go (s). */
export interface Bowed { nock: number; arrow: boolean; shiver: number }
const way = V(), mid = V(), up = V(), low = V(), t = V(), end = V();
/** The bow in the left fist at `grip`, its upper rib along `axis`; the right fist at `hand`, `fore` the left forearm's line, `line` what the pose says of the arrow. */
export function holdBow(g: Record<string, THREE.Bone>, grip: THREE.Vector3, hand: THREE.Vector3, axis: THREE.Vector3, fore: THREE.Vector3, line: THREE.Vector3, s: Bowed): void {
  // It faces the way the arm reaches, till the string is held: then from the fingers through the grip.
  way.copy(fore).lerp(t.copy(grip).sub(hand).normalize(), s.nock).normalize();
  aim(g.bw, grip, t.copy(grip).sub(axis), way), g.bw.updateMatrix();
  const bend = BEND * s.nock * clamp((grip.distanceTo(hand) - BACK) / (FULL - BACK), 0, 1.15);
  g.bU.rotation.x = -bend, g.bL.rotation.x = bend, g.bU.updateMatrix(), g.bL.updateMatrix();
  up.set(0, TIP, -BACK).applyMatrix4(g.bU.matrix).applyMatrix4(g.bw.matrix), low.set(0, -TIP, -BACK).applyMatrix4(g.bL.matrix).applyMatrix4(g.bw.matrix);
  mid.copy(up).add(low).multiplyScalar(0.5).addScaledVector(way, 0.05 * Math.sin(s.shiver * 95) * Math.exp(-s.shiver * 11));
  mid.lerp(hand, s.nock);
  for (const [b, tip] of [[g.sU, up], [g.sL, low]] as const) aim(b, tip, mid, way), (b.scale.y = tip.distanceTo(mid));
  t.copy(line).normalize().lerp(way, s.nock), aim(g.ar, hand, end.copy(hand).add(t), axis);
  g.ar.scale.setScalar(s.arrow ? 1 : 0);
}
