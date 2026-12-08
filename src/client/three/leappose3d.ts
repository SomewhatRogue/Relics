/**
 * The Warrior's LEAP on the jointed figure (sim/leap.ts): crouched through the windup, rising in an arc with the
 * arms thrown up and the knees tucked, then coming down with the arms and shield driven low, and a crouch on
 * the landing. Rough on purpose: the room's numbers stay the truth. `h.leap.air` (0..1) is the height of the arc.
 */
import { WARRIOR_LEAP, RELICS } from '../../shared/tuning';
import type { Hero } from '../../sim/types';
import type { HeroFig } from './heroes3d';

const ease = (k: number) => 1 - (1 - Math.min(1, Math.max(0, k))) ** 2;

export function leapPose(f: HeroFig, h: Hero): void {
  // The windup: down into a crouch, the arms drawn back.
  if (h.act === 'throw' && h.relic === 'horn' && !h.signing) {
    const k = ease(h.actT / RELICS.horn.windup);
    f.mid.position.y -= 0.16 * k;
    f.mid.rotation.x = 0.3 * k;
    f.legs[0].rotation.x = f.legs[1].rotation.x = -0.7 * k;
    f.aR.rotation.x = f.aL.rotation.x = 0.5 * k;
    return;
  }
  const l = h.leap;
  if (!l) return;
  const k = Math.min(1, h.actT / WARRIOR_LEAP.air), rising = k < 0.5;
  f.root.position.y += l.air * WARRIOR_LEAP.height;
  f.mid.rotation.x = rising ? -0.15 : 0.35;
  f.legs[0].rotation.x = -1.1 * l.air;
  f.legs[1].rotation.x = -0.6 * l.air;
  f.aR.rotation.x = rising ? -2.8 : -0.7 + (1 - k) * -2;
  f.aL.rotation.x = rising ? -2.4 : -1.2;
  // Nearly down: knees bending for the landing.
  if (k > 0.85) (f.mid.position.y -= 0.14 * ease((k - 0.85) / 0.15)), (f.legs[0].rotation.x = f.legs[1].rotation.x = -0.8);
}
