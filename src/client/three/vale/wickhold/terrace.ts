/**
 * The two on the terrace over the square: the infirmary, limewashed, a deep porch and herbs hung to dry; the hunters' lodge, logs under
 * a great shingled gable, antlers over the door. First buildings; the landmark slice makes them splendid.
 */
import { Rng } from '../../../../shared/rng';
import type { Thing } from '../../../../shared/vale/things';
import type { Geo, V } from '../geo';
import { LINEN } from '../places/lowfurrowkit';
import { CHAR, GRASS, HAY, OLDSTONE, PLANK, STONE, TIMBER } from '../ramps';
import { DARK, LIME, RED, SHINGLE, chimney, cover, door, face, gable, lamp, patch, quoins, roof, sign, stones, timbered, window } from './kit';

export function infirmary(g: Geo, t: Thing): void {
  const r = new Rng(853), { w, d } = t.more as { w: number; d: number }, W = w / 2, E = 6.4, R = 11.6, f = face([-W, 0], [W, 0]), worn = !!t.more?.worn;
  g.at(t.x, 0, t.y);
  stones(g, f.P, 0, w, -0.4, 1.1, r, STONE, 0.8), timbered(g, f.P, 0, w, 1.1, 3.6, r, LIME, 5, 0.05, false), timbered(g, f.P, 0, w, 3.6, E, r, LIME, 5, 0.05);
  for (const s of [-1, 1]) { const q = s < 0 ? face([-W, -d], [-W, 0]) : face([W, 0], [W, -d]); stones(g, q.P, 0, d, -0.4, 3.6, r, STONE, 0.95), timbered(g, q.P, 0, d, 3.6, E, r, LIME, 3, s > 0 ? 0.12 : 0), gable(g, q.P, d, E, R, r, LIME, 3, s > 0 ? 0.12 : 0), window(g, q.P, d / 2, 4.2, 1.2, 1.5, r, 'lit'); }
  for (const u of [1.35, w - 1.35]) window(g, f.P, u, 1.5, 1.7, 1.6, r, 'lit', TIMBER, 2);
  for (let i = 0; i < 4; i++) window(g, f.P, 1.2 + (i * (w - 2.4)) / 3, 4.3, 1.1, 1.5, r, worn && i === 3 ? 'boarded' : i % 2 ? 'dark' : 'lit');
  roof(g, { x: 0, z: -d / 2, w, d, eave: E, ridge: R, along: 'x', roof: 'slate', gone: worn ? (u, k) => Math.hypot((u - 0.2) / 0.05, (k - 0.5) / 0.15) < 1 : undefined }, r);
  // The porch: two posts and a gable of its own, a bench along each side, bunches hung under it.
  const z = 1.7, p = 1.75;
  for (const s of [-1, 1]) g.beam([s * p, 0, z], [s * p, 3.2, z], 0.3, TIMBER, 0.08), g.beam([s * p, 3.1, 0], [s * p, 3.1, z + 0.2], 0.26, TIMBER, 0.04), g.beam([s * (p + 0.4), 2.9, z + 0.35], [0, 4.9, z + 0.35], 0.28, TIMBER, 0.08);
  cover(g, [0, 4.9, 0], [0, 4.9, z + 0.4], [-p - 0.5, 2.95, z + 0.4], [-p - 0.5, 2.95, 0], r, { ramp: SHINGLE, row: 0.66, wide: 0.5 }), cover(g, [0, 4.9, z + 0.4], [0, 4.9, 0], [p + 0.5, 2.95, 0], [p + 0.5, 2.95, z + 0.4], r, { ramp: SHINGLE, row: 0.66, wide: 0.5 });
  g.beam([-p, 3.2, z], [p, 3.2, z], 0.26, TIMBER, 0.08);
  for (let i = 0; i < 6; i++) { const x = -1.45 + i * 0.58; g.limb([[x, 3.1, z - 0.1], [x, 2.75, z - 0.1], [x, 2.2, z - 0.1]], [0.03, 0.15, 0.2], i % 2 ? GRASS : HAY, 5, (k) => (k % 2) * 0.1); }
  door(g, f.P, W, r, 1.9, 2.75, { ramp: RED }), lamp(g, f.P, W - 1.7, 2.4, 0.6), chimney(g, W - 1.2, -d * 0.55, E, R + 1.7, r, 1.5, STONE, 2);
  // Linen over the rail of the upper window; the sign, a red cross on white.
  g.quad(f.P(0.7, 3.5, 0.3), f.P(1.7, 3.5, 0.3), f.P(1.7, 4.25, 0.24), f.P(0.7, 4.25, 0.24), LINEN, -0.06);
  sign(g, f.P, w - 0.4, 3.3, (q) => (patch(g, q, -0.55, -0.5, 0.55, 0.5, LINEN, 0.8), patch(g, q, -0.14, -0.42, 0.14, 0.42, RED, 0.7), patch(g, q, -0.42, -0.14, -0.14, 0.14, RED, 0.7), patch(g, q, 0.14, -0.14, 0.42, 0.14, RED, 0.7)), 1.5);
}

