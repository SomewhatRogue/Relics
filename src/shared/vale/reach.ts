/**
 * How far things reach in the valley (docs/design/reach.md; Kyle, 2026-12-24: "distance of attacks will become more
 * important... a good tradeoff by weapon type"). From behind your hero you see forty tiles, so a bow that stops at fifteen
 * reads as broken, and a goblin that notices you at six as blind. Everything here is only on a map of the valley; the old
 * maps keep their numbers. Each way of fighting at range is best somewhere and worse somewhere else. Pure.
 */
import type { GameMap } from '../arena.js';
import type { WeaponId } from '../weapons.js';

/** `reach`: times the weapon's own. `near`, `far`: how hard it lands (times its damage) up to `at` tiles off, and at the end of its reach, evenly between. */
export interface Reach { reach: number; at: number; near: number; far: number }
export const REACH: Partial<Record<WeaponId, Reach>> = {
  // The longest and the slowest: poor up close, better the further it flies.
  longbow: { reach: 1.75, at: 5, near: 0.65, far: 1.2 },
  // Quick and on the move: full in the middle ground, spent at the end of it.
  shortbow: { reach: 1.45, at: 8, near: 1, far: 0.6 },
  // The same at any distance, once every winding.
  crossbow: { reach: 1.55, at: 0, near: 1, far: 1 },
  // A Mage's wand is for the middle; the staff throws further, the same the whole way, and slowly.
  wand: { reach: 1.35, at: 8, near: 1, far: 0.9 },
  staff: { reach: 1.6, at: 0, near: 1, far: 1 },
  daggers: { reach: 1.25, at: 4, near: 1, far: 0.7 },
  mace: { reach: 1.5, at: 0, near: 1, far: 1 },
};
const SAME: Reach = { reach: 1, at: 0, near: 1, far: 1 };
export const reachOf = (m: Pick<GameMap, 'vale'>, w: WeaponId): Reach => (m.vale ? REACH[w] ?? SAME : SAME);

/** The hungry's side of it: how far they see and hear (times ALERT's), how far their bows go, how hard they run at whoever they are after while still `from` tiles off, and how far to the side they swing as they do (a share of the way) and how often. */
export const THEIRS = { see: 2, hear: 1.5, bow: 1.6, run: 1.9, from: 8, weave: 0.7, turns: 2.6 };
export const seeing = (m: Pick<GameMap, 'vale'>): number => (m.vale ? THEIRS.see : 1);
export const hearing = (m: Pick<GameMap, 'vale'>): number => (m.vale ? THEIRS.hear : 1);
export const bowing = (m: Pick<GameMap, 'vale'>): number => (m.vale ? THEIRS.bow : 1);
/** Their pace with this far still to come: flat out over open ground, then the pace the fight is balanced at. */
export const running = (m: Pick<GameMap, 'vale'>, d: number): number => (m.vale && d > THEIRS.from ? THEIRS.run : 1);
/** Awake this near a hero, dozing past the other: far enough that nobody shoots a statue. */
export const VALE_WAKE = { wake: 36, doze: 42 };
