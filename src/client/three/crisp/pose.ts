/**
 * One plain pose, in a figure's own space (its feet at the origin, facing +z): what readRig (rigread.ts) reads off today's
 * figure, what a body's own key poses are written in, and what a crisp body draws. Also mixing two, and keyed paths.
 */
import { clamp } from './kit';

export interface KP {
  /** The hips, the pelvis's turn, the chest's and the head's (each [x, y, z] turned y, x, z, against the figure, not each other). */
  pel: number[]; pr: number[]; ch: number[]; hd: number[];
  /** The right hand and the weapon's line from it; the left hand and the shield's face. */
  hR: number[]; wR: number[]; hL: number[]; sh: number[];
  /** Each foot: x, y (its sole), z, pitch (heel up is positive), yaw. */
  fL: number[]; fR: number[];
  /** The way each elbow bends. */
  eR: number[]; eL: number[];
  /** A bare face: the jaw dropped, the ears laid forward (back under 0), the ears lifted, the eyes' width and height. */
  face: number[];
}
export const KEYS = ['pel', 'pr', 'ch', 'hd', 'hR', 'wR', 'hL', 'sh', 'fL', 'fR', 'eR', 'eL', 'face'] as const;
const FIVE = new Set<string>(['fL', 'fR', 'face']);
/** From this place on, a part's numbers are angles (mixed the short way round). */
const TURNS: Partial<Record<keyof KP, number>> = { pr: 0, ch: 0, hd: 0, fL: 3, fR: 3 };
const TAU = Math.PI * 2;

export const newPose = (): KP => Object.fromEntries(KEYS.map((k) => [k, FIVE.has(k) ? [0, 0, 0, 0, 0] : [0, 0, 0]])) as unknown as KP;
export function copyP(out: KP, a: KP): KP {
  for (const k of KEYS) for (let i = 0; i < out[k].length; i++) out[k][i] = a[k][i];
  return out;
}
/** `k` of the way from `a` to `b`, into `out` (which may be either). */
export function mixInto(out: KP, a: KP, b: KP, k: number): KP {
  for (const key of KEYS) {
    const o = out[key], p = a[key], q = b[key], turn = TURNS[key] ?? 9;
    for (let i = 0; i < o.length; i++) {
      let d = q[i] - p[i];
      if (i >= turn) d -= Math.round(d / TAU) * TAU;
      o[i] = p[i] + d * k;
    }
  }
  return out;
}
/** As mixInto, a foot with somewhere to go lifted on the way: a step, not a slide. */
export function stepInto(out: KP, a: KP, b: KP, k: number): KP {
  const arc = Math.sin(Math.PI * clamp(k)), L = Math.hypot(b.fL[0] - a.fL[0], b.fL[2] - a.fL[2]), R = Math.hypot(b.fR[0] - a.fR[0], b.fR[2] - a.fR[2]);
  mixInto(out, a, b, k);
  out.fL[1] += arc * Math.min(0.12, Math.max(0, L - 0.05) * 0.4);
  out.fR[1] += arc * Math.min(0.12, Math.max(0, R - 0.05) * 0.4);
  return out;
}

/** Key poses with how each is arrived at: `e` over 1 snaps in and settles, 1 straight through. */
export type Key = [t: number, p: KP, e?: number];
export function keyed(out: KP, keys: Key[], t: number): KP {
  let i = 0;
  while (i < keys.length - 2 && keys[i + 1][0] <= t) i++;
  const [a, pa] = keys[i], [b, pb, e = 1] = keys[i + 1], k = clamp((t - a) / Math.max(1e-4, b - a));
  return mixInto(out, pa, pb, e > 1 ? 1 - (1 - k) ** e : k);
}

/** How long one source of poses takes to give way to another (s). */
export const BLEND = 0.09;
/** What is shown, crossing over from whatever it last showed each time the source (`key`) changes. */
export class Shown {
  readonly p = newPose();
  /** What was showing when the source last changed. */
  readonly was = newPose();
  private key = '';
  private at = -9;
  /** `cut`: this source starts from `was` by itself, no crossing needed. True when the source has just changed. */
  turn(key: string, now: number, cut = false): boolean {
    if (key === this.key) return false;
    const first = !this.key;
    copyP(this.was, this.p);
    this.key = key;
    this.at = first || cut ? -9 : now;
    return true;
  }
  show(to: KP, now: number, span = BLEND): KP {
    const k = clamp((now - this.at) / span);
    return k >= 1 ? copyP(this.p, to) : mixInto(this.p, this.was, to, k * k * (3 - 2 * k));
  }
}
