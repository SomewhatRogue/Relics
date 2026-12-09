/**
 * The Doorkeepers' SECOND SACK (shared/bosstune.ts DOORKEEPERS.sack; docs/plans/bosses.md, the Doorkeepers'
 * "Teeth", fourth pass): the wall's heave lobs two. The first comes down on its hero's spot (the heave's own
 * circle); the second `sack.apart` beyond it, `sack.gap` s later. In the first half it is straight behind (away from
 * the wall: backing off is no way out, sideways is); in the second half on the side away from the mover, so a dodger
 * stepping clear of the mover's blow steps under it. One source: the room judges it (sim/doorpair.ts), the bot
 * reads it (sim/bot/brain.ts), both views draw it (client/quakedraw.ts, client/three/actors3d.ts). Pure.
 */
import { DOORKEEPERS as D, HERO } from '../shared/tuning';
import { currentMap } from '../shared/arena';
import type { Enemy, EnemyAttack, Hero } from './types';

type At = { x: number; y: number };

/** Where the second sack lands: `apart` beyond the spot, going on from `from`, kept on the floor. */
export function secondSpot(spot: At, from: At): At {
  const m = currentMap(), dx = spot.x - from.x, dy = spot.y - from.y, l = Math.hypot(dx, dy) || 1;
  return { x: Math.max(1.2, Math.min(m.w - 1.2, spot.x + (dx / l) * D.sack.apart)), y: Math.max(1.6, Math.min(m.h - 1.2, spot.y + (dy / l) * D.sack.apart)) };
}

const heaving = (e: Enemy) => !!e.attack && (e.attack.boss as string | undefined) === 'heave' && e.attack.sx !== undefined;

/** The second sack: where, and when it lands on the heave's clock. */
export function sackAt(e: Enemy): At & { at: number } {
  const a = e.attack!;
  return { x: a.sx!, y: a.sy!, at: a.windup + D.sack.gap };
}

/** The second sack still to land, as a round striped telegraph (none otherwise). */
export function sackShapes(e: Enemy): EnemyAttack[] {
  if (!heaving(e)) return [];
  const a = e.attack!, q = sackAt(e);
  if (a.t >= q.at || a.hit?.includes('s2')) return [];
  const r = D.heave.radius!;
  return [{ kind: 'slam', t: a.t, tell: a.tell, windup: q.at, active: 0.05, recover: 0, dmg: D.heave.dmg, knock: D.heave.knock, unblockable: true,
    dx: a.dx, dy: a.dy, ox: q.x, oy: q.y, range: r, arc: 360, cx: q.x, cy: q.y, radius: r, done: false }];
}

/** Whether a hero is caught: its edge inside the circle. */
export const inSack = (q: At, h: Hero) => Math.hypot(h.x - q.x, h.y - q.y) <= D.heave.radius! + HERO.radius;
