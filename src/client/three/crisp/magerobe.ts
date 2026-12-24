/**
 * The crisp Mage's robe, real cloth from the belt to the ankles (cloth.ts), closed all round (no legs on him: Kyle), a dark
 * fold down its back and its front and its hem edged in gold. It hangs over a soft cone from his hips, his legs push it out from inside, and it
 * streams because he goes. `flare` opens it out for a moment: he lands from a blink, or fire bursts out round him.
 */
import * as THREE from 'three';
import { Cloth, type ClothSet } from './cloth';
import { V, clamp, lerp } from './kit';
import { GOLD } from './paint';
import { M, magePaint } from './magepaint';

type Bones = Record<string, THREE.Bone>;
const COLS = 17, ROWS = 10, STRIPS = COLS - 1;
/** The robe's length before and behind; how far round him the cone is at the belt and at the hem; the belt over the hips, and the cone's length. */
const LONG = [0.835, 0.92], CONE = [0.118, 0.25], DEEP = 0.9, TOP = 0.09, DROP = 0.9;
const around = (i: number): number => (Math.PI * 2 * (i % STRIPS)) / STRIPS;
const cone = (k: number, flare: number): number => CONE[0] + (CONE[1] - CONE[0]) * k ** 0.85 + flare * 0.2 * k;

/** Each strip's place round him, and the fold it stands in, further out from the cone toward the hem: four folds, one down the middle of his back. */
const each = (f: (a: number) => number): number[] => Array.from({ length: COLS }, (_, i) => f(around(i)));
const SIN = each(Math.sin), COS = each(Math.cos), FOLD = each((a) => 0.036 * Math.cos(4 * a));

/** Cloth closed on itself: its last strip is its first. */
class Skirt extends Cloth {
  step(dt: number, wind: THREE.Vector3, floor = 0): void {
    super.step(dt, wind, floor);
    const { p } = this;
    for (let j = COLS; j < p.length; j += COLS) p[j].lerp(p[j + STRIPS], 0.5), p[j + STRIPS].copy(p[j]);
  }
}
/** How far round him a strip may slip from its own place (0.55 radians): it never tangles, and his legs never come out between two. */
const SLIP = { c: Math.cos(0.55), s: Math.sin(0.55) }, TAU = Math.PI * 2;

export class Robe {
  flare = 0;
  readonly all: Skirt[];
  private inv = new THREE.Matrix4();
  /** Each leg's hip, knee and ankle, against the hips; how far he is lying down. */
  private legs = [0, 1].map(() => [V(), V(), V()]);
  private lying = 0;
  private q = V();
  /** Which point `out` is asked for: cloth.ts asks for every one under the pins, in order, over and over. */
  private n = 0;
  constructor(private readonly g: Bones) {
    this.all = [new Skirt({
      cols: COLS, rows: ROWS, paint: magePaint(M.ROBE), pleat: 0.004, drag: 0.972,
      pin: (i, o) => { const a = around(i); o.set(Math.sin(a) * CONE[0], TOP, Math.cos(a) * CONE[0] * DEEP).applyMatrix4(g.pel.matrix); },
      len: (i) => lerp(LONG[0], LONG[1], (0.5 - 0.5 * Math.cos(around(i))) ** 0.7), width: (k) => TAU * (cone(k, this.flare) + 0.02),
      out: (v) => { this.out(v, this.n % COLS, 1 + Math.floor(this.n / COLS)), (this.n = (this.n + 1) % (COLS * (ROWS - 1))); },
    })];
  }

  /** The bones as they now stand, for the cloth to be hung over. */
  set(): void {
    const { g, legs } = this;
    this.inv.copy(g.pel.matrix).invert();
    ['R', 'L'].forEach((s, i) => ['th', 'sn', 'ft'].forEach((b, j) => legs[i][j].copy(g[b + s].position).applyMatrix4(this.inv)));
    this.lying = clamp(1.15 - g.pel.matrix.elements[5] * 1.8);
  }
  /** A point of the robe (strip `i`, row `j`) kept near its own place round him and outside all that is in there at its height: the cone, and either leg however far it has swung. */
  private out(v: THREE.Vector3, i: number, j: number): void {
    const q = this.q.copy(v).applyMatrix4(this.inv), l = Math.hypot(q.x, q.z) || 1e-4, down = this.lying;
    let x = q.x / l, z = q.z / l;
    // (Slipped too far round: brought back to as far as it may go, the way it went.)
    const slid = x * SIN[i] + z * COS[i] < SLIP.c;
    if (slid) { const s = x * COS[i] - z * SIN[i] < 0 ? -SLIP.s : SLIP.s; (x = SIN[i] * SLIP.c + COS[i] * s), (z = COS[i] * SLIP.c - SIN[i] * s); }
    // (Lying down, it lies along his legs, and does not run down off him to the floor.)
    if (down > 0) q.y += (TOP - (j / (ROWS - 1)) * 0.84 - q.y) * 0.3 * down;
    const k = clamp((TOP - q.y) / DROP);
    let far = cone(k, this.flare) / Math.sqrt(x * x + (z * z) / (DEEP * DEEP)) + FOLD[i] * k;
    for (const leg of this.legs) for (let n = 0; n < 2; n++) {
      const b = leg[n], c = leg[n + 1], r = n ? 0.07 : 0.08;
      if (q.y < Math.min(b.y, c.y) - r || q.y > Math.max(b.y, c.y) + r) continue;
      const t = Math.abs(b.y - c.y) < 0.02 ? 1 : clamp((b.y - q.y) / (b.y - c.y));
      far = Math.max(far, (b.x + (c.x - b.x) * t) * x + (b.z + (c.z - b.z) * t) * z + r);
    }
    if (l >= far && !slid && !down) return;
    const to = Math.max(l, far) + (far - Math.max(l, far)) * 0.4 * down;
    (q.x = x * to), (q.z = z * to), v.copy(q).applyMatrix4(this.g.pel.matrix);
  }

  /** Each square of cloth its own paint. (Both halves of a square end on one point of it, which has its colour: paint.ts reads the last of a triangle.) */
  static trim({ geo }: ClothSet): void {
    const idx: number[] = [], paint = geo.getAttribute('paint') as THREE.BufferAttribute, gold = magePaint(GOLD), dark = magePaint(M.DARK), mid = STRIPS / 2;
    for (let j = 0; j < ROWS - 1; j++) for (let i = 0; i < STRIPS; i++) {
      const a = j * COLS + i, c = a + COLS;
      idx.push(a + 1, a, c, c + 1, a + 1, c), paint.setX(c, j === ROWS - 2 ? gold : i === mid - 1 || i === mid || i === 0 || i === STRIPS - 1 ? dark : magePaint(M.ROBE));
    }
    geo.setIndex(idx), (paint.needsUpdate = true);
  }
}
