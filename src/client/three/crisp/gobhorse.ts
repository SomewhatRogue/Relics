/** The spear runner: a horse's skull for a helm, reared up over his own face, and a mane down his back, so he is known by his head alone; and a longer, paler spear. */
import type { Bones } from './gobarms';
import { blob, cut, loft, thorn } from './kit';
import { pike } from './gobpike';
import { BONE, HAIR, HIDE, PALE, PIT, RAG } from './paint';

export function runner(g: Bones): void {
  pike(g.kn, true);
  const h = g.hd;
  // The skull: a broad brow back over his own, long hollow cheeks, the nose bone run out to a drop at its end.
  blob(h, BONE, [0.132, 0.1, 0.17], [0, 0.17, 0.0], [0.1, 0, 0], (v) => { if (v.y < -0.1) v.y = -0.1; }, false, 9, 6);
  const o = { at: [0, 0.15, 0.1] as [number, number, number], rot: [0.92, 0, 0] as [number, number, number], seg: 7 };
  loft(h, PALE, [[0, 0.108, 0.078], [0.12, 0.076, 0.062, 0, -0.006], [0.27, 0.05, 0.044, 0, 0.0], [0.38, 0.056, 0.036, 0, 0.012], [0.44, 0.034, 0.02, 0, 0.026]], o);
  for (const s of [1, -1]) {
    blob(h, PIT, [0.026, 0.036, 0.044], [s * 0.088, 0.24, 0.12], [0, 0, 0], undefined, false, 6, 4);
    blob(h, PIT, [0.014, 0.012, 0.034], [s * 0.026, 0.42, 0.41], [-0.5, s * 0.2, 0], undefined, false, 5, 4);
    for (let i = 0; i < 4; i++) thorn(h, BONE, 0.014, 0.045, [s * (0.05 - i * 0.003), 0.2 + i * 0.028, 0.26 + i * 0.037], [2.4, 0, 0]);
  }
  // The mane, black, in long hanks off the crown and down behind him.
  for (const [y, z, l, a, b] of [[0.255, 0.04, 0.2, -0.75, -0.06], [0.262, -0.03, 0.27, -1.15, -0.12], [0.24, -0.1, 0.34, -1.6, -0.18], [0.19, -0.15, 0.36, -2.0, -0.18], [0.12, -0.16, 0.32, -2.35, -0.12]]) thorn(h, HAIR, 0.044, l, [0, y, z], [a, 0, 0], b, 5);
  // Stripped to run: only straps on him, and rags wound tight up both shins.
  cut(g.ch, HIDE, [[0.13, 0.31], [0.1, 0.33], [-0.1, 0.09], [-0.075, 0.07]], 0.016, [0, 0, 0.12], [0.02, 0, 0]);
  for (const S of [g.snR, g.snL]) loft(S, RAG, [[-0.04, 0.045, 0.05, 0, -0.004], [-0.13, 0.043, 0.048, 0, -0.008]], { seg: 7, open: true });
}
