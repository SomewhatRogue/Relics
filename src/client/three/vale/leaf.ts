/**
 * Leaves: not a ball with a texture but sprays of small flat leaves over a dark inside, each spray toned by where it sits
 * on its bough and on the whole crown. That is what makes a crown read as drawn, at any distance.
 */
import type { Rng } from '../../../shared/rng';
import { facing, type Geo, type Ramp, type V } from './geo';

export interface Bough { x: number; y: number; z: number; r: number; /** Squashed: its height for its width. */ flat?: number }

/** One spray at p, looking along n: a few leaves fanned out of one point, hanging outward and down as they do. (All the way round, close to, they were clovers.) */
function spray(g: Geo, p: V, n: V, size: number, ramp: Ramp, v: number, r: Rng): void {
  // (Its own flat frame, tipped to the camera so none is seen edge on.)
  const nz = n[2] + 0.9, ny = n[1] * 0.7 + 0.25, l = Math.hypot(n[0] * 0.7, ny, nz), N: V = [(n[0] * 0.7) / l, ny / l, nz / l];
  const ul = Math.hypot(N[2], N[0]) || 1, U: V = [N[2] / ul, 0, -N[0] / ul], W: V = [N[1] * U[2] - N[2] * U[1], N[2] * U[0] - N[0] * U[2], N[0] * U[1] - N[1] * U[0]];
  const to = (a: number, b: number): V => [p[0] + U[0] * a + W[0] * b, p[1] + U[1] * a + W[1] * b, p[2] + U[2] * a + W[2] * b];
  const k = 3 + r.int(2), a0 = Math.atan2(n[1] * 0.8 - 0.25, n[0] * (Math.abs(U[0]) > 0.3 ? Math.sign(U[0]) : 1)) + r.range(-0.7, 0.7);
  for (let i = 0; i < k; i++) {
    const a = a0 + (i - (k - 1) / 2) * 0.72 + r.range(-0.25, 0.25), s = size * r.range(0.65, 1.2), c = Math.cos(a), q = Math.sin(a);
    // A leaf: a lozenge from the middle out, lit a touch more if it points up.
    const m1 = to(c * s * 0.55 - q * s * 0.24, q * s * 0.55 + c * s * 0.24), m2 = to(c * s * 0.45 + q * s * 0.24, q * s * 0.45 - c * s * 0.24), tip = to(c * s, q * s);
    g.quad(p, m2, tip, m1, ramp, q * 0.05 + r.range(-0.05, 0.05), v, 0.8);
  }
}

/** A crown of boughs. `thick`: sprays per square tile; `size`: a leaf's length. */
export function crown(g: Geo, boughs: readonly Bough[], ramp: Ramp, r: Rng, thick = 5, size = 0.55, q = 1): void {
  let x = 0, y = 0, top = -1e9, low = 1e9, wide = 0;
  for (const b of boughs) (x += b.x / boughs.length), (y += b.y / boughs.length), (top = Math.max(top, b.y + b.r)), (low = Math.min(low, b.y - b.r));
  for (const b of boughs) wide = Math.max(wide, Math.abs(b.x - x) + b.r);
  // (`q` under 1: for a tree further off, fewer leaves, each that much bigger, over a rougher inside.)
  const deep = [ramp[0], ramp[0], ramp[1], ramp[1], ramp[1]] as const, big = size / Math.sqrt(q);
  for (const b of boughs) {
    const f = b.flat ?? 0.78, n = Math.round(4 * Math.PI * b.r * b.r * 0.62 * thick * 0.25 * q);
    const in2 = q < 0.5 ? 0.66 : 0.76;
    g.lump(b.x, b.y, b.z, b.r * in2, b.r * f * in2 * 0.97, b.r * in2 * 0.95, deep, r, 0.12, 0, q < 0.5 ? 3 : 4, q < 0.5 ? 5 : 7);
    for (let i = 0; i < n; i++) {
      const c = 1 - (2 * (i + 0.5)) / n, a = i * 2.39996 + r.range(-0.3, 0.3), s = Math.sqrt(1 - c * c), d: V = [Math.cos(a) * s, c, Math.sin(a) * s];
      if (d[2] < -0.35 && d[1] < 0.55) continue;
      const o = r.range(0.86, 1.08), p: V = [b.x + d[0] * b.r * o, b.y + d[1] * b.r * f * o, b.z + d[2] * b.r * o];
      // (Half its own bough's light, half the whole crown's, dark toward the crown's foot.)
      const cx = (p[0] - x) / wide, cy = (p[1] - low) / (top - low), whole = facing(cx * 0.9, cy * 1.7 - 0.85, 0.35);
      spray(g, p, d, big * r.range(0.8, 1.2), ramp, facing(...d) * 0.56 + whole * 0.44 - Math.max(0, -d[1]) * 0.2, r);
    }
  }
}

