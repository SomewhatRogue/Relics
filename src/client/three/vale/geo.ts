/**
 * The valley's modelling kit: flat facets, each painted once with a tone picked from a ramp by which way it faces (the
 * light is upper left, as in the pixel art), so everything here is shaded by the same hand as the crisp figures. The
 * room's real light (dusk, fires, the shadow) then falls on top. The camera never turns, so nothing has a back.
 */
import * as THREE from 'three';
import type { Rng } from '../../../shared/rng';

/** Five flat tones, deep to glint. */
export type Ramp = readonly [number, number, number, number, number];
export type V = readonly [number, number, number];
const KEY = new THREE.Vector3(-0.52, 0.66, 0.54).normalize();
/** The tone (0 to 4) for how squarely something faces the light, 0 to 1. */
export const toneAt = (v: number): number => (v > 0.93 ? 4 : v > 0.76 ? 3 : v > 0.5 ? 2 : v > 0.26 ? 1 : 0);
export const facing = (x: number, y: number, z: number): number => (x * KEY.x + y * KEY.y + z * KEY.z) * 0.5 + 0.5;

export class Geo {
  private pos: number[] = [];
  private nor: number[] = [];
  private col: number[] = [];
  private m = new THREE.Matrix4();
  private rot = 0;
  private a = new THREE.Vector3();
  private b = new THREE.Vector3();
  private c = new THREE.Vector3();
  private n = new THREE.Vector3();

  /** Where what follows stands, how it is turned and how big it is. */
  at(x: number, y: number, z: number, turn = 0, s = 1): this {
    this.rot = turn;
    this.m.makeRotationY(turn).scale(new THREE.Vector3(s, s, s)).setPosition(x, y, z);
    return this;
  }
  get count(): number { return this.pos.length / 9; }
  get turned(): number { return this.rot; }

  /** Everything since `from` (a count) set on ground of this height; how high each point stood over it is kept, for the wind. */
  private over: number[] = [];
  drape(from: number, up: (x: number, z: number) => number): void {
    const p = this.pos;
    for (let i = from * 9; i < p.length; i += 3) (this.over[i / 3] = p[i + 1]), (p[i + 1] += up(p[i], p[i + 2]));
  }

  /** Everything since `from` set higher by this much. */
  lift(from: number, by: number): void { for (let i = from * 9 + 1; i < this.pos.length; i += 3) this.pos[i] += by; }
  /** Another's facets, set down here at this size. */
  take(o: Geo, x: number, y: number, z: number, s = 1): void { for (let i = 0; i < o.pos.length; i += 3) this.pos.push(o.pos[i] * s + x, o.pos[i + 1] * s + y, o.pos[i + 2] * s + z); for (const n of o.nor) this.nor.push(n); for (const c of o.col) this.col.push(c); }

  /**
   * Everything since `from` (a count) that stands over `above`, as one thing `r` wide round (x, z): when it comes between the lens
   * and your hero it goes all together (seefade.ts). Sizes and spots are as `at` last set them. `only`: nothing else thins it; and with `r` 0, nothing ever does.
   */
  private way: [i: number, x: number, z: number, r: number][] = [];
  whole(from: number, r: number, above = -9, x = 0, z = 0, only = false): void {
    // (The foot it is cut off at stays, whole.)
    if (only && above > -9) this.whole(from, 0);
    const s = this.m.getMaxScaleOnAxis(), c = this.a.set(x, 0, z).applyMatrix4(this.m), [cx, cz, foot, R] = [r ? c.x : 1e5, c.z, this.m.elements[13] + above * s, r ? r * s * (only ? -1 : 1) : -1e-3];
    for (let i = from * 9; i < this.pos.length; i += 3) if (this.pos[i + 1] > foot) this.way.push([i, cx, cz, R]);
  }

