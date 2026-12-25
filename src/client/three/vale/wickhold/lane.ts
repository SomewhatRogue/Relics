/**
 * The other two fronts of Smiths' Lane: the barracks, squat stone with the watch's shields across it; and the counting house, its
 * roof come in during the siege and never put back, bars on every window. First buildings; the landmark slice makes them splendid.
 */
import { Rng } from '../../../../shared/rng';
import type { Thing } from '../../../../shared/vale/things';
import type { Geo } from '../geo';
import { IRON, heap } from '../places/lowfurrowkit';
import { CHAR, OLDSTONE, STONE, TIMBER } from '../ramps';
import { GILT, LIME, RED, chimney, door, face, gable, lamp, patch, quoins, roof, sign, spot, stones, window, type Face } from './kit';
import { buttress } from './masonry';
import { merlons } from './rampart';

/** A round shield hung on a wall, quartered. */
export function shield(g: Geo, P: Face, u: number, y: number, k: number): void {
  const n = 10, R = 0.62;
  for (let i = 0; i < n; i++) { const a = (i / n) * 6.2832, b = ((i + 1) / n) * 6.2832; g.tri(P(u, y, 0.3), P(u + Math.cos(a) * R, y + Math.sin(a) * R, 0.16), P(u + Math.cos(b) * R, y + Math.sin(b) * R, 0.16), Math.floor((i / n) * 4) % 2 === k % 2 ? RED : LIME, 0, 0.62); }
  for (let i = 0; i < 6; i++) { const a = (i / 6) * 6.2832, b = ((i + 1) / 6) * 6.2832; g.tri(P(u, y, 0.42), P(u + Math.cos(a) * 0.17, y + Math.sin(a) * 0.17, 0.3), P(u + Math.cos(b) * 0.17, y + Math.sin(b) * 0.17, 0.3), IRON, 0.05); }
}
export function barracks(g: Geo, t: Thing): void {
  const r = new Rng(829), { w, d } = t.more as { w: number; d: number }, W = w / 2, E = 7, f = face([-W, 0], [W, 0]), worn = !!t.more?.worn;
  g.at(t.x, 0, t.y);
  stones(g, f.P, 0, w, -0.4, E, r, OLDSTONE, 1.1), quoins(g, f.P, 0, 1, 0, E, r, STONE, 1.15), quoins(g, f.P, w, -1, 0, E, r, STONE, 1.15);
  for (const s of [-1, 1]) { const q = s < 0 ? face([-W, -d], [-W, 0]) : face([W, 0], [W, -d]); stones(g, q.P, 0, d, -0.4, E, r, OLDSTONE, 1.1); }
  g.quad(f.P(-0.15, E - 0.3, 0.28), f.P(w + 0.15, E - 0.3, 0.28), f.P(w + 0.15, E, 0.28), f.P(-0.15, E, 0.28), STONE, 0.08), merlons(g, (u, y, o = 0) => f.P(u, y, o + 0.2), 0, w, E, r, 0.6);
  door(g, f.P, W, r, 2, 2.9, { trim: STONE }), lamp(g, f.P, W + 1.7, 2.8, 0.7);
  for (const u of [1.3, w - 1.3]) window(g, f.P, u, 1.5, 0.9, 1.3, r, 'lit', STONE);
  for (let i = 0; i < 4; i++) window(g, f.P, 1.3 + i * ((w - 2.6) / 3), 4.7, 0.75, 1.3, r, worn && i === 2 ? 'boarded' : i % 2 ? 'dark' : 'lit', STONE, 0);
  for (let i = 0; i < 3; i++) shield(g, f.P, W + (i - 1) * 1.9, 3.75, i);
  // The watch's long red banner at each corner, the roof low behind the battlements, one stack.
  for (const u of [0.55, w - 0.55]) for (let i = 0; i < 4; i++) g.quad(f.P(u - 0.32, 3 + i * 0.8, 0.34 - i * 0.02), f.P(u + 0.32, 3 + i * 0.8, 0.34 - i * 0.02), f.P(u + 0.32, 3.8 + i * 0.8, 0.32 - i * 0.02), f.P(u - 0.32, 3.8 + i * 0.8, 0.32 - i * 0.02), RED, r.range(-0.1, 0.04), 0.56);
  roof(g, { x: 0, z: -d / 2 - 0.4, w: w - 0.6, d: d - 1.6, eave: E + 0.6, ridge: 11, along: 'x', roof: 'slate', out: 0 }, r), chimney(g, W - 1.4, -d * 0.6, E, 12.6, r, 1.4, STONE, 2);
  sign(g, f.P, 0.9, 3.2, (q) => { for (const s of [-1, 1]) for (let i = 0; i < 5; i++) patch(g, q, s * (-0.42 + i * 0.2) - 0.09, -0.42 + i * 0.18, s * (-0.42 + i * 0.2) + 0.09, -0.22 + i * 0.18, i ? IRON : GILT, 0.82); }, 1.8);
}

