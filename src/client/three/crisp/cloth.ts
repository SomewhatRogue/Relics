/**
 * Cloth for the crisp figures: points on strings that hang, drag and are blown about (cloaks, tabards, plumes, rags),
 * from docs/mocks/hd-figures/kit.ts. Stepped at a fixed 60 a second. The points keep their place in the world while the
 * figure moves (`carry`), so a cloak streams because he runs, whichever way. A body's cloths draw as one mesh (ClothSet).
 */
import * as THREE from 'three';
import { V } from './kit';

export interface ClothSpec {
  cols: number; rows: number;
  /** Where the i-th point of the top edge is, in the figure's space. */
  pin: (i: number, out: THREE.Vector3) => void;
  /** How long each strip hangs; how wide the cloth is, top (0) to hem (1). */
  len: (i: number) => number; width: (j: number) => number;
  /** Its paint's number in the body's palette. */
  paint: number;
  pleat?: number; drag?: number;
  /** Keep a point out of the body. */
  out?: (v: THREE.Vector3) => void;
}
const tmp = V(), d = V(), n = V(), u = V(), w = V();
const GRAVITY = 13, FAST = 0.045;

export class Cloth {
  readonly p: THREE.Vector3[] = [];
  private q: THREE.Vector3[] = [];
  constructor(readonly s: ClothSpec) {
    for (let i = 0; i < s.cols * s.rows; i++) this.p.push(V()), this.q.push(V());
  }
  /** Hung straight down from its pins, still. */
  reset(): void {
    const { cols, rows, pin, len } = this.s;
    for (let i = 0; i < cols; i++) {
      pin(i, tmp);
      for (let j = 0; j < rows; j++) this.q[j * cols + i].copy(this.p[j * cols + i].copy(tmp).add(d.set(0, (-len(i) * j) / (rows - 1), -0.02 * j)));
    }
  }
  /** The figure has moved by (dx, dy, dz) and turned by `a`, in its own space: the points stay where they were in the world. */
  carry(dx: number, dy: number, dz: number, a: number): void {
    const c = Math.cos(a), s = Math.sin(a);
    for (const l of [this.p, this.q]) for (const v of l) {
      const x = v.x - dx, z = v.z - dz;
      v.set(x * c - z * s, v.y - dy, x * s + z * c);
    }
  }
  step(dt: number, wind: THREE.Vector3, floor = 0): void {
    const { p, q } = this, { cols, rows, pin, len, width, drag = 0.965, out } = this.s;
    for (let i = 0; i < p.length; i++) {
      tmp.copy(p[i]).sub(q[i]).multiplyScalar(drag).clampLength(0, FAST);
      q[i].copy(p[i]);
      p[i].add(tmp).addScaledVector(wind, dt * dt);
      p[i].y -= GRAVITY * dt * dt;
    }
    for (let it = 0; it < 6; it++) {
      for (let i = 0; i < cols; i++) pin(i, p[i]);
      for (let j = 1; j < rows; j++) for (let i = 0; i < cols; i++) {
        const b = p[j * cols + i], a = p[(j - 1) * cols + i], k0 = d.copy(b).sub(a).length() || 1e-4, k = (k0 - len(i) / (rows - 1)) / k0;
        j === 1 ? b.addScaledVector(d, -k) : (b.addScaledVector(d, -k * 0.6), a.addScaledVector(d, k * 0.4));
      }
      for (let j = 1; j < rows; j++) for (let i = 0; i < cols - 1; i++) {
        const a = p[j * cols + i], b = p[j * cols + i + 1], l = d.copy(b).sub(a).length() || 1e-4, k = ((l - width(j / (rows - 1)) / (cols - 1)) / l) * 0.45;
        a.addScaledVector(d, k), b.addScaledVector(d, -k);
      }
      for (let i = cols; i < p.length; i++) out?.(p[i]), p[i].y < floor + 0.02 && (p[i].y = floor + 0.02);
    }
  }
}

/** All of a body's cloths in one mesh's worth of points, pleated as they are written. */
export class ClothSet {
  readonly geo = new THREE.BufferGeometry();
  constructor(readonly all: Cloth[]) {
    const idx: number[] = [], paint: number[] = [];
    let at = 0;
    for (const { s } of all) {
      for (let j = 0; j < s.rows - 1; j++) for (let i = 0; i < s.cols - 1; i++) {
        const a = at + j * s.cols + i;
        idx.push(a, a + s.cols, a + 1, a + 1, a + s.cols, a + s.cols + 1);
      }
      for (let i = 0; i < s.cols * s.rows; i++) paint.push(s.paint);
      at += s.cols * s.rows;
    }
    this.geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(at * 3), 3));
    this.geo.setAttribute('paint', new THREE.Float32BufferAttribute(paint, 1));
    this.geo.setIndex(idx);
  }
  draw(): void {
    const a = this.geo.getAttribute('position') as THREE.BufferAttribute;
    let at = 0;
    for (const { p, s: { cols, rows, pleat = 0.02 } } of this.all) {
      for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
        const c = p[j * cols + i];
        u.copy(p[j * cols + Math.min(cols - 1, i + 1)]).sub(p[j * cols + Math.max(0, i - 1)]);
        w.copy(p[Math.max(0, j - 1) * cols + i]).sub(p[Math.min(rows - 1, j + 1) * cols + i]);
        n.crossVectors(u, w).normalize();
        const f = (i % 2 ? 1 : -1) * pleat * (0.35 + (0.9 * j) / (rows - 1));
        a.setXYZ(at++, c.x + n.x * f, c.y + n.y * f, c.z + n.z * f);
      }
    }
    a.needsUpdate = true;
    this.geo.computeVertexNormals();
  }
}
