/**
 * The knife goblin, crisp (from docs/mocks/hd-figures/goblin.ts, which Kyle has seen and said yes to): skin and bone,
 * hunched, a wedge of a skull with a hard brow, a hooked nose, long notched ears, a gape of teeth, two red eyes sunk in
 * black pits; a scrap jerkin, one shoulder of scrap iron, rags, claws, a long notched knife. This is its shape;
 * crispgobbody.ts puts it in a pose. Another sort is this body with its own gear (`GEAR`), sculpted into the one mesh.
 */
import { blob, cut, horn, loft, sculpt, thorn, type Part, type Shape } from './kit';
import { BONE, CUT, EYE, HAIR, HIDE, HOT, IRON, MAW, PIT, RAG, RUST, SKIN, SKIND, type Ramp } from './paint';

export const GOB_PAINTS: readonly Ramp[] = [SKIN, SKIND, BONE, HIDE, RAG, RUST, IRON, HAIR, MAW, PIT, EYE, HOT, CUT];
export const gobPaint = (r: Ramp) => GOB_PAINTS.indexOf(r);
/** Thigh, shin, upper arm, forearm; where the hips and shoulders joint. */
export const TH = 0.27, SN = 0.27, UA = 0.27, FA = 0.29, HIPX = 0.075, SHX = 0.145, SHY = 0.31;
/** Jaw, ears and eyes ride the head and the cuts the chest (crispgobbody.ts); the rest stand free. */
const BONES = ['pel', 'ch', 'hd', 'jw', 'erR', 'erL', 'eyR', 'eyL', 'thR', 'thL', 'snR', 'snL', 'ftR', 'ftL', 'uaR', 'uaL', 'faR', 'faL', 'haR', 'haL', 'kn', 'cu0', 'cu1', 'cu2'] as const;
type G = Record<string, Part>;
type P2 = [number, number][];
const side = (pts: P2, s: number): P2 => pts.map(([a, b]) => [a * s, b]);

function trunk({ pel, ch, cu0, cu1, cu2 }: G): void {
  // Bony hips, a hollow belly, a barrel of ribs bent over it, the spine standing out behind.
  loft(pel, SKIND, [[0.06, 0.07, 0.06], [0, 0.092, 0.07], [-0.05, 0.07, 0.06]], { seg: 10 });
  loft(pel, HIDE, [[0.045, 0.092, 0.075], [0.005, 0.104, 0.086]], { seg: 10, open: true });
  loft(ch, SKIN, [[0.1, 0.066, 0.056], [0, 0.058, 0.052]], { seg: 8, open: true });
  loft(ch, SKIN, [[0.36, 0.06, 0.05, 0, 0.01], [0.32, 0.125, 0.082, 0, -0.005], [0.25, 0.14, 0.108, 0, -0.012], [0.16, 0.12, 0.104, 0, -0.004], [0.09, 0.08, 0.066]], { seg: 12 });
  for (const [y, r] of [[0.225, 0.143], [0.18, 0.135], [0.135, 0.116]]) for (const s of [1, -1]) cut(ch, SKIND, side([[0.012, 0.0], [r * 0.8, 0.028], [r * 0.8, 0.014], [0.012, -0.014]], s), 0.01, [0, y - 0.01, r * 0.72], [0.1, s * 0.5, 0]);
  // A scrap jerkin open at the front, held by a strap with teeth on it; a plate of scrap iron and two nails for a shoulder.
  loft(ch, HIDE, [[0.33, 0.118, 0.084, 0, -0.014], [0.25, 0.15, 0.118, 0, -0.018], [0.13, 0.124, 0.11, 0, -0.012], [0.06, 0.1, 0.088, 0, -0.006], [0.02, 0.112, 0.094, 0, -0.006]], { from: 0.62, to: Math.PI * 2 - 0.62, open: true, seg: 12 });
  cut(ch, RAG, [[-0.13, 0.31], [-0.1, 0.33], [0.1, 0.09], [0.075, 0.07]], 0.014, [0, 0, 0.112], [0.02, 0, 0]);
  for (const [x, y] of [[-0.055, 0.25], [-0.005, 0.19], [0.042, 0.135]]) thorn(ch, BONE, 0.013, 0.05, [x, y, 0.122], [Math.PI, 0, 0.15]);
  for (const [y, z, h] of [[0.33, -0.09, 0.06], [0.27, -0.125, 0.07], [0.2, -0.13, 0.065], [0.13, -0.11, 0.05]]) thorn(ch, BONE, 0.022, h, [0, y, z], [-1.9, 0, 0]);
  blob(ch, IRON, [0.088, 0.062, 0.09], [0.155, 0.335, 0], [0, 0, -0.5], undefined, false, 8, 6);
  for (const [x, z, a] of [[0.17, 0.03, -0.4], [0.2, -0.02, -0.8]]) thorn(ch, RUST, 0.018, 0.13, [x, 0.375, z], [0.1, 0, a]);
  // The cuts a blow leaves: down the chest, across the hunched shoulders (where this high camera sees them), down the flank.
  const gash: P2 = [[-0.105, 0.05], [-0.07, 0.082], [0.105, -0.05], [0.07, -0.082]];
  cut(cu0, CUT, gash, 0.03, [0.01, 0.21, 0.122], [0.05, 0, 0]);
  cut(cu1, CUT, [[-0.12, 0.02], [0.1, 0.034], [0.12, -0.01], [-0.1, -0.03]], 0.03, [-0.02, 0.352, -0.02], [-1.35, 0, 0.2]);
  cut(cu2, CUT, gash, 0.03, [-0.152, 0.18, 0.0], [0, -1.35, 0]);
}

