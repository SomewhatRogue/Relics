/**
 * The sprint slide (Kyle, 2026-11-29): attack straight out of a sprint and the hero slides in, the blow reaching
 * further, then holds low on the far side for a beat before he can move again. A sprint is the stick pushed all the
 * way, walking freely (no guard, no draw), for SLIDE.after seconds; the slide only takes the combo's first blow.
 * Numbers: shared/tuning.ts SLIDE. The room decides it; the figure reads `h.slide` (rigpose3d.ts).
 */
import { SLIDE, type Swing } from '../shared/tuning';
import type { Hero } from './types';

/** A tick of walking: how long he's been sprinting (`m` the stick's push, `k` the act's pace, 1 walking freely). */
export function sprintTick(h: Hero, m: number, k: number, dt: number, now: number): void {
  const free = k === 1 && h.act === 'idle' && !h.blocking && m >= SLIDE.push;
  h.sprintT = free && now - (h.sprintAt ?? -9) <= dt * 1.5 ? (h.sprintT ?? 0) + dt : free ? dt : 0;
  h.sprintAt = now;
}

/** A blow starts: a slide if it's the combo's first, straight out of a long enough sprint. */
export function primeSlide(h: Hero, first: boolean, now: number): void {
  h.slide = first && (h.sprintT ?? 0) >= SLIDE.after && now - (h.sprintAt ?? -9) <= SLIDE.grace;
  h.sprintT = 0;
}

/** The blow as a slide: further in, a little more reach, and the pause low on the far side. */
export const slideSwing = (s: Swing): Swing => ({ ...s, lunge: s.lunge + SLIDE.reach, range: s.range + SLIDE.range, windup: Math.max(s.windup, SLIDE.windup), recover: s.recover + SLIDE.pause });
