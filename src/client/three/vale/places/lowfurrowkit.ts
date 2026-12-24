/** What Lowfurrow's makers share: its own paints, a wall's face to lay things on, stone, boards, straw laid in rows, a wheel, a sheaf. */
import type { Rng } from '../../../../shared/rng';
import type { Geo, Ramp, V } from '../geo';
import { CHAR, HAY, PLANK, STONE, THATCH, TIMBER, WHEAT } from '../ramps';

export const RYE: Ramp = [0x33290f, 0x5f4c1f, 0x8c7331, 0xb4994c, 0xd9c47c];
export const MOSS: Ramp = [0x181911, 0x2c2d1d, 0x42432b, 0x5a5b3b, 0x76764f];
/** Straw a year or two old, where a roof was mended. */
export const NEWER: Ramp = [0x241d12, 0x403420, 0x615133, 0x806c48, 0xa18b60];
export const IRON: Ramp = [0x23262b, 0x3b4046, 0x5f666c, 0x8f979c, 0xc8cdce];
export const LINEN: Ramp = [0x5b574c, 0x868172, 0xafa995, 0xd0cab5, 0xeae5d3];
export const WICKER: Ramp = [0x2c2012, 0x4d3a20, 0x755b34, 0x9d7f4c, 0xc4a66c];
export const ROPE: Ramp = [0x2f2516, 0x574629, 0x857044, 0xad9763, 0xd0bd8a];
export const WATER: Ramp = [0x10191b, 0x1b292b, 0x2c3f41, 0x4a6062, 0x8b9d9b];

export type Face = (u: number, y: number, out?: number) => V;
/** A wall's face from a to b, seen with a on the left: along it, up it, and out from it. */
export function face(a: readonly [number, number], b: readonly [number, number]): { P: Face; L: number } {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]), dx = (b[0] - a[0]) / L, dz = (b[1] - a[1]) / L;
  return { L, P: (u, y, o = 0) => [a[0] + dx * u - dz * o, y, a[1] + dz * u + dx * o] };
}

/** Stone in uneven courses with dark joints, bigger and paler at the corners asked for (`quoin`). */
export function stones(g: Geo, P: Face, u0: number, u1: number, y0: number, y1: number, r: Rng, ramp: Ramp = STONE, big = 0.8, skip?: (u: number, y: number) => boolean): void {
  if (!skip) g.quad(P(u0, y0), P(u1, y0), P(u1, y1), P(u0, y1), [ramp[0], ramp[0], ramp[0], ramp[1], ramp[1]]);
  for (let y = y0; y < y1 - 0.08; ) {
    const h = Math.min(y1 - y, big * r.range(0.4, 0.62));
    for (let u = u0 - r.range(0, 0.4); u < u1; ) {
      const w = big * r.range(0.7, 1.6), a = Math.max(u0, u), b = Math.min(u1, u + w), o = r.range(0.03, 0.1), j = 0.035;
      if (b - a > 0.14 && !skip?.((a + b) / 2, y + h / 2)) g.quad(P(a + j, y + j, o), P(b - j, y + j, o), P(b - j - r.range(0, 0.06), y + h - j, o), P(a + j + r.range(0, 0.06), y + h - j, o), ramp, r.range(-0.2, 0.12));
      u += w;
    }
    y += h;
  }
}

/** Upright boards, no two alike, black behind; `top` their height along the wall, `gone` where one is off. */
export function boards(g: Geo, P: Face, u0: number, u1: number, y0: number, top: (u: number) => number, r: Rng, gone: (u: number) => boolean = () => false, w = 0.56, ramp: Ramp = PLANK): void {
  const n = Math.max(1, Math.round((u1 - u0) / w)), q = (u1 - u0) / n;
  for (let i = 0; i < n; i++) {
    const a = u0 + i * q, b = a + q, t0 = top(a), t1 = top(b), o = 0.05 + r.range(0, 0.05), j = r.range(-0.2, 0.05), k = r.range(0.3, 0.6);
    g.quad(P(a, y0), P(b, y0), P(b, t1), P(a, t0), CHAR, -0.5);
    if (gone((a + b) / 2)) { if (r.next() < 0.5) g.quad(P(a + 0.05, y0, o), P(b - 0.06, y0, o), P(b - 0.2, y0 + r.range(0.5, 1.4), o), P(a + 0.08, y0 + r.range(0.3, 1), o), ramp, j); continue; }
    // (Two lengths, so the grain and the weather change up it; the foot darker with damp.)
    const m0 = y0 + (t0 - y0) * k, m1 = y0 + (t1 - y0) * k;
    g.quad(P(a + 0.025, y0 - r.range(0, 0.12), o), P(b - 0.025, y0 - r.range(0, 0.12), o), P(b - 0.025, m1, o), P(a + 0.025, m0, o), ramp, j - 0.1);
    g.quad(P(a + 0.025, m0, o), P(b - 0.025, m1, o), P(b - 0.025, t1, o), P(a + 0.025, t0, o), ramp, j);
    if (r.next() < 0.5) { const x = a + q * r.range(0.3, 0.7), y = y0 + r.range(0.2, 0.7) * (t0 - y0), l = r.range(0.4, 1.2); g.quad(P(x, y, o + 0.01), P(x + 0.05, y, o + 0.01), P(x + 0.05, Math.min(t0, y + l), o + 0.01), P(x, Math.min(t0, y + l), o + 0.01), CHAR, -0.2); }
  }
}