/** A pair of antlers on a board, `s` across. */
export function antlers(g: Geo, at: V, s: number): void {
  const [x, y, z] = at;
  g.box(x, y - 0.35 * s, z, 0.7 * s, 0.75 * s, 0.14, TIMBER, 0.1);
  for (const q of [-1, 1]) { g.limb([[x + q * 0.12 * s, y, z + 0.12], [x + q * 0.8 * s, y + 0.35 * s, z + 0.25], [x + q * 1.25 * s, y + 1 * s, z + 0.3], [x + q * 1.05 * s, y + 1.6 * s, z + 0.3]], [0.1, 0.09, 0.07, 0.02], LINEN, 5, () => -0.1); for (const [a, b, c] of [[0.8, 0.35, 0.62], [1.12, 0.75, 0.6], [1.2, 1.1, 0.45]]) g.limb([[x + q * a * s, y + b * s, z + 0.28], [x + q * (a - 0.14) * s, y + (b + c) * s, z + 0.34]], [0.07, 0.015], LINEN, 4, () => -0.06); }
}
export function lodge(g: Geo, t: Thing): void {
  const r = new Rng(857), { w, d } = t.more as { w: number; d: number }, W = w / 2, E = 5, R = 11.2, f = face([-W, 0], [W, 0]);
  g.at(t.x, 0, t.y);
  // Whole logs laid flat, their ends crossed at the corners, on a stone foot.
  stones(g, f.P, 0, w, -0.4, 0.8, r, OLDSTONE, 0.8);
  for (let y = 1.05, i = 0; y < E; y += 0.5, i++) { g.limb([[-W - 0.35, y, -0.02], [W + 0.35, y + r.range(-0.03, 0.03), -0.02]], [0.29, 0.27], TIMBER, 6, (k) => (k % 3) * 0.06 + (i % 3 === 0 ? 0.08 : 0)); for (const s of [-1, 1]) g.limb([[s * W, y + 0.25, 0.35], [s * W, y + 0.25, -d]], [0.27, 0.27], TIMBER, 6, (k) => (k % 3) * 0.06); }
  g.quad([-W, 0, -0.2], [W, 0, -0.2], [W, E, -0.2], [-W, E, -0.2], CHAR);
  gable(g, f.P, w, E, R, r, PLANK, 5), roof(g, { x: 0, z: -d / 2, w, d, eave: E, ridge: R, along: 'z', roof: 'shingle', out: 1 }, r);
  for (const s of [-1, 1]) g.beam([s * 1.1, R - 0.4, 0.75], [-s * 0.5, R + 1.3, 0.75], 0.3, PLANK, 0.1);
  g.beam(f.P(0.4, 5.1, 0.3), f.P(w - 0.4, 5.1, 0.3), 0.42, TIMBER, 0.1);
  door(g, (u, y, o = 0) => f.P(u, y, o + 0.25), W, r, 1.9, 2.8), lamp(g, f.P, W + 1.8, 2.6, 0.9), antlers(g, [0, 3.75, 0.45], 1.1);
  for (const u of [1.8, w - 1.8]) window(g, (a, y, o = 0) => f.P(a, y, o + 0.25), u, 1.6, 1.6, 1.4, r, 'lit', TIMBER, 2);
  for (const u of [W - 1.5, W + 1.5]) window(g, f.P, u, 6.2, 1.1, 1.4, r, u < W ? 'lit' : 'dark');
  // Pelts stretched on frames against the wall, a rack of bows.
  for (const [u, s] of [[3.35, 0.62], [w - 0.55, 0.5]]) { g.quad(f.P(u - s, 1.3, 0.5), f.P(u + s, 1.3, 0.5), f.P(u + s * 0.8, 3.5, 0.36), f.P(u - s * 0.8, 3.5, 0.36), HAY, -0.22), g.beam(f.P(u - s - 0.1, 1, 0.55), f.P(u - s * 0.7, 3.8, 0.36), 0.12, PLANK, 0.1), g.beam(f.P(u + s + 0.1, 1, 0.55), f.P(u + s * 0.7, 3.8, 0.36), 0.12, PLANK, 0.1); }
  chimney(g, -W + 1.4, -d * 0.6, E, R + 1.2, r, 1.6, OLDSTONE, 1);
  sign(g, f.P, 0.7, 3.4, (q) => { for (let i = 0; i < 6; i++) { const a = -1.1 + i * 0.44, b = a + 0.44; g.beam(q(-0.1 + Math.cos(a) * 0.5 - 0.35, Math.sin(a) * 0.55), q(-0.1 + Math.cos(b) * 0.5 - 0.35, Math.sin(b) * 0.55), 0.1, HAY, 0.1); } patch(g, q, -0.5, -0.04, 0.5, 0.05, LINEN, 0.8); }, 1.6);
  void DARK, void quoins;
}
