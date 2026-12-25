/** The sapper: a miner's pick as wide as his ears, a pot on his head with a candle stuck to the brim, a keg of powder and a coil of fuse on his back; grey with dust. */
import type { Bones } from './gobarms';
import { flame } from './gobfire';
import { blob, cut, loft, thorn } from './kit';
import { CORD, HIDE, IRON, LIME, PALE, PLANK, RUST, STONE, WOOD } from './paint';

/** Where the candle's flame stands on the head. */
export const WICK: [number, number, number] = [0, 0.33, 0.15];
export function sapper(g: Bones): void {
  const w = g.kn;
  loft(w, WOOD, [[0.24, 0.021, 0.021], [-0.62, 0.024, 0.024]], { seg: 6 }), loft(w, HIDE, [[0.05, 0.029, 0.029], [-0.08, 0.029, 0.029]], { seg: 6, open: true });
  // The head: two curved points, one a beak, one a blade, filed bright at the ends.
  cut(w, IRON, [[-0.05, -0.54], [0.05, -0.54], [0.2, -0.57], [0.33, -0.66], [0.2, -0.635], [0.05, -0.64], [-0.05, -0.64], [-0.2, -0.625], [-0.32, -0.6], [-0.2, -0.55]], 0.05, [0, 0, 0], [0, -Math.PI / 2, 0], 0.006);
  cut(w, PALE, [[0.2, -0.575], [0.4, -0.72], [0.2, -0.632]], 0.04, [0, 0, 0], [0, -Math.PI / 2, 0]), cut(w, PALE, [[-0.2, -0.553], [-0.36, -0.57], [-0.36, -0.62], [-0.2, -0.622]], 0.03, [0, 0, 0], [0, -Math.PI / 2, 0]);
  // The pot and the candle.
  blob(g.hd, IRON, [0.17, 0.12, 0.19], [0, 0.1, 0.0], [0, 0, 0], (v) => { if (v.y < 0.05) v.y = 0.05; }, false, 10, 6);
  loft(g.hd, RUST, [[0.105, 0.21, 0.232], [0.122, 0.206, 0.228]], { seg: 11 });
  loft(g.hd, LIME, [[0.12, 0.04, 0.04, 0, 0.15], [0.15, 0.03, 0.03, 0, 0.15], [0.27, 0.027, 0.027, 0, 0.15]], { seg: 6 });
  flame(g.fl, 0.17);
  // The keg, slung low and crosswise; fuse in a coil over it.
  const c = g.sk, o = { at: [0, 0.06, -0.24] as [number, number, number], rot: [0, 0, Math.PI / 2] as [number, number, number], seg: 9 };
  loft(c, PLANK, [[-0.2, 0.1, 0.1], [0, 0.128, 0.128], [0.2, 0.1, 0.1]], o);
  for (const y of [-0.15, 0.13]) loft(c, IRON, [[y, 0.114, 0.114], [y + 0.028, 0.115, 0.115]], { ...o, open: true });
  for (const y of [0.24, 0.27, 0.3]) loft(c, CORD, [[y, 0.12, 0.1, 0.02, -0.17], [y + 0.02, 0.128, 0.108, 0.02, -0.17]], { seg: 9, open: true });
  // Dust.
  for (const s of [1, -1]) blob(s > 0 ? g.uaL : g.uaR, STONE, [0.057, 0.03, 0.057], [0, 0.026, 0], [0, 0, 0], undefined, false, 6, 4);
  thorn(g.ch, STONE, 0.03, 0.05, [0, 0.33, -0.1], [-1.4, 0, 0]);
}
