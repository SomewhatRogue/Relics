/**
 * The crisp Rogue getting about: bent low over long quick strides, his arms back and out behind him with the blades trailing, hardly
 * pumping (Kyle, 2026-12-06: "the rogue's arms pump too much"); at a walk a prowl, heel to toe, the shoulders rolling. Feet by the ground
 * (gait.ts), as everyone's.
 */
import { feet, type Walker } from './gait';
import { K } from './knightkeys';
import { copyP, mixInto, newPose, type KP } from './pose';
import type { RogueKit } from './roguearms';
import { EASY_R, LOOSE, READY_R } from './roguekeys';

const fast = newPose(), slow = newPose();
/** `c` the stride's swing. What each kit's hands do differently at a run: the claws spread wider, the pipe carried up out of the way. */
const RUNS: Record<RogueKit, (c: number) => Partial<KP>> = {
  daggers: () => ({}),
  rapier: (c) => ({ hR: [-0.58, 0.98 + c * 0.045, -0.12 + c * 0.07], wR: [-0.8, 0.35, -0.5], hL: [0.58, 0.98 - c * 0.045, -0.12 - c * 0.07], sh: [0.8, 0.35, -0.5] }),
  poisoner: (c) => ({ hL: [0.5, 1.0, 0.02 - c * 0.05], sh: [0.62, 0.62, -0.45], eL: [0.8, 0.3, -0.6] }),
};
export function rogueRun(out: KP, w: Walker, full: number, kit: RogueKit, away: boolean, wary: boolean): KP {
  const k = w.run(full), a = w.phase * Math.PI * 2, s = Math.sin(a + 0.9), c = Math.cos(a - 0.3), two = Math.cos(a * 2 - 1.6), sway = Math.cos(a + 0.6);
  copyP(fast, K({
    pel: [sway * 0.018, 0.77 + two * 0.04, 0], pr: [0.3, s * 0.26, sway * 0.08], ch: [0.82 + two * 0.03, -0.02 - s * 0.24, -sway * 0.07], hd: [0.12 - two * 0.03, -s * 0.04, 0],
    hR: [-0.5, 0.93 + two * 0.02 + c * 0.045, -0.2 + c * 0.08], wR: [-0.66, 0.05, -0.75], eR: [-0.6, 0.55, -0.5], hL: [0.5, 0.93 + two * 0.02 - c * 0.045, -0.2 - c * 0.08], sh: [0.66, 0.05, -0.75], eL: [0.6, 0.55, -0.5],
    // (Hands empty he is lower still, elbows bent, the fists carried back at his ribs.)
    ...(away ? { pel: [sway * 0.018, 0.75 + two * 0.045, 0], ch: [0.9 + two * 0.03, -0.02 - s * 0.26, -sway * 0.07], hR: [-0.4, 0.96, -0.16 + c * 0.12], hL: [0.4, 0.96, -0.16 - c * 0.12], eR: [-0.7, 0.7, -0.4], eL: [0.7, 0.7, -0.4] } : RUNS[kit](c)),
  }, READY_R[kit]));
  const easy = away ? LOOSE : wary ? READY_R[kit] : EASY_R[kit], low = away ? 0.86 : wary ? 0.7 : 0.8;
  copyP(slow, K({
    pel: [sway * 0.03, low + two * 0.012, 0], pr: [0.06, s * 0.16, sway * 0.06], ch: [easy.ch[0] + 0.06, easy.ch[1] * 0.4 - s * 0.17, -sway * 0.05], hd: [0.03, 0, 0],
    hR: [easy.hR[0], easy.hR[1] + two * 0.01, easy.hR[2] + c * (away ? 0.13 : 0.07)], hL: [easy.hL[0], easy.hL[1] + two * 0.01, easy.hL[2] - c * (away ? 0.13 : 0.07)],
  }, easy));
  feet(fast, w, full, 0.08), feet(slow, w, full, 0.1);
  // (Going backwards he keeps low and sits back off it, blades up between him and what he is leaving.)
  if (w.back) {
    Object.assign(fast, { ch: [0.36, -s * 0.2, 0], pr: [0, s * 0.2, 0], hd: [0.02, 0, 0] });
    if (!away) { const g = READY_R[kit]; (fast.hR = g.hR.slice()), (fast.wR = g.wR.slice()), (fast.eR = g.eR.slice()), (fast.hL = g.hL.slice()), (fast.sh = g.sh.slice()), (fast.eL = g.eL.slice()), (fast.hR[1] += 0.1), (fast.hL[1] += 0.1); }
    slow.ch[0] -= 0.08;
  }
  mixInto(out, slow, fast, k);
  out.pr[1] += Math.atan2(w.dx, Math.max(0.2, w.dz)) * 0.45, (out.ch[1] += Math.atan2(w.dx, Math.max(0.2, w.dz)) * 0.15);
  return out;
}
