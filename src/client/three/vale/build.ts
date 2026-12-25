/** What people put up in the valley: the cottage, walls, fences, the cart, the stones, the camp, the burnt mill. True sizes (shared/vale/scale.ts). */
import { Rng } from '../../../shared/rng';
import { SIZE } from '../../../shared/vale/scale';
import { COTTAGE, type Thing } from '../../../shared/vale/things';
import type { Geo, Ramp, V } from './geo';
import { CHAR, CLOTH, DAUB, HAY, LIT, OAK, OLDSTONE, PLANK, STONE, THATCH, TIMBER } from './ramps';

/** Stones laid in courses on the face from a to b (a wall's front), y0 to y1: uneven, a dark joint between. `skip`: holes in it (a door). */
export function courses(g: Geo, a: [number, number], b: [number, number], y0: number, y1: number, r: Rng, ramp: Ramp = STONE, big = 0.62, skip?: (u: number, y: number) => boolean): void {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]), dx = (b[0] - a[0]) / L, dz = (b[1] - a[1]) / L, nx = -dz, nz = dx, P = (u: number, y: number, o: number): V => [a[0] + dx * u + nx * o, y, a[1] + dz * u + nz * o];
  const dark: Ramp = [ramp[0], ramp[0], ramp[0], ramp[1], ramp[1]];
  if (!skip) g.quad(P(0, y0, 0), P(L, y0, 0), P(L, y1, 0), P(0, y1, 0), dark);
  for (let y = y0; y < y1 - 0.08; ) {
    const h = Math.min(y1 - y, big * r.range(0.42, 0.66));
    for (let u = -r.range(0, 0.3); u < L; ) {
      const w = big * r.range(0.7, 1.5), u0 = Math.max(0, u), u1 = Math.min(L, u + w), o = r.range(0.03, 0.09), j = 0.035;
      if (u1 - u0 > 0.12 && !skip?.((u0 + u1) / 2, y + h / 2)) g.quad(P(u0 + j, y + j, o), P(u1 - j, y + j, o), P(u1 - j - r.range(0, 0.05), y + h - j, o), P(u0 + j + r.range(0, 0.05), y + h - j, o), ramp, r.range(-0.2, 0.12));
      u += w;
    }
    y += h;
  }
}

/** One slope of thatch: rows of straw from the ridge down, ragged at the eave, each row lapping the next. */
export function thatch(g: Geo, A: V, B: V, C: V, D: V, r: Rng): void {
  const rows = 9, L = Math.hypot(B[0] - A[0], B[1] - A[1], B[2] - A[2]), at = (u: number, k: number, o = 0): V => { const p = (i: number) => A[i] + (B[i] - A[i]) * u + (D[i] + (C[i] - D[i]) * u - A[i] - (B[i] - A[i]) * u) * k; return [p(0), p(1) + o, p(2) + o * 0.5]; };
  g.quad(at(0, 1), at(1, 1), at(1, 0), at(0, 0), [THATCH[0], THATCH[0], THATCH[0], THATCH[1], THATCH[1]]);
  for (let i = 0; i < rows; i++) for (let n = Math.round(L / 0.34), k = 0; k < n; k++) {
    const u = (k + r.range(-0.25, 0.25)) / n, w = 1.15 / n, y0 = i / rows, y1 = (i + 1.35) / rows + r.range(-0.03, 0.05);
    const u0 = Math.max(0, u), u1 = Math.min(1, u + w);
    if (u1 > u0) g.quad(at(u0, Math.min(1.06, y1), 0.05), at(u1, Math.min(1.06, y1 + r.range(-0.03, 0.03)), 0.05), at(u1, y0, 0.14), at(u0, y0, 0.14), THATCH, r.range(-0.17, 0.09));
  }
}

