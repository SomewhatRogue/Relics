/**
 * Lowfurrow's corn beyond what grass.ts grows by the stalk (that is only near you): the standing rye as it looks from far
 * off, in the same strips, with the tall ears, thistle and oat that have seeded in it; stooks; corn hacked down and spilt.
 */
import { Rng } from '../../../../shared/rng';
import { stooks as rowOf } from '../../../../shared/vale/places/lowfurrow';
import { ROPED, STRIPS, laneX } from '../../../../shared/vale/places/lowfurrowground';
import { offRoad, type Thing } from '../../../../shared/vale/things';
import { SIZE } from '../../../../shared/vale/scale';
import type { Geo, Ramp } from '../geo';
import { ASH, GRASS, HAY, WHEAT } from '../ramps';
import { RYE, knob, litter, sheaf } from './lowfurrowkit';

const THISTLE: Ramp = [0x3a2438, 0x5a3552, 0x7d4a70, 0xa0658e, 0xc08cab];
/** The same slow swell of light over the corn as grass.ts gives it. */
const swell = (x: number, y: number) => Math.sin(x * 0.31 + Math.sin(y * 0.21) * 2) * 0.5 + Math.sin(y * 0.37 + x * 0.13 + 2) * 0.5;

/** One length of a strip (`seed`, of STRIPS), bent as the lane is: clumps in rows, broad enough to be seen a hundred tiles off and lower than the ears near to. */
export function rye(g: Geo, o: Thing): void {
  const r = new Rng(Math.round(o.x * 7 + o.y * 13)), y2 = o.y2!, H = SIZE.crop, { a, b } = STRIPS[o.seed ?? 0];
  g.at(0, 0, 0);
  // (Under it a mat of fallen straw at the shin, so the ground between the stalks is not a black gap from above.)
  for (let y = o.y + 1.2; y < y2 - 1.1; y += 0.8) for (let x = laneX(y) + a + 1.1; x < laneX(y) + b - 0.9; x += 0.9) if (offRoad(ROPED, x, y) > 1.3) { const h = r.range(0.24, 0.5), t = r.range(-0.12, 0.12); g.quad([x - 0.5, h + t, y + 0.46], [x + 0.5, h - t, y + 0.46], [x + 0.5, h + 0.1, y - 0.46], [x - 0.5, h + 0.1, y - 0.46], HAY, 0, 0.44 + r.range(-0.14, 0.16), 1); }
  for (let y = o.y + 0.3; y < y2 - 0.1; y += 0.72) for (let x0 = laneX(y) + a, x2 = laneX(y) + b, x = x0 + 0.2 + r.range(0, 0.3); x < x2 - 0.15; x += r.range(0.2, 0.36)) {
    if (offRoad(ROPED, x, y) < 1.05) continue;
    const e = Math.min(x - x0, x2 - x), z = y + r.range(-0.3, 0.3), l = swell(x * 0.5, y * 0.8) * 0.2 + r.range(-0.1, 0.1), h = H * r.range(0.84, 1.02) * (e < 0.5 ? 0.86 : 1), v = 0.5 + swell(x * 0.5, y * 0.8) * 0.14 + r.range(-0.12, 0.12), w = r.range(0.06, 0.12);
    g.tri([x - w * 0.7, 0, z], [x + w * 0.7, 0, z], [x + l, h, z], HAY, 0, v - 0.1, 1);
    g.quad([x + l - w, h * 0.7, z + 0.02], [x + l + w, h * 0.7, z + 0.02], [x + l * 1.4 + w * 0.7, h + 0.14, z + 0.03], [x + l * 1.4 - w * 0.6, h + 0.2, z + 0.03], r.next() < 0.6 ? WHEAT : RYE, 0, v + 0.1, 1);
    const pick = r.next();
    // An ear of rye over the rest, bent at the neck.
    if (pick < 0.11) { const t = H * r.range(1.2, 1.42), q = l + r.range(-0.12, 0.2); g.tri([x - 0.02, 0.3, z], [x + 0.03, 0.3, z], [x + q, t, z], RYE, 0, v, 1), g.quad([x + q - 0.05, t - 0.03, z], [x + q + 0.05, t - 0.06, z], [x + q + 0.32, t - 0.1, z + 0.05], [x + q + 0.16, t + 0.08, z + 0.05], RYE, 0, 0.72, 1); }
    else if (pick < 0.12) { const t = H * r.range(1.02, 1.3); g.tri([x - 0.05, 0, z], [x + 0.05, 0, z], [x + 0.05, t, z], ASH, 0, 0.6, 1), g.tri([x - 0.3, t * 0.55, z + 0.03], [x + 0.02, t * 0.45, z + 0.03], [x + 0.02, t * 0.7, z + 0.03], ASH, 0, 0.7, 1), g.tri([x + 0.05, t * 0.6, z + 0.03], [x + 0.36, t * 0.76, z + 0.03], [x + 0.05, t * 0.8, z + 0.03], ASH, 0, 0.5, 1), g.quad([x - 0.03, t - 0.06, z + 0.04], [x + 0.11, t - 0.06, z + 0.04], [x + 0.11, t + 0.03, z + 0.04], [x - 0.03, t + 0.03, z + 0.04], ASH, 0, 0.6, 1); for (const q of [-0.03, 0.04, 0.11]) g.tri([x + q - 0.035, t + 0.02, z + 0.05], [x + q + 0.035, t + 0.02, z + 0.05], [x + q * 1.5 - 0.02, t + 0.15, z + 0.05], THISTLE, 0, 0.62, 1); }
  }
}

