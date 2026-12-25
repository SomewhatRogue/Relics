/** Round the barn at Lowfurrow: the granary on its stones, the dovecote, the threshing floor, the pool and its willows, the shepherd's hut, the gate. */
import { Rng } from '../../../../shared/rng';
import { COTE, GRANARY, POOL } from '../../../../shared/vale/places/lowfurrow';
import { CROWN } from '../../../../shared/vale/crowns';
import type { Thing } from '../../../../shared/vale/things';
import type { Geo, Ramp, V } from '../geo';
import { crown, type Bough } from '../leaf';
import { BARK, CHAR, CLOTH, GRASS, HAY, OLDSTONE, PLANK, STONE, THATCH, TIMBER } from '../ramps';
import { IRON, LINEN, MOSS, NEWER, WATER, WICKER, boards, brow, face, heap, knob, litter, stones, straw, type Sheet } from './lowfurrowkit';
import { basket } from './lowfurrowtrail';

/** A small gabled roof of straw over a box `w` by `d`: both slopes and the boards of its gables. */
function smallRoof(g: Geo, r: Rng, w: number, d: number, eave: number, ridge: number, o: number, sag = 0.2, slate = false): void {
  const X = w / 2 + 0.6, Z = d / 2 + o, at = (s: number): Sheet => (u, k, q = 0) => [(s > 0 ? u * 2 - 1 : 1 - u * 2) * X, ridge - sag * Math.sin(u * 3.14) + (eave - ridge) * k + q * 0.6 - 0.15 * Math.sin(3.14 * k), s * (Z * k + q * 0.7)];
  if (slate) { for (const s of [1, -1]) shingles(g, at(s), w + 1.2, 9, r); }
  else for (const s of [1, -1]) straw(g, at(s), w + 1.2, 8, r, (u, k) => [Math.sin(u * 9 + k * 5 + s) > 0.65 ? MOSS : THATCH, 0]);
  if (!slate) brow(g, Array.from({ length: 12 }, (_, i) => at(1)(i / 11, 1, 0.1)), r, 0.42, 0.3);
  for (let i = 0; i < 14; i++) g.quad(at(1)(i / 14, 0.13, 0.22), at(1)((i + 1.1) / 14, 0.13, 0.22), at(1)((i + 1.1) / 14, 0, 0.26), at(1)(i / 14, 0, 0.26), slate ? TIMBER : THATCH, r.range(-0.1, 0.1));
  for (const s of [-1, 1]) { const { P } = s > 0 ? face([w / 2, d / 2], [w / 2, -d / 2]) : face([-w / 2, -d / 2], [-w / 2, d / 2]); boards(g, P, 0, d, eave - 0.4, (u) => ridge - 0.3 - ((ridge - eave) * Math.abs(u - d / 2)) / (d / 2 + o), r); g.beam([s * (X - 0.1), eave - 0.1, Z], [s * (X - 0.1), ridge - 0.1, 0.05], 0.2, TIMBER, 0.08); }
}

/** A slope of split shingles, some slipped, some gone. */
function shingles(g: Geo, at: Sheet, L: number, rows: number, r: Rng): void {
  g.quad(at(0, 1, -0.3), at(1, 1, -0.3), at(1, 0, -0.3), at(0, 0, -0.3), CHAR, -0.4);
  for (let i = 0; i < rows; i++) for (let n = Math.round(L / 0.42), k = -0.5 * (i % 2); k < n; k++) {
    const a = Math.max(0, (k + 0.04) / n), b = Math.min(1, (k + 0.96) / n), slip = r.next() < 0.06 ? 0.5 / rows : 0, y1 = (i + 1.12 + r.range(-0.08, 0.08)) / rows + slip;
    if (b > a && r.next() > 0.035) g.quad(at(a, y1, 0.12), at(b, y1, 0.12), at(b, i / rows + slip, 0.04), at(a, i / rows + slip, 0.04), Math.sin(k * 0.7 + i * 1.1) > 0.75 ? MOSS : SHAKE, r.range(-0.26, 0));
  }
}
const SHAKE: Ramp = [0x1b1a19, 0x302e2b, 0x4a4640, 0x666158, 0x858074];

