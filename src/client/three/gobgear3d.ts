/**
 * Route 1's goblin weapons (Kyle, 2026-11-29: "the weapons on all of them to look a lot better"): each one bigger
 * than before so it reads at world pixels, with a grip wrapped in rag, a crude guard or binding, a dark spine and a
 * pale bitten edge on the rust, nails and notches. All hang from the right fist (`wpn`, the blade down its -y) or the
 * left (`off`). Built by gob3d.ts.
 * Each with a real edge and a glint (Kyle, 2026-12-08: not sharp enough): shafts and blades thick enough to be whole
 * pixels, the edge pale, one bright point on it. (A spear a third of a pixel wide was not drawn at all; and a line one
 * pixel wide on a slant is taken off again by the screen pass as stray pixels, post.ts: two pixels is the least.)
 */
import type * as THREE from 'three';
import { G } from './mats';
import { K as M } from './pixmat';
import { lump, slab, spike, tube } from './roundparts';

const RUST = M(0x6a4028), RUST_D = M(0x3e2416), EDGE = M(0x9c9488), IRON = M(0x4a4e58), WOOD = M(0x4e3420), WOOD_D = M(0x2e1e12);
const GLINT = M(0xfaf6ea), WRAP = M(0x5a4a34), BONE = M(0xb8b098), BLOOD = M(0x5a1410), RAG = M(0x3a2a1e), FLAME = G(0xffa040), HEX = G(0x9be040), VOID = G(0x050404);

/** A rag-wrapped grip from the fist up: bands of wrap, a pommel knot. */
function grip(p: THREE.Object3D, len = 0.12): void {
  tube(p, 0.022, 0.022, len, WOOD_D, 0, len / 2 - 0.02, 0);
  for (let y = 0; y < len - 0.02; y += 0.04) tube(p, 0.026, 0.026, 0.018, WRAP, 0, y, 0);
  lump(p, [0.03, 0.025, 0.03], WRAP, 0, len - 0.01, 0);
}

/**
 * The knife (Kyle, 2026-11-29: "too big; small and cruel looking"): a short hooked blade, a skinner's or a gutting
 * knife, curved back to a wicked point, the spine sawn into teeth, a thin pale edge, a bent iron nub for a guard.
 */
export function knife(p: THREE.Object3D): void {
  grip(p, 0.1);
  lump(p, [0.03, 0.014, 0.022], IRON, 0, -0.03, 0);
  slab(p, [[-0.022, -0.04], [0.026, -0.04], [0.036, -0.13], [0.03, -0.22], [0.008, -0.3], [-0.03, -0.34], [-0.012, -0.27], [-0.008, -0.18], [-0.022, -0.1]], 0.03, RUST, 0, 0, 0);
  slab(p, [[0.02, -0.05], [0.03, -0.05], [0.04, -0.13], [0.034, -0.22], [0.012, -0.3], [-0.03, -0.34], [0.002, -0.29], [0.02, -0.21], [0.026, -0.13]], 0.036, EDGE, 0, 0, 0);
  lump(p, [0.016, 0.04, 0.024], GLINT, 0.034, -0.16, 0);
  // The spine sawn into teeth.
  for (let i = 0; i < 4; i++) spike(p, 0.009, 0.03, RUST_D, -0.026, -0.08 - i * 0.04, 0, 0, Math.PI / 2 + 0.3, 3);
}

/** The butcher's cleaver: a broad slab of a blade with a hole through it, a bone handle, its edge bitten and bloody. */
export function cleaver(p: THREE.Object3D): void {
  tube(p, 0.03, 0.03, 0.2, BONE, 0, 0.06, 0);
  lump(p, [0.04, 0.03, 0.04], BONE, 0, 0.17, 0);
  slab(p, [[-0.03, -0.03], [0.24, -0.03], [0.27, -0.46], [0.05, -0.52], [-0.03, -0.47]], 0.035, RUST, 0, 0, 0);
  slab(p, [[0.2, -0.05], [0.27, -0.05], [0.29, -0.46], [0.22, -0.47]], 0.04, EDGE, 0, 0, 0);
  lump(p, [0.022, 0.07, 0.03], GLINT, 0.275, -0.2, 0);
  slab(p, [[-0.03, -0.03], [0.02, -0.03], [0.02, -0.47], [-0.03, -0.47]], 0.04, RUST_D, 0, 0, 0);
  lump(p, [0.03, 0.03, 0.025], VOID, 0.06, -0.1, 0).castShadow = false;
  for (const [x, y, s] of [[0.2, -0.3, 0.05], [0.12, -0.42, 0.04], [0.24, -0.15, 0.03]] as const) lump(p, [s, s * 1.2, 0.02], BLOOD, x, y, 0.02);
}

/** A heavy's club: a gnarled haft bound in iron, a knotted head studded with nails. */
export function club(p: THREE.Object3D): void {
  tube(p, 0.028, 0.034, 0.5, WOOD, 0, -0.2, 0);
  for (const y of [-0.05, -0.36]) tube(p, 0.04, 0.04, 0.03, IRON, 0, y, 0);
  lump(p, [0.1, 0.15, 0.1], WOOD_D, 0, -0.5, 0);
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2, y = -0.44 - (i % 2) * 0.1;
    spike(p, 0.016, 0.08, IRON, Math.cos(a) * 0.09, y, Math.sin(a) * 0.09, Math.sin(a) * 1.57, -Math.cos(a) * 1.57, 4);
  }
}

