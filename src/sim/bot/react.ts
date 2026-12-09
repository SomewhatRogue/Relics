/**
 * The self-play bot's eyes (docs/selfplay.md, "Reaction"): a player on a phone does not see a red floor on its first
 * frame. Each new floor (a telegraph, a quake circle, a rope, a rail, a cart's way) and each boss's wind-up pose is
 * noticed only after a delay drawn for that one event, seeded by the run, the hero and the event, so a run repeats.
 * Busy (mid-swing, mid-draw, mid-throw) it is noticed a little later. Once noticed, now and then it is misread: the
 * bot steps the wrong way for a moment, then corrects. sim/bot/slip.ts's timing error stays on top for the roll.
 * Before this the bot stepped out of every lone telegraph on the frame, and no fair move touched a careful bot.
 */
import { isRound, type Enemy, type EnemyAttack, type Hero } from '../types';
import { hash01 } from './slip';

export type PlayerKind = 'good' | 'average' | 'new' | 'machine';
export const PLAYER_KINDS: PlayerKind[] = ['good', 'average', 'new', 'machine'];

/**
 * Who the bot plays as. Seconds unless said.
 * - `mean`, `sd`, `least`: the delay from a floor showing to the thumb moving. `good` is a practised player on a
 *   phone: a simple visual reaction is about 0.2 s, a touch screen adds a little, so 0.22 mean, 0.06 spread, never
 *   under 0.15. `average` is a regular who has played a few evenings; `new` someone in their first hour. `machine`:
 *   the old bot, every floor on its first frame (only to compare with numbers from before).
 * - `busy`: added while the hero is mid-swing, mid-draw or mid-throw (eyes on their own blow).
 * - `slip`: times sim/bot/slip.ts's timing error for the roll (its spread and its cap).
 * - `misread`: the chance a floor is read the wrong way; `wrongFor`: how long the bot steps the wrong way before it sees.
 */
export const PLAYERS: Record<PlayerKind, { mean: number; sd: number; least: number; busy: number; slip: number; misread: number; wrongFor: number }> = {
  good: { mean: 0.22, sd: 0.06, least: 0.15, busy: 0.06, slip: 1, misread: 0.04, wrongFor: 0.2 },
  average: { mean: 0.3, sd: 0.08, least: 0.18, busy: 0.1, slip: 1.5, misread: 0.1, wrongFor: 0.25 },
  new: { mean: 0.42, sd: 0.1, least: 0.22, busy: 0.15, slip: 2.2, misread: 0.22, wrongFor: 0.35 },
  machine: { mean: 0, sd: 0, least: 0, busy: 0, slip: 1, misread: 0, wrongFor: 0 },
};

/** `--player=`: the kind named, or `good`. */
export const playerKind = (s?: string): PlayerKind => (PLAYER_KINDS.includes(s as PlayerKind) ? (s as PlayerKind) : 'good');

/** A floor once seen: when it is noticed, whether it is misread, and when it was last on screen. */
interface Seen { at: number; wrong: boolean; last: number }
/** What a bot has seen: the boss's own blows by the blow itself, every other floor by its shape (they are rebuilt each tick). */
export interface Eyes { kind: PlayerKind; seed: number; blow: WeakMap<EnemyAttack, { floor?: Seen; pose?: Seen }>; shape: Map<string, Seen> }
export const newEyes = (kind: PlayerKind = 'good', seed = 1): Eyes => ({ kind, seed, blow: new WeakMap(), shape: new Map() });

/** A shape drawn again within this long is the same floor (a cart rolling on, a rope coming down). */
const KEEP = 0.15;
/** The hero's own blow in hand: eyes on it. */
const BUSY = new Set(['attack', 'charge', 'throw', 'bash', 'slam', 'cut']);

/** The delay before this event is noticed, in seconds (seeded; the busy extra on top). */
export function delayFor(eyes: Eyes, h: Hero, key: string): number {
  const p = PLAYERS[eyes.kind], k = `${eyes.seed}|${h.id}|${key}`;
  // Near a bell curve with a spread of one: the sum of three evens.
  const n = (hash01(k, 11) + hash01(k, 12) + hash01(k, 13) - 1.5) * 2;
  return Math.max(p.least, p.mean + n * p.sd) + (BUSY.has(h.act) ? p.busy : 0);
}

const r2 = (v: number) => Math.round(v * 2);
const shapeKey = (e: Enemy, a: EnemyAttack) =>
  `${e.id}|${a.kind}|` + (isRound(a.kind) ? `${r2(a.cx)},${r2(a.cy)},${r2(a.radius)}` : a.kind === 'charge' ? `${Math.round(a.dx * 8)},${Math.round(a.dy * 8)},${r2(a.radius)}` : `${r2(a.ox)},${r2(a.oy)},${Math.round(a.dx * 8)},${Math.round(a.dy * 8)}`);

/** First sight of an event: its notice time and whether it is misread. */
function first(eyes: Eyes, h: Hero, key: string, now: number): Seen {
  const p = PLAYERS[eyes.kind];
  return { at: now + delayFor(eyes, h, key), wrong: hash01(`${eyes.seed}|${h.id}|${key}`, 14) < p.misread, last: now };
}

/**
 * Has `h` noticed this floor (or, with `pose`, this boss's wind-up) yet? 'no', 'yes', or 'wrong' (noticed and read
 * the wrong way, still within `wrongFor`). Call it every tick the floor shows: first sight starts the clock.
 */
export function sees(eyes: Eyes, h: Hero, e: Enemy, a: EnemyAttack, now: number, pose = false): 'no' | 'yes' | 'wrong' {
  let s: Seen;
  if (a === e.attack) {
    const m = eyes.blow.get(a) ?? {}, slot = pose ? 'pose' : 'floor';
    s = m[slot] ?? (m[slot] = first(eyes, h, `${slot}|${e.id}|${a.kind}|${Math.round((now - a.t) * 20)}`, now));
    eyes.blow.set(a, m);
  } else {
    const k = shapeKey(e, a);
    s = eyes.shape.get(k) ?? first(eyes, h, `${k}|${Math.round(now * 20)}`, now);
    s.last = now;
    eyes.shape.set(k, s);
  }
  if (now < s.at) return 'no';
  return s.wrong && now < s.at + PLAYERS[eyes.kind].wrongFor ? 'wrong' : 'yes';
}

/** Forget shapes gone from the screen (so the next one there is new). */
export function blink(eyes: Eyes, now: number): void {
  for (const [k, s] of eyes.shape) if (now - s.last > KEEP) eyes.shape.delete(k);
}
