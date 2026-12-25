/** What Barrowby is built out of: walls of every sort, roofs laid slab by slab, doors and shutters and the boards nailed over them. Spots are local to whatever `g.at` set. */
import { Rng } from '../../../../shared/rng';
import type { Block } from '../../../../shared/vale/places/barrowbyplans';
import { courses, thatch } from '../build';
import type { Geo, Ramp, V } from '../geo';
import { CHAR, DAUB, HAY, LIT, OLDSTONE, PLANK, STONE, THATCH, TIMBER } from '../ramps';

export const LIME: Ramp = [0x26241f, 0x454239, 0x6a6658, 0x8f8a77, 0xb2ac94];
export const MADDER: Ramp = [0x261613, 0x432821, 0x623d30, 0x805444, 0x9c725a];
export const SLATE: Ramp = [0x14171b, 0x242930, 0x383f48, 0x535b63, 0x78807f];
export const SHINGLE: Ramp = [0x17130f, 0x2a231c, 0x42382d, 0x5f5242, 0x80715b];
export const MOSS: Ramp = [0x171d12, 0x28321b, 0x3d4a26, 0x586432, 0x767d41];
export const SOIL: Ramp = [0x1c1510, 0x2b2119, 0x3d3024, 0x524130, 0x6a5741];
export const LINEN: Ramp = [0x35332d, 0x59564c, 0x837f70, 0xaaa591, 0xcbc6ad];
export const HEMP: Ramp = [0x2a2114, 0x4d3f26, 0x77643d, 0x9e8857, 0xc2ac78];
const DARK: Ramp = [CHAR[0], CHAR[0], CHAR[0], CHAR[0], CHAR[1]];
const shade = (r: Ramp): Ramp => [r[0], r[0], r[0], r[1], r[1]];

export type P2 = readonly [number, number];
/** A spot on a wall: `u` along it, `y` up, `o` out from it. */
export type On = (u: number, y: number, o?: number) => V;
/** The wall from a to b, its outside to the right hand as you look along it from above (left to right, seen from the south). */
export function on(a: P2, b: P2): { P: On; L: number } {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]), x = (b[0] - a[0]) / L, z = (b[1] - a[1]) / L;
  return { L, P: (u, y, o = 0) => [a[0] + x * u - z * o, y, a[1] + z * u + x * o] };
}

/** A hole in a stone wall: its middle, its width, its foot and head. `arch`: pointed, and how much of its height the point is. */
export interface Hole { u: number; w: number; y: number; h: number; arch?: number; deep?: number }
const headAt = (h: Hole, u: number): number => { const k = Math.min(1, Math.abs(u - h.u) / (h.w / 2)), a = h.arch ?? 0; return h.y + h.h - a * (1 - Math.sqrt(1 - k ** 1.7)); };
/** A stone wall with holes in it: each one a true recess, dark inside, its edge dressed. */
export function pierced(g: Geo, a: P2, b: P2, y0: number, y1: number, r: Rng, ramp: Ramp, big: number, holes: readonly Hole[] = [], trim: Ramp = STONE): On {
  const { P, L } = on(a, b), n = holes.length ? Math.round(L / 0.3) : 1, back = shade(ramp);
  const at = (u: number) => holes.filter((h) => Math.abs(u - h.u) < h.w / 2).sort((p, q) => p.y - q.y);
  for (let i = 0; i < n; i++) {
    const u0 = (i / n) * L, u1 = ((i + 1) / n) * L, m = (u0 + u1) / 2;
    let y = y0;
    for (const h of at(m)) { if (h.y > y) g.quad(P(u0, y), P(u1, y), P(u1, h.y), P(u0, h.y), back); y = headAt(h, m); }
    if (y < y1) g.quad(P(u0, y), P(u1, y), P(u1, y1), P(u0, y1), back);
  }
  courses(g, a as [number, number], b as [number, number], y0, y1, r, ramp, big, (u, y) => at(u).some((h) => y > h.y && y < headAt(h, u)));
  for (const h of holes) {
    const l = h.u - h.w / 2, q = h.u + h.w / 2, d = -(h.deep ?? 0.7), top = h.y + h.h, side = headAt(h, l);
    g.quad(P(l, h.y, d), P(q, h.y, d), P(q, top, d), P(l, top, d), DARK), g.quad(P(l, h.y, 0), P(l, h.y, d), P(l, top, d), P(l, side, 0), shade(trim), 0.1), g.quad(P(q, h.y, d), P(q, h.y, 0), P(q, side, 0), P(q, top, d), trim, -0.25), g.quad(P(l, h.y, 0), P(q, h.y, 0), P(q, h.y, d), P(l, h.y, d), trim, -0.1), g.quad(P(l, top, d), P(q, top, d), P(q, top, 0), P(l, top, 0), DARK);
    // Dressed stones up the sides and over the head.
    const w = Math.min(0.42, 0.16 + h.w * 0.1);
    for (const s of [-1, 1]) { const e = s < 0 ? l : q; for (let y = h.y; y < side - 0.1; y += 0.62) { const y2 = Math.min(side, y + 0.57), k = w * r.range(0.8, 1.35); g.quad(P(s < 0 ? e - k : e, y, 0.12), P(s < 0 ? e : e + k, y, 0.12), P(s < 0 ? e : e + k, y2, 0.12), P(s < 0 ? e - k : e, y2, 0.12), trim, r.range(-0.06, 0.12)); } }
    for (let i = 0, m = Math.max(4, Math.round(h.w / 0.36)); i < m; i++) { const u0 = l + (i / m) * h.w, u1 = l + ((i + 0.93) / m) * h.w; g.quad(P(u0, headAt(h, u0), 0.12), P(u1, headAt(h, u1), 0.12), P(h.u + (u1 - h.u) * (1 + w * 0.9 / h.w), headAt(h, u1) + w, 0.12), P(h.u + (u0 - h.u) * (1 + w * 0.9 / h.w), headAt(h, u0) + w, 0.12), trim, r.range(-0.08, 0.14)); }
  }
  return P;
}

