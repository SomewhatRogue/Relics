/**
 * Making the piece on the beat at Halvard's anvil (docs/design/forge-on-the-beat.md), in place of the three
 * strikes on the glow (forgestrike.ts). A count-in bar, then each part of the weapon (forgeparts.ts) as a
 * call and an answer: Halvard taps a pattern, then you strike it back. Each blow is judged against its own
 * time with the same windows as the strikes (clean 0.08 s, fair 0.17 s; a Warrior's a little wider). A blow
 * far from any (on a rest, or hammering away) is cold and spends the nearest blow still owed. The quench is
 * one blow: on time is clean, any other time in its bar only fair. The marks, weighted by part, make the
 * same quality the strikes did, and the temper comes from it exactly as before (forgestrike.ts temperFrom).
 * Pure and in fixed steps; the patterns come from the seed, so a refresh can't deal new ones.
 */
import { Rng } from './rng.js';
import { STRIKE, temperFor, type StrikeMark } from './forgestrike.js';
import { SHIFT } from './shifttune.js';
import { FAMILIES, type FamilyId, type PartId } from './forgeparts.js';

/** `bpm` at +1, `perPlus` quicker a plus; `lead`: before the count-in bar; `tail`: after the last phrase (s). */
export const BEAT = { fps: 60, bpm: 84, perPlus: 6, lead: 1.2, tail: 0.6, bar: 4 } as const;

export interface Phrase { part: number; call: boolean; t0: number; t1: number; hits: number[] }
export interface Blow { at: number; part: number; mark?: StrikeMark; struck?: number }
export type BeatEvent = { k: 'strike'; mark: StrikeMark; at: number; part: number; stray: boolean } | { k: 'miss'; part: number } | { k: 'over' };
export interface ForgeState {
  seed: number; family: FamilyId; parts: PartId[]; weights: number[]; quench: number;
  /** Seconds a beat; when the count-in starts; when it's done. */
  beat: number; start: number; end: number;
  clean: number; fair: number;
  frame: number; t: number; over: boolean;
  phrases: Phrase[];
  /** Every blow owed, in time order. */
  blows: Blow[];
  events: BeatEvent[];
}

export function newForge(seed: number, plus = 1, family: FamilyId = 'blade', strong = false): ForgeState {
  const rng = new Rng(seed), defs = FAMILIES[family];
  const beat = 60 / (BEAT.bpm + BEAT.perPlus * (Math.max(1, Math.min(5, plus)) - 1)), half = beat / 2, start = BEAT.lead;
  const phrases: Phrase[] = [], blows: Blow[] = [];
  let t = start + BEAT.bar * beat;
  defs.forEach((d, i) => {
    const pat = [...rng.pick(d.pats)], len = d.bars * BEAT.bar * beat;
    phrases.push({ part: i, call: true, t0: t, t1: t + len, hits: d.quench ? [] : pat });
    t += len;
    phrases.push({ part: i, call: false, t0: t, t1: t + len, hits: pat });
    for (const h of pat) blows.push({ at: t + h * half, part: i });
    t += len;
  });
  const wide = strong ? SHIFT.knight : 1;
  return {
    seed, family, parts: defs.map((d) => d.id), weights: defs.map((d) => d.w), quench: defs.findIndex((d) => d.quench),
    beat, start, end: t + BEAT.tail, clean: STRIKE.clean * wide, fair: STRIKE.fair * wide,
    frame: 0, t: 0, over: false, phrases, blows, events: [],
  };
}

/** The phrase going on at `t` (the count-in and the tail: none). */
export const phraseAt = (s: ForgeState, t = s.t) => s.phrases.find((p) => t >= p.t0 && t < p.t1);

/** What is heard, in time order: the bellows on every beat (`strong` on a bar's first), Halvard's taps. */
export function cues(s: ForgeState): { t: number; k: 'beat' | 'strong' | 'tap' }[] {
  const out: { t: number; k: 'beat' | 'strong' | 'tap' }[] = [];
  const last = s.phrases[s.phrases.length - 1].t1;
  for (let i = 0; s.start + i * s.beat < last - 1e-6; i++) out.push({ t: s.start + i * s.beat, k: i % BEAT.bar ? 'beat' : 'strong' });
  for (const p of s.phrases) if (p.call) for (const h of p.hits) out.push({ t: p.t0 + (h * s.beat) / 2, k: 'tap' });
  return out.sort((a, b) => a.t - b.t);
}

function judge(s: ForgeState, t: number): void {
  const p = s.phrases.find((x) => !x.call && t >= x.t0 - s.fair && t < x.t1 + s.fair);
  if (!p) return;
  let best: Blow | undefined;
  for (const b of s.blows) if (b.part === p.part && !b.mark && (!best || Math.abs(b.at - t) < Math.abs(best.at - t))) best = b;
  if (!best) return;
  const d = Math.abs(t - best.at), stray = d > s.fair;
  const mark: StrikeMark = d <= s.clean ? 'clean' : p.part === s.quench || d <= s.fair ? 'fair' : 'cold';
  best.mark = mark;
  best.struck = t;
  s.events.push({ k: 'strike', mark, at: t, part: p.part, stray });
}

/** One fixed step; `hit`: the sledge comes down now. */
export function stepForge(s: ForgeState, hit: boolean): void {
  s.events = [];
  if (s.over) return;
  const t = (s.t = s.frame / BEAT.fps);
  if (hit) judge(s, t);
  for (const b of s.blows) if (!b.mark && t > b.at + s.fair && (b.part !== s.quench || t >= s.phrases.find((p) => !p.call && p.part === b.part)!.t1)) {
    b.mark = 'cold';
    s.events.push({ k: 'miss', part: b.part });
  }
  s.frame++;
  if (t >= s.end) (s.over = true), s.events.push({ k: 'over' });
}

const MARKS: Record<StrikeMark, number> = { clean: 1, fair: 0.5, cold: 0 };

/** How a part is going, 0 to 1: the share of its blows landed (clean or fair), and of them clean. */
export function partDone(s: ForgeState, part: number): { landed: number; clean: number; n: number } {
  const bs = s.blows.filter((b) => b.part === part), n = bs.length || 1;
  return { landed: bs.filter((b) => b.mark && b.mark !== 'cold').length / n, clean: bs.filter((b) => b.mark === 'clean').length / n, n: bs.length };
}

/** How well it went, 0 to 1, weighted by part (blows not made count as cold). */
export function forgeQuality(s: ForgeState): number {
  let got = 0, all = 0;
  for (const b of s.blows) (all += s.weights[b.part]), (got += s.weights[b.part] * (b.mark ? MARKS[b.mark] : 0));
  return all ? got / all : 0;
}

/** What the piece gets on top of the plus (levels): the strikes' own rule, from this quality and seed. */
export const forgeTemper = (s: ForgeState) => temperFor(forgeQuality(s), s.seed);
