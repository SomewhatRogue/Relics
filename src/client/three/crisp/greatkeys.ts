/**
 * The crisp Warrior's key poses with the greatsword (docs/design/crisp-figures.md), cut the longsword's way as today's are
 * (knightpose3d.ts): at rest the blade up on his shoulder; on guard both hands by the right shoulder (Vom Tag); 1, from
 * behind the shoulder over the head and down across to the left on a passing step (Zornhau); 2, from the
 * left low across in front of him and up to finish high on the right (Unterhau); held, raised overhead, then straight down the middle into the ground.
 * The hips go first and the blade last. The left hand is only said roughly: twohand.ts puts it on the grip. The room
 * walks him on through each wind-up (0.39, 0.52 and 0.78 of his own units), so his feet are written set back by that.
 */
import { BASE, K, up, type Blow } from './knightkeys';
import type { KP } from './pose';

const G = K({ pel: [-0.02, 0.8, -0.03], pr: [0.03, -0.4, 0], ch: [0.06, -0.6, 0.02], hd: [0.02, -0.05, 0], hR: [-0.27, 1.34, 0.24], wR: [-0.14, 0.9, -0.4], hL: [-0.22, 1.1, 0.36], eR: [-0.9, -0.35, -0.4], eL: [0.6, -0.8, 0.2], fL: [0.19, 0, 0.3, 0, 0.12], fR: [-0.23, 0, -0.29, 0, -0.75] }, BASE);
export const GREAT_GUARD = up(G);
/** At ease and walking: the flat of it on the right shoulder, point up and back, both hands at his chest (Kyle, 2026-11-29: never on the back). */
export const GREAT_EASE = up(K({ pel: [0.03, 0.87, 0], pr: [0, -0.16, 0.03], ch: [0.03, -0.34, -0.03], hd: [0.05, 0.16, 0], hR: [-0.15, 1.17, 0.3], wR: [-0.36, 0.74, -0.57], hL: [-0.05, 1.0, 0.42], eR: [-0.9, -0.5, 0], eL: [0.7, -0.7, 0.1], fL: [0.16, 0, 0.13, 0, 0.3], fR: [-0.18, 0, -0.1, 0, -0.55] }, G));
/** Running, it stays there: the shoulders low under it, the arms only giving with the step. */
export const greatRun = (s: number, two: number): Partial<KP> => ({
  ch: [0.36 + two * 0.03, -0.36 - s * 0.14, 0], hR: [-0.16, 1.16 + two * 0.035, 0.44 - s * 0.03], wR: [-0.34, 0.76 + two * 0.03, -0.56], hL: [-0.06, 0.98 + two * 0.035, 0.55], eR: [-0.9, -0.5, -0.1], eL: [0.8, -0.6, 0],
});

