/**
 * The Haulier's gear for the 2.5D view (haulier3d.ts builds the body and calls these; the card is hauldraw.ts): the
 * smelt-mill plate (a riveted breastplate whole or split over a gold crack, greaves, tassets, pauldrons, the smelter's
 * cap and its smouldering stack), what it wears bare (wraps, brow and horns), the haulage harness it never sheds (a
 * yoke across the shoulders with a hook chain off each end, two straps crossed on the chest through an iron ring), the
 * ore pick, the chain it whirls or hauls on, and the plates it sheds on the floor. In the Doorkeepers' colours
 * (doorkeep3d.ts): their hide a shade darker (its floor is lit brighter than their barn) and the iron of their doors' straps. Plate parts sit in groups the pose switches
 * (plated, bare, whole, split). Drawing only.
 */
import * as THREE from 'three';
import { G } from './mats';
import { K as M } from './pixmat';
import { lump, slab, spike, tube } from './roundparts';
import { pivot } from './rig';

export const HALF = Math.PI / 2;
export const C = {
  skin: M(0x54632a), skinLo: M(0x435222), leg: M(0x35431e), iron: M(0x4a4652), ironHi: M(0x7a7684), ironLo: M(0x2c2a33),
  rust: M(0x6a4632), rivet: M(0x8a8696), wood: M(0x5a3d22), leather: M(0x3a2716), belt: M(0x2a2018), rag: M(0x4a3a2a),
  bone: M(0xe8e0cc), steel: M(0xb4b2c0), mouth: M(0x2a0a0a), wound: M(0x6a2a20), void: G(0x050404),
};
export const GLOW = { eye: G(0xd8ff60), eyeMad: G(0xff2a1a), ember: G(0xff9a30), crack: G(0xffc020), glint: G(0xff2a1a), ball: G(0xff7a30) };
/** Where the pick's head sits along the haft from the butt (the near hand's grip), and how long each tip is. */
export const PICK = { head: 0.5, tip: 0.24 };

/** An empty group under `parent`, added to `list` when given. */
export function grp(parent: THREE.Object3D, list?: THREE.Group[]): THREE.Group {
  const g = new THREE.Group();
  parent.add(g);
  list?.push(g);
  return g;
}

/** A short thick leg, bowed: thigh, knee, shin and a flat foot; a greave and knee cop, or a wrap once bare. */
export function buildLeg(L: THREE.Group, plates: THREE.Group[], bare: THREE.Group[]): void {
  tube(L, 0.1, 0.085, 0.17, C.skinLo, 0, -0.08, 0.02, 1, 0.3);
  lump(L, [0.085, 0.08, 0.085], C.skinLo, 0, -0.17, 0.05);
  tube(L, 0.075, 0.07, 0.15, C.leg, 0, -0.25, 0.01, 1, -0.25);
  lump(L, [0.09, 0.04, 0.14], C.leg, 0, -0.32, 0.06);
  const p = grp(L, plates), b = grp(L, bare);
  lump(p, [0.07, 0.085, 0.045], C.iron, 0, -0.25, 0.075);
  lump(p, [0.06, 0.05, 0.045], C.ironHi, 0, -0.17, 0.1);
  lump(p, [0.095, 0.03, 0.1], C.ironLo, 0, -0.335, 0.09);
  tube(b, 0.08, 0.076, 0.04, C.leather, 0, -0.21, 0.02);
}

/** The kilt of rags and the belt; tassets over it in plate. Returns the pivot of the chain hung off the hip. */
export function buildHips(body: THREE.Group, plates: THREE.Group[]): THREE.Group {
  tube(body, 0.23, 0.27, 0.12, C.rag, 0, 0.37, 0, 0.85);
  tube(body, 0.25, 0.25, 0.045, C.belt, 0, 0.42, 0, 0.85);
  const p = grp(body, plates);
  for (const x of [-0.11, 0.11]) lump(p, [0.08, 0.085, 0.03], C.iron, x, 0.33, 0.225), lump(p, [0.06, 0.02, 0.02], C.ironHi, x - 0.01, 0.39, 0.24);
  const chain = pivot(body, -0.26, 0.42, 0.06);
  for (let i = 0; i < 4; i++) tube(chain, 0.03, 0.03, 0.05, i % 2 ? C.ironHi : C.iron, 0, -0.04 - i * 0.05, 0, 1, i % 2 ? HALF : 0);
  return chain;
}

