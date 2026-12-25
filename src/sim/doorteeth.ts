/**
 * The Doorkeepers' teeth (docs/plans/bosses.md, "Teeth, 2026-12-08"; numbers shared/bosstune.ts DOORKEEPERS),
 * called by the pair's own rules (sim/doorpair.ts) and a keeper's turn (sim/doorkeepers.ts):
 * - the ENTRANCE: seen, they get up from where they sat, take up the doors and bring them down together (the
 *   `doorslam`); nothing lands either way until it is done;
 * - the SECOND HALF, at half the pair's health (or either well down): a roar, then the wall HERDS (it works round
 *   to the far side of its hero from the mover), the two close the VICE (a lane each, from either side, meeting in
 *   the middle, both stunned after: the punish), and a lock ends in a spin;
 * - range answered in both halves: the wall HEAVES a grain sack onto the spot the hero furthest off stands on, and
 *   the mover vaults at or charges a hero who keeps far off, turn about.
 * Every blow here is a floor the room already knows (a striped lane, a striped circle).
 */
import { BOSS, DOORKEEPERS, type DoorMove } from '../shared/tuning';
import { currentMap } from '../shared/arena';
import { bossBegin, bossTarget, clocked, theBook, type BossBook } from './bosskit';
import { bossStun } from './poise';
import { secondSpot } from './sackshape';
import type { Enemy, FightEvent, Hero } from './types';

const D = DOORKEEPERS;
const up = (h: Hero) => h.act !== 'down' && !h.out && h.id !== 'squire';
const far = (a: { x: number; y: number }, b: { x: number; y: number }) => Math.hypot(a.x - b.x, a.y - b.y);

/** The fight begins: both get up and take up the doors, and the doors come down together `enter.slam` in. */
export function enter(bk: BossBook, live: Enemy[], now: number): void {
  for (const e of live) e.boss!.enterUntil = e.boss!.roarUntil = now + D.enter.time;
  bk.slamAt = now + D.enter.slam;
}

/** The doors coming down (the entrance; the one left alone taking up both), once its moment comes. */
export function slam(bk: BossBook, live: Enemy[], now: number, ev: FightEvent[]): void {
  if (bk.slamAt === undefined || now < bk.slamAt) return;
  bk.slamAt = undefined;
  for (const e of live) ev.push({ k: 'doorslam', x: e.x, y: e.y });
}

/** The second half begins (once): both roar, whatever they were at dropped. True the tick it does. */
export function halfBegins(bk: BossBook, live: Enemy[], now: number, ev: FightEvent[]): boolean {
  if (bk.half || live.length < 2) return false;
  const hp = live.reduce((n, e) => n + e.hp, 0), max = live.reduce((n, e) => n + e.maxHp, 0);
  if (hp > max * D.half.at && !live.some((e) => e.hp <= e.maxHp * D.half.either)) return false;
  // (Not over a stagger or a charge stuck in the hay, the party's payoff; nor mid-blow, so no floor shown is taken back.)
  if (live.some((e) => e.act === 'stunned' || e.boss!.roarUntil > now || (e.attack && e.attack.t >= e.attack.windup))) return false;
  Object.assign(bk, { half: true, lockBy: -1, split: null, viceAt: now + BOSS.roar + D.viceRule.first });
  for (const e of live) {
    Object.assign(e, { attack: null, act: 'chase', actT: 0, kvx: 0, kvy: 0 });
    Object.assign(e.boss!, { half: true, rot: 0, rotAt: now + BOSS.roar, roarUntil: now + BOSS.roar, backUntil: -9, openUntil: -9 });
    ev.push({ k: 'roar', x: e.x, y: e.y });
  }
  return true;
}

/** Where the wall herds to: the far side of its hero from the mover, kept on the floor. */
export function herdSpot(mover: Enemy, t: Hero): { x: number; y: number } {
  const m = currentMap(), dx = t.x - mover.x, dy = t.y - mover.y, l = Math.hypot(dx, dy) || 1;
  return { x: Math.max(1.2, Math.min(m.w - 1.2, t.x + (dx / l) * D.herd.stand)), y: Math.max(1.6, Math.min(m.h - 1.2, t.y + (dy / l) * D.herd.stand)) };
}

/** The VICE is due: both leave off their blows to take their hero between them (till it shuts, or DOORKEEPERS.viceRule.wait is up). */
export const setting = (bk: BossBook | null, now: number) => !!bk?.half && bk.viceEnd === undefined && now >= (bk.viceAt ?? 1e9);