/** Big squared stones up a corner. */
export function quoins(g: Geo, x: number, z: number, side: 1 | -1, y0: number, y1: number, r: Rng, ramp: Ramp = STONE, s = 1): void {
  for (let y = y0, i = 0; y < y1 - 0.2; y += 0.62 * s, i++) { const w = (i % 2 ? 0.95 : 0.6) * s, d = (i % 2 ? 0.6 : 0.95) * s; g.box(x - (side * w) / 2 + side * 0.12, y + 0.02, z - d / 2 + 0.12, w, 0.57 * s, d, ramp, r.range(-0.08, 0.1)); }
}

/** Daub between timbers from y0 to y1: `bays` of them, braced at the ends, stained at the foot. (`lift`, here and below: a side turned from the light, brought up from black so it never reads as a hole.) */
export function timbered(g: Geo, a: P2, b: P2, y0: number, y1: number, r: Rng, paint: Ramp, bays: number, brace = true, lift = 0): On {
  const { P, L } = on(a, b);
  for (let i = 0; i < bays; i++) {
    const u0 = (i / bays) * L, u1 = ((i + 1) / bays) * L;
    for (let k = 0; k < 3; k++) { const p = y0 + ((y1 - y0) * k) / 3, q = y0 + ((y1 - y0) * (k + 1)) / 3; g.quad(P(u0, p), P(u1, p), P(u1, q), P(u0, q), paint, lift + r.range(-0.06, 0.05) - (k === 0 ? 0.12 : 0) - (k === 2 ? 0.14 : 0)); }
    if (r.next() < 0.3) { const u = u0 + r.range(0.25, 0.7), y = y0 + r.range(0.2, 0.9); g.quad(P(u, y, 0.02), P(u + 0.6, y + 0.1, 0.02), P(u + 0.44, y + 0.7, 0.02), P(u + 0.06, y + 0.5, 0.02), TIMBER, -0.05); }
  }
  for (let i = 0; i <= bays; i++) { const u = (i / bays) * L; g.beam(P(u, y0, 0.05), P(u + r.range(-0.05, 0.05), y1, 0.05), 0.3, TIMBER, r.range(-0.04, 0.1)); }
  g.beam(P(0, y0 + 0.08, 0.07), P(L, y0 + 0.08, 0.07), 0.32, TIMBER, 0.04), g.beam(P(0, y1 - 0.12, 0.07), P(L, y1 - 0.12, 0.07), 0.34, TIMBER, 0.04);
  if (brace) g.beam(P(0.15, y0 + 0.2, 0.09), P(L / bays, y1 - 0.3, 0.09), 0.24, TIMBER, 0.05), g.beam(P(L - 0.15, y0 + 0.2, 0.09), P(L - L / bays, y1 - 0.3, 0.09), 0.24, TIMBER, 0.05);
  return P;
}
/** Upright boards, no two the same height or shade. */
export function boards(g: Geo, a: P2, b: P2, y0: number, y1: number, r: Rng, ramp: Ramp = PLANK, lift = 0): On {
  const { P, L } = on(a, b), n = Math.max(2, Math.round(L / 0.46));
  g.quad(P(0, y0), P(L, y0), P(L, y1), P(0, y1), shade(ramp));
  for (let i = 0; i < n; i++) g.quad(P((i / n) * L + 0.03, y0 + r.range(-0.12, 0.06), 0.05), P(((i + 1) / n) * L - 0.03, y0 + r.range(-0.12, 0.06), 0.05), P(((i + 1) / n) * L - 0.03, y1, 0.05), P((i / n) * L + 0.03, y1, 0.05), ramp, lift + r.range(-0.22, 0.08));
  return P;
}
/** The three-cornered top of an end wall, from eave to ridge. */
export function gable(g: Geo, a: P2, b: P2, E: number, R: number, r: Rng, ramp: Ramp, studs = 0, lift = 0): void {
  const { P, L } = on(a, b), y = (u: number) => E + (R - E) * (1 - Math.abs(u - L / 2) / (L / 2)), n = Math.max(6, Math.round(L / 0.5));
  for (let i = 0; i < n; i++) { const u0 = (i / n) * L, u1 = ((i + 1) / n) * L; g.quad(P(u0, E), P(u1, E), P(u1, y(u1)), P(u0, y(u0)), ramp, lift + (studs ? r.range(-0.06, 0.04) - 0.04 : r.range(-0.22, 0.04))); }
  for (let i = 1; i <= studs; i++) { const u = (i / (studs + 1)) * L; g.beam(P(u, E, 0.05), P(u, y(u) - 0.1, 0.05), 0.26, TIMBER, 0.06); }
  if (studs) g.beam(P(L * 0.27, E + (R - E) * 0.5, 0.07), P(L * 0.73, E + (R - E) * 0.5, 0.07), 0.26, TIMBER, 0.06);
}

