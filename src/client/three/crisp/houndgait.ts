/**
 * How the crisp hound goes, by the ground it covers and never by a clock (as gait.ts does for the heroes): a walk, each foot in turn;
 * a trot, the corners in pairs; a gallop, gathered up under itself and stretched out long. A paw on the ground goes back exactly as far
 * as the hound goes on.
 */
import { clamp, lerp, smooth } from './kit';
import { STAND, copyH, mixH, newHound, type HP } from './houndkeys';

/** A gait: the share of the cycle a paw is down, how far ahead and behind it reaches, how high it is carried, and when each paw lands (fl, fr, hl, hr). */
interface Way { down: number; reach: number; lift: number; when: [number, number, number, number] }
const WALK: Way = { down: 0.62, reach: 0.17, lift: 0.07, when: [0.25, 0.75, 0, 0.5] }, TROT: Way = { down: 0.42, reach: 0.23, lift: 0.11, when: [0, 0.5, 0.5, 0] }, GALLOP: Way = { down: 0.24, reach: 0.36, lift: 0.16, when: [0.52, 0.64, 0, 0.1] };
const cycle = (w: Way): number => (2 * w.reach) / w.down;
/** Its own units a second at which a walk has become a trot, a trot a gallop. */
const PACES = { trot: [1.5, 2.1], gallop: [3.9, 4.8] };

/** Where a paw is, `p` of the way through its cycle: ahead, up, heel up. */
function paw(p: number, w: Way): [number, number, number] {
  p = ((p % 1) + 1) % 1;
  if (p < w.down) { const k = p / w.down; return [lerp(w.reach, -w.reach, k), 0, k > 0.7 ? (k - 0.7) * 2 : 0]; }
  const k = (p - w.down) / (1 - w.down);
  return [lerp(-w.reach, w.reach, smooth(k)), Math.sin(Math.PI * Math.min(1, k ** 0.8)) * w.lift, lerp(0.9, -0.2, clamp(k * 1.15))];
}

const a = newHound(), b = newHound();
export class HoundWalk {
  /** Its place in the cycle, its pace. */
  phase = 0; v = 0;
  private x = NaN;
  private y = 0;
  move(x: number, y: number, scale: number, dt: number): void {
    const d = Math.hypot(x - this.x, y - this.y) / scale;
    (this.x = x), (this.y = y);
    if (!(dt > 0) || !(d < 1.5)) return;
    this.v += (d / dt - this.v) * (1 - Math.exp(-dt / 0.07));
    const t = smooth(clamp((this.v - PACES.trot[0]) / (PACES.trot[1] - PACES.trot[0]))), g = smooth(clamp((this.v - PACES.gallop[0]) / (PACES.gallop[1] - PACES.gallop[0])));
    this.phase += d / lerp(lerp(cycle(WALK), cycle(TROT), t), cycle(GALLOP), g);
  }
  /** Going, into `out`: `hard` a flat run whatever its pace. */
  pose(out: HP, hard = false): HP {
    const t = smooth(clamp((this.v - PACES.trot[0]) / (PACES.trot[1] - PACES.trot[0]))), g = hard ? 1 : smooth(clamp((this.v - PACES.gallop[0]) / (PACES.gallop[1] - PACES.gallop[0])));
    if (g >= 1) return this.one(out, GALLOP, 2);
    if (g > 0) return mixH(out, this.one(a, TROT, 1), this.one(b, GALLOP, 2), g);
    return t >= 1 ? this.one(out, TROT, 1) : t <= 0 ? this.one(out, WALK, 0) : mixH(out, this.one(a, WALK, 0), this.one(b, TROT, 1), t);
  }
  private one(out: HP, w: Way, kind: 0 | 1 | 2): HP {
    const p = this.phase, r = p * Math.PI * 2, two = Math.cos(r * 2), wide = kind === 2 ? 0.07 : 0.055;
    copyH(out, STAND);
    ([[out.fl, 0, 0.26, 1], [out.fr, 1, 0.26, -1], [out.hl, 2, -0.3, 1], [out.hr, 3, -0.3, -1]] as const).forEach(([f, i, z, x]) => {
      const [az, ay, ap] = paw(p - w.when[i], w);
      (f[0] = x * wide), (f[1] = ay), (f[2] = z + az), (f[3] = ap);
    });
    if (kind === 2) {
      // Gathered (the hind paws come in under it) and stretched: the back humps, then hollows; it rises between.
      const s = Math.cos(r - 0.25), h = Math.sin(r - 0.4);
      (out.at[0] = 0.56 + 0.045 * h), (out.turn[0] = 0.02 - 0.13 * h), (out.bend[0] = 0.08 + 0.34 * s), (out.neck[0] = 0.36 + 0.1 * h), (out.head[0] = 0.02 + 0.06 * s);
      (out.jaw[0] = 0.4), (out.jaw[1] = 0.8), (out.tail[0] = 1.35 + 0.16 * h), (out.tail[1] = 0.02), (out.tail[2] = 0);
      return out;
    }
    const nod = kind ? 0.02 * two : 0.05 * Math.sin(r * 2);
    (out.at[0] = 0.585 + (kind ? 0.018 * two : 0.008 * two)), (out.turn[2] = kind ? 0 : 0.03 * Math.sin(r)), (out.bend[1] = (kind ? 0.03 : 0.06) * Math.sin(r));
    (out.neck[0] = (kind ? 0.62 : 0.5) + nod), (out.head[0] = 0.1), (out.jaw[0] = kind ? 0.3 : 0.12), (out.jaw[1] = 0.35), (out.tail[0] = kind ? 0.95 : 0.6), (out.tail[1] = 0.2), (out.tail[2] = 0.16 * Math.sin(r));
    return out;
  }
}
