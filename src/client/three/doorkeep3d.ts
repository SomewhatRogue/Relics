/**
 * The Doorkeepers jointed (doorkeeppose3d.ts poses them; the cards are doordraw.ts): the butcher's frame a size up
 * (the card's 1.15), green hide, a pale apron over a heavy gut, thick arms, a fanged skull with ember eyes. What makes
 * them the Doorkeepers is the barn door each carries: planks, a dark edge and two iron straps (bare wood where a shot
 * has cut one). The two tell apart by the face of the door: LATCH a bar and a ring, HASP a hasp plate and a gold lock.
 * Each figure has two doors (the second shows only in phase 2, when the survivor carries both), a door lying flat for
 * when one is knocked DOWN, a grain sack for the HEAVE (doorkeepteeth3d.ts), and, for phase 2, burning red eyes and heat
 * rising off the shoulders (shown by the pose).
 * Which of the pair is the wall or the mover is read live (it can swap), so one figure serves both jobs.
 */
import * as THREE from 'three';
import type { Enemy } from '../../sim/types';
import { bake } from './bake3d';
import { G } from './mats';
import { K as M } from './pixmat';
import type { FoeFig } from './goblins3d';
import { blob, collect, middle, pivot, stars } from './rig';
import { lump, slab, spike, tube } from './roundparts';

const SKIN = M(0x5b6b2a), SKIN_D = M(0x4a5a22), LEG = M(0x3a4a1f), APRON = M(0x8a7a66), STRAP = M(0x6a4a40), BELT = M(0x2a2018), FANG = M(0xe8e0cc), RAG = M(0x4a3a2a);
const WOOD = M(0x5a3d22), GRAIN = M(0x6c4c2c), SEAM = M(0x3a2716), EDGE = M(0x24180e), IRON = M(0x4a4652), BARE = M(0x7a6a58), NAIL = M(0x8a8696), GOLD = M(0xa89040), BAR = M(0x7a7684), RING = M(0x9a96a4);
const SACK = M(0xa8966c), SACK_D = M(0x7c6c4a), TIE = M(0x4a3a2a);
const VOID = G(0x050404), EYE = G(0xff4a3a), MAD = G(0xff2a1a), HEAT = G(0xc0281a);

/** Which door face a keeper carries: the figure key (a new figure is built when it changes). */
export const isKeeper3d = (e: Enemy) => e.boss?.who === 'latch' || e.boss?.who === 'hasp';
export const keeperLook = (e: Enemy) => 'keeper:' + e.boss?.who;

/** The door's size (unscaled figure units): about half the body tall, as the card's. */
export const DOOR = { w: 0.62, h: 0.74, d: 0.06 };

export interface KeeperFig extends FoeFig {
  /** The doors (the second only in phase 2), each a pivot at the door's middle, its face along +z. */
  doors: THREE.Group[];
  /** Per door: the straps still on, and the bare wood showing where one is cut (index 0 upper, 1 lower). */
  ironOn: THREE.Group[][];
  bare: THREE.Group[][];
  /** A door lying flat on the floor. */
  floor: THREE.Group;
  floorIron: THREE.Group[];
  floorBare: THREE.Group[];
  /** The grain sack it heaves (in the figure's own space, set by the pose). */
  sack: THREE.Group;
  /** Phase 2: eyes burning red, and the heat off the shoulders. */
  calm: THREE.Group;
  mad: THREE.Group;
  heat: THREE.Group;
  /** The head tilt the pose starts from. */
  hunch: number;
}

