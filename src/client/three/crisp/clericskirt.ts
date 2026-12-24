/**
 * The skirts of the crisp Cleric's vestment: one before and one behind, real cloth from the belt to the shin (cloth.ts), open at the
 * sides so his mail and boots show. The stole's two bands run down each to a gold fringe, over a dark hem. They hang over a soft cone
 * from his hips, his legs push them out from inside, and they stream because he goes.
 */
import * as THREE from 'three';
import { Cloth, type ClothSet } from './cloth';
import { C, clericPaint } from './clericpaint';
import { V, clamp, lerp } from './kit';
import { GOLD } from './paint';

type Bones = Record<string, THREE.Bone>;
const ROWS = 7, TOP = 0.1, DROP = 0.64, CONE = [0.2, 0.285], DEEP = 0.89;
/** Each skirt: the middle of it round him, how far it goes either way, its strips, its length, and which squares across are the stole. */
interface Side { mid: number; half: number; cols: number; long: number; stole: [number, number] }
const SIDES: readonly Side[] = [{ mid: Math.PI, half: 1.396, cols: 11, long: 0.625, stole: [2, 7] }, { mid: 0, half: 1.152, cols: 9, long: 0.575, stole: [1, 6] }];
const around = (s: Side, i: number): number => s.mid + s.half * ((2 * i) / (s.cols - 1) - 1);
const cone = (k: number, flare: number): number => lerp(CONE[0], CONE[1], k ** 0.85) + flare * 0.22 * k;
/** How far round him a strip may slip from its own place. */
const SLIP = { c: Math.cos(0.45), s: Math.sin(0.45) };

const air = V();
/** Heavy cloth: the wind moves it a third as much as a cloak. */
class Wool extends Cloth {
  step(dt: number, wind: THREE.Vector3, floor = 0): void { super.step(dt, air.copy(wind).multiplyScalar(0.35), floor); }
}

export class Skirts {
  /** Thrown open for a moment: light goes out from him, or he comes down hard. */
  flare = 0;
  /** Gathered in round his thighs: over he goes, and it does not stand out from him like a pail. */
  tuck = 0;
  readonly all: Cloth[];
  private inv = new THREE.Matrix4();
  /** Each leg's hip, knee and ankle, against the hips; how far he is lying down. */
  private legs = [0, 1].map(() => [V(), V(), V()]);
  private lying = 0;
  private q = V();
  private t = V();
  private d = V();
  constructor(private readonly g: Bones) {
    this.all = SIDES.map((s) => {
      // (cloth.ts asks `out` for every point under the pins, in order, over and over.)
      let n = 0;
      const sin = Array.from({ length: s.cols }, (_, i) => Math.sin(around(s, i))), cos = Array.from({ length: s.cols }, (_, i) => Math.cos(around(s, i)));
      return new Wool({
        cols: s.cols, rows: ROWS, paint: clericPaint(C.VEST), pleat: 0.006, drag: 0.962,
        pin: (i, o) => void o.set(sin[i] * CONE[0], TOP, cos[i] * CONE[0] * DEEP).applyMatrix4(g.pel.matrix),
        len: () => s.long * (1 - 0.5 * this.tuck), width: (k) => 2 * s.half * (cone(k, this.flare) + 0.012),
        out: (v) => { const i = n % s.cols; this.out(v, sin[i], cos[i], 1 + Math.floor(n / s.cols)), (n = (n + 1) % (s.cols * (ROWS - 1))); },
      });
    });
  }

  /** The bones as they now stand, for the cloth to be hung over. */
  set(): void {
    const { g, legs } = this;
    this.inv.copy(g.pel.matrix).invert();
    ['R', 'L'].forEach((s, i) => ['th', 'sn', 'ft'].forEach((b, j) => legs[i][j].copy(g[b + s].position).applyMatrix4(this.inv)));
    this.lying = clamp(1.15 - g.pel.matrix.elements[5] * 1.8) * (1 - this.tuck);
  }
  /** A point of a strip whose place is (`si`, `co`) round him, in row `j`: kept near that place, and outside the cone and either leg. */
  private out(v: THREE.Vector3, si: number, co: number, j: number): void {
    const q = this.q.copy(v).applyMatrix4(this.inv), l = Math.hypot(q.x, q.z) || 1e-4, down = this.lying;
    let x = q.x / l, z = q.z / l;
    const slid = x * si + z * co < SLIP.c;
    if (slid) { const s = x * co - z * si < 0 ? -SLIP.s : SLIP.s; (x = si * SLIP.c + co * s), (z = co * SLIP.c - si * s); }
    // (Lying down, it lies along his legs, and does not run down off him to the floor.)
    if (down > 0) q.y += (TOP - (j / (ROWS - 1)) * 0.58 - q.y) * 0.3 * down;
    const k = clamp((TOP - q.y) / DROP);
    let far = cone(k, this.flare) / Math.sqrt(x * x + (z * z) / (DEEP * DEEP));
    for (const leg of this.legs) for (let n = 0; n < 2; n++) {
      const b = leg[n], c = leg[n + 1], r = n ? 0.106 : 0.11;
      if (q.y < Math.min(b.y, c.y) - r || q.y > Math.max(b.y, c.y) + r) continue;
      const t = Math.abs(b.y - c.y) < 0.02 ? 1 : clamp((b.y - q.y) / (b.y - c.y));
      far = Math.max(far, (b.x + (c.x - b.x) * t) * x + (b.z + (c.z - b.z) * t) * z + r);
    }
    const to = Math.max(l, far) + (far - Math.max(l, far)) * 0.4 * down;
    let moved = l < far || slid || down > 0;
    if (moved) (q.x = x * to), (q.z = z * to);
    // (A thigh drawn up, a knee on the ground: the cloth lies over it.)
    for (const [b, c] of this.legs) {
      const t = this.t.copy(c).sub(b), at = clamp(this.d.copy(q).sub(b).dot(t) / t.lengthSq()), r = this.d.copy(q).sub(b).addScaledVector(t, -at), n = r.length();
      if (n < 0.1 && n > 1e-3) q.addScaledVector(r, 0.1 / n - 1), (moved = true);
    }
    if (moved) v.copy(q).applyMatrix4(this.g.pel.matrix);
  }

  /** Each square of cloth its own paint. (Both halves of a square end on one point of it, which has its colour: paint.ts reads the last of a triangle.) */
  static trim({ geo }: ClothSet): void {
    const idx: number[] = [], paint = geo.getAttribute('paint') as THREE.BufferAttribute;
    let at = 0;
    for (const s of SIDES) {
      for (let j = 0; j < ROWS - 1; j++) for (let i = 0; i < s.cols - 1; i++) {
        const a = at + j * s.cols + i, c = a + s.cols, band = s.stole.includes(i);
        idx.push(a + 1, a, c, c + 1, a + 1, c), paint.setX(c, clericPaint(j === ROWS - 2 ? C.HEM : band ? (j === ROWS - 3 ? GOLD : C.STOLE) : C.VEST));
      }
      at += s.cols * ROWS;
    }
    geo.setIndex(idx), (paint.needsUpdate = true);
  }
}