  /** One facet. `v`: how lit (left out: by its own facing), `soft`: 0 to 1, how much the room's light treats it as facing up (leaves, grass: no flicker from facet to facet). */
  tri(p: V, q: V, r: V, ramp: Ramp, jit = 0, v?: number, soft = 0): void {
    const { a, b, c, n } = this;
    a.set(...p).applyMatrix4(this.m), b.set(...q).applyMatrix4(this.m), c.set(...r).applyMatrix4(this.m);
    n.copy(b).sub(a).cross(c.clone().sub(a)).normalize();
    const t = Math.max(0, Math.min(4, toneAt((v ?? facing(n.x, n.y, n.z)) + jit))), h = ramp[t];
    if (soft) n.lerp(UP, soft).normalize();
    for (const w of [a, b, c]) this.pos.push(w.x, w.y, w.z), this.nor.push(n.x, n.y, n.z), this.col.push((h >> 16) / 255, ((h >> 8) & 255) / 255, (h & 255) / 255);
  }
  quad(p: V, q: V, r: V, s: V, ramp: Ramp, jit = 0, v?: number, soft = 0): void {
    this.tri(p, q, r, ramp, jit, v, soft), this.tri(p, r, s, ramp, jit, v, soft);
  }

  /** A box: its middle at (x, z), from y up. Its back and underside are left out. */
  box(x: number, y: number, z: number, w: number, h: number, d: number, ramp: Ramp, jit = 0): void {
    const x0 = x - w / 2, x1 = x + w / 2, z0 = z - d / 2, z1 = z + d / 2, y1 = y + h;
    this.quad([x0, y, z1], [x1, y, z1], [x1, y1, z1], [x0, y1, z1], ramp, jit);
    this.quad([x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0], ramp, jit);
    this.quad([x0, y, z0], [x0, y, z1], [x0, y1, z1], [x0, y1, z0], ramp, jit);
    this.quad([x1, y, z1], [x1, y, z0], [x1, y1, z0], [x1, y1, z1], ramp, jit);
  }

  /** A beam from a to b, `w` thick: four sides and its near end. */
  beam(p: V, q: V, w: number, ramp: Ramp, jit = 0, w2 = w): void {
    this.limb([p, q], [w / 2, w2 / 2], ramp, 4, () => jit, Math.PI / 4);
  }

