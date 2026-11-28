/**
 * The pack's pictures for the worn four (docs/design/paper-doll.md): a hood, a mail coif, a helm; gloves, mail
 * mittens, gauntlets; boots, shod boots, sabatons; a pendant. On itemicons.ts's 12 by 12 grid, in their weight's
 * colours (leather browns, mail greys, plate steel), outlined there.
 */
import type { Paint } from './itemicons';

const DARK = '#14121a', GOLD = '#d9b13a', GOLD_HI = '#ffe08a';
const WEIGHT = { light: ['#8a5a30', '#5a3a1e', '#a8784a'], medium: ['#8a90a0', '#5a6070', '#b4bac8'], heavy: ['#c8ccd8', '#7a8090', '#eef2f5'] } as const;
type W = keyof typeof WEIGHT;

/** A hood falling to a cloak's shoulders; a coif's the same in mail, rounder and shorter. */
const hood = (w: W, mail: boolean): Paint => (px, line) => {
  const [a, b, hi] = WEIGHT[w];
  const rows: [number, number][] = mail ? [[4, 7], [3, 8], [2, 9], [2, 9], [2, 9], [2, 9], [2, 9], [1, 10], [1, 10], [1, 10]] : [[5, 6], [4, 7], [3, 8], [2, 9], [2, 9], [2, 9], [2, 9], [2, 9], [1, 10], [0, 11], [0, 11], [0, 11]];
  const top = mail ? 1 : 0;
  rows.forEach(([x0, x1], i) => line(x0, top + i, x1, top + i, mail && (i + top) % 2 ? b : a));
  // The light on its upper left, the shade down its right.
  line(rows[1][0], top + 1, rows[1][0], top + 4, hi), line(rows[3][1], top + 3, rows[3][1], top + rows.length - 1, b);
  // The face in the dark of it.
  for (let y = 4; y < 8; y++) line(4, y, 7, y, DARK);
  if (!mail) line(1, 9, 10, 9, b), px(5, 10, b), px(6, 10, b);
};

/** A helm: the dome, a slit to see through, cheek guards, a ridge. */
const helm = (): Paint => (px, line) => {
  const [a, b, hi] = WEIGHT.heavy;
  const rows: [number, number][] = [[4, 7], [3, 8], [2, 9], [2, 9], [2, 9], [2, 9], [2, 9], [2, 9], [2, 9], [3, 8]];
  rows.forEach(([x0, x1], i) => line(x0, i + 1, x1, i + 1, a));
  line(2, 3, 2, 8, hi), line(3, 2, 4, 2, hi), line(9, 3, 9, 10, b);
  line(6, 0, 6, 5, b), px(6, 1, hi);
  line(3, 6, 8, 6, DARK);
  for (let y = 7; y < 11; y++) line(5, y, 6, y, b);
};

/** A hand, fingers up: gloves split, mitts in one, gauntlets flared at the cuff with a knuckle plate. */
const hand = (w: W): Paint => (px, line) => {
  const [a, b, hi] = WEIGHT[w];
  for (let y = 5; y < 9; y++) line(2, y, 8, y, a);
  if (w === 'light') for (const x of [2, 4, 6, 8]) line(x, 1, x, 4, a);
  else for (let y = 1; y < 5; y++) line(2, y, 8, y, y % 2 ? a : b);
  line(9, 5, 10, 4, a), px(10, 3, a);
  line(2, 1, 2, 7, hi);
  const cuff = w === 'heavy' ? [1, 9] : [2, 8];
  for (let y = 9; y < 12; y++) line(cuff[0], y, cuff[1], y, y === 9 ? b : a);
  if (w === 'heavy') line(2, 5, 8, 5, hi), line(1, 11, 9, 11, b);
  line(8, 5, 8, 8, b);
};

/** A boot side on: the shaft, the foot to the right, a dark sole. Shod: an iron toe; sabatons: plated bands. */
const boot = (w: W): Paint => (px, line) => {
  const [a, b, hi] = WEIGHT[w === 'medium' ? 'light' : w];
  for (let y = 0; y < 8; y++) line(3, y, 7, y, w === 'heavy' && y % 3 === 2 ? b : a);
  for (let y = 8; y < 11; y++) line(3, y, 10, y, a);
  line(3, 0, 3, 9, hi), line(7, 1, 7, 7, b), line(3, 0, 7, 0, b);
  line(2, 11, 11, 11, DARK);
  if (w === 'medium') for (let y = 8; y < 11; y++) line(8, y, 10, y, WEIGHT.medium[y === 8 ? 2 : 0]);
  if (w === 'heavy') line(8, 8, 10, 8, hi), px(10, 9, b), px(10, 10, b);
};

/** An amulet: the chain coming down to a stone set in gold. */
const amulet: Paint = (px, line) => {
  line(1, 0, 5, 5, GOLD), line(10, 0, 6, 5, GOLD);
  for (let y = 6; y < 11; y++) { const h = y < 8 ? y - 5 : 10 - y + 1; line(6 - h, y, 5 + h, y, GOLD); }
  for (let y = 7; y < 10; y++) line(5, y, 6, y, '#5aa8c8');
  px(5, 7, '#cfeefa'), px(4, 7, GOLD_HI);
};

export const WORN_ICONS: Record<string, Paint> = {
  'head-light': hood('light', false), 'head-medium': hood('medium', true), 'head-heavy': helm(),
  'hands-light': hand('light'), 'hands-medium': hand('medium'), 'hands-heavy': hand('heavy'),
  'feet-light': boot('light'), 'feet-medium': boot('medium'), 'feet-heavy': boot('heavy'),
  neck: amulet,
};
