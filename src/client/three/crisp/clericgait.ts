/** How the crisp Cleric goes about (heavy and square, his weight over his feet, the arms not pumping: Kyle, 2026-11-30, of the slower classes), what he does with himself stood still, and a whole pose turned about him. */
import type { ClericKit } from './clericarms';
import { TURN } from './clericblows';
import { AWAY_C, BASE_C, BOWED, EASY_C, TEND } from './clerickeys';
import { feet, type Walker } from './gait';
import { clamp, smooth } from './kit';
import { K } from './knightkeys';
import { copyP, mixInto, newPose, stepInto, type KP } from './pose';
import type { Clock } from './rangerblend';
import { held20 } from './rangeridle';

const fast = newPose(), slow = newPose();
/** What he has in his right hand as he runs (`c` the arm's swing, `two` the bob). */
const RUNS: Record<ClericKit, (c: number, two: number) => Partial<KP>> = {
  mace: (c, two) => ({ hR: [-0.43, 1.2 + two * 0.03, 0.16 + c * 0.07], wR: [-0.14, 0.95, -0.24 - c * 0.12], eR: [-0.7, -0.6, -0.5] }),
  censer: (c, two) => ({ hR: [-0.43, 1.12 + two * 0.03, 0.18 + c * 0.07], wR: [-0.14, 0.82, -0.54 - c * 0.06], eR: [-0.7, -0.5, -0.5] }),
  flail: (c, two) => ({ hR: [-0.4, 1.34 + two * 0.03, 0.14 + c * 0.04], wR: [-0.16, 0.34, -0.93], eR: [-0.6, -0.7, 0.1] }),
};
export function clericRun(out: KP, w: Walker, full: number, kit: ClericKit, away: boolean): KP {
  const k = w.run(full), a = w.phase * Math.PI * 2, s = Math.sin(a + 0.9), c = Math.cos(a - 0.3), two = Math.cos(a * 2 - 1.6), sway = Math.cos(a + 0.6), bare = kit === 'flail';
  copyP(fast, K({
    pel: [sway * 0.03, 0.865 + two * 0.042, 0], pr: [0.14, s * 0.24, sway * 0.07], ch: [0.32 + two * 0.03, -0.05 - s * 0.24, -sway * 0.05], hd: [0 - two * 0.03, -s * 0.04, 0],
    // (The arm with the censer held out from him, so it swings clear; an empty one works from the shoulder.)
    hR: [-0.37, 1.03 + Math.max(0, c) * 0.12, 0.08 + c * 0.2], eR: [-0.5, -0.1, -1],
    hL: bare ? [0.37, 1.03 + Math.max(0, -c) * 0.12, 0.08 - c * 0.2] : [0.5, 1.1 + two * 0.02, 0.14 - c * 0.08], eL: bare ? [0.5, -0.1, -1] : [0.6, -0.1, -0.8],
    ...(away ? {} : RUNS[kit](c, two)),
  }, BASE_C));
  const easy = away ? AWAY_C[kit] : EASY_C[kit];
  copyP(slow, K({
    pel: [sway * 0.028, 0.88 + two * 0.014, 0], pr: [0.03, s * 0.14, sway * 0.04], ch: [easy.ch[0] + 0.05, -0.05 - s * 0.1, -sway * 0.02], hd: [0.03, 0, 0],
    hR: [easy.hR[0], easy.hR[1] + two * 0.01, easy.hR[2] + c * (away ? 0.14 : 0.03)], hL: [easy.hL[0], easy.hL[1] + two * 0.01, easy.hL[2] - c * 0.09],
  }, easy));
  feet(fast, w, full, 0.1), feet(slow, w, full, 0.115, 0, 0.92);
  // (Going backwards he leans off it, not into it.)
  if (w.back) (fast.ch[0] = 0.04), (fast.pr[0] = -0.04), (slow.ch[0] -= 0.05);
  mixInto(out, slow, fast, k);
  out.pr[1] += Math.atan2(w.dx, Math.max(0.2, w.dz)) * 0.4;
  return out;
}

/** How often he does something with himself, from when, and for how long (s). The first is while it is still in his hand (tuning.ts STOW.still puts it by). */
export const FIDGET_C = { every: 9, from: 1.9, for: 2.9 };
/** Stood a while: he holds the censer up and swings it to see it burn; or bows his head, a fist to his breast. */
export function clericFidget(p: KP, t: number, kit: ClericKit): void {
  const c = (t % FIDGET_C.every) - FIDGET_C.from, k = clamp(c / FIDGET_C.for);
  if (c < 0 || k >= 1) return;
  const q = smooth(clamp(Math.min(k, 1 - k) / 0.17)), j = held20(t), tend = kit !== 'flail' && Math.floor(t / FIDGET_C.every) % 2 === 0, at = tend ? TEND : BOWED;
  for (const part of ['hL', 'eL'] as const) for (let i = 0; i < 3; i++) p[part][i] += (at[part]![i] - p[part][i]) * q;
  if (tend) (p.hL[0] += Math.sin(j * 4.6) * 0.06 * q), (p.hd[1] += 0.4 * q), (p.hd[0] -= 0.04 * q), (p.face[1] += (0.5 + 0.35 * Math.sin(j * 4.6)) * q);
  else (p.hd[0] += 0.4 * q), (p.ch[0] += 0.08 * q), (p.hd[1] -= 0.05 * q);
}

/** The whole of a pose turned by `a` about where he stands. */
export function turned(p: KP, a: number): KP {
  const c = Math.cos(a), s = Math.sin(a);
  for (const part of [p.pel, p.hR, p.wR, p.hL, p.sh, p.eR, p.eL, p.fL, p.fR]) { const x = part[0], z = part[2]; (part[0] = x * c + z * s), (part[2] = z * c - x * s); }
  (p.pr[1] += a), (p.ch[1] += a), (p.hd[1] += a), (p.fL[4] += a), (p.fR[4] += a);
  return p;
}

const spun = newPose(), TAU = Math.PI * 2;
/** The whole turn round, sword and censer out: wound back against it, once about in the active time, and stood out of it into `rest`. */
export function wholeTurn(out: KP, t: number, s: Clock, was: KP, rest: KP): void {
  const w = s.windup, q = t - w, back = 0.7;
  if (q < 0) return void stepInto(out, was, turned(copyP(spun, TURN), -back), 1 - (1 - clamp(t / w)) ** 2);
  const k = clamp(q / s.active), r = clamp((q - s.active) / s.recover);
  if (r <= 0) return void copyP(out, turned(copyP(spun, TURN), -back + (TAU + back + 0.35) * k ** 0.9));
  turned(copyP(spun, TURN), 0.35 + 0.35 * smooth(clamp(r / 0.35)));
  for (const i of [0, 2]) spun.sh[i] *= 1 - clamp(r / 0.2);
  r < 0.35 ? copyP(out, spun) : stepInto(out, spun, rest, smooth((r - 0.35) / 0.65) * 0.95);
}
