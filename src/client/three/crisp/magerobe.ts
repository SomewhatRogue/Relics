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
const COLS = 21, ROWS = 11, STRIPS = COLS - 1;
/** The robe's length before and behind; how far round him the cone is at the belt and at the hem; the belt over the hips, and the cone's length. */
const LONG = [0.835, 0.92], CONE = [0.118, 0.25], DEEP = 0.9, TOP = 0.09, DROP = 0.9;
const around = (i: number): number => (Math.PI * 2 * (i % STRIPS)) / STRIPS;
const cone = (k: number, flare: number): number => CONE[0] + (CONE[1] - CONE[0]) * k ** 0.85 + flare * 0.2 * k;

/** The folds it falls in, standing out from the cone more toward the hem: five, one of them down the middle of his back. */
const fold = (a: number, k: number): number => -0.036 * k * Math.cos(5 * a);

/** Cloth closed on itself: its last strip is its first. */
class Skirt extends Cloth {
  step(dt: number, wind: THREE.Vector3, floor = 0): void {
    super.step(dt, wind, floor);
    const { p } = this;
    for (let j = COLS; j < p.length; j += COLS) p[j].lerp(p[j + STRIPS], 0.5), p[j + STRIPS].copy(p[j]);
  }
}

export class Robe {
  flare = 0;
  readonly all: Cloth[];
  private inv = new THREE.Matrix4();
  /** Each leg's hip, knee and ankle, against the hips. */
  private legs = [0, 1].map(() => [V(), V(), V()]);
  private q = V();
  constructor(private readonly g: Bones) {
    this.all = [new Skirt({
      cols: COLS, rows: ROWS, paint: magePaint(M.ROBE), pleat: 0.004, drag: 0.972,
      pin: (i, o) => { const a = around(i); o.set(Math.sin(a) * CONE[0], TOP, Math.cos(a) * CONE[0] * DEEP).applyMatrix4(g.pel.matrix); },
      len: (i) => lerp(LONG[0], LONG[1], (0.5 - 0.5 * Math.cos(around(i))) ** 0.7), width: (k) => Math.PI * 2 * (cone(k, this.flare) + 0.02), out: (v) => this.out(v),
    })];
  }

  /** The bones as they now stand, for the cloth to be hung over. */
  set(): void {
    const { g, legs } = this;
    this.inv.copy(g.pel.matrix).invert();
    ['R', 'L'].forEach((s, i) => ['th', 'sn', 'ft'].forEach((b, j) => legs[i][j].copy(g[b + s].position).applyMatrix4(this.inv)));
  }
  /** A point of the robe kept outside all that is in it at its height: the cone, and either leg however far it has swung. */
  private out(v: THREE.Vector3): void {
    const q = this.q.copy(v).applyMatrix4(this.inv), k = clamp((TOP - q.y) / DROP), d = Math.hypot(q.x, q.z / DEEP) || 1e-4, l = Math.hypot(q.x, q.z) || 1e-4, x = q.x / l, z = q.z / l;
    let far = (cone(k, this.flare) * l) / d + fold(Math.atan2(q.x, q.z), k);
    for (const leg of this.legs) for (let j = 0; j < 2; j++) {
      const a = leg[j], b = leg[j + 1], r = j ? 0.07 : 0.08, lo = Math.min(a.y, b.y) - r, hi = Math.max(a.y, b.y) + r;
      if (q.y < lo || q.y > hi) continue;
      const t = Math.abs(a.y - b.y) < 0.02 ? 1 : clamp((a.y - q.y) / (a.y - b.y));
      far = Math.max(far, (a.x + (b.x - a.x) * t) * x + (a.z + (b.z - a.z) * t) * z + r);
    }
    if (l < far) (q.x = x * far), (q.z = z * far), v.copy(q).applyMatrix4(this.g.pel.matrix);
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
