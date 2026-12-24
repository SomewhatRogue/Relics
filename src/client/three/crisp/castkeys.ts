/**
 * The crisp Mage's spells as key poses. A quick cast is a wind-up, the flick that ends the moment the spell leaves (its end pointing where it
 * goes), and what the arm does after; a different flick for each element (Kyle, 2026-11-29): fire flung down from over the shoulder,
 * frost jabbed from the hip with the palm behind it, storm whipped across him. The staff takes both hands: a wide sweep; held, hauled back
 * over the shoulder (fire), stood up to be driven into the ground (frost), or raised to the sky (storm). `up`: a staff's way, by its
 * crystal. The spellblade and the skills are skillkeys.ts.
 */
import type { Element } from '../../../shared/tuning';
import { K } from './knightkeys';
import { READY_M, up } from './magekeys';
import type { KP } from './pose';
import type { Cut } from './rangerkeys';

/** `coil`, wound up; `go`, the instant it leaves; `after`, the arm run on. */
export interface Cast { coil: KP; go: KP; after: KP }
/** A spell gathered while it is held: how he takes it up, how he has it at the full; then let go, and after. */
export interface Hold { lift: KP; full: KP; go: KP; after: KP }

const W = READY_M.wand, G = READY_M.staff;
const AIM = K({ pel: [0, 0.86, 0.08], pr: [0.02, 0.05, 0], ch: [0.12, 0.12, 0], hd: [0, 0, 0], hR: [-0.35, 1.5, 0.5], wR: [0.02, 0.2, 0.98], eR: [-0.8, -0.6, 0], hL: [0.36, 1.05, 0], eL: [0.7, -0.2, -0.7], fL: [0.13, 0, 0.3, 0, 0.08], fR: [-0.14, 0, -0.18, 0.2, -0.5] }, W);
/** The wand held out along a stream of lightning. */
export const POINT = K({ pel: [0, 0.86, 0.02], hL: [0.3, 1.2, 0.3], eL: [0.8, -0.5, -0.2] }, AIM);
export const FLICKS: Record<Element, Cast> = {
  fire: {
    coil: K({ pel: [-0.02, 0.86, -0.06], pr: [0, -0.4, 0], ch: [-0.1, -0.75, 0.04], hR: [-0.44, 1.68, -0.1], wR: [-0.12, 0.72, -0.68], eR: [-1, 0.1, -0.3], hL: [0.12, 1.34, 0.5], eL: [0.8, -0.6, 0] }, W),
    go: AIM, after: K({ pel: [0, 0.84, 0.1], ch: [0.2, 0.3, 0], hR: [-0.24, 1.14, 0.52], wR: [0.1, -0.5, 0.86], hL: [0.4, 1.02, -0.08] }, AIM),
  },
  frost: {
    coil: K({ pel: [0, 0.8, -0.07], pr: [0.02, -0.5, 0], ch: [0.14, -0.8, 0], hR: [-0.42, 1.04, -0.14], wR: [-0.16, 0.25, 0.95], eR: [-0.7, 0.2, -0.8], hL: [0.14, 1.2, 0.46], eL: [0.8, -0.6, 0] }, W),
    go: K({ pel: [0, 0.82, 0.12], ch: [0.14, 0.05, 0], hR: [-0.34, 1.42, 0.55], wR: [0.02, 0.14, 0.99], hL: [0.02, 1.4, 0.54], eL: [0.8, -0.6, 0] }, AIM),
    after: K({ pel: [0, 0.84, 0.08], hR: [-0.35, 1.38, 0.46], wR: [-0.02, 0.3, 0.95], hL: [0.12, 1.32, 0.46], eL: [0.8, -0.6, 0] }, AIM),
  },
  storm: {
    coil: K({ pr: [0, 0.2, 0], ch: [0.08, 0.5, 0], hR: [0.02, 1.4, 0.36], wR: [0.62, 0.7, -0.3], eR: [-0.8, -0.5, 0.3], hL: [0.34, 1.02, 0.06] }, W),
    go: K({ pr: [0, -0.15, 0], ch: [0.08, -0.25, 0], hR: [-0.42, 1.48, 0.42], wR: [-0.06, 0.18, 0.98], hL: [0.36, 1.12, 0.1] }, AIM), after: POINT,
  },
};
/** The wand held: both arms up over his head and the light swelling between them; then the whole of him behind it. */
export const WAND_HOLD: Hold = {
  lift: K({ pel: [0, 0.85, -0.02], ch: [0.04, -0.25, 0], hR: [-0.4, 1.36, 0.3], wR: [0.3, 0.9, 0.2], hL: [0.3, 1.32, 0.34] }, W),
  full: K({ pel: [0, 0.9, -0.05], pr: [-0.04, -0.12, 0], ch: [-0.18, -0.15, 0], hd: [-0.22, 0, 0], hR: [-0.43, 1.84, 0.12], wR: [0.26, 0.95, 0.06], eR: [-1, 0, 0], hL: [0.42, 1.78, 0.14], eL: [1, 0, 0] }, W),
  go: K({ pel: [0, 0.78, 0.2], pr: [0.06, 0, 0], ch: [0.26, 0, 0], hR: [-0.34, 1.46, 0.66], wR: [0.02, 0.14, 0.99], hL: [0.14, 1.36, 0.62], eL: [0.8, -0.6, 0], fL: [0.14, 0, 0.46, 0, 0.05], fR: [-0.15, 0, -0.26, 0.5, -0.5] }, AIM),
  after: K({ pel: [0, 0.79, 0.16], ch: [0.3, 0.04, 0], hR: [-0.36, 1.3, 0.56], wR: [0.02, -0.1, 0.99], hL: [0.24, 1.2, 0.5], eL: [0.8, -0.6, 0], fL: [0.14, 0, 0.46, 0, 0.05], fR: [-0.15, 0, -0.26, 0.4, -0.5] }, AIM),
};

