/**
 * The crisp Ranger's key poses off the bow (docs/design/crisp-figures.md): at ease with each bow, with it on her back, the short
 * sword's two cuts, the slide, the jump back, hurt, fallen and got up again. Shooting is shotkeys.ts; rangermoves.ts times them all by
 * the room. `sh` is the way the bow shoots, `face` how it is tipped, drawn and held (crispranger.ts).
 */
import type { BowKind } from './bowshape';
import { K } from './knightkeys';
import type { KP, Key } from './pose';

const B: KP = {
  pel: [0.03, 0.905, 0], pr: [0, -0.16, 0.05], ch: [0.02, -0.28, -0.04], hd: [0.03, 0.06, 0.02],
  hR: [-0.27, 0.93, 0.1], wR: [0.1, 0.35, 0.93], hL: [0.36, 0.93, 0.12], sh: [0.25, 0, 0.97],
  fL: [0.15, 0, 0.13, 0, 0.35], fR: [-0.13, 0, -0.09, 0, -0.5], eR: [-0.8, 0.1, -0.7], eL: [0.8, 0, -0.6], face: [0, 0, 0, 0, 0],
};
/** At ease: the longbow stood on its foot beside her like a staff, the short bow hung from her hand, the crossbow too, its nose down. */
export const EASY: Record<BowKind, KP> = {
  longbow: K({ hL: [0.42, 0.93, 0.12], sh: [0.35, 0, 0.94], face: [-0.1, 0, 0, 0, 0] }, B),
  shortbow: K({ hL: [0.35, 0.84, 0.1], sh: [0.3, -0.35, 0.9], face: [-0.3, 0, 0, 0, 0], eL: [0.8, 0.1, -0.6] }, B),
  crossbow: K({ hL: [0.36, 0.88, 0.16], sh: [0.3, -0.84, 0.45], face: [0.25, 0, 0, 0, 0], eL: [0.8, 0.1, -0.6] }, B),
};
/** The bow on her back: the left hand on the sword's hilt, the right easy. */
export const AWAY = K({ hL: [0.25, 1.01, 0.1], eL: [0.9, 0, -0.5], hR: [-0.28, 0.89, 0.06], ch: [0.02, -0.18, -0.03], pr: [0, -0.1, 0.05] }, B);
/** The sword out, the bow held back out of its way. */
export const BLADED = K({ pel: [0, 0.8, 0], pr: [0.04, 0.1, 0], ch: [0.12, 0.1, 0], hR: [-0.42, 0.95, 0.16], wR: [-0.5, 0.2, 0.84], hL: [0.46, 1.02, 0.1], sh: [0.3, 0, 0.95], face: [-0.14, 0, 0, 0, 0], eL: [0.7, 0, -0.7], fL: [0.15, 0, -0.18, 0.1, 0.6], fR: [-0.13, 0, 0.24, 0, -0.1] }, B);

/** A hand up over the shoulder to the feathers; a hand to her brow. Idle, now and then. */
export const REACH: Partial<KP> = { hR: [-0.17, 1.52, -0.2], eR: [-0.7, 0.9, 0.1] };
export const SHADE: Partial<KP> = { hR: [-0.1, 1.56, 0.17], eR: [-1, 0.1, 0.1] };

