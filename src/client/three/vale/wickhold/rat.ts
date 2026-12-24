/**
 * The Drowned Rat, down in the lower quarter: three gables that no longer agree, wide lit windows on Rat Lane, a gallery sagging over
 * the door. A first building of its own shape; the landmark slice makes it splendid.
 */
import { Rng } from '../../../../shared/rng';
import type { Thing } from '../../../../shared/vale/things';
import type { Geo } from '../geo';
import { WATER } from '../places/lowfurrowkit';
import { CHAR, DAUB, OLDSTONE, PLANK, STONE, TIMBER } from '../ramps';
import { DARK, LIME, MADDER, chimney, door, face, gable, lamp, leaves, patch, roof, sign, spot, stones, timbered, window } from './kit';

export function rat(g: Geo, t: Thing): void {
  const r = new Rng(883), { w, d } = t.more as { w: number; d: number }, W = w / 2, f = face([-W, 0], [W, 0]), F = 3.3, worn = !!t.more?.worn;
  g.at(t.x, 0, t.y);
  stones(g, f.P, 0, w, -0.4, 1, r, OLDSTONE, 0.8), timbered(g, f.P, 0, w, 1, F, r, DAUB, 8, 0, false);
  for (const s of [-1, 1]) { const q = s < 0 ? face([-W, -d], [-W, 0]) : face([W, 0], [W, -d]); stones(g, q.P, 0, d, -0.4, F, r, OLDSTONE, 0.95), timbered(g, q.P, 0, d, F, 5.6, r, MADDER, 3, s > 0 ? 0.12 : 0), window(g, q.P, d / 2, 3.8, 1.2, 1.2, r, 'lit'); }
  // Three gables to the street, each its own width, height, paint and lean.
  for (const [u0, u1, e, top, paint, o] of [[0, 4.1, 5.5, 9.8, MADDER, 0.35], [4.1, 7.6, 5.1, 8.9, LIME, 0.62], [7.6, 11.8, 5.7, 10.4, DAUB, 0.3]] as const) {
    const L = u1 - u0, P = (u: number, y: number, q = 0) => f.P(u0 + u, y, o + q);
    timbered(g, P, 0, L, F, e, r, paint, 3), gable(g, P, L, e, top, r, paint, 2), g.quad(P(0, F), P(L, F), P(L, F, -o), P(0, F, -o), DARK), g.beam(P(-0.05, F, 0), P(L + 0.05, F, 0), 0.34, TIMBER, 0.1);
    roof(g, { x: -W + (u0 + u1) / 2, z: -d / 2 + o / 2, w: L, d: d + o, eave: e, ridge: top, along: 'z', roof: 'shingle', out: 0.12, gone: worn && u0 === 0 ? (u, k) => Math.hypot((u - 0.7) / 0.09, (k - 0.5) / 0.15) < 1 : undefined }, r);
    window(g, P, L / 2, F + 0.55, L > 4 ? 1.9 : 1.3, 1.35, r, worn && u0 > 7 ? 'boarded' : 'lit', TIMBER, 2), window(g, P, L / 2, e + 0.9, 0.8, 1, r, u0 > 5 ? 'lit' : 'dark', TIMBER, 0);
    if (u0 === 0) leaves(g, P, L / 2, F + 0.55, 1.9, 1.35, r);
  }
  // Wide windows either side of the door, a bench under one; the gallery over it on crooked posts.
  for (const u of [1.9, 9.9]) window(g, f.P, u, 1.25, 2.4, 1.5, r, 'lit', TIMBER, 3);
  door(g, f.P, W, r, 2, 2.7), lamp(g, f.P, W - 1.9, 2.3, 0.9), lamp(g, f.P, w - 0.9, 2, 1.1);
  for (const [x, l] of [[-1.6, 0.1], [1.6, -0.08]]) g.beam([x + l, 0, 1.3], [x, F, 1.2], 0.26, TIMBER, 0.06);
  g.quad([-1.9, F, 1.4], [1.9, F - 0.1, 1.4], [1.9, F, 0.5], [-1.9, F + 0.05, 0.5], PLANK, 0), g.beam([-1.95, F - 0.02, 1.4], [1.95, F - 0.12, 1.4], 0.24, TIMBER, 0.1);
  g.box(-3.8, 0.7, 0.75, 2.6, 0.14, 0.6, PLANK, 0.06); for (const x of [-4.8, -2.8]) g.box(x, 0, 0.75, 0.18, 0.7, 0.5, TIMBER, 0.05);
  chimney(g, -2.1, -d * 0.55, 6, 11.4, r, 1.5, STONE, 2), chimney(g, 4.6, -d * 0.6, 7, 12.2, r, 1.3, OLDSTONE, 1);
  // Its sign: a rat, on its back in a pot.
  sign(g, f.P, w - 2.6, 3.4, (q) => (patch(g, q, -0.5, -0.45, 0.5, 0.05, WATER, 0.7), spot(g, q, -0.05, 0.1, 0.3, CHAR, 0.7), spot(g, q, 0.3, 0.2, 0.17, CHAR, 0.78, 6), patch(g, q, -0.55, 0.05, -0.3, 0.1, MADDER, 0.8), patch(g, q, -0.15, 0.36, -0.08, 0.55, CHAR, 0.8), patch(g, q, 0.05, 0.36, 0.12, 0.55, CHAR, 0.8)), 1.9);
}
