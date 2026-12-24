/**
 * The effects' drawing hand: flat shapes cut from the facets' pool, each a nest of tones from its dark edge to its hot
 * heart. A ribbon along a curve (flames, trails), a broken line (lightning), a shard (ice), a star (the beat of a strike)
 * and patches and lines on the ground. Shapes are asked for with a `step`, twelve a second, so they change as drawn
 * animation does, while where they are moves with the frame. All sums on numbers and shared arrays: nothing is made.
 */
import * as THREE from 'three';
import { facing, toneAt } from '../vale/geo';
import { EDGED, type Facets } from './facets';
import type { Tones } from './ramps';

/** How many times a second a shape is redrawn. */
export const TWELVES = 12;
export const stepOf = (t: number): number => Math.floor(t * TWELVES + 1e-6);
/** A steady roll, 0 to 1, for a seed and a place in it. */
export const roll = (seed: number, i: number): number => { const s = Math.sin(seed * 127.1 + i * 311.7) * 43758.5453; return s - Math.floor(s); };
export const clamp = (v: number, a = 0, b = 1): number => (v < a ? a : v > b ? b : v);

/** For a nest of n tones: each one's share of the width, and of the length. */
const WIDE = [[1], [1, 0.5], [1, 0.62, 0.3], [1, 0.74, 0.5, 0.26], [1, 0.8, 0.6, 0.4, 0.2]], LONG = [[1], [1, 0.9], [1, 0.9, 0.72], [1, 0.92, 0.78, 0.58], [1, 0.94, 0.82, 0.66, 0.46]];
const MAX = 14;

export class Kit {
  /** A curve's points and half widths, filled by whoever is drawing. */
  readonly P = new Float32Array(MAX * 3);
  readonly W = new Float32Array(MAX);
  private S = new Float32Array(MAX * 3);
  /** From the last spot looked at toward the eye. */
  ex = 0; ey = 0; ez = 1;
  private eye = new THREE.Vector3();
  private lens = true;
  private k = 0.02;
  /** How lit the place is (crisp/light.ts), for what has no light of its own. */
  lit: [number, number, number] = [1, 1, 1];

  /** Telegraphs on the floor this frame (x, z, how far they reach): what stands about after a spell ducks out of them. */
  readonly tele = new Float32Array(8 * 3);
  teles = 0;

  constructor(readonly f: Facets, readonly g: Facets) {}

  /** How much of its height a thing left standing at a spot may keep: a telegraph is never hidden. */
  clear(x: number, z: number): number {
    for (let i = 0; i < this.teles * 3; i += 3) if (Math.hypot(this.tele[i] - x, this.tele[i + 1] - z) < this.tele[i + 2] + 0.3) return 0.2;
    return 1;
  }

  /** `rows`: pixels drawn down the screen. */
  look(cam: THREE.Camera, rows: number): void {
    const p = cam as THREE.PerspectiveCamera, o = cam as THREE.OrthographicCamera;
    this.lens = !!p.isPerspectiveCamera;
    if (this.lens) cam.getWorldPosition(this.eye), (this.k = (2 * Math.tan((p.fov * Math.PI) / 360)) / rows);
    else this.eye.set(0, 0, 1).transformDirection(cam.matrixWorld), (this.k = (o.top - o.bottom) / o.zoom / rows);
  }
  /** Turn to a spot: `ex, ey, ez` point from it to the eye. Returns how wide one drawn pixel is there. */
  at(x: number, y: number, z: number): number {
    const e = this.eye;
    if (!this.lens) return (this.ex = e.x), (this.ey = e.y), (this.ez = e.z), this.k;
    const a = e.x - x, b = e.y - y, c = e.z - z, d = Math.hypot(a, b, c) || 1;
    return (this.ex = a / d), (this.ey = b / d), (this.ez = c / d), d * this.k;
  }
  shade(col: number, least = 0): number {
    const [r, g, b] = this.lit, q = (c: number, l: number) => Math.min(255, Math.round(c * Math.max(least, l)));
    return (q(col >> 16, r) << 16) | (q((col >> 8) & 255, g) << 8) | q(col & 255, b);
  }

