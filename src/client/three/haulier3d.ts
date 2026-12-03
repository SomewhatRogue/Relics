/**
 * THE HAULIER jointed for the 2.5D view (the card is hauldraw.ts, its numbers shared/haultune.ts): the biggest of the
 * ironhides, short in the leg and deep in the chest, in riveted grey plate off a smelt mill (rust at the edges, gold
 * crack when it is split) over sickly green skin that shows at the shoulder, knee and side; a smelter's cap with a
 * smouldering stack, a slit the lime eyes burn through, tusks; an ore pick; a chain at the belt. Phase 2 it is bare:
 * a big green chest with a strap and wounds, a brow and horns, eyes red-orange, its plates lying on the floor where it
 * shed them (haulgear3d.ts). Built once with everything; haulierpose3d.ts shows the plate or the bare, the whole or
 * split breastplate, from `e.boss` each frame. Drawn at the card's scale: 1.6 ironhides' card height, times
 * HAULIER.size / 1.6. On the box goblins' pivots (FoeFig) so foepose3d.ts still does the dead, the stunned and the flash.
 */
import * as THREE from 'three';
import type { Enemy } from '../../sim/types';
import { HAULIER } from '../../shared/haultune';
import { bake } from './bake3d';
import type { FoeFig } from './goblins3d';
import { C, GLOW, buildBelt, buildChest, buildHeadGear, buildLeg, buildPauldrons, buildPick, buildShed, buildWhirl, grp } from './haulgear3d';
import { blob, collect, middle, pivot, stars } from './rig';
import { lump, spike, tube } from './roundparts';

/** The card is 34 pixels tall (a pixel is 1/34 of the model); it is about 2.7 tiles tall as drawn at HAULIER.size (a tile is 16 card pixels). */
export const HAUL_SCALE = (34 * (HAULIER.size / 1.6)) / 16 / 0.88;
/** Hip height (the legs' length), and the arm's length (shoulder to fist). */
export const HIP = 0.22;
export const ARM = 0.39;
/** How many links the whirled chain has. */
export const LINKS = 18;

export const isHaulier = (e: Enemy) => e.boss?.who === 'haulier';

/** What the pose switches and moves (kept on the root's userData). */
export interface HaulParts {
  plates: THREE.Group[]; bare: THREE.Group[]; whole: THREE.Group; split: THREE.Group; crack: THREE.Mesh;
  shins: THREE.Group[]; elbows: THREE.Group[]; jaw: THREE.Group; mouth: THREE.Group; eyes: THREE.Group; eyesMad: THREE.Group;
  ember: THREE.Mesh; glint: THREE.Mesh; chain: THREE.Group; whirl: THREE.Group; links: THREE.Group[]; shed: THREE.Group; blob: THREE.Object3D;
  shedAt?: [number, number]; gait?: { ph: number; lastW: number; lastT: number };
}

