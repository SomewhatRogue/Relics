/**
 * The Haulier's gear and small parts for the 2.5D view (the card is hauldraw.ts; its colours are haulpose.ts PAL):
 * the smelt-mill plate (breastplate whole or split, cap with its stack, pauldrons, vambraces, greaves, belt and
 * tassets), the bare phase-2 body (straps, scars, brow and horns), the ore pick, the belt chain and the whirling
 * chain of the drag, and the plates it sheds on the floor. Plate parts sit in groups the pose switches on and off
 * (plated, bare, whole, cracked); haulier3d.ts builds the body and calls these. Drawing only.
 */
import * as THREE from 'three';
import { G } from './mats';
import { K as M } from './pixmat';
import { lump, spike, tube } from './roundparts';
import { pivot } from './rig';

export const HALF = Math.PI / 2;
export const C = {
  skin: M(0x7fb040), skinLo: M(0x4f7a2c), skinHi: M(0xb0e068), iron: M(0x5f5d6a), ironHi: M(0xa3a1b2), ironLo: M(0x2c2a33),
  rust: M(0x7a4630), rivet: M(0xc9c6d2), wood: M(0x5a3d22), leather: M(0x3e2c1e), bone: M(0xd8d0b0), steel: M(0xe4eef8),
  mouth: M(0x2a0a0a), tongue: M(0xc01810), gold: M(0xb89a48), wound: M(0x7a2a20), void: G(0x050404),
};
export const GLOW = { eye: G(0xd8ff60), eyeMad: G(0xff6a30), eyeHot: G(0xff3a10), ember: G(0xff9a30), crack: G(0xffc020), glint: G(0xff2a1a), ball: G(0xff7a30) };

/** An empty group under `parent`, added to `list` when given. */
export function grp(parent: THREE.Object3D, list?: THREE.Group[]): THREE.Group {
  const g = new THREE.Group();
  parent.add(g);
  list?.push(g);
  return g;
}

/** A leg: skin thigh, a knee, a shin on its own pivot (the knee bends), boot. Plate or bare dressing goes in the groups. */
export function buildLeg(L: THREE.Group, plates: THREE.Group[], bare: THREE.Group[]): THREE.Group {
  tube(L, 0.075, 0.07, 0.12, C.skin, 0, -0.055, 0);
  lump(L, [0.07, 0.06, 0.07], C.skinLo, 0, -0.11, 0.01);
  const S = pivot(L, 0, -0.11, 0);
  tube(S, 0.065, 0.06, 0.11, C.skin, 0, -0.055, 0);
  lump(S, [0.085, 0.032, 0.115], C.ironLo, 0, -0.105, 0.03);
  const p = grp(S, plates), b = grp(S, bare);
  tube(p, 0.08, 0.075, 0.1, C.iron, 0, -0.055, 0.005);
  lump(p, [0.015, 0.035, 0.01], C.ironHi, -0.035, -0.05, 0.075);
  lump(p, [0.012, 0.012, 0.01], C.rivet, 0.04, -0.04, 0.075);
  lump(p, [0.08, 0.014, 0.105], C.rust, 0, -0.085, 0.03);
  tube(b, 0.07, 0.07, 0.025, C.leather, 0, -0.02, 0);
  tube(b, 0.068, 0.065, 0.03, C.skinLo, 0, -0.07, 0);
  lump(b, [0.08, 0.014, 0.105], C.leather, 0, -0.085, 0.03);
  return S;
}

/** The belt, tassets (a rag once the plate is gone), gold buckle, and the chain hung off it. Returns the chain's pivot. */
export function buildBelt(body: THREE.Group, plates: THREE.Group[], bare: THREE.Group[]): THREE.Group {
  const p = grp(body, plates), b = grp(body, bare);
  tube(p, 0.21, 0.2, 0.11, C.iron, 0, 0.245, 0, 0.8);
  lump(p, [0.16, 0.012, 0.03], C.ironHi, 0, 0.29, 0.14);
  lump(p, [0.02, 0.04, 0.012], C.ironLo, 0, 0.245, 0.17);
  lump(p, [0.03, 0.025, 0.012], C.rust, -0.13, 0.23, 0.15);
  lump(p, [0.012, 0.012, 0.01], C.rivet, 0.1, 0.26, 0.16);
  tube(b, 0.205, 0.195, 0.11, C.leather, 0, 0.245, 0, 0.8);
  for (const x of [-0.07, 0.07]) {
    lump(p, [0.05, 0.07, 0.015], C.iron, x, 0.14, 0.15);
    lump(b, [0.04, 0.06, 0.012], C.leather, x, 0.15, 0.15);
  }
  tube(body, 0.205, 0.205, 0.03, C.leather, 0, 0.31, 0, 0.8);
  lump(body, [0.03, 0.015, 0.012], C.gold, 0, 0.31, 0.17);
  const chain = pivot(body, -0.2, 0.28, 0.04);
  for (let i = 0; i < 4; i++) tube(chain, 0.022, 0.022, 0.035, i % 2 ? C.ironHi : C.iron, 0, -0.025 - i * 0.03, 0, 1, i % 2 ? HALF : 0);
  return chain;
}

