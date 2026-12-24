/**
 * Wickhold's wall: nine tiles of old stone with a walk along its top, and the two stretches either side of the north gate that the
 * assault brought down, shored with whatever there was and built back as the town's works go on (`stage`, 0 to 3).
 */
import { Rng } from '../../../../shared/rng';
import { heightOf } from '../../../../shared/vale/wickhold/ground';
import { RAMPART } from '../../../../shared/vale/wickhold/plan';
import type { Thing } from '../../../../shared/vale/things';
import type { Geo, V } from '../geo';
import { heap, knob } from '../places/lowfurrowkit';
import { CHAR, HAY, OLDSTONE, PLANK, STONE, TIMBER } from '../ramps';
import { MOSS, face, stones, type Face } from './kit';

/** Merlons along a wall's top from u0 to u1. */
export function merlons(g: Geo, P: Face, u0: number, u1: number, y: number, r: Rng, thick = 0.7, ramp = STONE): void {
  const n = Math.max(1, Math.round((u1 - u0) / 2.3)), w = (u1 - u0) / n;
  stones(g, P, u0, u1, y, y + 0.7, r, ramp, 0.8), g.quad(P(u0, y + 0.7), P(u1, y + 0.7), P(u1, y + 0.7, -thick), P(u0, y + 0.7, -thick), OLDSTONE, 0.02);
  for (let i = 0; i < n; i++) { const a = u0 + i * w + w * 0.18, b = a + w * 0.62; stones(g, (u, q, o) => P(a + u, q, o), 0, b - a, y + 0.7, y + 1.75, r, ramp, 0.8), g.quad(P(a - 0.06, y + 1.75, 0.08), P(b + 0.06, y + 1.75, 0.08), P(b + 0.06, y + 1.75, -thick), P(a - 0.06, y + 1.75, -thick), OLDSTONE, 0.08), g.quad(P(a, y + 0.7, -thick), P(a, y + 0.7, 0), P(a, y + 1.75, 0), P(a, y + 1.75, -thick), ramp, -0.02), g.quad(P(b, y + 0.7, 0), P(b, y + 0.7, -thick), P(b, y + 1.75, -thick), P(b, y + 1.75, 0), ramp, -0.06); }
}

/** A run of the wall that stands: its inner face, the walk on its corbels, merlons beyond. */
export function rampart(g: Geo, t: Thing): void {
  const r = new Rng(Math.round(t.x * 3 + t.y2! * 7) + 11), across = t.y === t.y2, H = RAMPART.h, side = (t.more?.side as number) ?? 0;
  g.at(0, 0, 0);
  const L = across ? t.x2! - t.x : t.y2! - t.y, step = 12;
  for (let a = 0; a < L - 0.5; a += step) {
    const b = Math.min(L, a + step), at = (u: number): [number, number] => (across ? [t.x + u, t.y] : side > 0 ? [t.x, t.y + u] : [t.x, t.y + u]);
    // (West wall seen from the east is its right hand face, and the other way about.)
    const q = across ? face(at(a), at(b)) : side > 0 ? face(at(b), at(a)) : face(at(a), at(b)), m = (a + b) / 2, lo = Math.min(...[a + 0.2, m, b - 0.2].map((u) => (across ? heightOf(t.x + u, t.y + 0.4) : heightOf(t.x + side * 0.4, t.y + u)))), hi = Math.max(...[a + 0.2, m, b - 0.2].map((u) => (across ? heightOf(t.x + u, t.y + 0.4) : heightOf(t.x + side * 0.4, t.y + u)))) + H;
    stones(g, q.P, 0, q.L, lo - 0.4, hi, r, OLDSTONE, 1.25);
    // The walk: a shelf of planks on stone corbels, a rail.
    for (let u = 0.7; u < q.L; u += 2.3) g.beam(q.P(u, hi - 1.9, 0.05), q.P(u, hi - 1.25, 0.95), 0.36, STONE, 0);
    g.quad(q.P(0, hi - 1.05, 1.15), q.P(q.L, hi - 1.05, 1.15), q.P(q.L, hi - 1.05, 0), q.P(0, hi - 1.05, 0), PLANK, 0), g.quad(q.P(0, hi - 1.3, 1.15), q.P(q.L, hi - 1.3, 1.15), q.P(q.L, hi - 1.05, 1.15), q.P(0, hi - 1.05, 1.15), TIMBER, 0.06), g.quad(q.P(0, hi - 1.3, 0), q.P(q.L, hi - 1.3, 0), q.P(q.L, hi - 1.3, 1.15), q.P(0, hi - 1.3, 1.15), CHAR, -0.3);
    for (let u = 0.5; u <= q.L; u += 2.6) g.beam(q.P(u, hi - 1.1, 1.05), q.P(u, hi + 0.2, 1.05), 0.16, TIMBER, 0.08);
    g.beam(q.P(0, hi + 0.12, 1.05), q.P(q.L, hi + 0.12, 1.05), 0.15, TIMBER, 0.1);
    merlons(g, (u, y, o = 0) => q.P(u, y, o - 1.3), 0, q.L, hi, r);
    for (let i = 0; i < q.L * 0.5; i++) { const u = r.range(0.2, q.L - 0.8), y = r.range(lo, lo + 2.4), h = r.range(0.4, 1.2); g.quad(q.P(u, y, 0.11), q.P(u + r.range(0.2, 0.7), y, 0.11), q.P(u + r.range(0.2, 0.5), y + h, 0.11), q.P(u + 0.05, y + h * 0.8, 0.11), MOSS, r.range(-0.2, 0)); }
  }
}

