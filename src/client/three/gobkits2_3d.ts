/**
 * Route 1's goblin gear, the second lot (gob3d.ts builds the body): the roofer, keeper, blind, chalker, gaffer, skimmer
 * and snarer, and the three the wood teaches with (soaked, aproned, kilnhot), jointed after the flat cards (foekits.ts,
 * foekits2.ts, staithekit.ts, chalkdraw.ts, wooddraw.ts, lessonfoes.ts). The log carriers are two goblins under one
 * trunk, so they stay on their flat card. Weapons hang from the right fist (`wpn`), the off-hand things from the left.
 */
import type * as THREE from 'three';
import { G } from './mats';
import { K as M } from './pixmat';
import { lump, slab, spike, tube } from './roundparts';

const CLOTH = M(0x23201e), PALE = M(0x9a9684), LEATHER = M(0x3a2a1a), IRON = M(0x6a6e78), POLE = M(0x6a5038), ROPE = M(0xa89a72);
const POT = M(0x3a3028), OIL = M(0x1a1610), BOARD = M(0x6a4a2c), BOARD_D = M(0x4a321c), CHALK = M(0xe8e4d4), STRAP = M(0x3a2a1a);
const BARK = M(0xb08a5a), BARK_D = M(0x6a4a28), WET = M(0x2a3640), WET_L = M(0x5a9ad0), DROP = M(0x9cd8ff), PUDDLE = M(0x3a5a74);
const EMBER = G(0xff6a1a), EMBER_L = G(0xffd27a), COAL = G(0xc84a10), TAPER = G(0xffb040);

export const KITS2 = new Set(['roofer', 'keeper', 'blind', 'chalker', 'gaffer', 'skimmer', 'snarer', 'soaked', 'aproned', 'kilnhot']);

/** What these sorts hold in the right fist (none: the knife stays), by variant. */
export function weapon2(v: string | undefined): ((p: THREE.Object3D) => void) | undefined {
  return v === 'keeper' ? whip : v === 'chalker' ? chalk : v === 'gaffer' ? gaff : v === 'skimmer' ? taper : v === 'snarer' ? stake : undefined;
}

/** The keeper's whip: a short leather stock and a long lash trailing off it, ending in an iron tip. */
function whip(p: THREE.Object3D): void {
  tube(p, 0.024, 0.026, 0.16, LEATHER, 0, 0.02, 0);
  tube(p, 0.01, 0.014, 0.4, LEATHER, 0, -0.2, 0.06, 1, -0.4);
  tube(p, 0.006, 0.01, 0.3, LEATHER, 0, -0.5, 0.2, 1, -0.9);
  spike(p, 0.012, 0.05, IRON, 0, -0.64, 0.32, -2.2, 0, 4);
}

/** The chalker's chalk: a white stick in the fist, a pale smear on the knuckle. */
function chalk(p: THREE.Object3D): void {
  tube(p, 0.02, 0.02, 0.12, CHALK, 0, -0.04, 0);
  lump(p, [0.03, 0.02, 0.03], CHALK, 0.02, 0.0, 0.02);
}

/** The gaffer's gaff: a long pole with a plain iron hook curling at the end (a fishing gaff, no blade). */
function gaff(p: THREE.Object3D): void {
  tube(p, 0.022, 0.026, 0.9, POLE, 0, 0.3, 0);
  tube(p, 0.03, 0.03, 0.03, IRON, 0, 0.0, 0);
  tube(p, 0.014, 0.012, 0.14, IRON, 0, 0.8, 0);
  tube(p, 0.012, 0.01, 0.1, IRON, 0.05, 0.86, 0, 1, 0, -1.0);
  spike(p, 0.012, 0.05, IRON, 0.09, 0.82, 0, 0, 2.6, 4);
}

/** The skimmer's taper: a thin stick, its tip burning (the flame unlit, as the torch's is). */
function taper(p: THREE.Object3D): void {
  tube(p, 0.012, 0.015, 0.3, POLE, 0, 0.1, 0);
  lump(p, [0.03, 0.05, 0.03], TAPER, 0, 0.3, 0).castShadow = false;
}

/** The snarer's stake and mallet: a pointed stake in the fist, a rough wooden mallet head on a short haft. */
function stake(p: THREE.Object3D): void {
  tube(p, 0.02, 0.02, 0.3, POLE, 0, 0.02, 0);
  spike(p, 0.022, 0.1, POLE, 0, -0.18, 0, Math.PI, 0, 4);
  tube(p, 0.026, 0.026, 0.1, BOARD_D, 0.07, 0.12, 0, 1, 0, Math.PI / 2);
  lump(p, [0.05, 0.05, 0.05], BOARD, 0.14, 0.12, 0);
}

