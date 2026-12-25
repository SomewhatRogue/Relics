/**
 * The butcher: the biggest of them, a hill of shoulder with a small head sunk in the front of it, spurs of bone grown out through the
 * hump, the cleaver arm the bigger of the two; a stiff pale apron gone brown with old blood, hooks on a chain, and a cleaver the size of a door's panel.
 */
import type { Bones } from './gobarms';
import { blob, cut, horn, loft, thorn, type Part } from './kit';
import { maul } from './gobmaul';
import { BONE, CLOAK, GORE, HIDE, IRON, PALE, PIT, RUST, SACK, SKIN, SKIND, STONE, WOOD } from './paint';

export const BUTCHER_BUILD: Record<string, [number, number, number]> = {
  pel: [1.7, 1.05, 1.6], ch: [1.85, 1.08, 1.7], uaR: [2.5, 1.02, 2.5], uaL: [2.05, 1, 2.05], faR: [2.2, 1.02, 2.15], faL: [1.85, 1, 1.8], haR: [1.8, 1.4, 1.8], haL: [1.6, 1.35, 1.6],
  thR: [1.85, 1, 1.8], thL: [1.85, 1, 1.8], snR: [1.6, 1, 1.6], snL: [1.6, 1, 1.6], ftR: [1.55, 1.25, 1.15], ftL: [1.55, 1.25, 1.15],
};
function cleaver(w: Part): void {
  loft(w, WOOD, [[0.2, 0.026, 0.03], [-0.08, 0.024, 0.028]], { seg: 6 }), loft(w, IRON, [[0.18, 0.031, 0.035], [0.21, 0.031, 0.035]], { seg: 6 });
  const flat: [number, number, number] = [0, -Math.PI / 2, 0];
  cut(w, IRON, [[-0.04, -0.07], [0.05, -0.07], [0.24, -0.11], [0.26, -0.3], [0.235, -0.36], [0.265, -0.41], [0.26, -0.62], [0.06, -0.66], [-0.03, -0.6]], 0.036, [0, 0, 0], flat, 0.005);
  cut(w, PALE, [[0.215, -0.1], [0.25, -0.105], [0.292, -0.29], [0.255, -0.355], [0.298, -0.41], [0.29, -0.65], [0.215, -0.635], [0.235, -0.42], [0.2, -0.36], [0.235, -0.3]], 0.034, [0, 0, 0], flat);
  cut(w, RUST, [[-0.045, -0.07], [0.0, -0.07], [-0.005, -0.61], [-0.036, -0.61]], 0.05, [0, 0, 0], flat);
  for (const s of [1, -1]) blob(w, PIT, [0.006, 0.034, 0.034], [s * 0.021, -0.14, 0.03], [0, 0, 0], undefined, false, 6, 4), cut(w, GORE, [[0.13, -0.32], [0.23, -0.29], [0.24, -0.5], [0.17, -0.58], [0.15, -0.44], [0.09, -0.4]], 0.006, [s * 0.022, 0, 0], flat);
}

/** A meat hook on a pole, as another carries: the point of it filed, somebody's rag still on it. */
function hook(w: Part): void {
  loft(w, WOOD, [[0.4, 0.028, 0.028], [-0.55, 0.03, 0.03]], { seg: 6 }), loft(w, HIDE, [[0.1, 0.036, 0.036], [-0.12, 0.036, 0.036]], { seg: 6, open: true });
  const flat: [number, number, number] = [0, -Math.PI / 2, 0];
  cut(w, IRON, [[-0.034, -0.5], [0.034, -0.5], [0.036, -0.72], [0.1, -0.82], [0.2, -0.82], [0.27, -0.72], [0.25, -0.58], [0.33, -0.7], [0.31, -0.86], [0.2, -0.93], [0.06, -0.91], [-0.03, -0.78]], 0.05, [0, 0, 0], flat, 0.005);
  cut(w, PALE, [[0.27, -0.72], [0.235, -0.5], [0.33, -0.7]], 0.045, [0, 0, 0], flat), cut(w, GORE, [[0.06, -0.84], [0.17, -0.86], [0.13, -1.02], [0.09, -0.94], [0.05, -1.0]], 0.02, [0, 0, 0], flat);
}
/** What a named one wears of those it has killed (butcherparts.ts): a string of skulls, of ears, somebody's helm, a collar of teeth. */
function trophy(g: Bones, marks: string): void {
  const c = g.ch, strung = (n: number, f: (x: number, y: number, z: number, i: number) => void) => { for (let i = 0; i < n; i++) { const u = (i / (n - 1)) * 2 - 1; f(u * 0.108, 0.17 + u * u * 0.06, 0.158 - u * u * 0.03, i); } };
  if (marks.includes('skulls')) strung(4, (x, y, z, i) => {
    blob(c, BONE, [0.034, 0.036, 0.03], [x, y, z], [0, x * 2, i % 2 ? 0.2 : -0.15], undefined, false, 6, 4);
    for (const s of [1, -1]) blob(c, PIT, [0.01, 0.011, 0.007], [x + s * 0.013, y - 0.002, z + 0.027], [0, 0, 0], undefined, false, 4, 3);
  });
  if (marks.includes('ears')) strung(6, (x, y, z, i) => { cut(c, i % 2 ? HIDE : SKIN, [[-0.016, 0.01], [0.016, 0.01], [0.03, -0.05], [0.004, -0.13], [-0.014, -0.06]], 0.012, [x, y, z], [0, x * 2, i % 2 ? 0.25 : -0.2]); });
  if (marks.includes('helm')) blob(g.uaR, STONE, [0.066, 0.075, 0.07], [-0.004, 0.012, 0], [0, 0, 0.35], (v) => { if (v.y < -0.35) v.y = -0.35; }, false, 9, 6), cut(g.uaR, PIT, [[-0.045, 0.006], [0.045, 0.006], [0.045, -0.008], [-0.045, -0.008]], 0.01, [-0.01, 0.01, 0.068]), loft(g.uaR, CLOAK, [[0.06, 0.012, 0.026], [0.13, 0.016, 0.05, -0.03, -0.02], [0.17, 0.004, 0.01, -0.05, -0.05]], { seg: 6 });
  if (marks.includes('teeth')) strung(9, (x, y, z, i) => { thorn(c, BONE, 0.014, 0.07 + (i % 3) * 0.02, [x, y + 0.01, z], [Math.PI - 0.15, 0, i % 2 ? 0.12 : -0.1]); });
  if (/skulls|ears|teeth/.test(marks)) strung(7, (x, y, z) => { blob(c, PIT, [0.011, 0.007, 0.007], [x, y + 0.026, z], [0, 0, 0], undefined, false, 4, 3); });
}

