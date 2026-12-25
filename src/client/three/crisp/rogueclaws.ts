/**
 * The crisp Rogue's claws as key poses: the best of him (Kyle loves the slash and the pounce). Three rakes, each the whole of him: from high
 * on the right down across to the left hip; the left after it, the same turned about; then down to the floor and both ripped up over his
 * head. Held, he is a cat before it goes: flat over his feet, arms spread back like wings, his hips working. Let go: long through the air
 * with both fans out ahead, wheeled round over it, and both brought down either side of him to the ground.
 */
import { K } from './knightkeys';
import type { KP } from './pose';
import type { Cut } from './rangerkeys';
import { READY_R, mirror } from './roguekeys';

const G = READY_R.rapier;
const C1 = K({ pel: [-0.08, 0.58, -0.1], pr: [0.05, -0.75, 0.06], ch: [0.08, -1.25, 0.18], hd: [0.04, -0.12, 0], hR: [-0.62, 1.52, -0.12], wR: [-0.5, 0.86, 0.05], eR: [-0.9, -0.2, -0.5], hL: [0.36, 0.94, 0.42], sh: [0.75, 0.35, 0.5], eL: [0.9, 0.2, 0], fL: [0.22, 0, 0.3, 0, 0.25], fR: [-0.27, 0, -0.3, 0.1, -0.9] }, G);
const S1a = K({ pel: [-0.02, 0.6, 0.06], pr: [0.08, -0.3, 0.02], ch: [0.28, -0.45, 0.08], hR: [-0.56, 1.5, 0.4], wR: [-0.6, 0.7, 0.4], eR: [-0.9, -0.2, -0.3], hL: [0.5, 1.0, 0.26], sh: [0.7, 0.5, 0.3], fL: [0.23, 0, 0.12, 0, 0.3], fR: [-0.2, 0.1, 0.1, 0.1, -0.3] }, G);
const S1b = K({ pel: [0.04, 0.54, 0.2], pr: [0.12, 0.35, 0], ch: [0.5, 0.42, -0.04], hR: [0.0, 1.16, 0.78], wR: [0.15, 0.25, 0.95], eR: [-0.8, 0.1, 0.2], hL: [0.6, 1.12, -0.06], sh: [0.7, 0.6, -0.3], fL: [0.26, 0.02, -0.22, 0.5, 0.5], fR: [-0.16, 0, 0.54, 0, -0.05] }, G);
const S1c = K({ pel: [0.11, 0.48, 0.24], pr: [0.18, 0.75, -0.06], ch: [0.68, 1.2, -0.2], hd: [0.02, 0.2, 0], hR: [0.6, 0.62, 0.34], wR: [0.86, -0.4, -0.2], eR: [-0.4, 0.3, 0.8], hL: [0.64, 1.32, -0.28], sh: [0.75, 0.62, -0.05], eL: [0.6, 0.0, -0.8], fL: [0.28, 0.03, -0.28, 0.65, 0.55], fR: [-0.16, 0, 0.58, 0, 0] }, G);
const FIRST: Cut = { coil: C1, cut: [[0.28, S1a], [0.62, S1b], [1, S1c, 2]], settle: K({ pel: [0.12, 0.46, 0.25], hR: [0.62, 0.56, 0.28] }, S1c) };
const turned = (c: Cut): Cut => ({ coil: mirror(c.coil), cut: c.cut.map(([t, p, e]) => [t, mirror(p), e]), settle: mirror(c.settle) });

const both = (o: Partial<KP>, b: KP): KP => { const p = K(o, b); return { ...p, hL: [-p.hR[0], p.hR[1], p.hR[2]], sh: [-p.wR[0], p.wR[1], p.wR[2]], eL: [-p.eR[0], p.eR[1], p.eR[2]] }; };
const C3 = both({ pel: [0, 0.38, -0.1], pr: [0.45, 0, 0], ch: [1.0, 0, 0], hd: [0.05, 0, 0], hR: [-0.52, 0.32, -0.06], wR: [-0.7, -0.3, -0.5], eR: [-0.6, 0.7, -0.2], fL: [0.26, 0, 0.3, 0.2, 0.45], fR: [-0.27, 0, -0.2, 0.55, -0.7] }, G);
const S3a = both({ pel: [0, 0.5, 0.06], pr: [0.2, 0, 0], ch: [0.55, 0, 0], hd: [0, 0, 0], hR: [-0.68, 0.72, 0.36], wR: [-0.78, 0.1, 0.6], eR: [-0.8, 0.2, -0.3], fL: [0.24, 0, 0.32, 0.1, 0.35], fR: [-0.25, 0.04, -0.05, 0.5, -0.5] }, G);
const S3b = both({ pel: [0, 0.8, 0.16], pr: [-0.05, 0, 0], ch: [-0.06, 0, 0], hd: [-0.2, 0, 0], hR: [-0.66, 1.44, 0.3], wR: [-0.66, 0.7, 0.3], eR: [-0.9, -0.3, 0], fL: [0.2, 0, 0.32, 0.2, 0.25], fR: [-0.21, 0, 0.0, 0.6, -0.35] }, G);
const S3c = both({ pel: [0, 0.86, 0.16], pr: [-0.14, 0, 0], ch: [-0.34, 0, 0], hd: [-0.42, 0, 0], hR: [-0.5, 1.82, 0.04], wR: [-0.3, 0.95, -0.1], eR: [-0.9, -0.1, -0.2], fL: [0.2, 0, 0.32, 0.35, 0.25], fR: [-0.21, 0, 0.0, 0.7, -0.35] }, G);
export const CLAWS_R: Cut[] = [
  FIRST, turned(FIRST),
  { coil: C3, cut: [[0.35, S3a], [0.75, S3b], [1, S3c, 2]], settle: both({ pel: [0, 0.8, 0.12], hR: [-0.68, 1.62, 0.0], wR: [-0.66, 0.74, -0.1] }, S3c) },
];

