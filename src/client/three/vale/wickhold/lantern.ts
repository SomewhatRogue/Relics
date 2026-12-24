/**
 * The Last Lantern in the middle of the square: two round steps, an eight sided shaft bound in iron, and the Lantern itself, a cage a
 * man could stand in under a brass cap. Its fire: lights.ts. And the plinth before it, for whoever has paid (shared/statue.ts).
 */
import { Rng } from '../../../../shared/rng';
import type { Thing } from '../../../../shared/vale/things';
import type { Geo, Ramp, V } from '../geo';
import { PLINTH_TOP } from '../../../statuepieces';
import { CHAR, OLDSTONE, STONE } from '../ramps';
import { GILT, RED } from './kit';
import { LANTERN_UP } from './lights';

const BRASS: Ramp = [0x33240e, 0x5c4218, 0x8a6a2a, 0xb89344, 0xe2c274];
/** A drum of dressed stones between two heights. */
function drum(g: Geo, r: Rng, R0: number, R1: number, y0: number, y1: number, n: number, ramp: Ramp, top = true): void {
  const on = (i: number, q: number, y: number): V => { const a = ((i + 0.5) / n) * 6.2832; return [Math.cos(a) * q, y, Math.sin(a) * q]; };
  for (let i = 0; i < n; i++) { const j = r.range(-0.07, 0.08); if (Math.sin(((i + 1) / n) * 6.2832) > -0.5) g.quad(on(i + 0.97, R0, y0), on(i + 0.03, R0, y0), on(i + 0.03, R1, y1), on(i + 0.97, R1, y1), ramp, j); if (top) g.tri([0, y1, 0], on(i + 1, R1, y1), on(i, R1, y1), ramp, 0, 0.8 + j, 1), g.quad(on(i + 0.98, R1, y1 + 0.01), on(i + 0.02, R1, y1 + 0.01), on(i + 0.04, R1 - 0.5, y1 + 0.01), on(i + 0.96, R1 - 0.5, y1 + 0.01), ramp, 0, 0.92 + j, 1); }
}
export function dais(g: Geo, o: Thing): void {
  const r = new Rng(919), U = LANTERN_UP;
  g.at(o.x, 0, o.y);
  drum(g, r, 2.62, 2.56, -0.2, 0.3, 16, OLDSTONE), drum(g, r, 1.72, 1.68, 0.3, 0.62, 12, STONE);
  // The Roll of the Brave, brass plates let into the lower step's face.
  for (let i = 0; i < 9; i++) { const a = 0.35 + (i / 8) * 2.44, c = Math.cos(a), s = Math.sin(a), q = 2.64, w = 0.3; g.quad([c * q - s * -w, 0.04, s * q + c * -w], [c * q - s * w, 0.04, s * q + c * w], [c * q - s * w, 0.24, s * q + c * w], [c * q - s * -w, 0.24, s * q + c * -w], BRASS, 0, 0.8), g.quad([c * q - s * w, 0.04, s * q + c * w], [c * q - s * -w, 0.04, s * q + c * -w], [c * q - s * -w, 0.24, s * q + c * -w], [c * q - s * w, 0.24, s * q + c * w], BRASS, 0, 0.72); }
  // The shaft: a moulded foot, eight sides, iron bands, a spread head.
  const j = Array.from({ length: 8 }, () => r.range(-0.05, 0.05));
  g.limb([[0, 0.62, 0], [0, 1, 0], [0, 1.3, 0], [0, 1.4, 0], [0, U - 1.25, 0], [0, U - 0.95, 0], [0, U - 0.55, 0], [0, U - 0.42, 0]], [0.98, 0.98, 0.7, 0.52, 0.42, 0.44, 0.92, 0.92], STONE, 8, (k) => j[k], 0.3927);
  for (const y of [2.2, 3.7, 5]) g.limb([[0, y, 0], [0, y + 0.18, 0]], [0.54, 0.54], CHAR, 8, () => 0.16, 0.3927);
  // The cage: a floor, eight bars bowed out, two hoops, the cap in three steps and its finial.
  g.limb([[0, U - 0.42, 0], [0, U - 0.28, 0]], [1.02, 1.02], CHAR, 8, () => 0.2, 0.3927);
  for (let i = 0; i < 8; i++) { const a = (i / 8) * 6.2832 + 0.3927, c = Math.cos(a), s = Math.sin(a); g.limb([[c * 0.8, U - 0.3, s * 0.8], [c * 0.96, U + 0.55, s * 0.96], [c * 0.7, U + 1.6, s * 0.7]], [0.06, 0.06, 0.06], CHAR, 4, () => 0.26); }
  for (const [y, q] of [[U + 0.15, 0.92], [U + 0.95, 0.92]] as const) for (let i = 0; i < 8; i++) { const a = (i / 8) * 6.2832 + 0.3927, b = a + 0.7854; g.beam([Math.cos(a) * q, y, Math.sin(a) * q], [Math.cos(b) * q, y, Math.sin(b) * q], 0.07, BRASS, 0.05); }
  g.limb([[0, U + 1.55, 0], [0, U + 1.7, 0], [0, U + 2.1, 0], [0, U + 2.2, 0], [0, U + 2.75, 0], [0, U + 3.35, 0]], [1.12, 1.1, 0.62, 0.5, 0.2, 0.02], BRASS, 8, (k) => (k % 2) * 0.06 - 0.03, 0.3927);
}
/** The plinth: a moulded block on the dais's step, a plate on its face; a sign on it when nobody stands there. */
export function plinth(g: Geo, o: Thing): void {
  const top = PLINTH_TOP;
  g.at(o.x, 0, o.y);
  g.box(0, 0, 0, 1.7, 0.36, 1.3, OLDSTONE, 0.02), g.box(0, 0.36, 0, 1.36, Math.max(0.2, top - 0.56), 1, STONE, 0.02), g.box(0, top - 0.2, 0, 1.6, 0.2, 1.2, OLDSTONE, 0.08);
  g.quad([-0.45, 0.44, 0.53], [0.45, 0.44, 0.53], [0.45, Math.max(0.6, top - 0.28), 0.53], [-0.45, Math.max(0.6, top - 0.28), 0.53], GILT, 0, 0.72);
  if (!o.more?.hero) g.beam([0, top, 0], [0, top + 0.8, 0], 0.1, CHAR, 0.2), g.quad([-0.5, top + 0.5, 0.08], [0.5, top + 0.5, 0.08], [0.5, top + 1.05, 0.08], [-0.5, top + 1.05, 0.08], RED, -0.05);
}
