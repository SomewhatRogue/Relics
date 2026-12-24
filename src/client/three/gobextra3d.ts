/**
 * Route 1's goblins' extra gear (gob3d.ts builds the body): the meaty sorts' kit (on the butcher's jacked body,
 * smaller), the ironhide's plate, a named goblin's war paint and trophies, and the elites' marks; what goblins3d.ts
 * gave the box goblins, made the jointed way (angular parts, rust and pale bitten edges).
 */
import type * as THREE from 'three';
import type { Enemy } from '../../sim/types';
import { G } from './mats';
import { K as M } from './pixmat';
import { lump, slab, spike, tube } from './roundparts';
import { knife } from './gobgear3d';

const PLANK = M(0x6a4a2c), PLANK_D = M(0x4a321c), IRON = M(0x4a4e58), IRON_L = M(0x7a7e88), RUST = M(0x6a4028), WOOD = M(0x4e3420);
const TINE = M(0x8a7a6a), BONE = M(0xb8b098), STAVE = M(0x6e4a28), HOOP = M(0x5a5a60), PAINT = M(0x8a1a14), BLOOD = M(0x5a1410), OIL = M(0x1a1410), EMBER = G(0xff7a2a);

export function extras(e: Enemy, tor: THREE.Object3D, head: THREE.Object3D, wpn: THREE.Object3D, off: THREE.Object3D, body: THREE.Object3D): void {
  const v = e.variant;
  // The Planker: a barn door off its hinges on its arm, iron straps across it, nails.
  if (v === 'planker') {
    slab(off, [[-0.34, 0.45], [0.34, 0.45], [0.34, -0.42], [-0.34, -0.42]], 0.05, PLANK, 0, 0.05, 0.14);
    for (let x = -0.24; x <= 0.25; x += 0.16) slab(off, [[-0.006, 0.44], [0.006, 0.44], [0.006, -0.41], [-0.006, -0.41]], 0.056, PLANK_D, x, 0.05, 0.14);
    for (const y of [0.3, -0.25]) slab(off, [[-0.35, 0.03], [0.35, 0.03], [0.35, -0.03], [-0.35, -0.03]], 0.06, IRON, 0, 0.05 + y, 0.15);
    knife(wpn);
  }
  // The Swingle: a threshing flail, a long haft and the swingle on its leather hinge.
  if (v === 'swingle') {
    tube(wpn, 0.024, 0.024, 0.62, WOOD, 0, -0.22, 0);
    tube(wpn, 0.03, 0.03, 0.04, IRON, 0, -0.54, 0);
    tube(wpn, 0.036, 0.04, 0.36, PLANK_D, 0, -0.66, 0.14, 1, 0.65);
    for (let i = 0; i < 3; i++) spike(wpn, 0.014, 0.06, IRON, 0.035, -0.6 - i * 0.05, 0.1 + i * 0.05, 0, -Math.PI / 2, 3);
  }
  // The Forker: a long pitchfork, three bent tines, a rag bound under them.
  if (v === 'forker') {
    tube(wpn, 0.02, 0.02, 1.6, WOOD, 0, 0.0, 0.25, 1, 1.2);
    for (const x of [-0.06, 0, 0.06]) tube(wpn, 0.012, 0.008, 0.26, TINE, x, 0.3, 0.98, 1, 1.2 + x * 1.5);
    tube(wpn, 0.08, 0.08, 0.03, IRON, 0, 0.24, 0.84, 1, 1.2);
  }
  // The Kegman: a keg on its back, hooped, its bung leaking; a mallet in its fist.
  if (v === 'kegman') {
    tube(tor, 0.17, 0.17, 0.42, STAVE, 0, 0.28, -0.22);
    for (const y of [0.12, 0.44]) tube(tor, 0.18, 0.18, 0.03, HOOP, 0, y, -0.22);
    tube(wpn, 0.024, 0.024, 0.36, WOOD, 0, -0.16, 0);
    tube(wpn, 0.06, 0.06, 0.14, PLANK_D, 0, -0.38, 0, 1, 0, Math.PI / 2);
  }
  // The Pouncer: long bone claws on both hands. The Gorger: a gaff and a slack bloody jaw.
  if (v === 'pouncer') for (const g of [wpn, off]) for (const x of [-0.04, 0, 0.04]) spike(g, 0.014, 0.18, BONE, x, -0.08, 0.04, Math.PI - 0.5, 0, 3);
  if (v === 'gorger') {
    tube(wpn, 0.02, 0.02, 1.0, WOOD, 0, -0.1, 0.2, 1, 1.0);
    spike(wpn, 0.03, 0.16, RUST, 0, -0.45, 0.62, Math.PI / 2 + 1.0, 0, 4);
    lump(head, [0.12, 0.05, 0.05], BLOOD, 0, -0.12, 0.16);
  }
  // The ironhide (and a Plated elite): iron plates on the chest and back, pauldrons, a dented pot helm.
  if (v === 'ironhide' || e.elite?.includes('plated')) {
    tube(tor, 0.15, 0.12, 0.26, IRON, 0, 0.22, 0, 0.82);
    for (const s of [1, -1]) lump(tor, [0.09, 0.06, 0.09], IRON_L, s * 0.15, 0.36, -0.01, 0, -s * 0.4, true);
    lump(head, [0.19, 0.12, 0.17], IRON, 0, 0.16, -0.02, 0, 0, true);
    tube(head, 0.012, 0.012, 0.16, IRON_L, 0, 0.08, 0.17);
    if (e.cracked) slab(tor, [[0, 0], [0.03, -0.06], [0.01, -0.12], [0.04, -0.18]], 0.01, OIL, 0.05, 0.3, 0.12);
    if (v === 'ironhide') knife(wpn);
  }
  // A named goblin: red war paint across the face, a necklace of finger bones, a skull at the belt.
  if (e.name) {
    slab(head, [[-0.15, 0.02], [0.15, 0.02], [0.14, -0.02], [-0.14, -0.02]], 0.01, PAINT, 0, 0.13, 0.18);
    for (let i = 0; i < 7; i++) spike(tor, 0.01, 0.04, BONE, (i - 3) * 0.035, 0.36 - Math.abs(i - 3) * 0.015, 0.1, Math.PI, 0, 3);
    lump(body, [0.05, 0.05, 0.05], BONE, 0.12, 0.36, 0.1);
  }
  // Elites' marks: a gorging jaw, an oiled sheen, the horn at the belt, embers.
  if (e.elite?.includes('gorging')) lump(head, [0.12, 0.04, 0.04], BLOOD, 0, -0.1, 0.17);
  if (e.elite?.includes('oiled')) tube(tor, 0.135, 0.105, 0.26, OIL, 0, 0.21, 0, 0.8);
  // (The valley's horn blower has his in his hand, and a bigger one: a bound cow's horn, its mouth pale.)
  if (e.role === 'blower') tube(off, 0.03, 0.065, 0.3, BONE, 0, -0.1, 0.06, 1, 0.35), tube(off, 0.065, 0.13, 0.26, BONE, 0, -0.33, -0.08, 1, 0.75), tube(off, 0.07, 0.07, 0.04, IRON, 0, -0.22, 0.01, 1, 0.5);
  else if (e.elite?.includes('horn')) tube(body, 0.03, 0.045, 0.22, BONE, 0.16, 0.36, 0.14, 1, 0.4);
  if (e.elite?.includes('ember')) for (const [x, y] of [[0.08, 0.1], [-0.07, 0.24], [0.03, 0.34]]) lump(tor, [0.025, 0.025, 0.025], EMBER, x, y, 0.12).castShadow = false;
}