  /** A ribbon along P (n points, W half wide), facing the eye. `tones`: edge to heart, each laid a hair nearer than the last. */
  ribbon(n: number, tones: Tones, least = 0): void {
    const { P, W, S } = this, m = tones.length, px = this.at(P[0], P[1], P[2]);
    let sx = 1, sy = 0, sz = 0;
    for (let i = 0; i < n; i++) {
      const a = Math.max(0, i - 1) * 3, b = Math.min(n - 1, i + 1) * 3, tx = P[b] - P[a], ty = P[b + 1] - P[a + 1], tz = P[b + 2] - P[a + 2];
      let x = ty * this.ez - tz * this.ey, y = tz * this.ex - tx * this.ez, z = tx * this.ey - ty * this.ex;
      const l = Math.hypot(x, y, z);
      if (l > 1e-5) (x /= l), (y /= l), (z /= l), x * sx + y * sy + z * sz < 0 && i && ((x = -x), (y = -y), (z = -z)), (sx = x), (sy = y), (sz = z);
      (S[i * 3] = sx), (S[i * 3 + 1] = sy), (S[i * 3 + 2] = sz);
    }
    for (let j = 0; j < m; j++) {
      const wide = WIDE[m - 1][j], long = LONG[m - 1][j], col = tones[j], up = j * 0.014, c = Math.max(4, n - j); // (Each tone in is shorter, so it needs fewer points.)
      let x0 = 0, y0 = 0, z0 = 0, x1 = 0, y1 = 0, z1 = 0;
      for (let i = 0; i < c; i++) {
        // (A tone is the whole shape again, shorter: its point part way along, its width the outline's own there.)
        const u = (i / (c - 1)) * (n - 1), h = Math.min(n - 2, u | 0), own = W[h] + (W[h + 1] - W[h]) * (u - h);
        const s = u * long, k = Math.min(n - 2, s | 0), q = s - k, a = k * 3, b = a + 3, w = own > 1e-6 ? Math.max(least * px, own * wide) : 0;
        const cx = P[a] + (P[b] - P[a]) * q + this.ex * up, cy = P[a + 1] + (P[b + 1] - P[a + 1]) * q + this.ey * up, cz = P[a + 2] + (P[b + 2] - P[a + 2]) * q + this.ez * up;
        const ux = S[a] * w, uy = S[a + 1] * w, uz = S[a + 2] * w;
        if (i) {
          this.f.tri(x0, y0, z0, x1, y1, z1, cx + ux, cy + uy, cz + uz, col);
          if (w > 0) this.f.tri(x0, y0, z0, cx + ux, cy + uy, cz + uz, cx - ux, cy - uy, cz - uz, col);
        }
        (x0 = cx - ux), (y0 = cy - uy), (z0 = cz - uz), (x1 = cx + ux), (y1 = cy + uy), (z1 = cz + uz);
      }
    }
  }