const C1 = K({ pel: [-0.02, 0.8, -0.06], pr: [0, -0.5, 0], ch: [0, -0.85, 0.06], hd: [0.05, -0.05, 0], hR: [-0.38, 1.45, -0.16], wR: [-0.2, 0.7, -0.7], eR: [-0.9, 0.1, -0.5], hL: [0.3, 1.05, 0.34], eL: [0.8, -0.5, 0] }, BLADED);
const S1a = K({ pel: [0, 0.78, 0.08], pr: [0, 0, 0], ch: [0.12, -0.1, 0], hR: [-0.24, 1.4, 0.42], wR: [-0.45, 0.6, 0.65], eR: [-0.8, -0.3, 0] }, BLADED);
const S1b = K({ pel: [0.02, 0.74, 0.18], pr: [0.05, 0.35, 0], ch: [0.26, 0.55, 0], hR: [0.06, 1.05, 0.62], wR: [0.45, -0.2, 0.9], eR: [-0.7, -0.4, 0.2], hL: [0.5, 1.08, -0.02] }, BLADED);
const S1c = K({ pel: [0.02, 0.73, 0.2], pr: [0.05, 0.5, 0], ch: [0.3, 0.8, 0], hR: [0.24, 0.86, 0.46], wR: [0.95, -0.35, 0.1], eR: [-0.5, -0.3, 0.7], hL: [0.5, 1.12, -0.12] }, BLADED);
const C2 = K({ pel: [0.02, 0.74, 0.1], pr: [0, 0.5, 0], ch: [0.2, 0.95, 0], hR: [0.2, 0.92, 0.34], wR: [0.85, -0.2, -0.5], eR: [-0.4, -0.2, 0.8], hL: [0.5, 1.12, -0.08] }, BLADED);
const S2a = K({ pel: [0, 0.78, 0.2], pr: [0, 0.1, 0], ch: [0.1, 0.2, 0], hR: [0.0, 1.1, 0.6], wR: [0.35, 0.1, 0.95], eR: [-0.7, -0.4, 0.2], fL: [0.15, 0.08, 0.2, 0, 0.2], fR: [-0.14, 0, 0.1, 0, -0.3] }, C2);
const S2b = K({ pel: [-0.02, 0.82, 0.26], pr: [0, -0.35, 0], ch: [-0.02, -0.6, 0.06], hR: [-0.42, 1.42, 0.36], wR: [-0.75, 0.6, 0.25], eR: [-0.8, -0.2, -0.3], hL: [0.3, 1.0, 0.3], fL: [0.15, 0, 0.46, 0, 0.1], fR: [-0.15, 0, -0.02, 0.35, -0.5] }, C2);
/** A cut: wound up to `coil`, through the strike's frames (each at its share of the active time), settling at `settle`. */
export interface Cut { coil: KP; cut: Key[]; settle: KP }
export const CUTS: Cut[] = [
  { coil: C1, cut: [[0.3, S1a], [0.65, S1b], [1, S1c, 2]], settle: K({ pel: [0.02, 0.74, 0.19], hR: [0.25, 0.84, 0.42] }, S1c) },
  { coil: C2, cut: [[0.4, S2a], [1, S2b, 2]], settle: K({ hR: [-0.42, 1.44, 0.3], wR: [-0.7, 0.7, 0] }, S2b) },
];
const LOW: Partial<KP> = { fL: [0.1, 0.02, 0.74, -0.35, 0], fR: [-0.15, 0.03, -0.3, 1.1, -0.35] };
/** Out of a sprint: down on the back shin, the lead leg shot out in front, the sword from behind the hip low across. */
export const SLIDE: Cut = {
  coil: K({ pel: [0, 0.36, -0.02], pr: [-0.32, -0.25, 0.05], ch: [-0.08, -0.6, 0.06], hd: [0.05, -0.05, 0], hR: [-0.42, 0.9, -0.16], wR: [-0.5, 0.35, -0.8], eR: [-0.7, 0.3, -0.6], hL: [0.46, 0.98, 0.1], sh: [0.3, 0, 0.95], face: [-0.25, 0, 0, 0, 0], ...LOW }, BLADED),
  cut: [
    [0.4, K({ pel: [0, 0.36, 0.02], pr: [-0.2, 0, 0], ch: [0.12, 0, 0], hR: [-0.3, 0.8, 0.44], wR: [-0.4, -0.05, 0.9], eR: [-0.8, -0.2, -0.2], hL: [0.48, 0.96, 0.0], ...LOW }, BLADED)],
    [1, K({ pel: [0, 0.36, 0.04], pr: [-0.12, 0.3, 0], ch: [0.22, 0.65, 0], hR: [0.18, 0.72, 0.5], wR: [0.9, 0, 0.35], eR: [-0.6, -0.2, 0.5], hL: [0.48, 0.95, -0.08], ...LOW }, BLADED), 2],
  ],
  settle: K({ pel: [0, 0.35, 0.05], pr: [-0.1, 0.3, 0], ch: [0.26, 0.7, 0], hd: [-0.1, 0.1, 0], hR: [0.22, 0.7, 0.44], wR: [0.95, -0.05, 0.1], eR: [-0.6, -0.2, 0.5], hL: [0.48, 0.95, -0.1], ...LOW }, BLADED),
};

