/** Barrowby's small things: what was dragged out, left out, dug, stacked and thrown down. */
import { Rng } from '../../../../shared/rng';
import type { Thing } from '../../../../shared/vale/things';
import { wheel } from '../build';
import type { Geo, Ramp, V } from '../geo';
import { CHAR, CLOTH, DAUB, HAY, LIT, OAK, OLDSTONE, PLANK, STONE, TIMBER } from '../ramps';
import { cover, HEMP, LINEN, MOSS, SHINGLE } from './barrowbykit';

const WATER: Ramp = [0x10161b, 0x19242b, 0x26363d, 0x41565c, 0x8a9a94];
const RAW: Ramp = [0x1f0c0c, 0x361312, 0x501b18, 0x6b2822, 0x8a4438];
const BONE: Ramp = [0x4a4437, 0x736b57, 0x9a917a, 0xbdb59b, 0xdad3ba];
const SOIL: Ramp = [0x1c1510, 0x2b2119, 0x3d3024, 0x524130, 0x6a5741];
const GREENS: Ramp = [0x1a2419, 0x2b3b2a, 0x44583c, 0x667a50, 0x8f9c6a];
const at = (g: Geo, o: Thing, seed = 1): Rng => (g.at(o.x, 0, o.y, o.t ?? 0, o.s ?? 1), new Rng(seed * 37 + (o.seed ?? 0) * 101 + Math.round(o.x * 3 + o.y * 7)));