/** One barn door: edge, planks, seams, two straps on and two bare, the face of `who`. */
function makeDoor(who: 'latch' | 'hasp') {
  const g = new THREE.Group(), { w, h, d } = DOOR, rect = (x0: number, y0: number, x1: number, y1: number): [number, number][] => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
  slab(g, rect(-w / 2 - 0.02, -h / 2 - 0.02, w / 2 + 0.02, h / 2 + 0.02), d + 0.01, EDGE, 0, 0, 0);
  slab(g, rect(-w / 2, -h / 2, w / 2, h / 2), d + 0.02, WOOD, 0, 0, 0);
  for (let i = 1; i < 4; i++) slab(g, rect(-0.008, -h / 2 + 0.02, 0.008, h / 2 - 0.02), d + 0.03, SEAM, -w / 2 + (w * i) / 4, 0, 0);
  for (let i = 0; i < 4; i++) slab(g, rect(-0.01, -h / 2 + 0.03, 0.01, h / 2 - 0.05), d + 0.03, GRAIN, -w / 2 + (w * (i + 0.18)) / 4, 0, 0);
  const iron = [new THREE.Group(), new THREE.Group()], bare = [new THREE.Group(), new THREE.Group()];
  [0.25, 0.72].forEach((f, k) => {
    const y = h / 2 - h * f;
    g.add(iron[k], bare[k]);
    slab(iron[k], rect(-w / 2, -0.04, w / 2, 0.04), d + 0.045, IRON, 0, y, 0);
    for (let x = -w / 2 + 0.05; x < w / 2; x += 0.11) lump(iron[k], [0.014, 0.014, 0.014], NAIL, x, y, d / 2 + 0.03);
    slab(bare[k], rect(-w / 2, -0.04, w / 2, 0.04), d + 0.035, BARE, 0, y, 0);
  });
  // The face: LATCH a bar across with a ring at its end; HASP a plate with a gold lock under it.
  if (who === 'latch') {
    slab(g, rect(-w / 2 + 0.06, -0.025, w / 2 - 0.1, 0.025), d + 0.06, BAR, 0, 0.0, 0);
    tube(g, 0.05, 0.05, 0.03, RING, w / 2 - 0.1, 0, d / 2 + 0.05, 1, Math.PI / 2);
  } else {
    slab(g, rect(-0.05, -0.06, 0.05, 0.08), d + 0.06, BAR, 0, 0.06, 0);
    lump(g, [0.055, 0.06, 0.03], GOLD, 0, -0.06, d / 2 + 0.04);
  }
  return { g, iron, bare };
}

