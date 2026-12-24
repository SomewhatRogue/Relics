/**
 * The Ranger, crisp: lean where the knight is broad. A peaked hood with a tail, a short mantle cut in points, a leather tunic
 * to the thigh, soft boots turned down at the top, a bracer on the bow arm; the quiver over the cloak with its pale feathers
 * standing at her right shoulder, which is what you see of her in play. What she shoots with is bowshape.ts, and
 * crispranger.ts puts it all in a pose.
 */
import { makeArms, type BowKind } from './bowshape';
import { blob, cut, horn, loft, sculpt, thorn, type Part, type Shape } from './kit';
import { BLACK, GOLD, LEATHER } from './paint';
import { R, RANGER_PAINTS } from './rangerpaint';

/** Upper arm and forearm; where the hips and shoulders joint; the neck over the chest. (Thigh and shin are the knight's.) */
export const UA = 0.3, FA = 0.285, HIPX = 0.095, SHX = 0.2, SHY = 0.4, NKY = 0.47;
const { HOOD, CLOAK, TUNIC, HOSE, BOOT, SKIN, HAIR, FEATHER, YEW, FUR } = R;
const BONES = ['pel', 'ch', 'hd', 'thR', 'thL', 'snR', 'snL', 'ftR', 'ftL', 'uaR', 'uaL', 'faR', 'faL', 'sw', 'bl', 'bw', 'u1', 'u2', 'u3', 'd1', 'd2', 'd3', 'ar', 'cr', 'p1', 'p2', 'p3', 'p4', 'p5', 'p6'] as const;
const TH = 0.475;

function trunk(g: Record<string, Part>): void {
  // Hips: the tunic's skirt in four long tails, a broad belt, a pouch, the sheath at the left hip.
  loft(g.pel, HOSE, [[0.06, 0.1, 0.085], [-0.1, 0.125, 0.1], [-0.13, 0.09, 0.07]], { seg: 10 });
  loft(g.pel, TUNIC, [[0.12, 0.108, 0.09], [0.04, 0.13, 0.108], [-0.08, 0.158, 0.132], [-0.17, 0.172, 0.146], [-0.19, 0.165, 0.138]], { seg: 14 });
  for (const [a, w, l] of [[0.5, 0.07, 0.15], [-0.5, 0.07, 0.15], [Math.PI - 0.5, 0.08, 0.17], [Math.PI + 0.5, 0.08, 0.17], [Math.PI / 2, 0.05, 0.1], [-Math.PI / 2, 0.05, 0.1]])
    cut(g.pel, TUNIC, [[-w, 0.03], [w, 0.03], [w * 0.8, -l * 0.7], [0, -l], [-w * 0.8, -l * 0.7]], 0.02, [Math.sin(a) * 0.158, -0.17, Math.cos(a) * 0.132], [-0.12 * Math.cos(a), a, 0]);
  loft(g.pel, LEATHER, [[0.135, 0.112, 0.094], [0.125, 0.122, 0.104], [0.07, 0.132, 0.112], [0.06, 0.124, 0.104]], { seg: 14 });
  cut(g.pel, GOLD, [[-0.026, 0.028], [0.026, 0.028], [0.026, -0.028], [-0.026, -0.028]], 0.02, [0, 0.098, 0.112], [0, 0, 0], 0.005);
  blob(g.pel, LEATHER, [0.045, 0.055, 0.038], [-0.135, 0.02, 0.03], [0, 0, 0], undefined, false, 8, 6);
  loft(g.pel, BOOT, [[0.0, 0.026, 0.044], [-0.42, 0.018, 0.034]], { seg: 6, at: [0.155, 0.05, 0.02], rot: [0.95, 0, 0.12] });
  for (const [y, l, r] of [[0.012, 0.035, 0.046], [-0.4, 0.09, 0.036]]) loft(g.pel, GOLD, [[y, r * 0.6, r], [y - l, y < 0 ? 0.004 : r * 0.6, y < 0 ? 0.006 : r]], { seg: 6, at: [0.155, 0.05, 0.02], rot: [0.95, 0, 0.12] });
  // Chest: a lean tunic laced in front, the quiver's strap across it.
  loft(g.ch, TUNIC, [[0.45, 0.08, 0.07, 0, -0.012], [0.41, 0.15, 0.1, 0, -0.004], [0.33, 0.178, 0.118, 0, 0.006], [0.24, 0.165, 0.122, 0, 0.012, 2.1, 0.012], [0.12, 0.122, 0.098, 0, 0.006], [0.02, 0.108, 0.09]], { seg: 16 });
  for (const y of [0.2, 0.25, 0.3]) cut(g.ch, FUR, [[-0.02, 0.006], [0.02, 0.006], [0.02, -0.006], [-0.02, -0.006]], 0.01, [0, y, 0.138]);
  loft(g.ch, LEATHER, [[0.026, 0.215, 0.135, 0, 0.008], [-0.026, 0.215, 0.135, 0, 0.008]], { seg: 16, at: [0, 0.22, 0], rot: [0, 0, 0.72] });
  // The mantle over her shoulders, cut in points, and the collar under the hood.
  loft(g.ch, HOOD, [[0.5, 0.075, 0.08, 0, -0.005], [0.46, 0.125, 0.115, 0, -0.008], [0.42, 0.19, 0.145, 0, -0.01], [0.365, 0.245, 0.17, 0, -0.012], [0.3, 0.255, 0.182, 0, -0.012], [0.292, 0.235, 0.168, 0, -0.012]], { seg: 18 });
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * Math.PI * 2, w = 0.082;
    cut(g.ch, HOOD, [[-w, 0.03], [w, 0.03], [0, -0.115]], 0.016, [Math.sin(a) * 0.24, 0.31, Math.cos(a) * 0.172 - 0.012], [-0.16 * Math.cos(a), a, 0]);
  }
  quiver(g.ch);
}

