/**
 * The Mage, crisp: tall and thin, all robe and hat. Narrow shoulders under a dark mantle edged in gold, sleeves that bell
 * at the wrist, a belt with his book on it. The robe from the belt down and the two tails of his cloak are real cloth
 * (magerobe.ts); his legs are there to push it about, and only the toes of his boots show. The hat is magehat.ts, what he casts
 * with is magearms.ts, and crispmage.ts puts it all in a pose.
 */
import type { MageKit } from '../../../shared/spellbook';
import { blob, cut, loft, sculpt, type Part, type Shape } from './kit';
import { GOLD, LEATHER } from './paint';
import { makeMageArms } from './magearms';
import { hat, head } from './magehat';
import { M, MAGE_PAINTS } from './magepaint';
import { wrap } from './wrap';

/** Upper arm and forearm; where the hips and shoulders joint; the neck over the chest. (His legs are short for him and nearly straight, being only there to move the robe: knees would show through it.) */
export const UA = 0.3, FA = 0.29, HIPX = 0.075, SHX = 0.17, SHY = 0.405, NKY = 0.485, TH = 0.435, SN = 0.41;
/** How long the bell of a sleeve is from the elbow, and how much further its low side hangs. */
export const CUFF = { long: 0.225, hang: 0.15 };
const { ROBE, DARK, INNER, SKIN, BOOT, INK } = M;
const BONES = ['pel', 'ch', 'hd', 'ht', 'br', 'h1', 'h2', 'b1', 'b2', 'thR', 'thL', 'snR', 'snL', 'ftR', 'ftL', 'uaR', 'uaL', 'faR', 'faL', 'cfR', 'cfL', 'sw', 'bl', 'gl'] as const;

function trunk(g: Record<string, Part>): void {
  const p = g.pel, c = g.ch;
  loft(p, INNER, [[0.1, 0.095, 0.08], [-0.08, 0.115, 0.1], [-0.3, 0.12, 0.105]], { seg: 10 });
  // The belt over the top of the robe, an end of it hanging; a pouch behind, his book at the left hip.
  loft(p, LEATHER, [[0.15, 0.108, 0.09], [0.14, 0.122, 0.104], [0.075, 0.136, 0.118], [0.065, 0.126, 0.108]], { seg: 14 });
  cut(p, GOLD, [[-0.032, 0.032], [0.032, 0.032], [0.032, -0.032], [-0.032, -0.032]], 0.02, [0, 0.106, 0.118], [0, 0, 0], 0.005);
  cut(p, LEATHER, [[-0.022, 0.03], [0.022, 0.03], [0.02, -0.2], [0, -0.23], [-0.02, -0.2]], 0.014, [-0.04, 0.05, 0.15], [-0.2, -0.12, 0.05]);
  blob(p, LEATHER, [0.045, 0.055, 0.036], [-0.125, 0.02, -0.095], [0, 0.9, 0], undefined, false, 8, 6);
  const book: [number, number, number] = [0.172, -0.045, -0.035], turn: [number, number, number] = [0, 0.25, 0.12];
  cut(p, LEATHER, [[-0.062, 0.075], [0.062, 0.075], [0.062, -0.08], [-0.062, -0.08]], 0.05, book, [turn[0], turn[1] + Math.PI / 2, 0], 0.006);
  cut(p, GOLD, [[-0.066, 0.012], [0.066, 0.012], [0.066, -0.012], [-0.066, -0.012]], 0.07, book, [turn[0], turn[1] + Math.PI / 2, 0]);
  cut(p, INK, [[-0.014, 0.15], [0.014, 0.15], [0.014, 0.05], [-0.014, 0.05]], 0.066, book, [turn[0], turn[1] + Math.PI / 2, 0]);
  // The chest: slim, a dark front edged in gold.
  loft(c, ROBE, [[0.47, 0.06, 0.06, 0, -0.008], [0.41, 0.125, 0.09, 0, -0.004], [0.33, 0.152, 0.108, 0, 0.004], [0.23, 0.146, 0.11, 0, 0.008], [0.12, 0.118, 0.096, 0, 0.004], [0.02, 0.11, 0.094]], { seg: 16 });
  cut(c, DARK, [[-0.034, 0.36], [0.034, 0.36], [0.028, 0.02], [-0.028, 0.02]], 0.02, [0, 0, 0.108]);
  for (const s of [1, -1]) cut(c, GOLD, [[-0.007, 0.36], [0.007, 0.36], [0.007, 0.02], [-0.007, 0.02]], 0.026, [s * 0.036, 0, 0.106], [0, 0, -s * 0.012]);
  // The mantle, its hem waved and edged, and a standing collar.
  const mantle = (u: number, a: number, o: { set(x: number, y: number, z: number): unknown }, out = 0): void => {
    const k = Math.sin(Math.min(1, u * 1.25) * Math.PI * 0.5), low = 0.018 * Math.cos(7 * a) * u * u - 0.05 * u * u * Math.max(0, -Math.cos(a));
    o.set(Math.sin(a) * (0.07 + 0.155 * k + 0.014 * u + out), 0.5 - 0.235 * u ** 1.5 + low, Math.cos(a) * (0.072 + 0.088 * k + 0.014 * u + out) - 0.012);
  };
  wrap(c, DARK, 6, 21, (u, a, o) => mantle(u, a, o), { two: true });
  wrap(c, GOLD, 1, 21, (u, a, o) => mantle(0.9 + u * 0.13, a, o, 0.006));
  wrap(c, ROBE, 2, 14, (u, a, o) => o.set(Math.sin(a) * (0.1 - 0.022 * u), 0.565 - 0.1 * u, Math.cos(a) * (0.102 - 0.02 * u) - 0.012 + 0.004 * u), { two: true });
}

