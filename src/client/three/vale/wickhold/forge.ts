/**
 * The forge on Smiths' Lane, open to the street either side of its door: the fire on the left, the racks on the right, a stack the
 * width of a cart. A first building of its own shape; the landmark slice makes it splendid.
 */
import { Rng } from '../../../../shared/rng';
import type { Thing } from '../../../../shared/vale/things';
import type { Geo } from '../geo';
import { IRON, knob } from '../places/lowfurrowkit';
import { CHAR, LIT, OLDSTONE, PLANK, STONE, TIMBER } from '../ramps';
import { DARK, chimney, door, face, gable, lamp, patch, roof, sign, stones } from './kit';

const EAVE = 4.7, RIDGE = 10.6;
export function forge(g: Geo, t: Thing): void {
  const r = new Rng(827), { w, d } = t.more as { w: number; d: number }, W = w / 2, f = face([-W, 0], [W, 0]), IN = -3.4, L = -W + 0.3, M = -1.6, H = (L + M) / 2;
  g.at(t.x, 0, t.y);
  // Inside, seen through the open bays: a black back wall, the hearth and its hood, bars and blades on the rack.
  g.quad([-W, 0, IN], [W, 0, IN], [W, EAVE, IN], [-W, EAVE, IN], CHAR, 0.06), g.quad([-W, 0.03, 0], [W, 0.03, 0], [W, 0.03, IN], [-W, 0.03, IN], CHAR, 0.14), g.quad([-W, EAVE - 0.1, IN], [W, EAVE - 0.1, IN], [W, EAVE - 0.1, 0], [-W, EAVE - 0.1, 0], DARK);
  const h = face([L, -2], [M, -2]);
  stones(g, h.P, 0, M - L, 0, 1.15, r, STONE, 0.7), g.quad([L, 1.15, -2], [M, 1.15, -2], [M, 1.15, IN], [L, 1.15, IN], CHAR, 0.2), g.quad([H - 0.85, 1.2, -2.2], [H + 0.85, 1.2, -2.2], [H + 0.75, 1.28, IN + 0.2], [H - 0.75, 1.28, IN + 0.2], LIT, 0, 0.2, 1);
  for (let i = 0; i < 9; i++) knob(g, H - 0.9 + r.range(0, 1.8), 1.25, -2.5 - r.range(0, 0.6), 0.2, 0.14, 0.16, i % 3 ? CHAR : LIT, r, 0.2, 0, 3, 5);
  g.quad([L - 0.2, 3, -1.8], [M + 0.2, 3, -1.8], [M - 0.4, EAVE, -2.7], [L + 0.4, EAVE, -2.7], OLDSTONE, -0.05), g.quad([L - 0.2, 2.75, -1.8], [M + 0.2, 2.75, -1.8], [M + 0.2, 3, -1.8], [L - 0.2, 3, -1.8], TIMBER, 0.12);
  for (const y of [1.6, 2.7]) g.beam([1.8, y, IN + 0.25], [W - 0.4, y, IN + 0.25], 0.16, PLANK, 0.1);
  for (let i = 0; i < 6; i++) g.beam([2 + i * 0.36, 0.5, IN + 0.5], [2.05 + i * 0.36, 2.5 + (i % 3) * 0.3, IN + 0.35], i % 2 ? 0.1 : 0.16, IRON, 0);
  g.box(2.8, 0, -1.2, 2, 0.95, 0.8, PLANK, -0.04), g.box(2.8, 0.95, -1.2, 2.2, 0.14, 1, PLANK, 0.1), g.beam([2.2, 1.18, -1.1], [3.4, 1.18, -1.3], 0.13, IRON, 0.1);
  // The front: posts on stone feet, a great beam, the shutters propped up as awnings; the door between.
  const mid = face([-1.35, 0], [1.35, 0]);
  stones(g, mid.P, 0, 2.7, -0.3, EAVE, r, STONE, 0.9), door(g, f.P, W, r, 1.8, 2.8, { trim: OLDSTONE });
  for (const x of [-W + 0.22, -1.5, 1.5, W - 0.22]) g.box(x, -0.2, -0.05, 0.62, 1.1, 0.62, STONE, 0.04), g.beam([x, 0.9, -0.05], [x, EAVE, -0.05], 0.38, TIMBER, 0.06), g.beam([x, 3.1, 0], [x + (x < 0 ? 0.9 : -0.9), EAVE - 0.3, 0], 0.22, TIMBER, 0.04);
  g.beam([-W - 0.1, EAVE - 0.15, 0.05], [W + 0.1, EAVE - 0.15, 0.05], 0.5, TIMBER, 0.08);
  for (const [a, b] of [[-W + 0.5, -1.8], [1.8, W - 0.5]]) { const n = 6; for (let i = 0; i < n; i++) { const x0 = a + ((b - a) * i) / n, x1 = a + ((b - a) * (i + 0.94)) / n; g.quad([x0, 3.2, 1.5], [x1, 3.2, 1.5], [x1, 3.75, 0.1], [x0, 3.75, 0.1], PLANK, r.range(-0.14, 0.04)); } for (const x of [a + 0.1, b - 0.1]) g.beam([x, 2.1, 0.1], [x, 3.2, 1.4], 0.1, TIMBER, 0.1); }
  for (const s of [-1, 1]) { const q = s < 0 ? face([-W, -d], [-W, 0]) : face([W, 0], [W, -d]); stones(g, q.P, 0, d, -0.4, EAVE, r, OLDSTONE, 1), gable(g, q.P, d, EAVE, RIDGE, r, PLANK, 2, s > 0 ? 0.1 : 0); }
  const worn = !!t.more?.worn;
  roof(g, { x: 0, z: -d / 2, w, d, eave: EAVE, ridge: RIDGE, along: 'x', roof: 'shingle', gone: worn ? (u, k) => Math.hypot((u - 0.78) / 0.05, (k - 0.4) / 0.14) < 1 : undefined }, r);
  chimney(g, H, -d * 0.52, EAVE + 1, RIDGE + 3.4, r, 2.6, OLDSTONE, 0), lamp(g, f.P, W + 1.35, 2.7, 0.7);
  // Its sign: an anvil.
  sign(g, f.P, w - 0.9, 3.4, (q) => (patch(g, q, -0.45, 0.12, 0.35, 0.34, IRON, 0.8), patch(g, q, -0.16, -0.2, 0.16, 0.12, IRON, 0.7), patch(g, q, -0.36, -0.42, 0.36, -0.2, IRON, 0.62)), 1.9);
}
