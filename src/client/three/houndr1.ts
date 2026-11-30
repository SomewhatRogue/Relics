/**
 * The Ranger's hound as a jointed figure (hound3dr1.ts, houndpose3dr1.ts), for the heroes drawn jointed: the breed,
 * coat and white its Ranger chose with Maeve, where it plays when it's playing (idlehound.ts, the same spot the card
 * would have used) and as it plays, its own idles when it's left be (houndidle.ts), at the level it stands on. Its
 * card keeps only the name over it (cards3d.ts). Drawing only.
 */
import type { Hero, Hound } from '../../sim/types';
import type { HoundLook } from '../../shared/houndlook';
import type { Mood } from '../hound';
import { houndAt } from '../idlehound';
import { houndBusy, houndSelf, seedOf } from '../houndidle';
import { makeHoundR1 } from './hound3dr1';
import { poseHoundR1 } from './houndpose3dr1';
import type { Figure } from './rig';

/** The pool key of a hound's look (one figure a breed, coat and white). */
export const houndKey = (l?: HoundLook) => (l ? l.breed + l.coat + l.mark : 'plain');

export const makeHoundIn = (l?: HoundLook): Figure => makeHoundR1(l);

export interface HoundPlace { x: number; y: number; d: Hound; mood?: Mood; seed: number; own: Hound }

/** Where the hound is this frame (its play spot when playing), the hound as its pose should read it, and its play. */
export function houndPlace(h: Hero, d: Hound, ax: number, ay: number, hx: number, hy: number, now: number): HoundPlace {
  const a = houndAt(h, ax, ay, hx, hy, now), seed = seedOf(h.id);
  if (!a) return { x: ax, y: ay, d, seed, own: d };
  return { x: a.x, y: a.y, d: { ...d, fx: a.fx, fy: 0, down: a.down, moving: !!a.mood.moving }, mood: a.mood, seed, own: d };
}

/** Pose and place it. */
export function poseHoundIn(g: Figure, p: HoundPlace, walked: number, now: number, lift: number): void {
  // (Its own idles run on the room's hound, not the play copy; playing, the wait for one starts over.)
  if (p.mood) houndBusy(p.own, now, p.seed);
  const idle = p.mood ? null : houndSelf(p.own, now, p.seed).idle;
  poseHoundR1(g, p.d, walked, now, { mood: p.mood, idle });
  g.root.position.set(p.x, g.root.position.y + lift, p.y);
}