export function bank(g: Geo, t: Thing): void {
  const r = new Rng(839), { w, d } = t.more as { w: number; d: number }, W = w / 2, E = 6.8, R = 11.8, f = face([-W, 0], [W, 0]);
  g.at(t.x, 0, t.y);
  stones(g, f.P, 0, w, -0.4, E, r, STONE, 1.05);
  for (const u of [0.45, w * 0.33, w * 0.67, w - 0.45]) buttress(g, f.P, u, 0.62, 0.42, -0.4, E - 0.3, r, OLDSTONE);
  for (const s of [-1, 1]) { const q = s < 0 ? face([-W, -d], [-W, 0]) : face([W, 0], [W, -d]); stones(g, q.P, 0, d, -0.4, E, r, OLDSTONE, 1.1), gable(g, q.P, d, E, s < 0 ? R : E + 2.4, r, OLDSTONE, 0, s > 0 ? 0.08 : 0); }
  // A door of iron, bars over everything, the arms of the house gone from over it.
  door(g, f.P, W, r, 1.7, 2.9, { ramp: IRON, trim: OLDSTONE }), lamp(g, f.P, W + 1.55, 2.8, 0.7);
  for (const u of [1.25, w - 1.25]) for (const [y, h] of [[1.3, 1.6], [4.2, 1.5]]) { window(g, f.P, u, y, 1.1, h, r, y < 2 && u < 2 ? 'lit' : 'dark', STONE, 0); for (let i = 0; i < 4; i++) g.beam(f.P(u - 0.42 + i * 0.28, y - 0.1, 0.24), f.P(u - 0.42 + i * 0.28, y + h + 0.1, 0.24), 0.09, CHAR, 0.24); }
  window(g, f.P, W, 4.3, 0.9, 1.4, r, 'dark', STONE, 0);
  // The roof: what is left at the west end, its ribs over the rest.
  roof(g, { x: 0, z: -d / 2, w, d, eave: E, ridge: R, along: 'x', roof: 'slate', out: 0.4, open: true, gone: (u, k) => u > 0.42 + 0.08 * Math.sin(k * 14) + 0.05 * Math.sin(k * 37) }, r);
  for (let i = 0; i < 5; i++) { const x = -0.2 + i * 0.85, l = [1, 0.86, 1, 0.55, 0.3][i]; g.beam([x, E - 0.1, 0.1], [x, E + (R - E) * l, -d * 0.5 * l], 0.26, TIMBER, 0.1), g.beam([x, E - 0.1, -d], [x, E + (R - E) * l, -d + d * 0.5 * l], 0.26, CHAR, 0.14); }
  g.beam([-0.4, R - 0.05, -d / 2], [1.5, R - 0.25, -d / 2], 0.3, TIMBER, 0.08), g.beam([2.6, E + 1.2, -d * 0.2], [-0.4, E - 0.6, -d * 0.55], 0.3, CHAR, 0.14), heap(g, W - 1.6, -d * 0.5, 1.8, 1.4, r, STONE, 0);
  sign(g, f.P, 0.8, 3.2, (q) => (spot(g, q, 0, 0, 0.46, GILT, 0.7, 10), spot(g, q, 0, 0, 0.3, GILT, 0.95, 10), patch(g, q, -0.06, -0.2, 0.06, 0.2, CHAR, 0.6)), 1.6);
}
