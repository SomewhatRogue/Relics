/**
 * The Rogue, crisp: lean, made to be seen low and from behind. A hood drawn to a point with a crease down it and nothing in it but two
 * eyes, a plum wrap over the mouth whose torn ends stream behind (crisprogue.ts hangs them), a ragged cloak no longer than the belt, straps
 * crossed over it, pale bindings on shins and forearms so every step and cut reads. What is in the hands is roguearms.ts.
 */
import { blob, cut, horn, loft, sculpt, thorn, type Part, type Ring, type Shape } from './kit';
import { BLACK, BLADE, GOLD, IRON } from './paint';
import { gauntlet, makeRogueArms, type RogueKit } from './roguearms';
import { D, ROGUE_PAINTS } from './roguepaint';

/** Thigh, shin, upper arm, forearm; where the hips and shoulders joint; the neck over the chest. */
export const TH = 0.475, SN = 0.445, UA = 0.3, FA = 0.29, HIPX = 0.09, SHX = 0.19, SHY = 0.4, NKY = 0.46;
const { HOOD, WRAP, JERKIN, HOSE, BAND, STRAP, BONE, EYE } = D;
const BONES = ['pel', 'ch', 'hd', 'thR', 'thL', 'snR', 'snL', 'ftR', 'ftL', 'uaR', 'uaL', 'faR', 'faL', 'hr', 'hl', 'br', 'bl', 'pp'] as const;

function trunk(g: Record<string, Part>, kit: RogueKit): void {
  // Hips: hose, a sash of the wrap's plum under a broad belt, a torn flap before and behind, a pouch at each side.
  loft(g.pel, HOSE, [[0.08, 0.098, 0.082], [-0.06, 0.128, 0.104], [-0.13, 0.1, 0.08]], { seg: 10 });
  loft(g.pel, WRAP, [[0.15, 0.1, 0.084], [0.135, 0.112, 0.094], [0.08, 0.12, 0.1]], { seg: 12 });
  loft(g.pel, STRAP, [[0.09, 0.122, 0.102], [0.08, 0.132, 0.112], [0.025, 0.138, 0.117], [0.015, 0.128, 0.108]], { seg: 12 });
  cut(g.pel, GOLD, [[-0.028, 0.028], [0.028, 0.028], [0.028, -0.028], [-0.028, -0.028]], 0.02, [0, 0.052, 0.118], [0, 0, 0], 0.005);
  for (const [z, l] of [[0.112, 0.24], [-0.118, 0.2]]) cut(g.pel, D.CLOAK, [[-0.066, 0.03], [0.066, 0.03], [0.074, -l * 0.8], [0.04, -l * 0.7], [0.012, -l], [-0.03, -l * 0.72], [-0.07, -l * 0.96]], 0.016, [0, 0.02, z], [z > 0 ? -0.1 : 0.1, 0, 0]);
  for (const s of [1, -1]) blob(g.pel, STRAP, [0.034, 0.045, 0.045], [s * 0.135, 0.0, 0.05], [0, 0, 0], undefined, false, 7, 6);
  // Chest: a slim jerkin, two straps crossed over it before and behind, a gold ring where they meet.
  loft(g.ch, JERKIN, [[0.45, 0.075, 0.068, 0, -0.012], [0.41, 0.14, 0.095, 0, -0.004], [0.32, 0.168, 0.112, 0, 0.004], [0.2, 0.146, 0.106, 0, 0.008], [0.1, 0.112, 0.09], [0.02, 0.1, 0.084]], { seg: 14 });
  // The cape over the shoulders: short, its points uneven and longest behind.
  loft(g.ch, HOOD, [[0.5, 0.072, 0.078, 0, -0.008], [0.45, 0.13, 0.112, 0, -0.01], [0.405, 0.19, 0.138, 0, -0.012], [0.35, 0.226, 0.158, 0, -0.014], [0.34, 0.21, 0.146, 0, -0.014]], { seg: 16 });
  const points = [0.05, 0.075, 0.1, 0.13, 0.16, 0.12, 0.17, 0.11, 0.08, 0.06];
  points.forEach((l, i) => { const a = ((i + 0.5) / points.length) * Math.PI * 2; cut(g.ch, HOOD, [[-0.075, 0.03], [0.075, 0.03], [0.02, -l]], 0.016, [Math.sin(a) * 0.212, 0.355, Math.cos(a) * 0.15 - 0.014], [-0.2 * Math.cos(a), a, 0]); });
  for (const s of [1, -1]) loft(g.ch, STRAP, [[0.022, 0.2, 0.136, 0, -0.012], [-0.022, 0.2, 0.136, 0, -0.012]], { seg: 14, at: [0, 0.215, 0], rot: [0, 0, s * 0.78] });
  for (const z of [0.132, -0.158]) blob(g.ch, GOLD, [0.03, 0.03, 0.014], [0, 0.215, z], [0, 0, 0], undefined, false, 8, 4);
  // The daggers' kit has its throwing knives on the strap across his breast.
  if (kit === 'daggers') for (const k of [-0.1, -0.045, 0.06]) knife(g.ch, k, 0.225 + k);
  // The wrap round the neck, wound twice.
  loft(g.ch, WRAP, [[0.545, 0.07, 0.072, 0, 0.0], [0.525, 0.092, 0.094, 0, -0.002], [0.49, 0.106, 0.108, 0, -0.004], [0.468, 0.1, 0.1, 0, -0.006]], { seg: 12, rot: [0.1, 0, 0.07] });
  loft(g.ch, WRAP, [[0.495, 0.1, 0.1, 0, -0.006], [0.47, 0.122, 0.12, 0, -0.012], [0.44, 0.126, 0.122, 0, -0.014], [0.428, 0.11, 0.108, 0, -0.012]], { seg: 12, rot: [-0.04, 0, -0.08] });
}
/** One throwing knife hung on the strap: a gold ring, a dark grip, a slip of steel. */
function knife(c: Part, x: number, y: number): void {
  loft(c, BLADE, [[0.03, 0.013, 0.007], [-0.045, 0.012, 0.006], [-0.085, 0.002, 0.002]], { seg: 4, flat: true, at: [x, y, 0.146], rot: [0, 0, 0.75] });
  loft(c, IRON, [[0.07, 0.009, 0.009], [0.028, 0.011, 0.011]], { seg: 5, at: [x, y, 0.146], rot: [0, 0, 0.75] });
  blob(c, GOLD, [0.016, 0.016, 0.01], [x - 0.05, y + 0.055, 0.146], [0, 0, 0], undefined, false, 6, 4);
}