/** The breach: broken ends, spilled stone, and what holds it: hurdles and rope, then stakes, then a timber wall, then new stone. */
export function breach(g: Geo, t: Thing): void {
  const stage = (t.more?.stage as number) ?? 0, L = t.x2! - t.x, left = t.x < 50, r = new Rng(left ? 401 : 409), { P } = face([t.x, t.y], [t.x2!, t.y]), H = RAMPART.h, lo = heightOf(t.x + 2, 4);
  g.at(0, lo, 0);
  // What is left of the old wall, down in steps from the end that stands to the gatehouse.
  const n = Math.round(L / 1.15), top = (k: number) => { const q = left ? k : 1 - k; return Math.max(1, H * (1 - Math.min(1, q * 1.35) ** 0.8) + (q > 0.94 ? 3.4 : 0)); };
  for (let i = 0; i < n; i++) { const a = (i / n) * L, b = ((i + 1) / n) * L, h = top((i + 0.5) / n) * r.range(0.86, 1.1); stones(g, P, a, b, -0.4, h, r, i % 2 ? OLDSTONE : STONE, 1.15), g.quad(P(a, h), P(b, h), P(b, h, -2.2), P(a, h, -2.2), OLDSTONE, r.range(-0.1, 0.08)); const e = face([t.x + (left ? b : a), t.y], [t.x + (left ? b : a), t.y - 2.2]); if (left) stones(g, e.P, 0, 2.2, 0, h, r, OLDSTONE, 1.1); }
  // The stone that came down, inside: thinned as it is cleared to build with.
  for (let i = 0, m = [26, 20, 12, 5][stage]; i < m; i++) { const u = r.range(0.6, L - 0.5), z = t.y + r.range(0.2, 2.2 - stage * 0.4) , s = r.range(0.3, 0.85); knob(g, t.x + u, s * 0.4, z, s, s * 0.7, s * 0.8, i % 3 ? OLDSTONE : STONE, r, 0.24, 0, 3, 6); }
  heap(g, t.x + L * (left ? 0.62 : 0.4), t.y + 0.3, 2.4 - stage * 0.4, 1.7 - stage * 0.35, r, STONE, 0);
  const span = left ? [L * 0.28, L] : [0, L * 0.72], w = span[1] - span[0], posts = Math.round(w / 1.6);
  if (stage === 0) {
    // Wicker hurdles lashed on poles, a cart's side, rope.
    for (let i = 0; i <= posts; i++) { const u = span[0] + (i / posts) * w; g.beam(P(u, -0.2, 0.5), P(u + r.range(-0.3, 0.3), r.range(3.6, 4.8), 0.3), 0.24, TIMBER, 0.08), g.beam(P(u + 0.3, 0, 2.1), P(u, 3, 0.4), 0.22, TIMBER, 0.05); }
    for (let i = 0; i < posts; i++) for (const y of [0.4, 2]) for (let k = 0; k < 6; k++) { const u = span[0] + ((i + 0.05) / posts) * w, q = y + k * 0.26; g.beam(P(u, q, 0.52 + (k % 2) * 0.1), P(u + (w / posts) * 0.9, q + r.range(-0.06, 0.06), 0.52 + ((k + 1) % 2) * 0.1), 0.2, k % 3 ? PLANK : HAY, r.range(-0.24, -0.04)); }
  } else {
    // Stakes, then a wall of whole logs, then stone laid up behind it.
    const tall = [0, 5, 7, 7][stage], m = Math.round(w / 0.55), low = stage === 3 ? 5.4 : 0;
    if (stage === 3) stones(g, (u, y, o = 0) => P(span[0] + u, y, o + 0.2), 0, w, -0.4, 5.6, r, STONE, 1.05), g.quad(P(span[0], 5.6, 0.3), P(span[1], 5.6, 0.3), P(span[1], 5.6, -2), P(span[0], 5.6, -2), OLDSTONE, 0.08);
    for (let i = 0; i < m; i++) { const u = span[0] + ((i + 0.5) / m) * w, h = tall * r.range(0.93, 1.07) + (stage === 3 ? 1.4 : 0), b: V = P(u, low, 0.35); g.limb([b, P(u, h - 0.7, 0.35), P(u, h, 0.35)], [0.27, 0.25, 0.04], TIMBER, 6, (q) => (q % 2 ? 0.08 : -0.05)); }
    for (const y of stage === 1 ? [1.5, 3.4] : [low + 0.8, tall - 1.2]) g.beam(P(span[0], y, 0.72), P(span[1], y, 0.72), 0.3, PLANK, 0.06);
    if (stage < 3) for (let i = 0; i <= 4; i++) { const u = span[0] + (i / 4) * w; g.beam(P(u, 0, 2.9), P(u, tall * 0.7, 0.7), 0.32, TIMBER, 0.05); }
  }
}
