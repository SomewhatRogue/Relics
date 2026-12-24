/** The crisp Mage stood a while: he sets his hat straight, or holds the light up and turns it over to look at it. On twentieths of a second, like drawn frames. */
import type { MageKit } from '../../../shared/spellbook';
import { clamp, smooth } from './kit';
import { HAT_ON, LOOK_AT } from './magekeys';
import type { KP } from './pose';
import { held20 } from './rangeridle';

/** How often, from when, and for how long (s). */
export const FIDGET_M = { every: 9, from: 4.5, for: 2.4 };
export function mageFidget(p: KP, t: number, kit: MageKit, away: boolean): void {
  const c = (t % FIDGET_M.every) - FIDGET_M.from, k = clamp(c / FIDGET_M.for);
  if (c < 0 || k >= 1) return;
  const q = smooth(clamp(Math.min(k, 1 - k) / 0.18)), j = held20(t), hat = away || Math.floor(t / FIDGET_M.every) % 2 === 0, at = hat ? HAT_ON : LOOK_AT[kit];
  for (const part of ['hL', 'eL', 'hR', 'eR', 'wR'] as const) for (let i = 0; i < 3; i++) if (at[part]) p[part][i] += (at[part]![i] - p[part][i]) * q;
  // (The head goes to the hand: a tug down, twice; or looking up at the light, which answers him.)
  if (hat) (p.hd[0] += 0.14 * q), (p.hd[2] += (-0.08 + 0.05 * Math.sin(j * 8)) * q), (p.hL[1] += 0.02 * Math.sin(j * 8) * q);
  else (p.hd[0] -= 0.05 * q), (p.hd[1] -= 0.45 * q), (p.wR[0] += Math.sin(j * 3) * 0.12 * q), (p.face[1] = (0.35 + 0.25 * Math.sin(j * 6)) * q);
}
