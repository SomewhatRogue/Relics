/**
 * A shift at Halvard's forge on the forge's beat (docs/design/forge-on-the-beat.md, slice 3; numbers in
 * shared/shifttune.ts). Piece after piece of town work (a nail, a pot hook, a hinge, a blade blank): Halvard
 * taps its short pattern for a bar (two for a blank), then you strike it back on the next. Each piece keeps the
 * beat it was laid at, and the beat quickens as the shift goes on; the patterns get off-beats in its second
 * third and busier in its last. The blows are judged exactly as at the anvil (forgebeat.ts `judge`, `sweep`):
 * clean, fair or cold, a Warrior's windows wider (`strong`). Points for clean and fair blows, a streak bonus,
 * and each piece done (enough of its blows landed); the pay comes from the score (shiftpay.ts) as before.
 * Everything comes from the shift's seed (the hero and their count of shifts) and the frames struck, so the
 * world can play it again from the strikes alone (`replayShift`). Pure, fixed steps, no Math.random. The
 * phone's offset is the client's to take off (shiftmode.ts runs these rules that many frames behind the
 * sound), so a claim is the same on every device.
 */
import { Rng } from './rng.js';
import { PIECE_KINDS, SHIFT, type PieceKind } from './shifttune.js';
import { BEAT, judge, sweep, type Beats, type Cue } from './forgebeat.js';
import { barsOf } from './forgeladder.js';
import type { StrikeMark } from './forgestrike.js';

export interface ShiftPiece {
  kind: PieceKind;
  /** Seconds a beat; the call's start (Halvard's bar), the answer's start and end. */
  beat: number; t0: number; ans: number; t1: number;
  /** Where the blows fall, in half-beats from a phrase's start. */
  pat: readonly number[];
  /** Done, spoiled or neither yet. */
  out?: 'made' | 'spoiled';
}
export type ShiftEvent =
  | { k: 'lay'; kind: PieceKind }
  | { k: 'strike'; mark: StrikeMark; pts: number; streak: number }
  | { k: 'made'; kind: PieceKind; pts: number }
  | { k: 'spoiled'; kind: PieceKind }
  | { k: 'pass' }
  | { k: 'over' };
export interface ShiftState {
  seed: number; strong: boolean; frame: number; t: number; over: boolean;
  /** The whole shift's pieces, laid out from the seed; `at` the one on the anvil now (-1 before the first). */
  pieces: ShiftPiece[]; at: number;
  /** The phrases and blows, judged by the forge's own rules (a blow's `part` is its piece). */
  beats: Beats;
  score: number; made: number; spoiled: number; streak: number; bestStreak: number;
  clean: number; fair: number; cold: number;
  /** The frame of every strike the rules took, which is all a claim needs. */
  record: number[];
  events: ShiftEvent[];
}

const lerp = (a: readonly [number, number], k: number) => a[0] + (a[1] - a[0]) * k;
const along = (t: number) => Math.max(0, Math.min(1, t / SHIFT.length));

/** The beat (s) of a piece laid at `t`: quicker as the shift goes on, in whole steps. */
export const shiftBeat = (t: number) => 60 / (Math.round(lerp(SHIFT.bpm, along(t)) / SHIFT.bpmStep) * SHIFT.bpmStep);

export function newShift(seed: number, strong = false): ShiftState {
  const rng = new Rng(seed), pieces: ShiftPiece[] = [], phrases: Beats['phrases'] = [], blows: Beats['blows'] = [];
  let t = SHIFT.first + BEAT.bar * shiftBeat(0);
  for (;;) {
    const k = along(t), w = PIECE_KINDS.map((p) => lerp(SHIFT.mix[p], k)), total = w.reduce((a, b) => a + b, 0);
    let r = rng.next() * total, kind = PIECE_KINDS[0];
    for (let i = 0; i < w.length; i++) if ((r -= w[i]) < 0) { kind = PIECE_KINDS[i]; break; }
    const beat = shiftBeat(t), pat = rng.pick(SHIFT.pats[kind][Math.min(2, Math.floor(k * 3))]), len = barsOf(pat) * BEAT.bar * beat;
    if (t + 2 * len > SHIFT.length - SHIFT.fair * SHIFT.knight - 0.1) break;
    const i = pieces.length;
    pieces.push({ kind, beat, t0: t, ans: t + len, t1: t + 2 * len, pat });
    phrases.push({ part: i, call: true, t0: t, t1: t + len, hits: [...pat] }, { part: i, call: false, t0: t + len, t1: t + 2 * len, hits: [...pat] });
    for (const h of pat) blows.push({ at: t + len + (h * beat) / 2, part: i });
    t += 2 * len + SHIFT.breath * shiftBeat(t + 2 * len);
  }
  const wide = strong ? SHIFT.knight : 1;
  return { seed, strong, frame: 0, t: 0, over: false, pieces, at: -1, beats: { phrases, blows, clean: SHIFT.clean * wide, fair: SHIFT.fair * wide, quench: -1, events: [] },
    score: 0, made: 0, spoiled: 0, streak: 0, bestStreak: 0, clean: 0, fair: 0, cold: 0, record: [], events: [] };
}