const C1 = K({ pel: [-0.05, 0.78, -0.16], pr: [0, -0.8, 0.04], ch: [-0.08, -1.15, 0.08], hd: [0.06, -0.1, 0], hR: [-0.36, 1.5, -0.1], wR: [0.0, 0.1, -1], hL: [-0.35, 1.5, 0.12], eR: [-1, -0.2, -0.3], eL: [0.4, -0.9, 0.3], fL: [0.19, 0, 0.3, 0, 0.12], fR: [-0.24, 0, -0.44, 0.3, -0.8] }, G);
const S1a = K({ pel: [0, 0.8, 0.02], pr: [0, -0.15, 0], ch: [-0.02, -0.5, 0.03], hR: [-0.24, 1.68, 0.18], wR: [-0.5, 0.62, -0.6], eR: [-1, 0, 0], fL: [0.19, 0, 0.28, 0, 0.12], fR: [-0.2, 0.1, -0.05, 0.3, -0.4] }, C1);
const S1b = K({ pel: [0.02, 0.75, 0.16], pr: [0.05, 0.25, 0], ch: [0.18, 0.05, 0], hR: [-0.16, 1.6, 0.52], wR: [-0.22, 0.86, 0.48], eR: [-0.9, -0.2, 0.2], fL: [0.19, 0, 0.1, 0.1, 0.2], fR: [-0.17, 0.06, 0.36, -0.1, -0.1] }, C1);
const S1c = K({ pel: [0.03, 0.68, 0.27], pr: [0.1, 0.5, 0], ch: [0.36, 0.5, -0.04], hd: [0.06, 0.1, 0], hR: [0.04, 1.06, 0.72], wR: [0.25, -0.2, 1], eR: [-0.8, -0.3, 0.2], fL: [0.19, 0.02, -0.16, 0.55, 0.35], fR: [-0.17, 0, 0.52, 0, -0.05] }, C1);
const S1d = K({ pel: [0.05, 0.64, 0.28], pr: [0.12, 0.8, 0], ch: [0.4, 1.05, -0.08], hd: [0.02, 0.3, 0], hR: [0.3, 0.86, 0.4], wR: [0.86, -0.36, 0.32], eR: [-0.3, -0.3, 0.9], eL: [0.9, -0.2, -0.5], fL: [0.19, 0.03, -0.18, 0.65, 0.4], fR: [-0.17, 0, 0.52, 0, -0.05] }, C1);

const C2 = K({ pel: [0.04, 0.7, -0.2], pr: [0.06, 0.8, -0.03], ch: [0.24, 1.2, -0.08], hd: [0.04, 0.12, 0], hR: [0.2, 0.98, 0.02], wR: [0.72, 0.14, -0.68], hL: [0.08, 1.0, 0.16], eR: [-0.3, -0.3, 0.9], eL: [0.9, -0.2, -0.5], fL: [0.2, 0.02, -0.62, 0.5, 0.5], fR: [-0.18, 0, 0.04, 0, -0.1] }, G);
const S2a = K({ pel: [0.02, 0.7, 0], pr: [0.04, 0.15, 0], ch: [0.24, 0.55, 0], hR: [0.24, 0.88, 0.4], wR: [0.92, -0.32, 0.25], eR: [-0.6, -0.4, 0.5], fL: [0.18, 0.1, -0.15, 0.3, 0.3] }, C2);
const S2b = K({ pel: [0, 0.76, 0.16], pr: [0, -0.3, 0], ch: [0.12, -0.1, 0.04], hR: [-0.06, 1.04, 0.68], wR: [-0.05, -0.36, 1], eR: [-0.8, -0.3, 0], eL: [0.8, -0.6, 0.1], fL: [0.18, 0.05, 0.4, -0.15, 0.15], fR: [-0.2, 0, 0.0, 0.15, -0.4] }, C2);
const S2c = K({ pel: [-0.03, 0.8, 0.24], pr: [-0.02, -0.65, 0], ch: [-0.02, -0.75, 0.1], hd: [0.02, -0.12, 0], hR: [-0.42, 1.36, 0.42], wR: [-0.95, 0.2, 0.22], eR: [-0.8, -0.5, -0.3], eL: [0.6, -0.8, 0.2], fL: [0.18, 0, 0.56, 0, 0.1], fR: [-0.22, 0, -0.06, 0.4, -0.65] }, C2);
const S2d = K({ pel: [-0.05, 0.82, 0.25], pr: [-0.02, -0.8, 0], ch: [-0.08, -1.0, 0.12], hd: [0.02, -0.2, 0], hR: [-0.44, 1.56, 0.12], wR: [-0.66, 0.56, -0.5], eR: [-0.9, -0.2, -0.4], eL: [0.5, -0.8, 0.3], fL: [0.18, 0, 0.56, 0, 0.1], fR: [-0.22, 0, -0.08, 0.45, -0.7] }, C2);

