/** The crisp Ranger stood still: she breathes, shifts, and now and then does something with herself. Held on twentieths of a second, like drawn frames. */
import { clamp, smooth } from './kit';
import type { KP } from './pose';
import { REACH, SHADE } from './rangerkeys';

/** At rest, how often she does something with herself, from when, and for how long (s). */
const FIDGET = { every: 9.5, from: 5, for: 2.8 };
export const held20 = (t: number) => Math.floor(t * 20) / 20;

export function breathe(p: KP, now: number): void {
  const t = held20(now), b = Math.sin(t * 2), s = Math.sin(t * 0.9 + 0.6);
  p.pel[0] += s * 0.012, (p.pel[1] -= (0.5 + 0.5 * b) * 0.01), (p.ch[0] += b * 0.02), (p.ch[1] += s * 0.035), (p.hd[0] -= b * 0.014), (p.hd[1] += s * 0.06), (p.hR[1] += b * 0.012);
  if (p.face[2] < 0.5) p.hR[2] += s * 0.012;
}
/** Stood a while: she shades her eyes and looks the land over, or counts her arrows by feel. */
export function fidget(p: KP, t: number, away: boolean): void {
  const c = (t % FIDGET.every) - FIDGET.from, k = clamp(c / FIDGET.for);
  if (c < 0 || k >= 1) return;
  const q = smooth(clamp(Math.min(k, 1 - k) / 0.16)), look = Math.floor(t / FIDGET.every) % 2 === 0, j = held20(t), at = look ? SHADE : REACH;
  for (let i = 0; i < 3; i++) p.hR[i] += (at.hR![i] - p.hR[i]) * q, (p.eR[i] += (at.eR![i] - p.eR[i]) * q);
  if (look) {
    const turn = 0.75 * Math.sin(smooth(clamp((k - 0.14) / 0.72)) * Math.PI * 2);
    (p.hd[1] += turn * q), (p.ch[1] += turn * 0.3 * q), (p.hd[0] -= 0.06 * q);
    // (The hand goes round with her brow.)
    (p.hR[0] += Math.sin(turn) * 0.13 * q), (p.hR[2] += (Math.cos(turn) - 1) * 0.12 * q);
  } else (p.hd[1] -= 0.5 * q), (p.hR[1] += Math.sin(j * 9) * 0.02 * q), (p.hR[0] += Math.sin(j * 5) * 0.025 * q);
  if (away) p.pr[2] += 0.03 * q;
}
