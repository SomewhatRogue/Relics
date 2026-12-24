/**
 * The foe you have chosen (`LOCK`), and the one that is ringed (`MARK`: chosen, or in the low view marked for you:
 * aiming.ts). Your own screen only: what is sent is the aim (input.ts), and the room decides the rest as ever.
 *
 * Everything but the low view still has it the old way (Kyle, 2026-12-01: "you should be able to click on an enemy to
 * highlight / select it, and then your spells aim towards that one"): a Mage on a phone taps a foe to choose it, a gold
 * ring under it (three/lockmark3d.ts), and taps it again, or open ground, to let it go. `pickTarget` and `lockedFoe` are
 * that way of it.
 */
import type { Enemy, Hero } from '../sim/types';
import { currentMap } from '../shared/arena';
import type { Reads } from './aimreach';

export const LOCK: { id: number | null } = { id: null };
/** What the low view rings: whom, whether you locked on, and what the ring says of the reach. */
export const MARK: { id: number | null; hard: boolean; reads: Reads } = { id: null, hard: false, reads: 'in' };
/** How near a tap must land to a foe (tiles), and how far off it can get before it's let go. */
const NEAR = 1.4, FAR = 16, FAR_VALE = 34;

export const standing = (e: Enemy) => e.act !== 'dead' && e.hp > 0;

/** A tap on the ground at (x, y), tiles: choose the foe there, or let go. */
export function pickTarget(enemies: Enemy[], x: number, y: number): void {
  let best: Enemy | null = null, bd = NEAR;
  for (const e of enemies) {
    if (!standing(e)) continue;
    const d = Math.hypot(e.x - x, e.y - y) - e.radius * 0.5;
    if (d < bd) (bd = d), (best = e);
  }
  LOCK.id = best && best.id !== LOCK.id ? best.id : null;
}

/** The chosen foe, while it stands and is near enough (else it's let go). */
export function lockedFoe(enemies: Enemy[], h: Hero): Enemy | null {
  if (LOCK.id === null) return null;
  const e = enemies.find((x) => x.id === LOCK.id);
  if (!e || !standing(e) || Math.hypot(e.x - h.x, e.y - h.y) > (currentMap().vale ? FAR_VALE : FAR)) return (LOCK.id = null), null;
  return e;
}
