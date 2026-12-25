/**
 * The shield goblin's gear: a board as high as its eyes, four split planks off a barn under two iron straps, the top edge
 * broken; nailed on the front of it a cow's skull, horns and all, the one bright thing on it. And a hooked hatchet to reach past it.
 */
import type * as THREE from 'three';
import { V, aim, blob, cut, horn, loft, thorn, type Part } from './kit';
import { BONE, HIDE, IRON, PIT, PLANK, RAG, RUST, WOOD } from './paint';

/** The board (its middle at the fist, its front +z): how far it goes down from the fist and up. */
export const FOOT = -0.47, HEAD = 0.36;
export function board(p: Part): void {
  const w = 0.17;
  for (const [i, top, foot, z] of [[-1.5, HEAD, -0.44, 0.0], [-0.5, 0.25, FOOT, 0.012], [0.5, 0.21, -0.46, 0.002], [1.5, 0.31, -0.41, 0.01]]) {
    const x = i * w, h = w / 2 - 0.006;
    cut(p, PLANK, [[x - h, foot + 0.03], [x - h, top - 0.05], [x - h * 0.3, top], [x + h * 0.2, top - 0.045], [x + h, top - 0.012], [x + h, foot], [x + h * 0.1, foot + 0.035]], 0.04, [0, 0, z + 0.05], [0, 0, 0], 0.006);
  }
  for (const y of [0.13, -0.28]) {
    cut(p, IRON, [[-0.355, y - 0.03], [-0.355, y + 0.025], [0.355, y + 0.035], [0.355, y - 0.02]], 0.02, [0, 0, 0.088], [0, 0, 0], 0.004);
    cut(p, RAG, [[-0.34, y - 0.028], [-0.34, y + 0.028], [0.34, y + 0.028], [0.34, y - 0.028]], 0.03, [0, 0, 0.018]);
    for (const x of [-0.3, 0.3]) thorn(p, RUST, 0.022, 0.07, [x, y, 0.095], [Math.PI / 2, 0, 0]);
  }
  // The strap its arm is through.
  loft(p, HIDE, [[0.12, 0.05, 0.02], [0, 0.056, 0.03], [-0.12, 0.05, 0.02]], { at: [0, 0, 0], rot: [0, 0, Math.PI / 2], seg: 6 });
  // The skull: a broad brow, a long muzzle down the planks, two black pits, horns out past the board's edges and up.
  blob(p, BONE, [0.125, 0.09, 0.07], [0, 0.1, 0.12], [0, 0, 0], (v) => { if (v.y < 0) v.x *= 1 + v.y * 0.25; }, false, 9, 6);
  loft(p, BONE, [[0.08, 0.1, 0.06], [-0.04, 0.066, 0.06, 0, 0.012], [-0.17, 0.05, 0.046, 0, 0.006], [-0.24, 0.056, 0.03, 0, -0.006], [-0.27, 0.03, 0.02, 0, -0.012]], { at: [0, 0, 0.125], seg: 8 });
  for (const s of [1, -1]) {
    blob(p, PIT, [0.036, 0.03, 0.026], [s * 0.07, 0.055, 0.172], [0, s * 0.5, s * 0.5], undefined, false, 6, 4);
    blob(p, PIT, [0.012, 0.034, 0.012], [s * 0.02, -0.21, 0.165], [0, 0, s * 0.25], undefined, false, 5, 4);
    loft(p, BONE, [[0, 0.036, 0.036], [0.12, 0.032, 0.032, 0, 0.005], [0.23, 0.022, 0.022, s * -0.05, 0.02], [0.32, 0.004, 0.004, s * -0.15, 0.045]].map(([y, a, b, x = 0, z = 0]) => [y, a, b, x, z]), { at: [s * 0.09, 0.13, 0.12], rot: [0, 0, -s * 1.5], seg: 6 });
  }
}

/** The hatchet (its -y the head's end): a short haft, a hooked iron blade forward of it, its edge filed bright. */
export function hatchet(w: Part): void {
  loft(w, WOOD, [[0.1, 0.02, 0.023], [-0.4, 0.018, 0.022]], { seg: 6 });
  loft(w, HIDE, [[0.06, 0.025, 0.028], [-0.06, 0.024, 0.027]], { seg: 6, open: true });
  horn(w, BONE, 0.022, 0.05, [0, 0.09, 0], [0, 0, 0], 0, 4);
  const flat: [number, number, number] = [0, -Math.PI / 2, 0];
  cut(w, IRON, [[-0.03, -0.27], [0.06, -0.26], [0.15, -0.2], [0.17, -0.3], [0.15, -0.42], [0.1, -0.47], [0.06, -0.37], [-0.03, -0.38]], 0.026, [0, 0, 0], flat, 0.004);
  cut(w, BONE, [[0.135, -0.19], [0.16, -0.19], [0.192, -0.3], [0.165, -0.43], [0.1, -0.5], [0.13, -0.42], [0.15, -0.3]], 0.026, [0, 0, 0], flat);
  thorn(w, RUST, 0.03, 0.12, [0, -0.32, -0.02], [-Math.PI / 2, 0, 0]);
}

const f = V(), t = V();
/** The board on the left fist at `h`: its front toward `face`, stood up (or leaning by `face`'s own tilt). */
export function holdBoard(g: Record<string, THREE.Bone>, h: THREE.Vector3, face: THREE.Vector3, tilt: number): void {
  f.copy(face).normalize();
  // (Up the board: the world's up with its front's lean taken off, tipped over sideways by `tilt`.)
  t.set(0, 1, 0).addScaledVector(f, -f.y).normalize();
  const c = Math.cos(tilt), s = Math.sin(tilt), x = t.y * f.z - t.z * f.y, y = t.z * f.x - t.x * f.z, z = t.x * f.y - t.y * f.x;
  t.set(t.x * c + x * s, t.y * c + y * s, t.z * c + z * s);
  aim(g.bd, h, t.multiplyScalar(-1).add(h), f);
}
