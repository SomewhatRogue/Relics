/** The drummer: a drum as big round as he is tall, slung on his belly, a pale skin laced over a black tub; a thigh bone in each fist to beat it with. Bare to the waist behind it. */
import type { Bones } from './gobarms';
import { blob, cut, loft, thorn, type Part } from './kit';
import { BONE, CLOAK, CORD, HIDE, IRON, PALE, RUST, WOOD } from './paint';

function thigh(p: Part): void {
  loft(p, BONE, [[0.1, 0.024, 0.024], [0, 0.019, 0.019], [-0.3, 0.02, 0.02], [-0.36, 0.03, 0.028]], { seg: 6 });
  for (const s of [1, -1]) blob(p, PALE, [0.032, 0.036, 0.032], [s * 0.024, -0.39, 0], [0, 0, 0], undefined, false, 6, 5);
}
export function drummer(g: Bones): void {
  thigh(g.kn), thigh(g.of);
  // The tub, its mouth up and out toward you; the skin, and where it is beaten; laces down its side, iron round its lip.
  const o = { at: [0, 0.02, 0.2] as [number, number, number], rot: [0.62, 0, 0] as [number, number, number], seg: 12 }, d = g.sk;
  loft(d, WOOD, [[-0.2, 0.12, 0.1], [-0.12, 0.2, 0.17], [0.06, 0.265, 0.225], [0.17, 0.27, 0.23]], o);
  loft(d, PALE, [[0.125, 0.278, 0.238], [0.176, 0.276, 0.236], [0.19, 0.1, 0.085]], o);
  loft(d, HIDE, [[0.186, 0.1, 0.085], [0.194, 0.05, 0.04]], o);
  loft(d, IRON, [[0.1, 0.276, 0.236], [0.13, 0.284, 0.244]], { ...o, open: true });
  for (let i = 0; i < 10; i++) { const a = (i / 10) * 6.283, c = Math.cos(o.rot[0]), s = Math.sin(o.rot[0]), y = -0.02, x = Math.sin(a) * 0.25, z = Math.cos(a) * 0.212; cut(d, CORD, [[-0.012, 0.12], [0.012, 0.12], [i % 2 ? 0.05 : -0.05, -0.1], [i % 2 ? 0.03 : -0.07, -0.1]], 0.012, [x, 0.02 + y * c - z * s + 0.04, 0.2 + y * s + z * c], [0.5, a, 0]); }
  // The strap over his back; a red rag round his brow with a feather of bone each side.
  loft(g.ch, HIDE, [[0.36, 0.13, 0.1, 0, 0.02], [0.31, 0.16, 0.125, 0, 0.0]], { seg: 9, open: true });
  loft(g.hd, CLOAK, [[0.12, 0.152, 0.182, 0, 0.02], [0.16, 0.135, 0.164, 0, 0.012]], { seg: 10, open: true });
  for (const s of [1, -1]) thorn(g.hd, BONE, 0.022, 0.24, [s * 0.12, 0.14, -0.04], [-0.35, 0, -s * 0.6], -0.03, 4), thorn(g.hd, RUST, 0.018, 0.14, [s * 0.13, 0.12, -0.08], [-0.6, 0, -s * 0.95]);
}