/** The granary: up on mushroom stones so no rat climbs in, its steps taken away, its door hanging. */
export function granary(g: Geo, o: Thing): void {
  const r = new Rng(431), { w, d } = GRANARY, F = 1.45, E = 4.7, W = w / 2, D = d / 2;
  g.at(o.x, 0, o.y, o.t ?? 0);
  for (const x of [-W + 0.6, 0, W - 0.6]) for (const z of [D - 0.6, -D + 0.6]) g.limb([[x, -0.4, z], [x, 0.95, z]], [0.36, 0.22], OLDSTONE, 7, (k) => (k % 3) * 0.07 - 0.08), g.limb([[x, 0.92, z], [x, 1.06, z], [x, 1.3, z], [x, 1.36, z]], [0.2, 0.62, 0.5, 0.2], OLDSTONE, 9, (k) => (k % 3) * 0.06 - 0.06);
  g.quad([-W, 0.02, -D + 0.2], [W, 0.02, -D + 0.2], [W, F, -D + 0.2], [-W, F, -D + 0.2], CHAR, -0.5);
  const f = face([-W, D], [W, D]);
  for (const [a, b] of [[[-W, D], [W, D]], [[-W, -D], [-W, D]], [[W, D], [W, -D]]] as const) { const q = face(a, b); g.beam(q.P(-0.15, F, 0.04), q.P(q.L + 0.15, F, 0.04), 0.4, TIMBER, 0.08); if (q.L < w) boards(g, q.P, 0, q.L, F + 0.15, () => E, r); for (const u of [0.1, q.L - 0.1]) g.beam(q.P(u, F, 0.1), q.P(u, E, 0.1), 0.32, TIMBER, 0.08); }
  boards(g, f.P, 0, W - 0.35, F + 0.15, () => E, r), boards(g, f.P, W + 1.35, w, F + 0.15, () => E, r), g.quad(f.P(W - 0.35, F + 0.15), f.P(W + 1.35, F + 0.15), f.P(W + 1.35, E), f.P(W - 0.35, E), CHAR, -0.5);
  for (const u of [W - 0.4, W + 1.4]) g.beam(f.P(u, F, 0.1), f.P(u, E, 0.1), 0.24, TIMBER, 0.12);
  // (The door swung out on one hinge; spilt grain under it, the ladder in the grass.)
  g.quad([1.4, F + 0.05, D + 0.1], [2.9, F - 0.25, D + 0.75], [2.9, F + 2.4, D + 0.7], [1.4, F + 2.75, D + 0.1], PLANK, -0.04), g.beam([1.5, F + 0.6, D + 0.18], [2.85, F + 0.4, D + 0.8], 0.16, TIMBER, 0.1), g.beam([1.5, F + 2.2, D + 0.18], [2.85, F + 1.9, D + 0.8], 0.16, TIMBER, 0.1);
  heap(g, 0.6, D + 0.8, 1.1, 0.5, r, HAY, 10), litter(g, 0.6, D + 1.2, 1.8, 0.9, 40, r);
  for (const s of [-0.3, 0.3]) g.beam([-3.4, 0.12, D + 1.4 + s], [-0.6, 0.16, D + 2 + s], 0.12, PLANK, 0.08);
  for (let i = 0; i < 6; i++) g.beam([-3.2 + i * 0.48, 0.16, D + 1.14 + i * 0.103], [-3.2 + i * 0.48, 0.16, D + 1.74 + i * 0.103], 0.09, PLANK, 0.1);
  smallRoof(g, r, w, d, E - 0.25, 8.4, 0.9, 0.2, true);
}