function head(h: Part, mask: boolean): void {
  // Nothing in the hood but dark, two eyes, and the wrap up over the nose.
  blob(h, BLACK, [0.104, 0.13, 0.1], [0, 0.14, 0.046]);
  for (const s of [1, -1]) cut(h, EYE, [[-0.024, -0.003], [0.018, 0.017], [0.026, 0.008], [0.008, -0.011]].map(([x, y]) => [x * s, y] as [number, number]), 0.012, [s * 0.043, 0.148, 0.146], [0, s * 0.3, 0]);
  loft(h, WRAP, [[0.1, 0.07, 0.092, 0, 0.056, 2, 0.012], [0.084, 0.08, 0.1, 0, 0.056, 2, 0.014], [0.02, 0.078, 0.09, 0, 0.044], [-0.05, 0.068, 0.074, 0, 0.016]], { seg: 12 });
  if (mask) {
    blob(h, BONE, [0.076, 0.094, 0.05], [0, 0.128, 0.092], [0, 0, 0], (v) => { if (v.y < 0) v.x *= 1 + v.y * 0.42; });
    for (const s of [1, -1]) cut(h, BLACK, [[-0.026, -0.008], [0.016, 0.016], [0.026, 0.004], [0.006, -0.014]].map(([x, y]) => [x * s, y] as [number, number]), 0.012, [s * 0.034, 0.142, 0.138], [0, s * 0.3, 0]);
    cut(h, BLACK, [[-0.004, 0.03], [0.004, 0.03], [0.002, -0.035], [-0.002, -0.035]], 0.01, [0, 0.07, 0.136]);
  }
  // The hood: narrow at the crown, creased to a ridge from the brow over and down behind, its point fallen back.
  blob(h, HOOD, [0.138, 0.168, 0.156], [0, 0.142, -0.036], [0, 0, 0], (v) => {
    const r = Math.max(0, 1 - Math.abs(v.x) * 2.6);
    if (v.z < 0.45) (v.y += Math.max(0, v.y) * 0.16 * (0.5 - v.z)), (v.z -= r * 0.1 * Math.max(0, -v.z)), (v.y += r * 0.16 * Math.max(0, v.y));
    if (v.y > 0) v.x *= 1 - 0.3 * v.y;
    if (v.y < -0.2) v.x *= 0.92;
    // (Cut off flat before his face: the rim is the edge of it.)
    if (v.z > 0.25) v.z = 0.25 + (v.z - 0.25) * 0.2;
  }, false, 16, 11);
  const rim: Ring[] = [[-0.03, 0.13, 0.162], [0.05, 0.128, 0.166], [0.105, 0.12, 0.162], [0.112, 0.106, 0.147], [0.04, 0.1, 0.136]];
  loft(h, HOOD, rim, { seg: 14, open: true, at: [0, 0.148, 0], rot: [Math.PI / 2 - 0.06, 0, 0] });
  // (The peak over the brow, and the point behind.)
  thorn(h, HOOD, 0.045, 0.07, [0, 0.3, 0.06], [1.45, 0, 0], 0, 5);
  horn(h, HOOD, 0.082, 0.3, [0, 0.265, -0.1], [-2.12, 0, 0], -0.05, 6);
}