/** The quiver on her back, over the cloak: leather with two bands and a foot of brass, six arrows, the feathers high at the right shoulder. */
function quiver(c: Part): void {
  const at: [number, number, number] = [-0.03, 0.14, -0.245], rot: [number, number, number] = [0.06, 0, 0.42];
  const q = (r: typeof LEATHER, rings: Parameters<typeof loft>[2], seg = 10): void => loft(c, r, rings, { seg, at, rot });
  q(TUNIC, [[-0.27, 0.036, 0.034], [-0.25, 0.05, 0.045], [0.2, 0.066, 0.058], [0.225, 0.07, 0.062], [0.215, 0.05, 0.045]]);
  q(LEATHER, [[0.2, 0.073, 0.065], [0.15, 0.071, 0.063]]), q(LEATHER, [[-0.06, 0.062, 0.055], [-0.1, 0.061, 0.054]]), q(GOLD, [[-0.27, 0.03, 0.03], [-0.262, 0.051, 0.047], [-0.225, 0.054, 0.05]]);
  const c0 = Math.cos(rot[2]), s0 = Math.sin(rot[2]);
  // (Each stood apart from the next, before or behind it, so the dark line falls between them.)
  for (const [x, z, h, lean] of [[-0.052, 0.02, 0.03, 0.36], [-0.024, -0.05, 0.07, 0.16], [0.01, 0.05, 0.1, 0.02], [0.028, -0.04, 0.02, -0.14], [0.055, 0.045, 0.06, -0.42]]) {
    const y = 0.21 + h, p: [number, number, number] = [at[0] + x * c0 - y * s0, at[1] + x * s0 + y * c0, at[2] + z + y * 0.06], r: [number, number, number] = [0.06, 0, rot[2] + lean];
    loft(c, YEW, [[-0.09, 0.009, 0.009], [0.03, 0.009, 0.009]], { seg: 4, at: p, rot: r });
    loft(c, FEATHER, [[0.0, 0.006, 0.006], [0.03, 0.026, 0.016], [0.09, 0.03, 0.016], [0.15, 0.006, 0.006]], { seg: 4, flat: true, at: p, rot: r });
  }
}