/** The head, half its menace: a wedge of a skull, a hard brow, a hooked nose, sunk eyes, a wide jaw of teeth. */
function face(g: G): void {
  const h = g.hd, j = g.jw;
  blob(h, SKIN, [0.142, 0.118, 0.172], [0, 0.07, 0.03], [0, 0, 0], (v) => {
    if (v.z > 0) (v.x *= 1 - v.z * 0.22), (v.y *= 1 - v.z * 0.18);
    if (v.y < 0) v.y *= 0.72;
    if (v.y > 0.3 && v.z < 0.2) v.z -= 0.16 * v.y;
  }, false, 12, 8);
  for (const s of [1, -1]) {
    blob(h, SKIN, [0.05, 0.036, 0.05], [s * 0.088, 0.014, 0.12], [0, 0, s * 0.4], undefined, false, 7, 5);
    blob(h, PIT, [0.05, 0.036, 0.03], [s * 0.066, 0.066, 0.172], [0, s * 0.3, s * 0.35], undefined, false, 7, 5);
    cut(h, SKIN, side([[-0.006, -0.016], [0.0, 0.034], [0.085, 0.066], [0.128, 0.05], [0.094, 0.022]], s), 0.045, [0, 0.082, 0.182], [0.32, s * 0.42, 0], 0.006);
    const L = s > 0 ? 'L' : 'R', e = g['ey' + L], r = g['er' + L];
    cut(e, EYE, [[-0.028, 0], [-0.012, 0.013], [0.02, 0.013], [0.03, 0.002], [0.012, -0.013], [-0.014, -0.012]], 0.014);
    cut(e, HOT, [[-0.009, 0.008], [0.009, 0.008], [0.009, -0.007], [-0.009, -0.007]], 0.018);
    // Ears: long blades, notched, thin at the tip (edge on, a square end reads as a rod), dark inside, a tooth hung from one.
    cut(r, SKIN, side([[0, -0.045], [0.08, -0.05], [0.17, -0.012], [0.33, 0.075], [0.2, 0.066], [0.165, 0.046], [0.13, 0.076], [0.05, 0.062], [0, 0.04]], s), 0.024, [0, 0, 0], [0, 0, 0], 0.005, 2.9);
    cut(r, RAG, side([[0.02, -0.024], [0.09, -0.028], [0.2, 0.016], [0.12, 0.042], [0.04, 0.034]], s), 0.008, [0, 0, 0.018]);
    if (s > 0) cut(r, BONE, [[-0.012, 0.0], [0.012, 0], [0.006, -0.07], [-0.004, -0.072]], 0.012, [0.12, -0.04, 0.016]);
  }
  loft(h, SKIN, [[0.0, 0.03, 0.026], [0.05, 0.036, 0.034, 0, 0.004], [0.095, 0.03, 0.028, 0, -0.012], [0.135, 0.016, 0.018, 0, -0.045], [0.155, 0.004, 0.005, 0, -0.075]], { at: [0, 0.066, 0.185], rot: [1.75, 0, 0], seg: 7, open: true });
  // A crest of greasy black hair.
  for (const [y, z, l, a] of [[0.17, 0.02, 0.1, -0.5], [0.175, -0.05, 0.14, -0.95], [0.15, -0.11, 0.17, -1.35], [0.1, -0.14, 0.14, -1.8]]) thorn(h, HAIR, 0.034, l, [0, y - 0.01, z], [a, 0, 0], -0.03, 5);
  // The mouth: a black gape between the lip and the jaw, teeth both ways.
  blob(h, MAW, [0.086, 0.034, 0.1], [0, -0.02, 0.088], [0, 0, 0], undefined, false, 8, 5);
  const teeth = (p: Part, y: number, z: number, up: boolean, r: number): void => {
    for (let i = -2; i <= 2; i++) { const a = i * 0.42, big = Math.abs(i) === 1 ? 1.75 : 1; thorn(p, BONE, 0.018, 0.042 * big, [Math.sin(a) * r, y, z + Math.cos(a) * r * 1.05], [up ? 0.1 : Math.PI - 0.1, 0, 0]); }
  };
  teeth(h, -0.004, 0.082, false, 0.092);
  loft(j, SKIND, [[0.0, 0.098, 0.05, 0, 0.0, 2.4], [0.09, 0.096, 0.04, 0, 0.004, 2.4], [0.15, 0.07, 0.034, 0, 0.004, 2.3], [0.19, 0.034, 0.028, 0, 0.012]], { rot: [Math.PI / 2, 0, 0], at: [0, -0.04, -0.01], seg: 10 });
  thorn(j, SKIND, 0.026, 0.06, [0, -0.045, 0.165], [2.5, 0, 0]);
  teeth(j, -0.012, 0.058, true, 0.086);
}

