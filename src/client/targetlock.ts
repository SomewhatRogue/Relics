/**
 * A Mage's chosen foe, on a phone (Kyle, 2026-12-01: "you should be able to click on an enemy to highlight / select
 * it, and then your spells aim towards that one"): tap a foe and it's chosen, a gold ring under it
 * (three/lockmark3d.ts), and your aim goes to it while it stands, so every spell flies at it; tap it again, or empty
 * ground, to let it go. It lets go too when it dies or gets far off. Your own screen only: the aim is what's sent
 * (input.ts), the room decides the rest as ever.
 */
import type { Enemy, Hero } from '../sim/types';
import { currentMap } from '../shared/arena';

export const LOCK: { id: number | null } = { id: null };
/** How near a tap must land to a foe (tiles), and how far off it can get before it's let go. */
const NEAR = 1.4, FAR = 16, FAR_VALE = 34;

const standing = (e: Enemy) => e.act !== 'dead' && e.hp > 0;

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
