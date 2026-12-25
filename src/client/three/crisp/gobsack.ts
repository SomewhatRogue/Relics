/** The looter's and the sneak-thief's gear: a sack as big as itself on its back, somebody's gold candlestick stuck out of the side of it; a rag tied over its skull. (The sack rides the chest on a bone of its own, so it can come off.) */
import type { Bones } from './gobarms';
import { blob, cut, loft, thorn } from './kit';
import { CLOTH, GOLD, HIDE, RAG, SACK } from './paint';

export function sack(g: Bones): void {
  const c = g.sk;
  // (Slung out over the left shoulder, so from in front it stands beside the head, not on it like a hat; hard corners in it, not a ball.)
  blob(c, SACK, [0.25, 0.3, 0.2], [0.27, 0.12, -0.2], [0.1, 0.2, -0.22], (v) => {
    const lump = 1 + 0.16 * Math.sin(v.x * 5 + 1) * Math.sin(v.y * 4 + v.z * 5);
    v.multiplyScalar(lump);
    if (v.y > 0.35) (v.x *= 1 - (v.y - 0.35) * 0.95), (v.z *= 1 - (v.y - 0.35) * 0.95), (v.y *= 1.15);
  }, true, 9, 7);
  loft(c, RAG, [[0.0, 0.045, 0.045], [0.035, 0.06, 0.06], [0.08, 0.075, 0.07]], { at: [0.33, 0.44, -0.18], rot: [0.1, 0, -0.22], seg: 7 });
  // The candlestick, stuck out over the right shoulder: a cup, a stem with a knop, a foot.
  const o = { at: [0.04, 0.3, -0.19] as [number, number, number], rot: [0.05, 0, 1.0] as [number, number, number], seg: 6 };
  loft(c, GOLD, [[0.0, 0.02, 0.02], [0.17, 0.018, 0.018], [0.2, 0.036, 0.036], [0.23, 0.018, 0.018], [0.33, 0.018, 0.018], [0.35, 0.034, 0.034], [0.41, 0.05, 0.05]], o);
  // The cord over its shoulder, and a patch.
  cut(g.ch, HIDE, [[0.13, 0.33], [0.1, 0.35], [-0.09, 0.1], [-0.065, 0.08]], 0.02, [0, 0, 0.115]);
  cut(c, RAG, [[-0.06, 0.05], [0.05, 0.06], [0.06, -0.05], [-0.05, -0.06]], 0.02, [0.27, 0.1, -0.4], [0.1, 0.2, 0.3]);
  // The rag round its head, knotted behind.
  loft(g.hd, CLOTH, [[0.1, 0.152, 0.178, 0, 0.022], [0.15, 0.128, 0.155, 0, 0.012], [0.19, 0.07, 0.09, 0, -0.01]], { seg: 10 });
  for (const s of [1, -1]) thorn(g.hd, CLOTH, 0.03, 0.17, [s * 0.02, 0.1, -0.15], [-2.0, 0, s * 0.35], -0.03);
}