/** Rope and knuckle: big hands and feet, claws. */
function limb(g: G, s: 'R' | 'L'): void {
  const x = s === 'R' ? -1 : 1, S = g['sn' + s], F = g['ft' + s], U = g['ua' + s], A = g['fa' + s], H = g['ha' + s], o = { seg: 8, open: true };
  loft(g['th' + s], SKIN, [[0.02, 0.044, 0.048], [-0.08, 0.058, 0.064, 0, 0.006], [-0.2, 0.036, 0.04], [-TH, 0.034, 0.036]], o);
  blob(S, SKIN, [0.038, 0.042, 0.042], [0, 0, 0.014], [0, 0, 0], undefined, false, 6, 4);
  loft(S, SKIND, [[0, 0.032, 0.034], [-0.08, 0.043, 0.05, 0, -0.014], [-0.18, 0.026, 0.028], [-SN, 0.028, 0.03]], o);
  loft(S, RAG, [[-0.13, 0.042, 0.046, 0, -0.004], [-0.165, 0.037, 0.041], [-0.215, 0.033, 0.036]], o);
  loft(F, SKIND, [[-0.05, 0.03, 0.026], [0.02, 0.04, 0.036, 0, 0.004], [0.1, 0.056, 0.024, 0, 0.018], [0.135, 0.05, 0.016, 0, 0.026]], { rot: [Math.PI / 2, 0, 0], at: [0, -0.004, 0], seg: 8 });
  for (const t of [-1, 0, 1]) thorn(F, SKIND, 0.02, 0.06, [t * 0.036, -0.024, 0.125], [1.62, 0, -t * 0.3]), thorn(F, BONE, 0.013, 0.045, [t * 0.05, -0.02, 0.17], [1.9, 0, -t * 0.3]);
  blob(U, SKIN, [0.054, 0.05, 0.054], [0, -0.005, 0], [0, 0, 0], undefined, false, 7, 5);
  loft(U, SKIN, [[0.0, 0.038, 0.04], [-0.1, 0.044, 0.05, 0, 0.008], [-0.2, 0.028, 0.03], [-UA, 0.029, 0.03]], o);
  blob(A, SKIN, [0.034, 0.036, 0.036], [0, 0, 0], [0, 0, 0], undefined, false, 6, 4);
  thorn(A, BONE, 0.02, 0.05, [0, 0.005, -0.02], [-1.7, 0, 0]);
  loft(A, SKIN, [[0, 0.03, 0.03], [-0.08, 0.044, 0.046, 0, 0.004], [-0.2, 0.027, 0.028], [-FA, 0.024, 0.026]], o);
  loft(A, s === 'L' ? HIDE : RAG, [[-0.1, 0.047, 0.05], [-0.14, 0.045, 0.047], [-0.2, 0.034, 0.036]], o);
  blob(H, SKIND, [0.042, 0.05, 0.03], [0, -0.03, 0], [0, 0, 0], undefined, false, 7, 5);
  if (s === 'R') return loft(H, SKIN, [[0.0, 0.03, 0.036, 0, 0, 3], [-0.03, 0.044, 0.05, 0, 0.004, 3], [-0.068, 0.036, 0.042, 0, 0.004, 3]], { seg: 8 });
  for (const t of [-1, 0, 1]) loft(H, SKIN, [[0, 0.017, 0.017], [-0.045, 0.015, 0.016, t * 0.012, 0.008], [-0.085, 0.011, 0.012, t * 0.018, 0.03]], { at: [t * 0.03, -0.06, 0], seg: 5, open: true }), thorn(H, BONE, 0.014, 0.075, [t * 0.047, -0.135, 0.03], [2.6, 0, -t * 0.16], 0.02);
  thorn(H, SKIN, 0.018, 0.07, [-x * 0.036, -0.02, 0.01], [2.1, 0, x * 0.9]);
}

