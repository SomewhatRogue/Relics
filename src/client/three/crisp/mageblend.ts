/** How the crisp Mage's keys are timed by the room: a cast by its wind-up, a swing by its active time, a hold by how full it is; and how he goes about, more afloat than afoot. */
import type { MageKit } from '../../../shared/spellbook';
import type { Cast, Hold } from './castkeys';
import { feet, type Walker } from './gait';
import { clamp, smooth } from './kit';
import { K } from './knightkeys';
import { AWAY_M, BASE_M, EASY_M, up } from './magekeys';
import { copyP, keyed, mixInto, newPose, stepInto, type KP } from './pose';
import type { Clock } from './rangerblend';
import type { Cut } from './rangerkeys';

const slowed = (k: number): number => 1 - (1 - clamp(k)) ** 2.2;
/** A spell thrown at `t`: wound up for most of the wind-up, flicked so the arm is out as it goes, run on, then back to `rest`. */
export function castPose(out: KP, c: Cast, t: number, s: Clock, was: KP, rest: KP): KP {
  const w = Math.max(0.02, s.windup), back = s.active + s.recover, q = t - w, turn = 0.68;
  if (t < w * turn) return stepInto(out, was, c.coil, slowed(t / (w * turn)));
  if (q < 0) return stepInto(out, c.coil, c.go, clamp((t - w * turn) / (w * (1 - turn))) ** 1.5);
  if (q < back * 0.45) return mixInto(out, c.go, c.after, smooth(clamp((q - 0.03) / (back * 0.45 - 0.03))));
  return stepInto(out, c.after, rest, smooth(clamp((q - back * 0.45) / (back * 0.55))) * 0.9);
}
/** A swing at `t`: wound up, through its frames in the active time, settled for `by` of the recovery, then back to `rest`. */
export function swingPose(out: KP, c: Cut, t: number, s: Clock, was: KP, rest: KP, by: number): KP {
  const w = s.windup, a = s.active;
  if (t < w) return stepInto(out, was, c.coil, slowed(t / Math.max(0.01, w * 0.85)));
  if (t < w + a) return keyed(out, [[0, c.coil], ...c.cut], (t - w) / a);
  const k = clamp((t - w - a) / Math.max(0.01, s.recover));
  return k < by ? mixInto(out, c.cut[c.cut.length - 1][1], c.settle, k / by) : stepInto(out, c.settle, rest, smooth((k - by) / (1 - by)) * 0.9);
}
/** A spell held at `k` of the way to full, from the pose it was begun in: taken up at once, then drawn on slowly. */
export function holdPose(out: KP, h: Hold, k: number, rest: KP): KP { return keyed(out, [[0, rest], [0.3, h.lift, 1.8], [0.95, h.full, 1.4]], clamp(k)); }
/** Let go. */
export const goPose = (out: KP, h: Hold, t: number, s: Clock, was: KP, rest: KP): KP => castPose(out, { coil: was, go: h.go, after: h.after }, t, s, was, rest);

const fast = newPose(), slow = newPose();
/** What he has in his hand as he runs (`c` the stride's swing, small): the wand up and ahead, the staff slung forward at his side, the blade let trail. */
const RUNS: Record<MageKit, (c: number) => Partial<KP>> = {
  wand: (c) => ({ hR: [-0.4, 1.16, 0.26 + c * 0.05], wR: [-0.26, 0.74, 0.62], eR: [-0.8, -0.4, -0.4] }),
  staff: (c) => ({ hR: [-0.4, 1.08, 0.14 + c * 0.05], wR: up(-0.14, 0.84, 0.52), eR: [-0.7, -0.4, -0.5] }),
  spellblade: (c) => ({ hR: [-0.43, 0.99, -0.06 + c * 0.07], wR: [-0.36, -0.2, -0.91], eR: [-0.7, 0.1, -0.7] }),
};
/** Going about: he hardly rises or falls, leaning into it, the sleeves behind him, small steps under the hem (Kyle, 2026-11-30: "wizard should almost float"). */
export function mageRun(out: KP, w: Walker, full: number, kit: MageKit, away: boolean): KP {
  const k = w.run(full), a = w.phase * Math.PI * 2, s = Math.sin(a + 0.9), c = Math.cos(a - 0.3), two = Math.cos(a * 2 - 1.6), sway = Math.cos(a + 0.6);
  copyP(fast, K({
    pel: [sway * 0.012, 0.9 + two * 0.012, 0], pr: [0.12, s * 0.16, sway * 0.04], ch: [0.27 + two * 0.012, -0.03 - s * 0.14, -sway * 0.03], hd: [0.02, 0, 0],
    // (Put by: both arms let hang a little out and behind, the sleeves blown back off them.)
    hR: [-0.36, 0.98, -0.16 + c * 0.06], eR: [-0.6, 0, -0.9], hL: [0.36, 0.98, -0.14 - c * 0.06], eL: [0.6, 0, -0.9], ...(away ? {} : RUNS[kit](c)),
  }, BASE_M));
  const easy = away ? AWAY_M : EASY_M[kit];
  copyP(slow, K({
    pel: [sway * 0.014, 0.912 + two * 0.007, 0], pr: [0.02, s * 0.1, sway * 0.03], ch: [easy.ch[0] + 0.05, -0.05 - s * 0.07, 0], hd: [0.03, 0, 0],
    hR: [easy.hR[0], easy.hR[1] + two * 0.006, easy.hR[2] + (away ? 0 : c * 0.05)], hL: [easy.hL[0], easy.hL[1] + two * 0.006, easy.hL[2] - (away ? 0 : c * 0.1)],
  }, easy));
  // (At a walk the staff goes with his step, its foot put down ahead of him and left behind.)
  if (!away && kit === 'staff') (slow.hR = [-0.4, 1.2, 0.2 + c * 0.08]), (slow.wR = up(-0.05, 1, 0.08 - c * 0.12));
  feet(fast, w, full, 0.055, 0, 0.5), feet(slow, w, full, 0.07, 0, 0.62);
  // (His feet skim: a lifted knee would hoist the robe up his shins.)
  for (const f of [fast.fL, fast.fR, slow.fL, slow.fR]) (f[1] *= 0.4), (f[3] *= 0.6);
  if (w.back) (fast.ch[0] = 0.0), (fast.pr[0] = -0.04), (slow.ch[0] -= 0.05);
  mixInto(out, slow, fast, k);
  out.pr[1] += Math.atan2(w.dx, Math.max(0.2, w.dz)) * 0.4;
  return out;
}
