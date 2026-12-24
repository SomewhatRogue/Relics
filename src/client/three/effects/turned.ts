/**
 * Solid things for the effects, as a lathe or a whittler makes them: rings along a line, so many sides, each facet a tone
 * by how it faces the light. A thing's own axes are found once (`face`), then its parts are cut along them.
 */
import { facing, toneAt } from '../vale/geo';
import { EDGED } from './facets';
import type { Kit } from './kit';
import type { Tones } from './ramps';

/** The thing's axes: f the way it points, s level across it (then turned about f), u the third. */
export const A = { fx: 0, fy: 0, fz: 1, sx: 1, sy: 0, sz: 0, ux: 0, uy: 1, uz: 0 };
export function face(dx: number, dy: number, dz: number, roll = 0): void {
  const l = Math.hypot(dx, dy, dz) || 1, fx = dx / l, fy = dy / l, fz = dz / l, h = Math.hypot(fx, fz), sx = h > 1e-3 ? -fz / h : 1, sz = h > 1e-3 ? fx / h : 0;
  const ux = -sz * fy, uy = sz * fx - sx * fz, uz = sx * fy, c = Math.cos(roll), q = Math.sin(roll);
  (A.fx = fx), (A.fy = fy), (A.fz = fz);
  (A.sx = sx * c + ux * q), (A.sy = uy * q), (A.sz = sz * c + uz * q);
  (A.ux = ux * c - sx * q), (A.uy = uy * c), (A.uz = uz * c - sz * q);
}
/** Turned end over end by `a`, about its level side: what a thrown knife does. */
export function tip(dx: number, dy: number, dz: number, a: number, roll = 0): void {
  face(dx, dy, dz);
  const c = Math.cos(a), q = Math.sin(a), { fx, fy, fz, ux, uy, uz, sx, sy, sz } = A, X = fx * c - ux * q, Y = fy * c - uy * q, Z = fz * c - uz * q, ax = ux * c + fx * q, ay = uy * c + fy * q, az = uz * c + fz * q, d = Math.cos(roll), e = Math.sin(roll);
  (A.fx = X), (A.fy = Y), (A.fz = Z), (A.sx = sx * d + ax * e), (A.sy = sy * d + ay * e), (A.sz = sz * d + az * e), (A.ux = ax * d - sx * e), (A.uy = ay * d - sy * e), (A.uz = az * d - sz * e);
}

/** How lit a thing is at the least: ours are always to be seen. */
const LEAST = 0.62;
/**
 * A part along the thing, about (x, y, z): `prof` is how far along and how thick, over and over. `flat`: its thickness the
 * other way (a blade). `least`: never thinner than this many pixels. `edge`: it takes the world's dark outline.
 */
export function turned(k: Kit, x: number, y: number, z: number, prof: readonly number[], sides: number, ramp: Tones, flat = 1, least = 0.5, edge = false, size = 1): void {
  const { fx, fy, fz, sx, sy, sz, ux, uy, uz } = A, px = k.at(x, y, z) * least, { ex, ey, ez } = k, m = prof.length / 2;
  for (let j = 0; j < sides; j++) {
    const g = ((j + 0.5) / sides) * Math.PI * 2, h = g + (Math.PI * 2) / sides, mid = (g + h) / 2, cg = Math.cos(g), sg = Math.sin(g), ch = Math.cos(h), sh = Math.sin(h), cm = Math.cos(mid), sm = Math.sin(mid) / flat;
    for (let i = 0; i + 1 < m; i++) {
      const a = prof[i * 2] * size, b = prof[i * 2 + 2] * size, ra = prof[i * 2 + 1] * size, rb = prof[i * 2 + 3] * size, p = ra ? Math.max(ra, px) : 0, q = rb ? Math.max(rb, px) : 0, slope = (ra - rb) / Math.max(1e-3, b - a);
      let nx = sx * cm + ux * sm + fx * slope, ny = sy * cm + uy * sm + fy * slope, nz = sz * cm + uz * sm + fz * slope;
      if (nx * ex + ny * ey + nz * ez <= 0) continue;
      const l = Math.hypot(nx, ny, nz) || 1;
      (nx /= l), (ny /= l), (nz /= l);
      const col = k.shade(ramp[Math.min(ramp.length - 1, toneAt(facing(nx, ny, nz)))], LEAST), a8 = edge ? EDGED : 255, pf = Math.max(p * flat, p ? px * 0.7 : 0), qf = Math.max(q * flat, q ? px * 0.7 : 0);
      const ax = x + fx * a, ay = y + fy * a, az = z + fz * a, bx = x + fx * b, by = y + fy * b, bz = z + fz * b;
      const x0 = ax + sx * cg * p + ux * sg * pf, y0 = ay + sy * cg * p + uy * sg * pf, z0 = az + sz * cg * p + uz * sg * pf, x1 = ax + sx * ch * p + ux * sh * pf, y1 = ay + sy * ch * p + uy * sh * pf, z1 = az + sz * ch * p + uz * sh * pf;
      const x2 = bx + sx * cg * q + ux * sg * qf, y2 = by + sy * cg * q + uy * sg * qf, z2 = bz + sz * cg * q + uz * sg * qf, x3 = bx + sx * ch * q + ux * sh * qf, y3 = by + sy * ch * q + uy * sh * qf, z3 = bz + sz * ch * q + uz * sh * qf;
      if (p) k.f.tri(x0, y0, z0, x1, y1, z1, x3, y3, z3, col, a8);
      if (q) k.f.tri(x0, y0, z0, x3, y3, z3, x2, y2, z2, col, a8);
    }
  }
}
/** A flat leaf on the thing (a feather, a guard, a rag): from `a` to `b` along it, `w` out the way (o, v) of its s and u. */
export function leaf(k: Kit, x: number, y: number, z: number, a: number, b: number, w: number, o: number, v: number, col: number, back = 0.05): void {
  const { fx, fy, fz } = A, ox = A.sx * o + A.ux * v, oy = A.sy * o + A.uy * v, oz = A.sz * o + A.uz * v, c = a + (b - a) * 0.45, d = a - back, t = k.shade(col, LEAST);
  const ax = x + fx * a, ay = y + fy * a, az = z + fz * a, cx = x + fx * c + ox * w, cy = y + fy * c + oy * w, cz = z + fz * c + oz * w;
  k.f.tri(ax, ay, az, x + fx * b, y + fy * b, z + fz * b, cx, cy, cz, t), k.f.tri(ax, ay, az, cx, cy, cz, x + fx * d + ox * w, y + fy * d + oy * w, z + fz * d + oz * w, t);
}