const SLATE: Ramp = [0x1b1c20, 0x2d2f33, 0x44464a, 0x5e6062, 0x7e7f7c];
/** The dovecote: a round of stone with nobody home, its door off and white feathers down the step. */
export function cote(g: Geo, o: Thing): void {
  const r = new Rng(467), H = 7.4, T = 11.8, n = 16, R = COTE - 0.1, on = (a: number, q: number, y: number): V => [Math.cos(a) * q, y, Math.sin(a) * q];
  g.at(o.x, 0, o.y);
  for (let i = 0; i < n; i++) {
    const a = (i / n) * 6.283, b = ((i + 1) / n) * 6.283, m = (a + b) / 2;
    if (Math.sin(m) > -0.45) { const f = face([Math.cos(b) * R, Math.sin(b) * R], [Math.cos(a) * R, Math.sin(a) * R]); stones(g, f.P, 0, f.L, -1, H, r, OLDSTONE, 0.7), g.quad(f.P(-0.05, H - 1.5, 0.24), f.P(f.L + 0.05, H - 1.5, 0.24), f.P(f.L + 0.05, H - 1.2, 0.24), f.P(-0.05, H - 1.2, 0.24), STONE, 0.05), g.quad(f.P(-0.05, H - 1.2, 0.24), f.P(f.L + 0.05, H - 1.2, 0.24), f.P(f.L, H - 1.2, 0), f.P(0, H - 1.2, 0), STONE, 0.1); if (Math.sin(m) > 0.1) g.quad(f.P(f.L / 2 - 0.17, H - 1, 0.12), f.P(f.L / 2 + 0.17, H - 1, 0.12), f.P(f.L / 2 + 0.17, H - 0.55, 0.12), f.P(f.L / 2 - 0.17, H - 0.55, 0.12), CHAR, -0.5); }
    // Stone slates, a course at a time up to the little lantern the birds went in by.
    for (let k = 0; k < 10; k++) for (let h = 0; h < (k < 6 ? 2 : 1); h++) { const s = (b - a) / (k < 6 ? 2 : 1), c = a + h * s + (k % 2) * s * 0.5, e = c + s * 0.97, q0 = (R + 0.6) * (1 - k / 12) + 0.06, q1 = (R + 0.6) * (1 - (k + 1) / 12) - 0.02, y0 = H - 0.25 + ((T - H) * k) / 10 + r.range(-0.05, 0.05), y1 = H - 0.2 + ((T - H) * (k + 1.1)) / 10; g.quad(on(e, q0, y0), on(c, q0, y0), on(c, q1, y1), on(e, q1, y1), r.next() < 0.03 ? CHAR : Math.sin(c * 3 + k) > 0.8 ? MOSS : SLATE, r.range(-0.24, 0)); }
  }
  for (let i = 0; i < 6; i++) { const a = (i / 6) * 6.283 + 0.3, b = a + 1.05; g.beam(on(a, 0.55, T - 0.7), on(a, 0.55, T + 0.4), 0.14, PLANK, 0.06), g.tri(on(b, 0.95, T + 0.3), on(a, 0.95, T + 0.3), [0, T + 1.3, 0], STONE, r.range(-0.1, 0.05)); }
  g.box(-0.2, -0.2, R - 0.1, 1.7, 2.5, 0.35, OLDSTONE, 0.08), g.quad([-0.75, 0.05, R + 0.1], [0.35, 0.05, R + 0.1], [0.35, 1.95, R + 0.1], [-0.75, 1.95, R + 0.1], CHAR, -0.5), g.box(-0.2, 0, R + 0.5, 1.9, 0.2, 0.8, OLDSTONE);
  g.quad([1, 0.08, R + 1.5], [2.1, 0.08, R + 1.1], [2.1, 0.16, R - 0.6], [1.1, 0.2, R - 0.3], PLANK, 0, 0.6);
  for (let i = 0; i < 46; i++) { const a = r.range(-0.2, 3.3), q = R + 0.9 + r.next() ** 1.6 * 2.6, x = Math.cos(a) * q, z = Math.sin(a) * q, t = r.range(0, 3); g.tri([x - Math.cos(t) * 0.17, 0.07, z + Math.sin(t) * 0.17], [x + 0.05, 0.07, z + 0.1], [x + Math.cos(t) * 0.17, 0.12, z - Math.sin(t) * 0.17], LINEN, 0, r.range(0.6, 1), 1); }
}

