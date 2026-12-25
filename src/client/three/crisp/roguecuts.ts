/**
 * The crisp Rogue's cuts with the daggers and the short sword, as key poses; the room times them (roguemoves.ts). From behind, a cut that
 * stays in front of him is hidden by him: so each goes from far out on one side over to the other and ends there, all of him thrown after it.
 * The daggers: a forehand from high right, a backhand off it with the left (its blade turned back along the arm), the right ripped up from
 * the ground, both driven in on a long low lunge. The throw. The stab in the back, out of the dark.
 */
import { K } from './knightkeys';
import type { KP } from './pose';
import type { Cut } from './rangerkeys';
import { LOW_R, READY_R } from './roguekeys';

const G = READY_R.daggers;
const RIGHT_ON: Partial<KP> = { fL: [0.22, 0.02, -0.26, 0.55, 0.45], fR: [-0.18, 0, 0.46, 0, -0.1] }, LEFT_ON: Partial<KP> = { fL: [0.2, 0, 0.46, 0, 0.1], fR: [-0.23, 0.02, -0.28, 0.55, -0.6] };

const C1 = K({ pel: [-0.04, 0.63, -0.06], pr: [0.08, -0.55, 0], ch: [0.2, -1.0, 0.12], hd: [0.03, -0.1, 0], hR: [-0.55, 1.42, -0.16], wR: [-0.5, 0.86, 0.05], eR: [-0.9, 0.2, -0.5], hL: [0.36, 0.92, 0.42], sh: [0.75, 0.05, -0.4] }, G);
const S1a = K({ pel: [0, 0.6, 0.06], pr: [0.1, -0.1, 0], ch: [0.4, -0.2, 0.04], hR: [-0.42, 1.36, 0.42], wR: [-0.55, 0.6, 0.6], eR: [-0.8, -0.1, -0.2], hL: [0.48, 0.96, 0.2], fL: [0.21, 0, 0.12, 0, 0.3], fR: [-0.2, 0.08, 0.1, 0.1, -0.3] }, G);
const S1b = K({ pel: [0.04, 0.56, 0.16], pr: [0.14, 0.35, 0], ch: [0.55, 0.45, -0.05], hR: [0.04, 1.04, 0.72], wR: [0.25, 0.0, 0.97], eR: [-0.8, 0.0, 0.2], hL: [0.52, 1.06, -0.08], sh: [0.7, 0.35, -0.6], ...RIGHT_ON }, G);
const S1c = K({ pel: [0.07, 0.54, 0.2], pr: [0.16, 0.6, 0], ch: [0.6, 0.98, -0.12], hd: [0, 0.12, 0], hR: [0.46, 0.82, 0.42], wR: [0.95, -0.12, 0.05], eR: [-0.5, 0.1, 0.8], hL: [0.46, 1.16, -0.34], sh: [0.6, 0.65, -0.45], eL: [0.8, 0.5, -0.4], ...RIGHT_ON }, G);

const C2 = K({ pel: [0.05, 0.56, 0.12], pr: [0.14, 0.6, 0], ch: [0.55, 0.95, -0.1], hd: [0, 0.1, 0], hL: [-0.02, 0.86, 0.5], sh: [-0.92, 0.1, 0.35], eL: [0.8, 0.4, 0.3], hR: [-0.34, 0.84, 0.28], wR: [-0.75, 0.1, 0.6], ...RIGHT_ON }, G);
const S2a = K({ pel: [0.02, 0.6, 0.18], pr: [0.1, 0.15, 0], ch: [0.36, 0.25, 0], hL: [0.24, 1.12, 0.68], sh: [-0.3, 0.2, 0.93], eL: [0.8, 0, 0.1], hR: [-0.46, 0.84, 0.12], wR: [-0.75, 0.05, 0.6], fL: [0.22, 0.08, 0.12, 0.1, 0.3], fR: [-0.2, 0, 0.12, 0, -0.3] }, G);
const S2b = K({ pel: [-0.04, 0.66, 0.24], pr: [0.05, -0.35, 0], ch: [0.12, -0.6, 0.08], hd: [0, -0.06, 0], hL: [0.6, 1.42, 0.3], sh: [0.72, 0.68, 0.1], eL: [0.7, -0.3, -0.3], hR: [-0.5, 0.8, -0.1], wR: [-0.75, -0.15, 0.5], ...LEFT_ON }, G);
const S2c = K({ pel: [-0.05, 0.66, 0.25], pr: [0.04, -0.5, 0], ch: [0.06, -0.9, 0.12], hL: [0.62, 1.5, 0.0], sh: [0.72, 0.62, -0.4], eL: [0.6, -0.3, -0.5], hR: [-0.48, 0.78, -0.18], wR: [-0.75, -0.25, 0.4], ...LEFT_ON }, G);

