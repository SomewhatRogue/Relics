/**
 * What one friend's screen needs of a big room (an expedition, the load test): every hero always (names
 * over heads, the party's health, the map screen's friends), and everything else only within `radius`
 * tiles of that friend's hero; the buildings too (by their place in the map's list, `b<i>`, since the
 * friend built the same map from its seed and only needs what changed near them); the same for the
 * events, but for those everyone hears (an expedition's horn, a friend down). Each friend has their own
 * Encoder (snap.ts), so a goblin far off costs them nothing, and one leaving their ring is dropped.
 *
 * Quiet clocks: a goblin's `cooldown` is never drawn, so it isn't sent; its `actT` ticks every tick, so
 * it goes as `a0`, the room time its act began, which only changes when the act does (the friend works
 * actT out as t - a0: `loud`). Measured, these two were half of every patch (DECISIONS 2026-11-03).
 * A blow in progress (`attack`) the same: its own clock `t` ticked every tick, and the whole blow (some
 * twenty fields) went again in every patch for every goblin swinging; it goes with `t0`, when it began,
 * instead. Measured with 40 to 60 goblins on a party, the blow alone was 56 to 61% of every patch
 * (scripts/bigmap/swarm.ts, DECISIONS 2026-11-05), and of the blow only what's drawn goes (its damage,
 * knockback, recovery, target and `done` are the leader's). Facing and knockback go to a tenth (and a
 * knockback under 1, the long tail of a slide, as none): they're drawn, never judged here.
 */
import { LONG_DRAW } from '../shared/tuning';
import { sighted } from '../sim/longdraw';
import type { ArenaRoom } from '../sim/room';
import type { FightEvent } from '../sim/types';
import { stateOf } from './snap';

export const INTEREST = { radius: 20, blocks: 26, hear: 30 };
/** How far off a friend is told of things: in the valley as far as the low view draws a figure and a little over (three/lowcam3d.ts farHidden, 46), else today's ring. (Far goblins doze, so what is added is mostly said once.) Further while it is a Ranger looking down a long draw (sim/longdraw.ts). */
export const ringOf = (room: ArenaRoom, id = ''): number => (!room.map.vale ? INTEREST.radius : room.heroes.some((h) => h.id === id && (sighted(h) || (h.farUntil ?? -9) > room.time)) ? LONG_DRAW.wake : 50);
type State = ReturnType<typeof stateOf>;
type Ent = Record<string, unknown>;
/** Events every friend gets, wherever they happened. */
const EVERYONE = new Set(['exped', 'down', 'pickedup', 'gotup', 'raising', 'rising', 'risebroke', 'risen', 'grudge', 'dread', 'lootroll', 'raid']);

const near = (e: Ent, x: number, y: number, r2: number) => {
  if (typeof e.x !== 'number' || typeof e.y !== 'number') return true;
  const dx = e.x - x, dy = e.y - y;
  return dx * dx + dy * dy <= r2;
};

/** A big room: one with far goblins dozing (a friend there gets only what's near them). */
export const isBig = (room: ArenaRoom) => room.sleepFar;

/** The room as friend `id` needs it: the party, and what's near them. */
export function stateFor(room: ArenaRoom, id: string, radius = ringOf(room, id)): State {
  return ringFor(room, stateOf(room), id, radius, (b, i) => ({ ...b, id: 'b' + i }));
}

/**
 * stateFor over `all` (the room's collections, its goblins perhaps already quiet: quiet keeps where they
 * stand), each nearby building as `block` makes it (so one send can make each once for every friend).
 */
export function ringFor(room: ArenaRoom, all: State, id: string, radius: number, block: (b: Ent, i: number) => Ent): State {
  const h = room.heroes.find((x) => x.id === id);
  if (!h) return all;
  const r2 = radius * radius, b2 = INTEREST.blocks * INTEREST.blocks, out = {} as Record<string, Ent[]>;
  for (const [c, list] of Object.entries(all)) {
    // (The party, and every boss-loot roll wherever it is: everyone in the group is asked: sim/lootroll.ts.)
    if (c === 'heroes' || c === 'rolls') out[c] = list;
    else if (c === 'blocks') {
      const got: Ent[] = [];
      list.forEach((b, i) => {
        const x = (b.x as number) + (b.w as number) / 2 - h.x, y = (b.y as number) + (b.h as number) / 2 - h.y;
        if (x * x + y * y <= b2) got.push(block(b, i));
      });
      out[c] = got;
    } else out[c] = (list ?? []).filter((e) => near(e, h.x, h.y, r2));
  }
  return out as State;
}

const tenth = (v: unknown) => (typeof v === 'number' ? Math.round(v * 10) / 10 : v);
/** Knockback: a tenth, and nothing under 1 (a slide's dust and a tumble look at 1.5 and up: dust.ts, foepose.ts). */
const shove = (v: unknown) => (typeof v === 'number' && Math.abs(v) < 1 ? 0 : tenth(v));
const when = (t: number, ago: number) => Math.round((t - ago) * 30) / 30;