/** Held: up over his head, the blade hung back behind it, the weight gathered under him. */
const H = K({ pel: [0, 0.79, -0.08], pr: [-0.08, -0.2, 0], ch: [-0.2, -0.22, 0], hd: [0.16, 0, 0], hR: [-0.08, 1.76, -0.04], wR: [-0.06, 0.5, -0.86], hL: [-0.06, 1.72, 0.2], eR: [-1, 0.1, 0.2], eL: [1, 0.1, 0.2], fL: [0.2, 0, 0.26, 0, 0.15], fR: [-0.24, 0, -0.32, 0.12, -0.7] }, G);
export const GREAT_HOLD = up(H);
const HO = K({ pel: [0, 0.95, 0.04], ch: [-0.26, -0.1, 0], hR: [-0.06, 1.88, -0.06], wR: [-0.04, 0.35, -0.94], fL: [0.18, 0.2, 0.42, -0.3, 0.05], fR: [-0.2, 0.05, -0.34, 0.8, -0.4] }, H);
const Ha = K({ pel: [0, 0.88, 0.14], pr: [0.04, 0, 0], ch: [0.1, 0, 0], hR: [-0.06, 1.82, 0.56], wR: [-0.02, 0.86, 0.5], fL: [0.18, 0.08, 0.62, -0.15, 0.05], fR: [-0.2, 0.03, -0.3, 0.8, -0.45] }, H);
const Hb = K({ pel: [0, 0.68, 0.26], pr: [0.2, 0.05, 0], ch: [0.48, 0.05, 0], hd: [0.1, 0, 0], hR: [-0.03, 1.2, 0.9], wR: [0, -0.1, 1], eR: [-0.9, -0.2, 0], eL: [0.9, -0.2, 0], fL: [0.18, 0, 0.72, 0, 0.05], fR: [-0.21, 0.02, -0.34, 0.8, -0.45] }, H);
const Hc = K({ pel: [0, 0.56, 0.28], pr: [0.3, 0.05, 0], ch: [0.76, 0.05, 0], hd: [-0.06, 0, 0], hR: [-0.02, 0.76, 0.88], wR: [0.02, -0.4, 0.92], eR: [-0.9, 0, -0.1], eL: [0.9, 0, -0.1], fL: [0.18, 0, 0.72, 0, 0.05], fR: [-0.21, 0.02, -0.36, 0.9, -0.45] }, H);

const of = (coil: KP, over: Partial<KP>, cut: [number, KP, number?][], settle: Partial<KP>, by: number): Blow => ({ coil: up(coil), over: up(K(over, coil)), cut: cut.map(([t, p, e]) => [t, up(p), e]), settle: up(K(settle, cut[cut.length - 1][1])), by });
export const GREAT_BLOWS: Blow[] = [
  of(C1, { pel: [-0.06, 0.74, -0.2], ch: [-0.1, -1.28, 0.1], hR: [-0.35, 1.45, -0.18], wR: [0.06, -0.04, -1] }, [[0.2, S1a], [0.4, S1b], [0.62, S1c], [1, S1d, 2]], { pel: [0.05, 0.63, 0.3], ch: [0.44, 1.12, -0.08], wR: [0.88, -0.44, 0.16], hR: [0.27, 0.88, 0.42] }, 0.4),
  of(C2, { pel: [0.05, 0.67, -0.23], ch: [0.28, 1.32, -0.1], hR: [0.18, 0.98, -0.03], wR: [0.62, 0.2, -0.78] }, [[0.2, S2a], [0.44, S2b], [0.72, S2c], [1, S2d, 2]], { pel: [-0.05, 0.8, 0.26], hR: [-0.42, 1.54, 0.06], wR: [-0.52, 0.6, -0.6] }, 0.4),
];
export const GREAT_HEAVY: Blow = of(HO, { pel: [0, 0.97, 0.06] }, [[0.24, Ha], [0.46, Hb], [0.66, Hc], [1, Hc]], { pel: [0, 0.54, 0.28], ch: [0.8, 0.05, 0] }, 0.55);
