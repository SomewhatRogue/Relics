/** The millpond in the lower quarter: still brown water, a trodden rim, a jetty's stump; and the masons' yard over Rescue Row, stone and timber laid ready for the wall. */
import { Rng } from '../../../../shared/rng';
import type { Thing } from '../../../../shared/vale/things';
import { POND_AT } from '../../../../shared/vale/wickhold/things';
import type { Geo, V } from '../geo';
import { WATER, heap, knob, litter } from './bits';
import { HAY, OLDSTONE, PLANK, STONE, TIMBER } from '../ramps';

/** (The water at 0.02 under the bank's lip: the rod, the float and the fish are drawn at the ground's own level, three/fishing3d.ts.) */
export function pond(g: Geo, o: Thing): void {
  const r = new Rng(941), { rx, ry } = POND_AT, n = 34, edge = Array.from({ length: n }, (_, i) => 1 + 0.045 * Math.sin(i * 1.7) + r.range(-0.02, 0.02)), at = (i: number, q: number, y: number): V => { const a = (i / n) * 6.2832, e = edge[((i % n) + n) % n] * q; return [Math.cos(a) * rx * e, y, Math.sin(a) * ry * e]; };
  g.at(o.x, 0, o.y);
  for (let i = 0; i < n; i++) {
    const s = Math.sin((i / n) * 6.2832);
    g.quad(at(i + 1, 1.12, 0.05), at(i, 1.12, 0.05), at(i, 0.98, 0.02), at(i + 1, 0.98, 0.02), TIMBER, 0, 0.55 + r.range(-0.1, 0.1), 1);
    for (const [a, b, v] of [[0.99, 0.8, 0.62], [0.8, 0.5, 0.42], [0.5, 0, 0.32]]) g.quad(at(i + 1, a, 0.025), at(i, a, 0.025), at(i, b, 0.025), at(i + 1, b, 0.025), WATER, 0, v + (s < -0.4 ? 0.2 : 0), 1);
    if (i % 3 === 0) { const p = at(i, 1.08, 0.1); knob(g, p[0], 0.08, p[2], r.range(0.2, 0.42), r.range(0.14, 0.28), 0.26, OLDSTONE, r, 0.2, 0, 3, 6); }
  }
  for (let i = 0; i < 26; i++) { const x = r.range(-0.66, 0.66) * rx, z = r.range(-0.7, 0.7) * ry, l = r.range(0.3, 1.2); if ((x / rx) ** 2 + (z / ry) ** 2 < 0.6) g.quad([x - l, 0.035, z + 0.04], [x + l, 0.035, z + 0.04], [x + l * 0.8, 0.035, z - 0.04], [x - l * 0.8, 0.035, z - 0.04], WATER, 0, z < 0 ? 0.98 : 0.8, 1); }
  // Lily pads by the far bank; the stump of a staging where the mill's boat was tied.
  for (let i = 0; i < 9; i++) { const x = 1.4 + r.range(-1.2, 1.3), z = -1.9 + r.range(-0.5, 0.6); for (let k = 0; k < 6; k++) { const a = (k / 7) * 6.283 + i, b = ((k + 1) / 7) * 6.283 + i; g.tri([x, 0.045, z], [x + Math.cos(b) * 0.26, 0.045, z + Math.sin(b) * 0.2], [x + Math.cos(a) * 0.26, 0.045, z + Math.sin(a) * 0.2], [0x1c2716, 0x2c3b1e, 0x414f27, 0x5c6832, 0x828545], 0, 0.7, 1); } }
  for (const [x, z, h] of [[3.2, 0.7, 0.9], [2.5, 1.2, 0.6], [3.5, -0.4, 0.5]]) g.limb([[x, -0.1, z], [x + 0.05, h, z]], [0.14, 0.12], TIMBER, 6, () => 0.06);
  g.box(3.6, 0.3, 0.5, 1.2, 0.12, 1.5, PLANK, 0);
}

export function masons(g: Geo, o: Thing): void {
  const r = new Rng(947);
  g.at(o.x, 0, o.y);
  // Dressed blocks in rows, a stack of beams, a banker with a stone half cut on it, a heap of lime under boards.
  for (let k = 0; k < 2; k++) for (let i = 0; i < 6 - k * 2; i++) for (let z = 0; z < 2; z++) g.box(-4.6 + i * 1.05 + k * 0.5, k * 0.62, 2.6 - z * 0.8, 0.98, 0.6, 0.72, (i + z) % 3 ? STONE : OLDSTONE, r.range(-0.08, 0.08));
  for (let k = 0; k < 4; k++) for (let i = 0; i < 6 - k; i++) g.beam([3 + i * 0.42 + k * 0.2, 0.2 + k * 0.36, -2.6], [3 + i * 0.42 + k * 0.2, 0.2 + k * 0.36, 1.8], 0.34, i % 3 ? TIMBER : PLANK, r.range(-0.06, 0.1));
  g.box(-1, 0, -1.8, 1.5, 0.85, 1, PLANK, -0.04), g.box(-1, 0.85, -1.8, 1, 0.5, 0.7, STONE, 0.1), heap(g, -4, -2, 1.5, 0.9, r, [0x3a3830, 0x605d50, 0x8b8776, 0xb2ae9c, 0xd2cfbe], 0), litter(g, -1, -0.6, 1.6, 0.9, 26, r, STONE), litter(g, 4, 2.4, 1.6, 0.8, 20, r, HAY);
  // The sheerlegs: three poles and a tackle, for lifting.
  for (const [x, z] of [[-0.2, 1.6], [2, 1.2], [0.8, -1]]) g.limb([[x, 0, z], [0.9, 5.6, 0.6]], [0.13, 0.09], PLANK, 5, () => 0.04);
  g.beam([0.9, 5.5, 0.6], [0.9, 1.6, 0.6], 0.06, HAY, 0), g.box(0.9, 1.1, 0.6, 0.8, 0.5, 0.6, STONE, 0.06);
}
