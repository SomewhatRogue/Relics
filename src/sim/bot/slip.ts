/**
 * The self-play bot's dodge with a human's timing (docs/design/teeth.md item 12). A player rolls through a
 * blow near the last moment, not on the frame: each blow gets its own error, seeded from the hero, the one
 * who threw it and when it began, spread about the perfect moment (`sd` s, never past `most`). Early, the
 * roll's safe frames run out before the blow lands; late, it lands first. So the Rogue's and the Ranger's
 * numbers are a person's, not a machine's.
 */
import type { Enemy, EnemyAttack, Hero } from '../types';

export const SLIP = { sd: 0.08, most: 0.2 };

/** A number in [0, 1) from a string (FNV-1a). */
export function hash01(s: string, salt: number): number {
  let x = 2166136261 ^ salt;
  for (let i = 0; i < s.length; i++) x = Math.imul(x ^ s.charCodeAt(i), 16777619);
  x ^= x >>> 15;
  x = Math.imul(x, 2246822519);
  x ^= x >>> 13;
  return (x >>> 0) / 4294967296;
}

/** This blow's timing error for this hero, in seconds (plus: early, minus: late). `k`: the player's scale (sim/bot/react.ts). */
export function slipFor(h: Hero, e: Enemy, a: EnemyAttack, now: number, k = 1): number {
  const key = `${h.id}|${e.id}|${Math.round((now - a.t) * 20)}|${a.kind}`;
  // Near a bell curve: the sum of three evens.
  const n = (hash01(key, 1) + hash01(key, 2) + hash01(key, 3) - 1.5) * 2;
  return Math.max(-SLIP.most * k, Math.min(SLIP.most * k, n * SLIP.sd * k));
}

/** Does a dodger roll now, `left` s before the blow lands, its safe frames `iTo` s long? */
export const rollsNow = (h: Hero, e: Enemy, a: EnemyAttack, left: number, iTo: number, now: number, k = 1) => left < iTo * 0.8 + slipFor(h, e, a, now, k);
