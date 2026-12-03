/**
 * THE LEECHMAN jointed for the 2.5D view (the card is client/leechdraw.ts, its numbers shared/leechtune.ts): a long,
 * hunched fen goblin in sickly green skin, black leather waders to the chest (mud to the knees on dry ground), a belt with
 * a gold buckle and two straps over the shoulders, a coil of line and a hook at the hip, long arms with leather bracers
 * and bone claws, a low head with a long jaw, a root of a nose, a swept-back ear and lime eyes; leeches hung all over it
 * (a few to a pivot, so they pulse). Phase 2 puts a few more on its back. Drawn at the card's scale: the card is 41 pixels
 * tall, drawn at LEECHMAN.size / 1.7 of its art. On the box goblins' pivots (FoeFig) so foepose3d.ts still does the dead
 * and the flash; leechmanpose3d.ts poses it from client/leechpose.ts so the timings match the flat view.
 */
import * as THREE from 'three';
import type { Enemy } from '../../sim/types';
import { LEECHMAN } from '../../shared/leechtune';
import { bake } from './bake3d';
import type { FoeFig } from './goblins3d';
import { C, GLOW, HALF, buildCoil, buildFx, cluster, grp, type LeechFx } from './leechgear3d';
import { blob, collect, middle, pivot, stars } from './rig';
import { lump, spike, tube } from './roundparts';

/** Model units per card pixel, hip height, and an arm's length (shoulder to fist). */
export const U = 1 / 45;
export const HIP = 0.34;
export const ARM = 0.54;
/** The card is 41 pixels tall (0.91 of a model unit); this makes that the card's height in tiles at the card's scale. */
export const LEECH_SCALE = (41 * (LEECHMAN.size / 1.7)) / 16 / 0.91;

export const isLeechman = (e: Enemy) => e.boss?.who === 'leechman';

/** What the pose moves (kept on the root's userData). */
export interface LeechParts {
  shins: THREE.Group[]; elbows: THREE.Group[]; jaw: THREE.Group; mouth: THREE.Group; eyes: THREE.Group; eyesHot: THREE.Group; coil: THREE.Group;
  clusters: THREE.Group[]; more: THREE.Group; muds: THREE.Group[]; blob: THREE.Object3D; fx: LeechFx; gait?: { ph: number; lastW: number; lastT: number };
}

function buildLeg(L: THREE.Group, muds: THREE.Group[]): THREE.Group {
  tube(L, 0.09, 0.08, 0.17, C.wader, 0, -0.085, 0);
  lump(L, [0.012, 0.07, 0.01], C.waderHi, -0.07, -0.08, 0.02);
  lump(L, [0.085, 0.06, 0.08], C.waderLo, 0, -0.17, 0.02);
  const S = pivot(L, 0, -0.17, 0);
  tube(S, 0.075, 0.07, 0.12, C.wader, 0, -0.055, 0);
  lump(S, [0.095, 0.045, 0.125], C.waderLo, 0, -0.145, 0.04);
  lump(S, [0.07, 0.015, 0.1], C.wader, 0, -0.12, 0.05);
  const m = grp(S);
  lump(m, [0.1, 0.07, 0.13], C.mud, 0, -0.1, 0.035);
  lump(m, [0.05, 0.015, 0.03], C.mudLo, 0, -0.04, 0.09);
  lump(m, [0.03, 0.012, 0.02], C.mudLo, 0.06, -0.06, 0.0);
  muds.push(m);
  return S;
}

function buildArm(A: THREE.Group, E: THREE.Group, H: THREE.Group, near: boolean): void {
  lump(A, [0.075, 0.07, 0.075], C.skin, 0, 0, 0);
  tube(A, 0.055, 0.045, 0.27, C.skin, 0, -0.135, 0);
  lump(A, [0.012, 0.11, 0.012], C.skinHi, -0.02, -0.12, 0.04);
  lump(E, [0.05, 0.05, 0.05], C.skinLo, 0, 0, 0.005);
  tube(E, 0.045, 0.038, 0.27, near ? C.skin : C.skinLo, 0, -0.135, 0);
  tube(E, 0.052, 0.05, 0.11, C.strap, 0, -0.16, 0);
  tube(E, 0.053, 0.053, 0.012, C.strapLo, 0, -0.125, 0);
  lump(H, [0.055, 0.05, 0.055], C.skinLo, 0, -0.02, 0.01);
  for (const x of [-0.025, 0, 0.025]) spike(H, 0.01, 0.05, C.bone, x, -0.07, 0.025, 0.2, 0, 4);
}

