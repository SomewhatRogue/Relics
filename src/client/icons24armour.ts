/**
 * The pack's body and legs pictures on the 24 grid: a leather tunic, a mail shirt, a plate cuirass, and trousers,
 * mail chausses, greaves. The metalwork (rims, buckles, rivets) is the tier's (iconkit.ts Look: iron, a tier-coloured
 * trim on forged and pre-war, gold on touched and turning, black iron with red veins on hungry); the studs, strap and
 * the stone are the piece's own small variety.
 */
import { across, LEATHER, type Grid, type Look, type Paint24 } from './iconkit';

type Span = number[];
type Col = (x: number, y: number, x0: number, x1: number) => string | null;
const DARK = '#1a1008', STITCH = '#cdb088';

/** Mail: a checker of two shades, lit on the left, dark on the right. */
export const mail = (m: string[]): Col => (x, y, x0, x1) => {
  const f = x1 === x0 ? 0.3 : (x - x0) / (x1 - x0), c = (x + y) % 2;
  return f < 0.2 ? (c ? m[2] : m[3]) : f < 0.7 ? (c ? m[1] : m[2]) : c ? m[0] : m[1];
};
/** Leather, plate: smooth across, light left. */
export const smooth = (m: string[]): Col => across(m);
const BODY: Span[] = [[7, 16], [4, 19], [1, 22], [1, 22], [1, 22], [1, 22], [1, 4, 6, 17, 19, 22], [1, 4, 6, 17, 19, 22], [6, 17], [6, 17], [6, 17], [6, 17], [6, 17], [6, 17], [6, 17], [5, 18], [5, 18], [5, 18], [5, 18]];
const LEGS: Span[] = [[5, 18], [5, 18], [5, 18], [5, 18], [5, 18], [5, 18], [5, 18], [5, 18], [5, 18], [5, 18], [5, 10, 13, 18], [5, 10, 13, 18], [5, 10, 13, 18], [5, 10, 13, 18], [5, 10, 13, 18], [5, 10, 13, 18], [5, 10, 13, 18], [5, 10, 13, 18], [5, 10, 13, 18], [4, 10, 13, 19], [4, 10, 13, 19]];
const veinPx = (g: Grid, o: Look, pts: number[][]) => { if (o.vein) pts.forEach(([x, y]) => g.px(x, y, o.vein!)); };
const studs = (g: Grid, o: Look, pts: number[][]) => { if (o.studs) pts.forEach(([x, y]) => (g.px(x, y, o.trim[3]), g.px(x + 1, y + 1, o.trim[0]))); };
/** A small set stone: 2 by 2, lit upper left. */
export const stone = (g: Grid, x: number, y: number, gem: string[]) => { g.px(x, y, gem[2]); g.px(x + 1, y, gem[1]); g.px(x, y + 1, gem[1]); g.px(x + 1, y + 1, gem[0]); };
const buckle = (g: Grid, o: Look, x: number, y: number) => {
  g.rect(x, y, 4, 3, o.trim[0]); g.rect(x + 1, y + 1, 2, 1, o.accent ?? o.trim[2]); g.px(x, y, o.trim[3]); g.px(x + 1, y, o.trim[2]);
};