/** Everything else a sort wears or carries: head, body, off-hand and the ground under it. */
export function gear2(v: string | undefined, tor: THREE.Object3D, head: THREE.Object3D, off: THREE.Object3D, body: THREE.Object3D): void {
  if (v === 'roofer') {
    // A dark hood over the head (the eyes still show), a roofing slate in the off hand.
    lump(head, [0.19, 0.12, 0.18], CLOTH, 0, 0.16, -0.03, 0, 0, true);
    lump(head, [0.04, 0.1, 0.12], CLOTH, 0.18, 0.04, -0.02);
    lump(head, [0.04, 0.1, 0.12], CLOTH, -0.18, 0.04, -0.02);
    slab(off, [[-0.07, 0.06], [0.07, 0.06], [0.07, -0.1], [-0.07, -0.1]], 0.02, BOARD_D, 0, -0.06, 0.06);
  }
  if (v === 'keeper') {
    // A chain over the shoulder, hanging down the chest.
    for (let i = 0; i < 5; i++) lump(tor, [0.026, 0.02, 0.014], IRON, -0.06 + i * 0.03, 0.33 - i * 0.055, 0.115, 0, i % 2 ? 0.9 : -0.9);
  }
  if (v === 'blind') {
    // A pale blindfold knotted over the eyes (the red glow is gone), its tails trailing behind.
    lump(head, [0.14, 0.05, 0.08], PALE, 0, 0.1, 0.17);
    tube(head, 0.162, 0.162, 0.05, PALE, 0, 0.1, 0, 0.88);
    for (const s of [1, -1]) spike(head, 0.02, 0.12, PALE, s * 0.04, 0.05, -0.2, -2.3, s * 0.3, 4);
  }
  if (v === 'chalker') {
    // The tally board on its back, strokes chalked on it, and the strap across the chest.
    slab(tor, [[-0.11, 0.1], [0.11, 0.1], [0.11, -0.1], [-0.11, -0.1]], 0.03, BOARD, 0, 0.22, -0.16);
    for (const y of [0.3, 0.14]) slab(tor, [[-0.11, 0.012], [0.11, 0.012], [0.11, -0.012], [-0.11, -0.012]], 0.036, BOARD_D, 0, y, -0.16);
    for (let i = 0; i < 4; i++) tube(tor, 0.005, 0.005, 0.06, CHALK, -0.07 + i * 0.045, 0.26, -0.185);
    for (let i = 0; i < 3; i++) tube(tor, 0.005, 0.005, 0.05, CHALK, -0.05 + i * 0.045, 0.14, -0.185);
    slab(tor, [[-0.015, 0.02], [0.015, 0.02], [0.015, -0.34], [-0.015, -0.34]], 0.012, STRAP, -0.02, 0.38, 0.12).rotation.z = -0.55;
  }
  if (v === 'gaffer') lump(tor, [0.05, 0.03, 0.03], ROPE, -0.08, 0.1, 0.12);
  if (v === 'skimmer') {
    // A pot of lamp oil held against the belly in the off hand, its mouth black.
    tube(off, 0.07, 0.08, 0.12, POT, 0, -0.04, 0.07);
    tube(off, 0.045, 0.05, 0.03, OIL, 0, 0.04, 0.07);
  }
  if (v === 'snarer') {
    // A coil of rope over the shoulder: three loops, and the free end hanging.
    for (const [r, y] of [[0.1, 0.34], [0.115, 0.3], [0.13, 0.26]] as const) tube(tor, r, r, 0.022, ROPE, 0.08, y, 0.0, 0.8, 0, -0.35);
    tube(tor, 0.008, 0.008, 0.2, ROPE, 0.14, 0.12, 0.1);
  }
  if (v === 'soaked') {
    // Wet through: a dark sodden cloth over the jerkin, shine on shoulders and skull, drops running, a puddle underfoot.
    tube(tor, 0.138, 0.108, 0.25, WET, 0, 0.21, 0, 0.8);
    lump(head, [0.1, 0.06, 0.08], WET, 0, 0.24, -0.01);
    for (const s of [1, -1]) lump(tor, [0.03, 0.012, 0.03], WET_L, s * 0.1, 0.36, 0.0);
    lump(head, [0.03, 0.012, 0.04], WET_L, -0.04, 0.3, 0.06);
    for (const [x, y] of [[-0.09, 0.2], [0.1, 0.12], [0.0, 0.05]] as const) tube(tor, 0.008, 0.005, 0.07, DROP, x, y, 0.12);
    lump(body, [0.3, 0.012, 0.22], PUDDLE, 0, 0.005, 0.02).castShadow = false;
  }
  if (v === 'aproned') {
    // A pale bark apron down its front, ribbed, on a strap round the neck.
    slab(tor, [[-0.09, 0.2], [0.09, 0.2], [0.1, -0.06], [-0.1, -0.06]], 0.02, BARK, 0, 0.18, 0.12);
    for (const x of [-0.05, 0.0, 0.05]) slab(tor, [[-0.006, 0.18], [0.006, 0.18], [0.006, -0.04], [-0.006, -0.04]], 0.026, BARK_D, x, 0.18, 0.12);
    tube(tor, 0.1, 0.1, 0.016, STRAP, 0, 0.37, 0.0, 0.8);
  }
  if (v === 'kilnhot') {
    // Hot off the kiln: embers glowing through the skin, coals at the feet, a hot glow in the face (all unlit).
    for (const [x, y, z] of [[0.05, 0.3, 0.1], [-0.06, 0.18, 0.1], [0.07, 0.1, 0.1], [-0.02, 0.24, -0.08]] as const) lump(tor, [0.022, 0.022, 0.012], EMBER, x, y, z).castShadow = false;
    lump(head, [0.03, 0.025, 0.02], EMBER_L, 0.04, 0.14, 0.14).castShadow = false;
    lump(head, [0.1, 0.05, 0.1], EMBER, 0, 0.25, 0.04).castShadow = false;
    for (const [x, z] of [[-0.16, 0.06], [0.0, 0.14], [0.17, 0.05], [0.07, -0.12]] as const) lump(body, [0.04, 0.02, 0.04], COAL, x, 0.012, z).castShadow = false;
    lump(body, [0.025, 0.015, 0.025], EMBER_L, 0.0, 0.03, 0.14).castShadow = false;
  }
}
