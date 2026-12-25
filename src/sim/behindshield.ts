/**
 * A raised shield stops an arrow for whoever stands behind it (Kyle, 2026-12-24: "this should be a default as long as you have a
 * shield weapon"). The arrow used to go through a Warrior who had blocked it and into the friend at his back.
 */
import { WEAPONS } from '../shared/tuning';
import { attackCovers } from './combat';
import type { Enemy, EnemyAttack, Hero } from './types';

/** The kits with a shield on the arm. */
const SHIELDS = new Set(['sword', 'spear']);

/** Whose raised shield this arrow meets first, on its way from `e`; undefined when nobody's. */
export function shieldIn(e: Enemy, a: EnemyAttack, heroes: readonly Hero[]): Hero | undefined {
  let best: Hero | undefined, near = Infinity;
  for (const h of heroes) {
    if (!h.blocking || h.act === 'down' || !SHIELDS.has(h.weapon) || !attackCovers(a, h)) continue;
    const gx = e.x - h.x, gy = e.y - h.y, d = Math.hypot(gx, gy) || 1;
    if (d < near && (h.fx * gx + h.fy * gy) / d > Math.cos(((WEAPONS[h.weapon].guardArc / 2) * Math.PI) / 180)) (best = h), (near = d);
  }
  return best;
}

/** Is `h` past that shield, so the arrow never gets to them? */
export const behindShield = (e: Enemy, shield: Hero | undefined, h: Hero): boolean => !!shield && h !== shield && Math.hypot(h.x - e.x, h.y - e.y) > Math.hypot(shield.x - e.x, shield.y - e.y);