/** What of a goblin stays with the leader, and what of its blow (see quietOne). */
const KEEP = new Set(['cooldown', 'home', 'smokedUntil', 'actT', 'attack']);
const BLOW = new Set(['t', 'dmg', 'knock', 'recover', 'aimed', 'missed', 'hit', 'done', 'seenX', 'seenY']);
/** `e` without the fields in `drop`, in its own order. */
function without(e: Ent, drop: Set<string>): Ent {
  const out: Ent = {};
  for (const k of Object.keys(e)) if (!drop.has(k)) out[k] = e[k];
  return out;
}

/** Goblins' clocks as `a0` and their blows' as `t0`, facing and knockback to a tenth (see above). */
export function quiet(s: State, t: number): State {
  return { ...s, enemies: (s.enemies ?? []).map((e) => quietOne(e, t)) };
}

/** Field `k` as `v`: over its own place `at` if it had one, else on the end; the new count. */
function put(keys: string[], vals: unknown[], n: number, at: number, k: string, v: unknown): number {
  if (at >= 0) return (vals[at] = v), n;
  keys[n] = k;
  vals[n] = v;
  return n + 1;
}

/** One goblin as quiet sends it: a new object, the live one untouched. */
export function quietOne(e: Ent, t: number): Ent {
  const keys: string[] = [], vals: unknown[] = [], out: Ent = {};
  const n = quietInto(e, t, keys, vals);
  for (let i = 0; i < n; i++) out[keys[i]] = vals[i];
  return out;
}

/**
 * The fields of quietOne(e, t), in its order, into `keys` and `vals` (their count returned), without
 * making the goblin's copy: the leader's sending reads them straight into its encoder (snap.ts Snaps).
 */
export function quietInto(e: Ent, t: number, keys: string[], vals: unknown[]): number {
  // (Where it was put, `home`, is the room's alone: a patrol moves it as it walks.)
  // (`smokedUntil` is refreshed every tick a goblin stands in smoke, and only the leader's room reads it.)
  let n = 0, a0 = -1, fx = -1, fy = -1, kvx = -1, kvy = -1;
  // (for-in, the fastest way through, for a plain object, as goblins are; anything else by its own keys.)
  const src: Ent = Object.getPrototypeOf(e) === Object.prototype ? e : { ...e };
  for (const k in src) {
    if (KEEP.has(k)) continue;
    if (k === 'a0') a0 = n;
    else if (k === 'fx') fx = n;
    else if (k === 'fy') fy = n;
    else if (k === 'kvx') kvx = n;
    else if (k === 'kvy') kvy = n;
    keys[n] = k;
    vals[n++] = src[k];
  }
  // (As an object written {...rest, a0, fx, ...} would have them: one already there keeps its place and
  // takes the new value, a new one goes on the end.)
  n = put(keys, vals, n, a0, 'a0', when(t, e.actT as number));
  n = put(keys, vals, n, fx, 'fx', tenth(e.fx));
  n = put(keys, vals, n, fy, 'fy', tenth(e.fy));
  n = put(keys, vals, n, kvx, 'kvx', shove(e.kvx));
  n = put(keys, vals, n, kvy, 'kvy', shove(e.kvy));
  const attack = e.attack as (Ent & { t: number }) | null | undefined;
  if (attack !== undefined) {
    keys[n] = 'attack';
    if (!attack) vals[n++] = attack;
    else {
      // (What the blow does when it lands, and to whom, is the leader's alone: never drawn. `done` flips
      // as it lands, which sent the whole blow again: a friend reads t against windup instead.)
      const blow = without(attack, BLOW);
      blow.t0 = when(t, attack.t);
      vals[n++] = blow;
    }
  }
  keys.length = vals.length = n;
  return n;
}

/** A friend's end: each goblin's actT back from its a0, and its blow's clock from its t0. */
export function loud(enemies: Ent[], t: number): void {
  for (const e of enemies) {
    if (typeof e.a0 === 'number') e.actT = Math.max(0, t - e.a0);
    const a = e.attack as (Ent & { t0?: number }) | null | undefined;
    if (a && typeof a.t0 === 'number') a.t = Math.max(0, t - a.t0);
  }
}

/** The events a friend would see or hear: near them (a wider ring, for sounds a little off screen), and the ones everyone hears. */
export function eventsFor(room: ArenaRoom, id: string, ev: FightEvent[], radius = INTEREST.hear): FightEvent[] {
  const h = room.heroes.find((x) => x.id === id);
  if (!h) return ev;
  const r2 = radius * radius;
  return ev.filter((e) => EVERYONE.has(e.k) || near(e as unknown as Ent, h.x, h.y, r2));
}

/** The buildings a friend has: the map's own from the seed, with what the leader said of those near them (by `b<i>`). */
export function mergeBlocks<T>(base: T[], near: Ent[], known: Map<number, T>): T[] {
  for (const b of near) {
    const i = Number(String(b.id).slice(1));
    if (!Number.isInteger(i) || i < 0 || i >= base.length) continue;
    const { id: _id, ...rest } = b;
    known.set(i, rest as T);
  }
  return base.map((b, i) => known.get(i) ?? b);
}
