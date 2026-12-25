/**
 * A townsperson's shape: one body (trunk, arms, legs) in any build, dressed by a list (`Dress`), with what they work with sculpted onto
 * bones of its own (folktools.ts), all of it one mesh. Near and far are two cuts of the same clothes. crispfolkbody.ts puts it in a pose.
 */
import { Sculpt, type Part, type Ring, type Shape } from './kit';
import { BUILDS, FA, SHY, SKIRT, SN, TH, Tailor, UA, chestRings, hipx, onChest, share, shx, type Build, type BuildName } from './folkkit';
import { FOLK_PAINTS, P, type Colours } from './folkpaint';
import { beard, face, hair, type Beard, type Face, type HairDo } from './folkhead';
import { HATS, type Hat } from './folkhats';
import { SMALL, WORN, patch, skirt, type SkirtCut, type Wearing } from './folkwear';
import { TOOLS, type ToolName } from './folktools';

export interface Dress {
  build: BuildName; face?: Face; hair?: HairDo; beard?: Beard; hat?: Hat;
  /** Its sleeves: to the wrist, turned up to the elbow, a gown's wide ones, or the shirt's under a jerkin. */
  sleeves?: 'long' | 'rolled' | 'wide' | 'shirt';
  skirt?: SkirtCut; wears?: readonly Wearing[]; tools?: readonly ToolName[];
  legs?: 'boots' | 'shoes' | 'wraps' | 'peg';
  /** Sewn-on patches: down the skirt and round it. */
  patches?: readonly (readonly [number, number])[];
  colours: Colours;
}
const { SKIN, COAT, LINEN, HOSE, BOOT, APRON, LEATHER, WOOD, IRON, PATCH } = P;
const BODY = ['pel', 'ch', 'hd', 'thR', 'thL', 'snR', 'snL', 'ftR', 'ftL', 'uaR', 'uaL', 'faR', 'faL'] as const;

function trunk(t: Tailor, d: Dress): void {
  const { hip: h, belly: b, woman } = t.w, over = new Set(d.wears ?? []);
  t.loft('pel', HOSE, [[0.08, 0.125 * h, 0.11 * h], [-0.06, 0.15 * h, 0.126 * h], [-0.12, 0.1 * h, 0.09 * h]], 9);
  // The coat over the hips, where no skirt starts from under a belt.
  t.loft('pel', COAT, [[0.15, 0.13 * h, 0.115 * h + b], [0.1, 0.145 * h, 0.125 * h + b], [-0.02, 0.155 * h, 0.132 * h + b * 0.5], [-0.03, 0.12 * h, 0.1 * h]], 12);
  t.loft('ch', COAT, chestRings(t.w), 13);
  // The shirt's neck.
  t.loft('ch', LINEN, [[0.5, 0.062, 0.06, 0, 0.006], [0.47, 0.08, 0.076, 0, 0.006], [0.45, 0.098, 0.09, 0, 0.004]], 9);
  if (['shawl', 'mantle', 'bib', 'tabard', 'jerkin', 'stole', 'fur'].some((x) => over.has(x as Wearing))) return;
  // Laced down the bodice, or buttoned up the front; a seam over each shoulder.
  t.fine(() => {
    t.sheet('ch', woman ? LINEN : HOSE, 3, 1, (u, k, o) => void o.set(...onChest(t.w, 0.42 - 0.4 * u, (k - 0.5) * (woman ? 0.42 * (1 - u) + 0.06 : 0.12), 0.006)));
    for (const y of [0.35, 0.27, 0.19, 0.11]) { const [, , q] = onChest(t.w, y, 0, 0.01); t.box('ch', LEATHER, woman ? 0.05 : 0.024, 0.018, 0.012, [0, y, q]); }
    if (d.patches?.length) t.sheet('ch', PATCH, 1, 2, (u, k, o) => void o.set(...onChest(t.w, 0.3 - 0.1 * u, -0.75 + 0.42 * k, 0.008)), { flat: true });
  });
}