/**
 * A crown from far off: the same boughs, each a broken-edged clump of a few facets turned from its middle to its rim, with a few big
 * leaves standing out of the rim. Toned as the near one is, half by the bough and half by the whole crown, so it is lit from the same
 * side and is the same green; bald balls on sticks are what this replaced (2026-12-24). `q`: under 0.05, the plainest, for past the haze.
 */
export function farCrown(g: Geo, boughs: readonly Bough[], ramp: Ramp, r: Rng, q: number): void {
  let x = 0, y = 0, top = -1e9, low = 1e9, wide = 0;
  for (const b of boughs) (x += b.x / boughs.length), (y += b.y / boughs.length), (top = Math.max(top, b.y + b.r)), (low = Math.min(low, b.y - b.r));
  for (const b of boughs) wide = Math.max(wide, Math.abs(b.x - x) + b.r);
  const plain = q < 0.05, n = plain ? 7 : 11;
  const lit = (p: V, d: V, dim: number) => { const w = facing(((p[0] - x) / wide) * 0.9, ((p[1] - low) / (top - low)) * 1.7 - 0.85, 0.35); return facing(...d) * 0.56 + w * 0.44 - Math.max(0, -d[1]) * 0.2 + dim; };
  for (const b of boughs) {
    const f = b.flat ?? 0.78, a0 = r.range(0, 6.28), at = (a: number, k: number, z: number): V => [b.x + Math.cos(a) * b.r * k, b.y + Math.sin(a) * b.r * f * k, b.z + z * b.r];
    const rim = Array.from({ length: n }, (_, i) => at(a0 + ((i + r.range(-0.3, 0.3)) / n) * 6.283, i % 2 ? r.range(0.62, 0.84) : r.range(0.9, 1.14), 0)), mid: V = at(r.range(0, 6.28), 0.22, 0.75);
    for (let i = 0; i < n; i++) {
      const a = rim[i], c = rim[(i + 1) % n], m = a0 + ((i + 0.5) / n) * 6.283, d: V = [Math.cos(m) * 0.72, Math.sin(m) * 0.72, 0.7];
      g.tri(mid, a, c, ramp, r.range(-0.1, 0.06), lit([(a[0] + c[0]) / 2, (a[1] + c[1]) / 2, 0], d, plain ? -0.16 : -0.24), 0.8);
    }
    // (Leaves from the middle of it out past the rim, each a lozenge as the near ones are, over a darker inside.)
    for (let i = 0, out = plain ? 4 : Math.round(7 + b.r * 6); i < out; i++) {
      const k = plain ? 0.85 : Math.sqrt((i + 0.5) / out), a = plain ? a0 + i * 1.7 : i * 2.39996 + a0, d: V = [Math.cos(a) * k, Math.sin(a) * k, Math.sqrt(1 - k * k * 0.9)], p = at(a, k * 0.9, d[2] * 0.85 + 0.05), l = r.range(0.8, 1.25) * (plain ? 1.1 : 1) * Math.min(1, b.r / 1.8 + 0.2), t = a + r.range(-0.8, 0.8), c = Math.cos(t), s = Math.sin(t) - 0.15, w = l * 0.27, v = lit(p, d, 0.02), j = r.range(-0.08, 0.1);
      const tail: V = [p[0] - c * l * 0.4, p[1] - s * l * 0.4, p[2]], m1: V = [p[0] - s * w, p[1] + c * w, p[2]], m2: V = [p[0] + s * w, p[1] - c * w, p[2]], tip: V = [p[0] + c * l * 0.7, p[1] + s * l * 0.7, p[2] + 0.05];
      plain ? g.tri(m1, m2, tip, ramp, j, v, 0.8) : g.quad(tail, m2, tip, m1, ramp, j, v, 0.8);
    }
  }
}