/** Hood up, its tail down her back; a face in its shade, the fringe under its edge. */
function head(h: Part, beard: boolean): void {
  blob(h, SKIN, [0.096, 0.122, 0.1], [0, 0.125, 0.032], [0, 0, 0], (v) => { if (v.y < 0) (v.x *= 1 + v.y * 0.32), (v.z += v.y * -0.06); });
  loft(h, SKIN, [[0.06, 0.05, 0.05], [-0.05, 0.055, 0.052]], { seg: 8 });
  blob(h, SKIN, [0.015, 0.024, 0.024], [0, 0.112, 0.132], [0, 0, 0], undefined, true, 6, 4);
  for (const s of [1, -1]) cut(h, BLACK, [[-0.013, 0.014], [0.013, 0.014], [0.012, -0.013], [-0.012, -0.013]], 0.012, [s * 0.042, 0.134, 0.126], [0, s * 0.35, 0]);
  // The fringe, swept to one side, and a lock down each cheek.
  loft(h, HAIR, [[0.232, 0.075, 0.07, 0, 0.02], [0.2, 0.1, 0.098, 0, 0.034], [0.178, 0.102, 0.1, 0, 0.036]], { seg: 14 });
  for (const [x, l, a] of [[-0.07, 0.075, 0.1], [-0.045, 0.045, 0.4], [0.06, 0.04, 0.6]]) thorn(h, HAIR, 0.03, l, [x, 0.186, 0.118 - Math.abs(x) * 0.55], [Math.PI - 0.12, 0, a], 0.01, 5);
  for (const s of [1, -1]) thorn(h, HAIR, 0.026, 0.13, [s * 0.09, 0.17, 0.07], [Math.PI - 0.1, 0, s * -0.1], 0.02, 5);
  // The hood: round behind, drawn to a peak, its edge standing out past her face.
  blob(h, HOOD, [0.136, 0.158, 0.146], [0, 0.142, -0.034], [0, 0, 0], (v) => { if (v.y > 0 && v.z < 0.3) (v.y += (0.3 - v.z) * 0.16 * v.y), (v.x *= 1 - 0.12 * v.y); if (v.y < -0.2) (v.x *= 0.94); });
  const edge: Parameters<typeof loft>[2] = [[0.0, 0.134, 0.152], [0.055, 0.13, 0.152], [0.09, 0.122, 0.144], [0.086, 0.108, 0.13], [0.03, 0.106, 0.128]];
  loft(h, beard ? FUR : HOOD, edge, { seg: 16, open: true, at: [0, 0.142, 0], rot: [Math.PI / 2 + 0.24, 0, 0] });
  loft(h, CLOAK, [[0.03, 0.11, 0.132], [0.036, 0.09, 0.112], [0.0, 0.09, 0.112]], { seg: 14, open: true, at: [0, 0.142, 0], rot: [Math.PI / 2 + 0.24, 0, 0] });
  horn(h, HOOD, 0.082, 0.3, [0, 0.245, -0.09], [-2.15, 0, 0], -0.05, 8);
  if (beard) for (const [x, l] of [[0, 0.15], [0.036, 0.11], [-0.036, 0.11]]) thorn(h, HAIR, 0.044, l, [x, 0.07, 0.085], [Math.PI - 0.25, 0, x * -3], 0, 6);
}

/** A long plait, a lobe a bone, each laid over the last from the other side; a cord and a tuft at the end (crispranger.ts hangs it). */
export const PLAIT = 6;
function plait(g: Record<string, Part>): void {
  for (let i = 0; i < PLAIT; i++) {
    const r = 0.043 - i * 0.0042, s = i % 2 ? 1 : -1;
    if (i < PLAIT - 1) blob(g['p' + (i + 1)], HAIR, [r, 0.052, r * 0.85], [s * 0.01, -0.03, 0], [0, 0, s * 0.5], undefined, false, 7, 6);
    else loft(g.p6, LEATHER, [[0.004, 0.02, 0.02], [-0.02, 0.02, 0.02]], { seg: 6 }), loft(g.p6, HAIR, [[-0.018, 0.018, 0.016], [-0.05, 0.026, 0.022], [-0.1, 0.004, 0.004]], { seg: 6 });
  }
}