/** A slope as a sheet: `u` along it, `k` from its top to its foot, `o` out from it. */
export type Sheet = (u: number, k: number, o?: number) => V;
/**
 * Thatch over a sheet: rows of straw each lapping the next, ragged. `tone`: its paint and a nudge at a spot, or null where
 * there is none (a hole).
 */
export function straw(g: Geo, at: Sheet, L: number, rows: number, r: Rng, tone: (u: number, k: number) => [Ramp, number] | null, w = 0.21): void {
  const nu = Math.max(3, Math.round(L / 1.4)), nk = Math.max(3, Math.round(rows / 2)), under: Ramp = [THATCH[0], THATCH[0], THATCH[0], THATCH[1], THATCH[1]];
  for (let i = 0; i < nu; i++) for (let k = 0; k < nk; k++) if (tone((i + 0.5) / nu, (k + 0.5) / nk)) g.quad(at(i / nu, (k + 1) / nk), at((i + 1) / nu, (k + 1) / nk), at((i + 1) / nu, k / nk), at(i / nu, k / nk), under);
  // (Most strokes of a tone, one in five in shadow, one in ten bleached: said with every stroke its own, a roof was a mosaic.)
  for (let i = 0; i < rows; i++) for (let n = Math.round(L / w), k = 0; k < n; k++) {
    const u = (k + r.range(-0.3, 0.3)) / n, a = Math.max(0, u), b = Math.min(1, u + r.range(0.9, 1.6) / n), y0 = i / rows, y1 = Math.min(1.03, (i + 1.5 + r.range(-0.5, 0.6)) / rows), t = tone((a + b) / 2, (y0 + y1) / 2), q = r.next(), lean = r.range(-0.3, 0.3) / n;
    if (t && b > a) g.quad(at(Math.max(0, a + lean), y1, 0.05), at(Math.min(1, b + lean), y1 + r.range(-0.2, 0.2) / rows, 0.05), at(b, y0, 0.16), at(a, y0, 0.16), t[0], t[1] - 0.08 + (q < 0.2 ? -0.17 : q > 0.9 ? 0.12 : r.range(-0.04, 0.05)));
  }
}
/** The cut edge of thatch along a line of points: how thick it is, seen end on. */
export function brow(g: Geo, pts: readonly V[], r: Rng, h = 0.5, back = 0.35): void {
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1], b = pts[i], n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[2] - a[2]) / 0.24)), q = (k: number): V => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
    for (let k = 0; k < n; k++) { const p = q(k / n), s = q((k + 1) / n), y = h * r.range(0.8, 1.15); g.quad([p[0], p[1] - y, p[2] - back], [s[0], s[1] - y, s[2] - back], [s[0], s[1] + 0.06, s[2]], [p[0], p[1] + 0.06, p[2]], THATCH, -0.1 + r.range(-0.18, 0.1), 0.42); }
  }
}

/** A spoked wheel facing us (`flat`: tipped over, 0 upright to 1 lying). */
export function wheel(g: Geo, x: number, y: number, z: number, R: number, r: Rng, lost = 0): void {
  const n = 14, on = (a: number, q: number, o = 0): V => [x + Math.cos(a) * q, y + Math.sin(a) * q, z + o];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * 6.283, b = ((i + 1) / n) * 6.283;
    g.quad(on(a, R * 0.84, 0.09), on(a, R, 0.09), on(b, R, 0.09), on(b, R * 0.84, 0.09), PLANK, r.range(-0.12, 0.06));
    g.quad(on(b, R, 0.09), on(a, R, 0.09), on(a, R, -0.09), on(b, R, -0.09), IRON, -0.2);
    if (i % 2 === 0 && r.next() >= lost) g.beam(on(a, 0.08), on(a, R * 0.88), 0.1, PLANK, 0.04);
  }
  g.limb([[x, y, z - 0.1], [x, y, z + 0.26]], [0.2, 0.15], TIMBER, 7, () => 0.1);
}