/** The cottage: a stone foot, timber and daub, deep thatch, a door a person walks through, one window lit. */
export function cottage(g: Geo, o: Thing): void {
  const r = new Rng(401 + (o.seed ?? 1) * 29), { w, d } = COTTAGE, W = w / 2, D = d / 2, E = SIZE.eave, R = SIZE.ridge, foot = 0.85, door = 0.9, dh = SIZE.door;
  g.at(o.x, 0, o.y, o.t ?? 0, o.s ?? 1);
  const isDoor = (u: number) => Math.abs(u - W - 1.1) < door / 1 + 0.12;
  courses(g, [-W, D], [W, D], 0, foot, r, STONE, 0.62, (u) => isDoor(u));
  courses(g, [-W, -D], [-W, D], 0, foot, r), courses(g, [W, D], [W, -D], 0, foot, r);
  // Daub between the timbers, stained toward the foot, patches fallen to the lath.
  const face = (a: [number, number], b: [number, number], n: number, hole?: (i: number) => boolean) => {
    const L = Math.hypot(b[0] - a[0], b[1] - a[1]), dx = (b[0] - a[0]) / L, dz = (b[1] - a[1]) / L, P = (u: number, y: number, q = 0): V => [a[0] + dx * u - dz * q, y, a[1] + dz * u + dx * q];
    for (let i = 0; i < n; i++) {
      const u0 = (i / n) * L, u1 = ((i + 1) / n) * L;
      if (!hole?.(i)) for (let k = 0; k < 4; k++) {
        const y0 = foot + ((E - foot) * k) / 4, y1 = foot + ((E - foot) * (k + 1)) / 4, j = r.range(-0.06, 0.05) - (k === 0 ? 0.13 : 0) - (k === 3 ? 0.2 : 0);
        g.quad(P(u0, y0), P(u1, y0), P(u1, y1), P(u0, y1), DAUB, j);
      }
      if (!hole?.(i) && r.next() < 0.35) { const u = u0 + r.range(0.3, 0.8), y = foot + r.range(0.3, 1.4); g.quad(P(u, y, 0.02), P(u + 0.55, y + 0.1, 0.02), P(u + 0.42, y + 0.62, 0.02), P(u + 0.05, y + 0.5, 0.02), TIMBER, -0.1); }
    }
    for (let i = 0; i <= n; i++) { const u = (i / n) * L; g.beam(P(u, foot, 0.06), P(u + r.range(-0.04, 0.04), E, 0.06), 0.3, TIMBER, r.range(-0.06, 0.08)); }
    g.beam(P(0, foot + 0.08, 0.07), P(L, foot + 0.08, 0.07), 0.3, TIMBER), g.beam(P(0, E - 0.1, 0.07), P(L, E - 0.1, 0.07), 0.32, TIMBER);
    return P;
  };
  const P = face([-W, D], [W, D], 6, (i) => i === 3);
  const S = face([-W, -D], [-W, D], 3), T = face([W, D], [W, -D], 3);
  // Braces on the ends, and the gables up to the ridge.
  for (const [q, s] of [[S, -1], [T, 1]] as const) {
    g.beam(q(0.2, foot + 0.2, 0.08), q(d / 3, E - 0.2, 0.08), 0.22, TIMBER);
    const y = (u: number) => E + (R - E) * (1 - Math.abs(u - D) / D) - 0.1;
    for (let k = 0; k < 8; k++) { const a = (k / 8) * d, b = ((k + 1) / 8) * d; g.quad(q(a, E), q(b, E), q(b, y(b)), q(a, y(a)), PLANK, r.range(-0.2, 0.02)); }
    void s;
  }
  // The door: planked, its step, its frame; a lit window either side.
  const c = W + 1.1, z = 0.04;
  for (let k = 0; k < 4; k++) g.quad(P(c - door + k * 0.45, 0.12, z), P(c - door + k * 0.45 + 0.42, 0.12, z), P(c - door + k * 0.45 + 0.42, dh, z), P(c - door + k * 0.45, dh, z), PLANK, r.range(-0.24, -0.04));
  for (const y of [0.7, 2]) g.beam(P(c - door + 0.1, y, 0.1), P(c + door - 0.15, y, 0.1), 0.13, CHAR, 0.2);
  g.beam(P(c - door - 0.08, 0, 0.1), P(c - door - 0.08, dh + 0.1, 0.1), 0.26, TIMBER, 0.08), g.beam(P(c + door + 0.08, 0, 0.1), P(c + door + 0.08, dh + 0.1, 0.1), 0.26, TIMBER, 0.08), g.beam(P(c - door - 0.3, dh + 0.14, 0.12), P(c + door + 0.3, dh + 0.14, 0.12), 0.3, TIMBER, 0.12);
  g.box(c - W, 0, D + 0.5, 2.3, 0.2, 0.9, OLDSTONE);
  for (const u of [w * 0.25, w * 0.75 + 0.55]) {
    g.quad(P(u - 0.55, 1.65, 0.05), P(u + 0.55, 1.65, 0.05), P(u + 0.55, 2.85, 0.05), P(u - 0.55, 2.85, 0.05), u < W ? LIT : CHAR);
    g.beam(P(u, 1.6, 0.09), P(u, 2.9, 0.09), 0.1, TIMBER), g.beam(P(u - 0.6, 2.25, 0.09), P(u + 0.6, 2.25, 0.09), 0.1, TIMBER);
    g.beam(P(u - 0.62, 1.58, 0.1), P(u - 0.62, 2.92, 0.1), 0.17, TIMBER, 0.1), g.beam(P(u + 0.62, 1.58, 0.1), P(u + 0.62, 2.92, 0.1), 0.17, TIMBER, 0.1), g.beam(P(u - 0.75, 1.55, 0.14), P(u + 0.75, 1.55, 0.14), 0.18, TIMBER, 0.14), g.beam(P(u - 0.7, 2.94, 0.12), P(u + 0.7, 2.94, 0.12), 0.17, TIMBER, 0.1);
  }
  // The roof, over the walls all round, its ridge sagging.
  const ov = 0.95, y = E - 0.55, X = W + 0.7;
  thatch(g, [-X, R, 0], [X, R - 0.25, 0], [X, y, D + ov], [-X, y, D + ov], r);
  thatch(g, [X, R - 0.25, 0], [-X, R, 0], [-X, y, -D - ov], [X, y, -D - ov], r);
  for (let k = 0; k < 16; k++) { const a = -X + (k / 16) * X * 2; g.beam([a, R + 0.12 - (k / 16) * 0.25, 0.1], [a + 0.75, R + 0.1 - (k / 16) * 0.25, 0.1], 0.5, HAY, r.range(-0.3, -0.12)); }
  for (const s of [-1, 1]) g.beam([s * X, y - 0.1, D + ov], [s * X, R - 0.1, 0.05], 0.26, TIMBER, 0.05);
  // The chimney, stone, up through the far end.
  const cx = -W + 1.4, t = R + 1.9;
  courses(g, [cx - 0.7, 0.35], [cx + 0.7, 0.35], R - 2, t, r, STONE, 0.5), courses(g, [cx - 0.7, -0.75], [cx - 0.7, 0.35], R - 2, t, r, STONE, 0.5), courses(g, [cx + 0.7, 0.35], [cx + 0.7, -0.75], R - 2, t, r, STONE, 0.5);
  g.box(cx, t, -0.2, 1.7, 0.22, 1.4, OLDSTONE), g.box(cx, t + 0.22, -0.2, 0.8, 0.45, 0.7, CHAR, 0.15);
}

