/** The oil thrower: a cask on his back, hooped and dripping, a tin funnel for a hat, and a clay pot swung by a cord, rag stuffed in its neck. */
import type { Bones } from './gobarms';
import { blob, cut, loft, thorn } from './kit';
import { BLACKOIL, CORD, HIDE, IRON, PLANK, RAG, RUST, SACK } from './paint';

export function oiler(g: Bones): void {
  // The pot, on its cord below the fist.
  const w = g.kn;
  for (const x of [-0.05, 0.05]) cut(w, CORD, [[0, 0.02], [0.012, 0.02], [x + 0.012, -0.17], [x, -0.17]], 0.012);
  loft(w, SACK, [[-0.15, 0.045, 0.045], [-0.19, 0.04, 0.04], [-0.24, 0.1, 0.1], [-0.33, 0.125, 0.125], [-0.42, 0.09, 0.09], [-0.45, 0.05, 0.05]], { seg: 9 });
  loft(w, BLACKOIL, [[-0.2, 0.05, 0.05], [-0.235, 0.102, 0.102], [-0.27, 0.12, 0.12]], { seg: 9, open: true });
  loft(w, RAG, [[-0.1, 0.012, 0.012, 0.02, 0], [-0.13, 0.034, 0.034], [-0.17, 0.036, 0.036]], { seg: 6 });
  // The cask, on end, wider than he is; a spigot; oil down the staves.
  const c = g.sk, o = { at: [0, 0.16, -0.3] as [number, number, number], rot: [-0.12, 0, 0] as [number, number, number], seg: 11 };
  loft(c, PLANK, [[-0.28, 0.165, 0.165], [-0.14, 0.205, 0.205], [0.04, 0.215, 0.215], [0.2, 0.195, 0.195], [0.32, 0.16, 0.16]], o);
  loft(c, BLACKOIL, [[0.3, 0.14, 0.14], [0.326, 0.13, 0.13]], o);
  for (const [y, r] of [[-0.2, 0.193], [-0.05, 0.217], [0.13, 0.212], [0.27, 0.183]]) loft(c, IRON, [[y, r, r], [y + 0.034, r, r]], { ...o, open: true });
  for (const [a, l] of [[2.4, 0.3], [3.4, 0.42], [4.2, 0.24], [1.5, 0.2]]) cut(c, BLACKOIL, [[-0.034, 0], [0.034, 0], [0.026, -l * 0.7], [0.0, -l], [-0.02, -l * 0.75]], 0.02, [Math.sin(a) * 0.205, 0.47, -0.3 + Math.cos(a) * 0.205], [0, a, 0]);
  for (const s of [1, -1]) loft(g.ch, HIDE, [[0.34, 0.022, 0.012, s * 0.09, 0.07], [0.2, 0.022, 0.012, s * 0.105, 0.116], [0.08, 0.022, 0.012, s * 0.095, 0.1]], { seg: 4, open: true });
  // The funnel, spout up, tied on.
  loft(g.hd, RUST, [[0.1, 0.2, 0.2, 0, -0.02], [0.2, 0.09, 0.09, 0, -0.03], [0.24, 0.032, 0.032, 0, -0.035], [0.42, 0.022, 0.022, 0.02, -0.05]], { seg: 10, open: true });
  loft(g.hd, IRON, [[0.09, 0.204, 0.204, 0, -0.02], [0.115, 0.206, 0.206, 0, -0.02]], { seg: 10, open: true });
  thorn(g.hd, CORD, 0.014, 0.12, [0.13, 0.1, 0.06], [Math.PI, 0, 0.1]);
  void blob;
}
