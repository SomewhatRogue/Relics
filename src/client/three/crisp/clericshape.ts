/**
 * The Cleric, crisp: broad and planted, a barrel of a man in warm cloth over mail. From behind, which is how he is played, he is a pale
 * vestment with a gold Lantern on it between the two bands of his stole, a round mail head with a gold band, and mail arms. The
 * vestment's skirts, before and behind, are real cloth (clericskirt.ts) over mail and boots; the head is clerichead.ts, what he fights with
 * clericarms.ts, and crispcleric.ts puts it all in a pose.
 */
import { makeClericArms, type ClericKit } from './clericarms';
import { head, shoulders } from './clerichead';
import { mail } from './clericmail';
import { C, CLERIC_PAINTS } from './clericpaint';
import { blob, cut, loft, sculpt, type Part, type Ring, type Shape } from './kit';
import { GOLD, LEATHER } from './paint';

/** Upper arm and forearm; where the hips and shoulders joint; the neck over the chest. (Thigh and shin are the knight's.) */
export const UA = 0.3, FA = 0.285, HIPX = 0.105, SHX = 0.235, SHY = 0.405, NKY = 0.485, TH = 0.475, SN = 0.445;
const { VEST, HEM, MAIL, DEEP, STOLE, SKIN, BOOT, LIGHT } = C;
const BONES = ['pel', 'ch', 'hd', 'thR', 'thL', 'snR', 'snL', 'ftR', 'ftL', 'uaR', 'uaL', 'faR', 'faL', 'sw', 'bl', 'gl', 'l1', 'l2', 'l3', 'l4', 'l5', 'l6', 'bo', 'ce', 'pa'] as const;
type P2 = [number, number][];

/** The body of the vestment from the neck to the belt, bloused over it a little. */
const BODY: Ring[] = [[0.47, 0.13, 0.098, 0, -0.006], [0.41, 0.215, 0.148, 0, -0.004], [0.32, 0.24, 0.174, 0, 0], [0.2, 0.232, 0.184, 0, 0.004], [0.1, 0.22, 0.182, 0, 0.006], [0.045, 0.214, 0.178, 0, 0.004], [0.02, 0.18, 0.15]];
/** The Lantern, his order's sign: a roof, a ring, a lit window, a foot. */
export function lantern(p: Part, at: [number, number, number], rot: [number, number, number], k = 1): void {
  const s = (pts: P2): P2 => pts.map(([x, y]) => [x * k, y * k]);
  // (On a dark round, or it is lost on pale cloth.)
  cut(p, STOLE, Array.from({ length: 12 }, (_, i): [number, number] => [Math.sin((i / 12) * Math.PI * 2) * 0.125 * k, Math.cos((i / 12) * Math.PI * 2) * 0.125 * k]), 0.02, at, rot);
  cut(p, GOLD, s([[0, 0.1], [0.024, 0.076], [0.062, 0.05], [0.062, 0.034], [0.046, 0.034], [0.05, -0.066], [0.066, -0.076], [0.066, -0.098], [-0.066, -0.098], [-0.066, -0.076], [-0.05, -0.066], [-0.046, 0.034], [-0.062, 0.034], [-0.062, 0.05], [-0.024, 0.076]]), 0.036, at, rot);
  cut(p, LIGHT, s([[-0.026, 0.022], [0.026, 0.022], [0.03, -0.052], [-0.03, -0.052]]), 0.05, at, rot);
}

function trunk(g: Record<string, Part>, look: number): void {
  const p = g.pel, c = g.ch;
  // The mail shirt's skirt to mid thigh; a broad belt over the vestment, a pouch and keys at it.
  mail(p, DEEP, [[0.1, 0.155, 0.132], [-0.06, 0.188, 0.162], [-0.2, 0.205, 0.18]], 14, { open: true });
  loft(p, DEEP, [[-0.18, 0.2, 0.176], [-0.24, 0.186, 0.16], [-0.285, 0.13, 0.115], [-0.3, 0.05, 0.05]], { seg: 12 });
  loft(p, LEATHER, [[0.168, 0.178, 0.152], [0.158, 0.198, 0.17], [0.082, 0.205, 0.178], [0.072, 0.19, 0.166]], { seg: 16 });
  cut(p, GOLD, [[-0.038, 0.036], [0.038, 0.036], [0.038, -0.036], [-0.038, -0.036]], 0.022, [0, 0.12, 0.178], [0, 0, 0], 0.006);
  blob(p, LEATHER, [0.05, 0.062, 0.04], [0.15, 0.03, -0.12], [0, -0.9, 0], undefined, false, 8, 6), blob(p, GOLD, [0.014, 0.014, 0.014], [0.17, 0.05, -0.155], [0, 0, 0], undefined, false, 5, 4);
  // The vestment over his chest and back, open at the sides over the mail.
  loft(c, MAIL, BODY.map(([y, x, z, a, b]): Ring => [y, x - 0.014, z - 0.014, a, b]), { seg: 14 });
  loft(c, VEST, BODY, { seg: 11, from: Math.PI - 1.45, to: Math.PI + 1.45 }), loft(c, VEST, BODY, { seg: 10, from: -1.24, to: 1.24 });
  // The stole's two bands, over the shoulders and down before and behind.
  const out = BODY.slice(0, 6).map(([y, x, z, a, b]): Ring => [y, x + 0.012, z + 0.012, a, b]);
  for (const s of [1, -1]) for (const [mid, h] of [[Math.PI - s * 0.698, 0.125], [s * 0.72, 0.125]]) loft(c, STOLE, out, { seg: 2, from: mid - h, to: mid + h });
  lantern(c, [0, 0.205, -0.186], [0.02, Math.PI, 0]), lantern(c, [0, 0.215, 0.188], [-0.02, 0, 0], 0.85);
  shoulders(c, look);
}

