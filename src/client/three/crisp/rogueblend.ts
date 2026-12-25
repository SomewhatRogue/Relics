/** The crisp Rogue's longer moves, put together from their keys by the room's clock: what he holds, the pounce's flight, the dash the way it goes, the long cut. */
import { CLAWS } from '../../../shared/claws';
import { CUT } from '../../../shared/cuttune';
import { CHARGE, WEAPONS } from '../../../shared/tuning';
import { chargeFull } from '../../../sim/hero';
import type { Hero } from '../../../sim/types';
import { feet } from './gait';
import { clamp, smooth } from './kit';
import type { Now } from './knightmoves';
import { keyed, mixInto, type KP } from './pose';
import { held20 } from './rangeridle';
import type { RogueKit } from './roguearms';
import { COILED, CREEP, FLYING, SPRING, WHEEL } from './rogueclaws';
import { COCKED } from './roguecuts';
import { DASH, FLING, SKID } from './roguekeys';
import { AIM, BREATH, CLOSED, LIFT, STILLNESS, THROUGH } from './rogueskills';

/** The hold, by the room's clock: a knife cocked behind his ear, a breath drawn at the pipe, or the claws' long crouch. */
export function holdPose(out: KP, n: Now, kit: RogueKit, ready: KP): void {
  const { h, now } = n, w = WEAPONS[h.weapon], k = h.actT / Math.max(0.1, chargeFull(w, h) - CHARGE.start), q = held20(now), full = clamp((k - 1) * 6);
  if (kit === 'rapier') {
    // (His hips work from side to side, quicker as it comes on; at the full he is still but for a tremble.)
    keyed(out, [[0, ready], [0.3, CREEP, 1.8], [0.95, COILED, 1.5]], clamp(k));
    const sway = Math.sin(h.actT * (10 + 9 * clamp(k))) * 0.045 * clamp(k * 2) * (1 - full);
    (out.pel[0] += sway), (out.pr[2] += sway * 1.6), (out.pel[1] -= 0.02 * full);
  } else if (kit === 'daggers') keyed(out, [[0, ready], [0.5, COCKED, 2]], clamp(k)), (out.ch[1] -= 0.12 * clamp(k)), (out.hR[2] -= 0.05 * clamp(k));
  else keyed(out, [[0, ready], [0.22, LIFT, 1.5], [0.45, AIM, 1.6], [1, BREATH, 1.2]], clamp(k));
  const m = 0.004 + 0.008 * full;
  (out.hR[0] += Math.sin(q * 47) * m), (out.hR[1] += Math.cos(q * 61) * m), (out.hL[1] += Math.sin(q * 53) * m);
  if (h.moving) {
    const low = out.pel[1];
    feet(out, n.walk, n.full, 0.13, out.pel[2] * 0.5, 0.75), (out.pel[1] = Math.max(low, 0.56)), (out.hR[1] += out.pel[1] - low), (out.hL[1] += out.pel[1] - low);
    out.pr[1] = out.pr[1] * 0.5 + Math.atan2(n.walk.dx, Math.max(0.2, n.walk.dz)) * 0.5;
  }
}

/** In the air: off low, stretched out long, wheeled over (today's figure turns him) with both fans up. */
export function flyPose(out: KP, h: Hero, was: KP): string {
  keyed(out, [[0, was], [0.14, SPRING, 1.4], [0.36, FLYING, 1.5], [0.58, FLYING], [0.88, WHEEL, 1.3], [1, WHEEL]], clamp(h.actT / CLAWS.pounce.air));
  return 'fly';
}
/** The dash the way it goes, and out of it on a skid (between, he is gone: dashfx3d.ts). */
export function dashPose(out: KP, h: Hero, was: KP): string {
  const k = clamp(h.actT / WEAPONS[h.weapon].dodge.time), on = h.rollDx * h.fx + h.rollDy * h.fy, side = h.rollDx * h.fy - h.rollDy * h.fx, from = on < -0.35 ? FLING : DASH;
  k < 0.7 ? keyed(out, [[0, was], [0.1, from, 1.5], [1, from]], k) : mixInto(out, from, SKID, smooth((k - 0.7) / 0.3));
  const a = Math.atan2(side, Math.max(0.25, Math.abs(on))) * (on < -0.35 ? -0.5 : 0.8) * (1 - clamp((k - 0.7) / 0.3));
  for (const r of [out.pr, out.ch]) r[1] += a;
  return 'dash';
}

/** His Deep skill (shared/cuttune.ts): not a hair moving, then through them, then the blade put slowly away. */
export function longPose(out: KP, t: number, ready: KP): string {
  const a = CUT.stance, b = a + CUT.dash, c = CUT.sheathe;
  keyed(out, [[0, ready], [0.16, STILLNESS, 2], [a, STILLNESS], [a + CUT.dash * 0.6, THROUGH, 2], [b + c * 0.25, THROUGH], [b + c * 0.8, CLOSED, 1.3], [9, CLOSED]], t);
  return 'long';
}
