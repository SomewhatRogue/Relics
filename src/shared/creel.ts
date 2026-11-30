/**
 * Fish you keep (Kyle, 2026-11-30: "a way to have the fish in your inventory and be able to put into the bank and you
 * choose when to eat it"): a creel in your pack, bought from Old Pennock ("10s for the first one that holds 3 and 20s for
 * the next that holds 4, etc."), and a cold shelf of their own in the vault under the counting house. Eating one makes it
 * the fish you're carrying for the road (shared/fishmeal.ts: one at a time, so eating swaps out the last, asked first).
 * Pure, for the client and its save.
 */
import { COPPER_PER_SILVER } from './coins.js';
import { newMeal, type Meal } from './fishmeal.js';
import { SPECIES, type FishId } from './fishtune.js';

/** A fish kept: its kind and weight. */
export interface Caught { fish: FishId; oz: number }

/** Pennock's creels, each bigger than the last: how many fish it holds, and its price (copper). */
export const CREELS = [3, 4, 5, 6].map((holds, i) => ({ holds, price: (i + 1) * 10 * COPPER_PER_SILVER }));
/** The vault's fish shelf, how many it holds; and how many you carry with no creel, wrapped in dock leaves in your pack
 *  (Kyle, 2026-11-30: tried to keep one with room in his pack and no creel, and it wouldn't go). */
export const CELLAR = 12;
export const BARE = 1;

/** What it touches of the profile. */
export interface Creeled { gold: number; creel?: number; catch?: Caught[]; cellar?: Caught[]; meal?: Meal }

/** How many fish you can carry: your creel's, or one without. */
export const creelHolds = (p: Pick<Creeled, 'creel'>) => (p.creel ? CREELS[p.creel - 1].holds : BARE);
/** The next creel Pennock sells you, if there's a bigger one. */
export const nextCreel = (p: Creeled) => CREELS[p.creel ?? 0] ?? null;

/** Buy the next creel (the fish in the old one go into the new). */
export function buyCreel(p: Creeled): boolean {
  const c = nextCreel(p);
  if (!c || p.gold < c.price) return false;
  p.gold -= c.price;
  p.creel = (p.creel ?? 0) + 1;
  return true;
}

/** A landed fish into the creel, if there's room. */
export function keepFish(p: Creeled, f: Caught): boolean {
  const c = (p.catch ??= []);
  if (c.length >= creelHolds(p)) return false;
  c.push({ fish: f.fish, oz: f.oz });
  return true;
}

/** Creel to vault shelf, or back. */
export function shelveFish(p: Creeled, i: number): boolean {
  const c = p.catch ?? [], s = (p.cellar ??= []);
  if (!c[i] || s.length >= CELLAR) return false;
  s.push(...c.splice(i, 1));
  return true;
}
export function unshelveFish(p: Creeled, i: number): boolean {
  const c = (p.catch ??= []), s = p.cellar ?? [];
  if (!s[i] || c.length >= creelHolds(p)) return false;
  c.push(...s.splice(i, 1));
  return true;
}

/** Eat a fish from the creel: it's the one you carry for the road now, in place of any other. */
export function eatFish(p: Creeled, i: number): Meal | null {
  const f = p.catch?.[i];
  if (!f) return null;
  p.catch!.splice(i, 1);
  return (p.meal = newMeal(f.fish, f.oz));
}

/** A saved list of fish, kept to real kinds and weights, no more than `max`. */
export function fitCatch(raw: unknown, max: number): Caught[] | undefined {
  if (!Array.isArray(raw)) return undefined;
  const out = raw.filter((f) => f && SPECIES.some((s) => s.id === f.fish) && Number.isFinite(f.oz) && f.oz > 0).slice(0, max).map((f) => ({ fish: f.fish as FishId, oz: Math.min(9999, Math.round(f.oz)) }));
  return out.length ? out : undefined;
}
