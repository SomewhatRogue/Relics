/**
 * The pack's head, hands and feet pictures on the 24 grid: a hood, a mail coif, a great helm; gloves, mail mittens,
 * gauntlets; boots, shod boots, sabatons. Metalwork by tier and the piece's own small variety as in icons24armour.ts.
 */
import { LEATHER, type Look, type Paint24 } from './iconkit';
import { mail, smooth, stone } from './icons24armour';

type Span = number[];
const DARK = '#1a1008', STITCH = '#cdb088';
const vein = (g: Parameters<Paint24>[0], o: Look, pts: number[][]) => { if (o.vein) pts.forEach(([x, y]) => g.px(x, y, o.vein!)); };

const hood: Paint24 = (g, o) => {
  const rows: Span[] = [[11, 12], [9, 14], [8, 15], [7, 16], [6, 17], [5, 18], [5, 18], [5, 18], [5, 18], [5, 18], [5, 18], [5, 18], [4, 19], [3, 20], [3, 20], [2, 21], [2, 21], [2, 21], [2, 21], [3, 20]];
  g.rows(1, rows, smooth(LEATHER));
  g.rows(8, [[9, 14], [8, 15], [8, 15], [8, 15], [8, 15], [9, 14]], () => DARK);
  g.line(8, 9, 8, 13, LEATHER[3]); g.line(9, 8, 14, 8, LEATHER[3]); g.line(15, 9, 15, 13, LEATHER[0]);
  g.px(10, 10, '#3a2a1a'); g.px(13, 10, '#3a2a1a'); g.px(11, 12, '#2a1c10'); g.px(12, 12, '#2a1c10');
  g.line(3, 15, 20, 15, LEATHER[0]); g.line(3, 14, 6, 14, LEATHER[3]); g.line(2, 20, 21, 20, LEATHER[0]);
  g.rect(10, 15, 4, 3, o.trim[1]); g.line(10, 15, 13, 15, o.trim[3]); g.px(10, 16, o.trim[2]);
  if (o.accent) g.line(10, 17, 13, 17, o.accent);
  if (o.gem && (o.crest || o.studs)) stone(g, 11, 16, o.gem);
  for (let y = 3; y < 8; y += 2) { g.px(6, y + 2, o.vein ?? STITCH); g.px(17, y + 2, o.vein ?? LEATHER[0]); }
  if (o.strap) { g.line(5, 12, 5, 17, LEATHER[0]); g.px(5, 14, o.trim[3]); }
  if (o.studs) for (const x of [4, 7, 16, 19]) g.px(x, 18, o.trim[3]);
  if (o.crest) { g.line(16, 3, 20, 0, o.gem[2]); g.line(17, 4, 21, 1, o.gem[1]); g.line(18, 5, 21, 2, o.gem[0]); }
  vein(g, o, [[7, 5], [16, 9], [4, 17]]);
};
const coif: Paint24 = (g, o) => {
  const rows: Span[] = [[9, 14], [7, 16], [6, 17], [5, 18], [5, 18], [5, 18], [5, 18], [5, 18], [5, 18], [5, 18], [5, 18], [4, 19], [3, 20], [2, 21], [2, 21], [2, 21], [2, 21], [3, 20], [3, 20]];
  g.rows(2, rows, mail(o.metal));
  g.rows(6, [[9, 14], [8, 15], [8, 15], [8, 15], [8, 15], [8, 15], [9, 14]], () => DARK);
  g.rect(5, 4, 14, 2, o.trim[1]); g.line(5, 4, 18, 4, o.trim[3]); g.line(5, 5, 18, 5, o.trim[0]); g.line(8, 2, 15, 2, o.metal[3]);
  g.line(8, 7, 8, 11, o.trim[2]); g.line(15, 7, 15, 11, o.trim[0]); g.line(9, 6, 14, 6, o.trim[2]);
  g.line(2, 20, 21, 20, o.trim[1]); g.line(2, 19, 6, 19, o.trim[3]); g.line(3, 21, 20, 21, o.trim[0]);
  if (o.accent) { g.line(6, 5, 17, 5, o.accent); g.line(9, 20, 14, 20, o.accent); }
  if (o.studs) for (const x of [7, 10, 13, 16]) g.px(x, 4, o.trim[3]);
  if (o.strap) { g.line(6, 11, 6, 17, LEATHER[1]); g.line(17, 11, 17, 17, LEATHER[0]); }
  if (o.crest || o.gem) stone(g, 11, 4, o.gem);
  vein(g, o, [[7, 8], [16, 12], [10, 17]]);
};
const helm: Paint24 = (g, o) => {
  const rows: Span[] = [[9, 14], [7, 16], [6, 17], [5, 18], [5, 18], [5, 18], [5, 18], [5, 18], [5, 18], [5, 18], [5, 18], [5, 18], [5, 18], [5, 18], [6, 17], [6, 17], [7, 16], [8, 15], [9, 14]];
  g.rows(2, rows, smooth(o.metal));
  g.rect(5, 6, 14, 2, o.trim[1]); g.line(5, 6, 18, 6, o.trim[3]); g.line(5, 7, 18, 7, o.trim[0]); g.line(7, 2, 9, 2, o.metal[3]); g.line(6, 3, 6, 5, o.metal[3]);
  g.rows(9, [[6, 17], [6, 17]], () => DARK); g.line(6, 9, 17, 9, '#0a0810'); g.line(6, 10, 17, 10, DARK); g.line(6, 9, 6, 10, o.metal[1]);
  g.line(11, 11, 11, 20, o.metal[3]); g.line(12, 11, 12, 20, o.metal[0]); g.line(11, 3, 11, 5, o.metal[3]); g.line(12, 3, 12, 5, o.metal[0]);
  for (const y of [13, 15, 17]) { g.px(8, y, DARK); g.px(9, y + 1, DARK); g.px(15, y, DARK); g.px(14, y + 1, DARK); }
  g.line(5, 11, 5, 14, o.metal[2]); g.line(18, 11, 18, 14, o.metal[0]);
  if (o.accent) { g.line(6, 7, 17, 7, o.accent); g.line(7, 17, 9, 17, o.accent); }
  if (o.studs) for (const x of [7, 9, 14, 16]) g.px(x, 6, o.trim[3]);
  if (o.gem && (o.crest || o.strap || o.studs)) stone(g, 11, 5, o.gem);
  if (o.crest) { g.rows(0, [[10, 13], [8, 15]], (x, _y, x0, x1) => (x - x0) / (x1 - x0 || 1) < 0.4 ? o.gem[2] : x - x0 < (x1 - x0) * 0.75 ? o.gem[1] : o.gem[0]); g.line(7, 1, 16, 1, o.gem[1]); g.line(9, 2, 14, 2, o.trim[2]); }
  if (o.strap) { g.line(7, 18, 7, 21, LEATHER[1]); g.line(16, 18, 16, 21, LEATHER[0]); g.line(7, 21, 16, 21, LEATHER[0]); }
  vein(g, o, [[8, 4], [15, 11], [7, 12], [16, 15]]);
};