/** Before it goes: settling into it, and all the way down. */
export const CREEP = both({ pel: [0, 0.52, -0.1], pr: [0.35, 0, 0], ch: [0.8, 0, 0], hd: [0.02, 0, 0], hR: [-0.62, 0.78, 0.04], wR: [-0.8, 0.4, -0.2], eR: [-0.6, 0.5, -0.5], fL: [0.27, 0, 0.28, 0.1, 0.4], fR: [-0.28, 0, -0.26, 0.4, -0.65] }, G);
export const COILED = both({ pel: [0, 0.4, -0.2], pr: [0.6, 0, 0], ch: [1.12, 0, 0], hd: [-0.04, 0, 0], hR: [-0.6, 0.84, -0.14], wR: [-0.72, 0.66, -0.35], eR: [-0.4, 0.6, -0.7], fL: [0.28, 0, 0.24, 0.35, 0.4], fR: [-0.29, 0, -0.34, 0.7, -0.6] }, G);
/** Off, stretched out long; wheeling over it, both fans up behind his head and his knees under him. */
export const SPRING = both({ pel: [0, 0.62, 0.1], pr: [0.75, 0, 0], ch: [1.0, 0, 0], hd: [0.1, 0, 0], hR: [-0.56, 0.98, 0.62], wR: [-0.5, 0.4, 0.75], eR: [-0.9, 0.2, -0.2], fL: [0.15, 0.02, -0.3, 0.9, 0.1], fR: [-0.16, 0.05, -0.6, 1.2, -0.1] }, G);
export const FLYING = both({ pel: [0, 0.86, 0.06], pr: [1.2, 0, 0], ch: [1.22, 0, 0], hd: [0.3, 0, 0], hR: [-0.52, 1.3, 0.84], wR: [-0.5, 0.6, 0.62], eR: [-1, 0, 0], fL: [0.2, 0.62, -0.66, 1.75, 0.05], fR: [-0.24, 0.42, -0.72, 1.9, -0.05] }, G);
export const WHEEL = both({ pel: [0, 0.8, 0], pr: [0.05, 0, 0], ch: [-0.12, 0, 0], hd: [0.15, 0, 0], hR: [-0.56, 1.62, -0.06], wR: [-0.45, 0.88, -0.2], eR: [-0.9, 0.1, -0.2], fL: [0.22, 0.36, 0.3, 0.2, 0.3], fR: [-0.24, 0.26, -0.12, 0.8, -0.4] }, G);
/** Down on it: both fans over and down to the floor either side of him, his head up between them. */
const F1 = both({ pel: [0, 0.6, 0.06], pr: [0.2, 0, 0], ch: [0.45, 0, 0], hd: [0, 0, 0], hR: [-0.58, 1.36, 0.46], wR: [-0.5, 0.6, 0.62], eR: [-0.9, 0.1, -0.2], fL: [0.28, 0.06, 0.36, 0, 0.4], fR: [-0.29, 0.04, -0.22, 0.6, -0.5] }, G);
const F2 = both({ pel: [0, 0.42, 0.12], pr: [0.4, 0, 0], ch: [0.9, 0, 0], hR: [-0.62, 0.8, 0.62], wR: [-0.6, -0.1, 0.8], eR: [-0.8, 0.4, -0.2], fL: [0.32, 0, 0.36, 0, 0.5], fR: [-0.32, 0.02, -0.3, 0.8, -0.55] }, G);
const F3 = both({ pel: [0, 0.36, 0.1], pr: [0.5, 0, 0], ch: [1.02, 0, 0], hd: [-0.16, 0, 0], hR: [-0.66, 0.36, 0.3], wR: [-0.85, -0.25, 0.1], eR: [-0.6, 0.8, 0], fL: [0.33, 0, 0.36, 0, 0.5], fR: [-0.33, 0.02, -0.3, 0.8, -0.55] }, G);
export const RAKED: Cut = { coil: WHEEL, cut: [[0.35, F1], [0.7, F2], [1, F3, 2]], settle: both({ pel: [0, 0.37, 0.08], hR: [-0.68, 0.4, 0.24] }, F3) };
