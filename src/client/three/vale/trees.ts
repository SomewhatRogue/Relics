/**
 * The valley's trees and bushes, at their true size (shared/vale/scale.ts). Each is grown from its seed, the same boughs however far
 * off it is seen, so a tree keeps its outline as you walk up to it; and each crown is marked to go all together when the lens is in it.
 */
import { Rng } from '../../../shared/rng';
import { CROWN } from '../../../shared/vale/crowns';
import { SIZE } from '../../../shared/vale/scale';
import type { Thing } from '../../../shared/vale/things';
import { Geo, type Ramp, type V } from './geo';
import { crown, farCrown, type Bough } from './leaf';
import { ASH, BARK, HEDGE, OAK, PALEBARK, PETAL, THORN } from './ramps';

const bark = (r: Rng) => { const j = Array.from({ length: 9 }, () => r.range(-0.12, 0.12)); return (k: number, i: number) => j[k % 9] + (i % 3 === 0 ? -0.05 : 0.03); };

/** Past this fineness a tree is drawn for far off: three-sided limbs, no strokes of bark, its leaves in a few big facets (leaf.ts `farCrown`). */
const FAR = 0.2;
/** A limb at any fineness. */
const limb = (g: Geo, lod: number, pts: V[], rad: number[], ramp: Ramp, sides: number, streak: (k: number, i: number) => number): void => (lod < FAR ? g.limb([pts[0], pts[pts.length - 1]], [rad[0], rad[rad.length - 1] * 0.8 + 0.02], ramp, 3, (k) => (k === 1 ? -0.16 : 0.06), 0.5) : g.limb(pts, rad, ramp, sides, streak));
const leaves = (g: Geo, boughs: Bough[], ramp: Ramp, r: Rng, thick: number, size: number, lod: number): void => (lod < FAR ? farCrown(g, boughs, ramp, r, lod) : crown(g, boughs, ramp, r, thick, size, lod));

/** Roots spread from a trunk's foot. */
function roots(g: Geo, n: number, rad: number, r: Rng, ramp = BARK): void {
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + r.range(-0.3, 0.3), l = rad * r.range(1.7, 2.5), c = Math.cos(a), s = Math.sin(a);
    g.limb([[c * rad * 0.5, rad * 1.1, s * rad * 0.5], [c * rad * 1.05, rad * 0.42, s * rad * 1.05], [c * l, -0.08, s * l]], [rad * 0.42, rad * 0.3, rad * 0.08], ramp, 5, bark(r));
  }
}