export function makeHaulier(_e: Enemy): FoeFig {
  const root = new THREE.Group(), [mid, body] = middle(root, HIP);
  const plates: THREE.Group[] = [], bare: THREE.Group[] = [];
  const bl = blob(root, 0.34);
  const legs = [pivot(body, 0.1, HIP, 0), pivot(body, -0.1, HIP, 0)];
  const shins = legs.map((L) => buildLeg(L, plates, bare));
  const chain = buildBelt(body, plates, bare);
  // The torso: leaning a touch forward at rest (the pose sets that), a thick neck, the chest and its plate.
  const tor = pivot(body, 0, 0.3, 0);
  const { whole, split, crack } = buildChest(tor, plates, bare);
  tube(tor, 0.09, 0.1, 0.06, C.skin, 0, 0.3, 0.01);
  buildPauldrons(tor, plates, bare);
  // The head sits straight on the chest: a broad skull, a jaw on its own pivot with the tusks on it, the slit and the eyes.
  const head = pivot(tor, 0, 0.31, 0.01);
  tube(head, 0.12, 0.11, 0.2, C.skin, 0, 0.06, 0, 0.9);
  const jaw = pivot(head, 0, -0.03, 0.04);
  tube(jaw, 0.09, 0.075, 0.05, C.skin, 0, -0.02, 0.04, 0.9);
  for (const s of [1, -1]) spike(jaw, 0.013, 0.055, C.bone, s * 0.055, 0.02, 0.09, 0, 0, 4);
  const mouth = grp(head);
  lump(mouth, [0.065, 0.03, 0.025], C.mouth, 0, -0.045, 0.1);
  lump(mouth, [0.04, 0.012, 0.02], C.tongue, 0, -0.05, 0.11);
  const eyes = grp(head), eyesMad = grp(head);
  for (const s of [1, -1]) {
    lump(head, [0.05, 0.035, 0.02], C.void, s * 0.058, 0.05, 0.1).castShadow = false;
    lump(eyes, [0.036, 0.026, 0.02], GLOW.eye, s * 0.058, 0.05, 0.112).castShadow = false;
    lump(eyesMad, [0.036, 0.026, 0.02], GLOW.eyeMad, s * 0.058, 0.05, 0.112).castShadow = false;
    lump(eyesMad, [0.026, 0.012, 0.02], GLOW.eyeHot, s * 0.058, 0.022, 0.112).castShadow = false;
  }
  const ember = buildHeadGear(head, plates, bare);
  // Arms: skin above, the elbow on its own pivot, a vambrace of plate (or leather wrap) on the forearm, the fist; the pick in the near one.
  const aR = pivot(tor, -0.27, 0.24, 0.0), aL = pivot(tor, 0.27, 0.24, 0.0), elbows: THREE.Group[] = [];
  for (const A of [aR, aL]) {
    A.rotation.order = 'YXZ';
    lump(A, [0.07, 0.07, 0.07], C.skin, 0, 0, 0);
    tube(A, 0.058, 0.05, 0.2, C.skin, 0, -0.1, 0);
    lump(A, [0.05, 0.05, 0.05], C.skinLo, 0, -0.2, 0);
    const E = pivot(A, 0, -0.2, 0);
    E.rotation.order = 'YXZ';
    tube(E, 0.048, 0.042, 0.18, C.skin, 0, -0.09, 0);
    lump(E, [0.052, 0.048, 0.052], C.skinLo, 0, -0.19, 0.01);
    const p = grp(E, plates), b = grp(E, bare);
    tube(p, 0.06, 0.054, 0.12, C.iron, 0, -0.1, 0);
    lump(p, [0.012, 0.05, 0.01], C.ironHi, -0.03, -0.1, 0.052);
    tube(b, 0.052, 0.05, 0.04, C.leather, 0, -0.14, 0);
    elbows.push(E);
  }
  const wpn = pivot(elbows[0], 0, -0.19, 0.02), off = pivot(elbows[1], 0, -0.19, 0.02);
  const glint = buildPick(wpn);
  // The chain whirled in the drag (shown only then), and the plates lying on the floor once it is bare (placed by the pose).
  const whirl = pivot(body, 0, 0.34, 0), links = buildWhirl(whirl, LINKS);
  whirl.visible = false;
  const shed = grp(root);
  shed.scale.setScalar(1 / HAUL_SCALE);
  shed.visible = false;
  buildShed(shed);
  bake(root);
  shed.traverse((o) => void (o.userData.keep = true));
  const st = stars(root, 1.0, 0.3);
  root.scale.setScalar(HAUL_SCALE);
  const parts: HaulParts = { plates, bare, whole, split, crack, shins, elbows, jaw, mouth, eyes, eyesMad, ember, glint, chain, whirl, links, shed, blob: bl };
  Object.assign(root.userData, parts);
  return { ...collect({ root, mid, body, legs, aR, aL, head, stars: st }), wpn, off, tor, big: true };
}
