/**
 * The Warrior, crisp (from docs/mocks/hd-figures/knight.ts, which Kyle has seen and said yes to): black steel, crimson and
 * gold; a keeled great helm with two embers far back in the slit and a red plume, big caps on the shoulders, a tabard and a
 * ragged cloak. This is his shape; what he holds is knightarms.ts, and crispknightbody.ts puts it all in a pose.
 */
import { blob, cut, horn, loft, sculpt, type Part, type Shape } from './kit';
import { BLACK, BLADE, CLOAK, CLOTH, CRIMSON, EMBER, GOLD, LEATHER, STEEL, TRIM, WOOD, type Ramp } from './paint';

/** His palette. A dye or another look is a list of the same length in the same order. */
export const KNIGHT_PAINTS: readonly Ramp[] = [STEEL, TRIM, GOLD, CRIMSON, CLOAK, CLOTH, LEATHER, BLADE, BLACK, EMBER, WOOD];
export const paintNo = (r: Ramp) => KNIGHT_PAINTS.indexOf(r);
/** Thigh, shin, upper arm, forearm; where the hips and shoulders joint; the neck over the chest. */
export const TH = 0.475, SN = 0.445, UA = 0.31, FA = 0.29, HIPX = 0.115, SHX = 0.255, SHY = 0.42, NKY = 0.5;
const BONES = ['pel', 'ch', 'hd', 'thR', 'thL', 'snR', 'snL', 'ftR', 'ftL', 'uaR', 'uaL', 'faR', 'faL', 'paR', 'paL', 'sw', 'sh'] as const;
type P2 = [number, number][];
const side = (pts: P2, s: number): P2 => pts.map(([a, b]) => [a * s, b]);

function trunk(g: Record<string, Part>): void {
  // Hips: a mail-dark skirt, three plate lames, the belt.
  loft(g.pel, CLOTH, [[0.1, 0.12, 0.096], [0, 0.155, 0.122], [-0.16, 0.185, 0.146], [-0.24, 0.19, 0.15]]);
  // (A seat to his breeches: head over heels, the skirt's flat foot was all there was to see.)
  for (const s of [1, -1]) blob(g.pel, CLOTH, [0.11, 0.085, 0.13], [s * 0.078, -0.185, -0.012], [0, 0, 0], undefined, false, 10, 6);
  blob(g.pel, LEATHER, [0.045, 0.06, 0.145], [0, -0.2, 0.004], [0, 0, 0], undefined, false, 8, 6);
  for (const [y, r] of [[0.07, 0.144], [0.0, 0.17], [-0.075, 0.196]]) loft(g.pel, STEEL, [[y, r - 0.03, (r - 0.03) * 0.8, 0, 0, 2.3], [y - 0.075, r + 0.012, (r + 0.012) * 0.8, 0, 0, 2.3], [y - 0.09, r + 0.004, r * 0.8, 0, 0, 2.3]]);
  loft(g.pel, LEATHER, [[0.125, 0.136, 0.112], [0.075, 0.148, 0.12]]);
  cut(g.pel, GOLD, [[-0.036, 0.03], [0.036, 0.03], [0.036, -0.03], [-0.036, -0.03]], 0.02, [0, 0.1, 0.13], [0, 0, 0], 0.006);
  blob(g.pel, LEATHER, [0.05, 0.06, 0.035], [-0.15, 0.03, 0.07]);
  // Chest: a deep breastplate with a keel, a gold band at the waist, the chevrons, the scarf.
  loft(g.ch, CLOTH, [[0.12, 0.134, 0.108], [-0.02, 0.122, 0.1]]);
  loft(g.ch, STEEL, [[0.47, 0.12, 0.1, 0, -0.01], [0.43, 0.2, 0.135, 0, 0, 2.3, 0.0], [0.34, 0.242, 0.158, 0, 0.012, 2.4, 0.012], [0.23, 0.226, 0.16, 0, 0.02, 2.4, 0.03], [0.1, 0.158, 0.128, 0, 0.012, 2.2, 0.026], [0.05, 0.141, 0.116, 0, 0.004, 2.1, 0.01]], { seg: 24 });
  loft(g.ch, GOLD, [[0.07, 0.153, 0.124, 0, 0.004], [0.045, 0.153, 0.124, 0, 0.004]]);
  for (const s of [1, -1]) cut(g.ch, TRIM, side([[0, 0.09], [0.02, 0.085], [0.13, 0.0], [0.12, -0.02], [0, 0.06]], s), 0.012, [0, 0.245, 0.178], [-0.1, s * 0.42, 0]);
  loft(g.ch, CRIMSON, [[0.535, 0.1, 0.09, 0, 0.0], [0.5, 0.138, 0.118, 0, 0.006], [0.455, 0.152, 0.128, 0, 0.01], [0.42, 0.12, 0.1, 0, 0.01]], { seg: 12 });
}

