/**
 * Where Wickhold's ground changes height: the faces of its drops, the walls and rails along them, the stairs, the brink over the
 * gorge. These are made at the map's own heights (shared/vale/wickhold/ground.ts), not set down on the ground after.
 */
import { Rng } from '../../../../shared/rng';
import { heightOf, type Flight } from '../../../../shared/vale/wickhold/ground';
import type { Thing } from '../../../../shared/vale/things';
import type { Geo, V } from '../geo';
import { hedge as leafy } from '../trees';
import { boards as upright } from '../places/lowfurrowkit';
import { DARK, MOSS, face, stones } from './kit';
import { CHAR, OLDSTONE, PLANK, STONE, TIMBER } from '../ramps';

const seed = (t: Thing) => new Rng(Math.round(t.x * 13 + t.y * 7) + 5);
/** The face of a drop: great rough courses with buttresses, moss where the wet runs down, a string course under the rail. */
export function scarp(g: Geo, t: Thing): void {
  const { lo, hi, clear } = t.more as { lo: number; hi: number; clear?: number }, r = seed(t), across = t.y === t.y2, a: [number, number] = across ? [t.x, t.y] : [t.x, Math.max(t.y, t.y2!)], b: [number, number] = across ? [t.x2!, t.y] : [t.x, Math.min(t.y, t.y2!)], { P, L } = face(a, b), tall = hi - lo;
  g.at(0, 0, 0);
  stones(g, P, 0, L, lo - 0.3, hi, r, OLDSTONE, tall > 4 ? 1.25 : 0.95);
  g.quad(P(0, hi - 0.34, 0.2), P(L, hi - 0.34, 0.2), P(L, hi, 0.2), P(0, hi, 0.2), STONE, 0.05), g.quad(P(0, hi, 0.2), P(L, hi, 0.2), P(L, hi, -0.5), P(0, hi, -0.5), STONE, 0.04);
  for (let u = 3; u < L - 2; u += tall > 4 ? 6.4 : 5) {
    if (clear !== undefined && Math.abs(u - clear) < 2.8) continue;
    const w = tall > 4 ? 0.8 : 0.5, o = tall > 4 ? 0.95 : 0.5, y = hi - tall * 0.22;
    stones(g, (s, h, q = 0) => P(u - w + s, h, o * (1 - 0.45 * ((h - lo) / tall)) + q), 0, w * 2, lo - 0.3, y, r, STONE, 0.9);
    for (const s of [-1, 1]) { const q: V[] = [P(u + s * w, lo - 0.3, 0), P(u + s * w, lo - 0.3, o), P(u + s * w, y, o * 0.64), P(u + s * w, y, 0)]; s < 0 ? g.quad(q[0], q[1], q[2], q[3], OLDSTONE, -0.04) : g.quad(q[1], q[0], q[3], q[2], OLDSTONE, -0.04); }
    g.quad(P(u - w, y, o * 0.64), P(u + w, y, o * 0.64), P(u + w, y + 0.6, 0.02), P(u - w, y + 0.6, 0.02), STONE, 0.08);
  }
  for (let i = 0; i < L * 0.7; i++) { const u = r.range(0.3, L - 0.6), y = r.range(lo, lo + tall * 0.55), h = r.range(0.4, 1.3); g.quad(P(u, y, 0.11), P(u + r.range(0.2, 0.7), y, 0.11), P(u + r.range(0.2, 0.5), y + h, 0.11), P(u + 0.05, y + h * 0.8, 0.11), MOSS, r.range(-0.2, 0)); }
}

