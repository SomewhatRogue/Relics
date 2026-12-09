/**
 * A boss's sure chest (docs/plans/bosses.md "The payoff"; numbers shared/bosstune.ts BOSS.chest): the chained
 * chest in its arena opens at the kill, and every hero in the room gets their own, rolled on their own
 * seed (the chest's and their id): one Forged piece or better (PRE-WAR BOSS.chest.prewar of the time; plate
 * or a weapon). No relic: relics are earned, never rolled (docs/design/relics.md). The gold
 * (BOSS.chest.gold, one pile on the chest's own seed) goes in the party's pot, so each hero is paid it.
 * Hempen's hoard (`sure: 'hempen'`, a named butcher's: HEMPEN_BOSS.chest) rolls higher, its hungry piece
 * among them, no gold. A champion's chest (`sure: 'champion'`, sim/champion.ts) is a grade under a boss's.
 */
import { BOSS, COINS, HEMPEN_BOSS, WEAPONS, rollAny, rollTier, type Item, type Tier } from '../shared/tuning';
import { Rng } from '../shared/rng';
import { CHAMPION } from '../shared/champions';
import { lift } from './loot';
import type { Pickup } from './pickups';
import type { Chest } from './chests';
import type { FightEvent, Hero } from './types';

/** One hero's own stream for chest `seed`. */
export const heroSeed = (seed: number, id: string) => [...id].reduce((a, c) => (Math.imul(a, 31) + c.charCodeAt(0)) >>> 0, (seed * 2654435761) >>> 0) || 1;

/** What a hero finds in it: their piece. */
export function bossRoll(seed: number, h: Pick<Hero, 'id' | 'weapon' | 'found'>, lv = 1, sure?: Chest['sure']): { item: Item } {
  if (sure === 'hempen') return hoardRoll(seed, h, lv);
  if (sure === 'champion') return champRoll(seed, h, lv);
  const c = BOSS.chest, rng = new Rng(heroSeed(seed, h.id)), cls = WEAPONS[h.weapon].cls;
  const tier = rng.next() < c.prewar ? 'tolmouth' : 'forged', slot = rng.next() < c.armor ? 'armor' : 'weapon';
  return { item: lift(rollAny(rng, cls, tier, slot), lv) };
}

/**
 * A champion's chest (shared/champions.ts CHAMPION.chest): a butcher's roll (the game's own tier roll, so the rarity
 * measure counts it: tests/rarity.test.ts), never plain: FINE mostly, FORGED about one in five; plate or a weapon.
 */
function champRoll(seed: number, h: Pick<Hero, 'id' | 'weapon' | 'found'>, lv: number): { item: Item } {
  const c = CHAMPION.chest, rng = new Rng(heroSeed(seed, h.id)), cls = WEAPONS[h.weapon].cls;
  const rolled = rollTier(rng, 'butcher', 0, lv), tier: Tier = rolled === 'plain' ? 'fine' : rolled, slot = rng.next() < c.armor ? 'armor' : 'weapon';
  return { item: lift(rollAny(rng, cls, tier, slot), lv) };
}

/** Hempen's hoard: a named butcher's odds, its own hungry piece among them. */
function hoardRoll(seed: number, h: Pick<Hero, 'id' | 'weapon' | 'found'>, lv: number): { item: Item } {
  const c = HEMPEN_BOSS.chest, rng = new Rng(heroSeed(seed, h.id)), cls = WEAPONS[h.weapon].cls, u = rng.next();
  const bands: [number, Tier][] = [[c.hungry, 'hungry'], [c.turning, 'turning'], [c.touched, 'touched'], [c.prewar, 'tolmouth']];
  let at = 0, tier: Tier = 'forged';
  for (const [p, t] of bands) if (tier === 'forged' && u < (at += p)) tier = t;
  const slot = rng.next() < c.armor ? 'armor' : 'weapon';
  return { item: lift(rollAny(rng, cls, tier, slot, undefined, 'HEMPEN'), lv) };
}

/** The chest's gold (one pile, the party's pot). */
export const bossGold = (seed: number, sure?: Chest['sure']) => {
  const [lo, hi] = sure === 'hempen' ? HEMPEN_BOSS.chest.gold : sure === 'champion' ? CHAMPION.chest.gold : BOSS.chest.gold, rng = new Rng((seed * 7349 + 11) >>> 0 || 1);
  return lo + Math.floor(rng.next() * (hi - lo + 1));
};

/** Rolled as it starts to open (so its light is true), for every hero in the room. */
export function rollBossChest(c: Chest, heroes: Hero[], lv: number): void {
  for (const p of heroes) {
    if (c.rolls[p.id]) continue;
    const r = bossRoll(c.boss!, p, lv, c.sure);
    c.rolls[p.id] = [r.item];
  }
}

/** Open: the pile of gold. */
export function openBossChest(c: Chest, _heroes: Hero[], pickups: Pickup[], id: () => number, _ev: FightEvent[]): void {
  const gold = bossGold(c.boss!, c.sure);
  if (gold > 0) pickups.push({ id: id(), x: c.x + 0.9, y: c.y + 0.6, life: COINS.life, gold });
}
