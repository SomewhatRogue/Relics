/**
 * The crisp Warrior's key poses with the spear and shield (Kyle, 2026-11-16: "same as sword and shield but it's spear and
 * shield"): the shield as the sword's, the spear one-handed at its balance. At rest the shaft stands up against the right
 * shoulder; on guard it lies level at the hip beside the shield's rim. 1, from the hip past the rim; 2, from the shoulder
 * over it; 3, a full lunge behind the point; each driven from the back foot and snapped back. Held, drawn back over the
 * shoulder, then thrown on its chain. The room walks him on through each wind-up (0.26, 0.26 and 0.6 of his own units).
 */
import { BASE, K, up, type Blow } from './knightkeys';
import type { KP } from './pose';

const G = K({ hR: [-0.42, 1.0, 0.02], wR: [0.16, 0.14, 0.97], hL: [0.2, 1.12, 0.38], eR: [-0.6, 0, -0.9] }, BASE);
export const SPEAR_GUARD = up(G);
/** At ease and walking: the shaft up against the front of the right shoulder, the shield easy at his side. */
export const SPEAR_EASE = up(K({ pel: [0.03, 0.87, 0], pr: [0, -0.12, 0.03], ch: [0.04, -0.2, -0.02], hd: [0.05, 0.05, 0], hR: [-0.37, 1.02, 0.27], wR: [-0.03, 0.93, -0.32], eR: [-0.75, -0.2, -0.7], hL: [0.36, 1.02, 0.2], sh: [0.45, 0.08, 0.9], fL: [0.15, 0, 0.13, 0, 0.3], fR: [-0.18, 0, -0.1, 0, -0.55] }, G));
/** Running, it slopes back on the shoulder, the shield up in front. */
export const spearRun = (s: number, two: number): Partial<KP> => ({ hR: [-0.38, 1.06 + two * 0.03, 0.4 - s * 0.05], wR: [-0.08, 0.8 + two * 0.02, -0.58 + s * 0.04], eR: [-0.8, -0.3, -0.5] });

const OUT = { hL: [0.38, 1.06, 0.2], sh: [0.72, 0.1, 0.68] };
const C1 = K({ pel: [-0.02, 0.77, -0.16], pr: [0, -0.7, 0], ch: [0.04, -1.05, 0.03], hR: [-0.38, 1.04, -0.36], wR: [0.2, 0.08, 0.97], eR: [-0.7, 0.2, -0.7], hL: [0.18, 1.12, 0.42], fL: [0.17, 0, 0.26, 0, 0.12], fR: [-0.2, 0, -0.42, 0.2, -0.7] }, G);
const S1a = K({ pel: [0, 0.76, 0.04], pr: [0, -0.2, 0], ch: [0.14, -0.35, 0], hR: [-0.34, 1.12, 0.3], wR: [0.14, 0.04, 1], hL: [0.28, 1.1, 0.34], sh: [0.5, 0.1, 0.85], fL: [0.17, 0.05, 0.42, -0.1, 0.1] }, C1);
const S1b = K({ pel: [0.01, 0.73, 0.2], pr: [0.04, 0.2, 0], ch: [0.26, 0.35, 0], hd: [0.04, 0.02, 0], hR: [-0.18, 1.16, 0.84], wR: [0.09, 0.0, 1], eR: [-0.6, -0.7, 0], ...OUT, fL: [0.17, 0, 0.5, 0, 0.08], fR: [-0.2, 0, -0.38, 0.5, -0.5] }, C1);
const C2 = K({ pel: [-0.02, 0.79, -0.12], pr: [0, -0.6, 0], ch: [-0.04, -1.0, 0.05], hR: [-0.4, 1.5, -0.26], wR: [0.2, -0.08, 0.97], eR: [-0.9, -0.4, -0.3], hL: [0.2, 1.1, 0.44], fL: [0.17, 0, 0.24, 0, 0.12], fR: [-0.2, 0, -0.34, 0.25, -0.7] }, G);
const S2a = K({ pel: [0, 0.79, 0.06], pr: [0, -0.15, 0], ch: [0.1, -0.3, 0], hR: [-0.34, 1.52, 0.36], wR: [0.14, -0.08, 1], hL: [0.28, 1.06, 0.34], sh: [0.5, 0.1, 0.85], fL: [0.17, 0.05, 0.4, -0.1, 0.1] }, C2);
const S2b = K({ pel: [0.01, 0.75, 0.2], pr: [0.05, 0.25, 0], ch: [0.3, 0.4, -0.03], hd: [0.04, 0.02, 0], hR: [-0.18, 1.38, 0.82], wR: [0.09, -0.12, 1], eR: [-0.9, 0.1, 0], hL: [0.38, 0.98, 0.2], sh: [0.72, 0.1, 0.68], fL: [0.17, 0, 0.48, 0, 0.08], fR: [-0.2, 0, -0.32, 0.55, -0.5] }, C2);
const C3 = K({ pel: [-0.03, 0.69, -0.22], pr: [0.04, -0.85, 0], ch: [0.1, -1.25, 0.04], hR: [-0.34, 1.0, -0.5], wR: [0.18, 0.1, 0.98], eR: [-0.6, 0.4, -0.7], hL: [0.16, 1.12, 0.42], fL: [0.17, 0.05, 0.24, -0.2, 0.12], fR: [-0.21, 0, -0.38, 0.1, -0.8] }, G);
const S3a = K({ pel: [0, 0.68, 0.12], pr: [0.05, -0.2, 0], ch: [0.24, -0.4, 0], hR: [-0.32, 1.08, 0.38], wR: [0.13, 0.05, 1], hL: [0.3, 1.04, 0.42], sh: [0.5, 0.1, 0.85], fL: [0.17, 0.12, 0.66, -0.25, 0.08], fR: [-0.21, 0, -0.4, 0.5, -0.6] }, C3);
const S3b = K({ pel: [0.02, 0.57, 0.42], pr: [0.14, 0.3, 0], ch: [0.44, 0.5, 0], hd: [-0.02, 0.02, 0], hR: [-0.14, 1.04, 1.14], wR: [0.06, 0.02, 1], eR: [-0.6, -0.7, 0], hL: [0.46, 0.92, 0.26], sh: [0.9, 0.1, 0.4], fL: [0.17, 0, 0.98, 0, 0.05], fR: [-0.21, 0.02, -0.38, 0.85, -0.45] }, C3);