/** (`lod`, on the trees: 1 near, less for one further off: fewer strokes of bark and fewer, bigger leaves on the same boughs. The rolls are the same at every fineness, or the boughs would not be.) */
/** An oak: a short thick bole that forks low, great level arms, a crown wider than it is tall. */
export function oak(g: Geo, o: Thing, lod = 1): void {
  const s = o.s ?? 1, r = new Rng(97 + (o.seed ?? 1) * 131), d = new Rng(o.seed ?? 1), H = SIZE.oak, lean = r.range(-0.6, 0.6), rad = 0.95, fork = H * 0.27, from = g.count;
  g.at(o.x, 0, o.y, 0, s);
  const bole: V[] = [[0, -0.1, 0], [0.05, 0.8, 0], [lean * 0.3, 2.4, 0], [lean * 0.7, fork, 0]], round = [rad * 1.35, rad * 1.02, rad * 0.88, rad * 0.95];
  limb(g, lod, bole, round, BARK, 13, bark(r));
  g.strips(bole, round, BARK, d, Math.round(190 * lod * lod), 0.1, 0.62, (i) => (i % 3 === 0 ? d.range(0.06, 0.2) : d.range(-0.36, -0.14)));
  roots(lod < FAR ? new Geo() : g, 7, rad, r);
  const boughs: Bough[] = [], arms = 7;
  for (let i = 0; i < arms; i++) {
    const a = (i / arms) * Math.PI * 2 + r.range(-0.25, 0.25), out = r.range(3.6, 5.4), up = fork + r.range(2.4, 5), c = Math.cos(a), q = Math.sin(a) * 0.8, b: V = [lean * 0.7, fork - 0.3, 0];
    const mid: V = [b[0] + c * out * 0.45, fork + r.range(0.7, 1.7), q * out * 0.45], end: V = [b[0] + c * out, up, q * out];
    limb(g, lod, [b, mid, end], [0.52, 0.34, 0.14], BARK, 8, bark(r)), g.strips([b, mid, end], [0.52, 0.34, 0.14], BARK, d, Math.round(26 * lod * lod), 0.3, 0.6, (k) => (k % 3 === 0 ? 0.14 : d.range(-0.34, -0.12)));
    boughs.push({ x: end[0] * 1.1, y: up + 0.7, z: end[2] * 1.1, r: r.range(2.1, 2.9), flat: 0.7 });
  }
  limb(g, lod, [[lean * 0.7, fork - 0.2, 0], [lean, fork + 3, 0], [lean * 1.2, H * 0.66, 0]], [0.62, 0.42, 0.16], BARK, 6, bark(r));
  for (const [x, y, z, q] of [[-2.4, 0.66, 0.4, 2.7], [2.3, 0.68, 0.2, 2.7], [0, 0.78, 0.5, 3], [0.4, 0.62, 2.2, 2.5], [-0.6, 0.86, -0.6, 2.2]]) boughs.push({ x: x + lean, y: H * y, z, r: q * r.range(0.9, 1.08), flat: 0.74 });
  leaves(g, boughs, OAK, r, 7, 0.58, lod), g.whole(from, CROWN.oak!, 3.4);
}

/** An ash: tall, open, its boughs swept up. */
export function ash(g: Geo, o: Thing, lod = 1): void {
  const s = o.s ?? 1, r = new Rng(211 + (o.seed ?? 1) * 73), d = new Rng(o.seed ?? 1), H = SIZE.ash, lean = r.range(-0.7, 0.7), from = g.count;
  g.at(o.x, 0, o.y, 0, s);
  const bole: V[] = [[0, -0.1, 0], [0.04, 0.9, 0], [lean * 0.4, H * 0.3, 0], [lean, H * 0.62, 0], [lean * 1.2, H * 0.84, 0]], round = [0.62, 0.44, 0.36, 0.22, 0.07];
  limb(g, lod, bole, round, PALEBARK, 9, bark(r)), g.strips(bole, round, PALEBARK, d, Math.round(90 * lod * lod), 0.2, 0.5, (i) => (i % 4 === 0 ? 0.14 : d.range(-0.34, -0.12)));
  roots(lod < FAR ? new Geo() : g, 5, 0.44, r, PALEBARK);
  const boughs: Bough[] = [];
  for (let i = 0; i < 7; i++) {
    const a = i * 2.4 + r.range(-0.3, 0.3), y0 = H * (0.28 + i * 0.065), out = r.range(1.9, 2.8) * (1 - i * 0.07), c = Math.cos(a), q = Math.sin(a) * 0.8, x0 = lean * (y0 / H);
    limb(g, lod, [[x0, y0, 0], [x0 + c * out * 0.5, y0 + 1.3, q * out * 0.5], [x0 + c * out, y0 + 2.7, q * out]], [0.2, 0.14, 0.05], PALEBARK, 5, bark(r));
    boughs.push({ x: x0 + c * out * 1.05, y: y0 + 3, z: q * out, r: r.range(1.35, 1.8), flat: 0.86 });
  }
  boughs.push({ x: lean * 1.15, y: H * 0.88, z: 0.1, r: 1.6, flat: 0.9 }, { x: lean, y: H * 0.7, z: 0.8, r: 1.7, flat: 0.9 });
  leaves(g, boughs, ASH, r, 12, 0.46, lod), g.whole(from, CROWN.ash!, 3.4);
}

