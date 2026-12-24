/**
 * The crisp Warrior's key poses with the sword and shield, from the mock (docs/mocks/hd-figures/knight.ts): the guard, at
 * ease, and the three blows, each a wind-up, a cut in three frames and a follow-through. In the mock he stood on one spot
 * for the whole combo; the room walks him on through each wind-up (sim/hero.ts), so the second and third blows are set
 * back by what it has already moved him: his feet stay where he put them and the step is not taken twice.
 */
import type { KP, Key } from './pose';

/** His legs are this much longer than the mock's: hips and hands ride that much higher in every key here. */
export const TALL = 0.03;
export const up = (p: KP, z = 0): KP => ({ ...p, ...Object.fromEntries((['pel', 'hR', 'hL', 'fL', 'fR'] as const).map((k) => [k, p[k].map((v, i) => (i === 2 ? v - z : i === 1 && k[0] !== 'f' ? v + TALL : v))])) });

export const BASE: KP = {
  pel: [0, 0.83, -0.02], pr: [0.04, -0.3, 0], ch: [0.1, -0.5, 0.02], hd: [0.02, -0.08, 0],
  hR: [-0.44, 1.0, 0.1], wR: [-0.34, 0.86, 0.36], hL: [0.24, 1.1, 0.36], sh: [0.22, 0.1, 1],
  fL: [0.17, 0, 0.26, 0, 0.12], fR: [-0.2, 0, -0.27, 0, -0.75], eR: [-0.7, -0.4, -0.7], eL: [0.8, -0.7, 0], face: [0, 0, 0, 0, 0],
};
export const K = (o: Partial<KP>, b: KP = BASE): KP => ({ ...b, ...o });
export const GUARD = up(BASE);
/** At ease, and at a walk: the blade laid back on the right shoulder, point up and behind (Kyle's call: never hanging or grounded). */
const SHOULDERED = K({ pel: [0.03, 0.87, 0], pr: [0, -0.12, 0.03], ch: [0.04, -0.22, -0.02], hd: [0.05, 0.05, 0], hR: [-0.34, 1.1, 0.27], wR: [-0.1, 0.78, -0.62], eR: [-0.75, -0.7, -0.1], hL: [0.36, 1.02, 0.2], sh: [0.45, 0.08, 0.9], fL: [0.15, 0, 0.13, 0, 0.3], fR: [-0.18, 0, -0.1, 0, -0.55] });
export const EASE = up(SHOULDERED);
/** At ease with them put away: the left hand on the pommel at his hip, the right hanging. */
export const EMPTY = up(K({ hR: [-0.37, 0.88, 0.1], eR: [-0.6, 0.05, -0.8], hL: [0.3, 1.0, 0.13], eL: [0.8, -0.1, -0.7], ch: [0.03, -0.14, -0.02], pr: [0, -0.08, 0.03] }, SHOULDERED));

