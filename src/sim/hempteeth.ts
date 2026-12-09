/**
 * Hempen's teeth (docs/plans/bosses.md, Hempen's "Teeth"; numbers shared/hangtune.ts HEMPEN_BOSS.teeth), called by
 * its book (sim/hempenbook.ts) and its turn (sim/hempenboss.ts):
 * - the ENTRANCE: seen, it gets up off its stump and drives the hook into the ground (the `doorslam`: the shake);
 *   nothing lands either way until it is done;
 * - THE SWING: up a rope into the branches and across, down onto where its hero stood (a striped circle; it is in
 *   the air for the last of it), then straight into a cleave at whoever stayed close;
 * - range answered: a hero kept far off (a bow) draws the swing;
 * - the ONE-TWO: a cleave, then whoever backed out of its reach is noosed at once, whoever stayed in front is
 *   slammed (getting round behind it is out of both);
 * - phase 2, in the branches: it swings on its own clock wherever its hero is, and the noose comes oftener;
 * - its FALL: dead, it goes to its knees and over, the ground shaking as it lands.
 */
import { HEMPEN, HEMPEN_BOSS as H } from '../shared/tuning';
import type { BossBook } from './bosskit';
import type { Enemy, FightEvent, Hero } from './types';

const T = H.teeth;
const far = (e: Enemy, h: Hero) => Math.hypot(h.x - e.x, h.y - e.y);

/** The fight begins: up off the stump, the hook driven in at `enter.slam`; nothing lands till `enter.time`. */
export function hempEnter(bk: BossBook, e: Enemy, now: number): void {
  const b = e.boss!;
  b.enterUntil = b.roarUntil = now + T.enter.time;
  b.rotAt = now + T.enter.time;
  bk.slamAt = now + T.enter.slam;
  bk.farAt = now + T.enter.time;
}

/** The hook driven into the ground (the entrance), or the body hitting it (the fall), once its moment comes. */
export function hempSlam(bk: BossBook, e: Enemy, now: number, ev: FightEvent[]): void {
  if (bk.slamAt === undefined || now < bk.slamAt) return;
  bk.slamAt = undefined;
  ev.push({ k: 'doorslam', x: e.x + e.fx * 0.9, y: e.y + e.fy * 0.9 });
}

/** Dead: the fall's moment set once (its body meets the ground `fall` s on). */
export function hempFall(bk: BossBook, e: Enemy, now: number, ev: FightEvent[]): void {
  const b = e.boss!;
  if (!b.hfell) (b.hfell = true), (bk.slamAt = now + T.fall);
  hempSlam(bk, e, now, ev);
}

/** The noose's clock: oftener in phase 2. */
export const nooseEvery = (e: Enemy) => (e.boss?.phase === 2 ? T.p2.noose : HEMPEN.every);

/**
 * Whom it swings at now, if anyone: in phase 2 its hero once its clock is up (not one already at its feet); in either,
 * the hero furthest off once one has kept `far.from` off with no blow begun for `far.wait` s.
 */
export function swingAt(bk: BossBook | null, e: Enemy, live: Hero[], t: Hero, now: number): Hero | null {
  const b = e.boss!;
  if (b.phase === 2 && now - (b.hswung ?? -99) >= T.p2.swing && far(e, t) >= HEMPEN.min) return t;
  if (!bk) return null;
  bk.farAt ??= now;
  // (Only onto its own ground: it never swings out after a hero beyond it.)
  const off = live.filter((h) => !h.hoisted && far(e, h) >= T.far.from && far(e, h) <= H.swing.range! && Math.hypot(h.x - e.home.x, h.y - e.home.y) <= H.ground);
  if (!off.length || now - bk.farAt < T.far.wait) return null;
  return off.reduce((p, q) => (far(e, q) > far(e, p) ? q : p));
}

/** A blow begun: the far clock starts over, and the one-two's second is set (a cleave's recover cut for it). */
export function begun(bk: BossBook | null, e: Enemy, move: string, now: number): void {
  const b = e.boss!, a = e.attack, second = !!b.hfollow;
  if (bk) bk.farAt = now;
  if (move === 'swing') b.hswung = now;
  b.hfollow = move === 'swing' ? 'cleave' : move === 'cleave' && !second ? 'yank' : undefined;
  if (a && move === 'cleave' && b.hfollow) a.recover = T.chainRecover;
}

/** The second, picked once the first is done: what it is now (or null: passed over), by where its hero went. */
export function secondOf(e: Enemy, t: Hero): 'cleave' | 'noose' | 'slam' | null {
  const f = e.boss?.hfollow, d = far(e, t);
  if (f === 'cleave') return d <= H.cleave.range! + 0.6 ? 'cleave' : null;
  if (f !== 'yank') return null;
  if (!t.hoisted && d > H.cleave.range! + 0.3 && d <= H.noose.range!) return 'noose';
  // (Behind it is out of both: the slam lands in front.)
  const ux = (t.x - e.x) / (d || 1), uy = (t.y - e.y) / (d || 1);
  return d <= H.slam.ahead! + H.slam.radius! - 0.3 && ux * e.fx + uy * e.fy > 0.2 ? 'slam' : null;
}

/** The swing in the air (the last `air` s of its wind-up): carried from where it began towards where it lands. */
export function swingFlight(e: Enemy): void {
  const a = e.attack;
  if (!a || a.boss !== 'swing' || a.t < a.windup - T.air || a.t >= a.windup) return;
  const k = Math.min(1, (a.t - (a.windup - T.air)) / T.air);
  Object.assign(e, { x: a.ox + (a.cx - a.ox) * k, y: a.oy + (a.cy - a.oy) * k, kvx: 0, kvy: 0 });
}
