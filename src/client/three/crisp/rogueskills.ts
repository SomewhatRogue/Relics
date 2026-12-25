/**
 * The crisp Rogue's blowpipe and skills as key poses. The pipe: brought up to the mouth with the sword put out behind him, a breath drawn
 * till his chest is full, blown with all of him, then laid across him and a fresh dart fed in. The skills: smoke dashed at his feet and
 * himself folded into it; a fan of knives flung from crossed arms; a smoke bomb lobbed off the left hand; and Shadow Step, down
 * into the dark and up out of it behind you with the blade already raised. Also his Deep skill, the long cut: the stillness, the cut, the blade put away.
 */
import type { Cast } from './castkeys';
import { K } from './knightkeys';
import { READY_R, EASY_R } from './roguekeys';

const G = READY_R.daggers, P = READY_R.poisoner;
export const LIFT = K({ pel: [0, 0.65, -0.03], ch: [0.32, -0.35, 0.03], hL: [0.3, 1.2, 0.4], sh: [0.25, 0.75, 0.62], eL: [1, 0.2, 0], hR: [-0.57, 0.9, -0.1], wR: [-0.8, 0.35, 0.1] }, P);
export const AIM = K({ pel: [0, 0.62, -0.02], pr: [0.08, -0.25, 0], ch: [0.24, -0.42, 0.16], hd: [-0.12, 0.1, 0.16], hL: [0.05, 1.36, 0.56], sh: [0.3, 0.17, 0.94], eL: [1, 0.35, -0.1], hR: [-0.58, 0.96, -0.22], wR: [-0.76, 0.5, -0.3], eR: [-0.6, 0.45, -0.6], face: [1, 0, 0, 0, 0] }, P);
export const BREATH = K({ pel: [0, 0.65, -0.07], pr: [0.02, -0.28, 0], ch: [0.04, -0.5, 0.2], hd: [-0.2, 0.1, 0.2], sh: [0.32, 0.24, 0.92], hR: [-0.56, 1.04, -0.28], wR: [-0.74, 0.6, -0.25] }, AIM);
export const PUFF = K({ pel: [0, 0.57, 0.1], pr: [0.16, -0.15, 0], ch: [0.56, -0.25, 0.12], hd: [0.02, 0.06, 0.12], sh: [0.26, 0.4, 0.88], hR: [-0.58, 0.86, -0.3], wR: [-0.72, 0.15, -0.65] }, AIM);
export const DROPPED = K({ pel: [0, 0.6, 0.02], ch: [0.44, -0.25, 0], hL: [0.36, 1.08, 0.42], sh: [0.5, 0.78, 0.36], hR: [-0.54, 0.86, -0.06], wR: [-0.75, 0.2, 0.3] }, P);
/** The pipe laid across him, a dart found at his belt, and fed in. */
export const FIND = K({ pel: [0, 0.68, -0.02], pr: [0.1, -0.1, 0], ch: [0.4, -0.05, 0], hd: [0.42, 0.1, 0], hL: [0.24, 1.02, 0.4], sh: [0.92, 0.36, 0.1], eL: [1, 0, -0.2], hR: [-0.2, 0.76, 0.14], wR: [-0.75, -0.55, -0.25], eR: [-1, 0.3, -0.1] }, P);
export const FEED = K({ hR: [-0.06, 0.98, 0.36], wR: [-0.85, -0.25, 0.3], eR: [-1, 0.2, 0], hd: [0.5, 0.15, 0] }, FIND);

