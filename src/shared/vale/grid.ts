/**
 * Built-up ground for the valley's drawing (a town's terraces and stairs): heights given at the crossings of uneven lines, so
 * a wall's drop is as sharp as the wall and a stair as straight as a stair, and flat across each triangle between, the very
 * triangles the ground is drawn with (client/three/vale/wickhold/floor.ts). For the eye only, like relief.ts. Pure.
 */
export interface Grid { xs: readonly number[]; ys: readonly number[]; up: (x: number, y: number) => number }

const kept = new WeakMap<Grid, Float32Array>();
/** The heights at the crossings, row by row. */
export function heightsOf(g: Grid): Float32Array {
  let z = kept.get(g);
  if (!z) kept.set(g, (z = Float32Array.from(g.ys.flatMap((y) => g.xs.map((x) => g.up(x, y))))));
  return z;
}
/** Which gap of the lines a number falls in. */
function gap(a: readonly number[], v: number): number {
  let lo = 0, hi = a.length - 2;
  while (lo < hi) { const m = (lo + hi + 1) >> 1; a[m] <= v ? (lo = m) : (hi = m - 1); }
  return lo;
}
export function gridAt(g: Grid, x: number, y: number): number {
  const z = heightsOf(g), n = g.xs.length, i = gap(g.xs, x), j = gap(g.ys, y), cut = (k: number) => Math.max(0, Math.min(1, k));
  const a = cut((x - g.xs[i]) / (g.xs[i + 1] - g.xs[i])), b = cut((y - g.ys[j]) / (g.ys[j + 1] - g.ys[j])), q = (p: number, r: number) => z[(j + r) * n + i + p];
  return a + b <= 1 ? q(0, 0) + (q(1, 0) - q(0, 0)) * a + (q(0, 1) - q(0, 0)) * b : q(1, 1) + (q(0, 1) - q(1, 1)) * (1 - a) + (q(1, 0) - q(1, 1)) * (1 - b);
}

/** Lines across a stretch: one every `by`, and a pair either side of each sharp edge. */
export function lines(from: number, to: number, by: number, sharp: readonly number[], also: readonly number[] = []): number[] {
  const all = new Set<number>([from, to, ...also]);
  for (let v = from; v < to; v += by) if (!sharp.some((s) => Math.abs(s - v) < by * 0.4)) all.add(v);
  for (const s of sharp) all.add(s - 0.06), all.add(s + 0.06);
  return [...all].sort((a, b) => a - b).filter((v, i, a) => i === 0 || v - a[i - 1] > 0.05);
}