const FLAG: Ramp = [0x2b2822, 0x3e3a31, 0x534d40, 0x6a6351, 0x857c66];
/** The threshing floor: flags laid in rings, worn to a dish, what was being beaten out on it still down. Walked over. */
export function floor(g: Geo, o: Thing): void {
  const r = new Rng(499), at = (a: number, q: number, y = 0.05): V => [Math.cos(a) * q, y, Math.sin(a) * q * 0.96];
  g.at(o.x, 0, o.y);
  for (let k = 0; k < 6; k++) { const n = k ? 4 + k * 5 : 5, s = r.next(), cut = Array.from({ length: n }, (_, i) => ((i + s + r.range(-0.24, 0.24)) / n) * 6.283); for (let i = 0; i < n; i++) { const j0 = r.range(0, 0.09), j1 = r.range(0, 0.09), q0 = k * 0.86 + (k ? 0.03 + j0 : 0), q1 = (k + 1) * 0.86 - j1, a = cut[i], b = (i + 1 < n ? cut[i + 1] : cut[0] + 6.283) - 0.06 / q1; if (k < 5 || r.next() > 0.34) g.quad(at(b, q1), at(a, q1), at(a, q0), at(b, q0), FLAG, 0, 0.5 + r.range(-0.2, 0.2), 1); } }
  litter(g, 0.6, -0.4, 3.4, 2.6, 200, r, HAY, 0.08), litter(g, -1.8, 1.6, 1.5, 1, 50, r, HAY, 0.08);
  heap(g, 2.5, -2.2, 1.7, 0.75, r, NEWER, 70), litter(g, 2.4, -1.8, 2.2, 1.6, 60, r, HAY, 0.1);
  // Two flails, and the wide basket for tossing the chaff.
  for (const [x, z, t] of [[-1.6, 0.6, 0.4], [0.9, 1.9, -0.5]]) { const c = Math.cos(t), s = Math.sin(t); g.limb([[x, 0.12, z], [x + 2.4 * c, 0.12, z - 2.4 * s]], [0.06, 0.05], PLANK, 5, () => 0.14), g.limb([[x - 0.12, 0.12, z + 0.05], [x - 0.9 * Math.cos(t + 1), 0.12, z + 0.9 * Math.sin(t + 1)]], [0.09, 0.08], TIMBER, 6, () => 0.16); }
  basket(g, 2.9, 1.2, 0.4, false, r, 1.1);
}

/** The drinking pool: still water, a trodden rim, reeds at the far side. */
export function pool(g: Geo, o: Thing): void {
  const r = new Rng(521), { rx, ry } = POOL, n = 26, edge = Array.from({ length: n }, (_, i) => 1 + 0.09 * Math.sin(i * 2.1) + r.range(-0.04, 0.04)), at = (i: number, q: number, y: number): V => { const a = (i / n) * 6.283, e = edge[((i % n) + n) % n] * q; return [Math.cos(a) * rx * e, y, Math.sin(a) * ry * e]; };
  g.at(o.x, 0, o.y);
  for (let i = 0; i < n; i++) {
    g.quad(at(i + 1, 1.16, 0.03), at(i, 1.16, 0.03), at(i, 0.98, 0.05), at(i + 1, 0.98, 0.05), TIMBER, 0, 0.6 + r.range(-0.1, 0.1), 1);
    for (const [a, b, v] of [[1, 0.72, 0.6], [0.72, 0.4, 0.4], [0.4, 0, 0.3]]) g.quad(at(i + 1, a, 0.07), at(i, a, 0.07), at(i, b, 0.07), at(i + 1, b, 0.07), WATER, 0, v + (Math.sin((i / n) * 6.283) < -0.3 ? 0.22 : 0), 1);
  }
  // The sky in it, in flat dashes; stones, and a trough somebody hollowed from a trunk.
  for (let i = 0; i < 16; i++) { const x = r.range(-0.62, 0.62) * rx, z = r.range(-0.62, 0.66) * ry, l = r.range(0.3, 1.1); g.quad([x - l, 0.09, z + 0.05], [x + l, 0.09, z + 0.05], [x + l * 0.8, 0.09, z - 0.05], [x - l * 0.8, 0.09, z - 0.05], WATER, 0, z < 0 ? 0.98 : 0.8, 1); }
  for (let i = 0; i < 90; i++) { const a = r.range(-3, -0.2) + (i % 5 === 0 ? 2.6 : 0), q = r.range(0.86, 1.14), x = Math.cos(a) * rx * q, z = Math.sin(a) * ry * q, h = r.range(1, 2.3), l = r.range(-0.3, 0.3); g.tri([x - 0.06, 0, z], [x + 0.06, 0, z], [x + l, h, z + 0.02], GRASS, 0, r.range(0.4, 0.86), 1); if (i % 6 === 0) g.beam([x + l * 0.8, h * 0.84, z], [x + l, h * 1.06, z], 0.12, TIMBER, 0.05); }
  for (const [x, z, s] of [[-4.6, 1.6, 0.4], [-3.8, 2.5, 0.28], [3.6, 2.6, 0.44], [4.9, 0.9, 0.3]]) knob(g, x, 0.1, z, s, s * 0.7, s * 0.8, OLDSTONE, r, 0.2);
  g.box(0.4, 0, ry + 1.2, 2.6, 0.62, 0.8, TIMBER, 0.06), g.quad([-0.75, 0.63, ry + 1.5], [1.55, 0.63, ry + 1.5], [1.55, 0.63, ry + 0.92], [-0.75, 0.63, ry + 0.92], WATER, 0, 0.7, 1);
}