const C1 = K({ pel: [-0.03, 0.77, -0.14], pr: [0, -0.7, 0], ch: [-0.06, -1.05, 0.06], hd: [0.05, -0.15, 0], hR: [-0.38, 1.58, -0.22], wR: [-0.15, 0.5, -0.9], hL: [0.2, 1.1, 0.42], eR: [-0.9, -0.1, -0.6], fL: [0.17, 0, 0.26, 0, 0.12], fR: [-0.2, 0, -0.42, 0.35, -0.6] });
const S1a = K({ pel: [0, 0.76, 0.1], pr: [0, -0.1, 0], ch: [0.14, -0.2, 0], hR: [-0.26, 1.52, 0.4], wR: [-0.5, 0.75, 0.5], hL: [0.36, 1.0, 0.2], sh: [0.7, 0.1, 0.7], fR: [-0.18, 0.09, 0.12, 0.1, -0.2], fL: [0.17, 0, 0.2, 0, 0.12] });
const S1b = K({ pel: [0.02, 0.72, 0.24], pr: [0.05, 0.35, 0], ch: [0.32, 0.5, -0.04], hd: [0.06, 0.12, 0], hR: [0.1, 1.05, 0.72], wR: [0.35, -0.22, 0.92], hL: [0.46, 0.98, 0.0], sh: [0.95, 0.1, 0.35], fR: [-0.16, 0, 0.46, 0, -0.05], fL: [0.18, 0.02, -0.12, 0.5, 0.35], eR: [-0.7, -0.3, 0.2] });
const S1c = K({ pel: [0.03, 0.7, 0.25], pr: [0.05, 0.55, 0], ch: [0.36, 0.85, -0.05], hd: [0.02, 0.16, 0], hR: [0.36, 0.78, 0.5], wR: [0.84, -0.5, -0.1], hL: [0.42, 1.0, -0.14], sh: [1, 0.1, 0], fR: [-0.16, 0, 0.46, 0, -0.05], fL: [0.18, 0.03, -0.14, 0.6, 0.35], eR: [-0.5, -0.2, 0.7] });
const C2 = K({ pel: [0.02, 0.72, 0.18], pr: [0, 0.6, 0], ch: [0.2, 1.05, -0.05], hR: [0.3, 1.08, 0.3], wR: [0.72, 0.05, -0.7], hL: [0.4, 1.1, -0.12], sh: [1, 0.1, 0.1], fR: S1b.fR, fL: S1b.fL, eR: [-0.4, 0.1, 0.8] });
const S2a = K({ pel: [0, 0.76, 0.3], pr: [0, 0.1, 0], ch: [0.12, 0.35, 0], hR: [0.0, 1.22, 0.62], wR: [0.6, 0.1, 0.8], hL: [0.4, 1.06, 0.06], sh: [0.8, 0.1, 0.6], fR: [-0.18, 0, 0.42, 0, -0.1], fL: [0.18, 0.1, 0.25, 0.1, 0.2], eR: [-0.7, -0.4, 0.1] });
const S2b = K({ pel: [-0.02, 0.77, 0.38], pr: [0, -0.3, 0], ch: [0.06, -0.35, 0.05], hR: [-0.38, 1.38, 0.52], wR: [-0.55, 0.3, 0.78], hL: [0.3, 1.05, 0.44], sh: [0.4, 0.1, 0.9], fR: [-0.2, 0, 0.24, 0.35, -0.5], fL: [0.17, 0, 0.62, 0, 0.1] });
const S2c = K({ pel: [-0.04, 0.78, 0.38], pr: [0, -0.5, 0], ch: [-0.02, -0.75, 0.08], hR: [-0.56, 1.5, 0.2], wR: [-0.75, 0.62, -0.25], hL: [0.24, 1.05, 0.62], sh: [0.3, 0.1, 1], fR: [-0.2, 0, 0.18, 0.3, -0.6], fL: [0.17, 0, 0.64, 0, 0.1] });
const C3 = K({ pel: [0, 0.9, 0.3], pr: [-0.12, -0.25, 0], ch: [-0.26, -0.3, 0], hd: [0.16, -0.05, 0], hR: [-0.13, 1.93, 0.1], wR: [0.1, 0.3, -0.95], hL: [0.14, 1.5, 0.62], sh: [0.25, 0.5, 0.85], fR: [-0.18, 0, 0.12, 0.6, -0.4], fL: [0.17, 0.1, 0.72, -0.25, 0.05], eR: [-0.9, 0.2, 0.3] });
const S3a = K({ pel: [0, 0.82, 0.55], pr: [0.05, 0, 0], ch: [0.18, 0, 0], hR: [-0.1, 1.72, 0.92], wR: [-0.05, 0.72, 0.7], hL: [0.42, 1.15, 0.6], sh: [0.8, 0.1, 0.6], fR: [-0.18, 0.02, 0.1, 0.7, -0.4], fL: [0.17, 0.06, 0.98, -0.1, 0.05], eR: [-0.9, 0.0, 0.2] });
const S3b = K({ pel: [0, 0.6, 0.64], pr: [0.25, 0.15, 0], ch: [0.62, 0.25, 0], hd: [0.1, 0.05, 0], hR: [-0.02, 0.98, 1.16], wR: [0.05, -0.42, 0.9], hL: [0.5, 0.95, 0.42], sh: [0.95, 0.1, 0.3], fR: [-0.2, 0.02, 0.06, 0.85, -0.45], fL: [0.17, 0, 1.06, 0, 0.05], eR: [-0.8, 0.2, 0.0] });
const S3c = K({ pel: [0, 0.55, 0.64], pr: [0.3, 0.2, 0], ch: [0.72, 0.3, 0], hd: [0.0, 0.05, 0], hR: [0.0, 0.72, 1.08], wR: [0.08, -0.56, 0.82], hL: [0.52, 0.88, 0.36], sh: [0.98, 0.1, 0.2], fR: [-0.2, 0.02, 0.05, 0.9, -0.45], fL: [0.17, 0, 1.06, 0, 0.05], eR: [-0.8, 0.2, 0.0] });

/** A blow: the wind-up and how far past it he winds while he waits, the strike's frames (each at its share of the active time), and where it settles, by when in the recovery. */
export interface Blow { coil: KP; over: KP; cut: Key[]; settle: KP; by?: number }
/** (Each pose set back by `z`: what the room has already moved him.) */
const blow = (z: number, coil: KP, over: Partial<KP>, a: KP, b: KP, c: KP, settle: Partial<KP>): Blow => ({ coil: up(coil, z), over: up(K(over, coil), z), cut: [[0.26, up(a, z)], [0.55, up(b, z)], [1, up(c, z), 2]], settle: up(K(settle, c), z) });
export const BLOWS: Blow[] = [
  blow(0, C1, { hR: [-0.36, 1.6, -0.27], pel: [-0.03, 0.75, -0.16] }, S1a, S1b, S1c, { pel: [0.03, 0.69, 0.27] }),
  blow(0.3, C2, { hR: [0.31, 1.07, 0.24], pel: [0.02, 0.71, 0.16] }, S2a, S2b, S2c, { pel: [-0.04, 0.76, 0.4] }),
  blow(0.38, C3, { hR: [-0.13, 1.95, 0.04], pel: [0, 0.92, 0.31] }, S3a, S3b, S3c, { pel: [0, 0.57, 0.63] }),
];
