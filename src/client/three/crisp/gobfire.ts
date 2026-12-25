/** The torch carrier: a club of a torch, pitch and rag, burning in flat tongues; a bundle of brands across his back, a sooty hood, his arms black to the elbow. And flames as the other sorts have them (a sapper's candle). */
import type { Bones } from './gobarms';
import { blob, cut, loft, thorn, type Part } from './kit';
import { CHARRED, CLOTH, EMBER, FLAME, HIDE, HOT, IRON, PALE, RAG, WOOD } from './paint';

/** Where a torch's fire stands on it. */
export const TORCH_TOP = -0.56;
/** A flame `s` high, its foot at the bone's own middle: three tongues one in another, crossed, so it has no edge on. */
export function flame(p: Part, s: number): void {
  for (const a of [0, Math.PI / 2]) for (const [r, w, h, d] of [[FLAME, 1, 1, 0.012], [EMBER, 0.68, 0.72, 0.026], [HOT, 0.38, 0.44, 0.04]] as const) {
    const pts: [number, number][] = [[-0.2, 0.05], [-0.26, 0.26], [-0.17, 0.44], [-0.2, 0.68], [-0.05, 0.54], [0.02, 1], [0.12, 0.58], [0.21, 0.76], [0.19, 0.42], [0.26, 0.24], [0.16, 0.03], [0, -0.06]];
    cut(p, r, pts.map(([x, y]) => [x * s * w, y * s * h]), d, [0, 0, 0], [0, a, 0]);
  }
}

export function torcher(g: Bones): void {
  const w = g.kn;
  loft(w, WOOD, [[0.16, 0.022, 0.022], [-0.4, 0.026, 0.026]], { seg: 6 });
  loft(w, RAG, [[-0.36, 0.034, 0.034], [-0.42, 0.062, 0.062], [-0.54, 0.07, 0.07], [-0.6, 0.04, 0.04]], { seg: 7 });
  for (const y of [-0.41, -0.52]) loft(w, IRON, [[y, 0.068, 0.068], [y - 0.022, 0.071, 0.071]], { seg: 7, open: true });
  flame(g.fl, 0.44);
  // The brands on his back, tied, their ends dipped in tallow.
  const b = g.sk;
  for (const [x, y, r] of [[-0.05, 0.0, 0.9], [0.02, 0.03, 1.02], [0.0, -0.05, 0.8], [0.05, 0.06, 0.95]] as const) {
    const o = { at: [x, 0.2 + y, -0.19 - Math.abs(x)] as [number, number, number], rot: [0, 0, r] as [number, number, number], seg: 5 };
    loft(b, WOOD, [[-0.42, 0.02, 0.02], [0.36, 0.022, 0.022]], o), loft(b, PALE, [[0.32, 0.036, 0.036], [0.44, 0.04, 0.04], [0.48, 0.015, 0.015]], o);
  }
  loft(b, HIDE, [[-0.05, 0.085, 0.07], [0.05, 0.085, 0.07]], { at: [0, 0.21, -0.2], rot: [0, 0, 0.92], seg: 7, open: true });
  // Hood and arms.
  blob(g.hd, CLOTH, [0.16, 0.15, 0.19], [0, 0.09, -0.01], [0, 0, 0], (v) => { if (v.z > 0.2) v.y = Math.max(v.y, 0.35); if (v.y > 0) (v.x *= 1 - v.y * 0.4), (v.z -= 0.2 * v.y); }, false, 10, 7);
  thorn(g.hd, CLOTH, 0.07, 0.2, [0, 0.17, -0.1], [-1.9, 0, 0], -0.05, 5);
  for (const A of [g.faR, g.faL]) loft(A, CHARRED[0], [[-0.02, 0.04, 0.04], [-0.1, 0.049, 0.052, 0, 0.004], [-0.28, 0.032, 0.034]], { seg: 7, open: true });
}