function limb(g: Record<string, Part>, s: 'R' | 'L', look: number): void {
  const T = g['th' + s], S = g['sn' + s], F = g['ft' + s], U = g['ua' + s], A = g['fa' + s], habit = look === 1;
  loft(T, DEEP, [[0.03, 0.082, 0.084], [-0.2, 0.082, 0.088], [-TH, 0.06, 0.064]], { seg: 10 });
  // Knee; heavy boots to under it, turned down, a strap at the ankle.
  blob(S, DEEP, [0.064, 0.066, 0.068], [0, 0, 0.008], [0, 0, 0], undefined, false, 9, 6);
  loft(S, DEEP, [[0, 0.058, 0.062], [-0.14, 0.064, 0.072, 0, -0.012]], { seg: 9 });
  loft(S, BOOT, [[-0.13, 0.07, 0.079, 0, -0.012], [-0.24, 0.066, 0.074, 0, -0.01], [-0.36, 0.053, 0.06, 0, -0.002], [-0.44, 0.064, 0.074, 0, 0.004]], { seg: 11 });
  loft(S, LEATHER, [[-0.1, 0.072, 0.081, 0, -0.012], [-0.11, 0.086, 0.096, 0, -0.012], [-0.17, 0.089, 0.1, 0, -0.012], [-0.178, 0.074, 0.084, 0, -0.012]], { seg: 11 });
  loft(S, LEATHER, [[-0.34, 0.066, 0.073, 0, 0], [-0.372, 0.064, 0.072, 0, 0]], { seg: 10 });
  loft(F, BOOT, [[-0.095, 0.056, 0.064, 0, 0, 2.6], [-0.02, 0.068, 0.074, 0, 0, 2.6], [0.075, 0.067, 0.058, 0, 0.016, 2.5], [0.155, 0.056, 0.042, 0, 0.034, 2.4], [0.205, 0.024, 0.022, 0, 0.05, 2.2]], { rot: [Math.PI / 2, 0, 0], at: [0, -0.007, 0], seg: 12 });
  // Arms: thick mail sleeves (the habit's plain ones, wide at the wrist), gauntlets with a gold edge.
  blob(U, VEST, [0.088, 0.08, 0.092], [0, 0, 0], [0, 0, 0], undefined, false, 10, 7);
  if (habit) {
    loft(U, VEST, [[0.01, 0.07, 0.074], [-0.1, 0.082, 0.087], [-UA, 0.074, 0.077]], { seg: 11 }), blob(A, VEST, [0.074, 0.072, 0.076], [0, 0, 0], [0, 0, 0], undefined, false, 9, 7);
    loft(A, VEST, [[0, 0.07, 0.073], [-0.12, 0.078, 0.084], [-0.21, 0.094, 0.104, 0, 0.012], [-0.215, 0.06, 0.066, 0, 0.012]], { seg: 11 }), loft(A, HEM, [[-0.19, 0.095, 0.104, 0, 0.012], [-0.216, 0.098, 0.108, 0, 0.012]], { seg: 11 });
    loft(A, SKIN, [[-0.2, 0.034, 0.037], [-0.27, 0.031, 0.035]], { seg: 8 });
  } else {
    // (The vestment's own sleeve, wide, to the elbow; mail from under it.)
    loft(U, VEST, [[0.02, 0.076, 0.082], [-0.1, 0.092, 0.099], [-0.2, 0.108, 0.117], [-0.225, 0.112, 0.121]], { seg: 11, open: true }), loft(U, STOLE, [[-0.196, 0.111, 0.12], [-0.224, 0.115, 0.124], [-0.232, 0.113, 0.122], [-0.222, 0.075, 0.08]], { seg: 11, open: true });
    loft(U, MAIL, [[-0.15, 0.07, 0.074], [-UA, 0.066, 0.069]], { seg: 9 }), blob(A, MAIL, [0.064, 0.064, 0.066], [0, 0, 0], [0, 0, 0], undefined, false, 9, 7);
    mail(A, MAIL, [[0, 0.06, 0.063], [-0.08, 0.065, 0.068], [-0.17, 0.052, 0.055]], 10);
    loft(A, LEATHER, [[-0.135, 0.062, 0.065], [-0.145, 0.07, 0.074], [-0.24, 0.046, 0.05]], { seg: 10 }), loft(A, GOLD, [[-0.138, 0.071, 0.075], [-0.156, 0.072, 0.076]], { seg: 10 });
  }
  loft(A, habit ? SKIN : LEATHER, [[-0.232, 0.04, 0.042], [-0.285, 0.05, 0.057, 0, 0.004, 3], [-0.342, 0.041, 0.05, 0, 0.009, 3]], { seg: 10 });
}

const shapes = new Map<string, Shape>();
/** His shape with this in his hands, sculpted the first time one is seen; `look` says his head, shoulders and sleeves (looks3d.ts). */
export function clericShape(kit: ClericKit, look: number): Shape {
  const k = `${kit}:${look}`;
  let s = shapes.get(k);
  if (!s) shapes.set(k, (s = sculpt(BONES, CLERIC_PAINTS, (g) => { trunk(g, look), head(g, look), limb(g, 'R', look), limb(g, 'L', look), makeClericArms(g, kit); })));
  return s;
}