/** A dry stone wall from end to end, its cope stones on edge, a few fallen at its foot. */
export function wall(g: Geo, o: Thing): void {
  const r = new Rng(Math.round(o.x * 11 + o.y * 5) + 3), a: [number, number] = [o.x, o.y + 0.32], b: [number, number] = [o.x2!, o.y2! + 0.32], L = Math.hypot(b[0] - a[0], b[1] - a[1]), H = SIZE.wall, n = Math.round(L / 2.2);
  g.at(0, 0, 0);
  const steep = Math.abs(b[1] - a[1]) > Math.abs(b[0] - a[0]);
  for (let i = 0; i < n; i++) {
    const p = (k: number): [number, number] => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k], u = p(i / n), v = p((i + 1) / n), h = H * (0.94 + 0.07 * Math.sin(i * 1.1 + a[0])) * (r.next() < 0.07 ? 0.66 : 1);
    if (steep) { const f = a[1] > b[1] ? 1 : -1; courses(g, [u[0] - 0.35, Math.min(u[1], v[1])], [u[0] - 0.35, Math.max(u[1], v[1])], 0, h, r, OLDSTONE, 0.6), courses(g, [u[0] + 0.35, Math.max(u[1], v[1])], [u[0] + 0.35, Math.min(u[1], v[1])], 0, h, r, OLDSTONE, 0.6); void f; }
    else courses(g, u[0] < v[0] ? u : v, u[0] < v[0] ? v : u, 0, h, r, OLDSTONE, 0.6);
    for (let k = 0; k < 6; k++) { const q = p((i + (k + 0.5) / 6) / n); g.lump(q[0], h + 0.08, q[1] - 0.3, steep ? 0.4 : 0.2, r.range(0.2, 0.3), steep ? 0.2 : 0.38, OLDSTONE, r, 0.18); }
    if (r.next() < 0.4) { const q = p((i + r.next()) / n); g.lump(q[0], 0.1, q[1] + r.range(0.3, 0.8), 0.26, 0.2, 0.22, OLDSTONE, r, 0.25); }
  }
}

