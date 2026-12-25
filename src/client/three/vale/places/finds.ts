/** Two things left by the roads (shared/vale/places/finds.ts says where): the wagon that broke, and the beacon nobody lit. */
import { Rng } from '../../../../shared/rng';
import { BEACON, WAGON } from '../../../../shared/vale/places/finds';
import type { Thing } from '../../../../shared/vale/things';
import { courses, thatch } from '../build';
import type { Geo, Ramp, V } from '../geo';
import { BARK, CHAR, CLOTH, DAUB, HAY, OLDSTONE, PLANK, STONE, TIMBER } from '../ramps';
import { HEMP, LINEN, SOIL } from './barrowbykit';

/** Red wool, old: a blanket, and the strip torn off it. */
const WOOL: Ramp = [0x2a1214, 0x4a1c1c, 0x702a26, 0x933e32, 0xb05a44];
/** Sailcloth, weathered. */
const TILT: Ramp = [0x2c2a26, 0x4c4941, 0x736e60, 0x9a9380, 0xbbb39b];

/** A cartwheel standing in the grass, `from` and `to` round its rim (radians): a whole one, or what is left of it. */
function wheel(g: Geo, x: number, y: number, z: number, R: number, lean = 0, from = 0, to = 6.283): void {
  const on = (a: number, q: number): V => [x + Math.cos(a) * q + Math.sin(a) * q * lean, y + Math.sin(a) * q, z], n = Math.round((to - from) / 0.5);
  for (let i = 0; i < n; i++) { const a = from + ((to - from) * i) / n, b = from + ((to - from) * (i + 1)) / n; g.beam(on(a, R), on(b, R), 0.2, PLANK, i % 2 ? 0.04 : -0.06); if (i % 2 === 0) g.beam([x, y, z], on((a + b) / 2, R), 0.11, PLANK, 0.08); }
  g.limb([[x, y, z - 0.14], [x, y, z + 0.2]], [0.22, 0.18], TIMBER, 7, (k) => (k % 2) * 0.12);
}