/** A low wall along the top of a drop: piers, a cope worn by elbows. Its height is from the upper ground. */
export function parapet(g: Geo, t: Thing): void {
  const r = seed(t), along = t.y === t.y2, L = along ? t.x2! - t.x : t.y2! - t.y, top = Math.max(...[-0.7, 0.7].map((o) => heightOf(along ? (t.x + t.x2!) / 2 : t.x + o, along ? t.y + o : (t.y + t.y2!) / 2))), H = 1.02;
  g.at(0, 0, 0);
  const faces = along ? [face([t.x, t.y + 0.22], [t.x2!, t.y + 0.22])] : [face([t.x - 0.22, t.y], [t.x - 0.22, t.y2!]), face([t.x + 0.22, t.y2!], [t.x + 0.22, t.y])];
  for (const q of faces) stones(g, q.P, 0, L, top - 0.1, top + H, r, STONE, 0.62);
  for (let u = 0, n = Math.max(1, Math.round(L / 0.95)); u < n; u++) { const a = (u / n) * L, w = L / n - 0.05, y = top + H + r.range(-0.03, 0.04); along ? g.box(t.x + a + w / 2, y, t.y, w, 0.2, 0.68, OLDSTONE, r.range(-0.05, 0.08)) : g.box(t.x, y, t.y + a + w / 2, 0.68, 0.2, w, OLDSTONE, r.range(-0.05, 0.08)); }
  for (const u of L > 8 ? [0, L] : []) { const x = along ? t.x + u : t.x, z = along ? t.y : t.y + u; g.box(x, top - 0.1, z, 0.85, 1.5, 0.85, STONE, 0.02), g.box(x, top + 1.4, z, 1.05, 0.2, 1.05, OLDSTONE, 0.08); }
}

/** The wall beside a flight, going up with it a step at a time, seen from both sides and filled to the ground below. */
export function stairwall(g: Geo, t: Thing): void {
  const r = seed(t), n = Math.max(2, Math.round((t.y2! - t.y) / 0.9)), at = (z: number) => Math.max(...[-0.45, 0.45].map((o) => heightOf(t.x + o, z))), foot = (z: number) => Math.min(...[-0.45, 0.45].map((o) => heightOf(t.x + o, z)));
  g.at(0, 0, 0);
  for (let i = 0; i < n; i++) {
    const z0 = t.y + ((t.y2! - t.y) * i) / n, z1 = t.y + ((t.y2! - t.y) * (i + 1)) / n, y = at((z0 + z1) / 2) + 0.98, lo = Math.min(foot(z0), foot(z1)) - 0.2;
    for (const s of [-1, 1]) { const q = s < 0 ? face([t.x - 0.24, z0], [t.x - 0.24, z1]) : face([t.x + 0.24, z1], [t.x + 0.24, z0]); stones(g, q.P, 0, q.L, lo, y, r, OLDSTONE, 0.7); }
    g.box(t.x, y, (z0 + z1) / 2, 0.66, 0.18, z1 - z0 - 0.03, STONE, r.range(-0.03, 0.08));
  }
  const e = face([t.x - 0.24, t.y2!], [t.x + 0.24, t.y2!]), y = at(t.y2! - 0.3);
  stones(g, e.P, 0, 0.48, foot(t.y2! + 0.1) - 0.2, y + 1, r, STONE, 0.6), g.box(t.x, y + 0.98, t.y2! - 0.2, 0.9, 0.24, 0.9, OLDSTONE, 0.1);
}

/** A flight of stairs: each step its own worn stones, dished where people go up the middle. */
export function stair(g: Geo, t: Thing): void {
  const f = t.more as unknown as Flight & { w: number; d: number }, r = seed(t), rough = f.mat === 'rough', wide = rough ? 1.1 : 1.5;
  g.at(0, 0, 0);
  for (let i = 0; i < f.n; i++) {
    const z1 = f.y + f.h * (1 - i / f.n), z0 = f.y + f.h * (1 - (i + 1) / f.n), y0 = f.lo + ((f.hi - f.lo) * i) / f.n, y1 = f.lo + ((f.hi - f.lo) * (i + 1)) / f.n - 0.04;
    for (let x = f.x; x < f.x + f.w - 0.1; ) {
      const w = Math.min(f.x + f.w - x, wide * r.range(0.7, 1.3)), worn = Math.abs(x + w / 2 - f.x - f.w / 2) < f.w * 0.26 ? -0.05 : 0, y = y1 + worn + r.range(-0.02, 0.02), j = r.range(-0.06, 0.06);
      g.quad([x + 0.02, y, z1], [x + w - 0.02, y, z1], [x + w - 0.02, y + 0.02, z0], [x + 0.02, y + 0.02, z0], worn ? STONE : OLDSTONE, j, 0.68), g.quad([x + 0.02, y0 - 0.12, z1], [x + w - 0.02, y0 - 0.12, z1], [x + w - 0.02, y, z1], [x + 0.02, y, z1], OLDSTONE, j, 0.4);
      x += w;
    }
  }
}