function helm(h: Part): void {
  loft(h, STEEL, [[0.315, 0.05, 0.06, 0, -0.01], [0.295, 0.098, 0.112, 0, -0.005, 2.3], [0.23, 0.124, 0.138, 0, 0, 2.5, 0.012], [0.12, 0.128, 0.142, 0, 0, 2.5, 0.024], [0.03, 0.118, 0.13, 0, 0.004, 2.4, 0.026], [-0.025, 0.098, 0.11, 0, 0.012, 2.3, 0.03]], { seg: 24 });
  loft(h, TRIM, [[0.222, 0.13, 0.145, 0, 0, 2.5, 0.014], [0.196, 0.132, 0.148, 0, 0, 2.5, 0.016]], { seg: 24 });
  for (const s of [1, -1]) {
    cut(h, BLACK, side([[0.012, 0.016], [0.118, 0.032], [0.122, 0.002], [0.012, -0.018]], s), 0.02, [0, 0.16, 0.176], [0, s * 0.4, 0]);
    cut(h, EMBER, side([[0.042, 0.012], [0.074, 0.015], [0.074, -0.004], [0.042, -0.007]], s), 0.02, [0, 0.161, 0.183], [0, s * 0.4, 0]);
    for (const [x, y] of [[0.04, 0.07], [0.068, 0.085], [0.045, 0.03]]) cut(h, BLACK, [[-0.009, 0.007], [0.009, 0.007], [0.009, -0.007], [-0.009, -0.007]], 0.02, [x * s, y, 0.168 - x * 0.3], [0, s * 0.4, 0]);
  }
  cut(h, GOLD, [[-0.013, 0.13], [0.013, 0.13], [0.011, -0.15], [-0.011, -0.15]], 0.022, [0, 0.13, 0.166]);
  horn(h, TRIM, 0.022, 0.07, [0, 0.3, -0.005], [0, 0, 0]);
  for (const [y, z, l, a, r] of [[0.3, 0.03, 0.2, -0.25, 0.056], [0.3, -0.02, 0.25, -0.75, 0.064], [0.285, -0.07, 0.27, -1.2, 0.062], [0.25, -0.11, 0.26, -1.65, 0.05]]) horn(h, CRIMSON, r, l, [0, y, z], [a, 0, 0], -0.06, 7);
}

