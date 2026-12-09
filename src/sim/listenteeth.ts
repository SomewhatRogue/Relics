/**
 * THE LISTENER's teeth (docs/plans/bosses.md, the Listener's "Teeth"; numbers shared/listentune.ts LISTENER.teeth),
 * called by its book (sim/listenbook.ts) and its turn (sim/listener.ts). It is blind and hunts by sound, so every
 * tooth is about noise:
 * - the ENTRANCE: woken, it rears up and beats the floor with both fists (the `doorslam`: the shake); nothing lands
 *   either way until it is done;
 * - THE POUNCE: a leap across the cave onto the loudest hero's spot (a striped circle; in the air for the last of
 *   it), then straight into the sweep; a hero kept far off and loud (a bow) draws it;
 * - the CHAIN: a hero who gets out of the sweep (a roll is heard) has a rock thrown at them at once;
 * - phase 2, THE HUSH: on a clock it goes still to listen; whoever is still loud at the end is pounced on, and if
 *   every hero has gone quiet it has lost them;
 * - its FALL: dead, it goes to its knees clutching its ears, then over on its face (the shake again).
 */
import { LISTENER as L } from '../shared/tuning';
import { hearable, loudest, type ListenState } from './listennoise';
import type { ListenMove } from '../shared/listentune';
import type { Enemy, FightEvent, Hero } from './types';

const T = L.teeth;
const far = (e: Enemy, h: Hero) => Math.hypot(h.x - e.x, h.y - e.y);
/** Sweeps whose end has been judged (a rock after it or not). */
const judged = new WeakSet<object>();

/** Woken: it rears up, the fists come down at `enter.slam`; nothing lands till `enter.time`. */
export function listenEnter(st: ListenState, e: Enemy, now: number): void {
  const b = e.boss!;
  b.enterUntil = b.roarUntil = now + T.enter.time;
  b.rotAt = now + T.enter.time;
  st.slamAt = now + T.enter.slam;
  st.farAt = now + T.enter.time;
}

/** The fists on the floor (the entrance), or the body hitting it (the fall), once its moment comes. */
export function listenSlam(st: ListenState, e: Enemy, now: number, ev: FightEvent[]): void {
  if (st.slamAt === undefined || now < st.slamAt) return;
  st.slamAt = undefined;
  ev.push({ k: 'doorslam', x: e.x + e.fx * 0.9, y: e.y + e.fy * 0.9 });
}

/** Dead: the fall's moment set once (its body meets the floor `fall` s on). */
export function listenFall(st: ListenState, e: Enemy, now: number, ev: FightEvent[]): void {
  if (!st.fell) (st.fell = true), (st.slamAt = now + T.fall);
  listenSlam(st, e, now, ev);
}

/** Phase 2 begun: the first hush comes `hush.first` s after the roar. */
export const hushFrom = (st: ListenState, now: number, roar: number) => void (st.hushAt = now + roar + T.hush.first);

/** What it does next in place of its rotation, if anything: the blow it goes straight on to, a hush on its clock, a pounce at a far hero. */
export function teethNext(st: ListenState, e: Enemy, t: Hero, now: number): ListenMove | null {
  const d = far(e, t), reach = L.sweep.range! + 0.5;
  // (A sweep after a pounce at a hero who leapt clear: heard, so a rock instead. A rock after a sweep at one still close: no need.)
  if (st.follow === 'sweep' && d > reach) st.follow = 'rock';
  else if (st.follow === 'rock' && d <= reach) st.follow = undefined;
  if (st.follow) return st.follow;
  if (e.boss!.phase === 2 && now >= st.hushAt) return 'hush';
  if (d >= T.far.from && now - st.farAt >= T.far.wait && now - st.pouncedAt >= T.far.every) return 'pounce';
  return null;
}

/** A blow begun: the far clock starts over; a pounce goes on into the sweep; a hush sets the next. */
export function begun(st: ListenState, move: ListenMove, now: number): void {
  st.farAt = now;
  st.follow = move === 'pounce' ? 'sweep' : undefined;
  if (move === 'pounce') st.pouncedAt = now;
  if (move === 'hush') st.hushAt = now + T.hush.every;
}

/** The hush over: anyone still loud is pounced on at once; all quiet, it has lost them. */
export function hushEnd(st: ListenState, e: Enemy, heroes: Hero[]): void {
  const a = e.attack;
  if (!a || (a.boss as string | undefined) !== 'hush' || a.t + 0.05 < a.windup) return;
  Object.assign(e, { attack: null, act: 'chase', actT: 0 });
  const t = loudest(heroes, st.noise, e), n = t ? st.noise.get(t.id) ?? 0 : 0;
  if (t && hearable(t) && n >= L.noise.wake) (st.follow = 'pounce'), (st.pouncedAt = -99);
}

/** A sweep's blow done: a hero now out of its reach (the roll heard) has a rock thrown at once (its recover cut). */
export function sweepEnd(st: ListenState, e: Enemy, heroes: Hero[]): void {
  const a = e.attack;
  if (!a || (a.boss as string | undefined) !== 'sweep' || judged.has(a) || a.t < a.windup + a.active) return;
  judged.add(a);
  const t = loudest(heroes, st.noise, e);
  if (!t || far(e, t) <= L.sweep.range! + 0.5) return;
  a.recover = Math.min(a.recover, T.chainRecover);
  st.follow = 'rock';
}

/** The pounce in the air (the last `air` s of its wind-up): carried from where it leapt towards where it lands. */
export function pounceFlight(e: Enemy): void {
  const a = e.attack;
  if (!a || (a.boss as string | undefined) !== 'pounce' || a.t < a.windup - T.air || a.t >= a.windup) return;
  const k = Math.min(1, (a.t - (a.windup - T.air)) / T.air);
  Object.assign(e, { x: a.ox + (a.cx - a.ox) * k, y: a.oy + (a.cy - a.oy) * k, kvx: 0, kvy: 0 });
}