  /** One straight stroke, `w` half wide where it starts and `end` of that where it stops (0: a point), never under `least` pixels at its start, its tones one inside the other. */
  stroke(x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, w: number, tones: Tones, least = 0.6, end = 1): void {
    const px = this.at((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2), tx = x1 - x0, ty = y1 - y0, tz = z1 - z0, tl = Math.hypot(tx, ty, tz) || 1;
    let sx = ty * this.ez - tz * this.ey, sy = tz * this.ex - tx * this.ez, sz = tx * this.ey - ty * this.ex;
    const l = Math.hypot(sx, sy, sz) || 1, m = tones.length;
    (sx /= l), (sy /= l), (sz /= l);
    for (let j = 0; j < m; j++) {
      const q = Math.max((m - 1 - j) * px + least * px, w * WIDE[m - 1][j]), up = j * 0.014, r = (q * 0.5) / tl, e = q * end, X = this.ex * up, Y = this.ey * up, Z = this.ez * up;
      const ax = x0 - tx * r + X, ay = y0 - ty * r + Y, az = z0 - tz * r + Z, bx = x1 + tx * r + X, by = y1 + ty * r + Y, bz = z1 + tz * r + Z, ux = sx * q, uy = sy * q, uz = sz * q;
      const vx = sx * e, vy = sy * e, vz = sz * e;
      this.f.tri(ax - ux, ay - uy, az - uz, ax + ux, ay + uy, az + uz, bx + vx, by + vy, bz + vz, tones[j]);
      if (end) this.f.tri(ax - ux, ay - uy, az - uz, bx + vx, by + vy, bz + vz, bx - vx, by - vy, bz - vz, tones[j]);
    }
  }

  /** A shard of ice or a splinter: four sided, thickest `belt` along, from (x, y, z) `len` along d (a unit). Its faces take their tone by the way they face. */
  shard(x: number, y: number, z: number, dx: number, dy: number, dz: number, len: number, w: number, tones: Tones, belt = 0.25, turn = 0.6): void {
    // (One only a few pixels thick would be all outline: it goes without, and a tone brighter.)
    const fat = w > this.at(x, y, z) * 3.2, a8 = fat ? EDGED : 255, lift = fat ? 0 : 1, top = tones.length - 1;
    let ux = dz, uz = -dx, uy = 0;
    const l = Math.hypot(ux, uz);
    if (l < 0.05) (ux = 1), (uz = 0);
    else (ux /= l), (uz /= l);
    const vx = dy * uz - dz * uy, vy = dz * ux - dx * uz, vz = dx * uy - dy * ux, bx = x + dx * len * belt, by = y + dy * len * belt, bz = z + dz * len * belt, tx = x + dx * len, ty = y + dy * len, tz = z + dz * len;
    for (let i = 0; i < 4; i++) {
      const a = turn + (i * Math.PI) / 2, b = a + Math.PI / 2, m = a + Math.PI / 4, ca = Math.cos(a) * w, sa = Math.sin(a) * w, cb = Math.cos(b) * w, sb = Math.sin(b) * w, cm = Math.cos(m), sm = Math.sin(m);
      const nx = ux * cm + vx * sm, ny = uy * cm + vy * sm, nz = uz * cm + vz * sm, t = toneAt(facing(nx, ny, nz)), ax = bx + ux * ca + vx * sa, ay = by + uy * ca + vy * sa, az = bz + uz * ca + vz * sa, qx = bx + ux * cb + vx * sb, qy = by + uy * cb + vy * sb, qz = bz + uz * cb + vz * sb;
      this.f.tri(ax, ay, az, qx, qy, qz, tx, ty, tz, this.shade(tones[Math.min(top, t + lift)], 0.72), a8);
      if (belt > 0.02) this.f.tri(ax, ay, az, qx, qy, qz, x, y, z, this.shade(tones[Math.max(0, t - 1 + lift)], 0.72), a8);
    }
  }

  /** A jagged star (or, `deep` near 1, a ragged lump) facing the eye: `n` points out to about `r`. */
  star(x: number, y: number, z: number, r: number, n: number, deep: number, seed: number, tones: Tones, a = 255): void {
    this.at(x, y, z);
    // (Across the screen, and up it.)
    const h = Math.hypot(this.ex, this.ez) || 1, rx = this.ez / h, rz = -this.ex / h, ux = (-this.ey * this.ex) / h, uy = h, uz = (-this.ey * this.ez) / h, m = tones.length;
    for (let j = 0; j < m; j++) {
      const q = WIDE[m - 1][j], up = 0.02 + j * 0.02, X = x + this.ex * up, Y = y + this.ey * up, Z = z + this.ez * up;
      let lx = 0, ly = 0, lz = 0;
      for (let i = 0; i <= n * 2; i++) {
        const c = (i % (n * 2)) + 1, g = ((c - 1 + (roll(seed, c) - 0.5) * 0.6) / (n * 2)) * Math.PI * 2 + seed, R = r * q * (c % 2 ? 0.75 + 0.5 * roll(seed, c + 40) : deep), C = Math.cos(g) * R, D = Math.sin(g) * R;
        const px = X + rx * C + ux * D, py = Y + uy * D, pz = Z + rz * C + uz * D;
        if (i) this.f.tri(X, Y, Z, lx, ly, lz, px, py, pz, tones[j], a);
        (lx = px), (ly = py), (lz = pz);
      }
    }
  }

  /** A ragged patch on the ground, all round or a wedge of it (`from` to `to`, radians). `jag`: how far in its edge is bitten. */
  patch(x: number, y: number, z: number, r: number, n: number, jag: number, seed: number, col: number, a: number, from = 0, to = Math.PI * 2): void {
    let lx = 0, lz = 0;
    const round = to - from > 6.28;
    for (let i = 0; i <= n; i++) {
      const g = from + ((to - from) * i) / n, R = r * (1 - jag * roll(seed, round && i === n ? 0 : i) * (i % 2 ? 1 : 0.35)), px = x + Math.cos(g) * R, pz = z + Math.sin(g) * R;
      if (i) this.g.tri(x, y, z, lx, y, lz, px, y, pz, col, a);
      (lx = px), (lz = pz);
    }
  }
  /** A line on the ground from one spot to the next, `w` half wide at its start and `w1` at its end. */
  score(x0: number, z0: number, x1: number, z1: number, y: number, w: number, w1: number, col: number, a: number): void {
    const dx = x1 - x0, dz = z1 - z0, l = Math.hypot(dx, dz) || 1, sx = -dz / l, sz = dx / l;
    this.g.tri(x0 - sx * w, y, z0 - sz * w, x0 + sx * w, y, z0 + sz * w, x1 + sx * w1, y, z1 + sz * w1, col, a);
    this.g.tri(x0 - sx * w, y, z0 - sz * w, x1 + sx * w1, y, z1 + sz * w1, x1 - sx * w1, y, z1 - sz * w1, col, a);
  }
}
