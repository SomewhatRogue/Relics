/** The stoker: a brute burnt black by his own fires, a furnace door for a mask with the coals showing through it, an apron of hide, and a poker longer than a man, its hook still red. */
import type { Bones } from './gobarms';
import { blob, cut, horn, loft, thorn } from './kit';
import { EMBER, EYE, FLAME, HIDE, IRON, PIT, RAG, RUST } from './paint';

export function stoker(g: Bones): void {
  const w = g.kn;
  loft(w, IRON, [[0.55, 0.022, 0.022], [-0.86, 0.026, 0.026]], { seg: 6 }), loft(w, HIDE, [[0.34, 0.035, 0.035], [-0.1, 0.036, 0.036]], { seg: 6, open: true });
  loft(w, RUST, [[0.53, 0.05, 0.05], [0.58, 0.05, 0.05]], { seg: 6 });
  // The hook and the prong, hot at the ends.
  const flat: [number, number, number] = [0, -Math.PI / 2, 0];
  cut(w, IRON, [[-0.034, -0.8], [0.034, -0.8], [0.04, -0.96], [0.13, -1.04], [0.24, -1.0], [0.27, -0.86], [0.2, -0.9], [0.13, -0.95], [0.05, -0.9], [-0.034, -1.0]], 0.06, [0, 0, 0], flat, 0.006);
  cut(w, FLAME, [[0.235, -1.01], [0.305, -0.8], [0.19, -0.905]], 0.07, [0, 0, 0], flat), cut(w, EMBER, [[0.25, -0.95], [0.296, -0.82], [0.215, -0.9]], 0.08, [0, 0, 0], flat);
  cut(w, FLAME, [[-0.034, -0.98], [0.034, -0.96], [0.0, -1.2]], 0.06, [0, 0, 0], flat);
  // The mask: a door of iron, riveted, five slots in it and fire behind them; a chimney of a hat, stove pipe, bent.
  const h = g.hd;
  cut(h, IRON, [[-0.14, 0.17], [0.14, 0.17], [0.155, 0.02], [0.11, -0.11], [-0.11, -0.11], [-0.155, 0.02]], 0.03, [0, 0, 0.215], [-0.08, 0, 0], 0.006);
  for (let i = -2; i <= 2; i++) cut(h, i % 2 ? FLAME : EMBER, [[-0.011, 0.03], [0.011, 0.03], [0.011, -0.045], [-0.011, -0.045]], 0.02, [i * 0.04, -0.03, 0.232], [-0.08, 0, 0]);
  for (const s of [1, -1]) cut(h, PIT, [[-0.032, 0.012], [0.032, 0.02], [0.032, -0.014], [-0.032, -0.016]], 0.012, [s * 0.066, 0.08, 0.232], [-0.08, 0, s * 0.25]), cut(h, EYE, [[-0.018, 0.004], [0.018, 0.008], [0.016, -0.006], [-0.016, -0.007]], 0.012, [s * 0.064, 0.08, 0.24], [-0.08, 0, s * 0.25]), thorn(h, RUST, 0.016, 0.03, [s * 0.12, 0.13, 0.225], [Math.PI / 2, 0, 0]), thorn(h, RUST, 0.016, 0.03, [s * 0.1, -0.08, 0.235], [Math.PI / 2, 0, 0]);
  blob(h, IRON, [0.165, 0.13, 0.19], [0, 0.09, -0.005], [0, 0, 0], (v) => { if (v.y < 0) v.y = 0; }, false, 9, 6);
  loft(h, RUST, [[0.17, 0.085, 0.085, 0, -0.03], [0.36, 0.08, 0.08, 0.0, -0.04]], { seg: 8 }), loft(h, IRON, [[0.34, 0.095, 0.095, 0, -0.04], [0.4, 0.098, 0.098, 0, -0.045]], { seg: 8 });
  // The apron, scorched through; a spiked iron lap on each shoulder; coals in a pan at his belt.
  cut(g.ch, HIDE, [[-0.1, 0.32], [0.1, 0.32], [0.125, 0.14], [0.11, 0.0], [-0.11, 0.0], [-0.125, 0.14]], 0.016, [0, 0, 0.122], [0.05, 0, 0]);
  cut(g.pel, HIDE, [[-0.12, 0.05], [0.12, 0.05], [0.13, -0.2], [0.07, -0.34], [0.03, -0.26], [-0.04, -0.36], [-0.12, -0.24]], 0.016, [0, 0, 0.1]);
  for (const [x, y] of [[0.04, 0.2], [-0.06, 0.09]]) cut(g.ch, EMBER, [[-0.022, 0.012], [0.0, 0.02], [0.024, 0.0], [0.004, -0.016], [-0.018, -0.01]], 0.024, [x, y, 0.126], [0.05, 0, 0]);
  for (const [U, s] of [[g.uaR, -1], [g.uaL, 1]] as const) blob(U, IRON, [0.064, 0.058, 0.064], [0, 0.004, 0], [0, 0, 0], (v) => { if (v.y < -0.3) v.y = -0.3; }, false, 8, 5), horn(U, RUST, 0.026, 0.1, [s * 0.03, 0.04, 0], [0, 0, -s * 0.6], 0, 4);
  loft(g.pel, RAG, [[0.05, 0.1, 0.084], [0.01, 0.112, 0.094]], { seg: 10, open: true });
}
