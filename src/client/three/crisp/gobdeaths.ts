/**
 * How a crisp goblin dies, by the room's own word for it (`e.death`, sim/combat.ts) and what struck it (../../deathways.ts): a
 * line of key poses (deadkeys.ts) for what stays whole, and what comes off and where it is thrown (gobpieces.ts). Figure's
 * space, facing the blow (`way` -1: thrown back along it) or away from it (1: knocked on, onto its face). Down in half a second,
 * hard; a few take longer over it (Kyle, 2026-12-06: "clutch at an arm or drag themselves a little ways").
 */
import type { Enemy } from '../../../sim/types';
import { WEAPONS } from '../../../shared/weapons';
import { AFIRE, AFIRE2, AIR, CLUTCH, CRUSHED, CURLED, DRAG, DRAG2, DRIVEN, HITBACK, HITFACE, HOLED, KNEEL, LEGS, LEGSDOWN, LEGSGIVE, ONBACK, ONFACE, PINNED, PITCHED, SPITTED } from './deadkeys';
import type { End } from './gobgore';
import type { Toss } from './gobpieces';
import type { KP } from './pose';

export type Look = 'halve' | 'behead' | 'opened' | 'through' | 'burn' | 'burst' | 'crush' | 'carried' | 'ice' | 'fall' | 'drop' | 'pinned';
const POINTS = new Set(['spear', 'rapier', 'javelin', 'hook']), SHOTS = new Set(['arrow', 'bolt', 'dart', 'knife', 'shot', 'quarrel']);

/** Its death as drawn, or null for one that leaves nothing here to draw (drowned, eaten, gone to ash, run off). `src`: what the last blow was, `blown`: it came from somewhere. */
export function lookOf(e: Enemy, src = '', blown = true): Look | null {
  if (e.eaten || e.ashed || e.escaped || e.death === 'drown') return null;
  if (e.corpse === 'pinned') return 'pinned';
  if (e.corpse === 'carried') return 'through';
  if (e.death === 'shatter') return 'ice';
  if (e.death === 'burst') return WEAPONS[src as keyof typeof WEAPONS]?.blunt || src === 'slam' ? 'crush' : 'burst';
  if (e.death === 'halve' || e.death === 'behead' || e.death === 'opened' || e.death === 'burn') return e.death;
  return POINTS.has(src) ? 'through' : SHOTS.has(src) ? 'carried' : blown ? 'fall' : 'drop';
}

/** By `t` seconds, at this pose, its hips `z` along: arrived at falling faster all the way ('in'), thrown and slowing ('out') or evenly; `arc` how high it goes over on the way. '*': as it was when it was struck. */
export type Beat = [t: number, p: KP | '*', z?: number, ease?: 'in' | 'out', arc?: number];
/** A goblin's end: its beats, its top half's own if it is in two, and when all of it is still. */
export interface Course { body: Beat[]; top?: Beat[]; still: number; /** How far round it goes on the way down. */ turn: number }

const land = (hit: KP, lie: KP, t: number, z: number, far: number): Beat[] => [[t, hit, z, 'in'], [t + 0.05, hit, z + far * 0.06, 'out', 0.045], [t + 0.12, lie, z + far * 0.1, 'in']];
const beats = (far: number, way: number, up = 0.1): Beat[] => {
  const z = far * way;
  return way < 0 ? [[0, '*'], [0.11, AIR, z * 0.35, 'out', up], ...land(HITBACK, ONBACK, 0.3 + far * 0.04, z * 0.92, z)] : [[0, '*'], [0.09, PITCHED, z * 0.4, 'out'], ...land(HITFACE, ONFACE, 0.27 + far * 0.04, z * 0.92, z)];
};
const PULLS = [0, 1, 2, 3];