/** The VICE: with their hero between them, a lane each run together. True if it began. */
export function vice(bk: BossBook, m: Enemy, p: Enemy, heroes: Hero[], foes: Enemy[], now: number, ev: FightEvent[]): boolean {
  if (!setting(bk, now) || m.boss!.downUntil > now || p.boss!.downUntil > now) return false;
  const t = bossTarget(m, heroes, now), R = D.viceRule;
  // Their hero would not be taken between them: back to their blows, and another go before long.
  if (now >= bk.viceAt! + R.wait) return (bk.viceAt = now + R.cool), false;
  if (!t || clocked(t.id, foes)) return false;
  const dm = far(m, t), dp = far(p, t);
  if (dm < R.from || dm > R.to || dp < R.from || dp > R.to) return false;
  if (((m.x - t.x) * (p.x - t.x) + (m.y - t.y) * (p.y - t.y)) / (dm * dp) > R.square) return false;
  if (!bossBegin(m, 'vice', t, ev) || !bossBegin(p, 'vice', t, ev)) return false;
  // Each runs its own way there and stops door to door; whoever is between is caught once, not twice.
  const hit: string[] = [];
  (m.attack!.range = dm - 0.5), (p.attack!.range = dp - 0.5), (m.attack!.hit = p.attack!.hit = hit);
  bk.viceEnd = now + m.attack!.windup + m.attack!.active;
  bk.viceAt = bk.viceEnd + R.cool;
  bk.lockCool = Math.max(bk.lockCool, bk.viceEnd + R.open + 1);
  return true;
}

/** The VICE shut: the doors meet (the `doorslam`), and both stand stunned, doors aside (the punish). */
export function viceShut(bk: BossBook, live: Enemy[], now: number, ev: FightEvent[]): void {
  if (bk.viceEnd === undefined || now < bk.viceEnd) return;
  bk.viceEnd = undefined;
  const ran = live.filter((e) => e.attack?.boss === 'vice');
  for (const e of ran) bossStun(e, D.viceRule.open), ev.push({ k: 'stunned', x: e.x, y: e.y });
  if (ran.length) ev.push({ k: 'doorslam', x: ran.reduce((n, e) => n + e.x, 0) / ran.length, y: ran.reduce((n, e) => n + e.y, 0) / ran.length });
}

/** The second half: a lock that ends in a spin (the mover whirls its door as the shove ends; its partner stands open). */
export function lockSpin(bk: BossBook, live: Enemy[], heroes: Hero[], now: number, ev: FightEvent[]): void {
  if (bk.spinBy === undefined) return;
  const e = live.find((x) => x.id === bk.spinBy), t = e && bossTarget(e, heroes, now);
  bk.spinBy = undefined;
  if (!e || !t || e.attack?.boss !== 'lock') return;
  e.attack = null;
  bossBegin(e, 'spin', t, ev);
}

/** The wall's HEAVE: a grain sack onto the spot the hero furthest off stands on. True if it began. */
export function heave(e: Enemy, heroes: Hero[], foes: Enemy[], now: number, ev: FightEvent[]): boolean {
  const bk = theBook();
  if (!bk || now < (bk.heaveAt ?? 0)) return false;
  // (The second half: at its hero however near, and with the mover's blow coming too: the pair working together.)
  // (And in the first half at a hero kept far off the mover too: the sacks and the mover's answer to range together.)
  const half = !!bk.half, pair = foes.filter((o) => o.boss?.job !== 'move'), mv = foes.find((o) => o !== e && o.boss?.job === 'move' && o.hp > 0);
  const own = (h: Hero) => (half || (D.pair.farToo && mv && far(mv, h) >= D.far.from) ? pair : foes);
  let t: Hero | undefined, td = half ? D.pair.heaveFrom : D.heaveFrom;
  for (const h of heroes) if (up(h) && !h.unseen && far(e, h) >= td && far(e, h) <= D.heaveTo && !clocked(h.id, own(h), e)) (t = h), (td = far(e, h));
  if (!t || ((t.x - e.x) * e.fx + (t.y - e.y) * e.fy) / Math.max(0.1, td) < 0.5 || !bossBegin(e, 'heave', t, ev)) return false;
  // The second sack: behind the spot from the wall; in the second half, on the side away from the mover.
  const s = secondSpot(t, (half && mv) || e);
  Object.assign(e.attack!, { cx: t.x, cy: t.y, sx: s.x, sy: s.y });
  bk.heaveAt = now + e.attack!.windup + e.attack!.active + e.attack!.recover + (half ? D.pair.heaveCool : D.heaveCool);
  return true;
}

/** A hero who keeps far off the mover: the blow to close with (two vaults, then a charge, and round again), else null. */
export function farMove(bk: BossBook | null, d: number, now: number): DoorMove | null {
  if (!bk) return null;
  if (d < D.far.from) return (bk.farAt = undefined), null;
  bk.farAt ??= now;
  return now - bk.farAt < D.far.wait ? null : (bk.farN ?? 0) % 3 === 2 ? 'charge' : 'vault';
}

/** One shot DOWN through its straps (sim/doorwall.ts): its partner goes after the shooter at once (a vault with no wait, a heave). */
export function downAnswered(): void {
  const bk = theBook();
  if (bk && D.pair.down) (bk.farAt = -99), (bk.heaveAt = 0);
}
