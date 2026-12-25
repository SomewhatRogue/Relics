/**
 * The crisp lunger's key poses (gobpike.ts): both hands on a spear longer than a man, the right behind, the left ahead of it (the
 * pose only says roughly where: twohand.ts puts it on the shaft). Up on its toes with the point high; to strike it drops, all of
 * it, and the spear goes back level with its point at you; then out to its whole length.
 */
import { COWER, HURT, PROWL } from './gobkeys';
import type { Key, KP } from './pose';

const K = (o: Partial<KP>, b: KP): KP => ({ ...b, ...o });
export const PIKE_READY = K({ pel: [0, 0.45, -0.08], pr: [0.2, -0.35, 0], ch: [0.5, -0.5, 0], hd: [-0.12, 0, 0], hR: [-0.27, 0.42, 0.12], wR: [0.76, 0.52, 0.38], hL: [0.02, 0.62, 0.3], fL: [0.15, 0, 0.2, 0, 0.25], fR: [-0.15, 0, -0.24, 0.2, -0.6], eR: [-0.9, 0.2, -0.5], eL: [0.9, 0.0, -0.2] }, PROWL);
/** Now and then it jabs at nothing. */
const JAB = K({ pel: [0, 0.43, 0.0], hR: [-0.22, 0.46, 0.24], wR: [0.55, 0.3, 0.8], hL: [0.05, 0.6, 0.5], face: [0.6, -0.8, 0.3, 1.35, 1.1], hd: [-0.18, 0, 0.1] }, PIKE_READY);
export const PIKE_STAND: Key[] = [[0, PIKE_READY], [0.16, JAB, 3], [0.4, PIKE_READY, 2], [0.62, JAB, 3], [1.0, PIKE_READY, 2]];
/** Not seen anyone: propped on it, its foot in the ground. */
export const PIKE_EASE = K({ pel: [-0.03, 0.47, -0.03], pr: [0.12, 0.1, 0.05], ch: [0.4, 0.05, 0.05], hd: [0, 0.1, 0.1], face: [0.2, -0.2, 0, 1, 0.9], hR: [-0.3, 0.66, 0.24], wR: [0.04, 1, 0.02], hL: [0.3, 0.42, 0.16], fL: [0.13, 0, 0.12, 0, 0.35], fR: [-0.13, 0, -0.12, 0.05, -0.5], eR: [-0.9, 0.1, -0.3], eL: [0.8, 0.2, -0.6] }, PROWL);

/** Coiled on the back foot, chin on the shaft, the point dead level at you. */
export const COIL = K({ pel: [0, 0.29, -0.24], pr: [0.1, -0.7, 0], ch: [0.46, -0.95, 0], hd: [0.02, 0.05, 0.12], face: [0.45, -0.5, 0.35, 1.25, 0.5], hR: [-0.24, 0.6, -0.36], wR: [0.2, -0.04, 0.98], hL: [-0.02, 0.6, 0.12], fL: [0.13, 0, 0.26, 0, 0.12], fR: [-0.17, 0, -0.46, 0.15, -0.95], eR: [-0.8, 0.5, -0.5], eL: [0.6, -0.7, 0] }, PIKE_READY);
const OUT = K({ pel: [0, 0.35, 0.2], pr: [0.55, 0.1, 0], ch: [0.95, 0.15, 0], hd: [-0.2, 0, 0], face: [0.75, -1, 0.45, 1.6, 1.5], hR: [-0.1, 0.58, 0.6], wR: [0.02, -0.03, 1], hL: [0.05, 0.56, 0.8], fL: [0.13, 0, 0.56, 0, 0.1], fR: [-0.13, 0.08, -0.5, 1.1, -0.3], eR: [-0.8, 0.5, 0], eL: [0.8, -0.4, 0] }, COIL);
export const THRUST: Key[] = [[0, COIL], [0.45, OUT, 1.8], [1, OUT]];
export const PIKE_BACK: Key[] = [[0, OUT], [0.3, OUT], [0.62, K({ pel: [0, 0.38, 0] }, PIKE_READY), 1.6], [1, PIKE_READY]];
/** Its leap (the room carries it): up with the spear over its head, down behind the point. */
const HIGH = K({ pel: [0, 0.66, 0.0], pr: [0.5, -0.2, 0], ch: [0.45, -0.3, 0], hd: [-0.05, 0, 0], face: [0.8, -1, 0.5, 1.6, 1.5], hR: [-0.24, 1.06, 0.02], wR: [0.16, -0.18, 0.96], hL: [0.02, 1.0, 0.42], fL: [0.13, 0.42, 0.16, 0.5, 0.2], fR: [-0.14, 0.3, -0.42, 1.2, -0.3], eR: [-0.8, 0.5, -0.3] }, COIL);
const DOWN = K({ pel: [0, 0.4, 0.1], pr: [0.6, 0.1, 0], ch: [0.95, 0.1, 0], hR: [-0.12, 0.7, 0.5], wR: [0.03, -0.32, 0.95], hL: [0.04, 0.6, 0.72] }, OUT);
export const VAULT: Key[] = [[0, COIL], [0.3, HIGH, 1.6], [0.7, HIGH], [1, DOWN, 1.4]];
export const LANDED: Key[] = [[0, DOWN], [0.3, DOWN], [1, PIKE_READY, 1.6]];

/** Staggered: hung on the shaft of it like a crutch. */
export const PIKE_HURT = K({ ch: [0.64, 0.1, -0.12], hR: [-0.2, 0.7, 0.32], wR: [-0.12, 0.96, 0.1], hL: [-0.06, 0.82, 0.34], eR: [-0.9, 0.2, -0.2] }, HURT);
export const PIKE_GLARE = K({ hd: [-0.2, 0.05, 0], face: [0.6, -0.8, 0.2, 1.3, 0.8] }, PIKE_HURT);
export const PIKE_COWER = K({ hR: [-0.26, 0.46, 0.14], wR: [0.86, 0.36, 0.3], hL: [0.06, 0.6, 0.3] }, COWER);

export function pikeRun(p: KP, s: number, two: number, back: boolean): void {
  // Low, the spear slung across it point high, so it is a long line from in front too, not a dot.
  (p.ch[0] = (back ? 0.55 : 0.85) + two * 0.05), (p.pr[1] = -0.2 + s * 0.2), (p.ch[1] = -0.4 - s * 0.15), (p.hd[1] = 0);
  (p.hR[0] = -0.3), (p.hR[1] = 0.42 + two * 0.02), (p.hR[2] = 0.12 - s * 0.05), (p.wR[0] = 0.72), (p.wR[1] = 0.42), (p.wR[2] = 0.56);
  (p.hL[0] = 0.02), (p.hL[1] = 0.55 + two * 0.02), (p.hL[2] = 0.4), (p.eR[0] = -0.8), (p.eR[1] = 0.6), (p.eR[2] = -0.4), (p.eL[0] = 0.8), (p.eL[1] = -0.3), (p.eL[2] = 0);
}