export function makeLeechman(_e: Enemy): FoeFig {
  const root = new THREE.Group(), [mid, body] = middle(root, HIP);
  const muds: THREE.Group[] = [], clusters: THREE.Group[] = [];
  const bl = blob(root, 0.4);
  const legs = [pivot(body, 0.1, HIP, 0), pivot(body, -0.1, HIP, 0)];
  const shins = legs.map((L) => buildLeg(L, muds));
  // The torso, leaning forward at rest (the pose sets that): a wader bib and belly, a belt, two straps, bare skin above, a hump behind.
  const tor = pivot(body, 0, 0.36, 0);
  tube(tor, 0.19, 0.17, 0.34, C.wader, 0, 0.15, 0, 0.85);
  lump(tor, [0.17, 0.14, 0.14], C.wader, 0, 0.1, 0.05);
  lump(tor, [0.02, 0.1, 0.012], C.waderHi, 0.1, 0.17, 0.15);
  lump(tor, [0.015, 0.05, 0.012], C.waderHi, -0.07, 0.2, 0.17);
  lump(tor, [0.15, 0.015, 0.02], C.waderLo, 0, 0.03, 0.17);
  tube(tor, 0.18, 0.18, 0.045, C.strap, 0, 0.0, 0, 0.85);
  tube(tor, 0.181, 0.181, 0.012, C.strapLo, 0, -0.012, 0, 0.85);
  lump(tor, [0.035, 0.03, 0.012], C.gold, 0, 0.0, 0.16);
  tube(tor, 0.2, 0.19, 0.1, C.skin, 0, 0.3, 0, 0.8);
  lump(tor, [0.16, 0.012, 0.03], C.skinHi, 0, 0.345, 0.04);
  lump(tor, [0.17, 0.12, 0.13], C.skinLo, 0, 0.33, -0.1);
  lump(tor, [0.1, 0.07, 0.07], C.skinDk, 0.14, 0.34, -0.12);
  for (const x of [-0.08, 0.1]) { lump(tor, [0.026, 0.13, 0.014], C.strap, x, 0.24, 0.12); lump(tor, [0.01, 0.13, 0.014], C.strapLo, x + 0.02, 0.24, 0.125); }
  tube(tor, 0.07, 0.08, 0.06, C.skin, 0, 0.37, 0.04);
  const coil = buildCoil(tor);
  // The head: low and forward on the neck, a long jaw on its own pivot, a nose like a root, an ear swept back, lime eyes.
  const head = pivot(tor, 0, 0.4, 0.09);
  lump(head, [0.1, 0.085, 0.12], C.skin, 0, 0.04, 0.03);
  lump(head, [0.07, 0.012, 0.09], C.skinHi, 0, 0.115, 0.03);
  lump(head, [0.085, 0.04, 0.05], C.skinLo, 0, 0.0, 0.1);
  spike(head, 0.03, 0.11, C.skinLo, 0, 0.0, 0.2, HALF + 0.35);
  for (const s of [1, -1]) {
    lump(head, [0.014, 0.045, 0.075], C.skinLo, s * 0.105, 0.04, -0.03);
    spike(head, 0.03, 0.12, C.skinLo, s * 0.11, 0.06, -0.12, -HALF + 0.35, -s * 0.5, 4);
  }
  const jaw = pivot(head, 0, -0.03, 0.04);
  lump(jaw, [0.075, 0.035, 0.11], C.skinLo, 0, -0.02, 0.06);
  lump(jaw, [0.06, 0.01, 0.08], C.skinDk, 0, -0.045, 0.05);
  for (const x of [-0.04, 0, 0.04]) spike(jaw, 0.01, 0.04, C.bone, x, 0.012, 0.12, 0, 0, 4);
  const mouth = grp(head);
  lump(mouth, [0.055, 0.02, 0.06], C.mouth, 0, -0.03, 0.08);
  lump(mouth, [0.035, 0.012, 0.04], C.tongue, 0, -0.04, 0.09);
  const eyes = grp(head), eyesHot = grp(head);
  for (const s of [1, -1]) {
    lump(head, [0.04, 0.03, 0.02], C.void, s * 0.05, 0.05, 0.135).castShadow = false;
    lump(eyes, [0.03, 0.024, 0.02], GLOW.eye, s * 0.05, 0.05, 0.146).castShadow = false;
    lump(eyesHot, [0.012, 0.012, 0.012], GLOW.hot, s * 0.05, 0.05, 0.158).castShadow = false;
  }
  // Arms: long, the elbow on its own pivot, a bracer on the forearm, the fist (`wpn`, `off`) with its claws.
  const aR = pivot(tor, -0.21, 0.31, 0), aL = pivot(tor, 0.21, 0.31, 0), elbows: THREE.Group[] = [];
  const hands: THREE.Group[] = [];
  for (const [A, near] of [[aR, true], [aL, false]] as const) {
    A.rotation.order = 'YXZ';
    const E = pivot(A, 0, -0.27, 0);
    E.rotation.order = 'YXZ';
    const H = pivot(E, 0, -0.27, 0);
    buildArm(A, E, H, near);
    elbows.push(E), hands.push(H);
  }
  // Leeches all over it, a few to a pivot (the card's spots), and a few more on its back in phase 2.
  cluster(tor, -0.1, 0.3, 0.1, 0.72, [[0, 0, 0, true], [0.05, 0.03, 0.03], [-0.04, -0.07, 0.04]], clusters);
  cluster(tor, 0.1, 0.3, 0.1, 0.72, [[0, 0, 0.02], [-0.03, -0.1, 0.03, true]], clusters);
  cluster(tor, -0.1, 0.1, 0.17, 0.5, [[0, 0, 0], [0.09, 0.05, 0.0], [0.04, -0.07, 0.01]], clusters);
  cluster(tor, 0.09, 0.0, 0.16, 0.34, [[0, 0, 0], [-0.08, 0.1, 0.01, true]], clusters);
  cluster(tor, 0.0, 0.34, -0.2, 0.7, [[-0.06, 0, 0, true], [0.06, -0.05, 0.01], [0, -0.12, 0.0]], clusters);
  cluster(head, 0.02, 0.12, 0.0, 0.88, [[0, 0, 0, true], [-0.04, -0.01, 0.03]], clusters);
  cluster(jaw, 0.04, -0.05, 0.1, 0.62, [[0, 0, 0]], clusters);
  cluster(aR, 0, -0.12, 0.05, 0.5, [[0, 0, 0, true], [0.03, -0.1, 0.0]], clusters);
  cluster(aL, 0, -0.12, 0.05, 0.5, [[0, 0, 0, true], [-0.03, -0.1, 0.0]], clusters);
  const more = cluster(tor, 0.0, 0.2, -0.17, 0.6, [[0.08, 0, 0], [-0.08, 0.05, 0, true], [0, -0.08, 0.01], [0.1, 0.12, 0.0, true]], []);
  more.visible = false;
  bake(root);
  const fx = buildFx(root, hands[0]);
  const st = stars(root, 1.05, 0.34);
  root.scale.setScalar(LEECH_SCALE);
  const parts: LeechParts = { shins, elbows, jaw, mouth, eyes, eyesHot, coil, clusters, more, muds, blob: bl, fx };
  Object.assign(root.userData, parts);
  return { ...collect({ root, mid, body, legs, aR, aL, head, stars: st }), wpn: hands[0], off: hands[1], tor, big: true };
}