/** One slope laid in rows. A, B its ridge left and right as you face it, C, D its eave right and left. `gone`: where slabs have slid off. */
export interface Cover { ramp: Ramp; row: number; wide: number; moss?: number; gone?: (u: number, k: number) => boolean }
export function cover(g: Geo, A: V, B: V, C: V, D: V, r: Rng, c: Cover): void {
  const m = (p: V, q: V, k: number): V => [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k, p[2] + (q[2] - p[2]) * k], d = (p: V, q: V): V => [q[0] - p[0], q[1] - p[1], q[2] - p[2]], len = (v: V) => Math.hypot(...v);
  const e = d(D, C), s = d(m(D, C, 0.5), m(A, B, 0.5)), n: V = [e[1] * s[2] - e[2] * s[1], e[2] * s[0] - e[0] * s[2], e[0] * s[1] - e[1] * s[0]], l = len(n), at = (u: number, k: number, o = 0): V => { const p = m(m(A, B, u), m(D, C, u), k); return [p[0] + (n[0] / l) * o, p[1] + (n[1] / l) * o, p[2] + (n[2] / l) * o]; };
  g.quad(at(0, 1), at(1, 1), at(1, 0), at(0, 0), shade(c.ramp));
  const rows = Math.max(2, Math.round(len(s) / c.row)), top = len(d(A, B)), low = len(e), f = r.range(0, 9);
  for (let i = 0; i < rows; i++) {
    const k0 = i / rows, k1 = (i + 0.96) / rows, L = top + (low - top) * k1, w = L / Math.max(1, Math.round(L / c.wide));
    for (let q = -r.range(0, w); q < L - 0.06; q += w) {
      const u0 = Math.max(0, q / L), u1 = Math.min(1, (q + w * 0.95) / L), z = k1 + r.range(-0.015, 0.02);
      if (u1 - u0 < 0.1 / L || c.gone?.((u0 + u1) / 2, k0)) continue;
      const mossy = c.moss && Math.sin(((u0 + f) * low) / 2.3) + Math.sin(i * 0.9 + u0 * 5 + f) + r.range(-0.5, 0.5) > 2 - c.moss * 2.4;
      g.quad(at(u0, z, 0.1), at(u1, z + r.range(-0.012, 0.012), 0.1), at(u1, k0, 0.035), at(u0, k0, 0.035), mossy ? MOSS : c.ramp, r.range(-0.17, 0.1));
    }
  }
}
const SLABS = { shingle: { ramp: SHINGLE, row: 0.62, wide: 0.42, moss: 0.4 }, slate: { ramp: SLATE, row: 0.7, wide: 0.6, moss: 0.22 } } as const;

