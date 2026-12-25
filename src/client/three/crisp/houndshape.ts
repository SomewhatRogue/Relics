/**
 * The Ranger's hound, crisp: long in the leg, deep in the chest, tucked up behind, a long hard head carried low. The wolfhound is rough
 * all over (a mane, a beard, brows, shag at the elbows and hocks); the lurcher smooth and narrow; the hill hound low with drop ears; the
 * collie small, ruffed, a full tail. This is its shape, by its breed's build (hound3dr1.ts `buildOf`, today's figure's own numbers);
 * crisphound.ts puts it in a pose. Its nose is along +z, as a hero faces.
 */
import type { HoundLook } from '../../../shared/houndlook';
import { PATTERN, hasBlaze, hasSocks } from '../../houndcoats';
import { buildOf, type Build } from '../hound3dr1';
import { HD, houndPaints } from './houndpaint';
import { blob, loft, sculpt, thorn, type Part, type Ring, type Shape } from './kit';
import type { Ramp } from './paint';

/** The bones: the ribs, the loins between, the haunch, neck, head, jaw, ears, the tail in three; each leg from the body down (front F, hind H; R right, L left). */
const LEG = ['FR1', 'FR2', 'FR3', 'FL1', 'FL2', 'FL3', 'HR1', 'HR2', 'HR3', 'HR4', 'HL1', 'HL2', 'HL3', 'HL4'] as const;
const BONES = ['ch', 'lo', 'pel', 'nk', 'hd', 'jw', 'eR', 'eL', 't1', 't2', 't3', 'st', ...LEG] as const;
/** How long each part of a leg is at a full leg; the paw's joint over the ground. */
export const L = { arm: 0.2, fore: 0.345, thigh: 0.25, shin: 0.25, hock: 0.17, paw: 0.035, neck: 0.24, tail: 0.15 };
type G = Record<string, Part>;
const ALONG: [number, number, number] = [Math.PI / 2, 0, 0];

function trunk(g: G, P: readonly Ramp[], b: Build, pat?: string, blaze = false): void {
  const c = b.chest, w = b.waist, coat = P[HD.COAT], dark = P[HD.DARK];
  // (Lofts laid along the back: a ring's middle set down by its fifth number.)
  loft(g.ch, coat, [[-0.16, 0.082 * c, 0.1 * c, 0, 0.012], [-0.04, 0.104 * c, 0.142 * c, 0, 0.03], [0.08, 0.112 * c, 0.168 * c, 0, 0.044], [0.17, 0.098 * c, 0.14 * c, 0, 0.026], [0.235, 0.06, 0.085, 0, -0.005]], { rot: ALONG, seg: 12 });
  loft(g.ch, P[blaze ? HD.WHITE : b.ruff || b.points ? HD.POINT : HD.LIGHT], [[0.1, 0.07, 0.06, 0, 0.13], [0.19, 0.06, 0.09, 0, 0.055], [0.248, 0.034, 0.05, 0, 0.0]], { rot: ALONG, seg: 8 });
  loft(g.lo, coat, [[0.03, 0.094 * c, 0.125 * c, 0, 0.004], [-0.12, 0.076 * w + 0.012, 0.088 * w + 0.012, 0, -0.018 + 0.02 * w], [-0.27, 0.078 * w + 0.012, 0.082 * w + 0.016, 0, -0.012]], { seg: 12 });
  loft(g.pel, coat, [[-0.2, 0.04, 0.05, 0, 0.0], [-0.13, 0.082, 0.094, 0, 0.008], [-0.02, 0.09, 0.1, 0, 0.008], [0.08, 0.078, 0.088, 0, 0.0]], { rot: ALONG, seg: 12 });
  // The back's dark: a saddle, or the wiry ridge of a rough coat.
  if (!b.rough) for (const [p, z, h] of [[g.ch, 0.02, 0.122 * c], [g.pel, -0.04, 0.09]] as const) blob(p, dark, [0.062, 0.022, 0.14], [0, h, z]);
  if (pat === 'brindle') for (const [p, z, r, y] of [[g.ch, 0.12, 0.118, 0.158], [g.ch, 0.03, 0.115, 0.158], [g.ch, -0.07, 0.102, 0.135], [g.pel, 0.03, 0.09, 0.1], [g.pel, -0.07, 0.092, 0.102]] as const) loft(p, P[HD.STRIPE], [[z - 0.014, r * c, y * c, 0, 0.03], [z + 0.014, r * c, y * c, 0, 0.03]], { rot: ALONG, seg: 12, open: true });
  if (pat === 'merle') for (const [p, x, y, z] of [[g.ch, 0.085, 0.05, 0.08], [g.ch, -0.075, 0.075, -0.04], [g.pel, 0.066, 0.05, -0.06], [g.pel, -0.05, 0.076, 0.02], [g.ch, -0.1, -0.03, 0.1]] as const) blob(p, P[HD.STRIPE], [0.045, 0.036, 0.055], [x, y, z]);
}

