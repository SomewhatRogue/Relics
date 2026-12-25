/**
 * The town hall at the head of Lantern Square: three stone arches with the council's room over them, its windows lit late, a steep
 * coped roof and a little turret with no bell in it. Its door is the middle arch. A first building; the landmark slice makes it splendid.
 */
import { Rng } from '../../../../shared/rng';
import type { Thing } from '../../../../shared/vale/things';
import type { Geo } from '../geo';
import { CHAR, OLDSTONE, STONE, TIMBER } from '../ramps';
import { GILT, LEAD, LIME, RED, chimney, cover, door, face, gable, lamp, patch, quoins, roof, sign, stones, timbered, window } from './kit';
import { buttress, pierced, type Hole } from './masonry';

const FLOOR = 4.3, EAVE = 7.4, RIDGE = 13.2;
export function hall(g: Geo, t: Thing): void {
  const r = new Rng(823), { w, d } = t.more as { w: number; d: number }, W = w / 2, worn = !!t.more?.worn, f = face([-W, 0], [W, 0]);
  g.at(t.x, 0, t.y);
  const arches: Hole[] = [-1, 0, 1].map((i) => ({ u: W + i * 3.5, w: 2.4, y: 0, h: 3.5, arch: 1.15, round: true, deep: i ? 1.1 : 0.5 }));
  pierced(g, f.P, w, -0.4, FLOOR, r, STONE, 0.95, arches, OLDSTONE);
  // (The clerk's shutters inside the side arches, the door in the middle one.)
  for (const s of [-1, 1]) { const m = W + s * 3.5; for (let i = 0; i < 5; i++) g.quad(f.P(m - 1.15 + i * 0.46, 1, -0.9), f.P(m - 0.73 + i * 0.46, 1, -0.9), f.P(m - 0.73 + i * 0.46, 2.6, -0.9), f.P(m - 1.15 + i * 0.46, 2.6, -0.9), TIMBER, r.range(0, 0.2)); g.box(m - W, 0, -0.45, 2.3, 0.95, 0.5, OLDSTONE, 0.04); }
  door(g, (u, y, o = 0) => f.P(u, y, o - 0.42), W, r, 1.9, 2.85, { ramp: RED, trim: STONE, step: 0 });
  quoins(g, f.P, 0, 1, 0, FLOOR, r, OLDSTONE), quoins(g, f.P, w, -1, 0, FLOOR, r, OLDSTONE);
  g.quad(f.P(-0.15, FLOOR - 0.05, 0.3), f.P(w + 0.15, FLOOR - 0.05, 0.3), f.P(w + 0.15, FLOOR + 0.3, 0.3), f.P(-0.15, FLOOR + 0.3, 0.3), STONE, 0.1);
  const over = face([-W, 0.25], [W, 0.25]);
  timbered(g, over.P, 0, w, FLOOR + 0.3, EAVE, r, LIME, 7);
  for (let i = 0; i < 4; i++) window(g, over.P, 1.6 + i * ((w - 3.2) / 3), FLOOR + 0.8, 1.5, 1.8, r, worn && i === 3 ? 'boarded' : i === 1 && worn ? 'dark' : 'lit', TIMBER, 2);
  for (const s of [-1, 1]) { const q = s < 0 ? face([-W, -d], [-W, 0]) : face([W, 0], [W, -d]); stones(g, q.P, 0, d, -0.4, EAVE, r, OLDSTONE, 1.05), gable(g, q.P, d, EAVE, RIDGE, r, OLDSTONE, 0, s > 0 ? 0.08 : 0), window(g, q.P, d / 2, 4.6, 1.3, 1.7, r, s > 0 ? 'lit' : 'dark', STONE); }
  roof(g, { x: 0, z: -d / 2, w, d, eave: EAVE, ridge: RIDGE, along: 'x', roof: 'slate', coped: true, gone: worn ? (u, k) => Math.hypot((u - 0.24) / 0.055, (k - 0.55) / 0.16) < 1 : undefined }, r);
  // A gabled dormer over the door with the town's arms in it, and the turret on the ridge.
  const z = -0.6, dm = face([-1.5, z + 0.7], [1.5, z + 0.7]);
  gable(g, dm.P, 3, EAVE + 0.4, EAVE + 3, r, LIME, 0), g.beam([-1.9, EAVE + 0.1, z + 0.95], [0, EAVE + 3.3, z + 0.95], 0.3, TIMBER, 0.08), g.beam([1.9, EAVE + 0.1, z + 0.95], [0, EAVE + 3.3, z + 0.95], 0.3, TIMBER, 0.08);
  cover(g, [0, EAVE + 3.2, z - 2.2], [0, EAVE + 3.2, z + 0.9], [-1.9, EAVE + 0.2, z + 0.9], [-1.9, EAVE + 0.2, z - 0.4], r, { ramp: LEAD }), cover(g, [0, EAVE + 3.2, z + 0.9], [0, EAVE + 3.2, z - 2.2], [1.9, EAVE + 0.2, z - 0.4], [1.9, EAVE + 0.2, z + 0.9], r, { ramp: LEAD });
  g.quad([-0.55, EAVE + 0.7, z + 0.82], [0.55, EAVE + 0.7, z + 0.82], [0.55, EAVE + 1.8, z + 0.82], [-0.55, EAVE + 1.8, z + 0.82], RED, 0, 0.7), g.quad([-0.1, EAVE + 0.8, z + 0.86], [0.1, EAVE + 0.8, z + 0.86], [0.1, EAVE + 1.7, z + 0.86], [-0.1, EAVE + 1.7, z + 0.86], GILT, 0, 0.8);
  for (const x of [-0.7, 0.7]) for (const q of [-0.7, 0.7]) g.beam([x, RIDGE - 0.6, -d / 2 + q], [x, RIDGE + 1.8, -d / 2 + q], 0.24, TIMBER, 0.08);
  for (let i = 0; i < 4; i++) { const a: [number, number] = [[-1, 1], [1, 1], [1, -1], [-1, -1]][i] as [number, number], b: [number, number] = [[1, 1], [1, -1], [-1, -1], [-1, 1]][i] as [number, number]; g.tri([a[0], RIDGE + 1.7, -d / 2 + a[1]], [b[0], RIDGE + 1.7, -d / 2 + b[1]], [0, RIDGE + 4, -d / 2], LEAD, 0.04); }
  g.beam([0, RIDGE + 3.9, -d / 2], [0, RIDGE + 5, -d / 2], 0.1, CHAR, 0.2);
  for (const u of [0.5, w - 0.5]) buttress(g, f.P, u, 0.8, 0.7, -0.4, 3.4, r, OLDSTONE);
  chimney(g, -W + 1, -d * 0.6, EAVE + 1, RIDGE + 1.7, r, 1.5, STONE, 2), lamp(g, f.P, W + 1.8, 2.7, 0.8);
  // Its sign: a red flag on a pole.
  sign(g, f.P, w - 1.8, 3.1, (q) => (patch(g, q, -0.4, -0.55, -0.3, 0.5, CHAR, 0.7), patch(g, q, -0.3, -0.05, 0.42, 0.45, RED, 0.75), patch(g, q, -0.1, 0.1, 0.14, 0.32, GILT, 0.8)));
}
