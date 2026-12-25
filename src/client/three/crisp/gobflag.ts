/** The banner bearer: a pole on his back twice his height, a crossbar, and hung from it a long red rag with a pale hand on it; a wolf's skull on top. A knife for whoever comes too near. (The cloth is a bone of its own, `fg`, and swings: crispgobbody.ts.) */
import { knife, type Bones } from './gobarms';
import { blob, cut, loft, thorn } from './kit';
import { BONE, CLOAK, CORD, HIDE, IRON, LIME, PIT, RAG, WOOD } from './paint';

/** The crossbar's height up the pole, from the chest. */
export const BAR = 1.22;
export function bearer(g: Bones): void {
  knife(g.kn);
  const p = g.sk, z = -0.17;
  loft(p, WOOD, [[-0.2, 0.02, 0.02, 0, z], [0.6, 0.022, 0.022, 0, z], [1.42, 0.018, 0.018, 0, z]], { seg: 6 });
  loft(p, WOOD, [[-0.34, 0.016, 0.016], [0.34, 0.016, 0.016]], { at: [0, BAR, z + 0.02], rot: [0, 0, Math.PI / 2], seg: 5 });
  loft(p, CORD, [[BAR - 0.05, 0.032, 0.036, 0, z + 0.008], [BAR + 0.05, 0.032, 0.036, 0, z + 0.008]], { seg: 6, open: true });
  for (const s of [1, -1]) thorn(p, IRON, 0.024, 0.1, [s * 0.33, BAR, z + 0.02], [0, 0, -s * Math.PI / 2]);
  // The skull on top.
  blob(p, BONE, [0.07, 0.062, 0.085], [0, 1.46, z + 0.01], [0, 0, 0], undefined, false, 8, 5), loft(p, BONE, [[0, 0.046, 0.04], [0.13, 0.03, 0.026], [0.15, 0.016, 0.014]], { at: [0, 1.445, z + 0.06], rot: [1.6, 0, 0], seg: 6 });
  for (const s of [1, -1]) blob(p, PIT, [0.018, 0.018, 0.014], [s * 0.035, 1.475, z + 0.08], [0, 0, 0], undefined, false, 5, 4), thorn(p, BONE, 0.022, 0.1, [s * 0.045, 1.5, z - 0.01], [-0.3, 0, -s * 0.5]);
  // The rag (its top edge at the bone's middle), torn to tongues at the foot, a hem of darker red, the hand in lime.
  const f = g.fg, pts: [number, number][] = [[-0.3, 0], [0.3, 0], [0.29, -0.3], [0.31, -0.62], [0.24, -0.5], [0.17, -0.78], [0.08, -0.56], [0.0, -0.84], [-0.1, -0.58], [-0.17, -0.72], [-0.24, -0.52], [-0.31, -0.66], [-0.28, -0.3]];
  cut(f, CLOAK, pts, 0.014), cut(f, RAG, [[-0.305, 0.03], [0.305, 0.03], [0.3, -0.05], [-0.3, -0.05]], 0.03);
  cut(f, LIME, [[-0.1, -0.2], [-0.13, -0.3], [-0.09, -0.42], [0.06, -0.43], [0.09, -0.34], [0.17, -0.27], [0.15, -0.24], [0.075, -0.29], [0.1, -0.12], [0.065, -0.115], [0.04, -0.25], [0.035, -0.08], [-0.002, -0.08], [-0.008, -0.25], [-0.04, -0.1], [-0.076, -0.11], [-0.058, -0.26]], 0.03);
  loft(g.ch, HIDE, [[0.3, 0.155, 0.125, 0, -0.018], [0.24, 0.16, 0.13, 0, -0.018]], { seg: 10, open: true });
}
