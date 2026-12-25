/**
 * Clouds: the smoke bomb's, a vanish's, steam (the room's `smokes`). Cut lumps, not haze: each a ragged round in two or
 * three greys, holed so what is inside shows, turning over as the cloud rolls. They come up all at once and go lump by lump.
 */
import { POTION } from '../../../shared/tuning';
import type { Frame } from './frame';
import { type Kit, clamp, roll } from './kit';
import { FUG, SHROUD, STEAM, type Tones } from './ramps';

interface Seen { x: number; z: number; t0: number; last: number }

const ONE: number[] = [0];
/** One lump, `r` round, lit from the upper left as everything is: its dark side, its body, the crown of it. `a`: how solid (of 255). Its dark side is always holed: a hard edge all round and it is a boulder. */
export function lump(k: Kit, x: number, y: number, z: number, r: number, seed: number, tones: Tones, a: number): void {
  for (let i = 0; i < tones.length; i++) {
    const q = r * CROWN[i], o = r * OFF[i];
    ONE[0] = k.shade(tones[i], 0.7);
    k.at(x, y, z);
    // (Each a little nearer than the last, and up and to the left of it.)
    k.star(x - k.ez * o + k.ex * 0.03 * i, y + o * 1.1 + k.ey * 0.03 * i, z + k.ex * o + k.ez * 0.03 * i, q, i ? 7 : 8, 0.96, seed + i, ONE, i ? a : Math.min(a, 140));
  }
}
const CROWN = [1.12, 0.84, 0.5], OFF = [0, 0.1, 0.26];

export class Clouds {
  private seen: Seen[] = Array.from({ length: 16 }, () => ({ x: 0, z: 0, t0: -9, last: -9 }));

  private since(e: Frame, x: number, z: number): number {
    let s = this.seen.find((q) => q.x === x && q.z === z && e.now - q.last < 0.6);
    if (!s) (s = this.seen.reduce((a, b) => (b.last < a.last ? b : a))), (s.x = x), (s.z = z), (s.t0 = e.now);
    s.last = e.now;
    return e.now - s.t0;
  }

  draw(e: Frame): void {
    const { k } = e;
    for (const s of e.room.smokes) {
      const r = s.r ?? POTION.smokeR, age = this.since(e, s.x, s.y), left = clamp((s.until - e.time) / 1.5), g = e.floor(s.x, s.y), grow = clamp(age / 0.22), pop = grow * (1.9 - 0.9 * grow);
      const tones = s.steam ? STEAM : s.soft ? SHROUD : FUG, n = Math.round((s.steam ? 5 : 6) + r * (s.soft ? 3.6 : 5.4)), seed = Math.abs(Math.round(s.x * 7 + s.y * 13)) % 97;
      for (let i = 0; i < n; i++) {
        if (roll(seed, i + 70) > left * 1.15) continue;
        // (Those before you lie low and those behind stand up, so whoever is in it is seen over the front of it.)
        const a = i * 2.4 + e.now * (0.16 + 0.1 * roll(seed, i)) * (i & 1 ? 1 : -1), d = r * pop * 0.86 * Math.sqrt((i + 0.6) / n), dx = Math.cos(a) * d, dz = Math.sin(a) * d, back = clamp(0.5 - dz / (2 * r));
        const rise = (e.now * (s.steam ? 0.55 : 0.22) + i * 0.37) % 1, x = s.x + dx, z = s.y + dz, duck = k.clear(x, z), size = (0.32 + 0.36 * roll(seed, i + 20)) * (0.75 + 0.35 * Math.sin(rise * 3.14)) * (0.4 + 0.6 * pop) * (0.55 + 0.45 * left);
        const y = g + 0.25 + (0.2 + back * (s.soft ? 0.8 : 1.25)) * roll(seed, i + 40) * 1.3 + rise * (s.steam ? 1.1 : 0.4);
        // (Solid behind, holed before: a body in it stands out against the one and shows through the other.)
        lump(k, x, g + (y - g) * duck, z, size * (duck < 1 ? 0.5 : 1), seed + i + ((e.step + i * 5) >> 3), tones, dz > -0.1 * r ? (s.steam ? 95 : 118) : s.steam ? 190 : 255);
      }
    }
  }
}
