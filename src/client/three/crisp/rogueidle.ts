/** The crisp Rogue stood still, which he never is: his weight goes from foot to foot, his hands weave, his head comes round; and now and then he spins a blade over his knuckles, or draws one claw down the others. Held on twentieths of a second, like drawn frames. */
import { clamp, smooth } from './kit';
import type { KP } from './pose';
import type { RogueKit } from './roguearms';
import { held20 } from './rangeridle';

/** How often he does something with himself, from when, and for how long (s). */
const FIDGET = { every: 6.5, from: 3, for: 1.7 };

/** `a` how much: all of it on guard, about half at ease. */
export function weave(p: KP, now: number, a: number): void {
  const t = held20(now), s = Math.sin(t * 1.9), b = Math.sin(t * 3.8 + 0.7), c = Math.cos(t * 1.9 + 0.4), look = Math.sin(t * 0.8) * Math.sin(t * 0.37 + 1);
  p.pel[0] += s * 0.062 * a, (p.pel[1] -= (0.5 + 0.5 * b) * 0.04 * a), (p.pr[2] += s * 0.07 * a), (p.ch[0] += b * 0.04 * a), (p.ch[1] += c * 0.14 * a), (p.ch[2] -= s * 0.08 * a), (p.fR[3] += Math.max(0, s) * 0.3 * a), (p.fL[3] += Math.max(0, -s) * 0.22 * a), (p.hd[1] += look * 0.3 - c * 0.04 * a);
  p.hR[0] += s * 0.035 * a, (p.hR[1] += Math.sin(t * 3.8 + 1.6) * 0.055 * a), (p.hR[2] += c * 0.06 * a), (p.hL[0] += s * 0.035 * a), (p.hL[1] += Math.sin(t * 3.8 - 0.5) * 0.055 * a), (p.hL[2] -= c * 0.06 * a);
  p.wR[1] += Math.sin(t * 3.8 + 2.4) * 0.2 * a, (p.sh[1] += Math.sin(t * 3.8 + 0.4) * 0.2 * a);
}

/** Stood a while: `t` seconds of it. */
export function rogueFidget(p: KP, t: number, kit: RogueKit, away: boolean): void {
  const c = (t % FIDGET.every) - FIDGET.from, k = clamp(c / FIDGET.for);
  if (c < 0 || k >= 1) return;
  const q = smooth(clamp(Math.min(k, 1 - k) / 0.2)), odd = Math.floor(t / FIDGET.every) % 2 === 1, j = held20(t);
  if (away) {
    // Looks behind him, one side, then the other.
    const turn = (odd ? -1 : 1) * 0.95 * q;
    return void ((p.hd[1] += turn), (p.ch[1] += turn * 0.35), (p.hd[0] += 0.05 * q));
  }
  if (kit === 'rapier') {
    // One claw drawn down the others, up at his side where he can see them.
    const to: Partial<KP> = { hR: [-0.46, 1.12 + Math.sin(j * 7) * 0.03, 0.26], wR: [-0.25, 0.95, 0.1], eR: [-0.9, -0.1, -0.3], hL: [-0.12, 1.2 + Math.sin(j * 9) * 0.06, 0.46], sh: [-0.85, 0.45, 0], eL: [0.9, 0, 0] };
    for (const key of Object.keys(to) as (keyof KP)[]) for (let i = 0; i < 3; i++) p[key][i] += (to[key]![i] - p[key][i]) * q;
    return void ((p.hd[0] += 0.15 * q), (p.hd[1] -= 0.45 * q));
  }
  // The right blade tossed over his knuckles, twice round, caught.
  const spin = smooth(clamp((k - 0.2) / 0.55)) * Math.PI * 4, up = Math.sin(clamp((k - 0.2) / 0.55) * Math.PI);
  for (let i = 0; i < 3; i++) p.hR[i] += ([-0.46, 1.12, 0.26][i] - p.hR[i]) * q;
  const at = Math.atan2(p.wR[1], -p.wR[0]) + spin;
  if (k > 0.2 && k < 0.75) (p.wR = [-Math.cos(at), Math.sin(at), 0.25]), (p.hR[1] += 0.05 * up);
  p.hd[0] += 0.12 * q, (p.hd[1] -= 0.35 * q);
}