/** A leaning headstone: round-headed, square or a wooden cross, sunk and lichened. */
export function grave(g: Geo, o: Thing): void {
  const r = at(g, o, 2), l = r.range(-0.24, 0.24), H = r.range(1.15, 1.75), w = r.range(0.42, 0.56), sort = (o.seed ?? 0) % 4;
  if (sort === 3) { g.beam([0, -0.1, 0], [l * 1.6, 1.7, 0], 0.16, PLANK, 0.05), g.beam([-0.5 + l, 1.15 - l * 0.4, 0.06], [0.5 + l, 1.2 + l * 0.4, 0.06], 0.14, PLANK, 0.08); return; }
  const top = sort === 1 ? [[-1, 0.92], [-0.5, 1], [0.5, 1], [1, 0.92]] : [[-1, 0.7], [-0.72, 0.9], [-0.28, 1], [0.28, 1], [0.72, 0.9], [1, 0.7]], p = (x: number, y: number, z: number): V => [x * w + l * y, y * H, z];
  for (let i = 1; i < top.length; i++) { const [a, ya] = top[i - 1], [b, yb] = top[i]; g.quad(p(a, -0.1, 0.14), p(b, -0.1, 0.14), p(b, yb, 0.14), p(a, ya, 0.14), OLDSTONE, i % 2 ? 0.02 : -0.03), g.quad(p(a, ya, 0.14), p(b, yb, 0.14), p(b, yb, -0.14), p(a, ya, -0.14), OLDSTONE, 0.08); }
  g.quad(p(-1, -0.1, -0.14), p(-1, -0.1, 0.14), p(-1, top[0][1], 0.14), p(-1, top[0][1], -0.14), OLDSTONE), g.quad(p(1, -0.1, 0.14), p(1, -0.1, -0.14), p(1, top[0][1], -0.14), p(1, top[0][1], 0.14), OLDSTONE);
  for (let i = 0; i < 3; i++) { const y = 0.42 + i * 0.13; g.quad(p(-0.6, y, 0.155), p(r.range(0.2, 0.65), y, 0.155), p(0.55, y + 0.04, 0.155), p(-0.6, y + 0.04, 0.155), OLDSTONE, -0.3); }
  for (let i = 0; i < 4; i++) { const x = r.range(-0.8, 0.5), y = r.range(0, 0.7); g.quad(p(x, y, 0.16), p(x + 0.3, y + 0.03, 0.16), p(x + 0.24, y + 0.12, 0.16), p(x + 0.04, y + 0.1, 0.16), MOSS, r.range(-0.1, 0.1)); }
}
/** Fresh earth, a spade still in it. */
export function mound(g: Geo, o: Thing): void {
  const r = at(g, o, 3);
  for (let i = 0; i < 7; i++) g.lump(-0.9 + i * 0.3, 0.08, r.range(-0.15, 0.15), 0.42, r.range(0.24, 0.36), 0.5, SOIL, r, 0.2, 0, 3, 7);
  g.beam([1.1, 0.1, 0.2], [1.45, 1.75, 0.1], 0.1, PLANK, 0.1), g.quad([0.95, -0.05, 0.3], [1.25, -0.05, 0.3], [1.3, 0.42, 0.26], [1, 0.42, 0.26], STONE, -0.05), g.beam([1.28, 1.78, 0.1], [1.62, 1.7, 0.1], 0.1, PLANK, 0.1);
}
/** The churchyard's way in: a roof on four posts, its gates gone. */
export function lych(g: Geo, o: Thing): void {
  const r = at(g, o, 4), E = 3.5, R = 5.7;
  for (const x of [-2.3, 2.3]) {
    for (const z of [-0.95, 0.95]) g.beam([x, 0.5, z], [x, E, z], 0.34, TIMBER, 0.08), g.beam([x, 2.4, z], [x - Math.sign(x) * 0.95, E - 0.05, z], 0.2, TIMBER, 0.12);
    g.box(x, 0, 0, 0.7, 0.9, 2.7, OLDSTONE, -0.04);
    const s = Math.sign(x), P = (k: number): V => [x + s * 0.02, E + (R - E) * (1 - Math.abs(k)), k * 1.35]; for (let i = 0; i < 6; i++) { const a = -1 + i / 3, b = a + 1 / 3, l: V = [x, E, a * 1.35], q: V = [x, E, b * 1.35]; s < 0 ? g.quad(l, q, P(b), P(a), PLANK, r.range(-0.2, 0)) : g.quad(q, l, P(a), P(b), PLANK, r.range(-0.2, 0)); }
  }
  for (const z of [-0.95, 0.95]) g.beam([-3, E, z], [3, E, z], 0.32, TIMBER, 0.14);
  cover(g, [-3.2, R, 0], [3.2, R, 0], [3.2, E - 0.35, 1.9], [-3.2, E - 0.35, 1.9], r, { ramp: SHINGLE, row: 0.5, wide: 0.4, moss: 0.6 }), g.quad([3.2, E - 0.35, -1.9], [-3.2, E - 0.35, -1.9], [-3.2, R, 0], [3.2, R, 0], CHAR), g.beam([-3.3, R + 0.06, 0.05], [3.3, R + 0.06, 0.05], 0.28, SHINGLE, 0.02);
  for (const s of [-1, 1]) g.beam([s * 3.2, E - 0.4, 1.9], [s * 3.2, R - 0.05, 0.05], 0.22, PLANK, 0.06);
}
/** Where the wall came down: its stones, trodden over. */
export function rubble(g: Geo, o: Thing): void {
  const r = at(g, o, 5);
  for (let i = 0; i < 26; i++) { const x = r.range(-2.7, 2.7), k = Math.abs(x) / 2.7; g.lump(x, 0.06 + k * k * r.range(0, 0.55), r.range(-0.6, 0.9), r.range(0.18, 0.4), r.range(0.14, 0.26), r.range(0.18, 0.32), OLDSTONE, r, 0.2, r.range(-0.12, 0.08), 3, 6); }
}
/** The market cross: three worn steps, a shaft, one arm knocked off its head. */
export function cross(g: Geo, o: Thing): void {
  const r = at(g, o, 6), j = Array.from({ length: 8 }, () => r.range(-0.1, 0.06));
  [[2.05, 0], [1.5, 0.42], [1, 0.84]].forEach(([R, y], n) => g.limb([[0, y - 0.05, 0], [0, y + 0.36, 0], [0, y + 0.42, 0]], [R, R, R - 0.06], OLDSTONE, 8, (k, i) => j[(k + n * 3) % 8] + (i === 3 ? 0.06 : 0), Math.PI / 8));
  g.box(0, 1.24, 0, 0.95, 0.75, 0.95, STONE, 0.02);
  const up: V[] = [[0, 1.95, 0], [0.05, 3.4, 0], [0.12, 5.2, 0]];
  g.limb(up, [0.3, 0.26, 0.22], STONE, 8, (k) => (k % 2) * 0.1 - 0.05), g.strips(up, [0.3, 0.26, 0.22], OAK, r, 12, 0.3, 0.2, () => 0);
  g.box(0.13, 5.1, 0, 0.62, 0.3, 0.5, STONE, 0.1), g.beam([0.14, 5.3, 0], [0.18, 6.9, 0], 0.34, STONE, 0.08), g.beam([0.16, 6.2, 0], [1, 6.24, 0], 0.32, STONE, 0.08), g.beam([0.1, 6.2, 0], [-0.15, 6.18, 0], 0.3, STONE, -0.1);
  g.lump(-1.6, 0.2, 1.5, 0.42, 0.18, 0.2, STONE, r, 0.15);
}
/** The capstan they made to haul the bell over: a barrel of rope on a stake, a cartwheel for its head, four bars, pegs hammered in all round. */
export function capstan(g: Geo, o: Thing): void {
  const r = at(g, o, 7);
  g.limb([[0, -0.1, 0], [0, 2.1, 0]], [0.32, 0.28], TIMBER, 7, (k) => (k % 2) * 0.12);
  // (The rope wound on it, turn over turn.)
  const coil = Array.from({ length: 15 }, (_, i) => i);
  g.limb(coil.map((i): V => [0, 0.5 + i * 0.085, 0]), coil.map((i) => (i % 2 ? 0.76 : 0.6) - Math.abs(i - 7) * 0.012), HEMP, 14, (_, i) => (i % 2 ? -0.06 : -0.3));
  for (let i = 0; i < 12; i++) { const a = (i / 12) * 6.283, b = ((i + 1) / 12) * 6.283, R = 1.35; g.beam([Math.cos(a) * R, 1.95, Math.sin(a) * R], [Math.cos(b) * R, 1.95, Math.sin(b) * R], 0.22, PLANK, 0.02); if (i % 2) g.beam([0, 1.95, 0], [Math.cos(a) * R, 1.95, Math.sin(a) * R], 0.13, PLANK, 0.08); }
  for (const a of [0.35, 1.95, 3.5, 5.1]) g.beam([Math.cos(a) * 0.3, 2.08, Math.sin(a) * 0.3], [Math.cos(a) * 2.9, 2 - r.range(0, 0.5), Math.sin(a) * 2.9], 0.2, TIMBER, 0.16);
  for (let i = 0; i < 6; i++) { const a = 0.3 + i * 1.05, c = Math.cos(a), s = Math.sin(a); g.beam([c * 1.75, -0.05, s * 1.5], [c * 2.05, 0.75, s * 1.8], 0.16, TIMBER, 0.12), g.beam([c * 0.4, 0.4, s * 0.4], [c * 1.95, 0.5, s * 1.7], 0.07, HEMP); }
}
/** The pump and its trough, still full. */
export function trough(g: Geo, o: Thing): void {
  const r = at(g, o, 8);
  g.box(0, 0, 0, 2.9, 0.85, 1.15, OLDSTONE, -0.04), g.quad([-1.25, 0.87, 0.4], [1.25, 0.87, 0.4], [1.25, 0.87, -0.42], [-1.25, 0.87, -0.42], WATER, 0, 0.35), g.quad([-1, 0.88, 0.12], [-0.2, 0.88, 0.17], [0.2, 0.88, 0.1], [-0.5, 0.88, 0.06], WATER, 0, 0.8), g.quad([0.2, 0.88, -0.14], [0.8, 0.88, -0.1], [1.05, 0.88, -0.17], [0.5, 0.88, -0.2], WATER, 0, 0.95);
  for (let i = 0; i < 6; i++) { const x = r.range(-1.4, 1); g.quad([x, r.range(0, 0.3), 0.59], [x + 0.4, r.range(0, 0.3), 0.59], [x + 0.36, r.range(0.4, 0.8), 0.59], [x + 0.03, r.range(0.4, 0.8), 0.59], i % 2 ? MOSS : OLDSTONE, r.range(-0.2, 0.1)); }
}
export function pump(g: Geo, o: Thing): void {
  trough(g, o), at(g, o);
  g.beam([0.4, 0, -0.85], [0.4, 2.9, -0.85], 0.5, TIMBER, 0.08), g.box(0.4, 2.9, -0.85, 0.72, 0.2, 0.7, PLANK, 0.08), g.beam([0.4, 1.75, -0.7], [0.4, 1.6, 0.1], 0.18, CHAR, 0.24), g.beam([0.4, 2.5, -0.62], [-0.75, 2.75, -0.3], 0.13, CHAR, 0.24), g.beam([-0.75, 2.78, -0.3], [-0.95, 1.7, -0.25], 0.12, CHAR, 0.24), g.beam([0.1, 2.1, -0.56], [0.7, 2.1, -0.56], 0.1, CHAR, 0.24);
}
/** A duck pond, dark, with the sky in one end of it, its edge trodden to mud. */
export function pond(g: Geo, o: Thing): void {
  const r = at(g, o, 9), n = 18, rim = Array.from({ length: n }, (_, i) => 1 + Math.sin(i * 1.7) * 0.09 + r.range(-0.05, 0.05)), p = (i: number, k: number, y: number): V => { const a = (i / n) * 6.283; return [Math.cos(a) * 3.7 * rim[i % n] * k, y, Math.sin(a) * 2.3 * rim[i % n] * k]; };
  for (let i = 0; i < n; i++) {
    g.quad(p(i + 1, 1, 0.07), p(i, 1, 0.07), p(i, 1.2, 0.03), p(i + 1, 1.2, 0.03), SOIL, 0, 0.3 + (i % 3) * 0.12);
    for (const [a, b, v] of [[0, 0.45, 0.2], [0.45, 0.8, 0.3], [0.8, 1.01, 0.12]]) g.quad(p(i, a, 0.05), p(i + 1, a, 0.05), p(i + 1, b, 0.05), p(i, b, 0.05), WATER, 0, v);
  }
  for (const [x, z, w, v] of [[-0.8, -0.9, 1.7, 0.8], [0.9, -0.5, 1.2, 0.95], [-1.5, 0.1, 1, 0.6], [0.3, 0.5, 1.5, 0.8], [1.7, 0.2, 0.7, 0.6]]) g.quad([x - w, 0.065, z], [x + w * 0.3, 0.065, z + 0.09], [x + w, 0.065, z], [x - w * 0.2, 0.065, z - 0.09], WATER, 0, v);
  for (let i = 0; i < 70; i++) { const a = r.range(2.6, 6.4), k = r.range(0.95, 1.12), x = Math.cos(a) * 3.7 * k, z = Math.sin(a) * 2.3 * k, h = r.range(0.8, 1.9), l = r.range(-0.25, 0.25); g.tri([x - 0.05, 0, z], [x + 0.05, 0, z], [x + l, h, z], MOSS, 0, r.range(0.3, 0.85), 1); if (i % 5 === 0) g.box(x + l * 0.9, h - 0.15, z, 0.11, 0.36, 0.1, TIMBER, 0.05); }
}
/** Washing nobody took in: a sheet, a shift, a shirt, a small one. */
export function washing(g: Geo, o: Thing): void {
  const r = at(g, o, 10), x2 = o.x2! - o.x, z2 = o.y2! - o.y, y = (k: number) => 2.75 - Math.sin(k * Math.PI) * 0.3, p = (k: number, d = 0, q = 0): V => [x2 * k, y(k) - d, z2 * k + q];
  for (const k of [0, 1]) g.beam([x2 * k, 0, z2 * k], [x2 * k + (k ? 0.12 : -0.12), 2.85, z2 * k], 0.17, PLANK, 0.06);
  for (let i = 0; i < 10; i++) g.beam(p(i / 10), p((i + 1) / 10), 0.05, HEMP, 0.1);
  const L = Math.abs(x2), sheet = (k0: number, w: number, d: number, ramp: Ramp, torn = 0) => { const n = Math.max(2, Math.round(w / 0.36)); for (let i = 0; i < n; i++) { const a = k0 + (i / n) * (w / L), b = k0 + ((i + 1) / n) * (w / L), f = i % 2 ? 0.1 : -0.06, e = -f, l = torn && i > n - 2 ? d * 0.6 : d + Math.sin(i * 1.4) * 0.08; g.quad(p(a, l, f + 0.12), p(b, l + 0.04, e + 0.12), p(b, 0, 0.03), p(a, 0, 0.03), ramp, (i % 2 ? -0.14 : 0.06) + r.range(-0.03, 0.03)); } };
  const shirt = (k0: number, w: number, d: number, ramp: Ramp) => { sheet(k0, w, d, ramp); for (const s of [-1, 1]) { const a = k0 + (s < 0 ? 0 : w / L), q = a + (s * 0.42) / L; g.quad(p(Math.min(a, q), s < 0 ? 0.95 : 0.4, 0.1), p(Math.max(a, q), s < 0 ? 0.4 : 0.95, 0.1), p(Math.max(a, q), s < 0 ? 0.02 : 0.62, 0.06), p(Math.min(a, q), s < 0 ? 0.62 : 0.02, 0.06), ramp, -0.06); } };
  if (o.seed) shirt(0.1, 0.8, 1.2, DAUB), sheet(0.34, 1.5, 1.6, LINEN, 1), shirt(0.74, 0.7, 1, LINEN);
  else sheet(0.08, 1.9, 1.7, LINEN), shirt(0.47, 0.85, 1.25, DAUB), shirt(0.7, 0.55, 0.75, LINEN), sheet(0.85, 0.55, 0.9, CLOTH);
}
/** A cart heaved over on its side and jammed on a block: its floor stood up like a wall, a wheel to the front, its shafts to the sky. */
export function tipped(g: Geo, o: Thing): void {
  const r = at(g, o, 11), k = 0.13, P = (x: number, y: number, z: number): V => [x - y * k, y + (x + 2.1) * k + 0.05, z - y * 0.1];
  g.quad(P(-2.1, 0, 0.3), P(2.1, 0, 0.3), P(2.1, 2.2, 0.3), P(-2.1, 2.2, 0.3), CHAR);
  for (let i = 0; i < 5; i++) g.quad(P(-2.1, 0.03 + i * 0.44, 0.36), P(2.1, 0.03 + i * 0.44, 0.36), P(2.1, 0.41 + i * 0.44, 0.36), P(-2.1, 0.41 + i * 0.44, 0.36), PLANK, r.range(-0.34, -0.1));
  for (const x of [-1.5, 0.2, 1.6]) g.beam(P(x, -0.05, 0.48), P(x, 2.35, 0.48), 0.2, TIMBER, 0.02);
  for (const y of [0.05, 2.25]) g.beam(P(-2.3, y, 0.36), P(2.3, y, 0.36), 0.24, PLANK, 0.02);
  for (let i = 0; i < 5; i++) g.beam(P(-1.9 + i * 0.95, 2.2, 0.1), P(-1.9 + i * 0.95, 2.45, -0.95), 0.13, PLANK, 0.06);
  g.beam(P(-2.2, 2.5, -0.95), P(2.2, 2.5, -0.95), 0.18, PLANK, 0.1);
  g.beam(P(-0.3, 1.15, 0.4), P(-0.3, 1.15, 1.2), 0.26, TIMBER, 0.12), wheel(g, ...P(-0.3, 1.15, 1.2), 1.08);
  g.beam(P(2.1, 0.5, 0.2), P(4.2, 1.9, 0.5), 0.17, PLANK, 0.08), g.beam(P(2.1, 1.8, 0.1), P(4, 3.6, 0.3), 0.17, PLANK, 0.08);
  g.box(1.5, 0, 0.1, 0.9, 0.5, 0.8, OLDSTONE, -0.06), g.lump(-1.9, 0.18, 0.9, 0.42, 0.26, 0.34, OLDSTONE, r, 0.2);
}
/** What a house had in it, pushed out into the road: a table on its edge, a settle, a bedstead. */
export function goods(g: Geo, o: Thing): void {
  const r = at(g, o, 12);
  for (let i = 0; i < 4; i++) g.quad([-1.4, 0.03 + i * 0.4, 0.3 - i * 0.08], [0.9, 0.03 + i * 0.4, 0.3 - i * 0.08], [0.9, 0.41 + i * 0.4, 0.22 - i * 0.08], [-1.4, 0.41 + i * 0.4, 0.22 - i * 0.08], PLANK, r.range(-0.12, 0.1));
  for (const x of [-1.2, 0.7]) for (const y of [0.25, 1.35]) g.beam([x, y, 0.1], [x, y + 0.1, -1.1], 0.17, TIMBER, 0.06);
  if (o.seed) { for (const x of [1.1, 2.3]) g.beam([x, 0, 0.35], [x, 1.5, 0.3], 0.17, TIMBER, 0.1); for (let i = 0; i < 3; i++) g.beam([1.1, 0.5 + i * 0.42, 0.33], [2.3, 0.5 + i * 0.42, 0.33], 0.12, PLANK, 0.1); return; }
  // (The bedstead, on its end over the lot.)
  for (const x of [0.4, 1.7]) g.beam([x, 0, -0.5], [x + 0.15, 2.7, -0.2], 0.18, TIMBER, 0.12);
  for (let i = 0; i < 5; i++) g.beam([0.45 + i * 0.02, 0.4 + i * 0.52, -0.45 + i * 0.05], [1.75 + i * 0.02, 0.4 + i * 0.52, -0.45 + i * 0.05], 0.12, i % 2 ? HEMP : PLANK, 0.06);
}
export function barrel(g: Geo, o: Thing): void {
  at(g, o);
  const up = [0, 0.3, 0.75, 1.2, 1.5].map((y): V => [0, y, 0]), R = [0.46, 0.56, 0.62, 0.56, 0.46];
  g.limb(up, R, PLANK, 10, (k, i) => (i > 4 ? -0.2 : (k % 3) * 0.07 - 0.1));
  for (const y of [0.22, 1.18]) g.limb([[0, y, 0], [0, y + 0.13, 0]], [0.57, 0.59], CHAR, 10, () => 0.2);
}
/** Sacks in a heap, one split. */
export function sacks(g: Geo, o: Thing): void {
  const r = at(g, o, 13), up = (o.t ?? 0) === 1 ? 1.95 : 0;
  g.at(o.x, up, o.y, up ? 0.25 : 0, o.s ?? 1);
  for (const [x, y, z, w] of [[-0.95, 0.42, 0.2, 0.72], [0.35, 0.45, 0.35, 0.78], [1.25, 0.4, -0.1, 0.62], [-0.3, 1.12, 0, 0.7], [0.7, 1.08, -0.05, 0.6]]) { const c = r.next() < 0.5 ? CLOTH : DAUB; g.lump(x, y, z, w, 0.46, 0.5, c, r, 0.09, -0.06, 5, 8), g.limb([[x + w * 0.75, y + 0.12, z + 0.1], [x + w * 1.15, y + 0.3, z + 0.1]], [0.15, 0.12], c, 5, () => -0.14); }
  if (!up) for (let i = 0; i < 6; i++) g.lump(-1.3 + r.range(-0.6, 0.6), 0.03, 0.9 + r.range(-0.3, 0.4), 0.35, 0.09, 0.26, HAY, r, 0.2, 0, 3, 6);
}
/** What they are eating: somebody's cow, opened. */
export function carcass(g: Geo, o: Thing): void {
  const r = at(g, o, 14);
  g.lump(0, 0.42, 0, 1.35, 0.6, 0.72, TIMBER, r, 0.08, 0.12, 6, 10), g.lump(1.45, 0.4, 0.1, 0.55, 0.45, 0.45, TIMBER, r, 0.08, 0.1), g.lump(2.15, 0.26, 0.3, 0.52, 0.26, 0.26, TIMBER, r, 0.08, 0.14), g.lump(2.6, 0.2, 0.36, 0.18, 0.18, 0.2, DAUB, r, 0.08);
  for (const [x, z] of [[-1, 0.6], [-0.6, 0.75], [0.8, 0.7], [1.2, 0.55]]) g.limb([[x, 0.35, z], [x + 0.15, 0.2, z + 0.7], [x + 0.35, 0.1, z + 1.25]], [0.17, 0.11, 0.09], TIMBER, 5, () => 0.1);
  g.beam([1.95, 0.55, 0.15], [1.8, 1.05, 0.3], 0.09, BONE), g.beam([2.1, 0.5, 0.1], [2.3, 1, 0.1], 0.09, BONE);
  g.lump(0, 0.5, 0.42, 0.82, 0.42, 0.42, RAW, r, 0.16, 0.12, 5, 8);
  for (let i = 0; i < 5; i++) { const x = -0.6 + i * 0.3; g.limb([[x, 1.02, 0.1], [x - 0.03, 0.95, 0.62], [x, 0.5, 0.92]], [0.06, 0.055, 0.04], BONE, 4, () => 0.08); }
  for (let i = 0; i < 7; i++) { const x = r.range(-1.2, 1.4), z = r.range(0.8, 1.7), w = r.range(0.2, 0.5); g.quad([x - w, 0.04, z], [x, 0.04, z + w * 0.5], [x + w, 0.04, z], [x, 0.04, z - w * 0.5], RAW, 0, 0.2); }
}
/** A bed gone to seed: ridged earth, cabbages bolted to yellow flower, a wigwam of bean poles. */
export function bed(g: Geo, o: Thing): void {
  const r = at(g, o, 15), w = 2.6;
  for (let j = 0; j < 3; j++) {
    const z = -0.9 + j * 0.9;
    for (let i = 0; i < 9; i++) g.lump(-w + 0.3 + i * 0.58 + r.range(-0.1, 0.1), 0.02, z + r.range(-0.05, 0.05), 0.44, r.range(0.12, 0.2), 0.32, SOIL, r, 0.16, -0.14, 3, 6);
    if (j === 1 && (o.seed ?? 0) % 2) continue;
    for (let i = 0; i < 6; i++) {
      const x = -w + 0.4 + i * 0.86 + r.range(-0.15, 0.15), bolt = r.next() < 0.45;
      for (let k = 0; k < 7; k++) { const a = (k / 7) * 6.283 + r.range(-0.2, 0.2), c = Math.cos(a), s = Math.sin(a), l = r.range(0.3, 0.46); g.quad([x, 0.16, z], [x + c * l - s * 0.17, 0.32, z + s * l + c * 0.17], [x + c * l * 1.25, r.range(0.28, 0.5), z + s * l * 1.25], [x + c * l + s * 0.17, 0.32, z + s * l - c * 0.17], GREENS, 0, 0.45 - c * 0.22 + r.range(-0.08, 0.1), 0.7); }
      if (bolt) { const h = r.range(1.1, 1.8), l = r.range(-0.2, 0.2); g.limb([[x, 0.2, z], [x + l, h, z]], [0.045, 0.03], GREENS, 4); for (let k = 0; k < 7; k++) g.box(x + l + r.range(-0.2, 0.2), h - r.range(0, 0.5), z + r.range(-0.1, 0.1), 0.1, 0.1, 0.1, HAY, 0.1); }
    }
  }
  if ((o.seed ?? 0) % 2) for (const x of [-1.5, 1.1]) for (let k = 0; k < 5; k++) { const a = (k / 5) * 6.283, R = 0.62; g.beam([x + Math.cos(a) * R, 0.1, Math.sin(a) * R], [x - Math.cos(a) * 0.12, 2.9, -Math.sin(a) * 0.1], 0.08, PLANK, 0.08); for (let i = 0; i < 9; i++) { const q = r.range(0.1, 0.8), y = 0.1 + 2.8 * q, X = x + Math.cos(a) * R * (1 - q * 1.15), z = Math.sin(a) * R * (1 - q * 1.15) + 0.06; g.quad([X - 0.17, y, z], [X, y - 0.16, z + 0.04], [X + 0.17, y + 0.02, z], [X, y + 0.17, z], i % 4 ? GREENS : HAY, 0, r.range(0.25, 0.75), 0.6); } }
}
/** Split logs, stacked. */
export function wood(g: Geo, o: Thing): void {
  const r = at(g, o, 16);
  g.box(0, 0, -0.1, 3.1, 0.9, 0.6, TIMBER, -0.3);
  for (let y = 0; y < 4; y++) for (let x = 0; x < 9 - y; x++) { const X = -1.62 + x * 0.4 + y * 0.2, Y = 0.2 + y * 0.35, q = r.range(0.17, 0.2), z = 0.36 + r.range(0, 0.14); g.limb([[X, Y, -0.45], [X, Y, z]], [q, q], TIMBER, 6, (k) => (k % 2) * 0.12 - 0.04), g.limb([[X, Y, z], [X, Y, z + 0.01]], [q * 0.8, q * 0.78], HAY, 6, () => r.range(-0.3, -0.08)); }
}
/** The cellar doors by the alehouse, sloped to the ground. Somebody is down there: a thread of light. */
export function hatch(g: Geo, o: Thing): void {
  const r = at(g, o, 17), z0 = -0.9, z1 = 1.1, y0 = 1.05, y1 = 0.25;
  for (const x of [-1.35, 1.35]) { const s = Math.sign(x), a: V = [x, 0, z1], b: V = [x, 0, z0], c: V = [x, y0, z0], d: V = [x, y1, z1]; s > 0 ? g.quad(a, b, c, d, STONE) : g.quad(b, a, d, c, STONE); }
  g.quad([-1.35, 0, z1], [1.35, 0, z1], [1.35, y1, z1], [-1.35, y1, z1], STONE, -0.04);
  for (let k = 0; k < 6; k++) { const x = -1.3 + k * 0.435 + (k > 2 ? 0.06 : -0.04); g.quad([x, y1 + 0.05, z1], [x + 0.4, y1 + 0.05, z1], [x + 0.4, y0 + 0.05, z0], [x, y0 + 0.05, z0], PLANK, r.range(-0.24, -0.04)); }
  g.quad([-0.035, y1 + 0.06, z1 - 0.1], [0.035, y1 + 0.06, z1 - 0.1], [0.035, y0 + 0.02, z0 + 0.2], [-0.035, y0 + 0.02, z0 + 0.2], LIT);
  for (const z of [0.6, -0.4]) { const y = y1 + ((z1 - z) / (z1 - z0)) * (y0 - y1) + 0.12; g.beam([-1.2, y, z], [1.2, y, z], 0.14, CHAR, 0.2); }
}
/** A kitchen chair, by itself. */
export function chair(g: Geo, o: Thing): void {
  at(g, o);
  for (const x of [-0.35, 0.35]) g.beam([x, 0, 0.3], [x, 0.78, 0.3], 0.1, PLANK, 0.06), g.beam([x, 0, -0.3], [x, 1.75, -0.42], 0.1, PLANK, 0.1);
  g.box(0, 0.74, 0, 0.86, 0.1, 0.76, PLANK, 0.06);
  for (const y of [1.15, 1.55]) g.beam([-0.35, y, -0.38], [0.35, y, -0.38], 0.16, PLANK, 0.1);
}
/** A handcart, its load of somebody's things tipped in the road. */
export function barrow(g: Geo, o: Thing): void {
  const r = at(g, o, 18);
  for (let i = 0; i < 4; i++) g.box(-0.75 + i * 0.5, 0.8 + i * 0.06, 0, 0.47, 0.1, 1.2, PLANK, r.range(-0.12, 0.06));
  for (const z of [-0.6, 0.6]) g.beam([-1, 1.05, z], [1.1, 1.3, z], 0.2, PLANK, 0.02), g.beam([0.9, 1, z], [2.5, 1.3, z], 0.1, PLANK, 0.08);
  wheel(g, -0.1, 0.72, 0.8, 0.7), wheel(g, -0.1, 0.72, -0.8, 0.7);
  g.lump(-0.4, 1.25, 0, 0.55, 0.38, 0.42, CLOTH, r, 0.1), g.lump(0.35, 1.3, 0.1, 0.42, 0.32, 0.38, DAUB, r, 0.1), g.lump(-1.6, 0.25, 0.8, 0.5, 0.26, 0.36, LINEN, r, 0.12, -0.1), g.box(-1.9, 0, -0.1, 0.8, 0.5, 0.5, PLANK, -0.05), g.limb([[-1.2, 0.12, 1.5], [-0.85, 0.12, 1.55]], [0.2, 0.17], OLDSTONE, 7);
}