export function makeKeeper(e: Enemy): KeeperFig {
  const who = e.boss?.who === 'hasp' ? 'hasp' : 'latch';
  const root = new THREE.Group(), [mid, body] = middle(root, 0.38);
  blob(root, 0.34);
  // Thick legs, a knee knob and a flat foot.
  const legs = [pivot(body, 0.12, 0.36, 0), pivot(body, -0.12, 0.36, 0)];
  for (const L of legs) {
    tube(L, 0.085, 0.07, 0.19, SKIN_D, 0, -0.09, 0.03, 1, 0.35);
    lump(L, [0.08, 0.08, 0.08], SKIN_D, 0, -0.18, 0.06);
    tube(L, 0.065, 0.055, 0.17, LEG, 0, -0.27, 0.01, 1, -0.3);
    spike(L, 0.07, 0.17, LEG, 0, -0.355, 0.08, Math.PI / 2, 0, 4);
  }
  tube(body, 0.2, 0.24, 0.07, RAG, 0, 0.38, 0, 0.8);
  // The heavy gut and the barrel chest, traps humped, the apron over the front with its strap and belt.
  const tor = pivot(body, 0, 0.4, 0);
  tor.rotation.x = 0.3;
  tube(tor, 0.11, 0.1, 0.12, SKIN_D, 0, 0.05, 0);
  tube(tor, 0.25, 0.17, 0.3, SKIN, 0, 0.22, 0, 0.78);
  lump(tor, [0.19, 0.15, 0.15], SKIN, 0, 0.06, 0.04);
  for (const s of [1, -1]) (lump(tor, [0.11, 0.08, 0.05], SKIN, s * 0.1, 0.28, 0.13), lump(tor, [0.1, 0.07, 0.09], SKIN_D, s * 0.11, 0.37, -0.03, 0, -s * 0.5));
  slab(tor, [[-0.17, 0.12], [0.17, 0.12], [0.2, -0.32], [-0.2, -0.32]], 0.016, APRON, 0, 0.16, 0.2);
  slab(tor, [[-0.02, 0.05], [0.02, 0.05], [0.02, -0.5], [-0.02, -0.5]], 0.02, STRAP, -0.1, 0.4, 0.21).rotation.z = 0.55;
  tube(tor, 0.19, 0.19, 0.03, BELT, 0, 0.0, 0, 0.8);
  // The head, thrust forward on a short neck; fangs; sockets with the eyes (calm) and the red ones (phase 2).
  tube(tor, 0.06, 0.07, 0.1, SKIN_D, 0, 0.4, 0.04, 1, 0.5);
  const head = pivot(tor, 0, 0.46, 0.08);
  head.rotation.x = -0.3;
  tube(head, 0.17, 0.13, 0.24, SKIN, 0, 0.07, 0, 0.88);
  spike(head, 0.17, 0.12, SKIN, 0, 0.25, -0.01, 0, 0, 5);
  spike(head, 0.04, 0.12, SKIN_D, 0, 0.0, 0.17, 2.0, 0, 4);
  const calm = pivot(head, 0, 0, 0), mad = pivot(head, 0, 0, 0);
  mad.visible = false;
  for (const s of [1, -1]) {
    spike(head, 0.05, 0.3, SKIN, s * 0.3, 0.04, -0.04, 0, -s * 1.75, 4).rotation.order = 'YXZ';
    lump(head, [0.07, 0.05, 0.04], VOID, s * 0.08, 0.1, 0.16).castShadow = false;
    lump(calm, [0.045, 0.03, 0.03], EYE, s * 0.085, 0.1, 0.19).castShadow = false;
    lump(mad, [0.065, 0.045, 0.04], MAD, s * 0.085, 0.1, 0.2).castShadow = false;
  }
  lump(head, [0.12, 0.03, 0.04], VOID, 0, -0.06, 0.16).castShadow = false;
  for (const x of [-0.085, -0.045, -0.005, 0.035, 0.075]) spike(head, 0.017, 0.06, FANG, x + 0.01, -0.035, 0.18, Math.PI, 0, 4);
  for (const x of [-0.06, -0.02, 0.02, 0.06]) spike(head, 0.015, 0.05, FANG, x + 0.01, -0.09, 0.175, 0, 0, 4);
  // Thick arms, fists; the doors are held by the pose (they are not on the arms).
  const aR = pivot(tor, -0.27, 0.33, 0.02), aL = pivot(tor, 0.27, 0.33, 0.02);
  for (const A of [aR, aL]) {
    A.rotation.order = 'YXZ';
    tube(A, 0.07, 0.06, 0.26, SKIN, 0, -0.13, 0);
    lump(A, [0.1, 0.09, 0.1], SKIN, 0, 0.0, 0);
    lump(A, [0.065, 0.075, 0.07], SKIN, 0, -0.12, 0.03);
    lump(A, [0.07, 0.07, 0.07], SKIN_D, 0, -0.27, 0);
    tube(A, 0.065, 0.055, 0.25, SKIN_D, 0, -0.4, 0.02);
    lump(A, [0.08, 0.07, 0.08], SKIN, 0, -0.53, 0.03);
  }
  const wpn = pivot(aR, 0, -0.55, 0.03), off = pivot(aL, 0, -0.52, 0.04);
  // The doors, and one on the floor.
  const doors: THREE.Group[] = [], ironOn: THREE.Group[][] = [], bare: THREE.Group[][] = [];
  for (let i = 0; i < 2; i++) {
    const d = makeDoor(who), p = pivot(root, 0, 0.45, 0.3);
    p.add(d.g);
    doors.push(p), ironOn.push(d.iron), bare.push(d.bare);
  }
  const fl = makeDoor(who), floor = pivot(root, 0, 0.04, 0);
  floor.add(fl.g);
  floor.visible = false;
  // A grain sack: a fat body, a darker belly, the neck tied off.
  const sack = pivot(root, 0, 0.5, 0);
  lump(sack, [0.15, 0.19, 0.14], SACK, 0, 0, 0);
  lump(sack, [0.13, 0.1, 0.12], SACK_D, 0, -0.09, 0);
  spike(sack, 0.06, 0.1, SACK, 0, 0.2, 0, 0, 0, 5);
  tube(sack, 0.035, 0.035, 0.03, TIE, 0, 0.16, 0);
  sack.visible = false;
  // Heat off the shoulders (phase 2), flickering.
  const heat = pivot(tor, 0, 0.5, 0);
  for (let i = 0; i < 5; i++) spike(heat, 0.03, 0.18, HEAT, (i - 2) * 0.12, (i % 2) * 0.06, -0.02, 0, 0, 3).castShadow = false;
  heat.visible = false;
  bake(root);
  const st = stars(root, 1.45);
  // (The butcher's 2.1 and the card's 1.15 on top of it.)
  root.scale.setScalar(2.1 * 1.15);
  return { ...collect({ root, mid, body, legs, aR, aL, head, stars: st }), wpn, off, tor, big: true, doors, ironOn, bare, floor, floorIron: fl.iron, floorBare: fl.bare, sack, calm, mad, heat, hunch: 0.3 };
}