/** Shag: points of hair lying back along him, a few big ones rather than many small. */
function shag(g: G, P: readonly Ramp[], b: Build): void {
  const R = P[HD.ROUGH], D = P[HD.DARK], T = P[HD.LIGHT];
  if (b.rough) {
    for (const [z, h, l] of [[0.19, 0.11, 0.12], [0.1, 0.125, 0.12], [0.0, 0.118, 0.11], [-0.09, 0.1, 0.1]]) thorn(g.ch, D, 0.034, l, [0, h, z], [-1.25, 0, 0], 0.02);
    for (const [z, h] of [[0.05, 0.08], [-0.04, 0.09], [-0.12, 0.08]]) thorn(g.pel, D, 0.03, 0.1, [0, h, z], [-1.3, 0, 0], 0.02);
    for (const s of [1, -1]) {
      for (const [y, z, l] of [[-0.02, 0.16, 0.12], [-0.09, 0.06, 0.13], [-0.03, -0.04, 0.11]]) thorn(g.ch, z > 0.1 ? T : R, 0.05, l + 0.03, [s * 0.09, y, z], [-1.95, 0, s * 0.34], 0);
      thorn(g.pel, R, 0.045, 0.15, [s * 0.066, 0.02, -0.04], [-2.0, 0, s * 0.34], 0), thorn(g.lo, R, 0.04, 0.12, [s * 0.04, -0.13, 0.06], [2.6, 0, -s * 0.2], 0);
    }
    for (const z of [0.14, 0.05, -0.05]) thorn(g.ch, z > 0 ? R : D, 0.042, 0.13, [z > 0 ? 0.02 : -0.02, -0.17 + Math.abs(z - 0.08) * 0.3, z], [-2.45, 0, 0], 0);
  }
  // A ruff round the neck: the collie's white, or the mane of a rough one.
  if (b.rough || b.ruff) for (const [x, y, z, rx, rz] of [[0.07, -0.05, 0.02, 0.35, -0.5], [-0.07, -0.05, 0.02, 0.35, 0.5], [0, -0.03, 0.075, 0.5, 0], [0, -0.05, -0.06, -0.4, 0], [0.05, -0.12, -0.02, 0.1, -0.45], [-0.05, -0.12, -0.02, 0.1, 0.45]] as const) thorn(g.nk, b.ruff ? P[HD.POINT] : z < 0 ? D : R, b.ruff ? 0.055 : 0.05, b.ruff ? 0.13 : 0.15, [x, y, z], [rx, 0, rz], 0);
}