function limb(g: Record<string, Part>, s: 'R' | 'L'): void {
  const x = s === 'R' ? -1 : 1, T = g['th' + s], S = g['sn' + s], F = g['ft' + s], P = g['pa' + s], U = g['ua' + s], A = g['fa' + s];
  loft(T, CLOTH, [[0.03, 0.08, 0.08], [-0.21, 0.082, 0.086], [-TH, 0.058, 0.06]]);
  loft(T, STEEL, [[-0.07, 0.092, 0.1, 0, 0.004], [-0.2, 0.096, 0.106, 0, 0.008, 2.2, 0.014], [-0.36, 0.078, 0.086, 0, 0.008, 2.2, 0.014], [-0.39, 0.07, 0.077, 0, 0.004]]);
  // Knee, greave, a spur of steel at the side.
  blob(S, TRIM, [0.076, 0.084, 0.078], [0, 0.0, 0.028]);
  cut(S, STEEL, [[-0.05, 0.06], [0.02, 0.07], [0.05, 0], [0.0, -0.07], [-0.05, -0.05]], 0.016, [x * 0.08, 0, 0.0], [0, Math.PI / 2, 0], 0.004);
  loft(S, STEEL, [[-0.06, 0.07, 0.074, 0, 0.0], [-0.13, 0.084, 0.09, 0, -0.012, 2.1, 0.018], [-0.28, 0.066, 0.07, 0, 0, 2.1, 0.018], [-0.37, 0.062, 0.07, 0, 0.004, 2.1, 0.008], [-0.435, 0.078, 0.086, 0, 0.008]]);
  loft(S, GOLD, [[-0.05, 0.082, 0.086, 0, 0.004], [-0.072, 0.084, 0.088, 0, 0.004]]);
  // A big plated boot, pointed, the sole flat.
  loft(F, STEEL, [[-0.1, 0.066, 0.075, 0, 0, 2.5], [-0.02, 0.076, 0.082, 0, 0, 2.5], [0.08, 0.072, 0.066, 0, 0.016, 2.4], [0.17, 0.056, 0.044, 0, 0.038, 2.3], [0.235, 0.018, 0.02, 0, 0.06]], { rot: [Math.PI / 2, 0, 0], at: [0, -0.006, 0], seg: 14 });
  loft(F, TRIM, [[0.055, 0.079, 0.076, 0, 0.01, 2.4], [0.078, 0.077, 0.071, 0, 0.014, 2.4]], { rot: [Math.PI / 2, 0, 0], at: [0, -0.006, 0], seg: 14 });
  // Shoulder: a great rounded cap over two lames, gold at the edge (the shield side the bigger).
  const k = s === 'L' ? 1.1 : 1;
  for (const [y, r] of [[-0.1, 0.112], [-0.045, 0.126]]) loft(P, STEEL, [[y + 0.035, r * k * 0.86, r * k * 0.92], [y - 0.045, r * k * 1.02, r * k * 1.08], [y - 0.058, r * k * 0.98, r * k * 1.03]]);
  loft(P, GOLD, [[-0.003, 0.142 * k, 0.15 * k], [-0.026, 0.146 * k, 0.154 * k], [-0.03, 0.12 * k, 0.13 * k]]);
  loft(P, STEEL, [[0.118 * k, 0.03, 0.035], [0.1 * k, 0.085 * k, 0.09 * k], [0.058 * k, 0.126 * k, 0.133 * k], [-0.005, 0.14 * k, 0.148 * k]]);
  loft(P, TRIM, [[0.066 * k, 0.123 * k, 0.13 * k], [0.05 * k, 0.133 * k, 0.14 * k]]);
  loft(U, CLOTH, [[0.03, 0.07, 0.075], [-0.15, 0.07, 0.076], [-UA, 0.056, 0.058]]);
  loft(U, STEEL, [[-0.12, 0.076, 0.082], [-0.24, 0.07, 0.076], [-0.26, 0.062, 0.066]]);
  blob(A, TRIM, [0.068, 0.066, 0.07], [0, 0, -0.012]);
  horn(A, TRIM, 0.03, 0.07, [0, 0.0, -0.06], [-Math.PI / 2, 0, 0]);
  loft(A, STEEL, [[-0.04, 0.062, 0.064], [-0.1, 0.07, 0.072], [-0.17, 0.058, 0.06], [-0.185, 0.062, 0.064], [-0.235, 0.086, 0.088], [-0.245, 0.07, 0.07]]);
  loft(A, GOLD, [[-0.224, 0.083, 0.085], [-0.242, 0.089, 0.091]]);
  // The gauntlet: a square mailed fist, knuckles in bright steel.
  loft(A, CLOTH, [[-0.23, 0.05, 0.05, 0, 0, 3], [-0.3, 0.062, 0.066, 0, 0.004, 3.2], [-0.345, 0.052, 0.058, 0, 0.006, 3]]);
  loft(A, TRIM, [[-0.262, 0.056, 0.062, 0, 0.006, 3], [-0.3, 0.068, 0.073, 0, 0.007, 3.2], [-0.318, 0.06, 0.066, 0, 0.007, 3]]);
}

const shapes = new Map<string, Shape>();
/** His shape with what he fights with (knightarms.ts), sculpted the first time a Warrior of that kit is seen. */
export function knightShape(kit: string, arms: (g: Record<string, Part>) => void): Shape {
  let s = shapes.get(kit);
  if (!s) shapes.set(kit, (s = sculpt(BONES, KNIGHT_PAINTS, (g) => { trunk(g), helm(g.hd), limb(g, 'R'), limb(g, 'L'), arms(g); })));
  return s;
}
