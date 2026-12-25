/**
 * What shows where a goblin has been cut (gobdeaths.ts): raw ends with the bone standing out of them, one to each place it can
 * come apart, a second skin on the same bones, put on when it dies and so no weight on the living. Ragged, wet, hard edged; the reds are the valley's.
 */
import type { Bones } from './gobarms';
import { BONES, GOB_PAINTS } from './crispgob';
import { blob, cut, loft, sculpt, thorn, type Part, type Shape } from './kit';
import { BONE, GORE, MEAT } from './paint';

/** A raw end at height `y`, `r` across, facing up or down (`s`): a wet lip, darker meat inside it, a snapped bone. */
function stump(p: Part, y: number, r: number, s: 1 | -1, bone: number, at: [number, number, number] = [0, 0, 0]): void {
  loft(p, GORE, [[y - 0.022 * s, r * 0.98, r * 0.92], [y + 0.012 * s, r * 1.04, r * 0.98]], { seg: 8, at });
  blob(p, MEAT, [r * 0.7, 0.014, r * 0.62], [at[0], at[1] + y + 0.016 * s, at[2]], [0, 0, 0], undefined, true, 6, 4);
  if (bone) thorn(p, BONE, 0.02, bone, [at[0], at[1] + y, at[2]], [s > 0 ? 0.14 : Math.PI - 0.14, 0, 0.1], 0, 5);
}
/** Tatters hung from a raw end, pointing along `s`. */
function rags(p: Part, y: number, r: number, s: 1 | -1, long: number): void {
  for (const [a, k] of [[0.4, 1], [1.9, 0.6], [3.3, 0.85], [4.9, 0.5]]) cut(p, k > 0.7 ? GORE : MEAT, [[-0.02, 0], [0.022, 0], [0.012, s * long * k * 0.6], [-0.004, s * long * k]], 0.012, [Math.sin(a) * r, y, Math.cos(a) * r], [0, a, 0]);
}

/** Where it comes apart: under the head; the chest's neck, waist and right shoulder and the wound in it; the hips; the top of an arm or a thigh. */
export type End = 'head' | 'chest' | 'hips' | 'armR' | 'armL' | 'legR' | 'legL';
const limb = (p: Part, y: number, r: number) => (stump(p, y, r, 1, 0.07), rags(p, y - 0.006, r * 0.76, 1, 0.05));
const MAKE: Record<End, (g: Bones) => void> = {
  head: (g) => (stump(g.hd, -0.012, 0.05, -1, 0.07), rags(g.hd, -0.02, 0.036, -1, 0.09)),
  chest: ({ ch: c }) => {
    stump(c, 0.362, 0.055, 1, 0.06), rags(c, 0.36, 0.04, 1, 0.05);
    stump(c, 0.012, 0.066, -1, 0.13), rags(c, 0.0, 0.05, -1, 0.17);
    blob(c, GORE, [0.03, 0.062, 0.06], [-0.142, 0.305, 0], [0, 0, 0.2], undefined, true, 6, 5);
    // Opened from the shoulder to the belly in front, a hole in the back.
    cut(c, GORE, [[-0.1, 0.1], [-0.045, 0.1], [0.03, 0.0], [0.1, -0.13], [0.055, -0.13], [-0.02, -0.03]], 0.03, [0.01, 0.2, 0.124], [0.08, 0, 0]);
    cut(c, MEAT, [[-0.07, 0.085], [-0.05, 0.08], [0.025, -0.015], [0.075, -0.115], [0.06, -0.11], [0.0, -0.03]], 0.04, [0.01, 0.2, 0.126], [0.08, 0, 0]);
    blob(c, GORE, [0.05, 0.045, 0.02], [0.02, 0.21, -0.128], [0, 0, 0], undefined, true, 6, 4);
  },
  hips: ({ pel }) => {
    stump(pel, 0.058, 0.092, 1, 0.09), rags(pel, 0.055, 0.075, 1, 0.05);
    // (What was in it.)
    for (const [x, z, a] of [[0.05, 0.05, 0.3], [-0.045, 0.06, 1.4], [0.0, 0.085, 2.4]]) blob(pel, MEAT, [0.038, 0.026, 0.026], [x, 0.07, z], [0, a, 0.4], undefined, true, 6, 4);
  },
  armR: (g) => limb(g.uaR, 0.026, 0.047), armL: (g) => limb(g.uaL, 0.026, 0.047), legR: (g) => limb(g.thR, 0.016, 0.05), legL: (g) => limb(g.thL, 0.016, 0.05),
};
const made = new Map<string, Shape>();
/** These ends as a shape on a goblin's own bones, made the first time and kept. */
export function endsShape(list: readonly End[]): Shape {
  const k = list.join();
  let s = made.get(k);
  if (!s) made.set(k, (s = sculpt(BONES, GOB_PAINTS, (g) => list.forEach((e) => MAKE[e](g)))));
  return s;
}