/** Knocked: thrown back off the blow, then doubled over it. */
export const STRUCK = K({ pel: [0.02, 0.8, -0.14], pr: [-0.12, 0.2, 0.05], ch: [-0.42, 0.35, 0.14], hd: [0.1, 0.45, 0.12], hR: [-0.5, 1.18, 0.05], wR: [-0.6, 0.2, 0.7], hL: [0.52, 1.08, 0.02], sh: [0.7, -0.2, 0.6], face: [-0.5, 0, 0, 0, 0], eR: [-0.6, -0.6, -0.4], eL: [0.6, -0.6, -0.4], fL: [0.17, 0, 0.12, -0.1, 0.3], fR: [-0.16, 0, -0.36, 0.3, -0.5] }, B);
export const WINCE = K({ pel: [0, 0.76, -0.08], pr: [0.1, -0.2, 0], ch: [0.45, -0.3, -0.05], hd: [0.35, -0.1, 0], hR: [-0.02, 1.0, 0.22], hL: [0.36, 0.9, 0.2], face: [-0.4, 0, 0, 0, 0], eR: [-0.9, -0.2, 0], fL: [0.17, 0, 0.14, 0, 0.3], fR: [-0.16, 0, -0.32, 0.2, -0.5] }, B);

/** Down: her knees go, and she is over on her right side, one arm out, the bow by her. */
export const KNEES = K({ pel: [0, 0.44, -0.06], pr: [0.12, 0.1, 0.1], ch: [0.5, 0.2, 0.15], hd: [0.6, 0.1, 0.1], hR: [-0.3, 0.66, 0.34], hL: [0.36, 0.62, 0.34], sh: [0.4, 0, 0.9], face: [-0.8, 0, 0, 0, 0], fL: [0.13, 0.02, -0.34, 1.2, 0.1], fR: [-0.13, 0.02, -0.38, 1.2, -0.1] }, B);
export const FALLEN = K({ pel: [0.02, 0.14, 0], pr: [0.05, 0.42, 1.42], ch: [0.1, 0.5, 1.2], hd: [0.25, 0.6, 1.5], hR: [-0.88, 0.05, 0.62], wR: [-1, 0, 0.3], hL: [-0.1, 0.1, 0.55], sh: [0.3, 0, 0.95], face: [1.5, 0, 0, 0, 0], eR: [-0.3, 0.6, 0.3], eL: [0.4, 0.7, 0], fL: [0.6, 0.1, 0.06, 0, 0], fR: [0.77, 0, -0.2, 0, 0] }, B);
/** Stunned: hung over her own knees, the bow trailing (rangermoves.ts has her reel). */
export const DAZED = K({ pel: [0, 0.82, -0.02], pr: [0.07, 0, 0], ch: [0.44, 0, 0], hd: [0.6, 0, 0], hR: [-0.34, 0.72, 0.24], eR: [-0.8, 0.1, -0.5], hL: [0.38, 0.74, 0.22], sh: [0.4, -0.3, 0.86], face: [-0.5, 0, 0, 0, 0], eL: [0.8, 0.1, -0.5], fL: [0.16, 0, 0.12, 0, 0.35], fR: [-0.16, 0, -0.12, 0, -0.5] }, B);
/** Got up: a knee and the bow to push off, then to her feet. */
export const KNEEL = K({ pel: [0.02, 0.5, -0.04], pr: [0.12, 0, 0], ch: [0.4, -0.1, 0], hd: [0.1, 0, 0], hR: [-0.12, 0.78, 0.4], hL: [0.3, 0.86, 0.4], sh: [0.3, 0, 0.95], eR: [-0.8, 0.3, 0], fL: [0.15, 0, 0.3, 0, 0.1], fR: [-0.13, 0.02, -0.3, 1.0, -0.1] }, B);

/** The jump back: pushed off low, tucked up and leaning off it, reaching for the ground, and caught on bent knees. */
export const PUSH = K({ pel: [0, 0.68, 0.02], pr: [0.1, -0.3, 0], ch: [0.32, -0.5, 0], fL: [0.13, 0, 0.26, 0.3, 0.1], fR: [-0.14, 0, 0.04, 0.4, -0.3] }, B);
export const TUCK: Partial<KP> = { pel: [0, 1.06, -0.02], pr: [-0.2, -0.45, 0], fL: [0.13, 0.42, 0.42, -0.2, 0.1], fR: [-0.14, 0.34, 0.12, 0.6, -0.2] };
export const DROP: Partial<KP> = { pel: [0, 0.95, 0], pr: [-0.05, -0.4, 0], fL: [0.15, 0.1, 0.34, -0.3, 0.2], fR: [-0.15, 0.06, -0.24, 0.3, -0.4] };
export const CATCH: Partial<KP> = { pel: [0, 0.62, 0], pr: [0.12, -0.35, 0], fL: [0.17, 0, 0.34, 0, 0.2], fR: [-0.18, 0, -0.32, 0.25, -0.6] };
export const BASE_R = B;