const C3 = K({ pel: [-0.05, 0.46, 0], pr: [0.2, -0.4, 0], ch: [0.7, -0.85, 0.1], hR: [-0.58, 0.44, -0.14], wR: [-0.6, -0.12, -0.75], eR: [-0.7, 0.6, -0.2], hL: [0.42, 0.86, 0.42], sh: [0.8, 0.1, -0.4], fL: [0.22, 0, 0.42, 0, 0.2], fR: [-0.25, 0.02, -0.28, 0.6, -0.7] }, G);
const S3a = K({ pel: [-0.02, 0.56, 0.12], pr: [0.12, 0, 0], ch: [0.45, -0.2, 0], hR: [-0.5, 0.86, 0.5], wR: [-0.35, 0.1, 0.93], eR: [-0.8, 0.1, -0.2], hL: [0.5, 0.86, 0.14], fL: [0.21, 0, 0.3, 0, 0.2], fR: [-0.2, 0.08, 0.05, 0.3, -0.3] }, G);
const S3b = K({ pel: [0, 0.78, 0.2], pr: [-0.04, 0.3, 0], ch: [-0.08, 0.35, -0.1], hd: [-0.12, 0.05, 0], hR: [-0.36, 1.66, 0.34], wR: [-0.28, 0.95, 0.1], eR: [-0.9, -0.2, 0], hL: [0.54, 0.86, -0.2], sh: [0.7, -0.4, -0.55], fL: [0.2, 0, 0.0, 0.4, 0.3], fR: [-0.18, 0, 0.36, 0.1, -0.1] }, G);
const S3c = K({ hR: [-0.32, 1.72, 0.12], wR: [-0.18, 0.96, -0.2], ch: [-0.14, 0.45, -0.14] }, S3b);

const C4 = K({ pel: [0, 0.48, -0.18], pr: [0.2, 0, 0], ch: [0.62, 0, 0], hd: [0, 0, 0], hR: [-0.48, 0.72, -0.26], wR: [-0.3, 0.3, 0.9], eR: [-0.7, 0.5, -0.5], hL: [0.48, 0.72, -0.26], sh: [0.3, 0.3, 0.9], eL: [0.7, 0.5, -0.5], fL: [0.22, 0, 0.26, 0, 0.2], fR: [-0.23, 0, -0.32, 0.3, -0.6] }, G);
const S4 = K({ pel: [0, 0.48, 0.3], pr: [0.42, 0, 0], ch: [0.86, 0, 0], hd: [0.02, 0, 0], hR: [-0.4, 0.9, 0.94], wR: [0.42, 0.14, 0.9], eR: [-1, 0.2, -0.1], hL: [0.4, 0.9, 0.94], sh: [-0.42, 0.14, 0.9], eL: [1, 0.2, -0.1], fL: [0.17, 0, 0.76, 0, 0.05], fR: [-0.2, 0.02, -0.46, 0.9, -0.35] }, G);
export const DAGGERS_R: Cut[] = [
  { coil: C1, cut: [[0.3, S1a], [0.65, S1b], [1, S1c, 2]], settle: K({ pel: [0.07, 0.53, 0.21], hR: [0.47, 0.8, 0.38] }, S1c) },
  { coil: C2, cut: [[0.35, S2a], [0.75, S2b], [1, S2c, 2]], settle: K({ hL: [0.62, 1.5, -0.04] }, S2c) },
  { coil: C3, cut: [[0.4, S3a], [0.85, S3b], [1, S3c]], settle: K({ pel: [0, 0.75, 0.19], hR: [-0.34, 1.7, 0.08] }, S3c) },
  { coil: C4, cut: [[0.6, S4, 2], [1, S4]], settle: K({ pel: [0, 0.49, 0.28], hR: [-0.42, 0.87, 0.88], hL: [0.42, 0.87, 0.88] }, S4) },
];

/** The short sword: the same forehand, a backhand up out of it, a rip up from the ground; the left hand keeps the pipe out of the way behind. */
const PIPED: Partial<KP> = { hL: [0.5, 0.96, -0.12], sh: [0.62, 0.72, -0.2], eL: [0.8, 0.3, -0.6] };
const piped = (c: Cut): Cut => ({ coil: K(PIPED, c.coil), cut: c.cut.map(([t, p, e]) => [t, K(PIPED, p), e]), settle: K(PIPED, c.settle) });
const B2 = K({ pel: [0.05, 0.56, 0.12], pr: [0.14, 0.6, 0], ch: [0.55, 1.0, -0.1], hR: [0.36, 0.86, 0.42], wR: [0.9, -0.1, -0.4], eR: [-0.4, 0, 0.9], ...RIGHT_ON }, G);
const B2a = K({ pel: [0.02, 0.6, 0.18], pr: [0.1, 0.1, 0], ch: [0.36, 0.2, 0], hR: [-0.08, 1.12, 0.7], wR: [0.2, 0.15, 0.96], eR: [-0.8, -0.2, 0.2], fL: [0.22, 0.08, 0.12, 0.1, 0.3], fR: [-0.2, 0, 0.12, 0, -0.3] }, G);
const B2b = K({ pel: [-0.05, 0.67, 0.24], pr: [0.04, -0.45, 0], ch: [0.08, -0.85, 0.1], hR: [-0.64, 1.46, 0.12], wR: [-0.78, 0.6, -0.15], eR: [-0.7, -0.4, -0.4], ...LEFT_ON }, G);
export const SWORD_R: Cut[] = [piped(DAGGERS_R[0]), piped({ coil: B2, cut: [[0.4, B2a], [1, B2b, 2]], settle: K({ hR: [-0.63, 1.48, 0.06] }, B2b) }), piped(DAGGERS_R[2])];

