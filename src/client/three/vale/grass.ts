/** What grows out of the ground: grass by the blade, in tufts, taller where nobody treads; the standing wheat; a few flowers. Built a piece at a time and drawn only near your hero. */
import type { GameMap } from '../../../shared/arena';
import { Rng } from '../../../shared/rng';
import { COTTAGE, inField, type Vale } from '../../../shared/vale/things';
import { cornIn, longGrassIn, lushAt as roll, nearBox, roadAt } from '../../../shared/vale/cover';
import { SIZE } from '../../../shared/vale/scale';
import { Geo, type Ramp } from './geo';
import { GRASS, HAY, PETAL, WHEAT } from './ramps';

const DRY: Ramp = [0x2b2a17, 0x474223, 0x676033, 0x8b8144, 0xb0a35c];
const PALE: Ramp = [0x6a6a58, 0x8b8b74, 0xa9a88e, 0xc6c4a8, 0xe2dfc4];

/** One tuft of long grass, to a goblin's chest: broad blades bent over at the top, and a seed head standing out of them. `k`: how tall, a share. */
function rank(g: Geo, r: Rng, x: number, y: number, k: number): void {
  for (let j = 0, n = 5 + r.int(3); j < n; j++) {
    const a = r.range(-1, 1), h = SIZE.long * k * r.range(0.72, 1.06), w = r.range(0.05, 0.085), bx = x + a * 0.2, bz = y + r.range(-0.18, 0.18), l = a * 0.3 + r.range(-0.08, 0.08), v = 0.34 + r.range(0, 0.34), ramp = j % 3 ? GRASS : DRY;
    g.quad([bx - w, 0, bz], [bx + w, 0, bz], [bx + l * 0.5 + w * 0.8, h * 0.62, bz], [bx + l * 0.5 - w * 0.8, h * 0.62, bz], ramp, 0, v - 0.08, 1);
    g.tri([bx + l * 0.5 - w * 0.8, h * 0.62, bz], [bx + l * 0.5 + w * 0.8, h * 0.62, bz], [bx + l * 1.5, h, bz + 0.06], ramp, 0, v + 0.1, 1);
  }
  if (r.next() < 0.5) { const h = SIZE.long * k * r.range(1.05, 1.25), l = r.range(-0.14, 0.14); g.tri([x - 0.02, 0.3, y], [x + 0.03, 0.3, y], [x + l, h, y], DRY, 0, 0.5, 1), g.quad([x + l - 0.045, h - 0.16, y + 0.01], [x + l + 0.045, h - 0.16, y + 0.01], [x + l * 1.4 + 0.02, h + 0.12, y + 0.02], [x + l * 1.4 - 0.02, h + 0.12, y + 0.02], PALE, 0, 0.42 + r.range(0, 0.2), 1); }
}