/** Over the chest: the breastplate whole, or split (its halves askew over a gold crack); bare, old wounds. */
export function buildPlate(tor: THREE.Group, plates: THREE.Group[], bare: THREE.Group[]): { whole: THREE.Group; split: THREE.Group; crack: THREE.Group } {
  const p = grp(tor, plates), whole = grp(p), split = grp(p), b = grp(tor, bare);
  tube(whole, 0.275, 0.225, 0.24, C.iron, 0, 0.27, 0.06, 0.75);
  lump(whole, [0.17, 0.022, 0.03], C.ironHi, -0.03, 0.385, 0.2);
  lump(whole, [0.16, 0.02, 0.03], C.ironLo, 0, 0.155, 0.2);
  lump(whole, [0.06, 0.04, 0.02], C.rust, 0.12, 0.2, 0.2);
  for (const s of [1, -1]) {
    lump(whole, [0.022, 0.022, 0.02], C.rivet, s * 0.17, 0.34, 0.16);
    lump(split, [0.13, 0.125, 0.07], C.iron, s * 0.14, 0.27, 0.2, 0, -s * 0.14);
    lump(split, [0.1, 0.02, 0.03], C.ironHi, s * 0.14 - 0.02, 0.385, 0.21, 0, -s * 0.14);
    lump(split, [0.05, 0.035, 0.02], C.rust, s * 0.15, 0.2, 0.26);
  }
  const crack = grp(split);
  lump(crack, [0.03, 0.13, 0.03], GLOW.crack, 0, 0.27, 0.235).castShadow = false;
  for (const [x, y] of [[0.12, 0.3], [-0.1, 0.2], [0.05, 0.14]] as const) lump(b, [0.035, 0.022, 0.02], C.wound, x, y, 0.235);
  return { whole, split, crack };
}

/** The haulage harness, never shed: a wooden yoke across the back of the shoulders, iron caps and a hook chain off each end; two straps crossed on the chest through a ring. */
export function buildHarness(tor: THREE.Group): void {
  tube(tor, 0.045, 0.045, 0.78, C.wood, 0, 0.55, -0.1, 1, 0, HALF);
  for (const s of [1, -1]) {
    tube(tor, 0.06, 0.06, 0.08, C.iron, s * 0.37, 0.55, -0.1, 1, 0, HALF);
    tube(tor, 0.028, 0.028, 0.07, C.ironHi, s * 0.39, 0.47, -0.1);
    tube(tor, 0.028, 0.028, 0.07, C.iron, s * 0.39, 0.4, -0.1, 1, HALF);
    slab(tor, [[-0.028, 0], [0.028, 0], [0.028, -0.5], [-0.028, -0.5]], 0.03, C.leather, -s * 0.17, 0.43, 0.275).rotation.z = s * 0.72;
  }
  tube(tor, 0.06, 0.06, 0.035, C.steel, 0, 0.25, 0.29, 1, HALF);
  // The tow ring between the shoulder blades, and the tow chain down the back from it.
  tube(tor, 0.07, 0.07, 0.04, C.steel, 0, 0.36, -0.275, 1, HALF);
  for (let i = 0; i < 4; i++) tube(tor, 0.034, 0.034, 0.07, i % 2 ? C.ironHi : C.iron, 0, 0.26 - i * 0.075, -0.27 + i * 0.012, 1, 0, i % 2 ? HALF : 0);
}

/** Pauldrons (the near one bigger, spiked), or the bare shoulders' knots. */
export function buildPauldrons(tor: THREE.Group, plates: THREE.Group[], bare: THREE.Group[]): void {
  const p = grp(tor, plates), b = grp(tor, bare);
  for (const [x, w, h] of [[-0.33, 0.14, 0.11], [0.33, 0.12, 0.09]] as const) {
    lump(p, [w, h, w], C.iron, x, 0.38, 0.02, 0, 0, true);
    lump(p, [w * 0.7, 0.02, 0.04], C.ironHi, x - 0.02, 0.38 + h * 0.8, 0.06);
    lump(p, [w, 0.022, w], C.ironLo, x, 0.375, 0.02);
    lump(b, [w * 0.8, h * 0.8, w * 0.8], C.skin, x, 0.4, 0.02);
  }
  spike(p, 0.04, 0.11, C.ironHi, -0.36, 0.52, 0.0);
}

