/**
 * Wickhold's north gatehouse, drawn (Kyle, 2026-12-08: "need the gate out of town to look like a gate"): two squat
 * stone towers with battlements either side of a round-headed arch three tiles wide, a lower curtain with its
 * wall-walk over the arch, arrow slits, the town's banner on each tower, and in the arch the road, two iron-bound doors
 * standing open inward and the portcullis raised. Both views draw it here: the 2.5D facade (three/gatehouse3d.ts,
 * the kit's 20 pixels a tile) and the flat view's back wall (world.ts, 16 a tile). The gatehouse is seven and a half tiles
 * across; the picture's foot is the ground. Open to every hero today (shared/gatefieldsquest.ts GATE_OPEN).
 */
import { Rng } from '../shared/rng';
import { GATE_HALF, GATE_REACH } from '../shared/gatehouse';
import { banner, battlement, corbels, courses, slit, stone, type Pal, type Pen } from './gatestone';
import { paintPassage } from './gatepass';

/** The gate's measures, in tiles (`H` the towers' height, `C` the curtain's, `J` the jambs', `rise` the arch's), and the
 *  pixels a tile gives across, up, and a tile of floor going back. */
export interface GateLook { kx: number; ky: number; kz: number; H: number; C: number; J: number; rise: number; mh: number; slits: number[] }
/** The 2.5D facade: a tower 5 tiles, the arch 3.1 to its crown. */
export const LOOK_3D: GateLook = { kx: 20, ky: 16, kz: 12, H: 5.0, C: 4.0, J: 2.2, rise: 0.9, mh: 0.75, slits: [1.3, 2.5] };
/** The flat view's back wall is three tiles of face and a band of coping above it: 3.5 tiles. */
export const LOOK_FLAT: GateLook = { kx: 16, ky: 16, kz: 12, H: 3.5, C: 3.4, J: 1.5, rise: 0.6, mh: 0.5, slits: [1.0] };

export const gateSize = (L: GateLook): [number, number] => [Math.round(2 * GATE_REACH * L.kx), Math.round(L.H * L.ky)];

/** Draw the gatehouse with the picture's top left at the pen's origin. */
export function paintGate(p: Pen, pal: Pal, L: GateLook, seed = 7): void {
  const rng = new Rng(seed), [W, H] = gateSize(L), gy = H, cx = W / 2, hw = Math.round(GATE_HALF * L.kx), mh = Math.round(L.mh * L.ky), mw = Math.round(L.kx / 2);
  const tw = Math.round((GATE_REACH - GATE_HALF) * L.kx), curTop = gy - Math.round(L.C * L.ky), spring = gy - Math.round(L.J * L.ky);
  const rise = Math.round(L.rise * L.ky), R = (hw * hw + rise * rise) / (2 * rise), apex = spring - rise;
  const top = (x: number) => Math.round(apex + R - Math.sqrt(Math.max(0, R * R - (x + 0.5 - cx) ** 2)));
  // The towers, and the curtain over the arch, stood behind it.
  for (const x0 of [0, W - tw]) {
    courses(p, pal, rng, x0, mh + 4, tw, gy, 8);
    p.r(x0, mh + 4, 1, gy - mh - 4, pal.lit[2]), p.r(x0 + tw - 1, mh + 4, 1, gy - mh - 4, pal.stone[0]);
    battlement(p, pal, rng, x0, tw, 0, mh, mw), corbels(p, pal, x0, mh, tw);
  }
  courses(p, pal, rng, tw, curTop + mh + 4, W - 2 * tw, gy, 8);
  battlement(p, pal, rng, tw, W - 2 * tw, curTop, mh, mw), corbels(p, pal, tw, curTop + mh, W - 2 * tw);
  // A string course where the walk lies, and the slits and banners on the towers.
  for (const x0 of [0, W - tw]) {
    p.r(x0, mh + 8, tw, 1, pal.lit[1]);
    for (const k of L.slits) slit(p, pal, x0 + (tw >> 1), gy - Math.round(k * L.ky) - 11);
    banner(p, pal, x0 + (tw >> 1) - 6, mh + 12, 12, Math.round(L.ky * 1.1));
  }
  // The arch: voussoirs round it, quoins down its sides, the dark passage in it.
  const jx0 = cx - hw, jx1 = cx + hw, n = 7;
  for (let x = jx0 - 4; x < jx1 + 4; x++) {
    const t = top(Math.min(jx1 - 1, Math.max(jx0, x)));
    if (x >= jx0 && x < jx1) {
      const i = Math.floor(((x - jx0) / (jx1 - jx0)) * n), key = i === 3;
      p.r(x, t - (key ? 6 : 4), 1, key ? 6 : 4, i % 2 ? pal.lit[1] : pal.lit[2]);
      if (i !== Math.floor(((x - 1 - jx0) / (jx1 - jx0)) * n)) p.r(x, t - 4, 1, 4, pal.mortar);
      p.r(x, t - (key ? 6 : 4), 1, 1, pal.dark);
    } else {
      for (let y = t - 4, k = 0; y < gy; y += 5 + (k % 2), k++) stone(p, pal, x < jx0 ? jx0 - 4 : jx1, y, 4, Math.min(4 + (k % 2), gy - y), k % 2 ? 1 : 2);
    }
  }
  for (let x = jx0; x < jx1; x++) p.r(x, top(x), 1, gy - top(x), pal.dark);
  paintPassage(p, pal, rng, { x0: jx0, x1: jx1, floor: gy, jamb: gy - spring, top, kx: L.kx, ky: L.ky, kz: L.kz });
  // A step of worn stone at the foot of each tower.
  for (const x0 of [0, W - tw]) p.r(x0, gy - 2, tw, 2, pal.stone[0]);
}

/** The 2.5D facade as a `cols` by `rows` canvas (alpha where the crenels are open), the kit's grade and a dark outline. */
export function gateFacade(cols: number, rows: number, pal: Pal, grade: (c: HTMLCanvasElement) => void): HTMLCanvasElement {
  const c = document.createElement('canvas'), g = c.getContext('2d')!;
  (c.width = cols), (c.height = rows);
  const pen: Pen = { r: (x, y, w, h, col) => ((g.fillStyle = col), g.fillRect(x, y, w, h)), gap: (x, y, w, h) => g.clearRect(x, y, w, h) };
  paintGate(pen, pal, LOOK_3D);
  grade(c);
  // The outline: every opaque pixel beside a clear one goes dark.
  const img = g.getImageData(0, 0, cols, rows), d = img.data, a = (x: number, y: number) => (x < 0 || y < 0 || x >= cols || y >= rows ? 0 : d[(y * cols + x) * 4 + 3]);
  const edge: number[] = [];
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) if (a(x, y) && (!a(x - 1, y) || !a(x + 1, y) || !a(x, y - 1))) edge.push((y * cols + x) * 4);
  for (const i of edge) (d[i] = 10), (d[i + 1] = 10), (d[i + 2] = 12);
  g.putImageData(img, 0, 0);
  return c;
}