/** Everything growing on the box (x0, y0) to (x1, y1), stood on ground `up` high. */
export function growBox(m: GameMap, all: Vale, x0: number, y0: number, x1: number, y1: number, up: (x: number, z: number) => number): Geo {
  const v = nearBox(all, x0, y0, x1, y1);
  const g = new Geo(), r = new Rng(Math.round(x0 * 31 + y0 * 17) + 7), crops = v.fields.filter((f) => f.mat === 'crop'), bare = v.fields.filter((f) => f.mat !== 'crop'), homes = v.things.filter((o) => o.k === 'cottage' || o.k === 'fire');
  const feet = v.things.filter((o) => o.x2 === undefined && o.k !== 'bush' && o.x > x0 - 4 && o.x < x1 + 4 && o.y > y0 - 4 && o.y < y1 + 4);
  for (let i = 0, n = Math.round((x1 - x0) * (y1 - y0) * 3.1); i < n; i++) {
    const x = r.range(x0, x1), y = r.range(y0, y1);
    if (homes.some((o) => Math.abs(x - o.x) < COTTAGE.w / 2 + 0.6 && Math.abs(y - o.y) < COTTAGE.d / 2 + 0.9 && o.k === 'cottage') || crops.some((f) => inField(f, x, y) > -0.1)) continue;
    const road = roadAt(v, x, y), worn = Math.max(...bare.map((f) => inField(f, x, y)), -9);
    if (road > -0.05 || (worn > 0.1 && r.next() > 0.05)) continue;
    const at = feet.reduce((q, o) => Math.min(q, Math.hypot(o.x - x, o.y - y)), 9), lush = roll(x, y), tall = (road > -0.8 ? 1.15 : 1) * (at < 2.4 ? 1.7 : 1) * (lush > 0.45 ? 1.75 : lush > 0.1 ? 1.15 : 0.8), long = longGrassIn(v, x, y, road), dry = roll(x * 0.6 + 40, y * 0.6) > 0.35;
    // A tuft: a handful of blades from one foot, leaning out.
    // (Long grass, where a crouched body is hidden (shared/vale/cover.ts): gone to seed, shorter at its edge.)
    if (long > 0) { rank(g, r, x, y, Math.min(1, 0.55 + long * 0.7)); continue; }
    const k = 3 + r.int(lush > 0.1 ? 4 : 2), ramp = dry ? DRY : GRASS;
    for (let j = 0; j < k; j++) {
      const a = r.range(-1, 1), h = SIZE.grass * tall * r.range(0.7, 1.35), w = r.range(0.035, 0.06), bx = x + a * 0.12, bz = y + r.range(-0.1, 0.1);
      g.tri([bx - w, 0, bz], [bx + w, 0, bz], [bx + a * h * 0.55, h, bz + r.range(-0.05, 0.12)], ramp, 0, 0.36 + r.range(0, 0.36) + (h > 0.6 ? 0.1 : 0), 1);
    }
    if (lush > 0.55 && r.next() < 0.06) { const h = r.range(0.5, 0.8), pr = r.next() < 0.5 ? PETAL : PALE; g.tri([x - 0.02, 0, y], [x + 0.02, 0, y], [x, h, y], GRASS, 0, 0.5, 1), g.quad([x - 0.07, h - 0.05, y + 0.02], [x + 0.07, h - 0.05, y + 0.02], [x + 0.07, h + 0.08, y + 0.02], [x - 0.07, h + 0.08, y + 0.02], pr, 0, 0.8, 1); }
  }
  // Wheat, in rows across, chest high to a goblin; thinner at the edge.
  for (const f of crops) {
    const a = Math.max(f.x, x0), b = Math.min(f.x + f.w, x1), c = Math.max(f.y, y0), d = Math.min(f.y + f.h, y1);
    if (a >= b || c >= d) continue;
    for (let y = Math.ceil(c / 0.34) * 0.34; y < d; y += 0.34) for (let x = a; x < b; x += r.range(0.09, 0.19)) {
      const e = inField(f, x, y);
      if (cornIn(v, x, y) <= 0 || (e < 0.5 && r.next() < 0.5)) continue;
      const lay = roll(x * 0.5, y * 0.8), h = SIZE.crop * r.range(0.86, 1.1), l = lay * 0.16 + r.range(-0.07, 0.07), z = y + r.range(-0.09, 0.09), v0 = 0.44 + lay * 0.13 + r.range(-0.1, 0.12);
      g.tri([x - 0.025, 0, z], [x + 0.025, 0, z], [x + l, h, z], HAY, 0, v0 - 0.12, 1);
      g.quad([x + l - 0.05, h - 0.12, z + 0.01], [x + l + 0.05, h - 0.12, z + 0.01], [x + l * 1.5 + 0.03, h + 0.24, z + 0.02], [x + l * 1.5 - 0.03, h + 0.24, z + 0.02], WHEAT, 0, v0 + 0.16, 1);
    }
  }
  void m;
  g.drape(0, up);
  return g;
}
