/**
 * THE LEECHMAN's small parts and colours for the 2.5D view (the card is client/leechdraw.ts, its colours leechpose.ts PAL):
 * the leeches that hang on it (a few to a pivot, so the pose can make them pulse and hide the ones under water), the coil of
 * line at its hip, and the things it throws or whirls (the line's cord and hook, the whirled loop, the slab of peat, the
 * flung leeches, the ring of foam round its legs). Built by leechman3d.ts; moved by leechfx3d.ts. Drawing only.
 */
import * as THREE from 'three';
import { G } from './mats';
import { K as M } from './pixmat';
import { lump, spike, tube } from './roundparts';
import { pivot } from './rig';

export const HALF = Math.PI / 2;
export const C = {
  // (The Doorkeepers' olive, a touch mossier for the fen; was a bright lime that read as another game, 2026-12-08.)
  skin: M(0x4a5622), skinLo: M(0x38421a), skinHi: M(0x5e6c2c), skinDk: M(0x242c12),
  wader: M(0x2c2834), waderHi: M(0x5a566a), waderLo: M(0x16141c), strap: M(0x6a5236), strapLo: M(0x3e2e1e),
  mud: M(0x5a4630), mudLo: M(0x34281a), cord: M(0xc8b480), cordLo: M(0x8a7a50), iron: M(0xd6dde2), bone: M(0xe8e4c8),
  leech: M(0x3c2040), leechHi: M(0xb898b8), leechBelly: M(0x8a2e44), gold: M(0xc8a050), mouth: M(0x2a0f10), tongue: M(0x7a2a28),
  peat: M(0x1e160e), peatHi: M(0x3a2c1c), grass: M(0x6a7a3a), void: G(0x050404),
};
export const GLOW = { eye: G(0xeef86a), hot: G(0xffffff), foam: G(0xa4c8c8, 1), foamDk: G(0x4a7880, 1), glint: G(0xe8f0f4) };

export const grp = (parent: THREE.Object3D): THREE.Group => pivot(parent, 0, 0, 0);

/** One leech, lying along z (or hanging down when `vert`): a dark glossy slug, a bright line on its back, a red belly. */
export function leechBit(p: THREE.Object3D, x: number, y: number, z: number, vert = false, len = 0.045): void {
  const a: [number, number, number] = vert ? [0.012, len, 0.012] : [0.012, 0.011, len], b: [number, number, number] = vert ? [0.004, len * 0.8, 0.004] : [0.004, 0.004, len * 0.8];
  lump(p, a, C.leech, x, y, z);
  lump(p, b, C.leechHi, x, y + (vert ? 0 : 0.008), z + (vert ? 0.009 : 0));
  lump(p, vert ? [0.008, 0.012, 0.008] : [0.008, 0.006, 0.012], C.leechBelly, x, y - (vert ? len * 0.8 : 0.008), z + (vert ? 0 : len * 0.5));
}

/** A pivot of leeches at (x, y, z) on `parent`, standing `h` (model units) off the floor, kept in `list` for the pose. */
export function cluster(parent: THREE.Object3D, x: number, y: number, z: number, h: number, bits: [number, number, number, boolean?][], list: THREE.Group[]): THREE.Group {
  const g = pivot(parent, x, y, z);
  g.userData.h = h;
  for (const [dx, dy, dz, v] of bits) leechBit(g, dx, dy, dz, v);
  list.push(g);
  return g;
}

/** The coil of line on its hip: loops of cord on their sides, the hook hung from it. */
export function buildCoil(tor: THREE.Group): THREE.Group {
  const c = pivot(tor, -0.2, 0.0, 0.05);
  for (let i = 0; i < 3; i++) tube(c, 0.075 - i * 0.004, 0.075 - i * 0.004, 0.026, i % 2 ? C.cordLo : C.cord, i * 0.024, 0, 0, 1, 0, HALF);
  tube(c, 0.04, 0.04, 0.07, C.waderLo, 0.024, 0, 0, 1, 0, HALF);
  tube(c, 0.008, 0.008, 0.07, C.iron, 0.03, -0.1, 0.02);
  spike(c, 0.012, 0.035, C.iron, 0.03, -0.155, 0.03, Math.PI, 0, 4);
  return c;
}

/** The hook: a shank, a barb, a glint (unlit). Pointing down its own y. */
export function buildHook(parent: THREE.Object3D): THREE.Group {
  const h = pivot(parent, 0, 0, 0);
  tube(h, 0.012, 0.012, 0.1, C.iron, 0, 0, 0);
  spike(h, 0.018, 0.05, C.iron, 0.02, -0.06, 0, Math.PI, 0.5, 4);
  lump(h, [0.01, 0.01, 0.01], GLOW.glint, 0, 0.04, 0.012);
  return h;
}

/** Everything it throws or whirls, in the root's space (placed each frame by leechfx3d.ts). All marked `keep` (not fused, not flashed). */
export interface LeechFx {
  segs: THREE.Mesh[]; hook: THREE.Group; links: THREE.Mesh[]; slab: THREE.Group; flung: THREE.Group[]; pluck: THREE.Group; ring: THREE.Group; foam: THREE.Mesh[];
}
export const SEGS = 9, LINKS = 20, FLUNG = 6, FOAM = 28;

const keep = (o: THREE.Object3D) => void o.traverse((x) => void (x.userData.keep = true));

export function buildFx(root: THREE.Group, hand: THREE.Group): LeechFx {
  const fx = pivot(root, 0, 0, 0);
  const segs: THREE.Mesh[] = [];
  for (let i = 0; i < SEGS; i++) segs.push(tube(fx, 0.011, 0.011, 1, i % 2 ? C.cord : C.cordLo, 0, 0, 0));
  const hook = buildHook(fx);
  const links: THREE.Mesh[] = [];
  for (let i = 0; i < LINKS; i++) links.push(lump(fx, [0.014, 0.014, 0.014], i % 3 ? C.cordLo : C.cord, 0, 0, 0));
  const slab = pivot(fx, 0, 0, 0);
  lump(slab, [0.16, 0.07, 0.1], C.peat, 0, 0, 0);
  lump(slab, [0.14, 0.02, 0.085], C.peatHi, 0, 0.055, 0);
  for (const x of [-0.07, 0, 0.07]) spike(slab, 0.008, 0.05, C.grass, x, 0.09, 0.01, 0, x * 3, 3);
  const flung: THREE.Group[] = [];
  for (let i = 0; i < FLUNG; i++) { const g = pivot(fx, 0, 0, 0); leechBit(g, 0, 0, 0, false, 0.05); flung.push(g); }
  const pluck = pivot(hand, 0, -0.04, 0.03);
  for (let i = 0; i < 4; i++) leechBit(pluck, (i % 2) * 0.03 - 0.015, -i * 0.012, 0.02, true, 0.04);
  const ring = pivot(root, 0, 0, 0), foam: THREE.Mesh[] = [];
  for (let i = 0; i < FOAM; i++) foam.push(lump(ring, [0.014, 0.008, 0.014], i % 2 ? GLOW.foam : GLOW.foamDk, 0, 0, 0));
  [fx, pluck, ring].forEach(keep);
  [slab, pluck, ring, hook].forEach((g) => (g.visible = false));
  flung.forEach((g) => (g.visible = false));
  return { segs, hook, links, slab, flung, pluck, ring, foam };
}