/** In the back: the right hand up over his head, point down, the left out to take hold; then all his weight on it. */
const STAB = K({ pel: [0, 0.74, -0.02], pr: [0, -0.3, 0], ch: [0.05, -0.55, 0.05], hR: [-0.36, 1.68, 0.02], wR: [-0.2, -0.35, 0.9], eR: [-0.9, 0.1, 0], hL: [0.34, 1.22, 0.56], sh: [0.7, 0.5, 0.4], ...LEFT_ON }, G);
const DRIVEN = K({ pel: [0.02, 0.52, 0.26], pr: [0.3, 0.3, 0], ch: [0.8, 0.45, 0], hd: [0.1, 0, 0], hR: [-0.1, 0.92, 0.86], wR: [0.05, -0.5, 0.86], eR: [-0.95, 0.3, 0], hL: [0.44, 1.2, 0.6], sh: [0.75, 0.6, 0.2], eL: [1, 0.1, 0], fL: [0.2, 0, 0.62, 0, 0.1], fR: [-0.2, 0.02, -0.34, 0.8, -0.45] }, G);
export const BACKSTAB: Cut = { coil: STAB, cut: [[0.55, DRIVEN, 2], [1, DRIVEN]], settle: K({ pel: [0.02, 0.5, 0.26], hR: [-0.14, 0.84, 0.78], ch: [0.82, 0.7, 0.05] }, DRIVEN) };

/** The throw: cocked behind his ear, the left pointing the way; the arm whipped through and across, the next one already coming off the strap. */
export const COCKED = K({ pel: [-0.05, 0.64, -0.1], pr: [0.04, -0.6, 0], ch: [0.12, -1.05, 0.12], hd: [0.02, -0.04, 0], hR: [-0.54, 1.46, -0.18], wR: [-0.35, 0.92, 0.1], eR: [-0.95, -0.1, -0.4], hL: [0.3, 1.32, 0.52], sh: [0.35, 0.55, 0.76], eL: [0.9, -0.4, 0], fL: [0.2, 0, 0.36, 0, 0.1], fR: [-0.24, 0, -0.3, 0.1, -0.9] }, G);
export const THROWN = K({ pel: [0.03, 0.58, 0.18], pr: [0.12, 0.2, 0], ch: [0.42, 0.2, 0.04], hR: [-0.38, 1.36, 0.7], wR: [0, 0, 1], eR: [-0.8, -0.2, 0], hL: [0.52, 0.96, -0.14], sh: [0.7, 0.3, -0.6], ...LEFT_ON }, G);
export const FOLLOW = K({ pel: [0.05, 0.56, 0.2], ch: [0.62, 0.7, -0.05], hR: [0.3, 0.92, 0.5], eR: [-0.7, 0, 0.6] }, THROWN);
export const NEXT = K({ pel: [0, 0.62, 0.06], pr: [0.1, -0.1, 0], ch: [0.4, -0.25, 0.05], hR: [-0.18, 1.3, -0.1], wR: [-0.3, 0.9, 0.2], eR: [-0.9, 0.4, 0] }, G);

/** Out of a sprint: down on a shin, the lead leg shot out, both blades swept low across from the right. */
export const SLIDE_R: Cut = {
  coil: K({ pel: [0, 0.35, -0.02], pr: [-0.3, -0.3, 0.05], ch: [0, -0.75, 0.08], hd: [0.05, -0.05, 0], hR: [-0.6, 0.86, -0.1], wR: [-0.75, 0.5, -0.4], eR: [-0.7, 0.3, -0.6], hL: [0.48, 0.92, 0.12], ...LOW_R }, G),
  cut: [
    [0.45, K({ pel: [0, 0.34, 0.02], pr: [-0.18, 0, 0], ch: [0.2, 0, 0], hR: [-0.4, 0.66, 0.5], wR: [-0.45, 0.1, 0.88], eR: [-0.8, 0, -0.2], hL: [0.54, 0.9, 0], ...LOW_R }, G)],
    [1, K({ pel: [0.02, 0.34, 0.05], pr: [-0.1, 0.35, 0], ch: [0.36, 0.75, -0.05], hR: [0.3, 0.58, 0.5], wR: [0.95, 0.1, 0.25], eR: [-0.6, 0, 0.5], hL: [0.56, 1.02, -0.14], sh: [0.75, 0.5, -0.4], ...LOW_R }, G), 2],
  ],
  settle: K({ pel: [0.02, 0.33, 0.05], pr: [-0.08, 0.35, 0], ch: [0.4, 0.8, -0.05], hR: [0.36, 0.56, 0.44], wR: [0.97, 0.05, 0.1], eR: [-0.6, 0, 0.5], hL: [0.56, 1.02, -0.16], sh: [0.75, 0.5, -0.4], ...LOW_R }, G),
};