export function fence(g: Geo, o: Thing): void {
  const r = new Rng(Math.round(o.x * 3 + o.y * 17)), x2 = o.x2!, y2 = o.y2!, n = Math.max(2, Math.round(Math.hypot(x2 - o.x, y2 - o.y) / 2)), at = (k: number, y: number, z = 0): V => [o.x + ((x2 - o.x) * k) / n, y, o.y + ((y2 - o.y) * k) / n + z], H = SIZE.fence;
  g.at(0, 0, 0);
  for (let i = 0; i <= n; i++) { const p = at(i, 0), l = r.range(-0.1, 0.1); g.limb([[p[0], -0.1, p[2]], [p[0] + l, H * r.range(0.95, 1.12), p[2]]], [0.13, 0.1], PLANK, 5, (k) => (k % 2 ? 0.05 : -0.08)); }
  for (let i = 0; i < n; i++) for (const y of [0.55, 1.15]) if (r.next() > 0.12) g.beam(at(i, y + r.range(-0.08, 0.08), 0.12), at(i + 1, y + r.range(-0.08, 0.08), 0.12), 0.15, PLANK, r.range(-0.08, 0.1));
}

export function rock(g: Geo, o: Thing): void {
  const s = o.s ?? 1, r = new Rng(61 + (o.seed ?? Math.round(o.x * 3 + o.y)) * 7), from = g.count;
  g.at(o.x, 0, o.y, r.next() * 3, s);
  g.lump(0, 0.45, 0, 1.05, 0.95, 0.85, OLDSTONE, r, 0.2), g.lump(0.8, 0.2, 0.55, 0.45, 0.4, 0.4, OLDSTONE, r, 0.24), g.whole(from, 1.2, -9, 0, 0, true);
}

/** A standing stone, twice a man and more, leaning, worn. */
export function stone(g: Geo, o: Thing): void {
  const s = o.s ?? 1, r = new Rng(83 + (o.seed ?? 1) * 19), H = SIZE.stone, l = r.range(-0.5, 0.5), j = Array.from({ length: 6 }, () => r.range(-0.12, 0.08));
  g.at(o.x, 0, o.y, o.t ?? 0, s);
  const up: V[] = [[0, -0.2, 0], [0.05, H * 0.3, 0], [l * 0.5, H * 0.66, 0], [l * 0.8, H * 0.92, 0], [l, H, 0]], round = [0.95, 1, 0.84, 0.62, 0.24];
  g.limb(up, round, OLDSTONE, 9, (k, i) => j[k % 6] + (i === 1 ? -0.1 : 0), r.next());
  // Weathered: pits and cracks, lichen in pale and rust.
  g.strips(up, round, OLDSTONE, r, 130, 0.2, 0.24, () => r.range(-0.3, 0.14)), g.strips(up, round, OLDSTONE, r, 14, 0.05, 1.3, () => -0.42);
  g.strips(up, round, THATCH, r, 16, 0.24, 0.2, () => 0.02), g.strips(up, round, OAK, r, 26, 0.22, 0.22, (i) => (i % 2 ? 0.05 : -0.1));
  for (let i = 0; i < 4; i++) g.lump(r.range(-1, 1), 0.08, r.range(0.7, 1.1), 0.3, 0.24, 0.26, OLDSTONE, r, 0.25);
}

