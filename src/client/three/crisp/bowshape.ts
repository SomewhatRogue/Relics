/**
 * What the crisp Ranger shoots with: the yew longbow near her own height, the short bow with its curled tips, and the crossbow
 * (stock, steel arms, stirrup, winding handles); an arrow or a bolt, and the short sword at her hip. A bow lies along its
 * bone's y and shoots along z; its limbs are bones of their own (bowflex.ts bends them). The string is bowline.ts.
 */
import type { Limbs } from './bowflex';
import { cut, horn, loft, thorn, type Part } from './kit';
import { BLADE, GOLD, IRON, LEATHER } from './paint';
import { R } from './rangerpaint';

export type BowKind = 'longbow' | 'shortbow' | 'crossbow';
export interface BowSpec extends Limbs {
  /** An arrow's (a bolt's) length, and how far over the hand it lies. */
  arrow: number; over: number;
}
export const BOWS: Record<BowKind, BowSpec> = {
  longbow: { grip: 0.06, seg: 0.268, rest: [0.05, 0.13, 0.26], give: [0.2, 0.46, 0.7], arrow: 0.88, over: 0.035 },
  shortbow: { grip: 0.05, seg: 0.17, rest: [0.3, 0.16, -0.5], give: [0.3, 0.62, 0.95], arrow: 0.74, over: 0.03 },
  crossbow: { grip: 0.03, seg: 0.125, rest: [0.1, 0.3, 0.5], give: [0.15, 0.35, 0.5], arrow: 0.42, over: 0.075 },
};
/** Along a crossbow's stock from the hand under it: the arms, the nut that holds the string, the handle on its trigger, the winding handles. */
export const STOCK = { prod: 0.24, nut: -0.12, trigger: -0.27, crank: -0.37, butt: -0.55, stirrup: 0.37, up: 0.06 };
/** Where the winding handles turn, and how wide they stand. */
export const CRANK = { r: 0.085, x: 0.1 };
/** The short sword's edge, from the fist: where its trail runs. */
export const SWORD = { base: 0.14, tip: 0.66 };

const side: [number, number, number] = [0, Math.PI / 2, 0];

function sword(w: Part, b: Part): void {
  loft(w, LEATHER, [[0.075, 0.017, 0.02], [0.02, 0.02, 0.023], [-0.05, 0.018, 0.02]], { seg: 6 });
  loft(w, GOLD, [[0.12, 0.012, 0.012], [0.1, 0.03, 0.03], [0.072, 0.022, 0.022]], { seg: 6 });
  cut(w, GOLD, [[-0.085, 0.004], [0.085, 0.004], [0.09, -0.024], [-0.09, -0.024]], 0.036, [0, -0.055, 0], side, 0.005);
  for (const s of [1, -1]) cut(b, BLADE, [[0, -0.075], [0.036 * s, -0.075], [0.04 * s, -0.46], [0, -0.63]], 0.012, [0, 0, 0], side, 0.004);
}

/** An arrow along z from its nock: the shaft, a broad head, three pale feathers. */
function arrow(a: Part, long: number, bolt: boolean): void {
  const lie: [number, number, number] = [Math.PI / 2, 0, 0], r = bolt ? 0.018 : 0.0135;
  loft(a, R.YEW, [[0, r, r], [long - 0.05, r, r]], { seg: 5, rot: lie });
  loft(a, BLADE, [[long - 0.07, 0.012, 0.012], [long - 0.045, 0.036, 0.016], [long + 0.045, 0.002, 0.002]], { seg: 4, rot: lie });
  const l = bolt ? 0.09 : 0.15;
  for (const t of [Math.PI / 2, Math.PI / 2 + 2.1, Math.PI / 2 - 2.1]) cut(a, R.FEATHER, [[0.03, 0.004], [0.045, 0.045], [l + 0.02, 0.04], [l + 0.05, 0.004]], 0.008, [0, 0, 0], [t, -Math.PI / 2, 0]);
}

function bow(g: Record<string, Part>, kind: 'longbow' | 'shortbow'): void {
  const long = kind === 'longbow', b = BOWS[kind], r = long ? [0.026, 0.024, 0.019, 0.01] : [0.026, 0.025, 0.02, 0.012];
  loft(g.bw, R.YEW, [[b.grip + 0.02, 0.026, 0.03], [-b.grip - 0.02, 0.026, 0.03]], { seg: 8 });
  loft(g.bw, LEATHER, [[0.075, 0.03, 0.034], [-0.075, 0.03, 0.034]], { seg: 8 });
  for (const y of [0.085, -0.085]) loft(g.bw, GOLD, [[y + 0.012, 0.031, 0.035], [y - 0.012, 0.031, 0.035]], { seg: 8 });
  for (const s of ['u', 'd']) for (let i = 0; i < 3; i++) {
    loft(g[s + (i + 1)], R.YEW, [[-0.012, r[i], r[i] * 0.95], [b.seg + 0.008, r[i + 1], r[i + 1] * 0.95]], { seg: 6 });
    if (i === 1 && !long) loft(g[s + 2], LEATHER, [[b.seg * 0.75, r[2] + 0.004, r[2] + 0.004], [b.seg * 0.5, r[2] + 0.006, r[2] + 0.006]], { seg: 6 });
  }
  // (Horn tips, that take the string.)
  for (const s of ['u3', 'd3']) horn(g[s], R.FEATHER, 0.017, long ? 0.07 : 0.06, [0, b.seg - 0.01, 0], [long ? 0.25 : 0.5, 0, 0], 0, 5);
}