export function wagon(g: Geo, o: Thing): void {
  const r = new Rng(2027), { bed: b, grave: q, chest: c } = WAGON, HALF = 2.9, D = 1.05;
  // The wagon, down at its near corner where the wheel went: everything on it leans that way.
  const P = (x: number, y: number, z: number): V => [x - y * 0.13, 1.25 + y + x * 0.13, z];
  g.at(o.x, 0, o.y, 0.14);
  for (let i = 0; i < 8; i++) g.quad(P(-HALF + (i * HALF) / 4, 0, D), P(-HALF + ((i + 0.95) * HALF) / 4, 0, D), P(-HALF + ((i + 0.95) * HALF) / 4, 0, -D), P(-HALF + (i * HALF) / 4, 0, -D), PLANK, r.range(-0.2, 0));
  for (const z of [-D, D]) for (const y of [0.18, 0.52, 0.86]) if (z < 0 || y < 0.8) g.beam(P(-HALF - 0.15, y, z), P(HALF + 0.15, y, z), 0.3, PLANK, r.range(-0.12, 0.08));
  g.beam(P(-0.4, 0.86, D), P(HALF + 0.15, 0.86, D), 0.3, PLANK, 0.06);
  for (const x of [-HALF, -0.9, 0.9, HALF]) g.beam(P(x, -0.15, D + 0.1), P(x, 1.15, D + 0.1), 0.18, TIMBER, 0.08);
  // Its hoops, the cloth still on the front half, torn away behind.
  const hoop = (x: number, k: number): V => { const a = k * Math.PI; return P(x, 0.9 + Math.sin(a) * 2.15, D * Math.cos(a) * (1 + Math.sin(a) * 0.14)); }, X = [-2.7, -1.35, 0, 1.35, 2.7];
  for (const x of X) for (let i = 0; i < 9; i++) g.beam(hoop(x, i / 9), hoop(x, (i + 1) / 9), 0.12, PLANK, 0.1);
  g.beam(hoop(-2.7, 0.5), hoop(2.7, 0.5), 0.1, PLANK, 0.1);
  const cloth = (i: number, k0: number, k1: number, j: number) => { const x0 = X[i], x1 = X[i + 1], m = (x0 + x1) / 2, out = (v: V, s: number): V => [v[0], v[1] + s, v[2] + s]; g.quad(out(hoop(x0, k0), 0.07), out(hoop(m, k0), -0.04), out(hoop(m, k1), -0.04), out(hoop(x0, k1), 0.07), TILT, j - 0.05), g.quad(out(hoop(m, k0), -0.04), out(hoop(x1, k0), 0.07), out(hoop(x1, k1), 0.07), out(hoop(m, k1), -0.04), TILT, j + 0.07); };
  for (const [i, from] of [[3, 0], [2, 0.08], [1, 0.3]] as const) for (let k = 0; k < 6; k++) { const a = from + (k / 6) * (1 - from), e = from + ((k + 1) / 6) * (1 - from); cloth(i, a, e, r.range(-0.08, 0.06)); }
  // (The strips it tore into, hanging.)
  for (const [x, y, l] of [[-1.2, 1.9, 1.5], [-0.75, 2.2, 1.1], [-0.3, 1.8, 1.7], [-2.6, 2.4, 1.2]]) g.quad(P(x, y - l, D + 0.22), P(x + 0.24, y - l * 0.8, D + 0.26), P(x + 0.36, y, D + 0.16), P(x, y + 0.1, D + 0.14), TILT, r.range(-0.1, 0.1));
  wheel(g, 1.8, 0.98, D + 0.35, 0.98), wheel(g, 1.8, 0.98, -D - 0.3, 0.98), wheel(g, -1.9, 0.9, -D - 0.3, 0.98);
  g.limb([[-1.9, -0.05, D + 0.1], [-1.9, 0.72, D + 0.1]], [0.5, 0.44], BARK, 8, (k) => (k % 3) * 0.08 - 0.06), g.beam([-1.9, 0.86, D - 0.2], [-1.9, 0.9, D + 0.75], 0.24, TIMBER, 0.12);
  for (const z of [-0.55, 0.55]) g.beam([HALF + 0.1, 1.55, z], [HALF + 3.4, 0.14, z * 0.9], 0.17, PLANK, 0.04, 0.11);
  // The bed they took off it, set straight on the grass and made: the blanket turned down, the pillow hollowed. A chair drawn up to it, boots under it.
  g.at(o.x + b.x, 0, o.y + b.y, -0.1);
  for (const [x, h] of [[-1.35, 2.05], [1.35, 1.15]]) { for (const z of [-0.62, 0.62]) g.beam([x, 0, z], [x, h, z], 0.2, TIMBER, 0.12), g.lump(x, h + 0.08, z, 0.13, 0.12, 0.13, PLANK, r, 0.05, 0.05, 3, 6); for (let y = 0.55; y < h - 0.15; y += 0.36) g.beam([x, y, -0.62], [x, y, 0.62], 0.16, PLANK, r.range(0, 0.12)); }
  g.beam([-1.35, 0.5, 0.62], [1.35, 0.5, 0.62], 0.26, PLANK, 0.02), g.box(0, 0.5, 0, 2.6, 0.3, 1.2, DAUB, 0.02);
  g.quad([-0.45, 0.42, 0.68], [1.28, 0.36, 0.7], [1.28, 0.88, 0.62], [-0.45, 0.88, 0.62], WOOL, 0, 0.6), g.quad([-0.45, 0.88, 0.62], [1.28, 0.88, 0.62], [1.28, 0.88, -0.62], [-0.45, 0.88, -0.62], WOOL, 0, 0.8);
  for (const x of [0, 0.5, 0.98]) g.quad([x, 0.41, 0.71], [x + 0.13, 0.4, 0.71], [x + 0.13, 0.89, 0.63], [x, 0.89, 0.63], WOOL, 0, 0.4), g.quad([x, 0.895, 0.62], [x + 0.13, 0.895, 0.62], [x + 0.13, 0.895, -0.62], [x, 0.895, -0.62], WOOL, 0, 0.6);
  g.quad([-0.82, 0.5, 0.7], [-0.4, 0.46, 0.72], [-0.4, 0.93, 0.64], [-0.82, 0.93, 0.64], LINEN, 0, 0.8), g.quad([-0.82, 0.93, 0.64], [-0.4, 0.93, 0.64], [-0.36, 0.93, -0.64], [-0.86, 0.93, -0.64], LINEN, 0, 0.95);
  g.lump(-1.02, 0.94, 0, 0.3, 0.17, 0.52, LINEN, r, 0.08, 0.06, 4, 8);
  for (const x of [0.2, 0.52]) g.lump(x, 0.14, 0.98, 0.13, 0.15, 0.24, CHAR, r, 0.08, 0.12, 3, 6), g.beam([x, 0.18, 0.86], [x, 0.56, 0.84], 0.22, CHAR, 0.16);
  g.at(o.x + b.x - 2.5, 0, o.y + b.y + 0.4, 1.35);
  for (const x of [-0.35, 0.35]) g.beam([x, 0, 0.3], [x, 0.78, 0.3], 0.11, PLANK, 0.06), g.beam([x, 0, -0.3], [x, 1.8, -0.42], 0.11, PLANK, 0.1);
  g.box(0, 0.74, 0, 0.86, 0.1, 0.76, PLANK, 0.06), g.beam([-0.35, 1.2, -0.38], [0.35, 1.2, -0.38], 0.17, PLANK, 0.1), g.beam([-0.35, 1.62, -0.4], [0.35, 1.62, -0.4], 0.17, PLANK, 0.1);
  // Further on, the wheel that broke: what was left of it stood up for a headstone, a strip of the blanket tied to it.
  g.at(o.x + q.x, 0, o.y + q.y, 0.06);
  for (let i = 0; i < 9; i++) g.lump(-0.85 + i * 0.3, 0.1, r.range(-0.1, 0.1), 0.42, r.range(0.3, 0.42), 0.56, SOIL, r, 0.16, 0.04, 3, 7);
  for (let i = 0; i < 7; i++) g.lump(-1 + i * 0.45, 0.08, 0.66 + r.range(-0.08, 0.08), 0.2, 0.16, 0.16, STONE, r, 0.2, 0.05, 3, 6);
  wheel(g, -1.35, 0.35, -0.1, 1.45, 0.06, 0.1, 3.3);
  g.beam([-1.72, 1.62, 0.06], [-1.02, 1.56, 0.08], 0.2, WOOL, 0.1), g.quad([-1.5, 0.75, 0.16], [-1.24, 0.7, 0.18], [-1.2, 1.55, 0.14], [-1.46, 1.58, 0.14], WOOL, 0, 0.8), g.quad([-1.24, 0.95, 0.12], [-0.98, 1.06, 0.12], [-1.02, 1.52, 0.12], [-1.24, 1.54, 0.12], WOOL, 0, 0.6);
  // By the road, the first thing they put down: a chest, open, gone through.
  g.at(o.x + c.x, 0, o.y + c.y, 0.22, 0.8);
  g.box(0, 0, 0, 1.7, 0.8, 0.95, PLANK, -0.02), g.quad([-0.76, 0.81, 0.4], [0.76, 0.81, 0.4], [0.76, 0.81, -0.4], [-0.76, 0.81, -0.4], CHAR, -0.4);
  for (const x of [-0.6, 0.6]) g.beam([x, 0, 0.5], [x, 0.82, 0.5], 0.13, CHAR, 0.2);
  g.quad([-0.85, 0.8, -0.46], [0.85, 0.8, -0.46], [0.85, 1.62, -0.78], [-0.85, 1.62, -0.78], TIMBER, 0.1), g.beam([-0.88, 1.64, -0.8], [0.88, 1.64, -0.8], 0.16, PLANK, 0.1);
  g.quad([-0.5, 0.2, 0.62], [0.1, 0.12, 0.66], [0.2, 0.86, 0.45], [-0.45, 0.88, 0.4], LINEN, 0, 0.8), g.quad([0.1, 0.12, 0.66], [0.26, 0.2, 0.62], [0.3, 0.86, 0.42], [0.2, 0.86, 0.45], LINEN, 0, 0.5);
  for (const [x, z, w, ramp] of [[-1.5, 1.1, 0.5, LINEN], [-2.7, 0.4, 0.42, CLOTH], [1.5, 1.5, 0.4, WOOL]] as const) g.lump(x, 0.08, z, w, 0.13, w * 0.6, ramp, r, 0.24, 0.05, 3, 7);
}