/** A block's roof, its eaves over the walls, its verges boarded, its ridge capped. */
export function roof(g: Geo, b: Block, r: Rng, gone?: Cover['gone']): void {
  const W = b.w / 2, D = b.d / 2, { x, z, eave: E, ridge: R } = b;
  const lay = (A: V, B: V, C: V, Q: V, hole?: Cover['gone']) => (b.roof === 'thatch' ? thatch(g, A, B, C, Q, r) : cover(g, A, B, C, Q, r, { ...SLABS[b.roof], gone: hole }));
  if (b.lean) {
    // A lean-to: one slope, down and away from the house.
    const s = b.lean === 'e' ? 1 : -1, hi = x - s * W, lo = x + s * (W + 0.5), z0 = z - D - 0.3, z1 = z + D + 0.4;
    if (s > 0) lay([hi, R, z1], [hi, R, z0], [lo, E - 0.25, z0], [lo, E - 0.25, z1]);
    else lay([hi, R, z0], [hi, R, z1], [lo, E - 0.25, z1], [lo, E - 0.25, z0]);
    g.beam([hi, R, z1], [lo, E - 0.25, z1], 0.24, TIMBER, 0.08);
    return;
  }
  const fat = b.roof === 'thatch', out = fat ? 0.9 : 0.6, y = E - (fat ? 0.55 : 0.45), cap = fat ? HAY : b.roof === 'slate' ? STONE : SHINGLE;
  if (b.along === 'x') {
    const X = W + 0.55, sag = fat ? 0.28 : 0.12;
    lay([x - X, R, z], [x + X, R - sag, z], [x + X, y, z + D + out], [x - X, y, z + D + out], gone);
    g.quad([x + X, y, z - D - out], [x - X, y, z - D - out], [x - X, R, z], [x + X, R - sag, z], shade(THATCH));
    for (let k = 0, n = Math.round(X * 1.5); k < n; k++) { const q = x - X + (k / n) * X * 2; g.beam([q, R + 0.1 - (k / n) * sag, z + 0.06], [q + (X * 2) / n - 0.05, R + 0.08 - (k / n) * sag, z + 0.06], fat ? 0.48 : 0.3, cap, r.range(-0.28, -0.08)); }
    for (const s of [-1, 1]) g.beam([x + s * X, y - 0.05, z + D + out], [x + s * X, R - 0.08, z + 0.05], 0.28, TIMBER, 0.06);
  } else {
    const f0 = z + D + (b.jut ?? 0), F = f0 + 0.65, N = z - D - 0.3, X = W + out;
    lay([x, R, N], [x, R, F], [x - X, y, F], [x - X, y, N]), lay([x, R, F], [x, R, N], [x + X, y, N], [x + X, y, F]);
    // (Its underside at the front, seen from the street.)
    g.quad([x, R - 0.12, f0], [x, R - 0.12, F], [x - X, y - 0.12, F], [x - X, y - 0.12, f0], DARK), g.quad([x, R - 0.12, F], [x, R - 0.12, f0], [x + X, y - 0.12, f0], [x + X, y - 0.12, F], DARK);
    for (const s of [-1, 1]) g.beam([x + s * X, y - 0.08, F], [x, R + 0.02, F], fat ? 0.5 : 0.36, fat ? HAY : PLANK, fat ? -0.2 : 0.02);
    for (let k = 0, n = Math.round((F - N) * 0.9); k < n; k++) g.beam([x, R + 0.1, N + (k / n) * (F - N)], [x, R + 0.1, N + ((k + 0.95) / n) * (F - N)], fat ? 0.45 : 0.28, cap, r.range(-0.25, -0.05));
  }
}