function crossbow(g: Record<string, Part>): void {
  const S = STOCK, y = S.up - 0.02, lie: [number, number, number] = [Math.PI / 2, 0, 0], b = BOWS.crossbow;
  // The stock, deep at the butt; a brass plate, the groove, the nut, the trigger under it.
  loft(g.bw, R.YEW, [[S.butt, 0.03, 0.062, 0, 0.045, 3], [S.butt + 0.12, 0.028, 0.046, 0, 0.022, 3], [S.crank + 0.1, 0.03, 0.034, 0, 0, 3], [0.05, 0.032, 0.034, 0, 0, 3], [S.prod + 0.05, 0.028, 0.03, 0, 0, 3]], { seg: 8, at: [0, y, 0], rot: lie });
  loft(g.bw, GOLD, [[S.butt - 0.012, 0.032, 0.064, 0, 0.045, 3], [S.butt + 0.02, 0.032, 0.062, 0, 0.042, 3]], { seg: 8, at: [0, y, 0], rot: lie });
  loft(g.bw, IRON, [[-0.02, 0.034, 0.034], [0.02, 0.034, 0.034]], { seg: 8, at: [0, y + 0.025, S.nut - 0.03], rot: [0, 0, Math.PI / 2] });
  cut(g.bw, IRON, [[0, 0], [0.1, -0.03], [0.13, -0.05], [0.12, -0.065], [0, -0.03]], 0.014, [0, y - 0.03, S.trigger + 0.09], [0, Math.PI / 2, 0]);
  loft(g.bw, IRON, [[S.prod - 0.035, 0.044, 0.04, 0, 0, 3], [S.prod + 0.04, 0.04, 0.038, 0, 0, 3]], { seg: 8, at: [0, y, 0], rot: lie });
  // The stirrup.
  for (const s of [1, -1]) loft(g.bw, IRON, [[S.prod + 0.03, 0.012, 0.012, s * 0.03], [S.stirrup - 0.03, 0.013, 0.013, s * 0.062], [S.stirrup, 0.013, 0.013, s * 0.05]], { seg: 5, at: [0, y, 0], rot: lie });
  loft(g.bw, IRON, [[-0.062, 0.013, 0.015], [0.062, 0.013, 0.015]], { seg: 5, at: [0, y, S.stirrup], rot: [0, 0, Math.PI / 2] });
  // The steel arms, thick at the root.
  const r = [0.026, 0.024, 0.02, 0.013];
  for (const s of ['u', 'd']) for (let i = 0; i < 3; i++) loft(g[s + (i + 1)], IRON, [[-0.01, r[i] * 1.15, r[i] * 0.8], [b.seg + 0.006, r[i + 1] * 1.15, r[i + 1] * 0.8]], { seg: 6 });
  for (const s of ['u3', 'd3']) thorn(g[s], IRON, 0.018, 0.035, [0, b.seg, 0], [0, 0, 0], 0, 5);
  // The winding handles: an axle through the stock, a crank and a grip at each end, set opposite ways.
  loft(g.cr, IRON, [[-CRANK.x + 0.03, 0.012, 0.012], [CRANK.x - 0.03, 0.012, 0.012]], { seg: 5, rot: [0, 0, Math.PI / 2] });
  for (const s of [1, -1]) {
    loft(g.cr, IRON, [[0, 0.011, 0.013], [CRANK.r * s, 0.011, 0.013]], { seg: 5, at: [-s * (CRANK.x - 0.035), 0, 0] });
    loft(g.cr, LEATHER, [[-0.03, 0.017, 0.017], [0.035, 0.017, 0.017]], { seg: 6, at: [-s * CRANK.x, CRANK.r * s, 0], rot: [0, 0, Math.PI / 2] });
  }
}

export function makeArms(g: Record<string, Part>, kind: BowKind): void {
  sword(g.sw, g.bl);
  kind === 'crossbow' ? crossbow(g) : bow(g, kind);
  arrow(g.ar, BOWS[kind].arrow, kind === 'crossbow');
}
