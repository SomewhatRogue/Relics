/**
 * The Warrior's COUNTER stance on the jointed figure (sim/counter.ts): planted, the knees bent and the weight low, the
 * shield arm up and forward; the greatsword held across the body. Rough on purpose: the room's numbers stay the truth.
 */
import { COUNTER } from '../../shared/tuning';
import type { Hero } from '../../sim/types';
import type { HeroFig } from './heroes3d';

const ease = (k: number) => 1 - (1 - Math.min(1, Math.max(0, k))) ** 2;

export function counterPose(f: HeroFig, h: Hero): void {
  if (!h.stance) return;
  // Settling in over the windup of the hold; the open beat after a missed catch sags a little.
  const k = ease(h.actT / 0.12), open = h.actT >= COUNTER.hold ? 0.06 : 0;
  f.mid.position.y -= 0.14 * k + open;
  f.mid.rotation.x = 0.18 * k + open * 2;
  f.legs[0].rotation.x = -0.55 * k;
  f.legs[1].rotation.x = 0.3 * k;
  f.aL.rotation.x = -1.4 * k;
  f.aL.rotation.y = -0.5 * k;
  // The greatsword braced across the body: both hands up on the grip.
  f.aR.rotation.x = h.weapon === 'greatsword' ? -1.2 * k : -0.6 * k;
}
