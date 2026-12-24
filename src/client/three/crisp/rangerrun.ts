/**
 * The crisp Ranger getting about: light and long where the knight drives, up on her toes, the free arms working. With the bow in hand
 * the longbow trails level at her hip, the short bow swings with the arm, the crossbow is hugged across her. Feet by the ground
 * (gait.ts), as everyone's.
 */
import type { BowKind } from './bowshape';
import { feet, type Walker } from './gait';
import { K } from './knightkeys';
import { copyP, mixInto, newPose, type KP } from './pose';
import { AWAY, BASE_R, EASY } from './rangerkeys';

const fast = newPose(), slow = newPose();
/** The bow arm at a run and at a walk: the hand, the way the bow shoots, the elbow, how it is tipped and (the crossbow) the right hand on it. */
const RUNS: Record<BowKind, (c: number, two: number) => Partial<KP>> = {
  longbow: (c, two) => ({ hL: [0.37, 0.98 + two * 0.03, 0.02 - c * 0.12], sh: [0.12, -0.95, 0.3 + c * 0.06], eL: [0.6, 0.1, -0.9], face: [0, 0, 0, 0, 0] }),
  shortbow: (c, two) => ({ hL: [0.34, 1.0 + two * 0.03, 0.1 - c * 0.22], sh: [0.25, -0.8, 0.55 + c * 0.1], eL: [0.5, 0, -0.9], face: [-0.25, 0, 0, 0, 0] }),
  crossbow: (c, two) => ({ hL: [0.17, 1.2 + two * 0.03, 0.42 - c * 0.02], sh: [0.62, 0.55, 0.5], eL: [0.8, -0.6, 0], hR: [-0.1, 1.05, 0.3], eR: [-0.9, 0, -0.5], face: [0, 0, 1, 0, 0] }),
};

export function rangerRun(out: KP, w: Walker, full: number, kind: BowKind, away: boolean, sword: boolean): KP {
  const k = w.run(full), a = w.phase * Math.PI * 2, s = Math.sin(a + 0.9), c = Math.cos(a - 0.3), two = Math.cos(a * 2 - 1.6), sway = Math.cos(a + 0.6);
  // (Copied number by number: the keys are everyone's, and the feet are written over them below.)
  copyP(fast, K({
    pel: [sway * 0.014, 0.89 + two * 0.05, 0], pr: [0.14, s * 0.3, sway * 0.07], ch: [0.34 + two * 0.03, -0.04 - s * 0.36, -sway * 0.05], hd: [-0.04 - two * 0.03, -s * 0.05, 0],
    hR: [-0.29, 1.0 + Math.max(0, c) * 0.2, 0.08 + c * 0.27], eR: [-0.45, -0.1, -1], hL: [0.29, 1.0 + Math.max(0, -c) * 0.2, 0.08 - c * 0.27], eL: [0.45, -0.1, -1],
    ...(away ? {} : RUNS[kind](c, two)), ...(sword ? { hR: [-0.38, 0.98, -0.06 + c * 0.14], wR: [-0.25, -0.2, -0.95] } : {}),
  }, BASE_R));
  const easy = away ? AWAY : EASY[kind], hang = away || kind === 'shortbow' ? 0.15 : 0.03;
  copyP(slow, K({
    pel: [sway * 0.02, 0.905 + two * 0.013, 0], pr: [0.03, s * 0.16, sway * 0.04], ch: [easy.ch[0] + 0.05, -0.05 - s * 0.13, 0], hd: [0.03, 0, 0],
    hR: [-0.28, 0.87 + two * 0.01, 0.06 + c * 0.16], hL: [Math.max(0.27, easy.hL[0] - 0.05), (away ? 0.88 : easy.hL[1] + 0.05) + two * 0.01, 0.1 - c * hang],
  }, easy));
  if (sword) (slow.hR = [-0.34, 0.95, 0.24]), (slow.wR = [0.1, 0.3, 0.95]);
  feet(fast, w, full, 0.07), feet(slow, w, full, 0.08);
  // (Going backwards she leans off it, not into it.)
  if (w.back) (fast.ch[0] = 0.04), (fast.pr[0] = -0.04), (slow.ch[0] -= 0.05);
  mixInto(out, slow, fast, k);
  out.pr[1] += Math.atan2(w.dx, Math.max(0.2, w.dz)) * 0.4;
  return out;
}