const WILLOW: Ramp = [0x1d2217, 0x333c26, 0x505a37, 0x747c4c, 0x9b9f69];
/** A pollard willow: a fat bole lopped at twice a man's height, and a head of long withies falling over. */
export function willow(g: Geo, o: Thing): void {
  const r = new Rng(547 + (o.seed ?? 1) * 13), L = r.range(-0.5, 0.5), j = Array.from({ length: 9 }, () => r.range(-0.16, 0.14)), pts: V[] = [[0, -0.2, 0], [0.1, 0.8, 0], [L * 0.5, 2.4, 0], [L, 4, 0], [L, 4.6, 0]], rad = [1.15, 0.8, 0.72, 1, 0.5], boughs: Bough[] = [], from = g.count;
  g.at(o.x, 0, o.y, 0, o.s ?? 1);
  g.limb(pts, rad, BARK, 9, (k) => j[k]), g.strips(pts, rad, BARK, r, 60, 0.13, 0.7, (i) => (i % 3 ? r.range(-0.36, -0.14) : 0.16)), g.quad([L - 0.25, 1.1, 0.8], [L + 0.15, 1.1, 0.8], [L + 0.2, 2.3, 0.78], [L - 0.15, 2.5, 0.78], CHAR, -0.4);
  for (let i = 0; i < 11; i++) {
    const a = (i / 11) * 6.283 + r.range(-0.2, 0.2), q = r.range(1.7, 2.7), c = Math.cos(a), s = Math.sin(a) * 0.8, top = r.range(7, 8.6);
    g.limb([[L + c * 0.5, 4.2, s * 0.5], [L + c * q * 0.6, top - 0.8, s * q * 0.6], [L + c * q, top, s * q], [L + c * q * 1.5, top - 1.4, s * q * 1.5]], [0.16, 0.09, 0.06, 0.03], BARK, 4, () => 0.08);
    boughs.push({ x: L + c * q, y: top - 0.2, z: s * q, r: 1.05, flat: 0.9 }, { x: L + c * q * 1.45, y: top - 1.7, z: s * q * 1.45, r: 0.8, flat: 1.6 });
  }
  boughs.push({ x: L, y: 8, z: 0.3, r: 1.5, flat: 0.8 });
  crown(g, boughs, WILLOW, r, 8, 0.44), g.whole(from, CROWN['lowfurrow.willow']!, 3);
}

