/**
 * What the self-play bot makes of the open ground's own abilities (sim/longdraw.ts, sim/unseen.ts), as a plain player would.
 * THE LONG DRAW: at rest and nobody near, a Ranger with the longbow stops short of what her bow reaches and shoots from there,
 * holding on for the second flash; anyone who gets close she lets have it as it is. UNSEEN: a Rogue with a fight ahead and cover
 * by the way goes through it, waits for the corn to close, and comes up on a back. sim/bot/brain.ts asks; only in the valley.
 */
import { currentMap } from '../../shared/arena';
import { ALERT, HERO, LONG_DRAW, WEAPONS } from '../../shared/tuning';
import { coverAt } from '../../shared/vale/cover';
import { reachOf } from '../../shared/vale/reach';
import { isDead } from '../damage';
import { canSight, sighted, sightPast } from '../longdraw';
import { wayTo } from '../pathing';
import type { Enemy, Hero, Intent } from '../types';
import type { Seq } from './brain';

/** Off, a bot that knows nothing of them (scripts/abil.ts measures one against the other). */
export const ABIL_SENSE = { long: true, hide: true };
/** `quiet`: nobody awake nearer than this before she settles to a long draw; `leave`: one this near and she lets go. `look`: how far off the way a Rogue looks for cover; `near`: a fight this close is no time for it; `most`: tries this long (s). */
const SEE = { quiet: 15, leave: 5, look: 16, near: 9, most: 9 };

const off = (a: { x: number; y: number }, b: { x: number; y: number }) => Math.hypot(a.x - b.x, a.y - b.y);
const closing = (h: Hero, foes: Enemy[], d: number) => foes.some((e) => e.alert !== false && !isDead(e) && off(e, h) < d);

/** Begin a long draw at someone the bow does not reach yet (null: not now). */
export function longDraw(h: Hero, tgt: Enemy, td: number, foes: Enemy[], s: Seq, i: Intent, now: number): Intent | null {
  if (!ABIL_SENSE.long || !canSight(h) || h.act !== 'idle' || now < s.next) return null;
  const own = WEAPONS.longbow.heavy.range * reachOf(currentMap(), h.weapon).reach;
  if (td < own * 0.8 || td > own * LONG_DRAW.reach * 0.94 || closing(h, foes, SEE.quiet)) return null;
  (s.long = true), (s.hold = now), s.a++;
  return { ...i, mx: 0, my: 0, attackSeq: s.a, attack: true };
}
/** Where to aim one: a little ahead of who is walking, as the page does for a player (client/aimlead.ts). */
export function longLead(tgt: Enemy, td: number, i: Intent): Intent {
  const v = !tgt.moving ? 0 : ALERT.wanderSpeed, t = Math.min(1 / 3, td / (WEAPONS.longbow.heavy.speed! * LONG_DRAW.speed));
  return { ...i, ax: i.ax + tgt.fx * v * t, ay: i.ay + tgt.fy * v * t };
}
/** Holding one: time to let go? (On the second flash; or as it is, with someone nearly on her.) */
export const longOver = (h: Hero, foes: Enemy[], s: Seq, now: number): boolean =>
  h.act === 'charge' ? sightPast(h) >= 0.02 || (closing(h, foes, SEE.leave) && h.actT > 1.75) || (!sighted(h) && now - s.hold > 3) : now - s.hold > 0.5;

/** The nearest cover that is not far out of the way to who she is after. */
function coverBy(h: Hero, tgt: Enemy): { x: number; y: number } | null {
  const m = currentMap(), td = off(h, tgt);
  if (coverAt(m, h.x, h.y)) return { x: h.x, y: h.y };
  let best: { x: number; y: number } | null = null, least = Infinity;
  for (let r = 1.5; r <= SEE.look; r += 1.5) for (let k = 0; k < 20; k++) {
    const a = (k / 20) * Math.PI * 2, p = { x: h.x + Math.cos(a) * r, y: h.y + Math.sin(a) * r }, round = r + off(p, tgt) - td;
    if (round < 7 && off(p, tgt) > SEE.near && r + round < least && coverAt(m, p.x, p.y)) (best = p), (least = r + round);
  }
  return best;
}

/** A Rogue's way into a fight not yet begun: into cover, still till unseen, then to the back of whoever it is (null: as ever). */
export function slipIn(h: Hero, tgt: Enemy, td: number, foes: Enemy[], s: Seq, i: Intent, now: number): Intent | null {
  if (!ABIL_SENSE.hide || !currentMap().vale || WEAPONS[h.weapon].cls !== 'ROGUE' || h.act !== 'idle') return null;
  const go = (x: number, y: number): Intent => { const w = wayTo({ x: h.x, y: h.y, radius: HERO.radius, z: h.z }, x, y); return { ...i, ax: 0, ay: 0, mx: w.x - h.x, my: w.y - h.y }; };
  if (h.unseen) {
    // Round it, wide of its front, to its back; close enough there, the brain strikes.
    const bx = tgt.x - tgt.fx * (tgt.radius + 0.6), by = tgt.y - tgt.fy * (tgt.radius + 0.6), behind = ((h.x - tgt.x) * tgt.fx + (h.y - tgt.y) * tgt.fy) / (td || 1) < -0.5;
    if (behind && td < 1.4) return null;
    if (behind || td > 4) return go(bx, by);
    const side = (h.x - tgt.x) * -tgt.fy + (h.y - tgt.y) * tgt.fx >= 0 ? 1 : -1;
    return go(tgt.x - tgt.fy * side * 1.6 - tgt.fx * 0.8, tgt.y + tgt.fx * side * 1.6 - tgt.fy * 0.8);
  }
  if (closing(h, foes, SEE.near) || now > (s.hideTill ?? Infinity)) return (s.hideTill = closing(h, foes, SEE.near) ? undefined : s.hideTill), null;
  const c = coverBy(h, tgt);
  if (!c) return null;
  s.hideTill ??= now + SEE.most;
  return off(c, h) > 0.3 ? go(c.x, c.y) : { ...i, mx: 0, my: 0 };
}
