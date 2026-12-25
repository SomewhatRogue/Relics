/**
 * The crisp brute's key poses (gobmaul.ts): slow, wide and sure. The maul lies on its right shoulder, the block behind its ear,
 * the right hand by the block and the left at the foot of the haft (twohand.ts). To strike it turns away from you with the maul wound right round behind it.
 */
import { HURT, PROWL } from './gobkeys';
import type { Key, KP } from './pose';

const K = (o: Partial<KP>, b: KP): KP => ({ ...b, ...o });
export const MAUL_READY = K({ pel: [0, 0.47, -0.05], pr: [0.12, -0.2, 0], ch: [0.44, -0.25, -0.05], hd: [0.02, 0.1, 0], face: [0.3, 0, 0, 1.15, 0.85], hR: [-0.32, 0.64, 0.34], wR: [-0.4, 0.72, -0.56], hL: [-0.1, 0.42, 0.5], fL: [0.2, 0, 0.14, 0, 0.35], fR: [-0.2, 0, -0.16, 0, -0.5], eR: [-0.9, -0.1, -0.3], eL: [0.9, -0.2, -0.2] }, PROWL);
/** It shrugs the weight up and rolls its neck. */
const HITCH = K({ pel: [0, 0.5, -0.06], ch: [0.34, -0.3, -0.12], hd: [-0.1, -0.15, 0.22], face: [0.5, -0.4, 0.1, 1.3, 0.9], hR: [-0.32, 0.71, 0.32] }, MAUL_READY);
export const MAUL_STAND: Key[] = [[0, MAUL_READY], [0.25, HITCH, 2], [0.9, K({ hd: [-0.1, 0.2, -0.15] }, HITCH)], [1.5, MAUL_READY, 2]];
/** Not seen anyone: both hands on the end of the haft, the block on the ground before it. */
export const MAUL_EASE = K({ pel: [0, 0.46, -0.1], pr: [0.2, 0, 0], ch: [0.56, 0, 0], hd: [0, 0, 0], face: [0.2, 0, 0, 1, 0.8], hR: [-0.06, 0.68, 0.36], wR: [-0.1, -0.72, 0.3], hL: [0.06, 0.74, 0.32] }, MAUL_READY);

export const WOUND = K({ pel: [-0.02, 0.42, -0.12], pr: [0.02, -0.75, 0], ch: [0.2, -1.1, 0.06], hd: [0.08, 0.1, 0.1], face: [0.5, -0.5, 0.2, 1.25, 0.5], hR: [-0.42, 0.9, -0.16], wR: [-0.5, 0.52, -0.7], hL: [-0.24, 0.74, 0.06], fL: [0.2, 0, 0.26, 0, 0.1], fR: [-0.24, 0, -0.3, 0.1, -1.0], eR: [-0.8, 0.5, -0.3], eL: [0.5, -0.7, 0.4] }, MAUL_READY);
const ROUND = K({ pel: [0, 0.4, 0.04], pr: [0.2, 0, 0], ch: [0.5, -0.2, 0], hd: [0, 0, 0], face: [0.8, -1, 0.4, 1.6, 1.5], hR: [-0.18, 0.66, 0.52], wR: [-0.55, -0.06, 0.83], hL: [0.04, 0.68, 0.32], fL: [0.2, 0, 0.36, 0, 0.1], fR: [-0.22, 0, -0.3, 0.4, -0.7] }, WOUND);
const THROUGH = K({ pel: [0.04, 0.36, 0.1], pr: [0.22, 0.6, 0], ch: [0.62, 0.95, -0.1], hd: [-0.05, 0.1, 0], hR: [0.26, 0.54, 0.44], wR: [0.86, -0.24, 0.3], hL: [0.06, 0.6, 0.32], fR: [-0.18, 0, -0.3, 0.7, -0.3], eR: [-0.5, 0.7, 0.3], eL: [0.9, 0.2, -0.5] }, ROUND);
/** Through `active`: the hips first, the block last, flat round the whole front of it. */
export const SWEEP: Key[] = [[0, WOUND], [0.45, ROUND], [0.9, THROUGH, 1.4], [1, THROUGH]];
const DRAGGED = K({ pel: [0.03, 0.4, 0.02], pr: [0.16, 0.3, 0], ch: [0.6, 0.45, -0.05], hR: [0.2, 0.5, 0.42], wR: [0.7, -0.45, 0.3] }, THROUGH);
export const MAUL_BACK: Key[] = [[0, THROUGH], [0.3, THROUGH], [0.55, DRAGGED], [1, MAUL_READY, 1.3]];

/** Staggered: down over the maul, the block of it grounded. */
export const MAUL_HURT = K({ pel: [0.03, 0.36, -0.12], ch: [0.7, 0.1, 0.1], hd: [0.25, 0.1, 0.2], hR: [-0.22, 0.68, 0.34], wR: [-0.52, -0.54, 0.5], hL: [-0.06, 0.8, 0.22], fL: [0.24, 0, 0.16, 0, 0.5], fR: [-0.24, 0, -0.2, 0.2, -0.5] }, HURT);
export const MAUL_GLARE = K({ hd: [-0.2, 0.05, 0], face: [0.6, -0.8, 0.2, 1.3, 0.8] }, MAUL_HURT);
export const MAUL_COWER = K({ pel: [0, 0.4, -0.12], ch: [0.7, -0.3, 0], hd: [0.2, 0, 0.1], face: [0.4, -0.3, 0, 1.15, 0.7] }, MAUL_READY);

/** Its walk: upright, rolling from side to side under the weight. */
export function maulRun(p: KP, s: number, two: number): void {
  (p.pel[0] = s * 0.03), (p.pel[1] += 0.05), (p.pr[0] = 0.24), (p.pr[1] = s * 0.2), (p.pr[2] = -s * 0.06), (p.ch[0] = 0.62 + two * 0.04), (p.ch[1] = -0.25 - s * 0.16), (p.ch[2] = s * 0.07), (p.hd[0] = -0.02), (p.hd[1] = 0.1), (p.face[1] = -0.2);
  (p.hR[0] = -0.32), (p.hR[1] = 0.63 + two * 0.025), (p.hR[2] = 0.42), (p.wR[0] = -0.4), (p.wR[1] = 0.74 + two * 0.02), (p.wR[2] = -0.56);
  (p.hL[0] = -0.08), (p.hL[1] = 0.42 + two * 0.025), (p.hL[2] = 0.56), (p.eR[0] = -0.9), (p.eR[1] = -0.1), (p.eR[2] = -0.3), (p.eL[0] = 0.9), (p.eL[1] = -0.2), (p.eL[2] = -0.2);
}