/** A sheaf from its butt to its ears: a bundle tied at the waist, ragged at both ends. */
export function sheaf(g: Geo, a: V, b: V, r: Rng, fat = 0.36, ramp: Ramp = HAY): void {
  const at = (k: number): V => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k], j = Array.from({ length: 7 }, () => r.range(-0.16, 0.12));
  g.limb([at(0), at(0.3), at(0.56), at(0.86)], [fat, fat * 0.86, fat * 0.56, fat * 0.95], ramp, 7, (k, i) => j[(k + i) % 7]);
  g.strips([at(0), at(0.3), at(0.56), at(0.86)], [fat, fat * 0.86, fat * 0.56, fat * 0.95], ramp, r, 15, 0.16, 0.5, (i) => (i % 3 ? r.range(-0.3, -0.14) : 0.14));
  g.limb([at(0.52), at(0.6)], [fat * 0.66, fat * 0.66], ROPE, 7, () => -0.05);
  const m = at(0.62), e = at(1);
  for (let i = 0; i < 11; i++) {
    const c = r.range(-1, 1), d = r.range(-1, 1) * 0.8, t = r.range(0.85, 1.2), x = m[0] + (e[0] - m[0]) * t + c * fat * 1.25, y = m[1] + (e[1] - m[1]) * t + d * fat * 0.5, z = m[2] + (e[2] - m[2]) * t + Math.abs(d) * fat;
    g.tri([m[0] + c * fat * 0.5 - 0.06, m[1], m[2] + fat * 0.4], [m[0] + c * fat * 0.5 + 0.08, m[1], m[2] + fat * 0.4], [x, y, z], i % 3 ? RYE : WHEAT, 0, 0.5 + r.range(-0.16, 0.3) - c * 0.1, 0.7);
  }
}

/** Loose straw lying about a spot. */
export function litter(g: Geo, x: number, z: number, rx: number, rz: number, n: number, r: Rng, ramp: Ramp = HAY, y = 0.05): void {
  for (let i = 0; i < n; i++) {
    const a = r.range(0, 6.283), q = Math.sqrt(r.next()), px = x + Math.cos(a) * q * rx, pz = z + Math.sin(a) * q * rz, t = r.range(0, 3.14), l = r.range(0.13, 0.36), c = Math.cos(t) * l, s = Math.sin(t) * l;
    g.tri([px - c, y, pz + s], [px + s * 0.09, y, pz + c * 0.09 + 0.03], [px + c, y + r.range(0, 0.09), pz - s], ramp, 0, r.range(0.4, 0.86), 1);
  }
}

/** A low heap (straw, grain, chaff): its slopes toned by the light, strands sticking out. */
export function heap(g: Geo, x: number, z: number, R: number, h: number, r: Rng, ramp: Ramp = HAY, strands = 24): void {
  const n = 11, e = Array.from({ length: n }, () => r.range(0.82, 1.14)), on = (i: number, k: number): V => { const a = (i / n) * 6.283, q = R * (1 - k) * (k ? 1 : e[i % n]); return [x + Math.cos(a) * q, h * (1 - (1 - k) ** 1.7), z + Math.sin(a) * q * 0.8]; };
  for (let i = 0; i < n; i++) for (const [a, b] of [[0, 0.4], [0.4, 0.75], [0.75, 1]]) g.quad(on(i + 1, a), on(i, a), on(i, b), on(i + 1, b), ramp, r.range(-0.14, 0.04));
  for (let i = 0; i < strands; i++) { const a = r.range(-0.3, 3.4), q = R * r.range(0.3, 0.95), px = x + Math.cos(a) * q, pz = z + Math.sin(a) * q * 0.8, y = h * (1 - (q / R) ** 1.7); g.tri([px - 0.05, y, pz + 0.03], [px + 0.06, y, pz + 0.05], [px + Math.cos(a) * r.range(0.2, 0.5), y + r.range(-0.05, 0.4), pz + 0.3], ramp, 0, r.range(0.4, 0.95), 0.8); }
}

/** A rough lump seen from outside: a sack, a stone, a loaf. (geo.ts's own `lump` has its facets turned inward, so what shows of one is its far wall.) */
export function knob(g: Geo, x: number, y: number, z: number, rx: number, ry: number, rz: number, ramp: Ramp, r: Rng, rough = 0.2, dim = 0, rows = 5, cols = 8): void {
  const at = Array.from({ length: rows + 1 }, (_, i) => Array.from({ length: cols }, (_, k): V => { const p = (i / rows) * Math.PI, a = ((k + (i % 2) * 0.5) / cols) * 6.2832, q = 1 + (i % rows ? r.range(-rough, rough) : 0); return [x + Math.sin(p) * Math.cos(a) * rx * q, y + Math.cos(p) * ry * q, z + Math.sin(p) * Math.sin(a) * rz * q]; }));
  for (let i = 0; i < rows; i++) for (let k = 0; k < cols; k++) {
    const j = (k + 1) % cols, a = at[i], b = at[i + 1];
    if (i % 2 === 0) g.tri(a[k], a[j], b[k], ramp, dim), g.tri(a[j], b[j], b[k], ramp, dim);
    else g.tri(a[k], b[j], b[k], ramp, dim), g.tri(a[k], a[j], b[j], ramp, dim);
  }
}