/** The knife (its -y the point): long, notched, bound in hide, rust up the back, a bright filed edge. */
export function knife(w: Part): void {
  loft(w, HIDE, [[0.07, 0.018, 0.02], [0.03, 0.016, 0.018], [-0.05, 0.019, 0.021]], { seg: 6, open: true });
  horn(w, BONE, 0.02, 0.05, [0, 0.065, 0], [0, 0, 0], 0, 4);
  cut(w, IRON, [[-0.05, 0.012], [0.05, 0.02], [0.055, -0.008], [-0.05, -0.016]], 0.036, [0, -0.06, 0], [0, Math.PI / 2, 0]);
  const flat: [number, number, number] = [0, -Math.PI / 2, 0];
  cut(w, RUST, [[-0.028, -0.06], [0.03, -0.06], [0.046, -0.2], [0.028, -0.215], [0.05, -0.25], [0.05, -0.36], [0.034, -0.375], [0.05, -0.405], [0.03, -0.5], [-0.034, -0.6], [-0.03, -0.42], [-0.012, -0.4], [-0.034, -0.36]], 0.012, [0, 0, 0], flat, 0.004);
  cut(w, BONE, [[0.034, -0.08], [0.048, -0.2], [0.03, -0.212], [0.054, -0.25], [0.054, -0.36], [0.037, -0.374], [0.053, -0.405], [0.032, -0.5], [-0.03, -0.6], [0.018, -0.49], [0.034, -0.4], [0.034, -0.26]], 0.024, [0, 0, 0], flat);
}

/** What a sort carries and wears over the bare goblin, put on its bones: a line here a sort ('' the plain one's knife). */
const GEAR: Record<string, (g: G) => void> = { '': (g) => knife(g.kn) };
export type GobSort = keyof typeof GEAR;

const shapes = new Map<string, Shape>();
/** A sort's shape, sculpted the first time one is seen and shared by all of them. */
export function gobShape(sort: GobSort = ''): Shape {
  let s = shapes.get(sort);
  if (!s) shapes.set(sort, (s = sculpt(BONES, GOB_PAINTS, (g) => { trunk(g), face(g), limb(g, 'R'), limb(g, 'L'), GEAR[sort](g); })));
  return s;
}