/** The chest: skin always; over it the plate whole and split (the split halves askew over a gold crack) or the bare body's dressing. */
export function buildChest(tor: THREE.Group, plates: THREE.Group[], bare: THREE.Group[]): { whole: THREE.Group; split: THREE.Group; crack: THREE.Mesh } {
  tube(tor, 0.28, 0.24, 0.3, C.skin, 0, 0.15, 0, 0.78);
  const p = grp(tor, plates), whole = grp(p), split = grp(p), b = grp(tor, bare);
  tube(whole, 0.26, 0.23, 0.27, C.iron, 0, 0.15, 0.005, 0.8);
  lump(whole, [0.03, 0.09, 0.02], C.ironHi, -0.13, 0.17, 0.2);
  lump(whole, [0.2, 0.015, 0.02], C.ironHi, 0, 0.28, 0.15);
  lump(whole, [0.22, 0.015, 0.02], C.ironLo, 0, 0.02, 0.19);
  lump(whole, [0.008, 0.1, 0.02], C.ironLo, 0, 0.16, 0.205);
  lump(whole, [0.05, 0.03, 0.015], C.rust, 0.1, 0.13, 0.205);
  lump(whole, [0.03, 0.05, 0.015], C.rust, -0.1, 0.07, 0.205);
  for (const [x, y] of [[-0.15, 0.22], [0.15, 0.22], [-0.15, 0.06], [0.15, 0.06]] as const) lump(whole, [0.012, 0.012, 0.01], C.rivet, x, y, 0.2);
  for (const s of [1, -1]) {
    lump(split, [0.13, 0.145, 0.07], C.iron, s * 0.135, 0.15, 0.15, 0, -s * 0.12);
    lump(split, [0.11, 0.015, 0.02], C.ironHi, s * 0.135, 0.285, 0.18, 0, -s * 0.12);
    lump(split, [0.04, 0.03, 0.015], C.rust, s * 0.13, 0.1, 0.215);
  }
  const crack = lump(split, [0.016, 0.13, 0.02], GLOW.crack, 0, 0.15, 0.17);
  // Bare: a big green chest, the pecs lit, a leather strap across, old wounds.
  lump(b, [0.28, 0.12, 0.17], C.skinLo, 0, 0.04, 0.02);
  for (const s of [1, -1]) lump(b, [0.1, 0.06, 0.05], C.skinHi, s * 0.1, 0.22, 0.17);
  tube(b, 0.285, 0.285, 0.03, C.leather, 0, 0.1, 0, 0.78);
  for (const [x, y] of [[0.1, 0.12], [0.16, 0.08], [-0.14, 0.04]] as const) lump(b, [0.02, 0.025, 0.012], C.wound, x, y, 0.2);
  return { whole, split, crack };
}

/** Pauldrons on the shoulders (the near one the bigger), or bare shoulders' lit lumps. */
export function buildPauldrons(tor: THREE.Group, plates: THREE.Group[], bare: THREE.Group[]): void {
  const p = grp(tor, plates), b = grp(tor, bare);
  for (const [x, w, h] of [[-0.29, 0.15, 0.08], [0.27, 0.11, 0.07]] as const) {
    lump(p, [w, h, w * 0.9], C.iron, x, 0.27, 0, 0, 0, true);
    lump(p, [w * 0.8, 0.012, 0.03], C.ironHi, x, 0.27 + h * 0.8, 0.04);
    lump(p, [0.012, 0.012, 0.01], C.rivet, x + 0.04, 0.3, 0.1);
    lump(p, [0.04, 0.012, 0.03], C.ironLo, x, 0.25, 0.1);
  }
  lump(b, [0.12, 0.08, 0.1], C.skinHi, -0.28, 0.26, 0);
  lump(b, [0.1, 0.07, 0.09], C.skin, 0.27, 0.26, 0);
}

