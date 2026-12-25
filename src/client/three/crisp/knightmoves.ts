/**
 * The crisp Warrior's own moves: standing, at ease, walking and running, his kit's combo and its held blow, posed from
 * that kit's keys (knightkits.ts) on the room's own numbers: the blow by `actT` against its wind-up, active and
 * recovery, the feet by the ground he covers (gait.ts). Everything else he does is today's figure read as it is posed
 * (rigread.ts): `ownPose` says '' for those.
 */
import type { Hero } from '../../../sim/types';
import { WEAPONS, type Swing } from '../../../shared/weapons';
import { feet, type Walker } from './gait';
import { clamp, smooth } from './kit';
import type { KnightKit } from './knightarms';
import type { Blow } from './knightkeys';
import { KNIGHT_KITS, type KitKeys } from './knightkits';
import type { KnightWoes } from './knightwoes';
import { keyed, mixInto, newPose, stepInto, type KP } from './pose';

/** What today's rig knows of his weapons (rigpose3d.ts stowing) and the leap's landing (skillrig3d.ts). */
export interface RigMarks { fightAt?: number; stowed?: boolean; stowAt?: number; landAt?: number }
export interface Now { h: Hero; u: RigMarks; walk: Walker; full: number; now: number; peace: boolean; swing: () => Pick<Swing, 'windup' | 'active' | 'recover'>; /** What he showed as this blow began. */ was: KP; /** His falls and hurts (knightwoes.ts), kept from frame to frame. */ woes?: KnightWoes }

const breathe = (p: KP, t: number, a: number): KP => {
  const b = Math.sin(t * 2.1) * a, s = Math.sin(t * 1.05 + 0.6) * a;
  (p.pel[0] += s * 0.012), (p.pel[1] -= (0.5 * a + 0.5 * b) * 0.012), (p.ch[0] += b * 0.022), (p.ch[1] += s * 0.03), (p.hd[0] -= b * 0.015), (p.hd[1] += s * 0.05);
  (p.hR[1] += b * 0.014), (p.hR[2] += s * 0.012), (p.hL[1] += b * 0.018), (p.wR[0] += s * 0.05), (p.wR[2] += b * 0.05);
  return p;
};

/** How long after a blow or a block he stands on guard before the blade goes back on his shoulder (s). */
const WARY = 2.5;

const armed = newPose(), stroll = newPose();
/** Walking to running (`k`): `carry` how he holds his arms at a walk, `stowed` nothing in his hands, `arms` his kit's own way of running. */
export function running(out: KP, w: Walker, full: number, carry: KP, stowed: boolean, arms?: KitKeys['run']): KP {
  const k = w.run(full), a = w.phase * Math.PI * 2, s = Math.sin(a + 0.9), c = Math.cos(a - 0.3), two = Math.cos(a * 2 - 1.6), sway = Math.cos(a + 0.6);
  // The run, as the mock has it: low and driving, the blade trailing, the shield up in front.
  Object.assign(armed, {
    pel: [sway * 0.02, 0.86 + two * 0.045, 0], pr: [0.18, s * 0.28, sway * 0.06], ch: [0.42 + two * 0.03, -0.18 - s * 0.32, 0], hd: [0.06 - two * 0.03, -s * 0.05, 0],
    hR: [-0.45, 1.01 + two * 0.03, -0.16 - s * 0.13], wR: [-0.3, -0.12 + s * 0.06, -0.95], hL: [0.2, 1.17 + two * 0.035, 0.46 + s * 0.09], sh: [0.35 + s * 0.12, 0.12, 0.9], eR: [-0.6, 0.2, -0.9], eL: [0.9, -0.5, -0.1],
  });
  // (Hands empty: the arms drive from the shoulder against the legs, elbows near square.)
  if (stowed) Object.assign(armed, { hR: [-0.33, 1.03 + Math.max(0, c) * 0.16, 0.12 + c * 0.24], hL: [0.33, 1.03 + Math.max(0, -c) * 0.16, 0.12 - c * 0.24], eR: [-0.35, -0.2, -1], eL: [0.35, -0.2, -1] });
  else if (arms) Object.assign(armed, arms(s, two));
  Object.assign(stroll, {
    pel: [sway * 0.022, 0.895 + two * 0.014, 0], pr: [0.03, s * 0.14, sway * 0.03], ch: [carry.ch[0] + 0.05, carry.ch[1] * 0.45 - s * 0.12, 0], hd: [0.03, 0, 0],
    hR: [carry.hR[0], carry.hR[1] + two * 0.012, carry.hR[2] + c * (stowed ? 0.17 : 0.06)], wR: carry.wR.slice(), hL: [carry.hL[0], carry.hL[1] + two * 0.012, carry.hL[2] - c * (stowed ? 0.03 : 0.04)], sh: carry.sh.slice(), eR: carry.eR.slice(), eL: carry.eL.slice(),
  });
  feet(armed, w, full, 0.09), feet(stroll, w, full, 0.1);
  // (Going backwards he leans off it, not into it; sideways, his hips turn that way.)
  if (w.back) (armed.ch[0] = 0.06), (armed.pr[0] = -0.04), (stroll.ch[0] -= 0.06);
  mixInto(out, stroll, armed, k);
  out.pr[1] += Math.atan2(w.dx, Math.max(0.2, w.dz)) * 0.4;
  return out;
}

