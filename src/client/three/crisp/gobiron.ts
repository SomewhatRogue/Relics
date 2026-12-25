/** The ironhide: a boiler with a goblin in it. Riveted plate from its chin to its hips, a bucket with a slot for a helm, greaves; a ball of iron on a chain's end of a haft. Its plates off for good (marks `bare`: gobmarks.ts), only the straps and the sores are left. */
import type { Bones } from './gobarms';
import { blob, cut, loft, thorn, type Ring } from './kit';
import { BONE, EYE, HIDE, IRON, PALE, PIT, RAG, RUST, WOOD } from './paint';

export const PLATED_BUILD: Record<string, [number, number, number]> = { uaR: [1.3, 1, 1.3], uaL: [1.3, 1, 1.3], faR: [1.3, 1, 1.3], faL: [1.3, 1, 1.3], thR: [1.25, 1, 1.25], thL: [1.25, 1, 1.25], snR: [1.2, 1, 1.2], snL: [1.2, 1, 1.2], ch: [1.22, 1, 1.22], pel: [1.2, 1, 1.2] };
export function ironhide(g: Bones, marks: string): void {
  marks.includes('bare') ? stripped(g) : boiler(g);
  const w = g.kn;
  loft(w, WOOD, [[0.26, 0.024, 0.024], [-0.42, 0.027, 0.027]], { seg: 6 }), loft(w, HIDE, [[0.2, 0.032, 0.032], [-0.08, 0.033, 0.033]], { seg: 6, open: true });
  loft(w, IRON, [[-0.36, 0.036, 0.036], [-0.46, 0.04, 0.04]], { seg: 6 }), blob(w, IRON, [0.12, 0.12, 0.12], [0, -0.55, 0], [0, 0, 0], undefined, true, 7, 5);
  for (const [x, y, z] of [[1, 0, 0], [-1, 0, 0], [0, 0, 1], [0, 0, -1], [0, -1, 0], [0.6, 0.4, 0.7], [-0.6, 0.4, 0.7], [0.6, -0.5, -0.62], [-0.6, -0.5, -0.62]]) thorn(w, PALE, 0.032, 0.1, [x * 0.1, -0.55 + y * 0.1, z * 0.1], [Math.atan2(z, y), 0, -Math.asin(x)]);
}
/** The plate itself, on while it lasts. */
function boiler(g: Bones): void {
  const c = g.ch, rings: Ring[] = [[0.4, 0.09, 0.09, 0, 0.0], [0.345, 0.16, 0.135, 0, 0.0], [0.22, 0.19, 0.17, 0, 0.0], [0.06, 0.185, 0.17, 0, 0.004], [-0.06, 0.15, 0.14, 0, 0.004]];
  loft(c, IRON, rings, { seg: 11 });
  for (const y of [0.29, 0.13, -0.03]) loft(c, RUST, [[y, y > 0.2 ? 0.182 : 0.196, y > 0.2 ? 0.162 : 0.18], [y + 0.034, y > 0.2 ? 0.176 : 0.196, y > 0.2 ? 0.156 : 0.18]], { seg: 11, open: true });
  // Rivets in a row down its front, a vent slot, an old spear's head still stuck in it.
  for (const s of [1, -1]) for (const y of [0.26, 0.2, 0.1, 0.04]) thorn(c, PALE, 0.016, 0.028, [s * 0.1, y, 0.145], [Math.PI / 2, 0, 0]);
  for (const y of [0.215, 0.185]) cut(c, PIT, [[-0.055, 0.007], [0.055, 0.007], [0.055, -0.007], [-0.055, -0.007]], 0.014, [0, y, 0.166]);
  thorn(c, PALE, 0.03, 0.16, [-0.13, 0.27, -0.12], [-2.2, 0, 0.5], 0.02, 4);
  loft(g.pel, IRON, [[0.05, 0.115, 0.1], [-0.02, 0.15, 0.135], [-0.13, 0.165, 0.15]], { seg: 10, open: true }), loft(g.pel, RUST, [[-0.105, 0.166, 0.151], [-0.135, 0.17, 0.155]], { seg: 10, open: true });
  // The bucket: flat on top, a slot across it, its handle hung under the chin.
  loft(g.hd, IRON, [[-0.07, 0.16, 0.19, 0, 0.03], [0.06, 0.168, 0.2, 0, 0.03], [0.24, 0.142, 0.17, 0, 0.012]], { seg: 11 });
  loft(g.hd, RUST, [[0.2, 0.15, 0.178, 0, 0.014], [0.235, 0.146, 0.174, 0, 0.012]], { seg: 11, open: true }), loft(g.hd, RUST, [[-0.075, 0.164, 0.194, 0, 0.03], [-0.045, 0.165, 0.196, 0, 0.03]], { seg: 11, open: true });
  cut(g.hd, PIT, [[-0.125, 0.03], [0.125, 0.03], [0.125, -0.026], [-0.125, -0.026]], 0.03, [0, 0.066, 0.215]);
  for (const s of [1, -1]) cut(g.hd, EYE, [[-0.03, -0.004], [-0.012, 0.013], [0.026, 0.012], [0.03, -0.004], [0.01, -0.014], [-0.016, -0.013]].map(([x, y]) => [x * s, y] as [number, number]), 0.012, [s * 0.062, 0.068, 0.232], [0, 0, s * 0.25]);
  cut(g.hd, IRON, [[-0.014, 0.12], [0.014, 0.12], [0.02, -0.12], [-0.02, -0.12]], 0.022, [0, 0.03, 0.236]);
  for (const U of [g.uaR, g.uaL]) blob(U, IRON, [0.084, 0.07, 0.086], [0, 0.006, 0], [0, 0, 0], (v) => { if (v.y < -0.3) v.y = -0.3; }, false, 8, 5), loft(U, RUST, [[-0.03, 0.07, 0.072], [-0.1, 0.062, 0.066]], { seg: 8, open: true });
  for (const S of [g.snR, g.snL]) loft(S, IRON, [[-0.0, 0.05, 0.058, 0, 0.004], [-0.1, 0.052, 0.058], [-0.22, 0.04, 0.046]], { seg: 8, open: true }), thorn(S, RUST, 0.024, 0.06, [0, 0.0, 0.05], [1.4, 0, 0]);
}
/** What is under it. */
function stripped(g: Bones): void {
  for (const y of [0.29, 0.1]) loft(g.ch, HIDE, [[y, 0.155, 0.124, 0, -0.012], [y + 0.03, 0.153, 0.122, 0, -0.012]], { seg: 10, open: true });
  loft(g.hd, RAG, [[0.1, 0.154, 0.18, 0, 0.022], [0.15, 0.13, 0.157, 0, 0.012]], { seg: 10, open: true });
  for (const s of [1, -1]) thorn(g.uaR, BONE, 0.014, 0.03, [s * 0.03, 0.03, 0], [0, 0, -s * 0.4]);
}