  /** A tube along points, a radius each: trunks, branches, posts. `streak`: a tone's nudge for each side and length. */
  limb(pts: readonly V[], rad: readonly number[], ramp: Ramp, sides = 7, streak: (side: number, i: number) => number = () => 0, turn = 0): void {
    const rings: V[][] = [], d = new THREE.Vector3(), u = new THREE.Vector3(), w = new THREE.Vector3();
    pts.forEach((p, i) => {
      const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)];
      d.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize();
      u.set(Math.abs(d.y) > 0.95 ? 1 : 0, Math.abs(d.y) > 0.95 ? 0 : 1, 0).cross(d).normalize(), w.copy(d).cross(u);
      rings.push(Array.from({ length: sides }, (_, k): V => {
        const g = (k / sides) * Math.PI * 2 + turn, c = Math.cos(g) * rad[i], s = Math.sin(g) * rad[i];
        return [p[0] + u.x * c + w.x * s, p[1] + u.y * c + w.y * s, p[2] + u.z * c + w.z * s];
      }));
    });
    for (let i = 1; i < rings.length; i++) for (let k = 0; k < sides; k++) {
      const j = (k + 1) % sides;
      this.quad(rings[i - 1][k], rings[i - 1][j], rings[i][j], rings[i][k], ramp, streak(k, i));
    }
    const e = rings[rings.length - 1], tip = pts[pts.length - 1];
    if (rad[rad.length - 1] > 0.03) for (let k = 0; k < sides; k++) this.tri(e[k], e[(k + 1) % sides], tip, ramp, streak(k, rings.length));
  }

  /** Marks laid along a limb's near side: bark, cracks, lichen. `n` of them, `w` wide (a share of the way round) and `l` long (tiles). */
  strips(pts: readonly V[], rad: readonly number[], ramp: Ramp, r: Rng, n: number, w: number, l: number, jit: (k: number) => number): void {
    const len = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1], p[2] - pts[i][2])), all = len.reduce((a, b) => a + b, 0);
    const on = (t: number, g: number, out: number): V => {
      let i = 0, q = Math.max(0, Math.min(all, t));
      while (i < len.length - 1 && q > len[i]) q -= len[i++];
      const k = Math.min(1, q / len[i]), a = pts[i], b = pts[i + 1], R = rad[i] + (rad[i + 1] - rad[i]) * k + out, dx = (b[0] - a[0]) / len[i], dy = (b[1] - a[1]) / len[i], dz = (b[2] - a[2]) / len[i];
      // (Round the limb from its left edge, across the side the camera sees, to its right.)
      const h = Math.hypot(dx, dy) || 1, sx = dy / h, sy = -dx / h, fx = -dz * (dx / h), fy = -dz * (dy / h), fz = h, c = -Math.cos(g), s = Math.sin(g);
      return [a[0] + (b[0] - a[0]) * k + (sx * c + fx * s) * R, a[1] + (b[1] - a[1]) * k + (sy * c + fy * s) * R, a[2] + (b[2] - a[2]) * k + fz * s * R];
    };
    for (let i = 0; i < n; i++) {
      const t = r.range(0, all), g = r.range(0.15, 2.95), g1 = g + w * r.range(0.6, 1.5), q = t + l * r.range(0.5, 1.5), m = (t + q) / 2, j = jit(i);
      this.quad(on(t, (g + g1) / 2, 0.015), on(m, g1, 0.02), on(q, (g + g1) / 2 + r.range(-0.06, 0.06), 0.015), on(m, g, 0.02), ramp, j);
    }
  }

  /** A rough lump (a rock, a crown's dark inside): a ball knocked about, its flats left flat. */
  lump(x: number, y: number, z: number, rx: number, ry: number, rz: number, ramp: Ramp, r: Rng, rough = 0.2, dim = 0, rows = 5, cols = 8): void {
    const g: V[][] = [];
    for (let i = 0; i <= rows; i++) {
      const p = (i / rows) * Math.PI, ring: V[] = [];
      for (let k = 0; k < cols; k++) {
        const a = ((k + (i % 2) * 0.5) / cols) * Math.PI * 2, q = 1 + (i % rows ? r.range(-rough, rough) : 0);
        ring.push([x + Math.sin(p) * Math.cos(a) * rx * q, y + Math.cos(p) * ry * q, z + Math.sin(p) * Math.sin(a) * rz * q]);
      }
      g.push(ring);
    }
    for (let i = 0; i < rows; i++) for (let k = 0; k < cols; k++) {
      const j = (k + 1) % cols, up = i % 2 === 0;
      if (up) this.tri(g[i][k], g[i + 1][k], g[i][j], ramp, dim, undefined, 0), this.tri(g[i][j], g[i + 1][k], g[i + 1][j], ramp, dim);
      else this.tri(g[i][k], g[i + 1][k], g[i + 1][j], ramp, dim), this.tri(g[i][k], g[i + 1][j], g[i][j], ramp, dim);
    }
  }

  build(): THREE.BufferGeometry {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.pos, 3));
    g.setAttribute('normal', new THREE.Int8BufferAttribute(new Int8Array(this.nor.map((v) => Math.round(v * 127))), 3, true));
    g.setAttribute('color', new THREE.Uint8BufferAttribute(new Uint8Array(this.col.map((v) => Math.round(v * 255))), 3, true));
    if (this.over.length) g.setAttribute('over', new THREE.Float32BufferAttribute(this.over, 1));
    if (this.way.length) { const w = new Float32Array(this.pos.length); for (const [i, ...q] of this.way) w.set(q, i); g.setAttribute('whole', new THREE.BufferAttribute(w, 3)); }
    g.computeBoundingSphere();
    return g;
  }
}
const UP = new THREE.Vector3(0, 1, 0);