const light: Paint24 = (g, o) => {
  g.rows(2, BODY, smooth(LEATHER));
  g.rect(9, 2, 6, 2, LEATHER[3]); g.rect(10, 2, 4, 3, DARK); g.line(9, 4, 9, 4, LEATHER[2]); g.px(14, 3, LEATHER[1]);
  for (const [x, y] of [[10, 5], [13, 5], [11, 6], [12, 6], [10, 7], [13, 7], [11, 8], [12, 8]]) g.px(x, y, STITCH);
  g.line(4, 4, 4, 8, LEATHER[1]); g.line(19, 4, 19, 8, LEATHER[0]); g.line(1, 9, 4, 9, o.trim[1]); g.line(19, 9, 22, 9, o.trim[1]); g.px(1, 9, o.trim[2]);
  for (let y = 10; y < 15; y += 2) { g.px(7, y, o.vein ?? STITCH); g.px(16, y + 1, o.vein ?? LEATHER[0]); }
  g.rect(6, 15, 12, 2, LEATHER[0]); g.line(6, 15, 17, 15, LEATHER[1]); buckle(g, o, 10, 14);
  g.line(5, 19, 18, 19, o.trim[1]); g.line(5, 19, 8, 19, o.trim[2]); g.line(5, 20, 18, 20, LEATHER[0]);
  if (o.accent) g.line(9, 19, 14, 19, o.accent);
  if (o.strap) { g.line(7, 4, 16, 13, LEATHER[0]); g.line(8, 4, 17, 13, LEATHER[1]); g.line(6, 4, 15, 13, LEATHER[2]); }
  studs(g, o, [[2, 5], [20, 5], [7, 11], [15, 11]]);
  if (o.gem && (o.strap || o.studs)) stone(g, 11, 9, o.gem);
  veinPx(g, o, [[8, 17], [15, 18], [3, 7]]);
};
const medium: Paint24 = (g, o) => {
  g.rows(2, BODY, mail(o.metal));
  g.line(7, 2, 16, 2, o.metal[3]); g.rect(10, 2, 4, 3, DARK); g.line(9, 3, 9, 4, o.trim[2]); g.line(14, 3, 14, 4, o.trim[1]); g.line(8, 2, 9, 2, o.trim[3]);
  g.line(3, 3, 8, 3, o.trim[2]); g.line(15, 3, 20, 3, o.trim[1]);
  g.line(1, 8, 4, 8, o.trim[2]); g.line(1, 9, 4, 9, o.trim[1]); g.line(19, 8, 22, 8, o.trim[1]); g.line(19, 9, 22, 9, o.trim[0]);
  g.rect(6, 14, 12, 2, LEATHER[1]); g.line(6, 14, 17, 14, LEATHER[2]); g.line(6, 15, 17, 15, LEATHER[0]); buckle(g, o, 10, 13);
  for (let x = 5; x <= 18; x += 1) g.px(x, 20, x < 9 ? o.trim[2] : x < 14 ? o.trim[1] : o.trim[0]);
  g.line(5, 19, 18, 19, o.metal[0]);
  if (o.accent) { g.line(6, 20, 17, 20, o.accent); g.line(9, 3, 14, 3, o.accent); }
  if (o.strap) { g.line(7, 3, 16, 12, LEATHER[0]); g.line(8, 3, 17, 12, LEATHER[1]); }
  studs(g, o, [[2, 5], [20, 5], [8, 10], [15, 10]]);
  if (o.gem && (o.strap || o.studs)) stone(g, 11, 8, o.gem);
  veinPx(g, o, [[8, 17], [15, 18], [3, 6], [20, 7], [9, 11]]);
};
const heavy: Paint24 = (g, o) => {
  g.rows(2, BODY, smooth(o.metal));
  // Pauldrons: domed plates over the shoulders, a rim in the trim.
  g.rect(0, 3, 7, 6, o.trim[0]); g.rect(17, 3, 7, 6, o.trim[0]);
  g.disc(3.8, 6.2, 3.6, o.metal); g.disc(19.8, 6.2, 3.6, o.metal);
  g.line(1, 8, 6, 8, o.trim[1]); g.line(17, 8, 22, 8, o.trim[1]); g.line(1, 8, 2, 8, o.trim[2]);
  g.rect(8, 2, 8, 3, o.metal[1]); g.rect(9, 2, 6, 1, o.metal[3]); g.rect(10, 2, 4, 3, DARK); g.line(8, 3, 9, 3, o.metal[2]);
  g.line(8, 4, 15, 4, o.trim[1]);
  // The breastplate's ridge and plate lines.
  g.line(11, 5, 11, 14, o.metal[3]); g.line(12, 5, 12, 14, o.metal[0]); g.line(7, 6, 10, 9, o.metal[3]); g.line(7, 7, 10, 10, o.metal[2]);
  g.line(6, 14, 17, 14, o.trim[1]); g.line(6, 15, 17, 15, o.trim[0]); g.line(6, 14, 9, 14, o.trim[3]);
  for (const y of [17, 19]) { g.line(5, y, 18, y, o.metal[0]); g.line(5, y - 1, 9, y - 1, o.metal[3]); }
  g.line(5, 20, 18, 20, o.trim[1]);
  if (o.accent) { g.line(6, 14, 17, 14, o.accent); g.line(1, 8, 6, 8, o.accent); g.line(17, 8, 22, 8, o.accent); }
  buckle(g, o, 10, 15);
  if (o.crest || o.gem) stone(g, 11, 9, o.gem);
  studs(g, o, [[2, 4], [20, 4], [7, 12], [15, 12]]);
  if (o.strap) { g.line(1, 3, 6, 3, LEATHER[1]); g.line(17, 3, 22, 3, LEATHER[0]); }
  veinPx(g, o, [[9, 8], [14, 10], [8, 16], [16, 18], [3, 6], [20, 5]]);
};