/** Held: drawn back over the shoulder in an open hand, the shield pointing the way. */
const H = K({ pel: [-0.02, 0.79, -0.14], pr: [0, -0.6, 0], ch: [-0.1, -1.0, 0.06], hd: [0.08, -0.05, 0], hR: [-0.4, 1.66, -0.24], wR: [0.18, 0.02, 0.98], eR: [-1, 0.1, -0.2], hL: [0.18, 1.24, 0.46], fL: [0.17, 0, 0.3, 0, 0.1], fR: [-0.21, 0, -0.4, 0.2, -0.75] }, G);
export const SPEAR_HOLD = up(H);
const T = K({ pel: [0, 0.74, 0.18], pr: [0.05, 0.3, 0], ch: [0.36, 0.55, -0.04], hR: [-0.14, 1.36, 0.76], wR: [0.06, -0.14, 1], eR: [-0.9, 0, 0], hL: [0.42, 1.0, 0.1], sh: [0.85, 0.1, 0.5], fL: [0.17, 0, 0.42, 0, 0.08], fR: [-0.2, 0.02, -0.3, 0.7, -0.5] }, H);

const of = (coil: KP, over: Partial<KP>, a: KP, b: KP, back: Partial<KP>, by: number): Blow => ({ coil: up(coil), over: up(K(over, coil)), cut: [[0.4, up(a)], [0.8, up(b), 2], [1, up(b)]], settle: up(K(back, b)), by });
export const SPEAR_BLOWS: Blow[] = [
  of(C1, { hR: [-0.38, 1.03, -0.42] }, S1a, S1b, { pel: [0, 0.77, 0.12], ch: [0.12, -0.35, 0], hR: [-0.4, 1.04, 0.06], wR: [0.16, 0.1, 0.98], eR: G.eR, hL: [0.28, 1.1, 0.34], sh: [0.45, 0.1, 0.9] }, 0.4),
  of(C2, { hR: [-0.41, 1.51, -0.32] }, S2a, S2b, { pel: [0, 0.79, 0.12], ch: [0.08, -0.4, 0], hR: [-0.42, 1.34, 0.06], wR: [0.18, 0.02, 0.98], hL: [0.28, 1.08, 0.34], sh: [0.45, 0.1, 0.9] }, 0.4),
  of(C3, { pel: [-0.03, 0.67, -0.26], hR: [-0.34, 1.0, -0.56] }, S3a, S3b, { pel: [0.01, 0.62, 0.36], ch: [0.28, 0.0, 0], hR: [-0.36, 1.0, 0.44], wR: [0.12, 0.08, 1], hL: [0.34, 1.0, 0.4], sh: [0.5, 0.1, 0.85] }, 0.4),
];
export const SPEAR_HEAVY: Blow = of(H, { hR: [-0.4, 1.68, -0.32] }, K({ hR: [-0.32, 1.66, 0.3], ch: [0.1, -0.2, 0], pel: [0, 0.78, 0.04], pr: [0, -0.1, 0] }, H), T, { pel: [0, 0.73, 0.2] }, 0.4);
