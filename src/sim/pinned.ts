/**
 * A boss's charge meeting a hero held against a wall or post (docs/design/teeth.md item 12): the hero has
 * nowhere to be thrown, so the blow lands softer (DOORKEEPERS.pinned) and the charge stops there.
 */
import { collide } from '../shared/arena';
import { DOORKEEPERS } from '../shared/bosstune';
import { HERO } from '../shared/tuning';
import type { Hero } from './types';

/** Is there a wall or post right behind `h`, along (dx, dy)? */
export function pinnedBehind(h: Hero, dx: number, dy: number): boolean {
  const l = Math.hypot(dx, dy) || 1, x0 = h.x + (dx / l) * DOORKEEPERS.pinned.probe, y0 = h.y + (dy / l) * DOORKEEPERS.pinned.probe, p = { x: x0, y: y0 };
  collide(p, HERO.radius);
  return Math.hypot(p.x - x0, p.y - y0) > 0.15;
}
