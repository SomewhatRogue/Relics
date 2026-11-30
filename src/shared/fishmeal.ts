/**
 * A fish from the millpond, kept for the road (Kyle, 2026-11-29: "fishing is unpaid but maybe gives you a damage or
 * health or stamina bonus depending on the fish, and the amount of buff and duration in missions depends on size.
 * Only one active at once"). The kind says what it gives: the hunters (pike, perch) a harder blow, the big slow
 * fish (carp, tench, bream) more health, the quick small ones (roach, rudd) and the eel more breath. How big it is for
 * its kind says how much, and for how many jobs it lasts (one to three). One meal at a time: keeping another puts the
 * last one back.
 *
 * Kept on the save (`Profile.meal`), sent on the player's input (`Intent.meal`, as the Deep's marks are) and taken on
 * by their hero for the job (`Hero.meal`, sim/fishmeal.ts), where gearstats.ts adds it in. A job's start spends one.
 */
import { SPECIES, speciesOf, type FishId } from './fishtune.js';

export type MealStat = 'damage' | 'health' | 'breath';
export const MEAL_STAT: Record<FishId, MealStat> = { pike: 'damage', perch: 'damage', carp: 'health', tench: 'health', bream: 'health', roach: 'breath', rudd: 'breath', eel: 'breath' };
/** The least and most each gives (damage and breath as shares, health in points), from a tiddler to the biggest. */
export const MEAL_RANGE: Record<MealStat, [number, number]> = { damage: [0.04, 0.12], health: [8, 30], breath: [0.08, 0.25] };

/** Saved: the fish kept, its weight (oz), and the jobs it still has in it. */
export interface Meal { fish: FishId; oz: number; left: number }
/** On the hero in the room: what it was and how big. */
export interface HeroMeal { fish: FishId; oz: number }

/** How big it is for its kind, 0 to 1. */
const sizeOf = (fish: FishId, oz: number) => {
  const s = speciesOf(fish);
  return Math.max(0, Math.min(1, (oz - s.min) / Math.max(1, s.max - s.min)));
};
/** What it gives: the stat and how much. */
export function mealGives(m: HeroMeal): { stat: MealStat; v: number } {
  const stat = MEAL_STAT[m.fish] ?? 'breath', [lo, hi] = MEAL_RANGE[stat], k = sizeOf(m.fish, m.oz), v = lo + (hi - lo) * k;
  return { stat, v: stat === 'health' ? Math.round(v) : Math.round(v * 100) / 100 };
}
/** How many jobs it lasts: one, two for a good one, three for one near the biggest of its kind. */
export const mealJobs = (fish: FishId, oz: number) => (sizeOf(fish, oz) < 0.34 ? 1 : sizeOf(fish, oz) < 0.7 ? 2 : 3);
export const newMeal = (fish: FishId, oz: number): Meal => ({ fish, oz, left: mealJobs(fish, oz) });

/** A save's kept fish, whatever it says: a known kind, a sound weight, one to three jobs; else none. */
export function fitMeal(raw: unknown): Meal | undefined {
  const r = raw as Partial<Meal> | null, h = unpackMeal(r && typeof r === 'object' ? `${r.fish}:${Math.round(Number(r.oz))}` : null);
  const left = Math.round(Number((r as Meal | null)?.left));
  return h && left >= 1 && left <= 3 ? { ...h, left } : undefined;
}

/** On the wire and back: "pike:120". Anything else heard is nothing. */
export const packMeal = (m: HeroMeal | null | undefined) => (m ? `${m.fish}:${Math.round(m.oz)}` : '');
export function unpackMeal(s: unknown): HeroMeal | null {
  const r = typeof s === 'string' ? /^([a-z]{3,6}):(\d{1,4})$/.exec(s) : null;
  if (!r || !SPECIES.some((x) => x.id === r[1])) return null;
  return { fish: r[1] as FishId, oz: Math.min(speciesOf(r[1] as FishId).max, Number(r[2])) };
}