function limb(g: Record<string, Part>, s: 'R' | 'L'): void {
  const T = g['th' + s], S = g['sn' + s], F = g['ft' + s], U = g['ua' + s], A = g['fa' + s];
  loft(T, HOSE, [[0.03, 0.07, 0.072], [-0.14, 0.074, 0.08], [-0.32, 0.058, 0.064], [-TH, 0.046, 0.05]], { seg: 12 });
  // Knee, a soft boot to under it, turned down at the top and strapped.
  blob(S, HOSE, [0.05, 0.055, 0.054], [0, 0, 0.012], [0, 0, 0], undefined, false, 8, 6);
  loft(S, HOSE, [[0, 0.046, 0.05], [-0.12, 0.054, 0.062, 0, -0.012]], { seg: 10 });
  loft(S, BOOT, [[-0.1, 0.06, 0.068, 0, -0.012], [-0.2, 0.056, 0.064, 0, -0.012], [-0.33, 0.044, 0.05, 0, -0.004], [-0.4, 0.05, 0.056, 0, 0.002], [-0.44, 0.056, 0.064, 0, 0.004]], { seg: 12 });
  loft(S, TUNIC, [[-0.075, 0.062, 0.07, 0, -0.012], [-0.085, 0.074, 0.083, 0, -0.012], [-0.15, 0.08, 0.09, 0, -0.012], [-0.158, 0.066, 0.075, 0, -0.012]], { seg: 12 });
  for (const y of [-0.26, -0.35]) loft(S, LEATHER, [[y + 0.012, 0.056, 0.062, 0, -0.006], [y - 0.012, 0.054, 0.06, 0, -0.006]], { seg: 10 });
  loft(F, BOOT, [[-0.085, 0.048, 0.056, 0, 0, 2.4], [-0.02, 0.058, 0.066, 0, 0, 2.4], [0.07, 0.056, 0.05, 0, 0.018, 2.3], [0.15, 0.044, 0.034, 0, 0.036, 2.2], [0.205, 0.014, 0.016, 0, 0.05]], { rot: [Math.PI / 2, 0, 0], at: [0, -0.008, 0], seg: 12 });
  // Arms: green sleeves; the bow arm's bracer laced to the elbow, a glove either side.
  loft(U, HOOD, [[0.0, 0.044, 0.048], [-0.1, 0.055, 0.06], [-UA, 0.042, 0.045]], { seg: 10 });
  blob(A, HOOD, [0.045, 0.046, 0.047], [0, 0, 0], [0, 0, 0], undefined, false, 8, 6);
  if (s === 'L') {
    loft(A, HOOD, [[0, 0.042, 0.044], [-0.07, 0.044, 0.046]], { seg: 10 });
    loft(A, TUNIC, [[-0.05, 0.05, 0.052], [-0.06, 0.056, 0.058], [-0.22, 0.046, 0.048], [-0.232, 0.038, 0.04]], { seg: 10 });
    for (const y of [-0.09, -0.19]) loft(A, LEATHER, [[y + 0.012, 0.059 + (y + 0.09) * 0.08, 0.061 + (y + 0.09) * 0.08], [y - 0.012, 0.058 + (y + 0.09) * 0.08, 0.06 + (y + 0.09) * 0.08]], { seg: 10 });
  } else {
    loft(A, HOOD, [[0, 0.042, 0.044], [-0.12, 0.046, 0.048], [-0.2, 0.036, 0.038]], { seg: 10 });
    loft(A, LEATHER, [[-0.185, 0.044, 0.046], [-0.24, 0.036, 0.04]], { seg: 10 });
  }
  loft(A, LEATHER, [[-0.225, 0.034, 0.036], [-0.285, 0.044, 0.05, 0, 0.004, 3], [-0.32, 0.036, 0.044, 0, 0.006, 3]], { seg: 10 });
  loft(A, SKIN, [[-0.3, 0.038, 0.047, 0, 0.007, 3], [-0.335, 0.03, 0.038, 0, 0.01, 3]], { seg: 8 });
}

const shapes = new Map<string, Shape>();
/** Her shape with a bow of this kind, sculpted the first time one is seen; `beard`: the trapper's (looks3d.ts), with a fur edge to the hood. */
export function rangerShape(kind: BowKind, beard: boolean): Shape {
  const k = kind + (beard ? ':b' : '');
  let s = shapes.get(k);
  if (!s) shapes.set(k, (s = sculpt(BONES, RANGER_PAINTS, (g) => { trunk(g), head(g.hd, beard), limb(g, 'R'), limb(g, 'L'), makeArms(g, kind), beard || plait(g); })));
  return s;
}
