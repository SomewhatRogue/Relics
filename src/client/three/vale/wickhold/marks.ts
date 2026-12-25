/** What lies on Wickhold's ground (shared/arena.ts marks), modelled flat: blood and what was dragged through it, scorched stone, puddles with the sky in them, straw, fresh graves, Perrin's plot in its stages. */
import { Rng } from '../../../../shared/rng';
import type { Thing } from '../../../../shared/vale/things';
import type { Geo, Ramp, V } from '../geo';
import { LINEN, heap, knob, litter } from './bits';
import { CHAR, GRASS, HAY, PLANK, TIMBER } from '../ramps';
import { MADDER, RED } from './kit';
import { fallenpost } from './street';

const BLOOD: Ramp = [0x1e0c0b, 0x32110e, 0x471714, 0x5c1e18, 0x742a20], EARTH: Ramp = [0x1d1610, 0x2f241a, 0x453626, 0x5c4933, 0x776044], WET: Ramp = [0x1b2226, 0x2a353b, 0x3e4d55, 0x5a6d76, 0x8ba0a8];
/** An uneven flat patch, `v` how lit. */
function blot(g: Geo, x: number, z: number, rx: number, rz: number, ramp: Ramp, v: number, r: Rng, y = 0.035, n = 13): void {
  const e = Array.from({ length: n }, () => r.range(0.62, 1.08)), at = (i: number): V => { const a = (i / n) * 6.2832; return [x + Math.cos(a) * rx * e[i % n], y, z + Math.sin(a) * rz * e[i % n]]; };
  for (let i = 0; i < n; i++) g.tri([x, y, z], at(i + 1), at(i), ramp, 0, v, 1);
}
export function mark(g: Geo, o: Thing): void {
  const { kind, w, d } = o.more as { kind: string; w: number; d: number }, r = new Rng(31 + (o.seed ?? 1) * 7), W = w / 2, D = d / 2;
  if (kind === 'fallenpost') return fallenpost(g, o);
  g.at(o.x, 0, o.y);
  if (kind === 'blood') { blot(g, 0, 0, W, D, BLOOD, 0.4, r), blot(g, W * 0.1, 0, W * 0.6, D * 0.6, BLOOD, 0.2, r, 0.05); for (let i = 0; i < 9; i++) blot(g, r.range(-W * 1.5, W * 1.5), r.range(-D * 1.6, D * 1.6), 0.13, 0.1, BLOOD, 0.4, r, 0.04, 6); }
  else if (kind === 'drag') for (let i = 0; i < 9; i++) blot(g, Math.sin(i * 0.8) * 0.14, -D + ((i + 0.5) / 9) * d, W * r.range(0.4, 0.75), d / 15, BLOOD, i % 3 ? 0.4 : 0.55, r, 0.036 + i * 0.001, 8);
  else if (kind === 'scorch') { blot(g, 0, 0, W, D, CHAR, 0.6, r), blot(g, 0, 0, W * 0.62, D * 0.62, CHAR, 0.3, r, 0.05); for (let i = 0; i < 8; i++) knob(g, r.range(-W, W) * 0.7, 0.06, r.range(-D, D) * 0.7, 0.14, 0.09, 0.12, CHAR, r, 0.2, 0.1, 3, 5); }
  else if (kind === 'puddle') { blot(g, 0, 0, W * 1.12, D * 1.15, EARTH, 0.3, r, 0.03), blot(g, 0, 0, W, D, WET, 0.6, r, 0.045); for (let i = 0; i < 3; i++) { const x = r.range(-0.5, 0.3) * W, z = r.range(-0.5, 0.5) * D; g.quad([x, 0.055, z + 0.03], [x + W * 0.5, 0.055, z + 0.03], [x + W * 0.45, 0.055, z - 0.03], [x + 0.05, 0.055, z - 0.03], WET, 0, 1, 1); } }
  else if (kind === 'straw') litter(g, 0, 0, W, D, Math.round(w * d * 11), r, HAY, 0.04);
  else if (kind === 'mound') heap(g, 0, 0, W * 1.1, 0.42, r, EARTH, 0), g.beam([-W * 0.9, 0.2, -0.1], [-W * 0.9, 1.15, -0.1], 0.13, PLANK, 0.06), g.beam([-W * 0.9 - 0.28, 0.85, -0.08], [-W * 0.9 + 0.28, 0.85, -0.08], 0.11, PLANK, 0.06);
  else if (kind === 'trample') { for (let i = 0; i < 7; i++) blot(g, r.range(-W, W) * 0.75, r.range(-D, D) * 0.75, r.range(0.7, 1.4), r.range(0.4, 0.9), EARTH, r.range(0.35, 0.6), r); for (let i = 0; i < 16; i++) { const x = r.range(-W, W) * 0.85, z = r.range(-D, D) * 0.85; g.beam([x, 0.06, z], [x + r.range(-0.5, 0.5), 0.12, z + r.range(-0.3, 0.3)], 0.06, GRASS, -0.05); } }
  else if (kind === 'planks') { const along = w > d, L = Math.max(w, d), n = Math.round(L / 0.9); for (let i = 0; i < n; i++) { const u = -L / 2 + ((i + 0.5) / n) * L; along ? g.box(u, 0.02, r.range(-0.08, 0.08), 0.82, 0.09, Math.min(w, d), PLANK, r.range(-0.16, 0.04)) : g.box(r.range(-0.06, 0.06), 0.02, u, Math.min(w, d), 0.09, 0.82, PLANK, r.range(-0.16, 0.04)); } }
  else if (kind === 'beds' || kind === 'flowers') {
    g.box(0, 0, 0, w, 0.16, d, TIMBER, 0), g.quad([-W + 0.08, 0.2, D - 0.08], [W - 0.08, 0.2, D - 0.08], [W - 0.08, 0.2, -D + 0.08], [-W + 0.08, 0.2, -D + 0.08], EARTH, 0, 0.6, 1);
    if (kind === 'flowers') for (let i = 0; i < 46; i++) { const x = r.range(-W + 0.15, W - 0.15), z = r.range(-D + 0.12, D - 0.12), h = r.range(0.45, 0.85); g.tri([x - 0.04, 0.2, z], [x + 0.04, 0.2, z], [x + r.range(-0.1, 0.1), h, z], GRASS, 0, 0.6, 1); if (i % 2) knob(g, x, h, z, 0.09, 0.07, 0.09, [RED, LINEN, HAY, MADDER][i % 4 === 1 ? 0 : (i >> 1) % 4], r, 0, 0.1, 3, 5); }
    else for (let i = 0; i < 12; i++) { const x = -W + 0.2 + i * ((w - 0.4) / 11); g.tri([x - 0.05, 0.2, 0], [x + 0.05, 0.2, 0], [x, 0.42, 0], GRASS, 0, 0.7, 1); }
  }
}
