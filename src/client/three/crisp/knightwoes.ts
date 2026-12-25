/**
 * What the crisp Warrior does besides standing, going and striking (knightmoves.ts asks here first): hurt, stunned, down, got up again,
 * knelt to get a friend up, and the shield charge. By the room's own numbers; it keeps only what the room does not say: how he lay as
 * he got up, and when a charge ended.
 */
import type { Hero } from '../../../sim/types';
import { Fallen, helpPose } from './fallen';
import { KNIGHT_FALL } from './fallkeys';
import { feet, type Walker } from './gait';
import { clamp, smooth } from './kit';
import type { KnightKit } from './knightarms';
import { CHARGE_K, DAZED_K, DUG_K, HELP_K, STRUCK_K, WINCE_K } from './knighthurt';
import { copyP, mixInto, stepInto, type KP } from './pose';
import { held20 } from './rangeridle';

/** How long he is digging his heels in after a charge (s). */
const DUG = 0.26;
/** The run of the shield charge, and not another thing done in the same act (a leap, a stance: sim/leap.ts, sim/counter.ts). */
export const charging = (h: Hero): boolean => h.act === 'bash' && !h.stance && !h.leap && !h.rush;

/** Reeling, stunned: the weight round from foot to foot, the head after it. */
export function reel(out: KP, at: KP, now: number): void {
  const t = held20(now) * 3.2, s = Math.sin(t), c = Math.cos(t);
  copyP(out, at), (out.pel[0] += s * 0.07), (out.pr[2] += s * 0.08), (out.ch[2] -= s * 0.17), (out.ch[0] += c * 0.08), (out.hd[2] += s * 0.32), (out.hd[1] += c * 0.25), (out.hR[0] += s * 0.08), (out.hL[0] += s * 0.08);
}

export class KnightWoes {
  readonly fallen = new Fallen(KNIGHT_FALL);
  private charged = -9;

  /** His pose for it, into `out`, and its name; '' when it is none of these. `easy`: how he will stand after. */
  pose(out: KP, h: Hero, now: number, walk: Walker, full: number, easy: KP): string {
    const kit = h.weapon as KnightKit, t = h.actT;
    if (h.act === 'down') return this.fallen.down(out, h, now), 'down';
    if (h.act === 'hurt') {
      const d = Math.max(0.2, h.actDur || 0.25), hit = STRUCK_K[kit], bent = WINCE_K[kit];
      if (t < 0.09) copyP(out, hit);
      else if (t < 0.18) stepInto(out, hit, bent, smooth((t - 0.09) / 0.09));
      else mixInto(out, bent, easy, 0.4 * smooth(clamp((t - 0.18) / Math.max(0.05, d - 0.18))));
      return 'hurt';
    }
    if (h.act === 'stun' && !h.hoisted) return reel(out, DAZED_K[kit], now), 'dazed';
    if (charging(h)) {
      copyP(out, CHARGE_K[kit]), (this.charged = now);
      const low = out.pel[1], z = out.pel[2], two = Math.cos(walk.phase * Math.PI * 4 - 1.6);
      feet(out, walk, full, 0.11, z - 0.05, 0.95), (out.pel[1] = low + two * 0.03), (out.hL[1] += two * 0.02);
      return 'charge';
    }
    if (h.act !== 'idle' || h.blocking) return '';
    if (this.fallen.rise(out, h, now, easy)) return 'rise';
    if (helpPose(out, HELP_K, h, now)) return 'help';
    const dug = now - this.charged;
    if (dug < DUG && !h.moving) return stepInto(out, DUG_K[kit], easy, smooth(clamp((dug - 0.1) / (DUG - 0.1)))), 'dug';
    return '';
  }
}
