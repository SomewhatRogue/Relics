/**
 * The north gatehouse's stone, in the kit's way (docs/design/tile-redraw.md): a few shades a material, light from the
 * upper left, a dark mortar and clean outlines. One painter serves both views, so each draws through a `Pen`: the
 * 2.5D facade's canvas (kit greys, graded after) and the flat view's painting (its own purple greys). Cosmetic only.
 */
import type { Rng } from '../shared/rng';

/** A canvas to draw on and the corner to draw from; `gap` leaves a hole (clear in the facade, the void in the flat view). */
export interface Pen { r(x: number, y: number, w: number, h: number, col: string): void; gap(x: number, y: number, w: number, h: number): void }

export interface Pal {
  mortar: string; dark: string; stone: [string, string, string]; lit: [string, string, string];
  iron: [string, string, string]; wood: [string, string, string]; cloth: [string, string, string]; amber: string; far: [string, string, string];
}

/** The 2.5D facade's: neutral greys and plain browns, graded to the town's slate and timber once drawn (tilekit.ts). */
export const KIT: Pal = {
  mortar: '#141414', dark: '#0a0a0b', stone: ['#2c2c2c', '#3c3c3c', '#4f4f4f'], lit: ['#3c3c3c', '#4f4f4f', '#6b6b6b'],
  iron: ['#1c1c1e', '#36363a', '#5c5c62'], wood: ['#24180f', '#3a2a1e', '#4e3826'], cloth: ['#3a1c18', '#58281f', '#733a2a'], amber: '#e0b04a', far: ['#2b2e38', '#1c1e26', '#0e0f13'],
};
/** The flat view's, from the back wall's own purple greys (world.ts back()). */
export const FLAT: Pal = {
  mortar: '#1f1c26', dark: '#0d0b11', stone: ['#36323f', '#3b3746', '#433e50'], lit: ['#4f4a5c', '#5a5466', '#6a6478'],
  iron: ['#1e1c24', '#3a3842', '#5e5c68'], wood: ['#2a1d12', '#4a3420', '#5a4430'], cloth: ['#3a1c18', '#58281f', '#733a2a'], amber: '#e0b04a', far: ['#2e2c3a', '#1f1d29', '#100f16'],
};

/** One stone: shade `i`, lit on its top and left, its right edge a shade down. */
export function stone(p: Pen, pal: Pal, x: number, y: number, w: number, h: number, i: number): void {
  p.r(x, y, w, h, pal.stone[i]);
  p.r(x, y, w - 1, 1, pal.lit[i]);
  p.r(x, y, 1, h, pal.lit[i]);
  if (i) p.r(x + w - 1, y + 1, 1, h - 1, pal.stone[i - 1]);
}

/** Stone courses over a box: four pixels a course, blocks of eight or ten, the lowest `damp` rows the darkest shade. */
export function courses(p: Pen, pal: Pal, rng: Rng, x0: number, y0: number, w: number, y1: number, damp = 0): void {
  p.r(x0, y0, w, y1 - y0, pal.mortar);
  for (let y = y0, row = 0; y < y1; y += 4, row++) {
    for (let x = row % 2 ? -5 : 0; x < w; ) {
      const len = rng.next() < 0.5 ? 8 : 10, i = y >= y1 - damp ? 0 : 1 + (rng.next() < 0.5 ? 1 : 0), a = Math.max(0, x), b = Math.min(w, x + len - 1);
      if (b - a > 1) stone(p, pal, x0 + a, y, b - a, Math.min(3, y1 - y), i);
      x += len;
    }
  }
}

/** A battlement across a width, `mh` high from `y`: merlons `mw` wide with crenels three quarters as wide between them,
 *  stone to each side, dark-edged, the crenels left open. */
export function battlement(p: Pen, pal: Pal, rng: Rng, x0: number, w: number, y: number, mh: number, mw: number): void {
  const n = Math.max(2, Math.round((w + mw * 0.75) / (mw * 1.75))), stride = (w - mw) / (n - 1);
  p.gap(x0, y, w, mh);
  for (let k = 0; k < n; k++) {
    const x = x0 + Math.round(k * stride);
    courses(p, pal, rng, x, y, mw, y + mh);
    p.r(x, y, mw, 1, pal.lit[2]);
    p.r(x, y + 1, 1, mh - 1, pal.dark), p.r(x + mw - 1, y + 1, 1, mh - 1, pal.dark);
  }
}

/** A row of corbels under a parapet, `w` across from `x0`: the stones that carry it, a dark gap between. */
export function corbels(p: Pen, pal: Pal, x0: number, y: number, w: number): void {
  p.r(x0, y, w, 4, pal.dark);
  for (let x = x0 + 1; x < x0 + w - 4; x += 8) p.r(x, y, 6, 3, pal.stone[2]), p.r(x, y, 6, 1, pal.lit[2]), p.r(x + 5, y + 1, 1, 2, pal.stone[1]);
}

/** An arrow slit with its dressed frame, its top at (x, y). */
export function slit(p: Pen, pal: Pal, x: number, y: number): void {
  p.r(x - 3, y - 2, 7, 15, pal.stone[2]), p.r(x - 3, y - 2, 7, 1, pal.lit[2]), p.r(x - 3, y - 2, 1, 15, pal.lit[2]), p.r(x + 3, y - 1, 1, 14, pal.stone[0]);
  p.r(x - 1, y, 3, 11, pal.dark), p.r(x - 3, y + 12, 7, 1, pal.stone[0]);
}

/** A banner hung from a rod, `w` across, its tail swallowed; the Last Lantern, the town's own light, in amber on it. */
export function banner(p: Pen, pal: Pal, x: number, y: number, w: number, h: number): void {
  p.r(x - 1, y, w + 2, 2, pal.wood[2]), p.r(x - 1, y + 1, w + 2, 1, pal.wood[0]);
  p.r(x, y + 2, w, h, pal.cloth[1]), p.r(x, y + 2, 2, h, pal.cloth[2]), p.r(x + w - 2, y + 2, 2, h, pal.cloth[0]);
  const tail = Math.min(5, w >> 1);
  for (let k = 0; k < tail; k++) p.gap(x + Math.floor(w / 2) - (tail - k), y + 2 + h - tail + k, 2 * (tail - k), 1);
  const L = ['..#..', '.###.', '#@@@#', '#@@@#', '#@@@#', '.###.'], lx = x + ((w - 5) >> 1), ly = y + 5;
  L.forEach((row, j) => [...row].forEach((c, i) => c !== '.' && p.r(lx + i, ly + j, 1, 1, c === '@' ? pal.amber : pal.dark)));
}
