/**
 * The crisp goblin's own moves, on the room's numbers: standing (its own clock, so no two of a pack move as one), the
 * run by the ground it covers with the odd scramble on one hand (gobpose3d.ts `run`), the knife's threat, strike and
 * recovery by the attack's own time, staggered; and a blow's recoil laid over any of it, along the way the blow went
 * (gobhit3d.ts reads which). `gobPose` says '' for what today's figure poses (gobread.ts reads it).
 */
import type { Enemy } from '../../../sim/types';
import { sprinting } from '../../../sim/chase';
import { HIT } from '../../hitways';
import { feet, type Gait, type Walker } from './gait';
import { clamp, lerp } from './kit';
import { BACK, COWER, GLARE, HURT, PROWL, SNARLS, STRIKE, THREAT } from './gobkeys';
import { copyP, keyed, mixInto, newPose, stepInto, type KP } from './pose';

/** Its walk, a creep, and its run, quick and low. */
export const CREEP: Gait = { stance: 0.62, reach: 0.42, lift: 0.1 }, SCURRY: Gait = { stance: 0.38, reach: 0.52, lift: 0.24 };
/** The share of a wind-up spent getting into the threat, and the last of it with the eyes wide (s), as gobthreat3d.ts. */
const SET = 0.3, WIDE = 0.16;

/** Restless, `a` how much of it. */
function twitch(p: KP, t: number, a: number): KP {
  const b = Math.sin(t * 4.2) * a, s = Math.sin(t * 2.1) * a, j = Math.max(0, Math.sin(t * 1.3 + 1)) ** 12 * a;
  (p.pel[0] += s * 0.022), (p.pel[1] += b * 0.012), (p.pr[2] += s * 0.06), (p.ch[0] += b * 0.035), (p.ch[1] += s * 0.08);
  (p.hd[0] -= b * 0.03), (p.hd[1] -= s * 0.12), (p.hd[2] += j * 0.5 + s * 0.05), (p.face[1] += j), (p.face[2] += b * 0.05);
  (p.hR[1] += s * 0.03), (p.hR[2] += b * 0.018), (p.wR[0] += s * 0.22), (p.wR[1] += b * 0.1), (p.hL[1] -= s * 0.03), (p.hL[2] -= b * 0.02);
  return p;
}

/** Standing: `turned` how far it has turned on the spot, stepping round. */
export function prowl(out: KP, id: number, t: number, turned = 0, turning = 0): KP {
  // (Held on twentieths of a second, like drawn frames.)
  const at = Math.floor((t + id * 1.713) * 20) / 20, every = 5 + (id % 4) * 0.9;
  keyed(out, SNARLS, (at % every) - every + 1.8);
  twitch(out, at, 1);
  const s = Math.sin(turned * 3.2) * turning;
  (out.fL[1] += 0.09 * Math.max(0, s)), (out.fR[1] += 0.09 * Math.max(0, -s)), (out.pel[1] += 0.02 * Math.abs(s));
  return out;
}

const fast = newPose(), creep = newPose();
/** Going: a creep to a run by its pace; `scr` how much of a scramble. */
export function scurry(out: KP, w: Walker, full: number, scr: number): KP {
  const k = w.run(full), a = w.phase * Math.PI * 2, s = Math.sin(a + 0.9), two = Math.cos(a * 2 - 1.6), p = fast;
  copyP(p, PROWL);
  (p.pel[0] = 0), (p.pel[1] = lerp(0.42, 0.36, scr) + two * 0.035), (p.pel[2] = 0);
  (p.pr[0] = lerp(0.6, 0.8, scr)), (p.pr[1] = s * 0.35), (p.ch[0] = lerp(1.0, 1.22, scr) + two * 0.07), (p.ch[1] = -s * 0.4), (p.ch[2] = 0);
  (p.hd[0] = -0.12 - two * 0.06), (p.hd[1] = s * 0.1), (p.hd[2] = s * 0.08);
  (p.face[0] = 0.35 + two * 0.12), (p.face[1] = -1.1), (p.face[2] = 0.25 + two * 0.22), (p.face[3] = 1.1), (p.face[4] = 0.95);
  (p.hR[0] = -0.36), (p.hR[1] = 0.52 + two * 0.02), (p.hR[2] = -0.02 - s * 0.24), (p.wR[0] = -0.45), (p.wR[1] = 0.12), (p.wR[2] = -0.85);
  // The free hand pumping, or down on the ground and clawing it by, a stride of its own opposite the near foot's.
  const c = Math.cos(a - 0.6);
  (p.hL[0] = lerp(0.3, 0.2, scr)), (p.hL[1] = lerp(0.4 - s * 0.1, 0.04 + Math.max(0, -Math.sin(a - 0.6)) * 0.2, scr)), (p.hL[2] = lerp(0.36 + s * 0.24, 0.42 + c * 0.24, scr));
  (p.eR[1] = 0.5), (p.eL[1] = 0.5), (p.eR[2] = p.eL[2] = -0.4);
  feet(p, w, full, 0.08);
  const q = creep;
  copyP(q, PROWL);
  (q.pel[0] = s * 0.03), (q.pel[1] = 0.4 + two * 0.015), (q.pr[1] = s * 0.2), (q.ch[0] = 0.7), (q.ch[1] = -s * 0.2), (q.hR[2] -= s * 0.06), (q.hL[2] += s * 0.08), (q.face[1] = -0.3);
  feet(q, w, full, 0.11, -0.03);
  // (Backing off, it does not lean into it.)
  if (w.back) (p.pr[0] = 0.2), (p.ch[0] = 0.7);
  return mixInto(out, q, p, k);
}