export function butcher(g: Bones, marks: string): void {
  marks.includes('hook') ? hook(g.kn) : marks.includes('maul') ? maul(g.kn) : cleaver(g.kn);
  trophy(g, marks);
  const c = g.ch, h = g.hd;
  // The hump, up past its own ears, and what grows out of it.
  blob(c, SKIN, [0.135, 0.1, 0.1], [-0.02, 0.33, -0.085], [0.3, 0, -0.1], undefined, false, 10, 7), blob(c, SKIND, [0.09, 0.09, 0.05], [0, 0.12, 0.062], [0, 0, 0], undefined, false, 8, 6);
  for (const [x, y, z, l, a, b] of [[-0.05, 0.4, -0.12, 0.17, -0.85, 0.35], [0.03, 0.37, -0.15, 0.13, -1.1, -0.25], [-0.02, 0.27, -0.17, 0.15, -1.5, 0.1], [0.05, 0.2, -0.15, 0.1, -1.7, -0.2], [-0.09, 0.33, -0.12, 0.11, -1.0, 0.7]]) thorn(c, BONE, 0.026, l, [x, y, z], [a, 0, b], 0.02, 5);
  // Tusks, one broken; a ring through the nose.
  for (const [s, l] of [[1, 0.15], [-1, 0.07]]) thorn(g.jw, BONE, 0.03, l, [s * 0.078, -0.02, 0.13], [0.25, 0, -s * 0.3], 0.02, 5);
  loft(h, IRON, [[-0.008, 0.026, 0.026], [0.008, 0.026, 0.026]], { at: [0, 0.0, 0.262], rot: [1.3, 0, 0], seg: 7, open: true });
  // The apron: a bib up to its chin, a stiff skirt of it to the shins, and what has soaked into it.
  cut(c, SACK, [[-0.062, 0.33], [0.062, 0.33], [0.1, 0.18], [0.105, 0.0], [-0.105, 0.0], [-0.1, 0.18]], 0.018, [0, 0, 0.124], [0.06, 0, 0]);
  cut(g.pel, SACK, [[-0.115, 0.06], [0.115, 0.06], [0.125, -0.18], [0.11, -0.4], [0.05, -0.37], [0.02, -0.42], [-0.06, -0.38], [-0.115, -0.41], [-0.125, -0.18]], 0.02, [0, 0, 0.098], [0.03, 0, 0]);
  cut(g.pel, GORE, [[-0.05, -0.02], [0.03, 0.0], [0.07, -0.1], [0.05, -0.24], [0.06, -0.33], [0.0, -0.29], [-0.03, -0.35], [-0.045, -0.2], [-0.09, -0.14]], 0.01, [0.01, 0, 0.107], [0.03, 0, 0]), cut(c, GORE, [[-0.06, 0.12], [0.0, 0.16], [0.05, 0.06], [0.02, 0.01], [-0.05, 0.03]], 0.024, [0, 0, 0.126], [0.06, 0, 0]);
  // Straps, and two hooks on a chain at its hip.
  for (const s of [1, -1]) loft(c, HIDE, [[0.36, 0.016, 0.01, s * 0.07, 0.03], [0.32, 0.016, 0.01, s * 0.062, 0.115]], { seg: 4, open: true });
  for (const [x, l] of [[0.095, 0.2], [-0.1, 0.15]]) loft(g.pel, RUST, [[0.02, 0.008, 0.008, x, 0.1], [-l, 0.008, 0.008, x * 1.15, 0.115]], { seg: 4, open: true }), cut(g.pel, IRON, [[-0.008, 0.01], [0.008, 0.01], [0.01, -0.06], [0.045, -0.085], [0.06, -0.05], [0.066, -0.095], [0.03, -0.12], [-0.008, -0.08]], 0.012, [x * 1.15, -l, 0.118]);
  for (const [U, s] of [[g.uaL, 1]] as const) horn(U, RUST, 0.022, 0.09, [s * 0.03, 0.03, 0], [0, 0, -s * 0.8], 0, 4), loft(U, IRON, [[0.02, 0.056, 0.056], [-0.05, 0.053, 0.055]], { seg: 8, open: true });
}