function limb(t: Tailor, d: Dress, s: 'R' | 'L'): void {
  const k = t.w.limb, T = 'th' + s, S = 'sn' + s, A = 'fa' + s, U = 'ua' + s, r = (rings: Ring[]): Ring[] => rings.map(([y, x, z, a, b, q]): Ring => [y, x * k, z * k, a, b, q]), peg = d.legs === 'peg' && s === 'R';
  t.loft(T, HOSE, r([[0.03, 0.082, 0.084], [-0.16, 0.08, 0.086], [-0.34, 0.063, 0.069], [-TH, 0.054, 0.058]]), 9);
  if (peg) {
    // A turned leg, strapped at the knee, an iron shoe on it.
    t.loft(S, LEATHER, [[0.08, 0.07, 0.072], [-0.05, 0.066, 0.068], [-0.09, 0.05, 0.05]], 8), t.loft(S, WOOD, [[-0.06, 0.045, 0.045], [-0.16, 0.036, 0.036], [-0.42, 0.022, 0.022], [-SN - 0.06, 0.022, 0.022]], 7), t.loft(S, IRON, [[-SN - 0.03, 0.028, 0.028], [-SN - 0.075, 0.03, 0.03]], 7);
  } else {
    if (!t.far) t.ball(S, HOSE, [0.055 * k, 0.058 * k, 0.06 * k], [0, 0, 0.008], [0, 0, 0], undefined, 7, 5);
    t.loft(S, HOSE, r([[0, 0.05, 0.054], [-0.12, 0.06, 0.068, 0, -0.012], [-0.3, 0.046, 0.05, 0, -0.004], [-SN, 0.042, 0.046]]), 8);
    if (d.legs === 'wraps') t.fine(() => { for (const y of [-0.12, -0.21, -0.3]) t.loft(S, APRON, r([[y + 0.02, 0.064 + (y + 0.12) * 0.1, 0.071 + (y + 0.12) * 0.12, 0, -0.01], [y - 0.02, 0.063 + (y + 0.12) * 0.1, 0.07 + (y + 0.12) * 0.12, 0, -0.01]]), 7, { rot: [0.14, 0, 0.12] }); });
    else if (d.legs !== 'shoes') t.loft(S, BOOT, r([[-0.15, 0.064, 0.073, 0, -0.012], [-0.17, 0.074, 0.083, 0, -0.012], [-0.23, 0.072, 0.08, 0, -0.01], [-0.35, 0.054, 0.061, 0, -0.002], [-0.44, 0.062, 0.071, 0, 0.004]]), 9);
    t.loft('ft' + s, BOOT, r([[-0.09, 0.052, 0.058, 0, 0, 2.6], [-0.02, 0.064, 0.07, 0, 0, 2.6], [0.075, 0.063, 0.054, 0, 0.016, 2.5], [0.15, 0.052, 0.038, 0, 0.032, 2.4], [0.195, 0.022, 0.02, 0, 0.046, 2.2]]), 9, { rot: [Math.PI / 2, 0, 0], at: [0, -0.007, 0] });
  }
  const kind = d.sleeves ?? 'long', cloth = kind === 'shirt' ? LINEN : COAT;
  t.ball(U, cloth, [0.072 * k, 0.068 * k, 0.076 * k], [0, -0.004, 0], [0, 0, 0], undefined, 8, 6);
  t.loft(U, cloth, r([[0.01, 0.058, 0.062], [-0.1, 0.066, 0.07], [-0.24, 0.056, 0.059], [-UA, 0.054, 0.057]]), 8), t.far || t.ball(A, cloth, [0.055 * k, 0.056 * k, 0.057 * k], [0, 0, 0], [0, 0, 0], undefined, 7, 5);
  if (kind === 'rolled' || (kind === 'shirt' && k > 1.1)) {
    t.loft(A, LINEN, r([[0.0, 0.056, 0.058], [-0.02, 0.068, 0.07], [-0.06, 0.068, 0.07], [-0.07, 0.054, 0.056]]), 8);
    t.loft(A, SKIN, r([[-0.05, 0.048, 0.05], [-0.1, 0.052, 0.054], [-0.2, 0.036, 0.038], [-FA + 0.02, 0.032, 0.036]]), 7);
  } else if (kind === 'wide') {
    t.loft(A, COAT, r([[0, 0.054, 0.057], [-0.1, 0.068, 0.074], [-0.215, 0.094, 0.106, 0, 0.014], [-0.22, 0.062, 0.07, 0, 0.014]]), 9), t.loft(A, LINEN, r([[-0.16, 0.05, 0.052], [-0.235, 0.044, 0.046]]), 7);
  } else {
    t.loft(A, cloth, r([[0, 0.052, 0.055], [-0.1, 0.057, 0.06], [-0.225, 0.044, 0.047]]), 8), t.loft(A, kind === 'shirt' ? cloth : LINEN, r([[-0.2, 0.05, 0.053], [-0.238, 0.049, 0.052]]), 8);
  }
  if (d.patches?.length && s === 'L' && kind === 'long') t.fine(() => t.ball(A, PATCH, [0.046 * k, 0.05 * k, 0.03 * k], [0, -0.01, -0.034 * k], [0, 0, 0], undefined, 6, 4));
  // A closed hand, the thumb across it.
  t.loft(A, SKIN, r([[-FA + 0.045, 0.032, 0.036], [-FA - 0.005, 0.044, 0.05, 0, 0.004, 3], [-FA - 0.06, 0.036, 0.045, 0, 0.01, 3]]), 7);
  t.fine(() => t.ball(A, SKIN, [0.016 * k, 0.032 * k, 0.018 * k], [(s === 'R' ? 1 : -1) * 0.036, -FA - 0.015, 0.026], [0.5, 0, 0], undefined, 5, 4));
}