const legsLight: Paint24 = (g, o) => {
  g.rows(1, LEGS, smooth(LEATHER));
  g.rect(5, 1, 14, 3, LEATHER[0]); g.line(5, 1, 18, 1, LEATHER[1]); g.line(5, 3, 18, 3, DARK);
  buckle(g, o, 10, 1);
  g.line(11, 9, 11, 12, DARK); g.line(12, 9, 12, 12, LEATHER[0]);
  for (let y = 5; y < 18; y += 2) { g.px(7, y, o.vein ?? STITCH); g.px(16, y, o.vein ?? LEATHER[0]); }
  g.rect(6, 12, 3, 3, LEATHER[1]); g.line(6, 12, 8, 12, LEATHER[3]); g.line(6, 14, 8, 14, LEATHER[0]);
  g.rows(19, [[4, 10, 13, 19], [4, 10, 13, 19]], smooth([o.trim[0], o.trim[1], o.trim[2], o.trim[3]]));
  g.line(4, 19, 10, 19, o.trim[3]); g.line(13, 19, 19, 19, o.trim[2]);
  if (o.accent) { g.line(5, 20, 9, 20, o.accent); g.line(14, 20, 18, 20, o.accent); }
  if (o.strap) { g.line(5, 16, 10, 16, LEATHER[0]); g.line(13, 16, 18, 16, LEATHER[0]); g.px(7, 16, o.trim[3]); g.px(15, 16, o.trim[3]); }
  studs(g, o, [[6, 6], [16, 6], [7, 17]]);
  if (o.gem && o.studs) stone(g, 15, 12, o.gem);
  veinPx(g, o, [[8, 8], [15, 14], [6, 18]]);
};
const legsMedium: Paint24 = (g, o) => {
  g.rows(1, LEGS, mail(o.metal));
  g.rect(5, 1, 14, 3, LEATHER[1]); g.line(5, 1, 18, 1, LEATHER[2]); g.line(5, 3, 18, 3, LEATHER[0]); buckle(g, o, 10, 1);
  g.line(11, 9, 11, 12, DARK); g.line(12, 9, 12, 12, o.metal[0]);
  for (const x of [5, 13]) { g.rect(x, 11, 6, 3, LEATHER[1]); g.line(x, 11, x + 5, 11, LEATHER[3]); g.line(x, 13, x + 5, 13, LEATHER[0]); g.px(x + 2, 12, o.trim[3]); g.px(x + 3, 12, o.trim[1]); }
  g.line(4, 19, 10, 19, o.trim[2]); g.line(13, 19, 19, 19, o.trim[2]); g.line(4, 20, 10, 20, o.trim[1]); g.line(13, 20, 19, 20, o.trim[0]);
  if (o.accent) { g.line(5, 20, 9, 20, o.accent); g.line(14, 20, 18, 20, o.accent); }
  studs(g, o, [[6, 5], [16, 5], [7, 16]]);
  if (o.strap) { g.line(5, 17, 10, 17, LEATHER[0]); g.line(13, 17, 18, 17, LEATHER[0]); }
  if (o.gem && (o.studs || o.strap)) stone(g, 15, 15, o.gem);
  veinPx(g, o, [[8, 7], [15, 9], [7, 16], [16, 17]]);
};
const legsHeavy: Paint24 = (g, o) => {
  g.rows(1, LEGS, smooth(o.metal));
  g.rect(5, 1, 14, 3, o.trim[1]); g.line(5, 1, 18, 1, o.trim[3]); g.line(5, 3, 18, 3, o.trim[0]); buckle(g, o, 10, 1);
  g.line(11, 9, 11, 12, DARK); g.line(12, 9, 12, 12, o.metal[0]);
  g.line(6, 5, 9, 5, o.metal[3]); g.line(14, 5, 17, 5, o.metal[2]); g.line(5, 8, 18, 8, o.metal[0]); g.line(5, 7, 9, 7, o.metal[3]);
  g.disc(7.5, 12.5, 2.6, o.trim); g.disc(15.5, 12.5, 2.6, o.trim);
  g.line(6, 16, 9, 16, o.metal[3]); g.line(14, 16, 17, 16, o.metal[2]); g.line(5, 17, 10, 17, o.metal[0]); g.line(13, 17, 18, 17, o.metal[0]);
  g.line(4, 19, 10, 19, o.trim[3]); g.line(13, 19, 19, 19, o.trim[2]); g.line(4, 20, 10, 20, o.trim[1]); g.line(13, 20, 19, 20, o.trim[0]);
  if (o.accent) { g.line(5, 20, 9, 20, o.accent); g.line(14, 20, 18, 20, o.accent); g.line(5, 8, 18, 8, o.accent); }
  studs(g, o, [[6, 9], [16, 9]]);
  if (o.gem && (o.studs || o.crest)) stone(g, 7, 11, o.gem);
  veinPx(g, o, [[8, 6], [15, 7], [7, 15], [16, 15]]);
};
export const ARMOUR_ART: Record<string, Paint24> = { light, medium, heavy, 'legs-light': legsLight, 'legs-medium': legsMedium, 'legs-heavy': legsHeavy };