/** The shepherd's hut: hurdles daubed with mud under a hood of straw, a crook by the door, a fire gone out. */
export function hut(g: Geo, o: Thing): void {
  const r = new Rng(571), w = 5, d = 3.8, E = 2.5;
  g.at(o.x, 0, o.y, o.t ?? 0);
  for (const [a, b, s] of [[[-w / 2, d / 2], [w / 2, d / 2], 1], [[-w / 2, -d / 2], [-w / 2, d / 2], 0], [[w / 2, d / 2], [w / 2, -d / 2], 0]] as const) {
    const { P, L } = face(a, b), gap = (u: number) => !!s && u > 2.9 && u < 4.2;
    g.quad(P(0, -0.4), P(L, -0.4), P(L, E), P(0, E), CHAR, -0.4);
    for (let y = -0.3, i = 0; y < E; y += 0.2, i++) for (let u = 0; u < L - 0.1; u += 0.42) if (!gap(u + 0.2)) g.quad(P(u, y, (Math.round(u / 0.42) + i) % 2 ? 0.1 : 0.04), P(Math.min(L, u + 0.42), y, (Math.round(u / 0.42) + i) % 2 ? 0.04 : 0.1), P(Math.min(L, u + 0.42), y + 0.18, 0.06), P(u, y + 0.18, 0.06), WICKER, r.range(-0.36, -0.06));
    for (let u = 0; u <= L; u += L / 4) if (!gap(u)) g.beam(P(u, -0.3, 0.12), P(u, E + 0.1, 0.12), 0.17, TIMBER, 0.12);
  }
  smallRoof(g, r, w, d, 1.95, 5.4, 1.1, 0.35);
  g.limb([[2.2, 0, 2.6], [2, 3.1, 2.1], [2.1, 3.5, 2.05], [2.4, 3.55, 2.05], [2.5, 3.25, 2.05]], [0.06, 0.05, 0.05, 0.05, 0.04], PLANK, 5, () => 0.14);
  for (let i = 0; i < 8; i++) { const a = (i / 8) * 6.283; knob(g, -1.6 + Math.cos(a) * 0.6, 0.08, 3.9 + Math.sin(a) * 0.55, 0.2, 0.17, 0.18, STONE, r, 0.2, -0.05); }
  for (let i = 0; i < 4; i++) g.beam([-1.6 + Math.cos(i * 1.6) * 0.45, 0.07, 3.9 + Math.sin(i * 1.6) * 0.4], [-1.6, 0.26, 3.9], 0.13, CHAR, 0.14);
  knob(g, -2.5, 0.2, 2.6, 0.7, 0.3, 0.4, CLOTH, r, 0.12, 0.05);
}

/** The gateway at the foot of the strips: two posts a man over, one leaf thrown back, the other down in the mud. */
export function gate(g: Geo, o: Thing): void {
  const r = new Rng(593);
  g.at(o.x, 0, o.y);
  for (const s of [-1, 1]) {
    // (Post, cap and hinge pin are one thing, and go as one when they stand behind your hero.)
    const from = g.count;
    g.limb([[s * 3.1, -0.3, 0], [s * 3.09, 0.4, 0], [s * 3.09, 0.5, 0], [s * 3.06, 1.4, 0], [s * 3.02, 2.9, 0]], [0.3, 0.29, 0.29, 0.26, 0.24], PLANK, 6, (k) => (k % 2 ? 0.08 : -0.1)), g.limb([[s * 3.02, 2.9, 0], [s * 3.02, 3.15, 0]], [0.32, 0.12], TIMBER, 6);
    if (s < 0) g.beam([-3.02, 1.7, 0.26], [-2.7, 1.62, 0.3], 0.1, IRON, 0.1);
    g.whole(from, 1, 0.45, s * 3.05, 0, true);
  }
  const leaf = (P: (u: number, y: number) => V) => { for (const y of [0.3, 0.75, 1.2, 1.7]) g.beam(P(0, y), P(2.7, y - 0.08), 0.13, PLANK, r.range(-0.08, 0.1)); for (const u of [0.06, 2.64]) g.beam(P(u, 0.12), P(u, 1.86), 0.16, TIMBER, 0.12); g.beam(P(0.1, 0.3), P(2.6, 1.6), 0.14, PLANK, 0.06); };
  leaf((u, y) => [3.05 + u * 0.62, y, 0.1 - u * 0.78]), leaf((u, y) => [-5.4 + u * 0.95 - y * 0.2, 0.12 + y * 0.03, 1 + u * 0.3 + (1.9 - y) * 0.9]);
  knob(g, -3.3, 0.1, 0.5, 0.4, 0.26, 0.3, OLDSTONE, r, 0.2);
}