/** A hand, fingers up: `gaps` splits the fingers (gloves, gauntlets), else one mitt. */
const hand = (kind: 'light' | 'medium' | 'heavy'): Paint24 => (g, o) => {
  const m = kind === 'light' ? LEATHER : o.metal, col = kind === 'medium' ? mail(m) : smooth(m);
  const tips = [5, 3, 4, 6];
  if (kind === 'medium') g.rows(2, [[6, 17], [5, 18], [5, 18], [5, 18], [5, 18], [5, 18], [5, 18], [5, 18], [5, 18], [5, 18], [5, 18]], col);
  else [[6, 7], [9, 10], [12, 13], [15, 16]].forEach(([x0, x1], i) => g.rows(tips[i], Array.from({ length: 10 - tips[i] }, () => [x0, x1] as Span), (x, y, a, b) => (kind === 'heavy' && y % 2 === 0 && y > tips[i] ? o.trim[1] : col(x, y, a, b))));
  g.rows(9, [[5, 17], [5, 17], [5, 17], [5, 17], [5, 17], [5, 17], [5, 17]], col);
  g.rows(8, [[2, 5], [2, 5], [3, 5], [3, 5], [4, 5], [4, 5]], col); g.line(1, 8, 2, 8, m[2]); g.line(2, 7, 3, 7, m[3]);
  g.rows(16, [[4, 18], [3, 19], [3, 19], [3, 19], [3, 19], [3, 19]], kind === 'light' ? smooth(LEATHER) : smooth(o.metal));
  g.line(4, 16, 18, 16, o.trim[1]); g.line(4, 16, 8, 16, o.trim[3]); g.line(3, 21, 19, 21, o.trim[0]);
  if (kind !== 'light') { g.line(5, 9, 17, 9, o.trim[2]); g.line(5, 10, 17, 10, o.trim[0]); }
  if (kind === 'light') for (let x = 6; x <= 16; x += 2) g.px(x, 12, o.vein ?? STITCH);
  if (o.accent) { g.line(4, 17, 18, 17, o.accent); if (kind !== 'light') g.line(5, 10, 17, 10, o.accent); }
  if (o.studs) for (const x of [6, 9, 12, 15]) g.px(x, 10, o.trim[3]);
  if (o.strap) { g.line(3, 19, 19, 19, LEATHER[0]); g.line(3, 18, 8, 18, LEATHER[2]); }
  if (o.gem && (o.crest || o.strap || o.studs)) stone(g, 11, 17, o.gem);
  vein(g, o, [[8, 12], [14, 13], [6, 20], [16, 19]]);
};
/** A boot side on, toe to the right: light leather, shod (iron toe and heel), sabatons (plates). */
const boot = (kind: 'light' | 'medium' | 'heavy'): Paint24 => (g, o) => {
  const body = kind === 'heavy' ? smooth(o.metal) : smooth(LEATHER);
  const rows: Span[] = [[5, 14], [5, 14], [6, 13], [6, 13], [6, 13], [6, 13], [6, 13], [6, 13], [6, 13], [6, 13], [6, 13], [6, 13], [6, 16], [6, 18], [6, 20], [6, 21], [6, 22], [6, 22], [6, 22]];
  g.rows(1, rows, body);
  g.rows(20, [[5, 22], [5, 22]], (x, y) => (y === 20 ? LEATHER[1] : '#1e140c'));
  g.line(5, 1, 14, 1, o.trim[3]); g.line(5, 2, 14, 2, o.trim[1]);
  if (kind === 'light') { for (let y = 5; y < 14; y += 2) { g.px(11, y, STITCH); g.px(12, y + 1, STITCH); } g.line(7, 14, 20, 14, LEATHER[3]); }
  if (kind === 'medium') { g.rows(14, [[17, 20], [17, 21], [18, 22], [18, 22]], smooth(o.trim)); g.line(6, 18, 9, 18, o.trim[2]); g.line(6, 19, 9, 19, o.trim[1]); g.line(6, 4, 13, 4, o.trim[1]); g.line(6, 4, 8, 4, o.trim[3]); }
  if (kind === 'heavy') { for (const y of [5, 8, 11]) { g.line(6, y, 13, y, o.metal[0]); g.line(6, y - 1, 9, y - 1, o.metal[3]); } for (const x of [15, 18, 21]) g.line(x, 16, x, 19, o.metal[0]); g.line(14, 16, 21, 16, o.trim[2]); g.line(7, 14, 15, 14, o.trim[1]); g.px(22, 17, o.trim[3]); }
  if (o.accent) { g.line(6, 2, 13, 2, o.accent); if (kind !== 'light') g.line(7, 19, 21, 19, o.accent); }
  if (o.studs) for (const x of [8, 11, 14, 17]) g.px(x, 18, o.trim[3]);
  if (o.strap) { g.line(6, 10, 13, 10, LEATHER[0]); g.line(6, 9, 11, 9, LEATHER[2]); g.px(12, 10, o.trim[3]); }
  if (o.gem && (o.crest || o.strap || o.studs)) stone(g, 9, 6, o.gem);
  vein(g, o, [[8, 12], [18, 16], [12, 17], [10, 3]]);
};
export const WORN_ART: Record<string, Paint24> = { 'head-light': hood, 'head-medium': coif, 'head-heavy': helm, 'hands-light': hand('light'), 'hands-medium': hand('medium'), 'hands-heavy': hand('heavy'), 'feet-light': boot('light'), 'feet-medium': boot('medium'), 'feet-heavy': boot('heavy') };