/** How far the spear is tipped forward from straight up out of the fist (radians): a pose levels it by this (gobthreat3d.ts). */
export const SPEAR_TILT = 1.2;

/** The lunger's spear: a long shaft wrapped at the grip, a leaf of iron with two barbs, a rag tied under the head. */
export function spear(p: THREE.Object3D): void {
  // (The shaft runs forward and a little up THROUGH the fist, its axis tipped SPEAR_TILT about x; `at` a point k along it
  // from the middle. It used to pass a hand's width under the fist: nobody saw, the shaft being too thin to draw.)
  const T = SPEAR_TILT, at = (k: number): [number, number] => [Math.cos(T) * (0.3 + 0.75 * k), Math.sin(T) * (0.3 + 0.75 * k)];
  tube(p, 0.04, 0.04, 1.5, WOOD, 0, at(0)[0], at(0)[1], 1, T);
  const [hy, hz] = at(1.1), [gy, gz] = at(1.16);
  spike(p, 0.075, 0.34, EDGE, 0, hy, hz, T, 0, 4);
  lump(p, [0.02, 0.02, 0.05], GLINT, 0, gy, gz);
  for (const x of [-0.045, 0.045]) spike(p, 0.014, 0.08, IRON, x, at(0.98)[0], at(0.98)[1], T + Math.PI, x > 0 ? -0.5 : 0.5, 3);
  const [ry, rz] = at(0.85);
  slab(p, [[0, 0], [0.05, -0.03], [0.04, -0.14], [0.01, -0.1]], 0.01, RAG, 0.02, ry, rz);
  for (const k of [-0.1, 0.06]) tube(p, 0.022, 0.022, 0.03, WRAP, 0, at(k)[0], at(k)[1], 1, T);
}

/** The stoker's pole: a long pole with an iron hook and a prong, blackened at the end. */
export function pole(p: THREE.Object3D): void {
  tube(p, 0.034, 0.034, 1.2, WOOD, 0, -0.3, 0.08, 1, 0.3);
  tube(p, 0.024, 0.024, 0.32, IRON, 0, -0.86, 0.26, 1, 1.6);
  spike(p, 0.02, 0.12, IRON, 0, -0.96, 0.12, Math.PI, 0, 4);
  tube(p, 0.024, 0.024, 0.04, WRAP, 0, -0.05, 0.02, 1, 0.3);
}

/** The hexer's staff: a crooked stick, a little skull bound to its top, a green glow in it, feathers. */
export function hexStaff(p: THREE.Object3D): void {
  tube(p, 0.036, 0.04, 0.8, WOOD, 0, 0.1, 0, 1, 0.08);
  lump(p, [0.06, 0.055, 0.06], BONE, 0, 0.53, 0.02);
  for (const x of [-0.022, 0.022]) lump(p, [0.016, 0.014, 0.01], HEX, x, 0.54, 0.075).castShadow = false;
  lump(p, [0.06, 0.06, 0.06], HEX, 0, 0.63, 0).castShadow = false;
  for (const z of [-1, 1]) slab(p, [[0, 0], [0.025, -0.04], [0.015, -0.16], [-0.005, -0.12]], 0.008, RAG, 0.03, 0.45, z * 0.02);
}

/** The sapper's pick: a short haft, a two-pointed iron head. */
export function pick(p: THREE.Object3D): void {
  grip(p, 0.08);
  tube(p, 0.018, 0.02, 0.5, WOOD, 0, -0.2, 0);
  tube(p, 0.03, 0.03, 0.06, IRON, 0, -0.44, 0);
  spike(p, 0.028, 0.18, IRON, 0.09, -0.44, 0, 0, -Math.PI / 2, 4);
  spike(p, 0.024, 0.13, IRON, -0.08, -0.44, 0, 0, Math.PI / 2, 4);
}

/** A banner pole: a rag of a flag with a bloody hand on it. */
export function banner(p: THREE.Object3D): void {
  tube(p, 0.016, 0.016, 1.3, WOOD, 0, 0.35, 0);
  slab(p, [[0, 0], [0.36, -0.02], [0.3, -0.2], [0.36, -0.38], [0, -0.36]], 0.012, RAG, 0.02, 0.98, 0);
  lump(p, [0.06, 0.06, 0.02], BLOOD, 0.15, 0.82, 0.01);
  spike(p, 0.02, 0.08, IRON, 0, 1.03, 0);
}

/** A torch: a stick wrapped in pitch-black rag, a flame. */
export function torch(p: THREE.Object3D): void {
  tube(p, 0.018, 0.022, 0.42, WOOD, 0, 0.12, 0);
  lump(p, [0.045, 0.06, 0.045], RAG, 0, 0.34, 0);
  lump(p, [0.05, 0.09, 0.05], FLAME, 0, 0.42, 0).castShadow = false;
}