/** A bundle of brushwood, tied. */
function faggot(g: Geo, r: Rng, x: number, y: number, z: number, t: number): void {
  const c = Math.cos(t), s = Math.sin(t);
  for (let i = 0; i < 11; i++) { const u = r.range(-0.2, 0.2), v = r.range(0, 0.36), l = r.range(0.85, 1.25), e = r.range(-0.12, 0.12); g.beam([x - c * l - s * u, y + v + 0.06, z + s * l - c * u], [x + c * l - s * (u + e), y + v + 0.06 + e, z - s * l - c * (u + e)], 0.11, i % 3 ? BARK : TIMBER, r.range(0, 0.24)); }
  for (const k of [-0.45, 0.45]) g.box(x + c * k, y, z - s * k, 0.13, 0.5, 0.56, HEMP, 0);
}

export function beacon(g: Geo, o: Thing): void {
  const r = new Rng(3041), H = 9.6, { hut: h, dropped } = BEACON;
  // A mast on a cairn, stayed three ways, an iron basket at its head laid ready with wood.
  g.at(o.x, 0, o.y);
  for (let i = 0; i < 26; i++) { const a = r.range(0, 6.283), q = r.range(0.4, 1.5), y = (1.5 - q) * 0.75; g.lump(Math.cos(a) * q, y * 0.8 + 0.12, Math.sin(a) * q, r.range(0.3, 0.52), r.range(0.22, 0.36), r.range(0.28, 0.44), OLDSTONE, r, 0.18, r.range(-0.08, 0.08), 3, 7); }
  g.limb([[0, 0, 0], [0.05, H * 0.5, 0], [0, H, 0]], [0.32, 0.26, 0.2], PLANK, 7, (k) => (k % 3) * 0.08 - 0.08);
  for (const [x, z] of [[-2.5, 0.8], [2.4, 0.9], [0.1, -2.4]]) g.beam([x, 0, z], [x * 0.05, 5.2, z * 0.05], 0.2, TIMBER, 0.12);
  g.beam([-1.55, 1.9, 0.56], [1.5, 1.9, 0.6], 0.16, TIMBER, 0.12);
  const at = (a: number, q: number, y: number): V => [Math.cos(a) * q, H + y, Math.sin(a) * q];
  for (const [y, q] of [[0, 0.5], [0.75, 0.95], [1.5, 1.2]]) for (let i = 0; i < 10; i++) g.beam(at((i / 10) * 6.283, q, y), at(((i + 1) / 10) * 6.283, q, y), 0.14, CHAR, 0.22);
  for (let i = 0; i < 9; i++) { const a = (i / 9) * 6.283; g.beam(at(a, 0.45, 0), at(a, 0.95, 0.75), 0.11, CHAR, 0.26), g.beam(at(a, 0.95, 0.75), at(a, 1.34, 1.85), 0.11, CHAR, 0.26); }
  for (let i = 0; i < 30; i++) { const a = r.range(0, 6.283), q = r.range(0, 0.7), y = r.range(0.3, 1.5); g.beam([Math.cos(a) * q, H + y, Math.sin(a) * q], [Math.cos(a) * (q + 0.5) + r.range(-0.5, 0.5), H + y + r.range(0.5, 1.15), Math.sin(a) * (q + 0.3)], 0.1, i % 3 ? BARK : HAY, r.range(-0.04, 0.24)); }
  // His ladder still up it, one bundle caught halfway where he let it go.
  for (const s of [-0.34, 0.34]) g.beam([1.7 + s, 0, 1.9], [0.25 + s, 8.7, 0.35], 0.14, PLANK, 0.1);
  for (let i = 1; i < 15; i++) { const k = i / 15.5; g.beam([1.36 - 1.45 * k, 8.7 * k, 1.92 - 1.55 * k], [2.04 - 1.45 * k, 8.7 * k, 1.92 - 1.55 * k], 0.1, PLANK, 0.14); }
  faggot(g, r, 1.05, 4.15, 1.3, 0.35);
  // The wood he had ready, and what he dropped, going.
  for (const [x, y, z, t] of [[-3, 0, -0.6, 0.1], [-3.1, 0, 0.1, -0.06], [-2.9, 0, 0.8, 0.04], [-3, 0.46, -0.2, 0], [-3.05, 0.46, 0.5, 0.12], [-3, 0.92, 0.1, -0.1]]) faggot(g, r, x, y, z, t);
  for (const [x, z, t] of dropped) faggot(g, r, x, 0, z, t);
  // His shelter: three sides of stone, a straw roof down to them, a stool, his coat on its peg.
  g.at(o.x + h.x, 0, o.y + h.y, -0.08);
  courses(g, [-2.1, -1.5], [2.1, -1.5], 0, 2.6, r, OLDSTONE, 0.6), courses(g, [-2.1, -1.5], [-2.1, 0.9], 0, 2.3, r, OLDSTONE, 0.6), courses(g, [2.1, 0.9], [2.1, -1.5], 0, 2.3, r, OLDSTONE, 0.6);
  for (const s of [-1, 1]) courses(g, s < 0 ? [-2.1, 0.9] : [1.35, 0.9], s < 0 ? [-1.35, 0.9] : [2.1, 0.9], 0, 2.3, r, STONE, 0.5);
  g.quad([-1.4, 0, 0.2], [1.4, 0, 0.2], [1.4, 2.4, 0.2], [-1.4, 2.4, 0.2], CHAR, -0.5), g.beam([-2.3, 2.38, 0.95], [2.3, 2.34, 0.95], 0.3, TIMBER, 0.1);
  thatch(g, [-2.5, 4, -0.9], [2.5, 3.86, -0.9], [2.6, 2.2, 1.5], [-2.6, 2.24, 1.5], r), g.quad([2.6, 2.2, -1.9], [-2.6, 2.2, -1.9], [-2.5, 4, -0.9], [2.5, 3.86, -0.9], CHAR);
  g.quad([0.78, 0.75, 1.12], [1.5, 0.7, 1.14], [1.36, 2.02, 1.04], [0.92, 2.04, 1.04], CLOTH, 0, 0.8), g.quad([1.2, 0.72, 1.16], [1.5, 0.7, 1.16], [1.36, 2, 1.06], [1.18, 2.02, 1.06], CLOTH, 0, 0.55), g.beam([1.12, 2.06, 0.95], [1.14, 2.12, 1.25], 0.1, PLANK, 0.14);
  g.box(-0.9, 0.5, 1.9, 0.8, 0.12, 0.6, PLANK, 0.06);
  for (const x of [-1.2, -0.62]) g.beam([x, 0, 2.05], [x + 0.05, 0.5, 1.95], 0.1, PLANK, 0.08);
}
export const FINDS_MAKERS = { 'finds.wagon': wagon, 'finds.beacon': beacon };
