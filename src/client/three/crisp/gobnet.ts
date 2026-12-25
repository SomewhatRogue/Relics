/** The netter: a wide hat of plaited straw, shading its eyes, and a net: a bundle of it weighted with stones in the left fist, the tail of it over its shoulder. A hooked gaff in the other hand. */
import type { Bones } from './gobarms';
import { blob, cut, loft, thorn, type Part } from './kit';
import { BONE, CORD, HIDE, IRON, RAG, STONE, WOOD } from './paint';

/** A net through `rings` (height, breadth, depth, middle), `n` meshes round, its cord `r` thick; `from` and `to`: only part of the way round. */
function mesh(p: Part, rings: [number, number, number, number, number][], n: number, r: number, from = 0, to = Math.PI * 2): void {
  const at = ([y, rx, rz, x, z]: number[], a: number): [number, number, number] => [x + Math.sin(a) * rx, y, z + Math.cos(a) * rz];
  // (Diagonals both ways: a net, and no strand of it ever quite edge on.)
  for (let j = 0; j < rings.length - 1; j++) for (let i = 0; i < n; i++) for (const s of [0, 1]) {
    const step = (to - from) / n, a = at(rings[j], from + (i + s) * step), b = at(rings[j + 1], from + (i + 1 - s) * step), w = r * 1.3;
    cut(p, CORD, [[0, -w], [0, w], [1, w], [1, -w]].map(([k, h]) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k + h] as [number, number]), 0.016, [0, 0, (a[2] + b[2]) / 2]);
  }
}

export function netter(g: Bones): void {
  // The gaff: a pole as long as its leg, a hook at the end.
  loft(g.kn, WOOD, [[0.24, 0.019, 0.019], [-0.56, 0.017, 0.017]], { seg: 6 });
  loft(g.kn, HIDE, [[0.06, 0.026, 0.026], [-0.07, 0.025, 0.025]], { seg: 6, open: true });
  cut(g.kn, IRON, [[-0.016, -0.52], [0.016, -0.52], [0.022, -0.66], [0.07, -0.72], [0.13, -0.68], [0.14, -0.58], [0.165, -0.7], [0.08, -0.78], [0.0, -0.72], [-0.016, -0.64]], 0.024, [0, 0, 0], [0, -Math.PI / 2, 0], 0.003);
  // The bundle: gathered at the fist, bellying out below it, seven stones round its foot.
  const o = g.of;
  mesh(o, [[0.05, 0.03, 0.03, 0, 0], [-0.12, 0.12, 0.1, 0, 0], [-0.32, 0.17, 0.14, 0, 0], [-0.5, 0.13, 0.11, 0, 0]], 6, 0.0085);
  blob(o, CORD, [0.09, 0.15, 0.075], [0, -0.24, 0], [0, 0, 0.1], (v) => v.multiplyScalar(1 + 0.18 * Math.sin(v.x * 6 + v.y * 5)), true, 7, 5);
  loft(o, HIDE, [[0.08, 0.03, 0.03], [0.02, 0.038, 0.038]], { seg: 6, open: true });
  for (let i = 0; i < 7; i++) { const a = (i / 7) * 6.283; blob(o, STONE, [0.038, 0.034, 0.038], [Math.sin(a) * 0.135, -0.52 - (i % 2) * 0.035, Math.cos(a) * 0.115], [0, a, 0.3], undefined, true, 5, 4); }
  // The rest of it over the left shoulder and down the back.
  mesh(g.ch, [[0.37, 0.12, 0.1, 0.05, -0.06], [0.2, 0.2, 0.15, 0.05, -0.05], [0.02, 0.23, 0.17, 0.04, -0.05], [-0.14, 0.2, 0.16, 0.03, -0.05]], 6, 0.0085, 1.0, 5.0);
  // The hat, tipped back off its eyes.
  const hat = { at: [0, 0.13, -0.03] as [number, number, number], rot: [-0.3, 0, 0.05] as [number, number, number] };
  loft(g.hd, CORD, [[-0.012, 0.36, 0.27], [0.02, 0.35, 0.26], [0.1, 0.16, 0.15], [0.19, 0.07, 0.07], [0.23, 0.012, 0.012]], { ...hat, seg: 11 });
  loft(g.hd, RAG, [[0.085, 0.2, 0.18], [0.11, 0.152, 0.145]], { ...hat, seg: 11, open: true });
  for (const [x, a] of [[0.28, 0.4], [-0.3, -0.5], [0.12, 0.1]]) thorn(g.hd, BONE, 0.014, 0.08, [x, 0.12, 0.02], [Math.PI, 0, a]);
}
