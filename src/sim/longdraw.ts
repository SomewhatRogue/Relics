/**
 * THE LONG DRAW in the room (numbers: shared/ranger.ts LONG_DRAW). It is the longbow's own hold carried on: the hero's act
 * stays 'charge', and `sight` is that act's clock (`actT`) when the view went down the arrow. So a friend's screen, a room
 * handed on and what is drawn all read it off the hero with these sums, and there is nothing else to send.
 */
import { currentMap } from '../shared/arena';
import { LONG_DRAW, WEAPONS } from '../shared/tuning';
import { releaseWindow } from './knacks';
import type { Bolt, FightEvent, Hero, Intent } from './types';

/** Only the longbow, and only on the valley's ground. */
export const canSight = (h: Hero): boolean => h.weapon === 'longbow' && !!currentMap().vale;
/** The view is down the arrow: she is rooted. (Over, it is null and not undefined, which is never sent: snap.ts.) */
export const sighted = (h: Hero): boolean => h.act === 'charge' && typeof h.sight === 'number';
/** How far the long shot has come, 0 to 1 (ready); 0 when the view is not in. */
export const sightK = (h: Hero): number => (sighted(h) ? Math.min(1, Math.max(0, (h.actT - h.sight!) / LONG_DRAW.draw)) : 0);
/** The view stays down the arrow: while she looks, and till the shot is well on its way or she stirs. */
export const watching = (h: Hero, now: number): boolean =>
  sighted(h) || (h.act === 'attack' && h.heavy && (!!h.far || now < (h.farUntil ?? -9) - LONG_DRAW.after + LONG_DRAW.watch));
/** Seconds since the long shot was ready; less than 0, not yet. */
export const sightPast = (h: Hero): number => (sighted(h) ? h.actT - h.sight! - LONG_DRAW.draw : -9);

/** How long past its best a held draw is, for the arms that tire of it: from the second flash while the view is in, else from the full draw, `past` seconds ago. */
export const strain = (h: Hero, past: number): number => (sighted(h) ? Math.max(0, sightPast(h)) : past);

/** A tick of the hold, `past` seconds beyond the full draw. The view goes in once she stands still; a second flash says the long shot is ready. */
export function stepSight(h: Hero, inp: Intent, past: number, dt: number, ev: FightEvent[]): void {
  if (sighted(h)) {
    const p = sightPast(h);
    if (p >= 0 && p - dt < 0) ev.push({ k: 'charged', x: h.x, y: h.y }), ev.push({ k: 'longready', x: h.x, y: h.y, id: h.id });
    return;
  }
  if (past < Math.max(LONG_DRAW.beat, releaseWindow(h) + 0.05) || !canSight(h) || Math.hypot(inp.mx, inp.my) >= LONG_DRAW.still) return;
  h.sight = h.actT;
  ev.push({ k: 'sight', x: h.x, y: h.y, id: h.id });
}

/** Let go with the view in: what sort of arrow it is. Before the second flash, a full draw's own. */
export function looseSight(h: Hero, tired: (past: number) => number): void {
  const p = sightPast(h);
  if (p >= 0) h.far = true;
  h.power = tired(Math.max(0, p));
  h.perfect = p >= 0 && p <= releaseWindow(h);
  h.sight = null;
}

/** How hard the long shot lands, times a full draw's. */
export const farMult = (h: Hero): number => (h.far ? LONG_DRAW.dmg * (h.perfect ? LONG_DRAW.perfect : 1) : 1);

/** The long shot leaving: `own`, how far the bow shoots here undrawn. It lands as a full draw does at that distance, and no harder past it. */
export function sendFar(h: Hero, b: Bolt, own: number, now: number): void {
  if (!h.far || b.kind !== 'arrow') return;
  (b.far = true), (b.speed *= LONG_DRAW.speed);
  if (b.fall) b.fall.to = own;
  (h.far = null), (h.farUntil = +(now + LONG_DRAW.after).toFixed(2));
}

/** How near this hero wakes goblins on a big land, and lets them doze again (sim/sleep.ts): further while she looks down an arrow, and for a while after it flies. */
export const wakes = (h: Hero, now: number, at: { wake: number; doze: number }): { wake: number; doze: number } =>
  WEAPONS[h.weapon].cls === 'RANGER' && at.wake < LONG_DRAW.wake && (sighted(h) || (h.farUntil ?? -9) > now) ? LONG_DRAW : at;
