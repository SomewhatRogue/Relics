/**
 * Champions (docs/design/teeth.md slice 3; Kyle, 2026-12-08: "what happened to raids (mini bosses and stronger
 * elite enemies)"). The last room of every medium and long board job that has no boss of its own keeps one: a named
 * BIG ONE (shared/threat.ts BIG: a brute or an ironhide grown big) with two elite affixes and ONE signature move
 * taken from a meaty sort's own rules, its floor and its wind-up that sort's own (shared/meaty.ts, meaty2.ts):
 * - `flail`: the Swingle's ring round itself, then it reels (the punish);
 * - `leap`: the Pouncer's leap onto where you stood, then stuck where it lands (the punish);
 * - `lane`: the Forker's jab, a red lane from a long way off that shoves you back;
 * - `keg`: the Kegman's keg, lit each time it has lost `keg.at` of its health (`keg.kegs` of them): it stands
 *   hissing and bursts, itself and its own in the circle; and one more as it dies.
 * More than an elite, less than a boss: `hp` butchers' health alone, tougher a player as a named one is (PARTY.boss).
 * (Three to four butchers' was the first number: self-play had a starter Warrior at it 80 to 100 s and losing; at two
 * it stands 35 to 60 s against a Warrior and a job is under a quarter longer. docs/design/teeth.md slice 3.)
 * Which one is the job's seed's, so a party and a handed-on job meet the same. It is not in the room at first: it
 * comes in by the way home when a hero is within `enter.near` of that way, the job's objective is done, or nothing
 * else in the room is left standing: a call (`enter.call` s, the way it comes by shown), then it is in and holds
 * `enter.beat` s before it moves. The way home stays shut while it stands. Killed, it leaves a chest: a piece a hero,
 * rolled as a butcher's and never plain (FINE mostly, FORGED about one in five), and `chest.gold` copper in the pot;
 * it drops no piece of its own. Numbers only: the rules are sim/champion.ts (its coming, its chest), sim/champmove.ts
 * (its move) and shared/encounter.ts (its room lays fewer small ones to pay for it); the words
 * shared/championwords.ts; the drawing client/champdraw.ts.
 */
import { ELITE, eliteThreat, type Affix } from './elites.js';
import type { Job } from './jobs.js';
import { Rng } from './rng.js';
import { THREAT } from './threat.js';

export type ChampId = 'flail' | 'leap' | 'lane' | 'keg';
export interface Champ { id: ChampId; body: 'heavy' | 'ironhide'; affixes: [Affix, Affix] }

/** The pool. (An ironhide is plated already, so its two are others; the keg's own burst stands in for oil and embers.) */
export const CHAMPIONS: Champ[] = [
  { id: 'flail', body: 'heavy', affixes: ['plated', 'horn'] },
  { id: 'leap', body: 'heavy', affixes: ['quick', 'ember'] },
  { id: 'lane', body: 'ironhide', affixes: ['quick', 'horn'] },
  { id: 'keg', body: 'heavy', affixes: ['plated', 'quick'] },
];

export const CHAMPION = {
  /** Switch them off (no job keeps one): the pins' switch-off check. */
  on: true,
  /** Its health in butchers' (shared/tuning.ts BUTCHER.hp), alone. */
  hp: 2,
  /** Drawn `size` times the BIG ONE it is (about a butcher's height); its body in the room only `girth` times, so it
   *  still fits every way a BIG ONE walks (at a butcher's girth self-play had one stuck at its way in for ten minutes). */
  size: 1.4,
  girth: 1.15,
  enter: { near: 6.5, call: 1.2, beat: 0.9, inside: 1.8 },
  /** No blow laid on it for this long once it is in, and the way home opens without it (a champion out of reach never shuts a job). */
  wait: 45,
  /** The Swingle's spin: from this near, this often, the ring this much wider than a Swingle's (its body is). */
  flail: { from: 2.4, every: 5, wider: 0.3 },
  /** The Pouncer's leap: from between these, this often, the circle this much wider. */
  leap: { near: 2.8, from: 6.5, every: 5.5, wider: 0.3 },
  /** The Forker's jab: from between these, this often, the lane this much longer. */
  lane: { inner: 1.6, reach: 4.4, every: 3.2, longer: 1.1 },
  /** The Kegman's keg: one lit each time it has lost this share of its health; `rest` s before the next can be. */
  keg: { at: 0.34, kegs: 2, rest: 4 },
  /** Its room keeps at least this much threat of small ones, whatever the champion costs. */
  court: 2.5,
  chest: { armor: 0.5, gold: [30, 50] as [number, number] },
  /** Its own pack in the room (it wakes nobody and nobody wakes it). */
  pack: 98,
};

/** A job that keeps one: a medium or long board job with no boss of its own (not a hunt, the story, a deep dive, a Deep floor, an arena, a hero's own quest). */
export const hasChampion = (job: Job) =>
  CHAMPION.on && (job.layout ?? 0) >= 3 && job.rooms >= 3 && (job.size === 'medium' || job.size === 'long') && (job.objective === 'rescue' || job.objective === 'larder' || job.objective === 'burn') &&
  !job.boss && !job.deep && !job.floor && !job.arena && !job.instance && !job.exped && !job.land && !job.zone && !job.quest;

/** The job's champion (the same for everyone who takes the job), or null. */
export function championOf(job: Job): Champ | null {
  return hasChampion(job) ? new Rng(job.seed * 733 + 41).pick(CHAMPIONS) : null;
}

/** The room of the job it comes into (the last), or -1. */
export const championRoom = (job: Job) => (hasChampion(job) ? job.rooms - 1 : -1);

/** Where it comes in: `enter.inside` tiles in from the middle of the way home (a room with none: the middle of its far wall). */
export function champDoor(map: { w: number; h: number; exit?: { x: number; y: number; w: number; h: number } | null }): { x: number; y: number } {
  const e = map.exit, x = e ? e.x + e.w / 2 : map.w / 2, y = e ? e.y + e.h / 2 : 1, dx = map.w / 2 - x, dy = map.h / 2 - y, l = Math.hypot(dx, dy) || 1, k = CHAMPION.enter.inside;
  // (Straight in from whichever wall the way is in.)
  const side = e && Math.min(x, map.w - x) < Math.min(y, map.h - y);
  return { x: +(side ? x + Math.sign(dx) * k : x + (dx / l) * 0.2).toFixed(2), y: +(side ? y + (dy / l) * 0.2 : Math.max(2.2, y + Math.sign(dy) * k)).toFixed(2) };
}

/** What it costs its room (shared/threat.ts): a BIG ONE of its body, as an elite with its two affixes. */
export const championThreat = (c: Champ) => eliteThreat(THREAT.meaty * THREAT.big, c.affixes);
/** What its room has left for everyone else, of `budget`. */
export const courtBudget = (budget: number, c: Champ) => Math.max(CHAMPION.court, budget - championThreat(c));
/** (Its horn's small ones are paid for in its price: ELITE.horn.call of them.) */
export const championCalls = (c: Champ) => (c.affixes.includes('horn') ? ELITE.horn.call : 0);
