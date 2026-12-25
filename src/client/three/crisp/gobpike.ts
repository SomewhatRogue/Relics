/** The lunger's gear: a spear longer than a man, its leaf of iron filed bright, a bloody rag under it; a crest of black spines raked back off its skull. */
import type { Bones } from './gobarms';
import { cut, horn, loft, thorn, type Part } from './kit';
import { CLOAK, HAIR, HIDE, IRON, PALE, RUST, WOOD } from './paint';

/** Its butt behind the right fist, the root of its head and its point ahead of it. */
export const BUTT = 0.55, NECK = -0.98, POINT = -1.36;
/** (`tail`: a horse's pale tail under the head in place of the bloody rag, the runner's: gobhorse.ts.) */
export function pike(w: Part, tail = false): void {
  loft(w, WOOD, [[BUTT, 0.018, 0.018], [0, 0.023, 0.023], [NECK, 0.019, 0.019]], { seg: 6 });
  for (const y of [0.05, -0.36]) loft(w, HIDE, [[y + 0.07, 0.027, 0.027], [y - 0.07, 0.027, 0.027]], { seg: 6, open: true });
  horn(w, RUST, 0.026, 0.1, [0, BUTT - 0.01, 0], [0, 0, 0], 0, 5);
  loft(w, IRON, [[NECK + 0.06, 0.03, 0.03], [NECK - 0.03, 0.024, 0.024]], { seg: 6 });
  // The leaf: dark down its middle, bright along both edges, two hooks turned back at its root; two leaves crossed, so it is never edge on.
  for (const a of [0, Math.PI / 2]) {
    const k = a ? 0.6 : 1;
    cut(w, PALE, [[0, POINT], [0.055 * k, NECK - 0.2], [0.07 * k, NECK - 0.1], [0.03, NECK - 0.03], [0.1 * k, NECK + 0.06], [0.025, NECK], [-0.025, NECK], [-0.1 * k, NECK + 0.06], [-0.03, NECK - 0.03], [-0.07 * k, NECK - 0.1], [-0.055 * k, NECK - 0.2]], 0.014, [0, 0, 0], [0, a, 0]);
    cut(w, IRON, [[0, POINT + 0.09], [0.026 * k, NECK - 0.17], [0.03 * k, NECK - 0.05], [-0.03 * k, NECK - 0.05], [-0.026 * k, NECK - 0.17]], 0.026, [0, 0, 0], [0, a, 0]);
  }
  if (tail) for (const [a, l] of [[0, 0.34], [1.3, 0.26], [2.5, 0.31], [3.8, 0.28], [5, 0.33]]) thorn(w, PALE, 0.026, l, [Math.sin(a) * 0.02, NECK + 0.09, Math.cos(a) * 0.02], [Math.cos(a) * 0.35, 0, -Math.sin(a) * 0.35], 0.03);
  else for (const [x, z, l] of [[0.03, 0, 0.24], [-0.02, 0.02, 0.18], [0, -0.03, 0.2]]) cut(w, CLOAK, [[-0.03, 0], [0.03, 0], [0.02, l * 0.6], [0.0, l], [-0.022, l * 0.7]], 0.01, [x, NECK + 0.07, z], [0, x * 30, 0]);
}

export function lunger(g: Bones): void {
  pike(g.kn);
  for (const [y, z, l, a] of [[0.17, 0.09, 0.17, -0.25], [0.19, 0.03, 0.23, -0.55], [0.185, -0.03, 0.27, -0.85], [0.16, -0.08, 0.27, -1.15], [0.11, -0.12, 0.22, -1.5]]) thorn(g.hd, HAIR, 0.036, l, [0, y - 0.015, z], [a, 0, 0], -0.05, 5);
  // A spike of iron on the other shoulder.
  loft(g.uaL, IRON, [[0.05, 0.03, 0.035], [0.0, 0.062, 0.062], [-0.05, 0.06, 0.06]], { seg: 7 });
  thorn(g.uaL, RUST, 0.024, 0.13, [0.04, 0.02, 0], [0, 0, -1.0]);
}
