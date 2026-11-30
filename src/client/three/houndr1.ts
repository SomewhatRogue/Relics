/**
 * The Ranger's hound as a jointed figure (hound3dr1.ts, houndpose3dr1.ts), for the heroes drawn jointed: in the coat
 * its Ranger chose with Maeve (client/houndcoats.ts, as a colour swap when it's fused), where it plays when it's
 * playing (idlehound.ts, the same spot the card would have used), at the level it stands on. Its card keeps only
 * the name over it (cards3d.ts). Drawing only.
 */
import type { Hero, Hound } from '../../sim/types';
import type { HoundLook } from '../../shared/houndlook';
import { palOf } from '../houndcoats';
import { houndAt } from '../idlehound';
import { withSwap } from './bake3d';
import { makeHoundR1 } from './hound3dr1';
import { poseHoundR1 } from './houndpose3dr1';
import type { Figure } from './rig';

const FUR = 0x7a6a52, FUR_D = 0x4a3e2e, FUR_L = 0x9a8a6c;
/** A card colour taken down for the pixel shading, whose lit side would wash a pale coat out to white. */
const DIM = 0.62;
const dim = (s: string) => {
  const n = parseInt(s.slice(1), 16), k = (sh: number) => Math.round(((n >> sh) & 255) * DIM) << sh;
  return k(16) | k(8) | k(0);
};

/** The pool key of a hound's look (one figure a coat). */
export const houndKey = (l?: HoundLook) => (l ? l.breed + l.coat : 'plain');

/** A hound in its coat (a wolfhound's grey if none): the body, its dark and its light (a collie's ruff is its white collar). */
export function makeHoundIn(l?: HoundLook): Figure {
  const p = palOf(l?.breed ?? 'wolfhound', l?.coat ?? 0);
  return withSwap(new Map([[FUR, dim(p.B)], [FUR_D, dim(p.D)], [FUR_L, dim(l?.breed === 'collie' ? p.P : p.L)]]), makeHoundR1);
}

/** Where the hound is this frame (its play spot when playing) and the hound as its pose should read it. */
export function houndPlace(h: Hero, d: Hound, ax: number, ay: number, hx: number, hy: number, now: number): { x: number; y: number; d: Hound } {
  const a = houndAt(h, ax, ay, hx, hy, now);
  if (!a) return { x: ax, y: ay, d };
  const m = a.mood as { moving?: boolean };
  return { x: a.x, y: a.y, d: { ...d, fx: a.fx, fy: 0, down: a.down, moving: !!m.moving } };
}

/** Pose and place it. */
export function poseHoundIn(g: Figure, p: { x: number; y: number; d: Hound }, walked: number, now: number, lift: number): void {
  poseHoundR1(g, p.d, walked, now);
  g.root.position.set(p.x, g.root.position.y + lift, p.y);
}
