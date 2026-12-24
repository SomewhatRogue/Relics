/** The line a thing leaves in the air behind it: ours one clean stroke tapering back, so it can be followed out; theirs torn short, in soot. */
import { type Kit, roll } from './kit';
import type { Path } from './news';
import { AT, along } from './path';
import { GOLD, OURS, PALE, THEIRS, VENOM, type Tones } from './ramps';

/** Everything with a point that flies straight and stays where it lands. (A heart is HEARTSEEKER's arrow, a bolt the crossbow's.) */
export type Shaft = 'arrow' | 'heart' | 'bolt' | 'knife' | 'dart' | 'javelin';
/** `long`: tiles back; `wide`: half its width, never under `px` pixels; `gone`: how fast it follows after once the thing has stopped (its speed's share); `n`: points along it. */
export interface Streak { tones: Tones; long: number; wide: number; px: number; gone: number; n: number; torn?: boolean }
export const STREAK: Record<Shaft, Streak> = {
  arrow: { tones: OURS.trail, long: 6.5, wide: 0.042, px: 1.4, gone: 0.9, n: 10 },
  heart: { tones: GOLD, long: 12, wide: 0.085, px: 2, gone: 0.8, n: 12 },
  bolt: { tones: PALE, long: 4.6, wide: 0.05, px: 1.3, gone: 0.9, n: 7 },
  // (A knife turns over and over: what is seen of it is the flash of it, so its line is short and thin.)
  knife: { tones: PALE, long: 1.9, wide: 0.028, px: 0.8, gone: 0.9, n: 5 },
  dart: { tones: [VENOM[1], VENOM[2]], long: 1.5, wide: 0.016, px: 0.6, gone: 0.9, n: 4 },
  javelin: { tones: GOLD, long: 5, wide: 0.06, px: 1.5, gone: 0.9, n: 8 },
};
export const SOOT: Streak = { tones: THEIRS.trail, long: 2.2, wide: 0.07, px: 1.6, gone: 0.5, n: 6, torn: true };

/** `head`: how far back from the thing's middle it begins. `since`: how long ago the thing stopped. False once it has all gone. */
export function trail(k: Kit, p: Path, s: Streak, head: number, since: number, step: number): boolean {
  const len = Math.min(p.flew - 0.3, s.long) - since * p.speed * s.gone, { P, W } = k, n = s.n;
  if (len <= 0.1) return false;
  along(p, p.flew);
  const px = k.at(AT.x, AT.y, AT.z), from = since ? 0 : head;
  for (let i = 0; i < n; i++) {
    const q = i / (n - 1), j = i * 3;
    along(p, p.flew - from - q * len);
    (P[j] = AT.x), (P[j + 1] = AT.y), (P[j + 2] = AT.z);
    W[i] = i === n - 1 ? 0 : s.torn ? Math.max(s.wide, px * s.px) * (0.35 + 0.9 * roll(p.seed + step, i)) * (1 - q * 0.6) : Math.max(s.wide, px * s.px) * (1 - q) ** 0.6 * Math.min(1, 0.4 + q * 4);
  }
  k.ribbon(n, s.tones, s.torn ? 0 : 0.5);
  return true;
}
