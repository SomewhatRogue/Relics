/**
 * THE HAULIER jointed for the 2.5D view, in the Doorkeepers' look (doorkeep3d.ts: the same hide, the same iron, the
 * same faceted parts and pixel shading). The biggest of the ironhides, a beast of the Deep's haulage: a huge stooped
 * body on short bowed legs, a humped back under a wooden yoke with a hook chain off each end, two straps crossed on the
 * chest, arms long enough to knuckle the floor, a broad skull thrust forward with long ears, a jutting jaw and tusks,
 * lime eyes burning under the rim of a smelter's cap (its stack smouldering). Riveted plate off the smelt mill over
 * the hide; an ore pick as long as a man; a chain at the hip. Phase 2 it is bare: the plate lying where it shed it
 * (haulgear3d.ts), a brow and horns, wounds, the eyes red; the harness stays. Built once with everything;
 * haulierpose3d.ts shows the plate or the bare, the whole or split breastplate, from `e.boss` each frame.
 * Sized by the room's numbers: HAUL_SCALE makes the trunk HAULIER.radius wide and the pick's head HAULIER.pick.range out
 * at the middle of its swing. Arms bend at the elbow, so both hands can close on the pick (hauliermoves3d.ts `grip`).
 */
import * as THREE from 'three';
import type { Enemy } from '../../sim/types';
import { HAULIER } from '../../shared/haultune';
import { bake } from './bake3d';
import type { FoeFig } from './goblins3d';
import { C, GLOW, buildChain, buildHarness, buildHeadGear, buildHips, buildLeg, buildPauldrons, buildPick, buildPlate, buildShed, grp } from './haulgear3d';
import { blob, collect, middle, pivot, stars } from './rig';
import { lump, spike, tube } from './roundparts';

/** The figure's units to tiles: its chest (0.29 a side, with the arms 0.39) drawn to the room's radius. */
export const HAUL_SCALE = (HAULIER.radius / 0.85) * 2.4;
/** Hip height (the legs' length); the upper arm and the forearm to the fist; the stoop it stands in. */
export const HIP = 0.34;
export const ARM = [0.3, 0.28] as const;
export const HUNCH = 0.42;
/** How many links the long chain has. */
export const LINKS = 24;

export const isHaulier = (e: Enemy) => e.boss?.who === 'haulier';

export interface HaulFig extends FoeFig {
  plates: THREE.Group[]; bare: THREE.Group[]; whole: THREE.Group; split: THREE.Group; crack: THREE.Group;
  /** The elbows (near arm first, as aR and aL), the jaw, the open mouth, the eyes of each phase. */
  elbows: THREE.Group[]; jaw: THREE.Group; mouth: THREE.Group; eyes: THREE.Group; eyesMad: THREE.Group;
  /** Groups to scale (1 is their own size): the stack's ember, the pick head's red glint. */
  ember: THREE.Group; glint: THREE.Group;
  /** The hip chain; the long chain's links and ball (placed by the pose, in the root's space); the shed plates; the shadow pool. */
  chain: THREE.Group; long: THREE.Group; links: THREE.Group[]; ball: THREE.Group; shed: THREE.Group; pool: THREE.Object3D;
  shedAt?: [number, number];
}

