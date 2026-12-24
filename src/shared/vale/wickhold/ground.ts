/**
 * Wickhold's ground, remade (docs/design/wickhold.md): 76 wide, 108 deep, one way up. The lower quarter is 0, Lantern Square 6,
 * the landing of the Kirk Steps and the terrace right of it 8.5, Kirkhill and the Gate Road 11. The rules stay flat: every drop
 * here has a wall or a rail along it (plan.ts), so nobody ever stands where the drawing would tip them over. Pure.
 */
import { lines, type Grid } from '../grid.js';
import type { Pave } from '../things.js';

export const TW = 76, TH = 108;
export const LOW = 0, SQUARE = 6, LANDING = 8.5, HILL = 11;
/** Where the town puts you down: the square's south lip, the Lantern twelve ahead. */
export const ARRIVE = { x: 38.5, y: 88.8 };

/** A flight of stairs, climbing north: its box, and the heights at its foot and head. `n`: how many steps are drawn. */
export interface Flight { x: number; y: number; w: number; h: number; lo: number; hi: number; n: number; mat?: 'flags' | 'rough' }
export const RAT_STEPS: Flight = { x: 35, y: 90.6, w: 7, h: 8, lo: LOW, hi: SQUARE, n: 20 };
export const KIRK_LOWER: Flight = { x: 35, y: 57, w: 7, h: 6.5, lo: SQUARE, hi: LANDING, n: 9, mat: 'flags' };
export const KIRK_UPPER: Flight = { x: 35, y: 42, w: 7, h: 7.5, lo: LANDING, hi: HILL, n: 9, mat: 'flags' };
/** Up from the square's right hand on to the terrace, in line with the Gate Road. */
export const MARKET_STEPS: Flight = { x: 53.4, y: 57, w: 5.2, h: 6.5, lo: SQUARE, hi: LANDING, n: 9 };
/** The Gate Road's own climb: a slope, for carts. */
export const GATE_RISE: Flight = { x: 53, y: 42, w: 6, h: 8, lo: LANDING, hi: HILL, n: 0 };
export const EAST_STEPS: Flight = { x: 53.4, y: 66.5, w: 3.8, h: 8.5, lo: LOW, hi: SQUARE, n: 21, mat: 'rough' };
export const FLIGHTS = [RAT_STEPS, KIRK_LOWER, KIRK_UPPER, MARKET_STEPS, EAST_STEPS];

/** The edges: where the square's shelf ends south and east, and the low ground of the Old Quarter begins. */
export const LIP = 90.6, EAST = 53.1, QUARTER = { x: 16.6, y: 87 }, ROW_TOP = 75;

const on = (f: Flight, x: number, y: number) => x > f.x && x < f.x + f.w && y > f.y && y < f.y + f.h;
const up = (f: Flight, y: number) => f.hi + ((f.lo - f.hi) * (y - f.y)) / f.h;
const mix = (a: number, b: number, k: number) => a + (b - a) * Math.max(0, Math.min(1, k));

export function heightOf(x: number, y: number): number {
  // Past the walls: the land falls away from the gate; south of the lower quarter there is only the gorge.
  if (y > TH) return mix(LOW, -20, (y - TH) / 2.4);
  if (y < 0) return mix(HILL, HILL - 7, -y / 46) + (x > 51 && x < 61 ? 0 : 1.2 * Math.sin(x * 0.17) * Math.min(1, -y / 10));
  if (x < 0 || x > TW) return mix(y > 66 ? LOW : HILL - 2, -6, Math.max(-x, x - TW) / 40);
  for (const f of [...FLIGHTS, GATE_RISE]) if (on(f, x, y)) return up(f, y);
  if (y > LIP || (x < QUARTER.x && y > QUARTER.y) || (x > EAST && y > ROW_TOP)) return LOW;
  if (y > 63.5) return SQUARE;
  if (x > 35) return y > 42 ? LANDING : HILL;
  // West of the Kirk Steps: the hall and the back rows on the square's level, the graves on the slope over them.
  if (x > 28) return y > 55.4 ? SQUARE : y > 49.5 ? LANDING - 1 : y > 42 ? LANDING + 0.6 : HILL;
  return y > 59 ? SQUARE : y > 51.4 ? SQUARE + 1 : mix(HILL, LANDING, (y - 42) / 9.4);
}

const SHARP_X = [QUARTER.x, 28, 35, 42, EAST - 0.1, 53.4, 57.2, 58.6, 59];
const SHARP_Y = [42, 49.5, 51.4, 55.4, 57, 59, 63.5, 66.5, ROW_TOP, QUARTER.y, LIP];
export const GRID: Grid = {
  xs: lines(-48, TW + 48, 3, [0, ...SHARP_X, TW], [-24, 100]), ys: lines(-60, TH + 12, 3, [0, ...SHARP_Y, TH], [50, 98.6]), up: heightOf,
};

const p = (mat: Pave['mat'], x: number, y: number, w: number, h: number, more: Partial<Pave> = {}): Pave => ({ mat, x, y, w, h, ...more });
/** What the streets are laid with: cobbles everywhere, and over them (later wins): */
export function paving(swept: boolean): Pave[] {
  return [
    // Outside the walls, the churchyard, the tower's green, the drying green, the pond's banks, Perrin's plot.
    p('grass', -60, -70, 200, 70), p('earth', -60, 108, 200, 20), p('grass', 11.6, 24, 15.6, 28), p('grass', 3, 3, 40, 21), p('grass', 60, 29.4, 13.5, 12.4), p('grass', 58.4, 84.4, 15, 10.6), p('grass', 43.6, 92, 12, 10.6, { round: true }), p('grass', 8.4, 79.6, 9.4, 7),
    // Trodden earth: the butts, the masons' yard, the lower quarter's yards, the Old Quarter, the verges of the Gate Road.
    p('earth', 59.4, 51.4, 13.6, 11.4), p('earth', 58.4, 64.4, 15, 10), p('earth', 57.8, 80.4, 15.8, 4.4), p('earth', 3, 87.4, 13.2, 12), p('earth', 30.2, 91, 4.4, 9), p('earth', 60, 14, 13.4, 8), p('earth', 50.2, 6, 2.8, 32), p('earth', 59, 6, 2.6, 34),
    p('earth', 3, 101.4, 14, 6), p('earth', 57.8, 101.4, 15.8, 6), p('earth', 17.4, 80, 13, 9.6), p('earth', 60, 14, 1.6, 16),
    // The carts' line down Rat Lane and the Gate Road; mud where they turn, till the lanes are cleared.
    p('mud', 5, 104.4, 66, 0, { line: 0.9 }), p('mud', 17.6, 101.6, 12.4, 3.6, { round: true }), p('mud', 42.6, 99.6, 14, 4, { round: true }),
    ...(swept ? [] : [p('mud', 52.6, 4, 7, 9, { round: true }), p('mud', 44.6, 83, 7, 5, { round: true }), p('mud', 19, 81.6, 9, 5, { round: true }), p('mud', 55.4, 14, 0.8, 24, { line: 0.7 })]),
    // Flagstones: round the Lantern, before the hall, the landing and the terrace, the Kirk Close.
    p('flags', 30.4, 70, 12.4, 12.8, { round: true }), p('flags', 23, 63.5, 12, 2.8), p('flags', 35, 57, 7, 6.6), p('flags', 28.4, 37, 31, 5), p('flags', 35, 42, 7, 15), p('flags', 42, 50.2, 17, 2.6), p('flags', 38.5, 57, 0, 26, { line: 1.3 }),
  ];
}