function head(g: G, P: readonly Ramp[], b: Build, blaze: boolean): void {
  const coat = P[HD.COAT], n = b.narrow, m = b.muzzle, light = P[b.points ? HD.POINT : b.rough ? HD.ROUGH : HD.LIGHT], R = P[HD.ROUGH], D = P[HD.DARK];
  loft(g.nk, coat, [[0.04, 0.072, 0.1], [-0.1, 0.056, 0.076], [-L.neck, 0.05, 0.058]], { seg: 10 });
  loft(g.hd, coat, [[-0.075, 0.028, 0.03, 0, -0.004], [-0.045, 0.054 * n, 0.052, 0, -0.004], [0.02, 0.056 * n, 0.054, 0, -0.002], [0.07, 0.043 * n, 0.042, 0, 0.004]], { rot: ALONG, seg: 10 });
  loft(g.hd, light, [[0.05, 0.043 * n, 0.036, 0, 0.012], [0.05 + 0.09 * m, 0.032 * n, 0.028, 0, 0.018], [0.05 + 0.17 * m, 0.027 * n, 0.024, 0, 0.021], [0.05 + 0.19 * m, 0.014, 0.012, 0, 0.018]], { rot: ALONG, seg: 8 });
  blob(g.hd, P[HD.NOSE], [0.019, 0.016, 0.016], [0, -0.004, 0.05 + 0.192 * m]);
  // The lips' dark line, and the lower jaw under it, with its teeth and the pink inside.
  loft(g.jw, light, [[-0.01, 0.034 * n, 0.012], [0.08 * m, 0.024 * n, 0.011], [0.145 * m, 0.012, 0.007]], { rot: ALONG, seg: 8 });
  blob(g.jw, P[HD.PINK], [0.018 * n, 0.006, 0.06 * m], [0, 0.011, 0.07 * m]);
  for (const s of [1, -1]) thorn(g.jw, P[HD.TOOTH], 0.007, 0.028, [s * 0.014, 0.006, 0.125 * m], [0.1, 0, 0]), thorn(g.hd, P[HD.TOOTH], 0.007, 0.026, [s * 0.018 * n, -0.04, 0.05 + 0.15 * m], [Math.PI, 0, 0]);
  if (blaze) loft(g.hd, P[HD.WHITE], [[-0.02, 0.012, 0.02, 0, -0.04], [0.06, 0.013, 0.02, 0, -0.026], [0.05 + 0.15 * m, 0.02, 0.016, 0, 0.004]], { rot: ALONG, seg: 6 });
  for (const s of [1, -1]) {
    blob(g.hd, P[HD.EYE], [0.011, 0.011, 0.012], [s * 0.038 * n, 0.018, 0.064]);
    if (b.rough) thorn(g.hd, R, 0.018, 0.05, [s * 0.036 * n, 0.036, 0.056], [1.2, 0, -s * 0.5], 0);
    if (b.points) blob(g.hd, P[HD.POINT], [0.012, 0.009, 0.01], [s * 0.03, 0.044, 0.05]);
    const e = s > 0 ? g.eL : g.eR;
    // Ears: rose, folded back; a long drop; half pricked with the tip over.
    if (b.ear === 'drop') loft(e, P[HD.DARK], [[0.01, 0.012, 0.024], [-0.07, 0.013, 0.046], [-0.14, 0.01, 0.036], [-0.16, 0.004, 0.012]], { seg: 6, rot: [0, 0, s * 0.16] });
    else if (b.ear === 'rose') thorn(e, P[HD.DARK], 0.03, 0.105, [0, 0, 0], [-1.15, 0, -s * 0.45], -0.015, 5);
    else loft(e, P[HD.DARK], [[0, 0.03, 0.018], [0.05, 0.022, 0.012], [0.08, 0.014, 0.012, 0, 0.012], [0.07, 0.003, 0.006, 0, 0.04]], { seg: 5, rot: [0, 0, -s * 0.2] });
  }
  if (b.rough) for (const [x, z, l] of [[0.018, 0.04, 0.08], [-0.018, 0.07, 0.09], [0.008, 0.1, 0.09], [0, 0.125, 0.075]]) thorn(g.jw, D, 0.026, l, [x, -0.004, z * m], [Math.PI - 0.35, 0, 0], 0);
}

