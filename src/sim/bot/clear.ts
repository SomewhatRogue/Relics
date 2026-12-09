/**
 * The self-play bot keeping clear of a boss's striped circle as a player does (docs/selfplay.md; the Haulier's second
 * pass, docs/plans/bosses.md): a step past its edge till it lands (`CLEAR`), no blow started while a boss near it is in
 * the pose before one or the hero stands just outside one (`wary`: a swing's lunge carries you back in), and round a
 * wall or the arena's edge when straight out is blocked (`unstick`). Before these the Haulier's overhead was the bot's
 * slips: it walked out to the very edge, swung, and lunged back in; or pushed into a wall till it landed.
 */
import { isRound, type Enemy, type EnemyAttack, type Hero } from '../types';
import { HERO } from '../../shared/tuning';
import type { Seq } from './brain';

/** How far past a boss's circle's edge the bot keeps till it lands (a sword's lunge is 0.35 to 0.6). */
export const CLEAR = 0.6;
/** And how far past that it starts no blow and walks no nearer. */
const WARY = 0.9;

const inside = (a: EnemyAttack, h: Hero, pad: number) => Math.hypot(h.x - a.cx, h.y - a.cy) <= a.radius + HERO.radius + pad;

/** Near a boss's striped floor still to land, or a boss near in the pose before one: start nothing, go no nearer. */
export function wary(h: Hero, shown: { e: Enemy; a: EnemyAttack }[], foes: Enemy[]): boolean {
  if (shown.some(({ e, a }) => e.boss && a.unblockable && isRound(a.kind) && inside(a, h, CLEAR + WARY))) return true;
  return foes.some((e) => e.boss && e.attack?.unblockable && e.attack.t < (e.attack.tell ?? 0) && Math.hypot(e.x - h.x, e.y - h.y) < 4);
}

/** Walking out of a circle but not moving (a wall, the arena's edge): round it instead, the other way if that is blocked too. */
export function unstick(h: Hero, s: Seq, ox: number, oy: number): [number, number] {
  // (Only walking counts: a swing or a stagger holds you still for its own reasons.)
  if (h.act !== 'idle') return (s.px = undefined), s.slide ? [-oy * s.slide, ox * s.slide] : [ox, oy];
  const moved = s.px === undefined ? 1 : Math.hypot(h.x - s.px, h.y - (s.py ?? 0));
  (s.px = h.x), (s.py = h.y);
  s.stuck = moved < 0.01 ? (s.stuck ?? 0) + 1 : 0;
  if (s.stuck >= STUCK) (s.slide = s.slide ? -s.slide : 1), (s.stuck = 0);
  return s.slide ? [-oy * s.slide, ox * s.slide] : [ox, oy];
}

/** Ticks of walking without moving before it goes round. */
const STUCK = 3;

/** Clear of every floor: forget the way round. */
export function unstuck(s: Seq): void {
  s.px = s.py = undefined;
  s.slide = s.stuck = 0;
}
