/**
 * THE LEECHMAN's teeth (docs/plans/bosses.md, the Leechman's "Teeth"; numbers shared/leechtune.ts LEECHMAN.teeth),
 * called by its book (sim/leechbook.ts) and its turn (sim/leechman.ts). The pool is its own, so every tooth is water:
 * - the ENTRANCE: woken, it comes up out of the pool, arms high, and slaps the water (the `doorslam`: the shake);
 *   nothing lands either way until it is done;
 * - THE DIVE: under the water (untouchable, held like a carried goblin) and up beneath a hero: a striped circle on
 *   their spot, a ring of mud round it as it lands, and straight into the WADE. A hero kept far off draws it; in
 *   phase 2 it dives at the furthest hero on a clock. With the shallows drained (the windlass) it can't;
 * - the CHAIN: a hero who got clear of the WADE has THE LINE thrown at once, hauled back into the punish;
 * - its FALL: dead, it sinks into the pool and the water slaps shut over it.
 */
import { BOSS, LEECHMAN as L, TICK } from '../shared/tuning';
import { currentMap } from '../shared/arena';
import type { LeechState } from './leechhook';
import type { Enemy, FightEvent, Hero } from './types';

const T = L.teeth;
const far = (e: Enemy, h: Hero) => Math.hypot(h.x - e.x, h.y - e.y);
/** Blows whose end has been judged (a follow after it or not). */
const judged = new WeakSet<object>();

/** Woken: up out of the pool over `enter.rise`, the slap at `enter.slap`; nothing lands till `enter.time`. */
export function leechEnter(st: LeechState, e: Enemy, now: number): void {
  const b = e.boss!;
  if (st.entered) return;
  st.entered = true;
  b.enterUntil = b.roarUntil = now + T.enter.time;
  b.rotAt = now + T.enter.time;
  st.slapAt = now + T.enter.slap;
  st.farSince = undefined;
}

/** The slap on the water (the entrance), or the pool closing over it (the fall), once its moment comes. */
export function leechSlap(st: LeechState, e: Enemy, now: number, ev: FightEvent[]): void {
  if (st.slapAt === undefined || now < st.slapAt) return;
  st.slapAt = undefined;
  const x = e.x + e.fx * 0.9, y = e.y + e.fy * 0.9;
  ev.push({ k: 'doorslam', x, y }, { k: 'splash', x, y });
}

/** Dead: the fall's moment set once (the water shuts over it `fall` s on). */
export function leechFall(st: LeechState, e: Enemy, now: number, ev: FightEvent[]): void {
  if (!st.fell) (st.fell = true), (st.slapAt = now + T.fall), ev.push({ k: 'splash', x: e.x, y: e.y, under: true });
  leechSlap(st, e, now, ev);
}

/** For a test of its old moves: no entrance, and no dive at a far hero (phase 2's clock still runs). */
export const toothless = (st: LeechState) => void Object.assign(st, { entered: true, divedAt: Infinity });

/** Phase 2 begun: the first dive `first` s after the roar. */
export const diveFrom = (st: LeechState, now: number) => void (st.diveAt = now + BOSS.roar + T.first);

/** What it does next in place of its rotation, if anything: the blow it goes straight on to, or a dive at a far hero. */
export function teethNext(st: LeechState, e: Enemy, t: Hero, live: Hero[], now: number): { move: 'dive' | 'line' | 'wade'; t: Hero } | null {
  const dry = !!currentMap().drained;
  if (st.follow && (now - st.followAt > 2.5 || (dry && st.follow === 'line'))) st.follow = undefined;
  if (st.follow) return { move: st.follow, t };
  const d = far(e, t);
  st.farSince = d >= T.far.from ? st.farSince ?? now : undefined;
  if (dry) return null;
  if (e.boss!.phase === 2 && now >= st.diveAt) {
    const f = live.reduce((a, b) => (far(e, b) > far(e, a) ? b : a), t);
    if (far(e, f) >= 2.5) return { move: 'dive', t: f };
    st.diveAt = now + 1.5;
  }
  if (st.farSince !== undefined && now - st.farSince >= T.far.wait && now - st.divedAt >= T.far.every) return { move: 'dive', t };
  return null;
}

/** A blow begun: a dive goes under (held like a carried goblin, the room no longer steps it) and sets the clocks; a follow is spent. */
export function teethBegun(st: LeechState, e: Enemy, move: string, now: number): void {
  if (move === st.follow) st.follow = undefined;
  if (move !== 'dive') return;
  st.divedAt = now;
  st.farSince = undefined;
  if (e.boss!.phase === 2) st.diveAt = now + T.every;
  e.act = 'carried';
  e.boss!.under = true;
}

/** Under the water: the book runs the dive's clock; it sinks where it stood, crosses under, and is out to land as the wind-up ends. */
export function diveStep(e: Enemy, ev: FightEvent[]): void {
  const a = e.attack, b = e.boss!;
  if (!b.under) return;
  if (!a || (a.boss as string | undefined) !== 'dive') return void ((b.under = false), e.act === 'carried' && (e.act = 'chase'));
  a.t += TICK;
  const k = Math.min(1, Math.max(0, (a.t - T.sink) / Math.max(0.1, a.windup - T.rise - T.sink)));
  Object.assign(e, { x: a.ox + (a.cx - a.ox) * k, y: a.oy + (a.cy - a.oy) * k, kvx: 0, kvy: 0 });
  if (a.t + TICK * 1.5 < a.windup) return;
  Object.assign(e, { act: 'attack', x: a.cx, y: a.cy });
  b.under = false;
  ev.push({ k: 'splash', x: a.cx, y: a.cy, fish: true });
}

/** A dive landed: a ring of mud round it, and the WADE next. A wade done: a hero now clear of it has THE LINE next. */
export function teethJudge(st: LeechState, e: Enemy, heroes: Hero[], now: number, ev: FightEvent[]): void {
  const a = e.attack, move = a?.boss as string | undefined;
  if (!a || (move !== 'dive' && move !== 'wade') || judged.has(a) || a.t < a.windup + a.active) return;
  judged.add(a);
  if (move === 'dive') {
    const m = currentMap(), R = T.ring;
    m.mud ??= [];
    for (let i = 0; i < R.n; i++) {
      const an = (i / R.n) * Math.PI * 2, x = a.cx + Math.cos(an) * R.at, y = a.cy + Math.sin(an) * R.at;
      if (x < 0.3 || y < 0.3 || x > m.w - 0.3 || y > m.h - 0.3) continue;
      m.mud.push({ x, y, r: R.r, until: now + L.mud.time });
      ev.push({ k: 'mud', x, y, r: R.r, time: L.mud.time });
    }
    return void ((st.follow = 'wade'), (st.followAt = now));
  }
  const h = heroes.find((x) => x.id === a.aimed) ?? heroes.reduce<Hero | null>((p, q) => (!p || far(e, q) < far(e, p) ? q : p), null);
  if (!h || currentMap().drained) return;
  const d = far(e, h);
  if (d <= L.wade.range! + 0.5 || d > L.line.range! - 0.5) return;
  a.recover = Math.min(a.recover, T.chainRecover);
  st.follow = 'line';
  st.followAt = now;
}