/** Six sheaves leaned head to head, and what fell off them. */
export function stooks(g: Geo, o: Thing): void {
  const r = new Rng(41 + (o.seed ?? 1) * 7);
  g.at(0, 0, 0);
  rowOf(o).forEach((p, i) => {
    const t = r.range(-0.3, 0.3), c = Math.cos(t), n = Math.sin(t), at = (u: number, y: number, v: number): [number, number, number] => [p.x + (u * c + v * n) * p.s, y * p.s, p.y + (v * c - u * n) * p.s];
    for (const [u, v] of i % 4 === 2 ? [[-0.6, 0.6], [0.1, 0.66], [0.7, -0.4]] : [[-0.72, 0.62], [0, 0.7], [0.74, 0.6], [-0.7, -0.5], [0.72, -0.5]]) sheaf(g, at(u, 0, v), at(u * 0.28, 2.05, v * 0.12), r, 0.4 * p.s);
    // (One pulled over by something in a hurry.)
    if (i % 4 === 2) sheaf(g, at(1.7, 0.32, 1), at(3, 0.3, 1.5), r, 0.38);
    litter(g, p.x, p.y + 0.6, 1.5, 1, 14, r);
  });
}

/** Where the hungry have been at the corn: beaten flat and hacked, heaps dragged together. */
export function hacked(g: Geo, o: Thing): void {
  const r = new Rng(97 + (o.seed ?? 1)), w = o.x2! - o.x, h = o.y2! - o.y;
  g.at(0, 0, 0);
  for (let i = 0; i < 150; i++) {
    const x = o.x + r.next() * w, z = o.y + r.next() * h, t = 0.7 + r.range(-0.5, 0.5), l = r.range(0.7, 1.3), c = Math.cos(t) * l, s = Math.sin(t) * l;
    g.tri([x, 0.05, z], [x + 0.12, 0.05, z + 0.12], [x + c, 0.12 + r.next() * 0.22, z - s], i % 3 ? HAY : RYE, 0, r.range(0.36, 0.84), 1);
    if (i % 3 === 0) g.tri([x + 0.5, 0, z + 0.4], [x + 0.58, 0, z + 0.4], [x + 0.6 + r.range(-0.1, 0.1), r.range(0.4, 1), z + 0.4], HAY, 0, 0.5, 1);
  }
  for (const [u, v] of [[0.25, 0.3], [0.72, 0.62], [0.4, 0.86]]) { const x = o.x + u * w, z = o.y + v * h; knob(g, x, 0.2, z, 1.05, 0.6, 0.75, HAY, r, 0.24, -0.06, 4, 8); for (let i = 0; i < 26; i++) { const a = r.range(-0.4, 3.5), q = r.range(0.4, 1.1); g.tri([x + Math.cos(a) * q, 0.3, z + Math.sin(a) * q * 0.7], [x + Math.cos(a) * q + 0.12, 0.28, z + Math.sin(a) * q * 0.7 + 0.05], [x + Math.cos(a) * (q + 0.7), r.range(0.3, 1), z + Math.sin(a) * (q + 0.5) * 0.8], i % 2 ? HAY : RYE, 0, r.range(0.4, 0.86), 0.9); } }
}

/** What has been let fall between the wagon and the barn: the haul's own track, up the lane. */
export function spill(g: Geo, o: Thing): void {
  const r = new Rng(131);
  g.at(0, 0, 0);
  for (let y = o.y; y > o.y2!; y -= 1.7) litter(g, laneX(y) + Math.sin(y * 0.7) * 0.7, y, 0.9, 0.9, 5 + r.int(9), r);
  for (const [y, q] of [[668, 0.9], [655.4, -0.8], [647, 0.6]]) sheaf(g, [laneX(y) + q, 0.32, y], [laneX(y) + q + 1.1, 0.3, y - 0.5], r, 0.35);
  for (let y = o.y; y > o.y2!; y -= 2.4) for (const s of [-1, 1]) { const x = laneX(y) + s * 1.6; g.tri([x - 0.05, 0, y], [x + 0.05, 0, y], [x + r.range(-0.2, 0.2), r.range(0.4, 0.8), y], GRASS, 0, 0.6, 1); }
}
