/**
 * A plate of armour on the anvil (anything worn; docs/design/forge-on-the-beat.md), drawn by code the tile
 * way like swordart.ts, seen from above at the game's three-quarter angle: a top face and a thin front
 * edge. A thick slab is beaten out wide and flat, dished up in the middle (a lit rise, its shadow to the
 * lower right), rivets set along both edges, then the rim rolled round the left, top and right.
 */
import { dot } from './pastimecanvas';
import type { BladeShape, Shades } from './swordart';

const NARROW = 26, WIDE = 66, TOP = 10, FRONT = 2, RIVETS = 8;
const plateW = (s: BladeShape) => Math.round(NARROW + (WIDE - NARROW) * s.draw);
/** The `k`th rivet: along the top edge (even) or the bottom (odd). */
const rivet = (x: number, w: number, k: number) => ({ rx: x + 4 + Math.round(((k >> 1) * (w - 8)) / 3), up: k % 2 === 0 });

export function drawPlate(g: CanvasRenderingContext2D, x: number, y: number, s: BladeShape, [ol, sh, bd, hi]: Shades): void {
  const w = plateW(s), d = s.draw >= 0.5 ? TOP : TOP + 2, dish = Math.round(s.shape * 3), rivets = Math.round(s.edge * RIVETS), rim = Math.round(s.point * 3);
  const t = y - d + 2, b = y + 2;
  dot(g, x - 1, t - 1, w + 2, b - t + FRONT + 3, ol);
  dot(g, x, t, w, b - t + 1, bd), dot(g, x, t, w, 1, hi), dot(g, x, t, 1, b - t + 1, hi);
  dot(g, x, b + 1, w, FRONT, sh);
  // The dish: a lit rise in the middle, growing with each blow, its shadow to the lower right.
  if (dish) {
    const cx = x + Math.round(w / 2), rx = 3 + dish * 4, ry = Math.min(dish, Math.floor((b - t) / 2) - 1), cy = Math.round((t + b) / 2);
    for (let j = -ry; j <= ry; j++) {
      const hw = Math.round(rx * Math.sqrt(1 - (j / (ry + 1)) ** 2));
      dot(g, cx - hw, cy + j, hw, 1, j <= 0 ? hi : bd), dot(g, cx, cy + j, hw, 1, j < 0 ? bd : sh);
    }
  }
  for (let k = 0; k < rivets; k++) {
    const { rx, up } = rivet(x, w, k), ry = up ? t + 1 : b - 1;
    dot(g, rx, ry, 1, 1, hi), dot(g, rx + 1, ry, 1, 1, ol), dot(g, rx, ry + 1, 1, 1, ol);
  }
  // The rolled rim: a doubled edge, lit on its crown.
  if (rim > 0) dot(g, x, t, 2, b - t + 1, hi), dot(g, x + 2, t, 1, b - t + 1, ol);
  if (rim > 1) dot(g, x, t, w, 2, hi), dot(g, x + 2, t + 2, w - 4, 1, ol);
  if (rim > 2) dot(g, x + w - 2, t, 2, b - t + 1, sh), dot(g, x + w - 3, t + 2, 1, b - t - 1, ol);
}

export function plateBlowX(x: number, s: BladeShape, kind: string, i: number, n: number): number {
  const w = plateW(s), k = n > 1 ? i / (n - 1) : 0.5;
  if (kind === 'shape') return x + Math.round(w / 2) + ((i % 3) - 1) * 6;
  if (kind === 'edge') return rivet(x, w, i % RIVETS).rx;
  if (kind === 'point') return [x + 1, x + Math.round(w / 2), x + w - 2][i % 3];
  if (kind === 'quench') return x + Math.round(w / 2);
  return x + 3 + Math.round(k * (w - 6));
}
