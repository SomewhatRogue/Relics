/**
 * The shift's pieces on Halvard's anvil, drawn by code the tile way and taking shape as the blows land
 * (`k`, 0 the bare rod off the fire to 1 done): a nail's point drawn out and its head upset, a pot hook's
 * shank drawn and its end bent over, a hinge's two leaves flattened and its knuckle rolled, a blade blank
 * drawn long and its point and bevel brought up. Each laid on the anvil's face at (x, y), its end in the
 * tongs at the left, in the steel's heat; `hot` adds the white-hot core.
 */
import { dot } from './pastimecanvas';
import type { PieceKind } from '../shared/shifttune';

export type Shape = (g: CanvasRenderingContext2D, x: number, y: number, heat: string, hot: boolean, k: number) => void;
const HOT = '#ffffff', DARK = '#3a1a14';

export const SHIFT_ART: Record<PieceKind, Shape> = {
  nail: (g, x, y, h, hot, k) => {
    const len = 10 + Math.round(6 * k);
    dot(g, x + 2, y, len, 2, h), dot(g, x + 2 + len, y + (k > 0.6 ? 1 : 0), 2, k > 0.6 ? 1 : 2, h);
    // The head, upset on the last blows.
    const head = k >= 1 ? 5 : k > 0.4 ? 4 : 2;
    dot(g, x, y + 1 - Math.ceil(head / 2), 2, head, h);
    if (hot) dot(g, x + 3, y, len - 3, 1, HOT);
  },
  shoe: (g, x, y, h, hot, k) => {
    // The shank, then its end bent up and over into the hook.
    const len = 14 + Math.round(6 * Math.min(1, k * 2));
    dot(g, x, y, len, 2, h);
    if (k > 0.3) dot(g, x + len, y - 3, 2, 5, h);
    if (k > 0.6) dot(g, x + len - 3, y - 5, 5, 2, h);
    if (k >= 1) dot(g, x + len - 4, y - 4, 1, 2, h);
    dot(g, x + 2, y, 1, 1, DARK);
    if (hot) dot(g, x + 3, y, len - 5, 1, HOT);
  },
  hinge: (g, x, y, h, hot, k) => {
    // Two leaves beaten flatter and the knuckle between them rolled up.
    const leaf = k > 0.5 ? 3 : 4, knuckle = 3 + Math.round(4 * k);
    dot(g, x, y - 1, 11, leaf, h), dot(g, x + 15, y - 1, 11, leaf, h), dot(g, x + 11, y + 1 - Math.ceil(knuckle / 2), 4, knuckle, h);
    if (k > 0.5) dot(g, x + 4, y, 1, 1, DARK), dot(g, x + 21, y, 1, 1, DARK);
    if (hot) dot(g, x + 12, y, 2, 1, HOT), dot(g, x + 2, y - 1, 7, 1, HOT), dot(g, x + 17, y - 1, 7, 1, HOT);
  },
  blank: (g, x, y, h, hot, k) => {
    // The tang in the tongs, the blade drawn long, then its point and the bevel along it.
    const len = 22 + Math.round(12 * Math.min(1, k * 1.5));
    dot(g, x, y, 6, 2, h), dot(g, x + 6, y - 1, len, 4, h);
    if (k > 0.6) dot(g, x + 6 + len, y, 3, 2, h), dot(g, x + 9 + len, y + 1, 2, 1, h);
    else dot(g, x + 6 + len, y - 1, 1, 4, h);
    if (k >= 1) dot(g, x + 8, y + 2, len - 4, 1, DARK);
    if (hot) dot(g, x + 8, y, len - 6, 1, HOT);
  },
};
