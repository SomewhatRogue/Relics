/** The Old Quarter, shut since the siege: the wall across it with its arch, what came down in the arch, and the chapel beyond with its door nailed. */
import { Rng } from '../../../../shared/rng';
import type { Thing } from '../../../../shared/vale/things';
import type { Geo } from '../geo';
import { heap, knob } from '../places/lowfurrowkit';
import { CHAR, OLDSTONE, PLANK, STONE, TIMBER } from '../ramps';
import { door, face, gable, roof, stones } from './kit';
import { buttress, pierced, type Hole } from './masonry';

export function chapel(g: Geo, t: Thing): void {
  const r = new Rng(887), { w, d } = t.more as { w: number; d: number }, W = w / 2, E = 4.6, R = 9, f = face([-W, 0], [W, 0]);
  g.at(t.x, 0, t.y);
  const wins: Hole[] = [1.9, w - 1.9].map((u) => ({ u, w: 1.2, y: 1.5, h: 2.6, arch: 0.8, deep: 0.5 }));
  pierced(g, f.P, w, -0.4, E, r, OLDSTONE, 0.95, wins);
  for (const u of [0.4, 3.2, w - 3.2, w - 0.4]) buttress(g, f.P, u, 0.7, 0.6, -0.4, E - 0.6, r, STONE);
  for (const s of [-1, 1]) { const q = s < 0 ? face([-W, -d], [-W, 0]) : face([W, 0], [W, -d]); stones(g, q.P, 0, d, -0.4, E, r, OLDSTONE, 1.05), gable(g, q.P, d, E, R, r, OLDSTONE, 0, s > 0 ? 0.08 : 0); }
  roof(g, { x: 0, z: -d / 2, w, d, eave: E, ridge: R, along: 'x', roof: 'slate', open: true, gone: (u, k) => Math.hypot((u - 0.68) / 0.17, (k - 0.35) / 0.4) < 1 + 0.2 * Math.sin(u * 60 + k * 9) }, r);
  for (let i = 0; i < 5; i++) g.beam([0.3 + i * 0.7, E, 0.2], [0.3 + i * 0.7, R - 0.3, -d / 2 + 0.2], 0.22, TIMBER, 0.08);
  // The bellcote at its west end, both its arches empty; the door boarded over.
  const c = face([-W - 0.2, -d / 2 + 1], [-W + 2.6, -d / 2 + 1]);
  pierced(g, c.P, 2.8, R - 1.4, R + 3.4, r, STONE, 0.8, [{ u: 0.85, w: 0.8, y: R + 0.4, h: 1.9, arch: 0.5, through: true }, { u: 1.95, w: 0.8, y: R + 0.4, h: 1.9, arch: 0.5, through: true }], OLDSTONE);
  g.tri(c.P(-0.1, R + 3.4, 0.1), c.P(2.9, R + 3.4, 0.1), c.P(1.4, R + 4.6, 0.1), OLDSTONE, 0.04);
  door(g, f.P, W, r, 1.9, 2.8, { trim: STONE });
  for (let i = 0; i < 4; i++) g.beam(f.P(W - 1.4, 0.6 + i * 0.6 + r.range(-0.2, 0.2), 0.3), f.P(W + 1.4, 0.6 + i * 0.6 + r.range(-0.2, 0.2), 0.32), 0.32, PLANK, r.range(-0.04, 0.12), 0.2);
}

const HIGH = 3.6;
/** The wall across the Old Quarter's mouth, broken along its top. */
export function oldwall(g: Geo, t: Thing): void {
  const r = new Rng(Math.round(t.x * 7)), L = t.x2! - t.x, n = Math.max(2, Math.round(L / 1.3)), f = face([t.x, t.y + 0.6], [t.x2!, t.y + 0.6]);
  g.at(0, 0, 0);
  for (let i = 0; i < n; i++) { const a = (i / n) * L, b = ((i + 1) / n) * L, h = HIGH * r.range(0.72, 1.06); stones(g, f.P, a, b, -0.4, h, r, OLDSTONE, 0.95), g.quad(f.P(a, h), f.P(b, h), f.P(b, h, -1.2), f.P(a, h, -1.2), STONE, r.range(-0.04, 0.1)); }
}
/** The arch, its crown cracked but standing. */
export function oldarch(g: Geo, t: Thing): void {
  const r = new Rng(907), w = (t.more?.w as number) + 1.4, f = face([-w / 2, 0.6], [w / 2, 0.6]);
  g.at(t.x, 0, t.y);
  pierced(g, f.P, w, -0.4, 6.4, r, OLDSTONE, 0.95, [{ u: w / 2, w: w - 1.4, y: 0, h: 4.9, arch: 2, round: true, through: true, deep: 1.2 }], STONE);
  for (let i = 0; i < 5; i++) { const a = (i / 5) * w; g.box(-w / 2 + a + w / 10, 6.4, 0, w / 5 - 0.06, r.range(0.2, 0.9), 1.3, OLDSTONE, r.range(-0.06, 0.08)); }
}
/** What came down in it. */
export function fall(g: Geo, t: Thing): void {
  const r = new Rng(911), { w, d } = t.more as { w: number; d: number };
  g.at(t.x, 0, t.y);
  heap(g, 0, 0.1, w * 0.55, 1.5, r, OLDSTONE, 0);
  for (let i = 0; i < 46; i++) { const a = r.range(0, 6.283), q = Math.sqrt(r.next()), x = Math.cos(a) * q * w * 0.52, z = Math.sin(a) * q * d * 0.6 + 0.2, s = r.range(0.32, 0.85); knob(g, x, Math.max(0.1, 1.9 * (1 - q)) + s * 0.3, z, s, s * 0.7, s * 0.8, i % 3 ? OLDSTONE : STONE, r, 0.24, 0, 3, 6); }
  g.beam([-1.8, 0.4, 1.4], [0.9, 2.6, -0.2], 0.34, TIMBER, 0.08), g.beam([2, 0.3, 1.2], [0.5, 2.2, 0.2], 0.3, CHAR, 0.14);
}