function leg(g: G, P: readonly Ramp[], b: Build, s: 'R' | 'L', socks: boolean): void {
  const k = b.leg, coat = P[HD.COAT], low = P[b.points ? HD.POINT : HD.DARK], paw = P[socks ? HD.WHITE : b.points ? HD.POINT : HD.DARK], R = P[HD.ROUGH], f = 'F' + s, h = 'H' + s, x = s === 'R' ? -1 : 1;
  const rings = (r: Ring[], l: number): Ring[] => r.map(([y, ...o]) => [y * l, ...o] as unknown as Ring);
  loft(g[f + 1], coat, rings([[0.06, 0.03, 0.05], [-0.04, 0.044, 0.072], [-0.13, 0.036, 0.052], [-L.arm, 0.026, 0.034]], k), { seg: 8 });
  loft(g[f + 2], coat, rings([[0.03, 0.026, 0.033], [-0.1, 0.024, 0.028], [-0.24, 0.02, 0.022]], k), { seg: 8 });
  loft(g[f + 2], low, rings([[-0.22, 0.022, 0.024], [-L.fore, 0.019, 0.021]], k), { seg: 8 });
  loft(g[h + 1], coat, rings([[0.07, 0.034, 0.06], [-0.02, 0.054, 0.1], [-0.13, 0.044, 0.07], [-L.thigh, 0.03, 0.036]], k), { seg: 10 });
  loft(g[h + 2], coat, rings([[0.02, 0.031, 0.04], [-0.12, 0.024, 0.032], [-L.shin, 0.016, 0.022]], k), { seg: 8 });
  loft(g[h + 3], low, rings([[0.015, 0.018, 0.024], [-0.04, 0.017, 0.02], [-L.hock, 0.018, 0.019]], k), { seg: 8 });
  for (const p of [g[f + 3], g[h + 4]]) loft(p, paw, [[-0.022, 0.019, 0.02], [0.012, 0.03, 0.024, 0, 0.006], [0.045, 0.029, 0.018, 0, 0.012], [0.066, 0.014, 0.008, 0, 0.018]], { rot: ALONG, seg: 8 });
  if (b.rough) thorn(g[f + 1], R, 0.036, 0.14, [0, -0.12 * k, -0.02], [-2.5, 0, 0]), thorn(g[f + 2], R, 0.024, 0.1, [0, -0.1 * k, -0.015], [-2.75, 0, 0]), thorn(g[h + 1], R, 0.055, 0.17, [x * 0.02, -0.05, -0.05], [-2.4, 0, 0]), thorn(g[h + 2], R, 0.03, 0.11, [0, -0.1 * k, -0.02], [-2.7, 0, 0]), thorn(g[h + 3], P[HD.DARK], 0.022, 0.08, [0, -0.02, -0.012], [-2.7, 0, 0]);
  if (b.ruff) thorn(g[h + 1], P[HD.LIGHT], 0.045, 0.15, [0, -0.06, -0.05], [-2.4, 0, 0]), thorn(g[f + 1], P[HD.LIGHT], 0.026, 0.1, [0, -0.15 * k, -0.02], [-2.4, 0, 0]);
}

function tail(g: G, P: readonly Ramp[], b: Build): void {
  const t = b.tail.thick, D = P[HD.DARK], l = L.tail * (b.tail.len / 0.36);
  loft(g.t1, P[HD.COAT], [[0.03, 0.03 * t, 0.034 * t], [-l, 0.02 * t, 0.022 * t]], { seg: 7 });
  loft(g.t2, D, [[0.01, 0.02 * t, 0.022 * t], [-l, 0.014 * t, 0.015 * t]], { seg: 7 });
  loft(g.t3, P[b.tail.bush ? HD.POINT : HD.DARK], [[0.01, 0.014 * t, 0.015 * t], [-l, 0.003, 0.003]], { seg: 6 });
  const hair = b.tail.bush ? 0.045 : b.rough ? 0.022 : 0;
  if (hair) for (const [p, y] of [[g.t1, -0.05], [g.t2, -0.02], [g.t2, -0.1], [g.t3, -0.03]] as const) thorn(p, b.tail.bush ? P[HD.COAT] : P[HD.ROUGH], hair, 0.11, [0, y, -0.01], [-2.7, 0, 0], 0);
}

const shapes = new Map<string, Shape>();
/** The shape of a hound that looks like `l`, sculpted the first time one is seen. */
export function houndShape(l?: HoundLook): Shape {
  const breed = l?.breed ?? 'wolfhound', coat = l?.coat ?? 0, mark = l?.mark ?? 'none', k = breed + coat + mark;
  let s = shapes.get(k);
  if (!s) {
    const P = houndPaints(l), b = buildOf(breed);
    shapes.set(k, (s = sculpt(BONES, P, (g) => {
      trunk(g, P, b, PATTERN[breed]?.[coat], hasBlaze(mark)), shag(g, P, b), head(g, P, b, hasBlaze(mark)), tail(g, P, b);
      leg(g, P, b, 'R', hasSocks(mark)), leg(g, P, b, 'L', hasSocks(mark));
      loft(g.st, P[HD.STICK], [[-0.19, 0.012, 0.012], [0.17, 0.014, 0.014]], { seg: 5, rot: [0, 0, Math.PI / 2] });
    })));
  }
  return s;
}