function limb(g: Record<string, Part>, s: 'R' | 'L'): void {
  const T = g['th' + s], S = g['sn' + s], F = g['ft' + s], U = g['ua' + s], A = g['fa' + s], C = g['cf' + s];
  loft(T, INNER, [[0.03, 0.07, 0.072], [-0.25, 0.06, 0.062], [-TH, 0.05, 0.052]], { seg: 8 });
  loft(S, INNER, [[0.03, 0.05, 0.052], [-0.2, 0.046, 0.05]], { seg: 8 }), loft(S, BOOT, [[-0.19, 0.056, 0.06], [-0.24, 0.05, 0.054], [-SN, 0.04, 0.046]], { seg: 9 });
  // (Soft boots, the toes long and turned up a little.)
  loft(F, BOOT, [[-0.08, 0.044, 0.052], [-0.02, 0.054, 0.062], [0.07, 0.052, 0.046, 0, 0.018], [0.16, 0.038, 0.03, 0, 0.034], [0.24, 0.008, 0.01, 0, 0.012]], { rot: [Math.PI / 2, 0, 0], at: [0, -0.008, 0], seg: 10 });
  loft(U, ROBE, [[0.0, 0.044, 0.048], [-0.1, 0.054, 0.058], [-UA, 0.05, 0.052]], { seg: 10 }), blob(A, ROBE, [0.052, 0.052, 0.054], [0, 0, 0], [0, 0, 0], undefined, false, 9, 7);
  loft(A, INNER, [[0, 0.036, 0.038], [-0.2, 0.034, 0.036], [-0.25, 0.028, 0.032]], { seg: 8 });
  // The hands: the right a fist round what he holds, the left long and open.
  if (s === 'R') loft(A, SKIN, [[-0.23, 0.024, 0.028], [-0.285, 0.036, 0.045, 0, 0.004, 3], [-0.335, 0.029, 0.04, 0, 0.01, 3]], { seg: 9 });
  else loft(A, SKIN, [[-0.23, 0.024, 0.027], [-0.285, 0.024, 0.044, 0, 0, 3], [-0.335, 0.02, 0.042, 0, 0.004, 3], [-0.385, 0.012, 0.026, 0, 0.012, 3]], { seg: 9 }), loft(A, SKIN, [[-0.265, 0.014, 0.016, 0, 0], [-0.325, 0.01, 0.012, 0, 0]], { seg: 5, at: [0, 0, 0.034], rot: [-0.5, 0, 0] });
  // The bell: cut on the slant, its low side (+z) hanging.
  const bell = (u: number, a: number, o: { set(x: number, y: number, z: number): unknown }, out = 0): void => {
    const low = Math.max(0, Math.cos(a)), r = 0.05 + 0.034 * u ** 1.6 + out;
    o.set(Math.sin(a) * r, -u * (CUFF.long + CUFF.hang * low * u), Math.cos(a) * r * (1 + 0.25 * u) + 0.03 * u + 0.055 * low * u * u);
  };
  wrap(C, ROBE, 5, 12, (u, a, o) => bell(u, a, o)), wrap(C, INNER, 4, 12, (u, a, o) => bell(u, -a, o, -0.006)), wrap(C, DARK, 1, 12, (u, a, o) => bell(0.86 + u * 0.15, a, o, 0.006));
}

const shapes = new Map<string, Shape>();
/** His shape with this in his hand, sculpted the first time one is seen; `look` says his hair (looks3d.ts). */
export function mageShape(kit: MageKit, look: number): Shape {
  const k = `${kit}:${look}`;
  let s = shapes.get(k);
  if (!s) shapes.set(k, (s = sculpt(BONES, MAGE_PAINTS, (g) => { trunk(g), hat(g), head(g, look), limb(g, 'R'), limb(g, 'L'), makeMageArms(g, kit); })));
  return s;
}
