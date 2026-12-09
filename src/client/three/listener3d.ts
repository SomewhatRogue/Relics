/**
 * THE LISTENER jointed for the 2.5D view (the card is listendraw.ts, posed by client/listenpose.ts, numbers in
 * shared/listentune.ts): a huge goblin gone blind in the old caves. Hunched, cave-pale grey-green, a great pale belly
 * under a hump of back, arms down to its knees ending in bone claws, short bowed legs and big flat feet, a rag at the
 * waist and a rope of rag across the chest; a long head with a root of a nose, a jaw hung a little open, sunken
 * sockets with white eyes that shine (no pupils); two ears like torn sails on their own pivots that never stop turning.
 * It also carries a lump of rock (shown only while it holds one). Built once; listenerpose3d.ts moves every joint
 * from the card's own pose. Drawn at the card's scale: the card is about 31 pixels tall at 1.6 goblins, scaled by
 * LISTENER.size / 1.6. On the box goblins' pivots (FoeFig) so foepose3d.ts still does the dead, the stunned and the flash.
 */
import * as THREE from 'three';
import type { Enemy } from '../../sim/types';
import { LISTENER } from '../../shared/listentune';
import { bake } from './bake3d';
import type { FoeFig } from './goblins3d';
import { G } from './mats';
import { K } from './pixmat';
import { blob, collect, middle, pivot, stars } from './rig';
import { lump, slab, spike, tube } from './roundparts';

/** One card pixel in model units, the hip height (the legs' length), the arm's length (shoulder to fist). */
export const U = 1 / 34;
export const HIP = 0.21;
export const ARM = 0.52;
/** World units per model unit: the card's 31 pixels (a tile is 16 pixels) at LISTENER.size over the art's 1.6. */
export const LSCALE = (31 * (LISTENER.size / 1.6)) / 16 / 0.88;

export const isListener = (e: Enemy) => e.boss?.who === 'listener';

export const C = {
  // (The Doorkeepers' olive family, a shade paler and greyer: it lives in the dark. Was a pale grey-green, 2026-12-08.)
  skin: K(0x626c3e), skinLo: K(0x4a542e), skinHi: K(0x7c8650), skinDk: K(0x30381f), belly: K(0x6e7648),
  rag: K(0x4a3a2a), ragLo: K(0x2a2018), ragHi: K(0x5e4a36), bone: K(0xd8d0b8), ear: K(0x6e5848), earLo: K(0x46382c),
  rock: K(0x7c7a8c), rockHi: K(0xa8a6ba), rockLo: K(0x4a4858), void: K(0x16181a), maw: K(0x2a0f10), tongue: K(0x7a2a28), pit: K(0x08070b), rim: K(0x34303c),
};
const EYE = G(0xf2f8ff), HOT = G(0xffffff);

/** What the pose moves (kept on the root's userData). */
export interface ListenParts {
  shins: THREE.Group[]; elbows: THREE.Group[]; jaw: THREE.Group; mouth: THREE.Group; eyes: THREE.Group; hot: THREE.Group;
  ears: THREE.Group[]; rock: THREE.Group; pit: THREE.Mesh; blob: THREE.Object3D; gait?: { ph: number; lastW: number; lastT: number };
}

/** One ear: a torn sail pointing out along +x on its own pivot (the pose swings it about y and droops it about z). */
function buildEar(head: THREE.Group, side: 1 | -1, near: boolean): THREE.Group {
  const outer = pivot(head, side * 0.1, 0.03, -0.02), ear = pivot(outer, 0, 0, 0);
  outer.rotation.y = side > 0 ? 0 : Math.PI;
  const m = near ? C.ear : C.earLo;
  slab(ear, [[0, -0.05], [0.14, -0.1], [0.28, -0.07], [0.4, 0.0], [0.33, 0.05], [0.37, 0.1], [0.2, 0.15], [0.05, 0.07]], 0.014, m, 0, 0, 0);
  slab(ear, [[0.03, -0.01], [0.24, -0.03], [0.3, 0.02], [0.18, 0.08]], 0.02, near ? C.skinLo : C.skinDk, 0, 0, 0.004);
  return ear;
}

/** A long arm: a shoulder knob, the upper arm, an elbow pivot, the forearm, a fist of claws. Returns the elbow. */
function buildArm(A: THREE.Group, near: boolean): THREE.Group {
  A.rotation.order = 'YXZ';
  const m = near ? C.skin : C.skinLo, lo = near ? C.skinLo : C.skinDk;
  lump(A, [0.075, 0.07, 0.075], m, 0, 0, 0);
  tube(A, 0.052, 0.042, 0.26, m, 0, -0.13, 0);
  const E = pivot(A, 0, -0.26, 0);
  E.rotation.order = 'YXZ';
  lump(E, [0.045, 0.045, 0.045], lo, 0, 0, 0);
  tube(E, 0.042, 0.036, 0.25, m, 0, -0.125, 0);
  lump(E, [0.06, 0.05, 0.055], lo, 0, -0.26, 0.01);
  for (const d of [-1, 0, 1]) spike(E, 0.011, 0.07, C.bone, d * 0.03, -0.31, 0.035, Math.PI / 2 + 0.3, 0, 4);
  return E;
}

