/** Barrowby's duck pond: a trodden mud lip, stones at its near side, reeds and flags round the back of it, the last of the sky lying in it in flat strips. */
import { Rng } from '../../../../shared/rng';
import type { Thing } from '../../../../shared/vale/things';
import type { Geo, Ramp, V } from '../geo';
import { OLDSTONE, TIMBER } from '../ramps';
import { MOSS, SOIL } from './barrowbykit';

/** Deep water to the sky at dusk in it: the sky's own dull violet and rose, sunk in dark water. */
const DUSK: Ramp = [0x0f1419, 0x171e26, 0x232936, 0x363246, 0x55404d];

export function pond(g: Geo, o: Thing): void {
  const n = 34, r = new Rng(9 * 37 + (o.seed ?? 0) * 101 + Math.round(o.x * 3 + o.y * 7)), RX = 3.75, RY = 2.35;
  g.at(o.x, 0, o.y, o.t ?? 0, o.s ?? 1);
  // (Its edge wanders: a bay on the left where the ducks came down, a spit of mud on the right.)
  const rim = Array.from({ length: n }, (_, i) => { const a = (i / n) * 6.283; return 1 + 0.13 * Math.sin(a * 2 + 0.7) + 0.07 * Math.sin(a * 5 + 1) + r.range(-0.035, 0.035); });
  const p = (i: number, k: number, y: number, by = 0): V => { const a = (i / n) * 6.283, q = rim[((i % n) + n) % n] * k; return [Math.cos(a) * (RX * q + by), y, Math.sin(a) * (RY * q + by)]; };
  const lap = Array.from({ length: n }, () => r.range(0.24, 0.62));
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n, far = Math.sin(((i + 0.5) / n) * 6.283) < -0.15;
    // Dry earth, a step down of wet, then the water, darkest under its far bank and paler toward you.
    g.quad(p(i + 1, 1, 0.09, lap[j]), p(i, 1, 0.09, lap[i]), p(i, 1, 0.11, 0.1), p(i + 1, 1, 0.11, 0.1), SOIL, 0, 0.66 + (i % 3) * 0.05, 1);
    g.quad(p(i + 1, 1, 0.11, 0.1), p(i, 1, 0.11, 0.1), p(i, 0.95, 0.045), p(i + 1, 0.95, 0.045), SOIL, 0, far ? 0.4 : 0.2, 1);
    for (const [a, b, v] of far ? [[0.96, 0.7, 0.1], [0.7, 0.36, 0.4], [0.36, 0, 0.6]] : [[0.96, 0.78, 0.3], [0.78, 0.36, 0.6], [0.36, 0, 0.6]]) g.quad(p(i + 1, a, 0.05), p(i, a, 0.05), p(i, b, 0.05), p(i + 1, b, 0.05), DUSK, 0, v, 1);
  }
  // The sky: long flat strips, stepped at their ends, thick in the middle of the water and thin toward its edges.
  for (const [x, z, w, h, v] of [[0.2, -0.95, 1.9, 0.13, 0.8], [0.9, -0.55, 1.3, 0.09, 0.95], [-0.5, -0.2, 2.1, 0.13, 0.8], [0.2, 0.22, 0.8, 0.05, 0.95], [1.5, 0.35, 0.9, 0.08, 0.8], [-1.2, 0.62, 0.9, 0.06, 0.8]]) {
    g.quad([x - w, 0.06, z + h], [x + w * 0.8, 0.06, z + h], [x + w * 0.8, 0.06, z], [x - w, 0.06, z], DUSK, 0, v, 1), g.quad([x - w * 0.7, 0.06, z], [x + w, 0.06, z], [x + w, 0.06, z - h], [x - w * 0.7, 0.06, z - h], DUSK, 0, v, 1);
  }
  // Duckweed gathered in the bay; two stones to stand a bucket on, and one that has rolled in.
  for (let i = 0; i < 26; i++) { const a = r.range(2.3, 3.7), k = r.range(0.62, 0.92), x = Math.cos(a) * RX * k, z = Math.sin(a) * RY * k, w = r.range(0.1, 0.26); g.quad([x - w, 0.066, z + w * 0.5], [x + w * 0.7, 0.066, z + w * 0.6], [x + w, 0.066, z - w * 0.4], [x - w * 0.8, 0.066, z - w * 0.5], MOSS, 0, r.range(0.45, 0.9), 1); }
  for (const [x, z, s] of [[-1.9, 2.5, 0.42], [-1.05, 2.72, 0.34], [2.2, 1.3, 0.32], [3.9, 1.4, 0.28]]) g.lump(x, 0.14, z, s, s * 0.6, s * 0.75, OLDSTONE, r, 0.18, 0, 4, 7);
  // Reeds in clumps, never evenly: tall at the back, a few at the right hand, bulrushes over them.
  for (const [a, m, tall] of [[3.9, 26, 1.9], [4.5, 34, 2.4], [5.15, 24, 2], [5.9, 16, 1.6], [0.25, 12, 1.3], [3.2, 12, 1.4]]) for (let i = 0; i < m; i++) {
    const b = a + r.range(-0.24, 0.24), k = r.range(0.92, 1.12), x = Math.cos(b) * RX * k, z = Math.sin(b) * RY * k, h = tall * r.range(0.55, 1.1), l = (b - a) * -1.4 + r.range(-0.2, 0.2);
    g.tri([x - 0.055, 0, z], [x + 0.055, 0, z], [x + l, h, z], MOSS, 0, r.range(0.35, 0.94), 1);
    if (i % 7 === 0) g.beam([x + l * 0.86, h * 0.86, z + 0.02], [x + l * 1.05, h * 1.08, z + 0.02], 0.13, TIMBER, 0.12);
  }
}
