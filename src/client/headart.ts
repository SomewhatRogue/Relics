/**
 * A hafted head on the anvil (mace, spear, flail; docs/design/forge-on-the-beat.md), drawn by code the tile
 * way like swordart.ts: four flat shades and a dark outline, lit from the upper left. A short block is drawn
 * out into the head, the eye for the haft punched through near the tongs, the flanges raised above and
 * below one by one, then the crown drawn to a spike.
 */
import { dot } from './pastimecanvas';
import type { BladeShape, Shades } from './swordart';

const SHORT = 22, LONG = 50, EYE = 5, FIN = 4;
const headLen = (s: BladeShape) => Math.round(SHORT + (LONG - SHORT) * s.draw);
/** Where the `k`th of four flanges stands along a head `len` long. */
const finX = (len: number, k: number) => 14 + Math.round((k * (len - 18)) / 3);

export function drawHead(g: CanvasRenderingContext2D, x: number, y: number, s: BladeShape, [ol, sh, bd, hi]: Shades): void {
  const len = headLen(s), a = s.draw >= 0.5 ? 3 : 4, eye = Math.round(s.shape * 3), fins = Math.round(s.edge * 4), tip = Math.round(s.point * 3) * 3;
  // The flanges first, so the body's outline closes over their feet: a stepped fin above, its twin below.
  for (let k = 0; k < fins; k++) {
    const cx = x + finX(len, k);
    for (let j = 1; j <= FIN; j++) {
      const w = 2 * (FIN - j) + 1, l = cx - (FIN - j);
      dot(g, l - 1, y - a - j, w + 2, 1, ol), dot(g, l, y - a - j, w, 1, j === FIN ? hi : bd), dot(g, l, y - a - j, 1, 1, hi);
      dot(g, l - 1, y + a + j, w + 2, 1, ol), dot(g, l, y + a + j, w, 1, sh);
    }
    dot(g, cx - FIN, y - a - FIN - 1, 2 * FIN + 1, 1, ol), dot(g, cx - FIN, y + a + FIN + 1, 2 * FIN + 1, 1, ol);
  }
  for (let c = 0; c < len + tip; c++) {
    const h = c < len ? a : Math.round((a - 1) * (1 - (c - len + 1) / (tip + 1))), cx = x + c;
    dot(g, cx, y - h - 1, 1, 1, ol), dot(g, cx, y + h + 1, 1, 1, ol);
    if (h === 0) { dot(g, cx, y, 1, 1, hi); continue; }
    dot(g, cx, y - h, 1, 1, hi), dot(g, cx, y - h + 1, 1, 2 * h - 1, bd), dot(g, cx, y + h, 1, 1, sh);
  }
  // The eye: a dent, then a slot, then a slot punched through with its lit lip.
  if (eye > 0) dot(g, x + EYE, y - (eye > 1 ? a - 1 : 0), eye + 1, eye > 1 ? 2 * a - 1 : 1, ol);
  if (eye > 2) dot(g, x + EYE, y - a, eye + 1, 1, hi), dot(g, x + EYE + eye + 1, y - a + 1, 1, 2 * a - 1, sh);
  dot(g, x - 1, y - a, 1, 2 * a + 1, ol);
  if (!tip) dot(g, x + len, y - a, 1, 2 * a + 1, ol);
}

export function headBlowX(x: number, s: BladeShape, kind: string, i: number, n: number): number {
  const len = headLen(s), k = n > 1 ? i / (n - 1) : 0.5;
  if (kind === 'shape') return x + EYE + 2;
  if (kind === 'edge') return x + finX(len, i % 4);
  if (kind === 'point') return x + len + 1 - Math.round(k * 3);
  if (kind === 'quench') return x + Math.round(len / 2);
  return x + 4 + Math.round(k * (len - 8));
}