export function wheel(g: Geo, x: number, y: number, z: number, R: number): void {
  const n = 12;
  for (let i = 0; i < n; i++) { const a = (i / n) * 6.283, b = ((i + 1) / n) * 6.283; g.beam([x + Math.cos(a) * R, y + Math.sin(a) * R, z], [x + Math.cos(b) * R, y + Math.sin(b) * R, z], 0.17, PLANK, -0.06); if (i % 2) g.beam([x, y, z], [x + Math.cos(a) * R, y + Math.sin(a) * R, z], 0.09, PLANK, 0.06); }
  g.box(x, y - 0.15, z + 0.05, 0.3, 0.3, 0.25, TIMBER, 0.1);
}
export function cart(g: Geo, o: Thing): void {
  const r = new Rng(9);
  g.at(o.x, 0, o.y, o.t ?? 0, o.s ?? 1);
  for (let i = 0; i < 6; i++) g.box(-1.75 + i * 0.7, 1.05, 0, 0.66, 0.14, 1.9, PLANK, r.range(-0.14, 0.06));
  for (const z of [-0.95, 0.95]) for (const y of [1.3, 1.72]) g.beam([-2.1, y, z], [2.1, y, z], 0.3, PLANK, r.range(-0.12, 0.06));
  for (const x of [-2.05, 0, 2.05]) g.beam([x, 0.95, 1.05], [x, 2.05, 1.12], 0.16, TIMBER, 0.08);
  for (const z of [-0.6, 0.6]) g.beam([2, 1.1, z], [5, 0.12, z * 0.8], 0.16, PLANK, 0.02, 0.1);
  wheel(g, -0.2, 0.95, 1.22, 0.95), wheel(g, -0.2, 0.95, -1.22, 0.95);
}
export function stack(g: Geo, o: Thing): void {
  const r = new Rng(77), H = SIZE.stack;
  g.at(o.x, 0, o.y);
  const ring = (y: number) => (y < H * 0.45 ? 1.9 + y * 0.18 : 2.4 * (1 - (y - H * 0.45) / (H * 0.62)));
  g.limb([0, 0.15, 0.45, 0.7, 0.98].map((k): V => [0, H * k, 0]), [0, 0.15, 0.45, 0.7, 0.98].map((k) => ring(H * k) * 0.94), [HAY[0], HAY[0], HAY[1], HAY[1], HAY[2]], 10);
  for (let i = 0; i < 1500; i++) { const y = r.next() ** 1.2 * H * 0.98, a = r.range(-0.4, Math.PI + 0.4), q = ring(y) * r.range(0.96, 1.05), x = Math.cos(a) * q, z = Math.sin(a) * q, l = r.range(0.4, 0.85), w = 0.075; g.tri([x + w, y, z], [x - w, y, z], [x * 1.05 + r.range(-0.12, 0.12), y - l, z * 1.05 + 0.05], HAY, r.range(-0.13, 0.1), 0.42 - Math.cos(a) * 0.28 + (y / H) * 0.24, 0.6); }
}
export function stook(g: Geo, o: Thing): void {
  const r = new Rng(Math.round(o.x * 9)), H = SIZE.stook;
  g.at(o.x, 0, o.y);
  for (let i = 0; i < 150; i++) { const a = r.range(-0.3, Math.PI + 0.3), low = r.next() < 0.62, x = Math.cos(a), z = Math.sin(a), y0 = low ? 0 : H * 0.62, y1 = low ? H * 0.66 : H * r.range(0.85, 1.05), r0 = low ? 0.62 : 0.2, r1 = low ? 0.18 : 0.5, w = 0.07; g.tri([x * r0 - w, y0, z * r0], [x * r0 + w, y0, z * r0], [x * r1 + r.range(-0.1, 0.1), y1, z * r1], HAY, r.range(-0.12, 0.12), 0.46 - x * 0.26 + (low ? 0 : 0.18), 0.6); }
  g.limb([[0, H * 0.58, 0], [0, H * 0.7, 0]], [0.27, 0.27], THATCH, 8);
}
export function scare(g: Geo, o: Thing): void {
  const r = new Rng(5);
  g.at(o.x, 0, o.y, 0.15);
  g.beam([0, 0, 0], [0.05, 3, 0], 0.16, PLANK), g.beam([-1.3, 2.25, 0.05], [1.3, 2.4, 0.05], 0.13, PLANK);
  for (let i = 0; i < 7; i++) { const x = -1 + i * 0.32; g.quad([x, 1.1 - r.next() * 0.5, 0.12], [x + 0.3, 1.05 - r.next() * 0.5, 0.14], [x + 0.3, 2.38, 0.1], [x, 2.36, 0.1], CLOTH, r.range(-0.24, 0)); }
  g.lump(0.05, 3.05, 0.05, 0.32, 0.38, 0.3, HAY, r, 0.1), g.limb([[0.05, 3.28, 0.05], [0.05, 3.34, 0.05], [0.15, 3.85, 0]], [0.62, 0.3, 0.06], CLOTH, 8);
}
export function well(g: Geo, o: Thing): void {
  const r = new Rng(3);
  g.at(o.x, 0, o.y);
  for (let k = 0; k < 10; k++) { const a = (k / 10) * 6.283, b = ((k + 1) / 10) * 6.283, R = 1.15; if (Math.sin((a + b) / 2) > -0.5) courses(g, [Math.cos(b) * R, Math.sin(b) * R], [Math.cos(a) * R, Math.sin(a) * R], 0, 1.15, r, STONE, 0.5); g.box(Math.cos(a) * 1.08, 1.15, Math.sin(a) * 1.08, 0.7, 0.16, 0.45, OLDSTONE, r.range(-0.1, 0.1)); }
  for (const x of [-1.15, 1.15]) g.beam([x, 0.8, 0], [x, SIZE.well, 0], 0.22, TIMBER, 0.05);
  g.beam([-1.3, 2.5, 0], [1.3, 2.5, 0], 0.3, PLANK), g.beam([0.1, 2.5, 0.05], [0.1, 1.5, 0.05], 0.06, HAY);
  for (let i = 0; i < 7; i++) { const x = -1.6 + i * 0.46; g.quad([x, SIZE.well - 0.5, 1], [x + 0.43, SIZE.well - 0.5, 1], [x + 0.43, SIZE.well + 0.55, 0], [x, SIZE.well + 0.55, 0], PLANK, r.range(-0.24, -0.02)); }
}
/** A goblin's tent: hides on crooked poles, bones on a string. */
export function tent(g: Geo, o: Thing): void {
  const r = new Rng(19 + (o.seed ?? 1)), H = SIZE.tent, n = 9;
  g.at(o.x, 0, o.y, o.t ?? 0, o.s ?? 1);
  for (let i = 0; i < n; i++) {
    const a = (i / n) * 6.283, b = ((i + 1) / n) * 6.283, R = 2.3, p = (q: number, k: number): V => [Math.cos(q) * R * (1 - k * 0.92), H * k * 0.96, Math.sin(q) * R * 0.85 * (1 - k * 0.92)];
    g.limb([[...p(a, 0)], [-Math.cos(a) * 0.35, H * 1.16, -Math.sin(a) * 0.3]], [0.09, 0.05], BARKISH, 4);
    if (i === 2) { g.tri(p(b, 0), p(a, 0), p(a, 0.62), CHAR, -0.4); continue; }
    for (let k = 0; k < 4; k++) { const y0 = k / 4, y1 = (k + 1.06) / 4; g.quad(p(b, y0), p(a, y0), p(a, Math.min(1, y1)), p(b, Math.min(1, y1)), CLOTH, r.range(-0.24, 0.02)); }
  }
}
const BARKISH: Ramp = PLANK;
export function fire(g: Geo, o: Thing): void {
  const r = new Rng(29);
  g.at(o.x, 0, o.y);
  for (let i = 0; i < 9; i++) { const a = (i / 9) * 6.283; g.lump(Math.cos(a) * 0.95, 0.12, Math.sin(a) * 0.85, 0.26, 0.24, 0.24, STONE, r, 0.22, -0.1); }
  for (let i = 0; i < 6; i++) { const a = i * 1.05; g.beam([Math.cos(a) * 0.75, 0.08, Math.sin(a) * 0.65], [-Math.cos(a) * 0.1, 0.7, 0], 0.2, CHAR, 0.1); }
}
export function log(g: Geo, o: Thing): void {
  g.at(o.x, 0, o.y, o.t ?? 0, o.s ?? 1);
  const r = new Rng(31), l: V[] = [[-2, 0.4, 0], [0, 0.44, 0.05], [2, 0.38, 0]];
  g.limb(l, [0.44, 0.42, 0.36], TIMBER, 9, (k) => (k % 3) * 0.06 - 0.02), g.strips(l, [0.44, 0.42, 0.36], PLANK, r, 60, 0.2, 0.5, () => r.range(-0.4, 0.02));
}
export function post(g: Geo, o: Thing): void {
  g.at(o.x, 0, o.y, 0.1);
  const from = g.count;
  g.limb([[0, -0.1, 0], [0.06, 3.4, 0]], [0.17, 0.13], PLANK, 6);
  for (const [y, s, l] of [[2.9, 1, 1.7], [2.3, -1, 1.4]]) g.quad([s > 0 ? 0 : -l, y - 0.22, 0.2], [s > 0 ? l : 0, y - 0.22, 0.2], [s > 0 ? l * 0.97 : 0, y + 0.22, 0.2], [s > 0 ? 0 : -l * 0.97, y + 0.22, 0.2], PLANK, -0.08), g.beam([s > 0 ? 0.1 : -l + 0.1, y - 0.02, 0.22], [s > 0 ? l - 0.1 : -0.1, y - 0.02, 0.22], 0.035, TIMBER, -0.2);
  g.whole(from, 1.4, 0.45, 0, 0, true);
}

