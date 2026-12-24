/** Two ways the crisp Ranger's poses are put together: her legs under another pose's arms, and a cut of the short sword timed by the room. */
import type { Swing } from '../../../shared/tuning';
import { clamp, smooth } from './kit';
import { K } from './knightkeys';
import { keyed, mixInto, stepInto, type KP } from './pose';
import { BLADED, type Cut } from './rangerkeys';

export type Clock = Pick<Swing, 'windup' | 'active' | 'recover'>;
/** `legs` (hips and feet) under `top`: her hands carried up or down with the hips. */
export const under = (legs: Partial<KP>, top: KP): KP => {
  const dy = (legs.pel?.[1] ?? top.pel[1]) - top.pel[1];
  return K({ ...legs, hR: [top.hR[0], top.hR[1] + dy, top.hR[2]], hL: [top.hL[0], top.hL[1] + dy, top.hL[2]] }, top);
};

/** A cut at `t` seconds in, from the pose `was` it began in. */
export function cutPose(out: KP, c: Cut, t: number, s: Clock, was: KP, by: number): KP {
  const w = s.windup, a = s.active;
  if (t < w) return stepInto(out, was, c.coil, 1 - (1 - clamp(t / Math.max(0.01, w * 0.8))) ** 2.2);
  if (t < w + a) return keyed(out, [[0, c.coil], ...c.cut], (t - w) / a);
  const k = clamp((t - w - a) / Math.max(0.01, s.recover));
  return k < by ? mixInto(out, c.cut[c.cut.length - 1][1], c.settle, k / by) : stepInto(out, c.settle, BLADED, smooth((k - by) / (1 - by)));
}
