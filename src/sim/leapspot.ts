/**
 * Where a LEAP lands (sim/leap.ts): the press's own aim (a phone's drag, tiles from the hero), else the laptop's
 * pointer, else the goblin faced, else straight ahead (sim/facing.ts spotFor); held to `min`..`max` tiles off, then
 * walked out along the line a step at a time so a wall or a drop stops it at the last spot the hero could stand
 * on their own level. It never lands inside anything.
 */
import { collide } from '../shared/arena';
import { HERO, WARRIOR_LEAP } from '../shared/tuning';
import { spotFor } from './facing';
import type { Enemy, Hero, Intent } from './types';

const STEP = 0.2;

export function leapSpot(h: Hero, enemies: Enemy[], aim: Intent | undefined, max = WARRIOR_LEAP.max): { x: number; y: number } {
  let tx: number, ty: number;
  if (aim && (aim.sax || aim.say)) (tx = h.x + (aim.sax ?? 0)), (ty = h.y + (aim.say ?? 0));
  else {
    const t = spotFor(h, enemies, aim, max, WARRIOR_LEAP.fallback);
    (tx = t.x), (ty = t.y);
  }
  let dx = tx - h.x, dy = ty - h.y, d = Math.hypot(dx, dy);
  if (d < 0.05) (dx = h.fx), (dy = h.fy), (d = Math.hypot(dx, dy) || 1);
  const ux = dx / d, uy = dy / d, len = Math.max(WARRIOR_LEAP.min, Math.min(max, d));
  // Out along the line: each step must be somewhere the hero could stand, on the same level, or it stops there.
  const at = { x: h.x, y: h.y };
  for (let s = STEP; s < len + STEP / 2; s += STEP) {
    const k = Math.min(s, len), p = { x: h.x + ux * k, y: h.y + uy * k, z: h.z ?? 0, kvx: 0, kvy: 0 };
    collide(p, HERO.radius);
    if (Math.hypot(p.x - (h.x + ux * k), p.y - (h.y + uy * k)) > 0.04 || p.z !== (h.z ?? 0)) break;
    (at.x = p.x), (at.y = p.y);
  }
  return at;
}
