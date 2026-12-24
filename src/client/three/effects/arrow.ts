/** An arrow, true size: head, shaft and fletching, its trail (ours long and clean, theirs short and dirty), and the puff and the quiver when it sticks. */
import { type Kit, roll } from './kit';
import type { Path } from './news';
import { AT, along, slope } from './path';
import { DUST, OURS, SHADE, THEIRS, type ArrowPaint } from './ramps';

/** Its length in tiles: three quarters of a metre, against a person of 2.2 (shared/vale/scale.ts). */
export const ARROW = 0.95;
/** How far back the two trails run. */
const LONG = 6.5, SHORT = 1.5;

/** The arrow itself, its middle at (x, y, z), pointing along (dx, up, dz). Its thin parts are never less than a drawn pixel, so it can be followed down the field. */
function body(k: Kit, x: number, y: number, z: number, dx: number, up: number, dz: number, p: ArrowPaint): void {
  const l = Math.hypot(dx, up, dz), fx = dx / l, fy = up / l, fz = dz / l, px = k.at(x, y, z), h = ARROW / 2;
  const sl = Math.hypot(fx, fz) || 1, sx = -fz / sl, sz = fx / sl, ux = -(fx * fy) / sl, uy = sl, uz = -(fz * fy) / sl;
  k.stroke(x - fx * h * 0.96, y - fy * h * 0.96, z - fz * h * 0.96, x + fx * h * 0.72, y + fy * h * 0.72, z + fz * h * 0.72, 0.022, p.shaft, 0.55);
  // The head: a leaf of steel with a rib, four flats, each its own tone.
  const w = Math.max(0.066, px * 1.9), t = w * 0.55, bx = x + fx * h * 0.7, by = y + fy * h * 0.7, bz = z + fz * h * 0.7, tx = x + fx * h * 1.06, ty = y + fy * h * 1.06, tz = z + fz * h * 1.06, mx = x + fx * h * 0.78, my = y + fy * h * 0.78, mz = z + fz * h * 0.78;
  for (const s of SIDES) {
    k.f.tri(bx, by, bz, mx + sx * w * s, my, mz + sz * w * s, tx, ty, tz, p.head[s < 0 ? 1 : 0]);
    k.f.tri(bx + ux * t, by + uy * t, bz + uz * t, mx + sx * w * s, my, mz + sz * w * s, tx, ty, tz, p.head[s < 0 ? 2 : 1]);
  }
  // Three feathers at the nock, cut back at a slant: one up (the odd one), two out to the sides.
  const q = Math.max(0.075, px * 2.2), n0 = -h * 0.98, n1 = -h * 0.55;
  vane(k, x, y, z, fx, fy, fz, ux, uy, uz, n0, n1, q, p.cock);
  vane(k, x, y, z, fx, fy, fz, sx * 0.9 - ux * 0.35, -uy * 0.35, sz * 0.9 - uz * 0.35, n0, n1, q, p.vane[0]);
  vane(k, x, y, z, fx, fy, fz, -sx * 0.9 - ux * 0.35, -uy * 0.35, -sz * 0.9 - uz * 0.35, n0, n1, q, p.vane[1]);
}
const SIDES = [-1, 1];
function vane(k: Kit, x: number, y: number, z: number, fx: number, fy: number, fz: number, ox: number, oy: number, oz: number, a: number, b: number, w: number, col: number): void {
  const c = a + (b - a) * 0.45, ax = x + fx * a, ay = y + fy * a, az = z + fz * a, bx = x + fx * b, by = y + fy * b, bz = z + fz * b, cx = x + fx * c + ox * w, cy = y + fy * c + oy * w, cz = z + fz * c + oz * w, dx = x + fx * (a - 0.05) + ox * w, dy = y + fy * (a - 0.05) + oy * w, dz = z + fz * (a - 0.05) + oz * w;
  k.f.tri(ax, ay, az, bx, by, bz, cx, cy, cz, col), k.f.tri(ax, ay, az, cx, cy, cz, dx, dy, dz, col);
}