/** `r`: this goblin's own roll, 0 to 3, the same on every screen. `heavy`: a big one goes less far. */
export function endOf(look: Look, way: 1 | -1, r: number, heavy: boolean): Course {
  const k = heavy ? 0.45 : 1, end = (body: Beat[], top?: Beat[]): Course => ({ body, top, still: Math.max(body[body.length - 1][0], top ? top[top.length - 1][0] : 0), turn: look === 'pinned' ? 0 : (r % 2 ? 1 : -1) * (look === 'halve' && r === 1 ? 0.4 : r > 1 ? 1.3 : 1) });
  if (look === 'carried') return end(beats(1.15 * k, way, 0.14 * k));
  if (look === 'fall') return end(beats(0.6 * k, way, 0.05 * k));
  if (look === 'drop') return end([[0, '*'], [0.2, KNEEL, 0, 'in'], [0.42, KNEEL], ...land(HITFACE, ONFACE, 0.66, 0.3, 0.3)]);
  if (look === 'pinned') return end([[0, PINNED], [0.01, PINNED]]);
  if (look === 'through') return end([[0, SPITTED, 0.08 * way], [0.17, SPITTED, 0.3 * way * k, 'out'], [0.32, HOLED, 0.3 * way * k, 'in'], [0.72, HOLED, 0.3 * way * k], [0.92, CURLED, 0.3 * way * k, 'in'], [0.96, CURLED, 0.3 * way * k, 'out', 0.03], [1, CURLED, 0.3 * way * k]]);
  if (look === 'crush') return end([[0, DRIVEN], [0.06, DRIVEN, 0.05 * way], ...land(CRUSHED, CRUSHED, 0.13, 0.16 * way, 0.2 * way)]);
  if (look === 'burn') return end([[0, '*'], [0.1, AFIRE, 0, 'out'], [0.24, AFIRE2, 0.05, 'out'], [0.38, AFIRE, 0.02, 'out'], [0.52, AFIRE2, 0.06, 'out'], [0.72, KNEEL, 0.06, 'in'], [0.9, KNEEL, 0.06], [1.12, CURLED, 0.1, 'in'], [1.16, CURLED, 0.1, 'out', 0.02], [1.2, CURLED, 0.1]]);
  if (look === 'behead') return end(r % 2 ? [[0, '*'], [0.14, LEGS, 0.1 * way, 'out'], [0.36, KNEEL, 0.1 * way, 'in'], [0.5, KNEEL, 0.1 * way], ...land(HITFACE, ONFACE, 0.72, 0.38, 0.3)] : [[0, '*'], [0.2, LEGS, 0.1 * way, 'out'], ...land(HITBACK, ONBACK, 0.52, -0.42, -0.4)]);
  if (look === 'opened') return r === 0 ? end([[0, '*'], [0.22, KNEEL, 0.1 * way, 'in'], [0.36, CLUTCH, 0.1 * way, 'out'], [0.95, CLUTCH, 0.12 * way], [1.4, CLUTCH, 0.1 * way], ...land(HITFACE, ONFACE, 1.62, 0.4, 0.3)]) : end(beats(0.5 * k, way, 0.04));
  if (look === 'halve') {
    const legs: Beat[] = [[0, LEGS], [0.3, LEGS, 0.03 * way], [0.46, LEGSGIVE, 0.03 * way, 'in'], [0.64, LEGSDOWN, 0.03 * way, 'in'], [0.68, LEGSDOWN, 0.03 * way, 'out', 0.025], [0.72, LEGSDOWN, 0.03 * way]];
    if (r !== 1) return end(legs, beats(0.85 * k, way, 0.2));
    // (One in four goes over in front of its own legs and pulls itself on along the ground, three pulls, and is still.)
    return end(legs, [[0, '*'], [0.1, PITCHED, 0.2, 'out', 0.04], [0.3, HITFACE, 0.5, 'in'], [0.5, DRAG, 0.52], ...PULLS.slice(1).map((n): Beat => [0.5 + n * 0.42, n % 2 ? DRAG2 : DRAG, 0.52 + n * 0.17, 'out']), [2.05, ONFACE, 1.05, 'in']]);
  }
  // (Burst, or broken as ice: nothing of it stays whole.)
  return end([[0, '*'], [0.01, '*']]);
}

