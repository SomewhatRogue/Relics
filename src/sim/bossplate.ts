/**
 * The boss plate, as data (client/bossplate.ts draws it into the HUD's #boss): a boss of the kit's name,
 * a health bar for each of it (the Doorkeepers: one each, their names under them), its POISE under each,
 * and pips for its phases (lit for each still to fight through; the Doorkeepers three: the first half, the
 * second, the one left alone). The Doorkeepers' comes up as their doors come down (the entrance, sim/doorteeth.ts). Hempen: its own name, one bar, two pips
 * (its two phases), shown once you're near (an expedition's `near`). Any other named goblin: its name and
 * its bar, as before. A champion (shared/champions.ts): its name, its one line, one bar, a smaller plate. Read from the room's goblins only, so a friend's screen shows the same plate.
 */
import { DOOR_NAMES } from '../shared/bosswords';
import { CHAMP_WORDS } from '../shared/championwords';
import { DOORKEEPERS } from '../shared/tuning';
import { isDead } from './damage';
import type { Enemy } from './types';

export interface PlateBar { name: string; hp: number; max: number; poise: number; poiseMax: number; dead: boolean; staggered: boolean }
export interface Plate { name: string; bars: PlateBar[]; pips: number; lit: number; /** A champion's (shared/champions.ts): a smaller plate, and the line under its name. */ small?: boolean; line?: string }

/** The plate for this room (`near`: which named goblins show; an expedition's only once you're near). */
export function plateOf(enemies: Enemy[], now: number, near: (e: Enemy) => boolean = () => true): Plate | null {
  const kit = enemies.filter((e) => e.boss && (e.boss.who !== 'hempen' || near(e)));
  if (kit.length) {
    if (kit.every(isDead)) return null;
    // The pair sat down, or still getting up: no plate until the doors come down.
    const pair = kit.filter((e) => e.boss!.who === 'latch' || e.boss!.who === 'hasp'), lull = DOORKEEPERS.enter.time - DOORKEEPERS.enter.slam;
    if (pair.length && pair.every((e) => e.alert === false || (e.boss!.enterUntil ?? -9) - lull > now)) return null;
    // (A boss alone, Hempen or the Haulier: its own name on the plate, one bar.)
    const solo = (e: Enemy) => e.boss!.who === 'hempen' || e.boss!.who === 'haulier' || e.boss!.who === 'listener' || e.boss!.who === 'leechman', lone = kit.length === 1 && solo(kit[0]), phase = Math.max(...kit.map((e) => e.boss!.phase)), pips = pair.length > 1 ? 3 : lone || kit.length > 1 ? 2 : 1;
    const bars = kit.map((e) => ({ name: lone || solo(e) ? '' : DOOR_NAMES[e.boss!.who as 'latch' | 'hasp'], hp: Math.max(0, e.hp), max: e.maxHp, poise: e.boss!.poise, poiseMax: e.boss!.poiseMax, dead: isDead(e), staggered: e.boss!.stagUntil > now }));
    return { name: lone ? kit[0].name ?? '' : DOOR_NAMES.plate, bars, pips, lit: pips === 3 ? (phase === 2 ? 1 : pair.some((e) => e.boss!.half) ? 2 : 3) : pips - (phase - 1) };
  }
  // A champion (sim/champion.ts): its own small plate, from the moment it is in.
  const c = enemies.find((x) => x.champ && !isDead(x));
  if (c) return { name: CHAMP_WORDS[c.champ!.id].name, line: CHAMP_WORDS[c.champ!.id].line, small: true, bars: [{ name: '', hp: Math.max(0, c.hp), max: c.maxHp, poise: 0, poiseMax: 0, dead: false, staggered: false }], pips: 0, lit: 0 };
  const e = enemies.find((x) => x.name && !isDead(x) && near(x));
  return e ? { name: e.name!, bars: [{ name: '', hp: Math.max(0, e.hp), max: e.maxHp, poise: 0, poiseMax: 0, dead: false, staggered: false }], pips: 0, lit: 0 } : null;
}