export function makeHaulier(_e: Enemy): HaulFig {
  const root = new THREE.Group(), [mid, body] = middle(root, HIP);
  const plates: THREE.Group[] = [], bare: THREE.Group[] = [];
  const pool = blob(root, 0.4);
  const legs = [pivot(body, 0.15, HIP, 0), pivot(body, -0.15, HIP, 0)];
  for (const L of legs) buildLeg(L, plates, bare);
  const chain = buildHips(body, plates);
  // The trunk: a heavy gut, a barrel chest, the back humped; the plate, the harness and the pauldrons over it.
  const tor = pivot(body, 0, 0.4, 0);
  tor.rotation.x = HUNCH;
  lump(tor, [0.24, 0.18, 0.2], C.skin, 0, 0.1, 0.05);
  tube(tor, 0.28, 0.22, 0.3, C.skin, 0, 0.25, 0.02, 0.75);
  // (The hump in the legs' darker olive: bent, its top faces the lamps and went lime.)
  lump(tor, [0.27, 0.2, 0.17], C.leg, 0, 0.33, -0.09);
  lump(tor, [0.21, 0.14, 0.14], C.leg, 0, 0.12, -0.08);
  for (const s of [1, -1]) lump(tor, [0.11, 0.1, 0.1], C.skin, s * 0.17, 0.43, -0.02);
  const { whole, split, crack } = buildPlate(tor, plates, bare);
  buildHarness(tor);
  buildPauldrons(tor, plates, bare);
  tube(tor, 0.09, 0.11, 0.1, C.skinLo, 0, 0.46, 0.07, 1, 0.5);
  // The head, thrust forward: a broad skull, long ears, a nose, the jaw on its own pivot with the tusks, dark sockets and the eyes.
  const head = pivot(tor, 0, 0.5, 0.13);
  tube(head, 0.155, 0.125, 0.2, C.skin, 0, 0.07, 0, 0.9);
  lump(head, [0.15, 0.07, 0.135], C.skin, 0, 0.17, 0);
  spike(head, 0.04, 0.1, C.skinLo, 0, 0.03, 0.15, 2.0, 0, 4);
  const jaw = pivot(head, 0, -0.02, 0.04);
  lump(jaw, [0.125, 0.055, 0.11], C.skinLo, 0, -0.025, 0.06);
  const mouth = grp(head);
  lump(mouth, [0.09, 0.04, 0.04], C.mouth, 0, -0.005, 0.135);
  mouth.visible = false;
  const eyes = grp(head), eyesMad = grp(head);
  eyesMad.visible = false;
  for (const s of [1, -1]) {
    spike(head, 0.05, 0.3, C.skin, s * 0.29, 0.06, -0.03, 0, -s * 1.75, 4).rotation.order = 'YXZ';
    spike(jaw, 0.024, 0.09, C.bone, s * 0.085, 0.035, 0.13, 0, 0, 4);
    lump(head, [0.065, 0.045, 0.04], C.void, s * 0.075, 0.09, 0.125).castShadow = false;
    lump(eyes, [0.042, 0.03, 0.03], GLOW.eye, s * 0.078, 0.09, 0.15).castShadow = false;
    lump(eyesMad, [0.055, 0.04, 0.035], GLOW.eyeMad, s * 0.078, 0.09, 0.155).castShadow = false;
  }
  const ember = buildHeadGear(head, plates, bare);
  // Arms: a knot of shoulder, the upper arm, the elbow on its own pivot, a forearm thicker than the arm above it (a vambrace or a wrap), a fist.
  const aR = pivot(tor, -0.31, 0.36, 0.02), aL = pivot(tor, 0.31, 0.36, 0.02), elbows: THREE.Group[] = [];
  for (const A of [aR, aL]) {
    A.rotation.order = 'YXZ';
    lump(A, [0.1, 0.1, 0.1], C.skin, 0, 0, 0);
    tube(A, 0.08, 0.068, 0.27, C.skin, 0, -0.15, 0);
    const E = pivot(A, 0, -ARM[0], 0);
    lump(E, [0.075, 0.07, 0.075], C.skinLo, 0, 0, 0);
    tube(E, 0.07, 0.082, 0.22, C.skinLo, 0, -0.13, 0.005);
    lump(E, [0.1, 0.09, 0.1], C.skin, 0, -ARM[1], 0.01);
    const p = grp(E, plates), b = grp(E, bare);
    tube(p, 0.084, 0.092, 0.09, C.iron, 0, -0.15, 0.005);
    tube(p, 0.094, 0.094, 0.025, C.ironHi, 0, -0.1, 0.005);
    tube(b, 0.078, 0.086, 0.05, C.leather, 0, -0.18, 0.005);
    elbows.push(E);
  }
  // The pick is held by the pose, not hung on an arm: it stands in the body's space and the hands close on it.
  const wpn = pivot(body, 0, 0, 0), off = pivot(elbows[1], 0, -ARM[1], 0);
  wpn.rotation.order = 'YXZ';
  const glint = buildPick(wpn);
  // The long chain (the drag's whirl, the crank's haul) and the plates it sheds, both in the root's space, in tiles for the plates.
  const long = grp(root), { links, ball } = buildChain(long, LINKS);
  long.visible = false;
  const shed = grp(root);
  shed.scale.setScalar(1 / HAUL_SCALE);
  shed.visible = false;
  buildShed(shed);
  bake(root);
  shed.traverse((o) => void (o.userData.keep = true));
  const st = stars(root, 1.25, 0.3);
  root.scale.setScalar(HAUL_SCALE);
  return { ...collect({ root, mid, body, legs, aR, aL, head, stars: st }), wpn, off, tor, big: true, plates, bare, whole, split, crack, elbows, jaw, mouth, eyes, eyesMad, ember, glint, chain, long, links, ball, shed, pool };
}
