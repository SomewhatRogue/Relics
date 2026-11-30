/**
 * Heads for the classes' other looks (looks3d.ts swaps the body's colours; these change the shape), after the flat
 * looks (herolooks.ts, herolooks2.ts): a bare head with its hair cropped, long or tonsured, a beard, a scar, a cap.
 * Built on a figure's head pivot in the figure's own units (the head about 0.24 tall, its middle at 0.1). Drawing only.
 */
import type * as THREE from 'three';
import { G } from './mats';
import { K as M } from './pixmat';
import { lump, spike, tube } from './roundparts';

const EYES = G(0x0c0a10);

export interface Bare {
  skin: number; hair: number;
  /** Cropped close, long to the shoulders behind, or a monk's ring round a bald crown. */
  cut: 'crop' | 'long' | 'tonsure';
  beard?: 'full' | 'short';
  scar?: boolean;
  /** A cap over it, of this material (a look's colour swap can turn it). */
  cap?: THREE.Material;
}

export function bareHead(head: THREE.Object3D, b: Bare): void {
  const skin = M(b.skin), hair = M(b.hair);
  lump(head, [0.1, 0.125, 0.105], skin, 0, 0.1, 0.01);
  tube(head, 0.05, 0.06, 0.08, skin, 0, -0.03, 0);
  for (const x of [-0.04, 0.04]) lump(head, [0.016, 0.014, 0.01], EYES, x, 0.11, 0.105).castShadow = false;
  // A nose, and the brow's shadow over the eyes.
  lump(head, [0.018, 0.03, 0.02], skin, 0, 0.08, 0.11);
  if (b.cut === 'tonsure') {
    // A ring of hair round the head, the crown bare.
    tube(head, 0.108, 0.112, 0.06, hair, 0, 0.14, 0.0, 1);
  } else {
    // Hair over the crown and the back of the head, a fringe at the brow.
    lump(head, [0.11, 0.075, 0.115], hair, 0, 0.175, -0.01, 0, 0, true);
    lump(head, [0.1, 0.1, 0.06], hair, 0, 0.1, -0.06);
    lump(head, [0.08, 0.02, 0.03], hair, 0, 0.175, 0.085);
    if (b.cut === 'long') for (const x of [-0.06, 0, 0.06]) spike(head, 0.05, 0.36, hair, x, 0.02, -0.09, Math.PI + 0.25, 0, 4);
  }
  if (b.beard === 'full') (spike(head, 0.085, 0.2, hair, 0, 0.0, 0.07, Math.PI + 0.35, 0, 5), lump(head, [0.09, 0.05, 0.06], hair, 0, 0.03, 0.06));
  if (b.beard === 'short') lump(head, [0.085, 0.06, 0.06], hair, 0, 0.02, 0.065);
  if (b.scar) lump(head, [0.008, 0.05, 0.008], M(0x9a5a52), 0.045, 0.1, 0.112).rotation.z = 0.3;
  if (b.cap) lump(head, [0.115, 0.08, 0.12], b.cap, 0, 0.18, -0.005, 0, 0, true);
}