/** The bones this one needs: a body's, a skirt's and a cloak's if they wear one, a plait's, and one for each thing they work with. */
export function bonesOf(d: Dress): string[] {
  const hangs = d.wears?.some((w) => w === 'cloak' || w === 'cape' || w === 'rags' || w === 'blanket');
  return [...BODY, ...(d.skirt || d.wears?.some((w) => w === 'apron' || w === 'bib' || w === 'tabard' || w === 'stole') ? [...SKIRT, 'sk'] : []), ...(hangs ? ['ck'] : []), ...(d.hair === 'plait' ? ['tl'] : []), ...(d.tools ?? [])];
}
/** Sculpt someone, near or far. */
export function folkShape(d: Dress, far: boolean): Shape {
  const w: Build = BUILDS[d.build], bones = bonesOf(d), s = new Sculpt(FOLK_PAINTS), t = new Tailor(Object.fromEntries(bones.map((b, bone) => [b, { s, bone } as Part])), far, w), sk = d.skirt ?? { to: 0.4, out: 0.2 };
  trunk(t, d), limb(t, d, 'R'), limb(t, d, 'L');
  if (d.skirt) skirt(t, d.skirt);
  face(t, d.face ?? {}), hair(t, d.hair ?? 'crop', !!d.hat && d.hat !== 'bandage'), d.beard && beard(t, d.beard), d.hat && HATS[d.hat](t);
  for (const x of d.wears ?? []) if (!far || !SMALL.has(x)) WORN[x](t, sk);
  for (const [u, a] of d.patches ?? []) patch(t, sk, u, a);
  for (const x of d.tools ?? []) TOOLS[x].make(t, x);
  const geo = s.geometry();
  share(geo, bones);
  return { bones, geo };
}
export const reachOf = (w: Build): { sx: number; hx: number; sy: number } => ({ sx: shx(w), hx: hipx(w), sy: SHY });