/**
 * The staff's tap: hauled from behind his right shoulder, over in front of him and down on his left. (Level, it was only a line across
 * his hat from behind; tipped up over, it is a crescent above it.)
 */
export const SWEEP: Cut = {
  coil: K({ pel: [-0.03, 0.82, -0.08], pr: [0, -0.7, 0], ch: [0.02, -1.05, 0.05], hd: [0.05, -0.1, 0], hR: [-0.44, 1.42, -0.08], wR: up(-0.84, 0.36, -0.4), eR: [-0.9, 0, -0.5], hL: [-0.2, 1.1, 0.25], fL: [0.15, 0, 0.2, 0, 0.15], fR: [-0.17, 0, -0.3, 0.1, -0.9] }, G),
  cut: [
    [0.3, K({ pel: [0, 0.82, 0.04], pr: [0, -0.2, 0], ch: [0.06, -0.45, 0.03], hR: [-0.4, 1.5, 0.3], wR: up(-0.72, 0.62, 0.3), eR: [-0.9, -0.3, 0], hL: [-0.1, 1.2, 0.2] }, G)],
    [0.62, K({ pel: [0.02, 0.8, 0.12], pr: [0.04, 0.2, 0], ch: [0.14, 0.2, 0], hR: [-0.16, 1.5, 0.5], wR: up(0.06, 0.66, 0.75), eR: [-0.8, -0.3, 0.2], hL: [0.0, 1.2, 0.2], fR: [-0.15, 0, -0.1, 0.35, -0.5] }, G)],
    [1, K({ pel: [0.03, 0.76, 0.14], pr: [0.05, 0.55, 0], ch: [0.24, 0.8, 0], hR: [0.14, 1.22, 0.46], wR: up(0.88, -0.02, 0.48), eR: [-0.6, -0.4, 0.6], hL: [0.05, 1.1, 0.1], fR: [-0.15, 0, -0.1, 0.45, -0.4] }, G), 1.6],
  ],
  settle: K({ pel: [0.03, 0.77, 0.13], pr: [0.05, 0.6, 0], ch: [0.24, 0.88, 0], hR: [0.18, 1.14, 0.38], wR: up(0.9, -0.2, 0.36), eR: [-0.6, -0.4, 0.6], hL: [0.05, 1.1, 0.1], fR: [-0.15, 0, -0.1, 0.4, -0.4] }, G),
};
const HAUL = K({ pel: [0, 0.84, -0.04], pr: [0, -0.4, 0], ch: [0.02, -0.6, 0], hR: [-0.36, 1.44, 0.2], wR: up(-0.22, 0.97, -0.02), hL: [-0.18, 1.1, 0.3] }, G);
export const STAFF_HOLDS: Record<Element, Hold> = {
  // Hauled back over his right shoulder and thrown, both hands, like a great stone off a pole.
  fire: {
    lift: HAUL,
    full: K({ pel: [-0.04, 0.8, -0.14], pr: [-0.02, -0.65, 0], ch: [-0.2, -0.95, 0.08], hd: [-0.04, -0.05, 0], hR: [-0.42, 1.66, -0.02], wR: up(-0.2, 0.84, -0.5), eR: [-1, 0.1, -0.3], hL: [-0.24, 1.3, 0.26], fL: [0.15, 0, 0.26, 0, 0.1], fR: [-0.18, 0, -0.38, 0.05, -0.9] }, G),
    go: K({ pel: [0, 0.8, 0.16], pr: [0.06, 0, 0], ch: [0.24, 0.02, 0], hd: [0, 0, 0], hR: [-0.3, 1.48, 0.52], wR: up(0.02, 0.42, 0.9), eR: [-0.9, -0.4, 0.1], hL: [0.02, 1.15, 0.2], fL: [0.15, 0, 0.44, 0, 0.05], fR: [-0.17, 0, -0.24, 0.45, -0.5] }, G),
    after: K({ pel: [0, 0.74, 0.22], pr: [0.12, 0.1, 0], ch: [0.46, 0.14, 0], hd: [-0.12, 0, 0], hR: [-0.34, 1.16, 0.6], wR: up(-0.02, 0.1, 0.99), eR: [-0.9, -0.2, 0.1], hL: [-0.05, 1.05, 0.3], fL: [0.15, 0, 0.44, 0, 0.05], fR: [-0.17, 0, -0.24, 0.6, -0.5] }, G),
  },
  // Stood upright and lifted; driven down, and the ice comes up round him.
  frost: {
    lift: K({ pel: [0, 0.88, 0], hR: [-0.24, 1.4, 0.34], wR: up(-0.06, 1, 0.04), hL: [-0.2, 1.1, 0.34] }, G),
    full: K({ pel: [0, 0.93, -0.02], pr: [-0.04, -0.1, 0], ch: [-0.14, -0.12, 0], hd: [-0.16, 0, 0], hR: [-0.28, 1.72, 0.3], wR: up(-0.04, 1, 0.02), eR: [-1, 0, 0], hL: [-0.2, 1.5, 0.3], eL: [1, 0, 0.1], fL: [0.12, 0, 0.12, 0.35, 0.2], fR: [-0.12, 0, -0.08, 0.35, -0.4] }, G),
    go: K({ pel: [0, 0.64, 0], pr: [0.12, -0.05, 0], ch: [0.34, -0.05, 0], hd: [0.1, 0, 0], hR: [-0.24, 1.14, 0.36], wR: up(-0.05, 1, 0.03), eR: [-1, 0, -0.1], hL: [-0.2, 0.9, 0.36], eL: [1, 0, 0], fL: [0.2, 0, 0.2, 0, 0.4], fR: [-0.21, 0, -0.16, 0.1, -0.7] }, G),
    after: K({ pel: [0, 0.68, 0], pr: [0.1, -0.05, 0], ch: [0.28, -0.05, 0], hd: [-0.05, 0, 0], hR: [-0.24, 1.15, 0.36], wR: up(-0.05, 1, 0.03), eR: [-1, 0, -0.1], hL: [-0.2, 0.9, 0.36], eL: [1, 0, 0], fL: [0.2, 0, 0.2, 0, 0.4], fR: [-0.21, 0, -0.16, 0.1, -0.7] }, G),
  },
  // Up at the sky, all his length; then brought down at the one he means.
  storm: {
    lift: HAUL,
    full: K({ pel: [0, 0.93, -0.04], pr: [-0.06, -0.15, 0], ch: [-0.2, -0.2, 0], hd: [-0.3, 0, 0], hR: [-0.38, 1.82, 0.12], wR: up(-0.1, 0.99, 0.06), eR: [-1, 0, 0], hL: [0.44, 1.5, 0.24], eL: [0.8, -0.5, 0], face: [0, 0, 0, 0, 0], fL: [0.13, 0, 0.2, 0, 0.1], fR: [-0.14, 0, -0.18, 0.3, -0.6] }, G),
    go: K({ pel: [0, 0.8, 0.14], ch: [0.26, 0.05, 0], hd: [0, 0, 0], hR: [-0.32, 1.42, 0.5], wR: up(0.04, 0.3, 0.95), eR: [-0.9, -0.4, 0], hL: [0.42, 1.2, 0.2], eL: [0.8, -0.3, -0.4], face: [0, 0, 0, 0, 0], fL: [0.14, 0, 0.4, 0, 0.05], fR: [-0.16, 0, -0.22, 0.4, -0.5] }, G),
    after: K({ pel: [0, 0.81, 0.12], ch: [0.24, 0.05, 0], hR: [-0.33, 1.38, 0.46], wR: up(0.04, 0.22, 0.97), eR: [-0.9, -0.4, 0], hL: [0.42, 1.12, 0.14], eL: [0.8, -0.3, -0.4], face: [0, 0, 0, 0, 0], fL: [0.14, 0, 0.4, 0, 0.05], fR: [-0.16, 0, -0.22, 0.35, -0.5] }, G),
  },
};