/** Boards nailed up anyhow over a hole `w` wide. */
export function nailed(g: Geo, P: On, u: number, y0: number, y1: number, w: number, n: number, r: Rng, o = 0.24): void {
  for (let i = 0; i < n; i++) { const y = y0 + ((i + 0.5) / n) * (y1 - y0), t = r.range(-0.28, 0.28), l = w * r.range(0.62, 0.74); g.beam(P(u - l, y - t, o), P(u + l, y + t, o + 0.03), 0.3, PLANK, r.range(0.02, 0.16), 0.24); for (const s of [-1, 1]) { const q = P(u + s * l * 0.85, y + s * t * 0.85, o + 0.2); g.box(q[0], q[1] - 0.05, q[2], 0.1, 0.1, 0.05, CHAR, 0.1); } }
}
/** A planked door in its frame, its iron straps. `boardsOn`: nailed shut. */
export function door(g: Geo, P: On, u: number, h: number, r: Rng, boardsOn = 0, w = 1.8): void {
  const n = Math.round(w / 0.45), l = w / 2;
  g.quad(P(u - l, 0, 0.09), P(u + l, 0, 0.09), P(u + l, h, 0.09), P(u - l, h, 0.09), DARK);
  for (let k = 0; k < n; k++) g.quad(P(u - l + (k * w) / n + 0.02, 0.1, 0.12), P(u - l + ((k + 1) * w) / n - 0.02, 0.1, 0.12), P(u - l + ((k + 1) * w) / n - 0.02, h, 0.12), P(u - l + (k * w) / n + 0.02, h, 0.12), PLANK, r.range(-0.24, -0.06));
  for (const y of [0.65, h - 0.75]) g.beam(P(u - l + 0.08, y, 0.16), P(u + l - 0.25, y, 0.16), 0.13, CHAR, 0.18);
  for (const s of [-1, 1]) g.beam(P(u + s * (l + 0.1), 0, 0.14), P(u + s * (l + 0.1), h + 0.1, 0.14), 0.28, TIMBER, 0.08);
  g.beam(P(u - l - 0.35, h + 0.15, 0.16), P(u + l + 0.35, h + 0.15, 0.16), 0.32, TIMBER, 0.12);
  if (boardsOn) nailed(g, P, u, 0.7, h - 0.5, w, boardsOn, r);
  const q = P(u, 0, 0.6), e = P(u + 1, 0, 0.6), side = Math.abs(e[0] - q[0]) > 0.5;
  g.box(q[0], 0, q[2], side ? w + 0.5 : 0.9, 0.18, side ? 0.9 : w + 0.5, OLDSTONE);
}
/** Shutters pulled to and barred. `how`: 'bar', 'nailed', 'broken' (one leaf hanging, black behind), 'chink' (a thread of light where they meet). */
export function shutters(g: Geo, P: On, u: number, y: number, r: Rng, how: 'bar' | 'nailed' | 'broken' | 'chink' = 'bar', w = 1.25, h = 1.35): void {
  const l = w / 2;
  g.quad(P(u - l, y, 0.08), P(u + l, y, 0.08), P(u + l, y + h, 0.08), P(u - l, y + h, 0.08), DARK);
  for (const s of [-1, 1]) for (let k = 0; k < 2; k++) {
    if (how === 'broken' && s > 0) { const o = k * 0.3; g.quad(P(u + 0.3 + o, y - 0.35 + o * 0.35, 0.16), P(u + 0.57 + o, y - 0.25 + o * 0.35, 0.2), P(u + 0.3 + o, y + h - 0.4 + o * 0.35, 0.2), P(u + 0.03 + o, y + h - 0.5 + o * 0.35, 0.16), PLANK, r.range(-0.16, 0.02)); continue; }
    const a = (l / 2) * k + 0.03, b = (l / 2) * (k + 1) - 0.02; g.quad(P(u + (s < 0 ? -b : a), y + 0.02, 0.13), P(u + (s < 0 ? -a : b), y + 0.02, 0.13), P(u + (s < 0 ? -a : b), y + h - 0.02, 0.13), P(u + (s < 0 ? -b : a), y + h - 0.02, 0.13), PLANK, r.range(-0.18, 0.04));
  }
  if (how === 'chink') g.quad(P(u - 0.05, y + 0.12, 0.15), P(u + 0.05, y + 0.12, 0.15), P(u + 0.04, y + h - 0.2, 0.15), P(u - 0.04, y + h - 0.2, 0.15), LIT);
  for (const s of [-1, 1]) g.beam(P(u + s * (l + 0.08), y - 0.05, 0.12), P(u + s * (l + 0.08), y + h + 0.05, 0.12), 0.18, TIMBER, 0.12);
  g.beam(P(u - l - 0.25, y - 0.08, 0.17), P(u + l + 0.25, y - 0.08, 0.17), 0.2, TIMBER, 0.14), g.beam(P(u - l - 0.2, y + h + 0.06, 0.14), P(u + l + 0.2, y + h + 0.06, 0.14), 0.18, TIMBER, 0.12);
  if (how === 'bar' || how === 'chink') g.beam(P(u - l - 0.12, y + h * 0.45, 0.24), P(u + l + 0.12, y + h * 0.45, 0.24), 0.2, TIMBER, 0.22);
  if (how === 'nailed') nailed(g, P, u, y, y + h, w, 2, r);
}
/** A stone chimney from y0 up, its cap and its pot. */
export function chimney(g: Geo, x: number, z: number, y0: number, y1: number, r: Rng, w = 1.4, ramp: Ramp = STONE): void {
  const l = w / 2, f = z + 0.55, n = z - 0.55;
  courses(g, [x - l, f], [x + l, f], y0, y1, r, ramp, 0.5), courses(g, [x - l, n], [x - l, f], y0, y1, r, ramp, 0.5), courses(g, [x + l, f], [x + l, n], y0, y1, r, ramp, 0.5);
  g.box(x, y1, z, w + 0.3, 0.22, 1.4, OLDSTONE), g.box(x, y1 + 0.22, z, w * 0.5, 0.45, 0.6, CHAR, 0.15);
}
/** A block's walls: its front, and the two sides the camera can see round. Gives back the front, to hang doors on, and the sides. */
export function walls(g: Geo, b: Block, r: Rng): { F: On; W: On; E: On } {
  const X = b.w / 2, D = b.d / 2, { x, z, eave: E, ridge: R, foot } = b, jut = b.jut ?? 0, floor = 3.5, ew = E, paint = b.wall === 'lime' ? LIME : b.wall === 'madder' ? MADDER : DAUB;
  const sides = [[[x - X, z + D], [x + X, z + D]], [[x - X, z - D], [x - X, z + D]], [[x + X, z + D], [x + X, z - D]]] as [P2, P2][], made = sides.map(([a, c], i): On => {
    const L = on(a, c).L, bays = Math.max(2, Math.round(L / 1.85)), lift = i === 2 ? 0.14 : 0, up: P2[] = i === 0 ? [[x - X, z + D + jut], [x + X, z + D + jut]] : i === 1 ? [[x - X, z - D], [x - X, z + D + jut]] : [[x + X, z + D + jut], [x + X, z - D]];
    if (foot && b.wall !== 'stone') pierced(g, a, c, 0, foot, r, STONE, 0.6);
    if (b.wall === 'stone') pierced(g, a, c, 0, ew, r, OLDSTONE, 0.72);
    else if (b.wall === 'plank') boards(g, a, c, foot, ew, r, PLANK, lift);
    else if (jut) timbered(g, a, c, foot, floor, r, paint, bays, false, lift), timbered(g, up[0], up[1], floor, ew, r, paint, bays, true, lift);
    else timbered(g, a, c, foot, ew, r, paint, bays, true, lift);
    if (!b.lean && (b.along === 'x') === (i > 0)) gable(g, jut ? up[0] : a, jut ? up[1] : c, ew, R - 0.1, r, b.wall === 'stone' ? OLDSTONE : i === 0 && b.wall !== 'plank' ? paint : PLANK, i === 0 && b.wall !== 'plank' && b.wall !== 'stone' ? 3 : 0, lift * 1.3);
    return on(a, c).P;
  });
  if (b.wall === 'stone') for (const s of [-1, 1] as const) quoins(g, x + s * X, z + D, s, 0, ew, r);
  // The overhang: joist ends and a deep beam under the upper floor.
  if (jut) { g.quad([x - X, floor, z + D], [x + X, floor, z + D], [x + X, floor, z + D + jut], [x - X, floor, z + D + jut], DARK), g.beam([x - X - 0.1, floor - 0.05, z + D + jut], [x + X + 0.1, floor - 0.05, z + D + jut], 0.42, TIMBER, 0.12); for (let i = 0; i <= 6; i++) g.box(x - X + (i / 6) * b.w, floor - 0.55, z + D + jut * 0.6, 0.26, 0.3, jut * 0.9, TIMBER, 0.06); }
  // (A back wall, for the shadow it throws.)
  g.quad([x + X, 0, z - D], [x - X, 0, z - D], [x - X, ew, z - D], [x + X, ew, z - D], shade(TIMBER));
  if (b.lean) { const s = b.lean === 'e' ? 1 : -1, hi = x - s * X, lo = x + s * X, q: [V, V, V] = [[lo, E, z + D + 0.03], [hi, E, z + D + 0.03], [hi, R - 0.1, z + D + 0.03]]; s > 0 ? g.tri(q[1], q[0], q[2], PLANK, -0.12) : g.tri(q[0], q[1], q[2], PLANK, -0.12); }
  return { F: made[0], W: made[1], E: made[2] };
}