export const VEIL: Cast = {
  coil: K({ pel: [0, 0.72, 0], ch: [0.1, -0.3, 0], hR: [-0.5, 1.5, 0.12], wR: [-0.5, 0.85, 0.1], eR: [-0.9, -0.1, -0.2], hL: [0.46, 1.2, 0.26], sh: [0.7, 0.6, 0.2] }, G),
  go: K({ pel: [0, 0.38, 0], pr: [0.4, 0, 0], ch: [1.05, 0.1, 0], hd: [0.4, 0, 0], hR: [-0.34, 0.24, 0.46], wR: [-0.9, 0.15, 0.4], eR: [-0.9, 0.5, 0], hL: [-0.02, 0.84, 0.56], sh: [-0.85, 0.35, 0.3], eL: [0.95, 0.3, 0], fL: [0.24, 0, 0.26, 0.1, 0.35], fR: [-0.24, 0, -0.22, 0.6, -0.6] }, G),
  after: K({ pel: [0, 0.4, -0.04], pr: [0.4, 0.2, 0], ch: [1.0, 0.35, 0], hd: [0.5, 0.2, 0], hR: [0.06, 0.6, 0.42], wR: [0.9, 0.1, 0.3], eR: [-0.95, 0.4, 0], hL: [-0.08, 0.86, 0.5], sh: [-0.9, 0.3, 0.2], eL: [0.95, 0.3, 0], fL: [0.22, 0, 0.22, 0.1, 0.35], fR: [-0.22, 0, -0.22, 0.6, -0.6] }, G),
};
export const FAN: Cast = {
  coil: K({ pel: [0, 0.56, -0.1], pr: [0.2, 0, 0], ch: [0.6, 0, 0], hd: [0.05, 0, 0], hR: [0.22, 1.0, 0.34], wR: [0.96, 0.2, -0.1], eR: [-0.9, 0, 0.4], hL: [-0.22, 0.92, 0.38], sh: [-0.96, 0.2, -0.1], eL: [0.9, 0, 0.4] }, G),
  go: K({ pel: [0, 0.66, 0.16], pr: [0, 0, 0], ch: [0.12, 0, 0], hd: [-0.08, 0, 0], hR: [-0.72, 1.26, 0.28], wR: [-0.85, 0.4, 0.35], eR: [-0.7, -0.4, -0.4], hL: [0.72, 1.26, 0.28], sh: [0.85, 0.4, 0.35], eL: [0.7, -0.4, -0.4], fL: [0.24, 0, 0.46, 0, 0.2], fR: [-0.25, 0.01, -0.3, 0.4, -0.6] }, G),
  after: K({ pel: [0, 0.62, 0.12], ch: [0.32, 0, 0], hR: [-0.7, 1.06, 0.1], wR: [-0.85, 0.3, 0.2], hL: [0.7, 1.06, 0.1], sh: [0.85, 0.3, 0.2], fL: [0.24, 0, 0.46, 0, 0.2], fR: [-0.25, 0.01, -0.3, 0.4, -0.6] }, G),
};
export const LOB: Cast = {
  coil: K({ pel: [0.04, 0.52, -0.1], pr: [0.2, 0.5, 0], ch: [0.66, 0.85, -0.08], hd: [0, 0, 0], hL: [0.5, 0.62, -0.3], sh: [0.6, -0.5, -0.6], eL: [0.6, 0.6, -0.4], hR: [-0.36, 0.98, 0.44], wR: [-0.8, 0.4, 0.3] }, G),
  go: K({ pel: [0, 0.78, 0.18], pr: [-0.02, -0.2, 0], ch: [-0.04, -0.4, 0.06], hd: [-0.2, 0, 0], hL: [0.38, 1.7, 0.42], sh: [0.6, 0.4, 0.65], eL: [0.9, -0.2, -0.2], hR: [-0.58, 0.96, -0.12], wR: [-0.8, 0.2, -0.3], fL: [0.2, 0, 0.4, 0, 0.1], fR: [-0.22, 0, -0.18, 0.7, -0.4] }, G),
  after: K({ pel: [0, 0.7, 0.14], ch: [0.12, -0.35, 0.03], hL: [0.46, 1.42, 0.5], sh: [0.7, 0.2, 0.6], eL: [0.9, 0, -0.2], hR: [-0.58, 0.94, -0.06], wR: [-0.8, 0.3, 0], fL: [0.2, 0, 0.4, 0, 0.1], fR: [-0.22, 0, -0.18, 0.5, -0.4] }, G),
};
/** Into the dark: folded to nothing. And out of it, low, the blade going up. */
export const SINK = K({ pel: [0, 0.4, 0], pr: [0.3, 0, 0], ch: [1.0, 0, 0], hd: [0.7, 0, 0], hR: [0.04, 0.74, 0.44], wR: [0.7, 0.6, 0.1], eR: [-0.95, 0.4, 0], hL: [-0.04, 0.8, 0.46], sh: [-0.7, 0.6, 0.1], eL: [0.95, 0.4, 0], fL: [0.16, 0, 0.12, 0, 0.3], fR: [-0.16, 0, -0.12, 0.2, -0.5] }, G);
export const RISE = K({ pel: [0, 0.6, 0.04], pr: [0.12, -0.3, 0], ch: [0.3, -0.6, 0.06], hd: [0.05, 0, 0], hR: [-0.5, 1.56, -0.02], wR: [-0.42, 0.75, 0.5], eR: [-0.9, 0, -0.2], hL: [0.44, 1.02, 0.44], sh: [0.75, 0.4, 0.4] }, G);

/** The long cut: a hand to the hilt at the far hip, still; through it, the arm flung wide; then up, slowly, the blade put away behind him. */
export const STILLNESS = K({ pel: [0, 0.5, -0.1], pr: [0.14, 0.4, 0], ch: [0.62, 0.8, 0], hd: [0.06, 0, 0], hR: [0.26, 0.76, 0.28], wR: [0.86, -0.3, -0.45], eR: [-0.6, 0.6, 0.5], hL: [0.42, 0.72, 0.02], sh: [0.75, -0.3, -0.6], fL: [0.24, 0, -0.34, 0.4, 0.8], fR: [-0.2, 0, 0.38, 0, -0.1] }, G);
export const THROUGH = K({ pel: [0, 0.5, 0.24], pr: [0.3, -0.4, 0], ch: [0.7, -0.85, 0.1], hd: [0, 0, 0], hR: [-0.68, 1.0, 0.0], wR: [-0.9, 0.35, -0.3], eR: [-0.6, 0.2, -0.6], hL: [0.42, 0.8, 0.4], sh: [0.8, 0.1, -0.4], fL: [0.2, 0.02, -0.5, 0.9, 0.4], fR: [-0.18, 0, 0.62, 0, 0] }, G);
export const CLOSED = K({ pel: [0.02, 0.84, 0], pr: [0, 0.1, 0], ch: [0.1, 0.2, 0], hd: [0.42, 0.1, 0], hR: [0.16, 0.98, 0.24], wR: [0.7, -0.35, -0.6], eR: [-0.9, 0.2, 0.2], hL: [0.28, 0.92, 0.06], sh: [0.75, -0.3, -0.6], eL: [1, 0.15, -0.35] }, EASY_R.daggers);