/** The knife, `t` into it, from the pose `was` it began in: snapped into the threat, held dead still, struck inside `active`. */
export function knifePose(out: KP, t: number, a: { windup: number; active: number; recover: number }, was: KP): KP {
  if (t < a.windup) {
    const q = clamp(t / Math.max(0.01, a.windup * SET));
    return q < 1 ? stepInto(out, was, THREAT, 1 - (1 - q) ** 3) : copyP(out, THREAT);
  }
  if (t < a.windup + a.active) return keyed(out, STRIKE, (t - a.windup) / a.active);
  return keyed(out, BACK, clamp((t - a.windup - a.active) / Math.max(0.05, a.recover)));
}

function hurting(out: KP, id: number, t: number): KP {
  const glare = Math.floor(t * 2.5 + id * 0.37) % 4 === 3, heave = Math.floor(t * 5 + id) % 2, m = id % 2 ? 1 : -1;
  copyP(out, glare ? GLARE : HURT);
  (out.ch[0] -= heave * 0.07), (out.hL[1] += heave * 0.02), (out.pr[2] *= m), (out.ch[2] *= m), (out.hd[2] *= m), (out.pel[0] *= m);
  return out;
}

export interface GobNow { e: Enemy; t: number; walk: Walker; full: number; scr: number; turned: number; turning: number; was: KP }
/** What it is doing has a pose of its own: into `out`, and its name; '' when today's figure poses it. */
export function gobPose(out: KP, n: GobNow): string {
  const { e, t } = n, a = e.attack;
  if (e.act === 'attack') return a && a.kind === 'stab' && a.arc > 40 ? (knifePose(out, a.t, a, n.was), 'knife') : '';
  if (e.act === 'stunned') return hurting(out, e.id, t), 'hurt';
  if (e.act === 'flinch') return copyP(out, COWER), 'cower';
  if (e.feeding || e.snareUntil > t || (e.act !== 'idle' && e.act !== 'chase')) return '';
  if (e.moving) return scurry(out, n.walk, n.full, n.scr), 'run';
  return prowl(out, e.id, t, n.turned, n.turning), 'prowl';
}
/** Is it down on one hand this stretch? A different few strides for each, and always in a chase's burst (as gobpose3d.ts). */
export const scrambling = (e: Enemy, t: number, walked: number): boolean => (e.id * 7 + Math.floor(walked / 2.2)) % 3 === 0 || sprinting(e, t) === 'burst';

/** A blow as gobhit3d.ts reads it: along the goblin's facing (`bf`, back is under 0) and across it (`bs`, to its left), each -1 to 1. */
export interface Blow { at: number; bf: number; bs: number; heavy: boolean; n: number }
const reel = newPose();
/** Thrown by a blow, all the way at once and held (HIT), then straight back: `p` as it stands, `u` seconds after. */
export function recoil(p: KP, h: Blow, u: number, id: number): KP {
  const hold = h.heavy ? HIT.holdHeavy : HIT.hold;
  if (u < 0 || u >= hold + HIT.back) return p;
  const m = h.heavy ? 1.2 : 0.8, k = u < hold ? 1 : 1 - (u - hold) / HIT.back, s = id % 2 ? 1 : -1, f = h.bf * m, l = h.bs * m, back = f < 0, r = reel;
  copyP(r, PROWL);
  // The body goes the way of the blow and the head whips past it; the chest opened, the arms flung, a foot off the ground.
  (r.pel[0] = l * 0.14 + s * 0.02), (r.pel[1] = 0.4 - 0.02 * m), (r.pel[2] = -0.06 + 0.14 * f);
  (r.pr[0] = 0.35 * f), (r.pr[1] = 0.15 + s * 0.4 * m), (r.pr[2] = -0.35 * l + s * 0.06);
  (r.ch[0] = 0.72 + (back ? 1.05 : 0.45) * f), (r.ch[1] = 0.1 + s * 0.6 * m), (r.ch[2] = -0.5 * l + s * 0.12);
  (r.hd[0] = 0.8 * f), (r.hd[1] = s * 0.45 * m), (r.hd[2] = -0.7 * l + s * 0.2);
  (r.face[0] = 0.75), (r.face[1] = -0.6), (r.face[2] = 0.7), (r.face[3] = 1.35), (r.face[4] = 0.4);
  const lag = back ? 0 : -0.3;
  (r.hR[0] = -0.5 - l * 0.1), (r.hR[1] = 0.75), (r.hR[2] = -0.1 + lag), (r.wR[0] = -0.6), (r.wR[1] = 0.7), (r.wR[2] = -0.3);
  (r.hL[0] = 0.55 - l * 0.1), (r.hL[1] = 0.85), (r.hL[2] = 0.12 + lag), (r.eR[1] = r.eL[1] = -0.5);
  const kick = back ? r.fL : r.fR, stay = back ? r.fR : r.fL;
  (kick[1] = 0.12 * m), (kick[2] = back ? 0.26 : -0.3), (kick[3] = back ? -0.3 * m : 0.8), (stay[1] = 0), (stay[2] = back ? -0.3 : 0.22), (stay[3] = back ? 0.2 : 0);
  return mixInto(p, p, r, k);
}

/** The eyes by what it is doing, over any pose: slits in the threat, wide in the last of it and through the strike, guttering staggered. */
export function gobEyes(p: KP, e: Enemy, t: number): void {
  const a = e.act === 'attack' ? e.attack : null, f = p.face;
  if (a && a.t < a.windup - WIDE) (f[3] = 1.25), (f[4] = 0.5);
  else if (a && a.t < a.windup + a.active) (f[3] = 1.6), (f[4] = 1.7);
  else if (e.act === 'stunned' && Math.floor(t * 9 + e.id) % 3 === 0) f[3] = f[4] = 0;
}