/** Blow `combo` (-1 the held one) at `t` seconds in, from the pose `was` he began it in: wound up through the wind-up, through the strike inside `active`. */
export function blowPose(out: KP, combo: number, t: number, s: { windup: number; active: number; recover: number }, was: KP, kit: KnightKit = 'sword'): KP {
  const keys = KNIGHT_KITS[kit], b: Blow = combo < 0 ? keys.heavy! : keys.blows[Math.min(combo, keys.blows.length - 1)], w = s.windup, a = s.active;
  if (t < w) {
    const k = t / Math.max(0.01, w), q = clamp(k / 0.6);
    return k < 0.6 ? stepInto(out, was, b.coil, 1 - (1 - q) ** 2.4) : mixInto(out, b.coil, b.over, (k - 0.6) / 0.4);
  }
  if (t < w + a) return keyed(out, [[0, b.over], ...b.cut], (t - w) / a);
  const k = clamp((t - w - a) / Math.max(0.01, s.recover)), by = b.by ?? 0.45;
  return k < by ? mixInto(out, b.cut[b.cut.length - 1][1], b.settle, k / by) : stepInto(out, b.settle, keys.guard, smooth((k - by) / (1 - by)) * 0.85);
}

/**
 * The roll, `k` of the way through it: over his shoulders in a ball, low, the sword held out clear of the ground. (Today's
 * figure turns at full length about its waist, its head through the floor; at twice the pixels that shows.)
 */
export function rollPose(out: KP, k: number): KP {
  const a = k * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), mid = 0.66 - 0.2 * Math.sin(Math.PI * k);
  // (A spot on him, turned with him about his middle.)
  const at = (o: number[], x: number, y: number, z: number, up = mid): void => void ((o[0] = x), (o[1] = up + y * c - z * s), (o[2] = y * s + z * c));
  at(out.pel, 0, -0.16, -0.17);
  (out.pr[0] = a + 0.25), (out.ch[0] = a + 1.0), (out.hd[0] = a + 1.45), (out.pr[1] = out.pr[2] = out.ch[1] = out.ch[2] = out.hd[1] = out.hd[2] = 0);
  at(out.hR, -0.3, 0.02, 0.34), at(out.hL, 0.2, 0.08, 0.36), at(out.sh, 0.35, 0.1, 1, 0), at(out.wR, -0.95, 0.1, -0.3, 0);
  at(out.eR, -1, -0.2, -0.2, 0), at(out.eL, 1, -0.3, 0, 0);
  for (const [f, x, y] of [[out.fL, 0.13, -0.42], [out.fR, -0.13, -0.36]] as const) at(f, x, y, 0.1), (f[1] -= 0.09 + (a > 0 ? Math.sin(a + 0.5) * 0.12 : 0)), (f[3] = a + 0.5), (f[4] = 0);
  return out;
}

/** A blow's name, as the source of what is shown (pose.ts Shown). */
export const blowName = (h: Hero): string => (h.heavy ? 'cutH' : `cut${h.combo}`);
/** Is he in a blow that has keys of its own (else today's figure is read: the sword's shield bash, a slide's cut)? */
export const ownBlow = (h: Hero): boolean => h.act === 'attack' && !h.slide && (!h.heavy || !!KNIGHT_KITS[h.weapon as KnightKit].heavy);

/** His own pose for what he is doing now, into `out`, and its name; '' when today's figure poses it. */
export function ownPose(out: KP, n: Now): string {
  const { h, u, walk, full, now } = n, kit = h.weapon as KnightKit, keys = KNIGHT_KITS[kit];
  if (ownBlow(h)) {
    blowPose(out, h.heavy ? -1 : h.combo, h.actT, n.swing(), n.was, kit);
    if (h.moving) feet(out, walk, full, 0.13, out.pel[2] * 0.5, 0.7);
    return blowName(h);
  }
  // (Held back, he strains: a tremble on twentieths of a second, more the longer he holds it.)
  if (h.act === 'charge' && keys.hold) {
    const q = Math.floor(h.actT * 20) / 20, m = 0.008 * clamp(q / 0.6);
    mixInto(out, keys.hold, keys.hold, 0);
    (out.pel[1] -= 0.03 * smooth(clamp(q / 0.5))), (out.hR[0] += Math.sin(q * 47) * m), (out.hR[1] += Math.cos(q * 61) * m), (out.wR[1] += Math.sin(q * 53) * m * 2);
    if (h.moving) feet(out, walk, full, 0.15, out.pel[2] * 0.5, 0.7);
    return 'hold';
  }
  // (The spear's dodge is a hop back, not a roll: today's.)
  if (h.act === 'roll' && !h.pounce && WEAPONS[h.weapon].dodge.kind === 'roll') return rollPose(out, clamp(h.actT / WEAPONS[h.weapon].dodge.time)), 'roll';
  const wary = !n.peace && u.fightAt !== undefined && now - u.fightAt < WARY, carry = u.stowed ? keys.empty : wary ? keys.guard : keys.ease;
  const woe = n.woes?.pose(out, h, now, walk, full, carry);
  if (woe) return woe;
  // (Putting his weapons away, landing from a leap, up with something in his arms: today's.)
  if (h.act !== 'idle' || h.blocking || h.stance || u.stowAt !== undefined || (u.landAt !== undefined && now - u.landAt < 0.24)) return '';
  if (h.moving) return running(out, walk, full, u.stowed ? keys.empty : keys.ease, !!u.stowed, keys.run), u.stowed ? 'go' : 'run';
  // (Held on twentieths of a second, like drawn frames.)
  mixInto(out, carry, carry, 0);
  breathe(out, Math.floor(now * 20) / 20, 1);
  return u.stowed ? 'empty' : wary ? 'guard' : 'ease';
}