/** What comes off: its bones, how it is thrown. */
export type Loose = [names: string[], toss: Toss];
const ARM_R = ['uaR', 'faR', 'haR'], ARM_L = ['uaL', 'faL', 'haL'], LEG_R = ['thR', 'snR', 'ftR'], LEG_L = ['thL', 'snL', 'ftL'];
/** Its gear, out of its hands and off its back by itself, thrown `k` as hard as a plain fall throws it. */
function gear(way: number, k: number, armed: boolean): Loose[] {
  return [
    ...(armed ? [[['kn'], { v: [-0.9 * k, 1.7 + 0.7 * k, 0.45 * way * k], turns: 1, axis: [-1, 0.2, 0.3] }] as Loose] : []),
    [['bd'], { v: [0.45 * k, 0.5 + 0.6 * k, 0.35 * way * k], turns: 0, axis: [1, 0, 0], wait: k > 1 ? 0 : 0.05 }],
    [['bw', 'sU', 'sL'], { v: [0.9 * k, 1.3 + 0.6 * k, 0.4 * way * k], turns: 1, axis: [0.3, 1, 0] }],
    [['ar'], { v: [-0.4 * k, 1.8 + 0.6 * k, 0.8 * way * k], turns: 1, axis: [1, 0, 0.4] }],
    [['hn'], { v: [0.8 * k, 1.2 + 0.7 * k, 0.6 * way * k], turns: 1, axis: [0.4, 0.3, 1] }],
    [['of'], { v: [1.0 * k, 1.2 + 0.6 * k, 0.4 * way * k], turns: 1, axis: [0.4, 0.2, -1] }],
    [['sk', 'fg'], { v: [1.1 * k, 0.9 + 0.8 * k, 0.6 * way * k], turns: 0, axis: [0.2, 0, 1], up: [0, 0, 1] }],
  ];
}
export function looseOf(look: Look, way: 1 | -1, r: number, heavy: boolean): Loose[] {
  const s = r % 2 ? 1 : -1, w = way, k = heavy ? 0.7 : 1;
  if (look === 'pinned') return gear(w, 0.3, true);
  if (look === 'behead') return [[['hd'], { v: [0.7 * s, 3.4, 1.7 * w], turns: 1, axis: [w, 0, 0.35 * s], up: [s, 0.25, 0] }], ...gear(w, 0.6, true)];
  if (look === 'opened') return [[[...ARM_R, 'kn'], { v: [-1.5 * k, 2.9 * k, 1.0 * w], turns: 1, axis: [w, 0.4, 0.5] }], ...gear(w, 0.8, false)];
  if (look === 'burst') return [
    [['hd'], { v: [0.8 * s, 4.6, 2.0 * w], turns: 2, axis: [w, 0, 0.4 * s], up: [s, 0.2, 0] }], [['ch'], { v: [0.2 * s, 2.7 * k, 1.5 * w], turns: 1, axis: [w, 0.3, 0] }], [['pel'], { v: [-0.3 * s, 1.7, 0.5 * w], turns: 1, axis: [w, 0, 0.6] }],
    [ARM_R, { v: [-2.3, 3.6, 1.1 * w], turns: 1, axis: [w, 0.4, 0.8] }], [ARM_L, { v: [2.2, 3.2, 1.4 * w], turns: 1, axis: [w, -0.4, -0.8] }], [LEG_R, { v: [-1.5, 2.1, 0.7 * w], turns: 1, axis: [0.6, 0, 1] }], [LEG_L, { v: [1.4, 2.5, 0.4 * w], turns: 1, axis: [0.6, 0, -1] }], ...gear(w, 1.7, true)];
  // (Ice does not fly: it drops where it stood, and what it was slides a little.)
  if (look === 'ice') return [
    [['hd'], { v: [0.3 * s, 0.7, 0.9 * w], turns: 0, axis: [w, 0, 0.5], up: [s, 0.25, 0] }], [['ch'], { v: [0.1, 0.2, 0.6 * w], turns: 0, axis: [w, 0, 0] }], [['pel'], { v: [0, 0.1, 0.15 * w], turns: 0, wait: 0.08 }],
    [['uaR'], { v: [-0.7, 0.6, 0.4 * w], turns: 0 }], [['faR', 'haR'], { v: [-1.3, 0.9, 0.2 * w], turns: 1 }], [['uaL'], { v: [0.7, 0.5, 0.5 * w], turns: 0 }], [['faL', 'haL'], { v: [1.2, 0.8, 0.9 * w], turns: 1 }],
    [['thR'], { v: [-0.4, 0.3, 0.1 * w], turns: 0, wait: 0.1 }], [['snR', 'ftR'], { v: [-0.5, 0, -0.3 * w], turns: 0, wait: 0.16 }], [['thL'], { v: [0.5, 0.3, 0.2 * w], turns: 0, wait: 0.1 }], [['snL', 'ftL'], { v: [0.6, 0, 0.5 * w], turns: 0, wait: 0.16 }], ...gear(w, 0.7, true)];
  return gear(w, look === 'carried' ? 1.3 : look === 'crush' ? 1.2 : 0.7, true);
}
/** Which raw ends show (gobgore.ts); the chest's has the wound in it, so it is in all of them that bleed. */
const ALL: End[] = ['head', 'chest', 'hips', 'armR', 'armL', 'legR', 'legL'], CHEST: End[] = ['chest'];
export const ENDS_OF: Record<Look, End[]> = { halve: ['chest', 'hips'], behead: ['head', 'chest'], opened: ['chest', 'armR'], burst: ALL, ice: ALL, crush: CHEST, through: CHEST, carried: CHEST, fall: CHEST, pinned: CHEST, drop: [], burn: [] };
/** Come apart altogether: its rags have no body to lie over. */
export const APART = new Set<Look>(['burst', 'ice']);
