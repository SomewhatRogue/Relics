/**
 * The named uniques' pictures keep their 12 pixel art (namedart.ts, namedarmourart.ts, not redrawn): here they are
 * painted two pixels to a pixel onto the 24 grid so they sit with the rest (iconkit.ts drawIcon with k = 2).
 */
import type { Paint24, Px } from './iconkit';
import type { ArmourArt } from './namedarmourart';

type Ln = (x0: number, y0: number, x1: number, y1: number, col: string) => void;
/** A named weapon's 12 pixel painter as a 24 grid painter (pass drawIcon k = 2). */
export const named12 = (fn: (px: Px, line: Ln) => void): Paint24 => (g) => fn(g.px, g.line);

/** The old 12 by 12 tunic, in a named piece's own cloth or metal and its marks. */
export const namedBody = (na: ArmourArt): Paint24 => (g) => {
  const { px, line } = g, a = na.main, b = na.dark;
  line(1, 2, 3, 1, a), line(8, 1, 10, 2, a), line(0, 3, 0, 6, a), line(11, 3, 11, 6, a);
  for (let y = 1; y < 11; y++) line(2, y, 9, y, y % 3 ? a : b);
  for (let y = 1; y < 4; y++) px(5, y, '#14121a'), px(6, y, '#14121a');
  line(2, 7, 9, 7, b);
  na.bag.forEach(([x, y, col]) => px(x, y, col));
};