/** The burnt mill: a tower seven men tall on its hill, its cap gone, two sails left hanging. `up`: the ground's height there. */
export function mill(g: Geo, o: Thing, up: number): void {
  const r = new Rng(43), H = SIZE.tower, n = 10, rad = (y: number) => 5 - (y / H) * 1.7;
  g.at(o.x, up, o.y, 0, o.s ?? 1);
  // Laid in rings of stone two tiles high, each stepped in a hair; scorched from two thirds up.
  for (let k = 0; k < n; k++) {
    const a = (k / n) * 6.283, b = ((k + 1) / n) * 6.283;
    if (Math.sin((a + b) / 2) < -0.4) continue;
    const top = H * (0.86 + 0.14 * Math.sin(k * 2.3));
    for (let y = -1; y < top; y += 2) { const q = rad(y + 1), y1 = Math.min(top, y + 2); courses(g, [Math.cos(b) * q, Math.sin(b) * q], [Math.cos(a) * q, Math.sin(a) * q], y, y1, r, y > H * 0.7 ? CHAR : y > H * 0.58 ? STONE : OLDSTONE, 1.05); }
  }
  for (let k = 0; k < 5; k++) g.box(-0.55 + k * 0.48, 0, rad(1) - 0.02, 0.44, 3.1 - (k === 3 ? 0.7 : 0), 0.24, CHAR, r.range(0, 0.22));
  g.box(0.4, 3.15, rad(3) + 0.1, 3, 0.5, 0.4, OLDSTONE);
  for (const y of [9, 15]) g.box(-0.6, y, rad(y) + 0.02, 1.2, 1.7, 0.15, CHAR, -0.2);
  const hub: V = [0.3, H * 0.86, rad(H * 0.86) + 1.2];
  g.beam([0, H * 0.86, 0], hub, 0.9, CHAR, 0.1);
  for (const [a, l] of [[0.5, 11.5], [2.2, 5], [3.75, 12.5], [5.3, 7]]) {
    const c = Math.cos(a), s = Math.sin(a), e: V = [hub[0] + c * l, hub[1] + s * l, hub[2]];
    g.beam(hub, e, 0.42, CHAR, 0.15);
    for (let k = 2.4; k < l; k += 1.1) if (r.next() < 0.8) { const w = r.range(0.9, 2.1), p: V = [hub[0] + c * k, hub[1] + s * k, hub[2] + 0.1]; g.beam(p, [p[0] - s * w, p[1] + c * w, p[2]], 0.16, CHAR, 0.12); }
  }
}