function limb(g: Record<string, Part>, s: 'R' | 'L', kit: RogueKit): void {
  const T = g['th' + s], S = g['sn' + s], F = g['ft' + s], U = g['ua' + s], A = g['fa' + s];
  loft(T, HOSE, [[0.03, 0.068, 0.072], [-0.12, 0.073, 0.081], [-0.32, 0.055, 0.062], [-TH, 0.044, 0.049]], { seg: 10 });
  loft(T, STRAP, [[-0.2, 0.069, 0.076], [-0.235, 0.067, 0.074]], { seg: 10 });
  // Knee; the shin bound from under it to the ankle, a dark gap between the turns; a soft shoe with a pointed toe.
  blob(S, JERKIN, [0.052, 0.056, 0.058], [0, 0, 0.012], [0, 0, 0], undefined, false, 8, 6);
  loft(S, HOSE, [[0, 0.045, 0.05], [-0.12, 0.05, 0.058, 0, -0.012], [-0.4, 0.034, 0.04]], { seg: 8 });
  for (const [y, r] of [[-0.09, 0.058], [-0.165, 0.057], [-0.24, 0.051], [-0.315, 0.045], [-0.385, 0.042]]) loft(S, BAND, [[y + 0.028, r * 0.95, r * 1.08, 0, -0.01], [y, r, r * 1.14, 0, -0.01], [y - 0.028, r * 0.93, r * 1.06, 0, -0.008]], { seg: 9, rot: [0, 0, y * 0.3 * (s === 'R' ? 1 : -1)] });
  loft(F, JERKIN, [[-0.08, 0.036, 0.046, 0, 0, 2.3], [-0.02, 0.048, 0.056, 0, 0, 2.4], [0.07, 0.049, 0.042, 0, 0.02, 2.2], [0.15, 0.036, 0.028, 0, 0.04], [0.225, 0.006, 0.008, 0, 0.044]], { rot: [Math.PI / 2, 0, 0], at: [0, -0.008, 0], seg: 10 });
  loft(F, STRAP, [[0.06, 0.053, 0.046, 0, 0.018, 2.2], [0.085, 0.051, 0.042, 0, 0.022, 2.2]], { rot: [Math.PI / 2, 0, 0], at: [0, -0.008, 0], seg: 10 });
  // Arms: a leather cap at the shoulder, a dark sleeve, the forearm bound (or plated, for the claws), dark gloves.
  loft(U, JERKIN, [[0.0, 0.046, 0.05], [-0.1, 0.055, 0.06], [-0.2, 0.05, 0.054], [-UA, 0.041, 0.044]], { seg: 9 });
  blob(U, STRAP, [0.062, 0.06, 0.064], [0, -0.02, 0], [0, 0, 0], undefined, false, 8, 6), loft(U, GOLD, [[-0.064, 0.055, 0.058], [-0.082, 0.054, 0.058]], { seg: 9 });
  blob(A, JERKIN, [0.044, 0.046, 0.046], [0, 0, 0], [0, 0, 0], undefined, false, 8, 6);
  loft(A, JERKIN, [[0, 0.04, 0.043], [-0.25, 0.034, 0.036]], { seg: 8 });
  if (kit === 'rapier') gauntlet(A);
  else for (const [y, r] of [[-0.075, 0.05], [-0.135, 0.049], [-0.195, 0.045]]) loft(A, BAND, [[y + 0.024, r * 0.94, r * 0.98], [y, r, r * 1.05], [y - 0.024, r * 0.93, r * 0.97]], { seg: 8 });
  loft(A, STRAP, [[-0.225, 0.035, 0.037], [-0.285, 0.043, 0.048, 0, 0.004, 3], [-0.335, 0.034, 0.04, 0, 0.006, 3]], { seg: 9 });
}

const shapes = new Map<string, Shape>();
/** His shape with this in his hands, sculpted the first time one is seen; `mask`: night's, of bone (looks3d.ts). */
export function rogueShape(kit: RogueKit, mask: boolean): Shape {
  const k = kit + (mask ? ':m' : '');
  let s = shapes.get(k);
  if (!s) shapes.set(k, (s = sculpt(BONES, ROGUE_PAINTS, (g) => { trunk(g, kit), head(g.hd, mask), limb(g, 'R', kit), limb(g, 'L', kit), makeRogueArms(g, kit); })));
  return s;
}