/** On the head: the smelter's cap, its rim and stack (returns the ember at the stack's mouth), or a brow and horns bare. */
export function buildHeadGear(head: THREE.Group, plates: THREE.Group[], bare: THREE.Group[]): THREE.Group {
  const p = grp(head, plates), b = grp(head, bare);
  lump(p, [0.16, 0.11, 0.15], C.iron, 0, 0.17, -0.01, 0, 0, true);
  tube(p, 0.166, 0.166, 0.035, C.ironHi, 0, 0.175, -0.01, 0.92);
  lump(p, [0.08, 0.02, 0.035], C.rivet, -0.04, 0.24, 0.08);
  tube(p, 0.045, 0.06, 0.17, C.iron, 0.04, 0.33, -0.05);
  tube(p, 0.07, 0.07, 0.035, C.ironLo, 0.04, 0.25, -0.05);
  const ember = grp(p);
  ember.position.set(0.04, 0.42, -0.05);
  lump(ember, [0.05, 0.03, 0.05], GLOW.ember, 0, 0, 0).castShadow = false;
  lump(b, [0.15, 0.03, 0.05], C.skinLo, 0, 0.14, 0.1);
  for (const s of [1, -1]) spike(b, 0.04, 0.17, C.bone, s * 0.12, 0.25, -0.02, 0, -s * 0.5, 4);
  return ember;
}

/** The ore pick: held at the butt, the haft out along +z, the double head across it (tips up and down). Returns the head's red glint (a group: scale it, 1 is its own size). */
export function buildPick(w: THREE.Object3D): THREE.Group {
  const z = PICK.head;
  tube(w, 0.045, 0.045, 0.16, C.leather, 0, 0, 0.02, 1, HALF);
  tube(w, 0.036, 0.036, 0.6, C.wood, 0, 0, 0.26, 1, HALF);
  lump(w, [0.07, 0.075, 0.07], C.ironLo, 0, 0, z);
  for (const s of [1, -1]) {
    spike(w, 0.06, PICK.tip, C.steel, 0, s * (0.04 + PICK.tip / 2), z - 0.02, s > 0 ? -0.18 : Math.PI + 0.18);
    lump(w, [0.045, 0.06, 0.045], C.iron, 0, s * 0.07, z);
  }
  const glint = grp(w);
  glint.position.set(0, 0, z);
  lump(glint, [0.05, 0.11, 0.05], GLOW.glint, 0, 0, 0.04).castShadow = false;
  glint.visible = false;
  return glint;
}

/** The long chain (whirled round it in the drag, hauled down on in the crank): `n` link pivots the pose places, and the spiked, burning ball at its end. */
export function buildChain(at: THREE.Group, n: number): { links: THREE.Group[]; ball: THREE.Group } {
  const links: THREE.Group[] = [], ball = pivot(at, 0, 0, 0);
  lump(ball, [0.09, 0.09, 0.09], C.iron, 0, 0, 0);
  for (const [x, z] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as const) spike(ball, 0.03, 0.08, C.ironHi, x * 0.09, 0, z * 0.09, z * HALF, -x * HALF, 4);
  lump(ball, [0.05, 0.05, 0.05], GLOW.ball, 0, 0.06, 0).castShadow = false;
  for (let i = 0; i < n; i++) {
    const l = pivot(at, 0, 0, 0);
    tube(l, 0.042, 0.042, 0.1, i % 2 ? C.steel : C.ironHi, 0, 0, 0, 1, 0, HALF);
    links.push(l);
  }
  return { links, ball };
}

/** The plates it shed, lying flat, in tiles about a point (drawPlates in haullie.ts): two breastplate halves, cap and stack, greaves, a pauldron. */
export function buildShed(shed: THREE.Group): void {
  const flat = (x: number, z: number, w: number, d: number, m: THREE.Material, r = 0) => lump(shed, [w, 0.04, d], m, x, 0.04, z, 0, 0).rotateY(r);
  flat(-1.6, 0.66, 0.28, 0.16, C.iron, 0.1), flat(-1.6, 0.58, 0.2, 0.03, C.ironHi, 0.1), flat(-1.6, 0.76, 0.1, 0.04, C.rust);
  flat(-0.94, 0.85, 0.25, 0.15, C.iron, -0.2), flat(-0.94, 0.78, 0.18, 0.03, C.ironHi, -0.2);
  flat(1.28, 0.87, 0.22, 0.12, C.iron, 0.15), flat(1.28, 0.8, 0.15, 0.03, C.ironHi, 0.15);
  tube(shed, 0.07, 0.09, 0.12, C.iron, 1.4, 0.07, 0.6, 1, 0, HALF * 0.9);
  flat(-0.19, 1.28, 0.2, 0.1, C.iron, 0.3), flat(0.44, 1.15, 0.2, 0.1, C.iron, -0.4), flat(0.5, 1.2, 0.1, 0.04, C.rust);
  flat(1.8, 1.1, 0.2, 0.07, C.iron, 0.2), flat(1.8, 1.07, 0.16, 0.02, C.ironHi, 0.2);
}