/** The head's dressing: the smelter's cap and stack (plate; the ember glows at the stack's mouth), or brow and horns (bare). */
export function buildHeadGear(head: THREE.Group, plates: THREE.Group[], bare: THREE.Group[]): THREE.Mesh {
  const p = grp(head, plates), b = grp(head, bare);
  lump(p, [0.13, 0.09, 0.125], C.iron, 0, 0.085, 0, 0, 0, true);
  tube(p, 0.122, 0.122, 0.045, C.ironLo, 0, 0.09, 0, 0.97);
  lump(p, [0.06, 0.015, 0.04], C.ironHi, -0.03, 0.17, 0.04);
  lump(p, [0.012, 0.012, 0.01], C.rivet, 0.07, 0.1, 0.11);
  lump(p, [0.015, 0.03, 0.012], C.rust, -0.1, 0.07, 0.07);
  tube(p, 0.04, 0.05, 0.11, C.iron, 0, 0.22, 0);
  tube(p, 0.055, 0.055, 0.02, C.ironLo, 0, 0.17, 0);
  lump(p, [0.012, 0.05, 0.012], C.ironHi, -0.03, 0.22, 0.04);
  const ember = lump(p, [0.04, 0.025, 0.04], GLOW.ember, 0, 0.285, 0);
  ember.castShadow = false;
  lump(b, [0.12, 0.022, 0.05], C.skinLo, 0, 0.08, 0.08);
  lump(b, [0.07, 0.02, 0.04], C.skinHi, 0, 0.15, 0.04);
  for (const s of [1, -1]) spike(b, 0.03, 0.11, C.bone, s * 0.12, 0.1, 0, 0, -s * 0.8, 4);
  return ember;
}

/** The ore pick, held at the grip with the haft out along +z and the double head across it (tips up and down). Returns the head's red glint. */
export function buildPick(w: THREE.Object3D): THREE.Mesh {
  tube(w, 0.03, 0.03, 0.12, C.leather, 0, 0, 0.0, 1, HALF);
  tube(w, 0.022, 0.022, 0.46, C.wood, 0, 0, 0.13, 1, HALF);
  tube(w, 0.04, 0.04, 0.07, C.ironLo, 0, 0, 0.37, 1, 0);
  tube(w, 0.026, 0.026, 0.2, C.ironLo, 0, 0, 0.37, 1, 0);
  lump(w, [0.02, 0.085, 0.03], C.steel, 0, 0, 0.37);
  spike(w, 0.03, 0.12, C.steel, 0, 0.14, 0.37);
  spike(w, 0.03, 0.12, C.steel, 0, -0.14, 0.37, Math.PI);
  lump(w, [0.032, 0.03, 0.032], C.rust, 0, 0, 0.37);
  const glint = lump(w, [0.012, 0.19, 0.012], GLOW.glint, 0, 0, 0.37);
  glint.visible = false;
  glint.castShadow = false;
  return glint;
}

/** The drag's chain: `n` link pivots (placed round a ring by the pose), the first with a spiked, burning ball. */
export function buildWhirl(whirl: THREE.Group, n: number): THREE.Group[] {
  const links: THREE.Group[] = [];
  for (let i = 0; i < n; i++) {
    const l = pivot(whirl, 0, 0, 0);
    if (i === 0) {
      lump(l, [0.07, 0.07, 0.07], C.iron, 0, 0, 0);
      for (const [x, z] of [[0.07, 0], [-0.07, 0], [0, 0.07], [0, -0.07]] as const) spike(l, 0.02, 0.06, C.ironHi, x, 0, z, (z / 0.07) * HALF, (-x / 0.07) * HALF, 4);
      lump(l, [0.04, 0.04, 0.04], GLOW.ball, 0, 0.05, 0).castShadow = false;
    } else tube(l, 0.024, 0.024, 0.13, i % 2 ? C.ironHi : C.iron, 0, 0, 0, 1, 0, HALF);
    links.push(l);
  }
  return links;
}

/** The plates it shed, lying flat, in tiles about a point (drawPlates in haullie.ts): two breastplate halves, cap and stack, greaves, a pauldron. */
export function buildShed(shed: THREE.Group): void {
  const flat = (x: number, z: number, w: number, d: number, m: THREE.Material, r = 0) => lump(shed, [w, 0.04, d], m, x, 0.04, z, 0, 0).rotateY(r);
  flat(-1.6, 0.66, 0.28, 0.16, C.iron, 0.1), flat(-1.6, 0.58, 0.2, 0.025, C.ironHi, 0.1), flat(-1.6, 0.76, 0.1, 0.03, C.rust);
  flat(-0.94, 0.85, 0.25, 0.15, C.iron, -0.2), flat(-0.94, 0.78, 0.18, 0.025, C.ironHi, -0.2);
  flat(1.28, 0.87, 0.22, 0.12, C.iron, 0.15), flat(1.28, 0.8, 0.15, 0.02, C.ironHi, 0.15);
  tube(shed, 0.07, 0.09, 0.12, C.iron, 1.4, 0.07, 0.6, 1, 0, HALF * 0.9);
  flat(-0.19, 1.28, 0.2, 0.1, C.iron, 0.3), flat(0.44, 1.15, 0.2, 0.1, C.iron, -0.4), flat(0.5, 1.2, 0.1, 0.03, C.rust);
  flat(1.8, 1.1, 0.2, 0.07, C.iron, 0.2), flat(1.8, 1.07, 0.16, 0.015, C.ironHi, 0.2);
}