/** The churchyard's dry wall, and board fences across the gaps between fronts. */
export function yardwall(g: Geo, t: Thing): void {
  const r = seed(t), along = t.y === t.y2, L = along ? t.x2! - t.x : t.y2! - t.y, n = Math.max(1, Math.round(L / 2.4));
  g.at(0, 0, 0);
  for (let i = 0; i < n; i++) {
    const a = (i / n) * L, b = ((i + 1) / n) * L, m = (a + b) / 2, y = heightOf(along ? t.x + m : t.x + 0.6, along ? t.y + 0.6 : t.y + m), h = y + 1.45 * r.range(0.93, 1.04);
    for (const q of along ? [face([t.x + a, t.y + 0.28], [t.x + b, t.y + 0.28])] : [face([t.x - 0.28, t.y + a], [t.x - 0.28, t.y + b]), face([t.x + 0.28, t.y + b], [t.x + 0.28, t.y + a])]) stones(g, q.P, 0, q.L, y - 0.6, h, r, OLDSTONE, 0.66);
    for (let k = 0; k < 4; k++) { const s = a + ((k + 0.5) / 4) * (b - a); g.box(along ? t.x + s : t.x, h, along ? t.y : t.y + s, along ? 0.56 : 0.64, r.range(0.16, 0.26), along ? 0.64 : 0.56, OLDSTONE, r.range(-0.08, 0.1)); }
  }
}
export function boards(g: Geo, t: Thing): void {
  const r = seed(t), q = face([t.x, t.y], [t.x2!, t.y2!]), y = heightOf((t.x + t.x2!) / 2, t.y + 0.3);
  g.at(0, y, 0);
  upright(g, q.P, 0, q.L, -0.1, () => 2.5 + 0.1 * Math.sin(q.L), r, () => r.next() < 0.03), g.beam(q.P(0, 0.7, 0.16), q.P(q.L, 0.7, 0.16), 0.2, TIMBER, 0.1), g.beam(q.P(0, 2, 0.16), q.P(q.L, 2, 0.16), 0.2, TIMBER, 0.1);
}
/** The hedge along Kirkhill's slope, over the backs of the houses. */
export function hedge(g: Geo, t: Thing): void {
  const from = g.count;
  leafy(g, { ...t, k: 'hedge' }), g.drape(from, heightOf);
}

/** The brink: a timber rail, and the rock going down under it. */
export function brink(g: Geo, t: Thing): void {
  const r = seed(t), L = t.x2! - t.x, n = Math.round(L / 2.6);
  g.at(0, 0, 0);
  for (let i = 0; i <= n; i++) { const x = t.x + (i / n) * L; g.beam([x, -0.2, t.y], [x + r.range(-0.06, 0.06), 1.5, t.y], 0.24, PLANK, r.range(-0.08, 0.08)); if (i < n) for (const y of [0.72, 1.32]) g.beam([x, y + r.range(-0.05, 0.05), t.y + 0.1], [x + L / n, y + r.range(-0.05, 0.05), t.y + 0.1], 0.17, PLANK, r.range(-0.1, 0.1)); }
  for (let i = 0; i < L / 1.8; i++) { const x = t.x + i * 1.8 + r.range(-0.3, 0.3); g.box(x, -0.5, t.y + 0.75, r.range(1.3, 2.1), r.range(0.42, 0.6), r.range(0.7, 1.2), OLDSTONE, r.range(-0.14, 0.04)); }
  void DARK, void CHAR;
}