/** The piece on the anvil now, if any. */
export const shiftPiece = (s: ShiftState): ShiftPiece | null => s.pieces[s.at] ?? null;

/** The blows of piece `i`, in order. */
export const pieceBlows = (s: ShiftState, i: number) => s.beats.blows.filter((b) => b.part === i);

/** Seconds left in the shift. */
export const shiftLeft = (s: ShiftState) => Math.max(0, SHIFT.length - s.t);

/** What is heard, in time order: the bellows on every beat of the count-in and the pieces, Halvard's taps. */
export function shiftCues(s: ShiftState): Cue[] {
  const out: Cue[] = [], b0 = shiftBeat(0);
  for (let i = 0; i < BEAT.bar; i++) out.push({ t: SHIFT.first + i * b0, k: i ? 'beat' : 'strong' });
  for (const p of s.pieces) {
    for (let i = 0; p.t0 + i * p.beat < p.t1 - 1e-6; i++) out.push({ t: p.t0 + i * p.beat, k: i % BEAT.bar ? 'beat' : 'strong' });
    for (const h of p.pat) out.push({ t: p.t0 + (h * p.beat) / 2, k: 'tap' });
  }
  return out.sort((a, b) => a.t - b.t);
}

/** A piece with every blow judged: done if enough landed, else spoiled. */
function settle(s: ShiftState, i: number): void {
  const p = s.pieces[i], bs = pieceBlows(s, i);
  if (p.out || bs.some((b) => !b.mark)) return;
  const landed = bs.filter((b) => b.mark !== 'cold').length;
  if (landed >= Math.ceil(bs.length * SHIFT.keep)) {
    const pts = SHIFT.pieces[p.kind].pts;
    (p.out = 'made'), s.made++, (s.score += pts), s.events.push({ k: 'made', kind: p.kind, pts });
  } else (p.out = 'spoiled'), s.spoiled++, (s.streak = 0), s.events.push({ k: 'spoiled', kind: p.kind });
}

/**
 * One fixed step; `hit`: the hammer comes down now. Returns whether the rules took the strike (a press while
 * Halvard taps, between pieces or after the bell is no strike, and isn't kept).
 */
export function stepShift(s: ShiftState, hit: boolean): boolean {
  s.events = [];
  if (s.over) return false;
  const t = (s.t = s.frame / SHIFT.fps), b = s.beats;
  s.frame++;
  if (t >= SHIFT.length) return (s.over = true), s.events.push({ k: 'over' }), false;
  while (s.at + 1 < s.pieces.length && t >= s.pieces[s.at + 1].t0) s.at++, s.events.push({ k: 'lay', kind: s.pieces[s.at].kind });
  b.events = [];
  const took = hit && judge(b, t);
  if (took) s.record.push(s.frame - 1);
  sweep(b, t);
  for (const e of b.events) {
    if (e.k === 'miss') (s.streak = 0), s.events.push({ k: 'pass' });
    if (e.k !== 'strike') continue;
    let pts = 0;
    if (e.mark === 'cold') s.cold++, (s.streak = 0);
    else {
      e.mark === 'clean' ? s.clean++ : s.fair++;
      s.streak++, (s.bestStreak = Math.max(s.bestStreak, s.streak));
      pts = SHIFT.points[e.mark] + SHIFT.streak.per * Math.min(s.streak - 1, SHIFT.streak.cap);
      s.score += pts;
    }
    s.events.push({ k: 'strike', mark: e.mark, pts, streak: s.streak });
  }
  for (let i = Math.max(0, s.at - 1); i <= s.at; i++) settle(s, i);
  return took;
}

/** Strike on a shift as given (frames, in order), to the bell; null if any strike isn't one the rules would take. */
export function replayShift(seed: number, frames: readonly number[], strong = false): ShiftState | null {
  if (frames.length > SHIFT.most) return null;
  const s = newShift(seed, strong);
  let i = 0;
  while (!s.over) {
    const want = i < frames.length && frames[i] === s.frame;
    if (i < frames.length && frames[i] < s.frame) return null;
    const took = stepShift(s, want);
    if (want && !took) return null;
    if (want) i++;
  }
  return i === frames.length ? s : null;
}

/** The most a shift could score, for fitting a save (every strike clean at full streak and finishing the biggest piece). */
export const SHIFT_MOST = SHIFT.most * (SHIFT.points.clean + SHIFT.streak.per * SHIFT.streak.cap + SHIFT.pieces.blank.pts);
