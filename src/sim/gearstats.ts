/** What a hero's worn gear adds up to (shared/gear.ts), read wherever the fight uses a number. */
import { streakBonus } from '../shared/streak';
import { HERO, MAGE_PACE, WEAPONS, cutMax, drilled, gearStats, perkFx, type Fx, type GearStats } from '../shared/tuning';
import type { Hero } from './types';
import { markSum } from '../shared/deepmarks';
import { mealGives, packMeal } from '../shared/fishmeal';
import { withBites } from './bites';
import { withVowed } from './vowed';
import { bandOf } from '../shared/corrupt';
import { dimmed, isVowed } from '../shared/vowed';
import type { Item } from '../shared/tuning';
import { WORN_SLOTS } from '../shared/worn';

type Stats = GearStats & { crit: number; fx: Fx };
/** The most each can reach with everything counted; walking at most 35% over the kit's pace. */
const CEILING = { quick: 0.3, draw: 0.5, crit: 0.4, breath: 0.8, focus: 0.5, knock: 0.6, mending: 0.8, reach: 0.3 } as const;
const CEILING_PACE = 1.35;
const cache = new WeakMap<Hero, { key: unknown[]; s: Stats }>();
/** The hero's gear stats; recomputed only when what they wear changes. */
/** Gear and drills together: power, health, speed and wind from the trainer on top of what's worn. */
export function statsOf(h: Hero): Stats {
  const w = h.arms?.[h.weapon], rings = h.rings ?? [], c = cache.get(h), d = h.drills;
  const mk = (h.marks ?? []).join() + packMeal(h.meal), wn = WORN_SLOTS.map((s) => h.worn?.[s] ?? null);
  if (c && c.key[0] === w && c.key[1] === h.armor && c.key[8] === (h.legs ?? null) && c.key[2] === rings[0] && c.key[3] === rings[1] && c.key[4] === d && c.key[5] === (h.perks ?? []).join() && c.key[7] === (h.streakStep ?? 0) && c.key[6] === mk && c.key[9] === bandOf(h.want) && wn.every((x, i) => c.key[10 + i] === x)) return c.s;
  // Vowed pieces worn beside hungry gear go dim: they give nothing (shared/vowed.ts).
  const dim = dimmed(h), lit = (it: Item | null | undefined) => (dim && isVowed(it) ? null : it ?? null);
  const g = gearStats(lit(w) ?? undefined, lit(h.armor), rings.filter((r) => lit(r)), lit(h.legs), WEAPONS[h.weapon]?.cls, wn.filter((x): x is Item => !!lit(x)));
  const fx = perkFx(h.perks);
  const s = { ...g, fx, damage: g.damage + drilled(d, 'power'), health: g.health + drilled(d, 'health'), speed: g.speed * (1 + (WEAPONS[h.weapon]?.cls === 'MAGE' ? 0 : drilled(d, 'speed'))), breath: g.breath + drilled(d, 'wind'), crit: g.crit + drilled(d, 'crit') };
  withKnacks(s, fx);
  withMarks(s, h.marks);
  // A fish kept from the millpond (shared/fishmeal.ts): a harder blow, more health or more breath for the job.
  if (h.meal) {
    const m = mealGives(h.meal);
    s[m.stat] += m.v;
  }
  // The streak's steps on top (shared/streak.ts): for as long as it lasts.
  const sb = streakBonus(h.streakStep ?? 0);
  Object.assign(s, { damage: s.damage + sb.damage, speed: s.speed * (1 + sb.speed), breath: s.breath + sb.breath, crit: s.crit + sb.crit });
  // One ceiling for everything together, drills, knacks and the streak counted (docs/design/modifier-ranges.md):
  // no swing past what a goblin can answer, no endless dodging, no walking away from every fight.
  for (const [k, top] of Object.entries(CEILING) as [keyof typeof CEILING, number][]) s[k] = Math.min(top, s[k]);
  s.speed = Math.min(s.speed, CEILING_PACE);
  // A Mage never more than MAGE_PACE.most faster, from everything together.
  if (WEAPONS[h.weapon]?.cls === 'MAGE') s.speed = Math.min(s.speed, 1 + MAGE_PACE.most);
  // Hungry pieces' bites last, so they take their share of all of it (sim/bites.ts).
  withBites(s, h);
  // VOWED pieces' costs (sim/vowed.ts).
  withVowed(s, h);
  cache.set(h, { key: [w, h.armor, rings[0], rings[1], d, (h.perks ?? []).join(), mk, h.streakStep ?? 0, h.legs ?? null, bandOf(h.want), ...wn], s });
  return s;
}

/** Health from gear on top of the hero's own, less what being raised took this job (sim/raise.ts); keeps the hurt the same when it changes. */
export function refreshHealth(h: Hero): void {
  const max = cutMax(h.baseHp + statsOf(h).health, h.hpCut), lost = h.maxHp - h.hp;
  h.maxHp = max;
  h.hp = Math.max(1, Math.min(max, max - lost));
}

/** Knacks on top (shared/perks.ts): gear-named ones add as gear does; health stays in the hero's own (baseHp). */
function withKnacks(s: GearStats & { crit: number }, f: Fx): void {
  // (A knack's `dodge` is the dodge's wait, not gear's DODGE COST: knacks.ts dodgeWait.)
  for (const k of ['damage', 'quick', 'reach', 'draw', 'knock', 'breath', 'focus', 'mending', 'crit'] as const) s[k] += f[k] ?? 0;
  s.speed *= 1 + (f.foot ?? 0);
  s.taken *= 1 - (f.tough ?? 0);
}

/** The Deep's curses and blessings on top (shared/deepmarks.ts): stacked for the run, never below nothing. */
function withMarks(s: GearStats & { crit: number }, marks: string[] | undefined): void {
  if (!marks?.length) return;
  s.damage += markSum(marks, 'damage');
  s.health += markSum(marks, 'health');
  s.breath += markSum(marks, 'breath');
  s.focus += markSum(marks, 'focus');
  s.speed *= Math.max(0.5, 1 + markSum(marks, 'speed'));
}

/** A hero's knacks, for those that aren't gear numbers (shared/perks.ts names where each is read). */
export const knack = (h: Hero, k: keyof Fx) => statsOf(h).fx[k] ?? 0;

/** The most stamina (MAGIC, FAITH) a hero holds: the hero's own and MAX STAMINA from gear (mods.ts `endure`). */
export const staminaMax = (h: Hero) => HERO.stamina + statsOf(h).endure;