/** The line it leaves: ours one clean stroke tapering back; theirs torn short, in soot. `since`: how long ago it stopped. */
export function trail(k: Kit, p: Path, ours: boolean, since: number, step: number): boolean {
  const all = ours ? LONG : SHORT, len = Math.min(p.flew - 0.3, all) - since * p.speed * (ours ? 0.9 : 0.5), { P, W } = k, n = ours ? 10 : 6;
  if (len <= 0.1) return false;
  along(p, p.flew);
  const px = k.at(AT.x, AT.y, AT.z), head = since ? 0 : ARROW * 0.45;
  for (let i = 0; i < n; i++) {
    const s = i / (n - 1), j = i * 3;
    along(p, p.flew - head - s * len);
    (P[j] = AT.x), (P[j + 1] = AT.y), (P[j + 2] = AT.z);
    W[i] = i === n - 1 ? 0 : ours ? Math.max(0.042, px * 1.4) * (1 - s) ** 0.6 * Math.min(1, 0.4 + s * 4) : Math.max(0.07, px * 1.6) * (0.35 + 0.9 * roll(p.seed + step, i)) * (1 - s * 0.6);
  }
  k.ribbon(n, (ours ? OURS : THEIRS).trail, ours ? 0.5 : 0);
  return true;
}

export function fly(k: Kit, p: Path, ours: boolean, step: number): void {
  trail(k, p, ours, 0, step);
  along(p, p.flew);
  body(k, AT.x, AT.y, AT.z, p.dx, slope(p, p.flew), p.dz, ours ? OURS : THEIRS);
}
/** Its shadow: a stroke on the ground right under it, as long as it is. */
export function shadow(k: Kit, p: Path): void {
  along(p, p.flew);
  const h = ARROW / 2, w = Math.max(0.045, k.at(AT.x, p.g, AT.z) * 1.4);
  k.score(AT.x - p.dx * h, AT.z - p.dz * h, AT.x + p.dx * h, AT.z + p.dz * h, p.g + 0.035, w, w * 0.6, SHADE, 135);
}

/** Stuck in what it hit: it shivers a moment about its point, and a puff goes up from there. `age`: since it stuck; `left`: how long it has. */
export function stuck(k: Kit, p: Path, ours: boolean, age: number, step: number): void {
  trail(k, p, ours, age + 0.001, step);
  along(p, p.flew);
  // (In the ground it stands up out of it, feathers high, so it is seen from behind him; in a wall it stays as it flew.)
  const down = p.flew > p.range * 0.98, q = Math.sin(age * 85) * Math.exp(-age * 7) * 0.2, up = down ? -0.95 : slope(p, p.flew), h = ARROW * 0.42, l = Math.hypot(1, up), tx = AT.x + (p.dx * h) / l, ty = down ? p.g + 0.03 : AT.y + (up * h) / l, tz = AT.z + (p.dz * h) / l;
  // (Swung about the head, which stays where it bit.)
  const dx = p.dx - p.dz * q, dz = p.dz + p.dx * q, uy = up + q * 0.5, m = Math.hypot(dx, uy, dz);
  body(k, tx - (dx * h) / m, ty - (uy * h) / m, tz - (dz * h) / m, dx, uy, dz, ours ? OURS : THEIRS);
  const st = Math.floor(age * 12);
  if (st < 4) for (let i = 0; i < 5; i++) {
    const a = (i - 2) * 0.6 + roll(p.seed, i) * 0.4, out = 0.1 + st * (0.1 + 0.05 * roll(p.seed, i + 5)), r = [0.1, 0.15, 0.12, 0.06][st];
    k.star(tx - p.dx * 0.06 + Math.sin(a) * out, Math.max(p.g + 0.05, ty + Math.cos(a) * out * 0.7), tz + 0.04, r, 4, 0.7, p.seed + i + st, DUST);
  }
}
