/**
 * How fast a hero walks, one rule for the room and for a friend's own screen (client/ownwalk.ts walks
 * your hero the moment you press with the same numbers, so it never runs ahead of where the leader's
 * room will put it and gets pulled back). Everything that changes a walk is here: the kit and gear,
 * creeping (a stick pushed less than STEALTH.slow), a block held (the kit's blockSpeed), the shallows
 * (wading), the town's haste, Wall Brandy, the bell's QUICK, a Rogue's vanish, and what the act allows (a charge, a wand's cast walk).
 * An oil slick works on the stick before it gets here (sim/oil.ts slipIntent), the same on both sides.
 */
import { mapHaste, wadeAt } from '../shared/arena';
import { HERO, STOW, STEALTH, STREAM, VANISH, WEAPONS, guardOf } from '../shared/tuning';
import { brandySpeed } from './brandy';
import { quickMult } from './charge';
import { statsOf } from './gearstats';
import { sighted } from './longdraw';
import type { Hero, Intent } from './types';

/** The guard is up this tick: block held, breath left, not winded, and a kit that holds a block. */
export const guardUp = (h: Hero, inp: Intent) => inp.block && h.stamina > 0 && !h.winded && guardOf(WEAPONS[h.weapon]) === 'full';

/**
 * How much of full pace a push of the stick gives (Kyle, 2026-11-29: "pace by stick push"): under STEALTH.slow the
 * creep (stealth reads that too); past it a walk rising to full pace, reached at PACE.full of a push so a thumb at the
 * rim (or a key, always 1) runs flat out.
 */
export const PACE = { from: 0.6, full: 0.92 };
export const pushed = (m: number) => (m < STEALTH.slow ? STEALTH.creep : m >= PACE.full ? 1 : PACE.from + ((1 - PACE.from) * (m - STEALTH.slow)) / (PACE.full - STEALTH.slow));

/**
 * Tiles a second on this stick, `k` the act's own pace (1 walking; the kit's blockSpeed with the guard
 * up; chargeSpeed drawing; a wand's castWalk). Nothing under a twentieth of a push.
 */
export function walkSpeed(h: Hero, inp: Intent, now: number, k = 1): number {
  const m = Math.min(1, Math.hypot(inp.mx, inp.my));
  if (m < 0.05) return 0;
  // (A storm stream at its full build slows you: shared/spellbook.ts STREAM.topWalk.)
  const heavy = h.stream && h.stream.step >= STREAM.steps.length ? STREAM.topWalk : 1;
  // (A wand put away at a sprint, a little quicker: shared/weapons.ts stowHaste.)
  const stowed = WEAPONS[h.weapon].stowHaste && k === 1 && (h.sprintT ?? 0) >= STOW.sprint ? WEAPONS[h.weapon].stowHaste! : 1;
  return stowed * HERO.speed * WEAPONS[h.weapon].speed * statsOf(h).speed * k * heavy * pushed(m) * wadeAt(h.x, h.y) * mapHaste() * brandySpeed(h, now) * quickMult(h, now) * ((h.vanishUntil ?? -9) > now ? VANISH.pace : 1);
}

/** The walking pace of what the hero is doing now (`null`: this act doesn't walk on the stick). */
export function actPace(h: Hero, inp: Intent): number | null {
  const w = WEAPONS[h.weapon];
  if (h.carrying || h.lifting) return null;
  if (h.act === 'idle') return guardUp(h, inp) ? w.blockSpeed : 1;
  if (h.act === 'charge') return sighted(h) ? 0 : w.chargeSpeed;
  if (h.act === 'attack' && !h.heavy && w.castWalk) return w.castWalk;
  return null;
}
