/** An arrow, true size: head, shaft and fletching. (How it flies and sticks: shafts.ts.) */
import type { Kit } from './kit';
import type { ArrowPaint } from './ramps';

/** Its length in tiles: three quarters of a metre, against a person of 2.2 (shared/vale/scale.ts). */
export const ARROW = 0.95;

/** The arrow itself, its middle at (x, y, z), pointing along (dx, up, dz). Its thin parts are never less than a drawn pixel, so it can be followed down the field. `size`: times its length; `broad`: times its head's width. */
export function body(k: Kit, x: number, y: number, z: number, dx: number, up: number, dz: number, p: ArrowPaint, size = 1, broad = 1): void {
  const l = Math.hypot(dx, up, dz) || 1, fx = dx / l, fy = up / l, fz = dz / l, px = k.at(x, y, z), h = (ARROW / 2) * size;
  const sl = Math.hypot(fx, fz) || 1, sx = -fz / sl, sz = fx / sl, ux = -(fx * fy) / sl, uy = sl, uz = -(fz * fy) / sl;
  k.stroke(x - fx * h * 0.96, y - fy * h * 0.96, z - fz * h * 0.96, x + fx * h * 0.72, y + fy * h * 0.72, z + fz * h * 0.72, 0.022 * broad, p.shaft, 0.55);
  // The head: a leaf of steel with a rib, four flats, each its own tone.
  const w = Math.max(0.066 * broad, px * 1.9), t = w * 0.55, bx = x + fx * h * 0.7, by = y + fy * h * 0.7, bz = z + fz * h * 0.7, tx = x + fx * h * 1.06, ty = y + fy * h * 1.06, tz = z + fz * h * 1.06, mx = x + fx * h * 0.78, my = y + fy * h * 0.78, mz = z + fz * h * 0.78;
  for (const s of SIDES) {
    k.f.tri(bx, by, bz, mx + sx * w * s, my, mz + sz * w * s, tx, ty, tz, p.head[s < 0 ? 1 : 0]);
    k.f.tri(bx + ux * t, by + uy * t, bz + uz * t, mx + sx * w * s, my, mz + sz * w * s, tx, ty, tz, p.head[s < 0 ? 2 : 1]);
  }
  // Three feathers at the nock, cut back at a slant: one up (the odd one), two out to the sides.
  const q = Math.max(0.075 * broad, px * 2.2), n0 = -h * 0.98, n1 = -h * 0.55;
  vane(k, x, y, z, fx, fy, fz, ux, uy, uz, n0, n1, q, p.cock);
  vane(k, x, y, z, fx, fy, fz, sx * 0.9 - ux * 0.35, -uy * 0.35, sz * 0.9 - uz * 0.35, n0, n1, q, p.vane[0]);
  vane(k, x, y, z, fx, fy, fz, -sx * 0.9 - ux * 0.35, -uy * 0.35, -sz * 0.9 - uz * 0.35, n0, n1, q, p.vane[1]);
}
const SIDES = [-1, 1];
function vane(k: Kit, x: number, y: number, z: number, fx: number, fy: number, fz: number, ox: number, oy: number, oz: number, a: number, b: number, w: number, col: number): void {
  const c = a + (b - a) * 0.45, ax = x + fx * a, ay = y + fy * a, az = z + fz * a, bx = x + fx * b, by = y + fy * b, bz = z + fz * b, cx = x + fx * c + ox * w, cy = y + fy * c + oy * w, cz = z + fz * c + oz * w, dx = x + fx * (a - 0.05) + ox * w, dy = y + fy * (a - 0.05) + oy * w, dz = z + fz * (a - 0.05) + oz * w;
  k.f.tri(ax, ay, az, bx, by, bz, cx, cy, cz, col), k.f.tri(ax, ay, az, cx, cy, cz, dx, dy, dz, col);
}
