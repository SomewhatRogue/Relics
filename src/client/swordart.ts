/**
 * The blade on the anvil, drawn by code the tile way (CLAUDE.md "The look"): four flat shades and a dark
 * outline, lit from the upper left, column by column so it can take shape blow by blow
 * (docs/design/forge-on-the-beat.md). A short thick billet is drawn out long, its tang necked down to
 * shoulders, the bevels laid along one side then the other, the end tapered to a point, then quenched
 * from glowing to grey steel.
 */
import { dot } from './pastimecanvas';

/** How far along each part is (0 to 1), and whether it's quenched. */
export interface BladeShape { draw: number; shape: number; edge: number; point: number; cold: boolean }
/** Outline, shadow, body, highlight. */
export type Shades = [string, string, string, string];

/** The steel's heat, dull red to near white. */
export const HEAT = ['#3a1a14', '#6a2418', '#a83a1e', '#d8602a', '#f0a040', '#ffd27a', '#fff4d0'];
export const STEEL: Shades = ['#16141a', '#5a5660', '#8a8494', '#c8c4d0'];
/** The four shades of steel glowing at `b` (0 to 1). */
export function hot(b: number): Shades {
  const k = Math.max(1, Math.min(HEAT.length - 2, Math.round(b * (HEAT.length - 1))));
  return ['#1a0c0a', HEAT[k - 1], HEAT[k], HEAT[k + 1]];
}

export const TANG = 12, SHORT = 34, LONG = 72;
/** The blade's length (tang and all) as drawn out so far. */
export const bladeLen = (s: BladeShape) => Math.round(SHORT + (LONG - SHORT) * s.draw);

/** Draw it with its tang's end at `x`, along the line `y`. */
export function drawBlade(g: CanvasRenderingContext2D, x: number, y: number, s: BladeShape, [ol, sh, bd, hi]: Shades): void {
  const len = bladeLen(s), a = s.draw >= 0.5 ? 3 : 4, stage = Math.round(s.shape * 3), tip = Math.round(s.point * 3);
  const tangA = stage === 0 ? a : stage === 1 ? Math.max(1, a - 1) : 1;
  const upTo = TANG + Math.round(Math.min(1, s.edge * 2) * (len - TANG)), lowTo = TANG + Math.round(Math.max(0, s.edge * 2 - 1) * (len - TANG));
  for (let c = 0; c < len; c++) {
    const fromEnd = len - 1 - c;
    let h = c < TANG ? tangA : a;
    if (tip > 0) h = Math.min(h, Math.floor((fromEnd * a) / (tip * 3)));
    const cx = x + c;
    dot(g, cx, y - h - 1, 1, 1, ol), dot(g, cx, y + h + 1, 1, 1, ol);
    if (h === 0) { dot(g, cx, y, 1, 1, hi); continue; }
    dot(g, cx, y - h, 1, 1, hi);
    dot(g, cx, y - h + 1, 1, 2 * h - 1, bd);
    dot(g, cx, y + h, 1, 1, sh);
    // The bevels: a bright line along the upper side, a dark one along the lower.
    if (c >= TANG && c < upTo && h >= 2) dot(g, cx, y - 1, 1, 1, hi);
    if (c >= TANG && c < lowTo && h >= 2) dot(g, cx, y + 1, 1, 1, sh);
  }
  // The ends: the tang's square in the tongs, the point's or the billet's end.
  const endH = tip > 0 ? 0 : a;
  dot(g, x - 1, y - tangA, 1, 2 * tangA + 1, ol), dot(g, x + len, y - endH, 1, 2 * endH + 1, ol);
  // The shoulders, once shaped: a step of outline where the tang meets the blade, lit on top.
  if (stage >= 2 && tangA < a) dot(g, x + TANG, y - a, 1, a - tangA, ol), dot(g, x + TANG, y + tangA + 1, 1, a - tangA, ol), dot(g, x + TANG + 1, y - a, 1, 1, hi);
}

/** Where along the blade a part's `i`th of `n` blows lands (field x, from the tang's end at `x`). */
export function blowX(x: number, s: BladeShape, part: string, i: number, n: number): number {
  const len = bladeLen(s), k = n > 1 ? i / (n - 1) : 0.5;
  if (part === 'shape') return x + TANG + Math.round((k - 0.5) * 6);
  if (part === 'point') return x + len - 6 - Math.round(k * 4);
  if (part === 'quench') return x + Math.round(len / 2);
  return x + TANG + 4 + Math.round(k * (len - TANG - 10));
}
