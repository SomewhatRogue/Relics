/**
 * Where the valley's three ways of fighting on open ground (shared/vale/foes.ts) plug into the fight: before the goblins move, each
 * one's turn, and after. Only on a map of the valley, and only for a goblin that has the part (`role`), or one in a runner's way.
 */
import { currentMap } from '../shared/arena';
import type { Rng } from '../shared/rng';
import { ARCHER, FROST } from '../shared/tuning';
import { bowing } from '../shared/vale/reach';
import { reachFor } from '../shared/sky';
import { noteRuns, spearDown, standAside, stepRunner } from './spearrun';
import { calling } from './hornstate';
import { stepBlower, stepHorns } from './valehorn';
import { stepLines, stepRank } from './valeline';
import type { Enemy, FightEvent, Hero } from './types';

/** Something a hero should know of even with it off the screen: a run coming, or a horn going up. (For the marks at the screen's edge.) */
export const warnsOf = (e: Enemy, now: number): 'run' | 'horn' | null => (spearDown(e) ? 'run' : e.role === 'blower' && calling(e, now) ? 'horn' : null);

export function beforeOpen(enemies: Enemy[], heroes: Hero[], rng: Rng, now: number, dt: number, ev: FightEvent[]): void {
  if (currentMap().vale) noteRuns(enemies), stepLines(enemies, heroes, rng, now, dt, ev);
}
/** `all`: the ones dozing too (a camp called is mostly far off). */
export function afterOpen(enemies: Enemy[], all: Enemy[], now: number, ev: FightEvent[]): void {
  if (currentMap().vale) stepHorns(enemies, all, now, ev);
}

/** The turn of one with a part, or of anyone in a runner's way (true: taken), once it is awake and has someone to go for, `d` off. `all`: every goblin of the room, dozing or not. */
export function openTurn(e: Enemy, t: Hero, d: number, heroes: Hero[], others: Enemy[], all: Enemy[], now: number, dt: number, ev: FightEvent[]): boolean {
  if (e.role === 'runner') return stepRunner(e, t, d, others, now, dt, ev);
  if (e.role === 'blower') return stepBlower(e, heroes, all, e.chillUntil > now ? FROST.slow : 1, now, dt, ev);
  if (e.role !== 'rank' && e.role !== 'rankbow') return standAside(e, d, dt);
  const m = currentMap();
  return stepRank(e, t, d, ARCHER.reach * bowing(m) * reachFor(m.theme), dt, ev);
}
