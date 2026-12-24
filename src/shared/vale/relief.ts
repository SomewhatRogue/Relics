/**
 * The valley's rise and fall, for the eye (docs/design/valley-look.md). The rules stay on a flat map: this lifts what is
 * drawn (shared/heights.ts reads it), so a hill hides, shows and is climbed without a rule changing. Heights sit on a
 * lattice every four tiles and run flat across each triangle between, the very triangles the ground is drawn with
 * (client/three/vale/floor.ts), so nobody's feet sink. Pure.
 */
import { gridAt, type Grid } from './grid.js';
import type { Vale } from './things.js';

export const STEP = 4;
/** `hills`: rounded, `h` tiles high, `r` across half. `flats`: ground levelled for something to stand on. `roll`: how much the open ground heaves. `grid`: built-up ground instead of all that, a town's (grid.ts). */
export interface Relief { hills: { x: number; y: number; r: number; h: number }[]; flats: { x: number; y: number; r: number }[]; roll: number; grid?: Grid }

const soft = (k: number) => k * k * (3 - 2 * k), cap = (k: number) => Math.max(0, Math.min(1, k));
function lay(v: Vale, w: number, h: number, x: number, y: number): number {
  const q = v.relief!;
  let up = q.roll * (Math.sin(x * 0.041 + 1.3) * Math.cos(y * 0.037) + 0.55 * Math.sin(x * 0.083 - y * 0.061 + 2) + 0.3 * Math.sin(y * 0.13 + x * 0.05));
  for (const o of q.hills) { const d = Math.hypot(x - o.x, y - o.y); if (d < o.r) up += o.h * soft(1 - d / o.r); }
  // Past the edges the land climbs away, so there is always a hill to end on.
  const out = Math.max(0, -x, x - w) + Math.max(0, -y) + Math.max(0, y - h) * 0.3;
  return up + 9 * soft(cap(out / 46));
}

interface Lattice { x0: number; y0: number; cols: number; z: Float32Array }
const kept = new WeakMap<Vale, Lattice>();
function lattice(v: Vale, w: number, h: number): Lattice {
  let l = kept.get(v);
  if (l) return l;
  const s = Math.ceil((v.skirt + STEP) / STEP) * STEP, cols = Math.ceil((w + s * 2) / STEP) + 1, rows = Math.ceil((h + s * 2) / STEP) + 1, z = new Float32Array(cols * rows);
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
    const x = i * STEP - s, y = j * STEP - s;
    let up = lay(v, w, h, x, y);
    for (const f of v.relief!.flats) { const d = Math.hypot(x - f.x, y - f.y); if (d < f.r + 14) up += (lay(v, w, h, f.x, f.y) - up) * soft(cap((f.r + 14 - d) / 12)); }
    z[j * cols + i] = up;
  }
  kept.set(v, (l = { x0: -s, y0: -s, cols, z }));
  return l;
}

/** The ground's height in tiles at a spot of a map `w` by `h`. */
export function reliefAt(v: Vale, w: number, h: number, x: number, y: number): number {
  if (!v.relief) return 0;
  if (v.relief.grid) return gridAt(v.relief.grid, x, y);
  const l = lattice(v, w, h), rows = l.z.length / l.cols, u = (x - l.x0) / STEP, t = (y - l.y0) / STEP, i = Math.max(0, Math.min(l.cols - 2, Math.floor(u))), j = Math.max(0, Math.min(rows - 2, Math.floor(t))), a = u - i, b = t - j;
  const z = (p: number, q: number) => l.z[(j + q) * l.cols + i + p];
  // (Split from the south west corner to the north east, as three.js splits a plane.)
  return a + b <= 1 ? z(0, 0) + (z(1, 0) - z(0, 0)) * a + (z(0, 1) - z(0, 0)) * b : z(1, 1) + (z(0, 1) - z(1, 1)) * (1 - a) + (z(1, 0) - z(1, 1)) * (1 - b);
}
