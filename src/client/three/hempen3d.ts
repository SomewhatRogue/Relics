/**
 * The Hempen Man jointed (route1.ts; the card's look is butcherparts.ts `hempenParts`): the butcher's frame made lean,
 * a sacking hood over the whole head, stitched and tied at the neck with rough eye holes and the eyes burning in them;
 * a sacking apron, rope from the shoulder across to the hip and a coil of it at his side, two nooses off the belt, and
 * a gaffer's hook in his hand. In his second phase the hood is torn open: the green under it, one eye wide, red at the
 * rip. gob3d.ts builds the frame and calls `hempenKit`; gobpose3d.ts throws the noose.
 */
import type * as THREE from 'three';
import type { Enemy } from '../../sim/types';
import { HEMPEN_BOSS } from '../../shared/hangtune';
import { G } from './mats';
import { K as M } from './pixmat';
import { lump, slab, spike, tube } from './roundparts';

// (The house's hard tones, 2026-12-09: the sacking and rope as dark as the goblins' rags and hide, so daylight no
// longer bleaches him to a pale cream ghost beside them; the eyes the brightest thing on him.)
const ROPE = M(0x76683f), KNOT = M(0x4a3f28), SACK = M(0x544630), STITCH = M(0x2a2116), HAFT = M(0x4a3a2a), IRON = M(0x8a8690), POINT = M(0xc8c4bc);
const HOLE = G(0x1a1410), EYE = G(0xff4a3a), SKIN = M(0x5c6048), RIP = M(0x7a1d1d);
const HALF = Math.PI / 2;

export const isHempen = (e: Enemy) => e.boss?.who === 'hempen';
/** 1, or 2 once he's torn open (as the card: under HEMPEN_BOSS.phase2 of his health). */
export const hempenPhase = (e: Enemy): 1 | 2 => (e.hp < e.maxHp * HEMPEN_BOSS.phase2 ? 2 : 1);

/** The gaffer's hook: a short haft, an iron shank, the curve turned back to a point. */
export function hook(w: THREE.Object3D): void {
  tube(w, 0.022, 0.026, 0.2, HAFT, 0, 0, 0.08, 1, HALF);
  tube(w, 0.014, 0.016, 0.16, IRON, 0, 0, 0.25, 1, HALF);
  spike(w, 0.016, 0.12, IRON, 0, 0.05, 0.36, -0.3, 0, 4);
  spike(w, 0.014, 0.08, POINT, 0, 0.1, 0.31, Math.PI + 0.5, 0, 4);
}

export function hempenKit(e: Enemy, tor: THREE.Object3D, head: THREE.Object3D, body: THREE.Object3D): void {
  const torn = hempenPhase(e) === 2;
  // The hood: sacking over the whole head, a seam over the crown, tied off at the neck with the tail of the rope.
  lump(head, [0.2, 0.22, 0.2], SACK, 0, 0.1, 0.0);
  tube(head, 0.165, 0.165, 0.018, STITCH, 0, 0.19, 0.0, 0.95);
  tube(head, 0.1, 0.11, 0.05, ROPE, 0, -0.08, 0.0);
  spike(head, 0.02, 0.12, ROPE, 0.09, -0.15, 0.06, 0.4, -0.5, 4);
  for (const s of [1, -1]) {
    // Eye holes cut rough, the eyes burning in them (the torn side's wider).
    const wide = torn && s < 0;
    lump(head, [wide ? 0.06 : 0.042, wide ? 0.05 : 0.035, 0.02], HOLE, s * 0.07, 0.11, 0.17).castShadow = false;
    lump(head, [wide ? 0.032 : 0.022, wide ? 0.026 : 0.018, 0.015], EYE, s * 0.07, 0.11, 0.185).castShadow = false;
  }
  lump(head, [0.05, 0.014, 0.012], STITCH, 0, 0.02, 0.175);
  // Torn open: the green under the sacking round the wide eye, red at the edges of the rip.
  if (torn) {
    lump(head, [0.08, 0.065, 0.03], SKIN, -0.07, 0.14, 0.155);
    for (const [x, y] of [[-0.14, 0.2], [-0.01, 0.2], [-0.12, 0.06]] as const) lump(head, [0.02, 0.02, 0.015], RIP, x, y, 0.165);
  }
  // The sacking apron, stitched across twice.
  slab(tor, [[-0.15, 0.1], [0.15, 0.1], [0.17, -0.32], [-0.17, -0.32]], 0.016, SACK, 0, 0.16, 0.17);
  for (const y of [0.1, -0.06]) slab(tor, [[-0.16, 0.008], [0.16, 0.008], [0.16, -0.008], [-0.16, -0.008]], 0.008, STITCH, 0, y + 0.06, 0.182);
  // Rope from the right shoulder down across to the left hip, knotted every so often; a coil of it at his side.
  const band = slab(tor, [[-0.02, 0.03], [0.02, 0.03], [0.02, -0.5], [-0.02, -0.5]], 0.03, ROPE, -0.13, 0.38, 0.17);
  band.rotation.z = 0.62;
  for (const k of [0.1, 0.25, 0.4]) lump(tor, [0.03, 0.03, 0.025], KNOT, -0.13 + Math.sin(0.62) * k, 0.38 - Math.cos(0.62) * k, 0.19);
  for (const y of [0.0, 0.03, 0.06]) tube(body, 0.09, 0.09, 0.022, ROPE, 0.22, 0.32 + y, 0.0, 0.5, 0, HALF);
  lump(body, [0.03, 0.03, 0.03], KNOT, 0.22, 0.35, 0.05);
  // Two nooses hung off the belt.
  for (const x of [-0.08, 0.1]) {
    tube(body, 0.008, 0.008, 0.1, ROPE, x, 0.3, 0.13);
    tube(body, 0.035, 0.035, 0.014, ROPE, x, 0.22, 0.13, 1, HALF);
  }
}
