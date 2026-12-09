/**
 * The Haulier's teeth (docs/plans/bosses.md, the Haulier's "Teeth, 2026-12-09"; numbers shared/haultune.ts
 * HAULIER.teeth), called by its book (sim/haulbook.ts) and its turn (sim/haulier.ts):
 * - the ENTRANCE: seen, it gets up off the ore heap and drives its pick into the floor (the `doorslam`: the shake);
 *   nothing lands either way until it is done;
 * - the ONE-TWO: a pick followed by the wrench while its hero is still in the wrench's reach (rolling sideways out of
 *   the pick rolls into it); in phase 2 a hurl followed by the leap at its hero, wherever they went;
 * - range answered: its hero kept far off, it drops what was next and comes for them (leap, hurl, crank, in turn);
 * - THE RAILS, phase 2: a track picked leaning to its hero (sim/haulcarts.ts asks `railsAt`);
 * - its FALL: dead, it goes to its knees and over on its face, the floor shaking as it lands.
 * Every blow here is one it already had, with the floors the room already knows.
 */
import { HAULIER as H } from '../shared/tuning';
import { bossTarget, type BossBook } from './bosskit';
import type { HaulState } from './haulcarts';
import type { HaulMove } from '../shared/haultune';
import type { Enemy, FightEvent, Hero } from './types';

const T = H.teeth;

/** The fight begins: up off the heap, the pick driven in at `enter.slam`; nothing lands till `enter.time`. */
export function haulEnter(bk: BossBook, e: Enemy, now: number): void {
  const b = e.boss!;
  b.enterUntil = b.roarUntil = now + T.enter.time;
  b.rotAt = now + T.enter.time;
  bk.slamAt = now + T.enter.slam;
}

/** The pick driven into the floor (the entrance), or the body hitting it (the fall), once its moment comes. */
export function haulSlam(bk: BossBook, e: Enemy, now: number, ev: FightEvent[]): void {
  if (bk.slamAt === undefined || now < bk.slamAt) return;
  bk.slamAt = undefined;
  ev.push({ k: 'doorslam', x: e.x + e.fx * 1.4, y: e.y + e.fy * 1.4 });
}

/** Dead: the fall's moment set once (its body meets the floor `fall` s on). */
export function haulFall(bk: BossBook, st: HaulState, e: Enemy | undefined, now: number, ev: FightEvent[]): void {
  if (!e) return;
  if (!st.fell) (st.fell = true), (bk.slamAt = now + T.fall);
  haulSlam(bk, e, now, ev);
}

/**
 * The blow just begun earns its second: the pick's wrench (always: it is passed over if nobody is close), phase 2's
 * hurl the leap. THE CHASE (`b.chase`: a blow begun for a hero kept far off, and its seconds): a hurl is followed by
 * the leap in either phase, and the leap by the wrench at whoever rolled out of its circle, any side.
 */
export function oneTwo(e: Enemy, move: HaulMove): void {
  const b = e.boss!, a = e.attack, chase = !!b.chase && T.far.chase;
  b.follow = move === 'pick' ? 'wrench' : move === 'hurl' && (b.phase === 2 || chase) ? 'leap' : move === 'leap' && chase ? 'wrench' : undefined;
  if (a && b.follow === 'wrench') a.recover = H.chainRecover;
}

/** Its hero kept out of reach (`far.from` off, and no blow begun for `far.wait` s): what it does about it (a leap, a hurl, the crank, in turn), else null. */
export function farMove(bk: BossBook | null, st: HaulState | null, e: Enemy, heroes: Hero[], now: number, cart: boolean): HaulMove | null {
  const t = bossTarget(e, heroes, now);
  if (!bk || !st || !t) return null;
  const d = Math.hypot(t.x - e.x, t.y - e.y);
  // (The clock runs from its last blow begun: walking in on a hero who keeps backing off doesn't stop it.)
  bk.farAt ??= now;
  if (d < T.far.from) return null;
  if (now - bk.farAt < T.far.wait) return null;
  const n = (bk.farN ?? 0) % 3;
  return n === 0 ? 'leap' : n === 1 && cart ? 'hurl' : 'crank';
}

/** A far blow begun (`far`: the turn moves on), or any other: the clock starts over. */
export function farDone(bk: BossBook | null, far = true): void {
  if (!bk) return;
  bk.farAt = undefined;
  if (far) bk.farN = (bk.farN ?? 0) + 1;
}

/** Its front shot DOWN through the straps (sim/doorwall.ts): down `down` s, not the Doorkeepers' 4, and up into the chase (the leap at the hero furthest off, then the wrench). */
export function strapDown(e: Enemy): number {
  Object.assign(e.boss!, { follow: 'leap', chase: true });
  return T.down;
}

/** Phase 2, THE RAILS: where the next track leans to (its hero, not itself); else itself. */
export function railsAt(e: Enemy, heroes: Hero[], now: number): { x: number; y: number } {
  if (e.boss?.phase !== 2) return e;
  return bossTarget(e, heroes, now) ?? e;
}