/** A thorn: small, crooked, blown over one way. */
export function thorn(g: Geo, o: Thing, lod = 1): void {
  const s = o.s ?? 1, r = new Rng(331 + (o.seed ?? 1) * 57), d = new Rng(o.seed ?? 1), H = SIZE.thorn, from = g.count;
  g.at(o.x, 0, o.y, 0, s);
  const bole: V[] = [[0, -0.1, 0], [0.25, 0.9, 0.1], [0.05, 1.9, 0], [0.7, 3, 0]], round = [0.36, 0.26, 0.22, 0.16];
  limb(g, lod, bole, round, BARK, 7, bark(r)), g.strips(bole, round, BARK, d, Math.round(30 * lod * lod), 0.3, 0.4, (i) => (i % 3 === 0 ? 0.14 : -0.24));
  const boughs: Bough[] = [];
  for (const [x, y, z, q] of [[-0.6, 0.52, 0.2, 1.05], [0.9, 0.6, 0.4, 1.25], [2.1, 0.62, 0, 1.1], [0.4, 0.78, 0, 1.15], [1.6, 0.8, -0.2, 1], [3, 0.7, 0.1, 0.75]]) {
    limb(g, lod, [[0.2, 1.7, 0], [x * 0.6, H * y * 0.8, z * 0.5], [x, H * y, z]], [0.16, 0.1, 0.04], BARK, 5, bark(r));
    boughs.push({ x, y: H * y + 0.2, z, r: q * r.range(0.92, 1.1), flat: 0.66 });
  }
  leaves(g, boughs, THORN, r, 16, 0.32, lod), g.whole(from, CROWN.thorn!, 2);
}

/** A bush: knee to chest high, several stems' worth, some in berry. */
export function bush(g: Geo, o: Thing, lod = 1): void {
  const s = o.s ?? 1, r = new Rng(17 + (o.seed ?? 1) * 41), H = SIZE.bush, boughs: Bough[] = [];
  g.at(o.x, 0, o.y, 0, s);
  const n = 3 + r.int(3);
  for (let i = 0; i < n; i++) boughs.push({ x: (i - (n - 1) / 2) * 0.72 + r.range(-0.15, 0.15), y: H * r.range(0.36, 0.56), z: r.range(-0.35, 0.35), r: r.range(0.55, 0.8), flat: 0.92 });
  crown(g, boughs, r.next() < 0.5 ? HEDGE : THORN, r, 40, 0.25, lod);
  if (r.next() < 0.45) for (let i = 0; i < 9; i++) { const b = boughs[r.int(n)], a = r.range(-1.2, 1.2), y = r.range(-0.3, 0.7); g.box(b.x + Math.sin(a) * b.r, b.y + y * b.r, b.z + Math.cos(a) * b.r * 1.02, 0.09, 0.09, 0.05, PETAL, 0.1); }
}

/** A hedge from end to end: waist to head high, uneven along its top, its stems showing at the foot. */
export function hedge(g: Geo, o: Thing): void {
  const x2 = o.x2!, y2 = o.y2!, L = Math.hypot(x2 - o.x, y2 - o.y), r = new Rng(Math.round(o.x * 13 + o.y * 7) + 5), H = SIZE.hedge, n = Math.round(L / 1.15);
  g.at(0, 0, 0);
  for (let i = 0; i <= n; i++) {
    const k = i / n, x = o.x + (x2 - o.x) * k + r.range(-0.15, 0.15), z = o.y + (y2 - o.y) * k + r.range(-0.2, 0.2), h = H * r.range(0.86, 1.14);
    g.limb([[x, -0.05, z + 0.2], [x + r.range(-0.2, 0.2), 0.9, z + 0.1]], [0.1, 0.06], BARK, 4);
    // (Each its own small crown, so the light runs the same the whole length.)
    crown(g, [{ x, y: h * 0.42, z: z + 0.1, r: 0.88, flat: 0.82 }, { x: x + 0.3, y: h * 0.72, z, r: 0.78, flat: 0.8 }], HEDGE, r, 16, 0.31);
  }
}
