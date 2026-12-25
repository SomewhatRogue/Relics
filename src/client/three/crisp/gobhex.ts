/** The hexer: a stag's antlers on a mask of bone, wider than its ears; a long torn robe; a crooked staff with a skull on it, something green alight behind the eyes. */
import type { Bones } from './gobarms';
import { blob, cut, loft, thorn, type Part, type Ring } from './kit';
import { BONE, CLOTH, HAIR, HEXED, HIDE, PALE, PIT, RAG, WOOD } from './paint';

function antler(h: Part, s: number): void {
  const o = { at: [s * 0.07, 0.17, -0.02] as [number, number, number], rot: [-0.25, 0, -s * 0.5] as [number, number, number], seg: 5 };
  loft(h, PALE, [[0, 0.03, 0.03], [0.14, 0.024, 0.024, s * 0.035, 0], [0.3, 0.02, 0.02, s * 0.015, 0.02], [0.44, 0.014, 0.014, -s * 0.06, 0.03], [0.56, 0.003, 0.003, -s * 0.14, 0.02]] as Ring[], o);
  for (const [y, l, a, x] of [[0.05, 0.16, -0.9, 0.1], [0.2, 0.2, -1.0, 0.13], [0.33, 0.17, -0.7, 0.13]]) thorn(h, PALE, 0.018, l, [s * (0.07 + x * 0.9), 0.17 + y, -0.02 - y * 0.2], [0.5, 0, s * a * 1.1], 0.03);
}

export function hexer(g: Bones): void {
  const h = g.hd, w = g.kn;
  antler(h, 1), antler(h, -1);
  // The mask: a stag's brow over its own, cut off under the eyes, bone teeth hung from the edge.
  cut(h, BONE, [[-0.13, 0.16], [-0.05, 0.21], [0.05, 0.21], [0.13, 0.16], [0.125, 0.09], [0.075, 0.105], [0.03, 0.075], [0.02, -0.03], [-0.02, -0.03], [-0.03, 0.075], [-0.075, 0.105], [-0.125, 0.09]], 0.03, [0, 0, 0.206], [-0.16, 0, 0], 0.006);
  blob(h, CLOTH, [0.158, 0.16, 0.185], [0, 0.08, -0.03], [0, 0, 0], (v) => { if (v.z > 0.3) v.y = Math.max(v.y, 0.45); if (v.y < -0.2) v.y *= 1.3; }, false, 10, 7);
  // The staff: crooked, taller than it is; the skull, its jaw gone, and what burns in it; feathers and a finger bone or two.
  loft(w, WOOD, [[-0.62, 0.016, 0.016, 0.02, 0], [-0.3, 0.022, 0.022, -0.012, 0], [0.05, 0.022, 0.022], [0.35, 0.026, 0.026, 0.03, 0.01], [0.62, 0.022, 0.022, -0.01, 0], [0.78, 0.028, 0.028, 0.01, 0]], { seg: 6 });
  loft(w, HIDE, [[0.07, 0.028, 0.028], [-0.08, 0.028, 0.028]], { seg: 6, open: true });
  blob(w, PALE, [0.088, 0.085, 0.1], [0.01, 0.87, 0.015], [0.1, 0, 0], (v) => { if (v.y < 0) (v.x *= 1 + v.y * 0.4), (v.z *= 1 + v.y * 0.2); }, false, 9, 6);
  loft(w, BONE, [[0.8, 0.05, 0.05, 0.01, 0.04], [0.76, 0.045, 0.045, 0.01, 0.045]], { seg: 7 });
  for (const s of [1, -1]) blob(w, HEXED, [0.026, 0.024, 0.02], [0.01 + s * 0.037, 0.87, 0.102], [0, s * 0.3, 0], undefined, false, 6, 4), blob(w, HEXED, [0.02, 0.018, 0.026], [0.01 + s * 0.092, 0.875, 0.0], [0, 0, 0], undefined, false, 5, 4);
  blob(w, PIT, [0.012, 0.016, 0.012], [0.01, 0.832, 0.112], [0, 0, 0], undefined, false, 5, 3);
  for (const [a, l] of [[0.4, 0.26], [2.2, 0.2], [4.1, 0.24]]) cut(w, HAIR, [[-0.018, 0], [0.018, 0], [0.026, -l * 0.6], [0, -l], [-0.022, -l * 0.55]], 0.01, [Math.sin(a) * 0.035, 0.74, Math.cos(a) * 0.035], [0.25 * Math.cos(a), a, 0.25 * Math.sin(a)]);
  thorn(w, BONE, 0.013, 0.09, [0.05, 0.7, 0], [Math.PI, 0, 0.2]), thorn(w, BONE, 0.013, 0.07, [-0.04, 0.68, 0.02], [Math.PI, 0, -0.2]);
  // The robe: hung from its hips to its shins in long torn strips, and over its shoulders.
  for (let i = 0; i < 9; i++) { const a = -2.5 + (i / 8) * 5, l = 0.32 + 0.09 * ((i * 5) % 3); cut(g.pel, i % 3 === 1 ? HIDE : CLOTH, [[-0.056, 0.04], [0.056, 0.04], [0.062, -l * 0.6], [0.03, -l * 0.86], [0.012, -l], [-0.03, -l * 0.8], [-0.058, -l * 0.7]], 0.014, [Math.sin(a + Math.PI) * 0.108, 0, Math.cos(a + Math.PI) * 0.094], [0, a + Math.PI, 0]); }
  loft(g.ch, CLOTH, [[0.37, 0.09, 0.075, 0, -0.01], [0.32, 0.185, 0.12, 0, -0.012], [0.2, 0.2, 0.142, 0, -0.012]], { seg: 11, open: true });
  for (const s of [1, -1]) for (const [x, l] of [[0.06, 0.12], [0.13, 0.17]]) cut(g.ch, RAG, [[-0.025, 0], [0.025, 0], [0.0, -l]], 0.01, [s * x, 0.22, 0.13], [0, s * 0.3, 0]);
}