export function makeListener(_e: Enemy): FoeFig {
  const root = new THREE.Group(), [mid, body] = middle(root, HIP);
  const bl = blob(root, 0.36);
  // Short bowed legs, big flat feet with a bone toenail.
  const legs = [pivot(body, 0.1, HIP, 0), pivot(body, -0.1, HIP, 0)], shins: THREE.Group[] = [];
  for (const L of legs) {
    tube(L, 0.075, 0.06, 0.11, C.skinLo, 0, -0.055, 0);
    const S = pivot(L, 0, -0.105, 0);
    tube(S, 0.058, 0.05, 0.11, C.skin, 0, -0.055, 0);
    lump(S, [0.07, 0.03, 0.12], C.skin, 0, -0.1, 0.05);
    lump(S, [0.07, 0.012, 0.1], C.skinDk, 0, -0.125, 0.05);
    spike(S, 0.015, 0.05, C.bone, 0, -0.1, 0.17, Math.PI / 2, 0, 4);
    shins.push(S);
  }
  // The rag at the waist, frayed at the hem.
  tube(body, 0.17, 0.2, 0.12, C.rag, 0, HIP + 0.02, 0, 0.8);
  tube(body, 0.175, 0.2, 0.025, C.ragHi, 0, HIP + 0.075, 0, 0.8);
  for (const x of [-0.12, -0.04, 0.05, 0.13]) spike(body, 0.025, 0.06, C.ragLo, x, HIP - 0.06, 0.07, Math.PI, 0, 4);
  // The torso hunched forward (the pose sets the pitch): a great pale belly, the hump of back rising behind the head.
  const tor = pivot(body, 0, HIP + 0.05, 0);
  lump(tor, [0.2, 0.17, 0.16], C.skin, 0, 0.15, 0);
  lump(tor, [0.15, 0.11, 0.1], C.belly, 0, 0.11, 0.09);
  lump(tor, [0.2, 0.17, 0.15], C.skinLo, 0, 0.3, -0.1);
  lump(tor, [0.12, 0.07, 0.09], C.skinHi, 0, 0.41, -0.11);
  lump(tor, [0.07, 0.1, 0.05], C.skinDk, -0.09, 0.26, -0.2);
  tube(tor, 0.1, 0.12, 0.1, C.skin, 0, 0.35, 0.02);
  // A rope of rag over the shoulder and across the chest.
  tube(tor, 0.017, 0.017, 0.4, C.ragHi, 0.02, 0.2, 0.15, 1, -0.2, 0.9);
  tube(tor, 0.012, 0.012, 0.4, C.rag, 0.02, 0.19, 0.155, 1, -0.2, 0.9);
  // The head: low and forward, a long skull, a nose like a root, the jaw on its own pivot with three teeth.
  const head = pivot(tor, 0, 0.4, 0.1);
  lump(head, [0.1, 0.095, 0.13], C.skin, 0, 0.02, 0.05);
  lump(head, [0.1, 0.03, 0.1], C.skinHi, 0, 0.1, 0.03);
  lump(head, [0.03, 0.05, 0.04], C.skinLo, 0, -0.01, 0.2, 0.4);
  spike(head, 0.025, 0.1, C.skinLo, 0, 0.0, 0.2, Math.PI / 2 + 0.3, 0, 5);
  const jaw = pivot(head, 0, -0.06, 0.02);
  lump(jaw, [0.075, 0.035, 0.12], C.skinLo, 0, -0.02, 0.07);
  for (const x of [-0.04, 0, 0.04]) spike(jaw, 0.011, 0.045, C.bone, x, 0.012, 0.13 - Math.abs(x), 0, 0, 4);
  const mouth = pivot(head, 0, -0.065, 0.08);
  lump(mouth, [0.06, 0.02, 0.09], C.maw, 0, 0, 0.02);
  lump(mouth, [0.035, 0.012, 0.05], C.tongue, 0, -0.012, 0.02);
  // Sunken sockets with the white eyes in them: no pupils; a hot white spark in each when a blow is coming.
  const eyes = pivot(head, 0, 0, 0), hot = pivot(head, 0, 0, 0);
  for (const s of [1, -1]) {
    lump(head, [0.05, 0.04, 0.03], C.void, s * 0.055, 0.04, 0.115).castShadow = false;
    lump(eyes, [0.036, 0.028, 0.02], EYE, s * 0.055, 0.04, 0.13).castShadow = false;
    lump(hot, [0.014, 0.014, 0.012], HOT, s * 0.055, 0.04, 0.148).castShadow = false;
  }
  const ears = [buildEar(head, 1, true), buildEar(head, -1, false)];
  // The arms: long, the near one (aR) and the far one.
  const aR = pivot(tor, -0.2, 0.3, 0.02), aL = pivot(tor, 0.2, 0.3, 0.02);
  const elbows = [buildArm(aR, true), buildArm(aL, false)];
  const wpn = pivot(elbows[0], 0, -0.29, 0.02), off = pivot(elbows[1], 0, -0.29, 0.02);
  // The lump of rock it wrenches off the wall (placed between its hands by the pose).
  const rock = pivot(body, 0, 0.3, 0.2);
  lump(rock, [0.16, 0.13, 0.15], C.rockLo, 0, 0, 0);
  lump(rock, [0.14, 0.11, 0.13], C.rock, 0.01, 0.015, 0.01);
  lump(rock, [0.07, 0.04, 0.06], C.rockHi, -0.04, 0.09, 0.02);
  lump(rock, [0.05, 0.05, 0.05], C.rockLo, 0.09, -0.06, 0.05);
  rock.visible = false;
  bake(root);
  // The hole it dives into or bursts out of, flat on the floor; and the stars of a stun (not fused, not flashed).
  const pit = tube(root, 0.4, 0.4, 0.016, C.pit, 0, 0.02, 0);
  pit.userData.keep = true, pit.visible = false;
  const st = stars(root, 1.0, 0.3);
  root.scale.setScalar(LSCALE);
  const parts: ListenParts = { shins, elbows, jaw, mouth, eyes, hot, ears, rock, pit, blob: bl };
  Object.assign(root.userData, parts);
  return { ...collect({ root, mid, body, legs, aR, aL, head, stars: st }), wpn, off, tor, big: true };
}
