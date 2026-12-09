/**
 * A bow's ironwork on the anvil (shortbow, longbow, crossbow; docs/design/forge-on-the-beat.md), drawn by
 * code the tile way like swordart.ts. The grip's plate is drawn out long and takes a bow's curve as it
 * goes, its nocks are turned up at the ends, then a row of arrowheads is struck out beside it and their
 * barbs drawn back.
 */
import { dot } from './pastimecanvas';
import type { BladeShape, Shades } from './swordart';

const SHORT = 30, LONG = 72, HEADS = 4, GAP = 16, ROW = 9;
const plateLen = (s: BladeShape) => Math.round(SHORT + (LONG - SHORT) * s.draw);
/** How far the plate bows up at column `c` of `len`. */
const lift = (s: BladeShape, c: number, len: number) => Math.round(4 * s.draw * (1 - (2 * c / len - 1) ** 2));
const headX = (x: number, k: number) => x + 10 + k * GAP;

export function drawBowIron(g: CanvasRenderingContext2D, x: number, y: number, s: BladeShape, [ol, sh, bd, hi]: Shades): void {
  const len = plateLen(s), nock = Math.round(s.shape * 3), heads = Math.round(s.edge * HEADS), barb = Math.round(s.point * 3);
  for (let c = 0; c < len; c++) {
    const yc = y - lift(s, c, len), cx = x + c;
    dot(g, cx, yc - 2, 1, 1, ol), dot(g, cx, yc - 1, 1, 1, hi), dot(g, cx, yc, 1, 1, bd), dot(g, cx, yc + 1, 1, 1, sh), dot(g, cx, yc + 2, 1, 1, ol);
  }
  dot(g, x - 1, y - 2, 1, 5, ol);
  // The nocks: the plate's far end turned up a little further each blow, the near end's twin small.
  const ex = x + len, ey = y - lift(s, len - 1, len);
  dot(g, ex, ey - 2 - nock, 1, 5 + nock, ol);
  if (nock) dot(g, ex - 1, ey - 2 - nock, 1, nock + 1, hi), dot(g, ex - 2, ey - 3 - nock, 3, 1, ol);
  if (nock > 1) dot(g, x + 1, y - 3, 1, 1, hi), dot(g, x, y - 4, 3, 1, ol);
  // The arrowheads below it, a leaf each, pointing on; the barbs drawn back from their shoulders.
  for (let k = 0; k < heads; k++) {
    const hx = headX(x, k), hy = y + ROW;
    for (let j = 0; j < 7; j++) {
      const h = Math.floor((7 - j) / 2.5);
      dot(g, hx + j, hy - h - 1, 1, 1, ol), dot(g, hx + j, hy + h + 1, 1, 1, ol);
      if (h) dot(g, hx + j, hy - h, 1, h, hi), dot(g, hx + j, hy + 1, 1, h, sh);
      dot(g, hx + j, hy, 1, 1, bd);
    }
    dot(g, hx + 7, hy, 1, 1, ol), dot(g, hx - 4, hy, 4, 1, sh), dot(g, hx - 4, hy - 1, 4, 1, ol), dot(g, hx - 4, hy + 1, 4, 1, ol);
    if (barb) dot(g, hx - barb, hy - 3, barb, 1, hi), dot(g, hx - barb, hy + 3, barb, 1, sh), dot(g, hx - barb - 1, hy - 3, 1, 7, ol);
  }
}

export function bowBlowX(x: number, s: BladeShape, kind: string, i: number, n: number): number {
  const len = plateLen(s), k = n > 1 ? i / (n - 1) : 0.5;
  if (kind === 'shape') return i % 2 ? x + 2 : x + len - 1;
  if (kind === 'edge' || kind === 'point') return headX(x, i % HEADS) + 3;
  if (kind === 'quench') return x + Math.round(len / 2);
  return x + 4 + Math.round(k * (len - 8));
}
