/**
 * The shield line's own: each carries a length of palisade, sharpened stakes lashed to two rails, higher at its sides than in the
 * middle so its eyes are in the gap; daubed across with lime, so a line of them is one white bar under a row of teeth. An iron pot on its head.
 */
import type { Bones } from './gobarms';
import { hatchet } from './gobboard';
import { blob, cut, loft, thorn, type Part } from './kit';
import { HIDE, IRON, LIME, PLANK, RAG, RUST, WOOD } from './paint';

function stakes(p: Part): void {
  const W = 0.148;
  for (const [i, top, foot, k] of [[-2, 0.58, -0.45, 0], [-1, 0.43, -0.48, 1], [0, 0.27, -0.46, 0], [1, 0.45, -0.49, 1], [2, 0.62, -0.44, 0]] as const) {
    const x = i * W, h = W / 2 - 0.004, z = k ? 0.05 : 0.066;
    // (A stake: round enough to catch the light down one side, hewn to a point, the cut wood pale.)
    loft(p, k ? PLANK : WOOD, [[foot, h * 0.94, 0.036, x, z], [top - 0.17, h, 0.04, x, z]], { seg: 6, open: true });
    loft(p, LIME, [[top - 0.18, h * 0.98, 0.04, x, z], [top - 0.1, h * 0.62, 0.03, x, z], [top, 0.004, 0.004, x, z]], { seg: 5, open: true });
    // The lime, slapped on a stake at a time.
    const a = 0.14 + (i % 2 ? 0.03 : -0.01), b = -0.05 - (i === 2 ? 0.05 : i === -1 ? 0.035 : 0);
    cut(p, LIME, [[x - h, a], [x - h * 0.2, a + 0.03], [x + h, a - 0.012], [x + h, b], [x + h * 0.3, b - 0.05], [x - h * 0.2, b + 0.012], [x - h, b - 0.02]], 0.012, [0, 0, z + 0.038]);
  }
  for (const y of [0.2, -0.25]) {
    loft(p, PLANK, [[-0.37, 0.026, 0.024], [0.37, 0.026, 0.024]], { at: [0, y, 0.115], rot: [0, 0, Math.PI / 2], seg: 5 });
    for (const x of [-0.22, 0.0, 0.22]) loft(p, RAG, [[-0.02, 0.036, 0.034], [0.02, 0.036, 0.034]], { at: [x, y, 0.112], rot: [0, 0, Math.PI / 2], seg: 5, open: true });
  }
  // A boss of iron with a spike in it, for whoever leans on the line.
  blob(p, IRON, [0.07, 0.07, 0.04], [0, 0.03, 0.115], [0, 0, 0], undefined, false, 8, 5), thorn(p, RUST, 0.026, 0.13, [0, 0.03, 0.14], [Math.PI / 2, 0, 0], 0, 5);
  loft(p, HIDE, [[0.12, 0.05, 0.02], [0, 0.056, 0.03], [-0.12, 0.05, 0.02]], { at: [0, 0, 0], rot: [0, 0, Math.PI / 2], seg: 6 });
}

export function rank(g: Bones): void {
  stakes(g.bd), hatchet(g.kn);
  // The pot, dented, a rim to it, and one spike.
  blob(g.hd, IRON, [0.165, 0.125, 0.185], [0, 0.1, 0.0], [0, 0, 0], (v) => { if (v.y < 0.05) v.y = 0.05; if (v.x < -0.3 && v.y > 0.35) v.x += 0.14; }, false, 10, 7);
  loft(g.hd, RUST, [[0.122, 0.185, 0.206], [0.1, 0.188, 0.21]], { seg: 11, open: true });
  thorn(g.hd, RUST, 0.03, 0.12, [0, 0.21, -0.01], [-0.15, 0, 0], 0, 5);
}
