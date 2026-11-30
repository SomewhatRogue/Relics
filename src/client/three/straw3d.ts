/**
 * The yard's straw men (client/strawman.ts) as jointed goblins: the goblin it plays (gob3d.ts), its hide straw and its
 * rags sacking, its eyes painted on, not glowing. Only in the practice yard, as the cards draw them. Drawing only.
 */
import * as THREE from 'three';
import type { Enemy } from '../../sim/types';
import { withSwap } from './bake3d';
import { makeGob } from './gob3d';
import { K } from './pixmat';

/** Hide to straw (rackdraw.ts STRAW), bone to pale straw, rags and jerkin to sacking. */
const SWAP = new Map([
  [0x5c6048, 0x8a6e3a], [0x35392a, 0x5e4a26], [0x7e8068, 0xa88c52], [0x3a2a1e, 0x4a3a2a], [0x22180f, 0x30261a],
  [0x4a3a2a, 0x5a4a34], [0x5a4836, 0x6a583e], [0xd8d0b0, 0xb89a5a],
]);
const GLOW_EYE = 0xff3a20, PAINT = K(0x2a1a10);

export function makeStrawGob(e: Enemy): ReturnType<typeof makeGob> {
  const f = withSwap(SWAP, () => makeGob(e));
  f.root.traverse((o) => {
    const m = o as THREE.Mesh;
    if (m.isMesh && (m.material as THREE.MeshBasicMaterial).color?.getHex() === GLOW_EYE) m.material = PAINT;
  });
  return f;
}
