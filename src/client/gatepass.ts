/**
 * The gate's passage, seen from the street: the dark hole under the arch, the road's cobbles running in and out of
 * sight, the two heavy iron-bound doors standing open inward, and the raised portcullis with its spiked foot showing
 * at the top of the arch. Drawn through a `Pen` (gatestone.ts) into a hole whose top follows `top(x)`. Cosmetic only.
 */
import type { Rng } from '../shared/rng';
import { stone, type Pal, type Pen } from './gatestone';

export interface Hole { x0: number; x1: number; floor: number; /** The jambs' height (where the arch springs). */ jamb: number; top(x: number): number; kx: number; ky: number; kz: number }

/** The far end, the cobbles, then the doors and the grate over them. */
export function paintPassage(p: Pen, pal: Pal, rng: Rng, h: Hole): void {
  const { x0, x1, floor } = h, fh = Math.round(Math.min(h.kz * 2.1, (floor - h.top((x0 + x1) >> 1)) * 0.38)), horizon = floor - fh;
  // The far end: dark, the nearer the lighter (the road goes on out of sight).
  for (let x = x0; x < x1; x++) {
    const t = h.top(x), span = Math.max(1, horizon - t);
    for (let k = 0; k < 3; k++) p.r(x, t + Math.floor((span * k) / 3), 1, Math.ceil(span / 3), pal.far[2 - k]);
  }
  // The road: cobbles in rows going back, the far ones in shade.
  const rows = Math.ceil(fh / (h.kz / 2));
  for (let r = 0; r < rows; r++) {
    const y = floor - Math.round((r + 1) * (h.kz / 2));
    p.r(x0, y, x1 - x0, Math.round(h.kz / 2), pal.mortar);
    for (let x = x0 + (r % 2 ? -4 : 0); x < x1; x += 10) {
      const a = Math.max(x0, x), b = Math.min(x1, x + 9), i = rng.next() < 0.88 ? 0 : 1;
      if (b - a > 1) stone(p, pal, a, y, b - a, Math.round(h.kz / 2) - 1, i);
    }
    // (The further back, the darker.)
    if (r) p.r(x0, y, x1 - x0, Math.round(h.kz / 2), `rgba(0,0,0,${Math.min(0.6, r * 0.14)})`);
  }
  // (Ruts: two darker lines down the road's middle, where the carts go.)
  for (const e of [-0.45, 0.45]) p.r(Math.round((x0 + x1) / 2 + e * (x1 - x0) * 0.5), horizon + 1, 1, fh - 1, pal.dark);
  doors(p, pal, h);
  grate(p, pal, h);
}

/** Each leaf swung in from its jamb to about 55 degrees: a slab of upright planks with two iron bands, its far edge
 *  further back (up the picture) and in toward the middle. */
function doors(p: Pen, pal: Pal, h: Hole): void {
  const lat = Math.round(1.5 * 0.57 * h.kx), back = Math.round(1.5 * 0.82 * h.kz), hd = Math.min(Math.round(2 * h.ky), h.jamb - 2);
  for (const side of [-1, 1]) {
    for (let i = 0; i < lat; i++) {
      const foot = h.floor - Math.round((i / (lat - 1)) * back), xx = side < 0 ? h.x0 + i : h.x1 - 1 - i, top = Math.max(h.top(xx) + 1, foot - hd);
      if (foot - top < 3) continue;
      const edge = i === 0 || i === lat - 1, plank = (i >> 2) % 2;
      p.r(xx, top, 1, foot - top, edge ? pal.dark : plank ? pal.wood[1] : pal.wood[2]);
      if (!edge && i % 4 === 3) p.r(xx, top, 1, foot - top, pal.wood[0]);
      for (const f of [0.28, 0.72]) {
        const by = foot - Math.round(hd * f);
        if (by > top + 1) p.r(xx, by, 1, 3, i % 5 === 2 ? pal.iron[2] : pal.iron[1]);
      }
      p.r(xx, top, 1, 1, pal.lit[0]), p.r(xx, foot - 1, 1, 1, pal.dark);
    }
    // Hinge straps at the jamb, studs along the free edge.
    for (const f of [0.28, 0.72]) p.r(side < 0 ? h.x0 : h.x1 - 3, h.floor - Math.round(hd * f), 3, 3, pal.iron[2]);
  }
}

/** The portcullis hauled up: only its iron bars' spiked feet hang below the arch, a cross bar through them. */
function grate(p: Pen, pal: Pal, h: Hole): void {
  for (let x = h.x0 + 2; x < h.x1 - 2; x += 5) {
    const t = h.top(x) + 1;
    p.r(x, t, 2, 9, pal.iron[1]), p.r(x, t, 1, 9, pal.iron[2]), p.r(x, t + 9, 2, 1, pal.iron[0]), p.r(x, t + 10, 1, 2, pal.iron[2]);
  }
  for (let x = h.x0 + 1; x < h.x1 - 1; x++) p.r(x, h.top(x) + 4, 1, 2, pal.iron[0]), p.r(x, h.top(x) + 4, 1, 1, pal.iron[2]);
}
