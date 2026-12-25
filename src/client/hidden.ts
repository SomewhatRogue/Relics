/**
 * What a screen shows of a Rogue in cover (sim/unseen.ts): how far the count has run, and whether they are gone from the
 * goblins' sight. Read off the hero as the room, or a friend's copy of it, has them. Pure.
 */
import { UNSEEN } from '../shared/tuning';
import { vanished } from '../sim/rogue';
import type { Hero } from '../sim/types';

/** The count, 0 to 1 (0 when there is none). Full but not over: a goblin is looking at them. */
export const hideK = (h: Hero, t: number): number => (h.unseen || typeof h.coverAt !== 'number' ? 0 : Math.max(0, Math.min(1, (t - h.coverAt) / UNSEEN.wait)));
/** How much of them is gone, 0 to 1: a little as the count runs, all the way once no goblin can find them (a Vanish too). */
export const goneK = (h: Hero, t: number): number => (vanished(h, t) ? 1 : hideK(h, t) * 0.3);
/** How far the corn and grass have closed over your own hero, eased, for the land to draw (vale/valeground.ts). */
export const CLOSING = { k: 0 };
export function closeOver(h: Hero | undefined, t: number, dt: number): void {
  const want = !h ? 0 : h.unseen ? 1 : hideK(h, t);
  CLOSING.k += (want - CLOSING.k) * (1 - Math.exp(-dt * (want > CLOSING.k ? 5 : 9)));
}
