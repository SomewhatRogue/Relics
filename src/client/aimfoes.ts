/**
 * The foes round your hero as the aiming sees them (aiming.ts): who can be marked at all, each as a place from your hero
 * (aimpick.ts) and as a bar on the screen (aimscreen.ts), and whether a shot from you to it would meet a wall first, by
 * the same rule the room stops one with (sim/bolts.ts).
 */
import { collide, levelAt, type GameMap } from '../shared/arena';
import { bodyLv } from '../shared/heights';
import { isDead, isDummy } from '../sim/damage';
import { lurking } from '../sim/lurk';
import type { Enemy, Hero } from '../sim/types';
import type { Cand } from './aimpick';
import type { Bar } from './aimscreen';

/** Where a spot (tiles) `up` over the floor is on the screen, CSS pixels (views.ts tileScreen). */
export type Eye = (x: number, y: number, up: number) => [number, number];

/** A body stands this many times its own roundness tall. */
export const TALL = 4.4;
/** A level's height on the screen's own scale (three/ground.ts LEDGE_H, over view3d.ts tileScreen's share), and a tile's. */
const LEVEL = 0.75 / 0.95, TILE = 1 / 0.95;

/** One you could mean to hit: standing, in sight, not being carried off or lying hid. */
export const fair = (e: Enemy, h: Hero): boolean =>
  !isDead(e) && e.act !== 'carried' && !e.escaped && !e.under && !lurking(e) && Math.abs((e.z ?? 0) - (h.z ?? 0)) < 3;

/** Its bar on the screen. */
export function barOf(m: GameMap, e: Enemy, h: Hero, eye: Eye): Bar {
  const up = bodyLv(m, e.x, e.y, e.z ?? levelAt(m, e.x, e.y)) * LEVEL, [x, foot] = eye(e.x, e.y, up), [, top] = eye(e.x, e.y, up + e.radius * TALL * TILE), [side] = eye(e.x + e.radius, e.y, up);
  return { id: e.id, x, top, foot, half: Math.abs(side - x), d: Math.hypot(e.x - h.x, e.y - h.y) };
}

/** In the picture: its middle on the screen, a little of the edge let off. */
export const inPicture = (b: Bar, W: number, H: number): boolean => b.x > -6 && b.x < W + 6 && b.foot > 0 && b.top < H && b.foot - b.top < H;

export const candOf = (e: Enemy, h: Hero, seen: boolean): Cand => ({
  id: e.id, dx: e.x - h.x, dy: e.y - h.y, r: e.radius, blow: e.act === 'attack', roused: e.act === 'chase' || e.act === 'attack' || !!e.alert, seen,
  odd: isDummy(e) ? 2 : e.kind === 'nest' ? 0.4 : 0,
});

/** Nothing a shot would stop at between your hero and the near edge of a body (dx, dy) off. */
export function openTo(x: number, y: number, dx: number, dy: number, r: number): boolean {
  const d = Math.hypot(dx, dy), ux = dx / (d || 1), uy = dy / (d || 1);
  for (let s = 0.5; s < d - r; s += 0.45) {
    const p = { x: x + ux * s, y: y + uy * s }, qx = p.x, qy = p.y;
    collide(p, 0.05);
    if (Math.hypot(p.x - qx, p.y - qy) > 1e-4) return false;
  }
  return true;
}

/** `openTo` remembered a moment for each foe: it is asked every frame, and walls do not move. */
export class Sight {
  private known = new Map<number, { t: number; ok: boolean }>();
  constructor(private keep = 0.15) {}
  open(h: Hero, c: Cand, now: number): boolean {
    const k = this.known.get(c.id);
    if (k && now >= k.t && now - k.t < this.keep) return k.ok;
    if (this.known.size > 80) this.known.clear();
    const ok = openTo(h.x, h.y, c.dx, c.dy, c.r);
    return this.known.set(c.id, { t: now, ok }), ok;
  }
}
