/**
 * The brute: the same goblin with slabs of muscle on it (its bones made broad, crispgobbody.ts), a small head sunk between iron
 * shoulders, and a maul: a gatepost with a block of dressed stone chained to the end of it, the one pale thing on it.
 */
import type { Bones } from './gobarms';
import { blob, cut, horn, loft, thorn, type Part } from './kit';
import { BONE, HIDE, IRON, RUST, STONE, WOOD } from './paint';

/** How broad each bone is against the bare goblin's: x, y (along it), z. */
export const BRUTE: Record<string, [number, number, number]> = {
  pel: [1.45, 1.05, 1.4], ch: [1.6, 1.06, 1.5], uaR: [1.95, 1, 1.95], uaL: [1.95, 1, 1.95], faR: [1.8, 1, 1.75], faL: [1.8, 1, 1.75], haR: [1.5, 1.35, 1.5], haL: [1.5, 1.35, 1.5],
  thR: [1.65, 1, 1.6], thL: [1.65, 1, 1.6], snR: [1.5, 1, 1.5], snL: [1.5, 1, 1.5], ftR: [1.45, 1.2, 1.15], ftL: [1.45, 1.2, 1.15], hd: [1.0, 1.0, 1.0],
};

export function maul(w: Part): void {
  loft(w, WOOD, [[0.42, 0.026, 0.026], [0, 0.031, 0.031], [-0.6, 0.036, 0.036]], { seg: 6 });
  loft(w, HIDE, [[0.34, 0.034, 0.034], [-0.08, 0.037, 0.037]], { seg: 6, open: true });
  horn(w, IRON, 0.04, 0.05, [0, 0.4, 0], [0, 0, 0], 0, 5);
  // The block, one corner gone; iron round it both ways; nails.
  cut(w, STONE, [[-0.19, -0.58], [0.15, -0.58], [0.2, -0.63], [0.2, -0.82], [0.14, -0.88], [-0.15, -0.88], [-0.2, -0.84], [-0.2, -0.6]], 0.25, [0, 0, 0], [0, Math.PI / 2, 0], 0.012);
  loft(w, IRON, [[-0.66, 0.154, 0.216, 0, 0, 9], [-0.72, 0.154, 0.216, 0, 0, 9]], { seg: 12, open: true });
  cut(w, IRON, [[-0.035, -0.55], [0.035, -0.55], [0.035, -0.905], [-0.035, -0.905]], 0.292, [0, 0, 0], [0, Math.PI / 2, 0]);
  for (const s of [1, -1]) thorn(w, RUST, 0.03, 0.1, [0, -0.69, s * 0.21], [s * Math.PI / 2, 0, 0]);
}

export function brute(g: Bones): void {
  maul(g.kn);
  // Iron on its shoulders, in two laps, a spur on each; a slab of it on its belly, hung by the strap; tusks up out of the jaw.
  for (const [U, s] of [[g.uaR, -1], [g.uaL, 1]] as const) {
    blob(U, IRON, [0.066, 0.06, 0.066], [s * 0.006, 0.0, 0], [0, 0, 0], (v) => { if (v.y < -0.35) v.y = -0.35; }, false, 8, 6);
    loft(U, RUST, [[-0.03, 0.062, 0.062], [-0.09, 0.058, 0.06]], { seg: 8, open: true });
    thorn(U, IRON, 0.026, 0.1, [s * 0.035, 0.035, 0], [0, 0, -s * 0.7]);
  }
  cut(g.ch, IRON, [[-0.09, 0.17], [0.09, 0.17], [0.1, 0.07], [0.05, 0.0], [-0.05, 0.0], [-0.1, 0.07]], 0.016, [0, 0.03, 0.118], [0.08, 0, 0], 0.004);
  for (const s of [1, -1]) thorn(g.jw, BONE, 0.026, 0.13, [s * 0.075, -0.02, 0.13], [0.25, 0, -s * 0.25], 0.02, 5);
}
