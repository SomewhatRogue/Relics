/**
 * The crisp shield goblin's key poses (gobboard.ts is what it carries). `sh` is the way the board faces. While the room has
 * the board stopping blows it is square across it from its shins to its eyes; and whenever the room has it open (sim/board.ts:
 * its own blow, staggered, not seen anyone) the board is plainly somewhere else.
 */
import { HURT, PROWL } from './gobkeys';
import type { Key, KP } from './pose';

const K = (o: Partial<KP>, b: KP): KP => ({ ...b, ...o });
/** Behind it: low, tucked in tight, only its eyes and ears over the top, the hatchet cocked beside. */
export const GUARD = K({ pel: [0.02, 0.37, -0.22], pr: [0.08, -0.3, 0], ch: [0.32, -0.35, 0], hd: [-0.02, 0.05, 0], face: [0.2, -0.3, 0.2, 1.2, 0.8], hR: [-0.42, 0.56, 0.02], wR: [-0.25, 0.85, 0.35], hL: [0.05, 0.5, 0.3], sh: [0, 0.06, 1], fL: [0.17, 0, 0.06, 0, 0.3], fR: [-0.17, 0, -0.32, 0.1, -0.5], eR: [-0.9, 0.1, -0.6], eL: [0.9, 0.1, 0] }, PROWL);
/** It beats the hatchet on the rim. */
const BEAT = K({ pel: [0.02, 0.39, -0.18], hd: [-0.12, 0.05, 0.08], face: [0.6, -0.6, 0.35, 1.35, 1.1], hR: [-0.4, 0.86, 0.2], wR: [0.35, 0.75, 0.5] }, GUARD), TAP = K({ hR: [-0.37, 0.74, 0.28], wR: [0.75, 0.2, 0.55] }, BEAT);
export const BOARD_STAND: Key[] = [[0, GUARD], [0.2, BEAT, 2], [0.3, TAP, 1], [0.48, BEAT, 2], [0.58, TAP, 1], [0.76, BEAT, 2], [1.2, GUARD, 2]];
/** Not seen anyone: the board stood on its foot beside it, an arm over it. */
export const BOARD_EASE = K({ pel: [-0.04, 0.45, -0.05], pr: [0.16, 0.1, 0.05], ch: [0.46, 0.1, 0.06], hd: [-0.05, 0, 0], face: [0.2, -0.2, 0, 1, 0.9], hR: [-0.34, 0.42, 0.14], wR: [-0.2, -0.75, 0.5], hL: [0.42, 0.5, 0.12], sh: [0.85, 0.12, 0.5] }, GUARD);

/** Its blow: the board heaved aside, the whole front of it bare, the hatchet up behind its head. */
export const HEAVE = K({ pel: [-0.02, 0.4, -0.12], pr: [0.06, -0.35, 0], ch: [0.26, -0.55, -0.06], hd: [0.08, 0.05, 0.05], face: [0.55, -0.5, 0.3, 1.25, 0.5], hR: [-0.3, 1.06, -0.18], wR: [0.1, 0.5, -0.85], hL: [0.52, 0.56, 0.02], sh: [0.97, 0.12, -0.1], fL: [0.17, 0, 0.2, 0, 0.25], fR: [-0.18, 0, -0.32, 0.25, -0.6], eR: [-0.9, 0.2, -0.2], eL: [0.6, 0.3, -0.7] }, GUARD);
const OVER = K({ pel: [0, 0.46, 0.0], pr: [0.3, 0, 0], ch: [0.4, -0.1, 0], face: [0.8, -1, 0.5, 1.6, 1.5], hR: [-0.24, 1.12, 0.3], wR: [0.05, 0.9, 0.35], fL: [0.17, 0.08, 0.3, -0.1, 0.2] }, HEAVE);
const CHOP = K({ pel: [0, 0.36, 0.08], pr: [0.45, 0.35, 0], ch: [0.8, 0.45, 0], hd: [-0.15, -0.1, 0], face: [0.7, -1, 0.4, 1.6, 1.4], hR: [-0.02, 0.46, 0.62], wR: [0.2, -0.55, 0.8], hL: [0.56, 0.52, -0.12], sh: [0.9, 0.1, -0.42], fL: [0.17, 0, 0.36, 0, 0.2], fR: [-0.16, 0.04, -0.4, 0.8, -0.4] }, HEAVE);
/** Through `active`. */
export const CHOPS: Key[] = [[0, HEAVE], [0.4, OVER], [0.8, CHOP, 1.5], [1, CHOP]];
/** After it, the hatchet stuck low, till the room shuts the board. */
export const STUCK = CHOP;

/** Staggered: hung over the board, its foot dug in out to one side, the front of it open. */
export const BOARD_HURT = K({ pel: [0.06, 0.34, -0.1], ch: [0.66, 0.2, -0.2], hd: [0.3, 0.1, -0.15], hL: [0.46, 0.48, 0.16], sh: [0.8, 0.35, 0.45], hR: [-0.36, 0.34, 0.3], wR: [-0.1, -0.5, 0.8], eL: [0.8, 0.5, -0.2] }, HURT);
export const BOARD_GLARE = K({ hd: [-0.2, 0.05, 0], face: [0.6, -0.8, 0.2, 1.3, 0.8] }, BOARD_HURT);
export const BOARD_COWER = K({ pel: [0.02, 0.31, -0.24], ch: [0.5, -0.3, 0.08], hd: [0.12, 0, 0.1], face: [0.4, -0.5, -0.1, 1.15, 0.8], hL: [0.05, 0.49, 0.24], sh: [0.05, 0.16, 1] }, GUARD);

/** Its arms and back over the run: the board up off the ground and still square before it, the body small behind it. */
export function boardRun(p: KP, s: number, two: number): void {
  (p.pel[1] += 0.03), (p.pel[2] = -0.13), (p.pr[0] = 0.24), (p.pr[1] = -0.2 + s * 0.12), (p.ch[0] = 0.46 + two * 0.04), (p.ch[1] = -0.3 - s * 0.1), (p.hd[0] = -0.05 - two * 0.04), (p.hd[1] = 0);
  (p.hR[0] = -0.42), (p.hR[1] = 0.54 + two * 0.02), (p.hR[2] = -0.02 - s * 0.14), (p.wR[0] = -0.3), (p.wR[1] = 0.75), (p.wR[2] = -0.3);
  (p.hL[0] = 0.05 + s * 0.02), (p.hL[1] = 0.54 + two * 0.03), (p.hL[2] = 0.36), (p.sh[0] = s * 0.08), (p.sh[1] = 0.02), (p.sh[2] = 1);
  (p.eR[0] = -0.9), (p.eR[1] = 0.1), (p.eR[2] = -0.6), (p.eL[0] = 0.9), (p.eL[1] = 0.1), (p.eL[2] = 0);
}
