/**
 * The crisp archer's key poses (gobbow.ts is what it carries). It stands taller and straighter than the knife goblins, side
 * on, one shoulder at you. `sh` is the way its bow stands (the upper rib), tipped over to its left so its eyes are never behind it;
 * from in front the bow is one long pale slash, low across it at ease and high and still when it means to shoot.
 */
import { HURT, PROWL } from './gobkeys';
import type { Key, KP } from './pose';

const K = (o: Partial<KP>, b: KP): KP => ({ ...b, ...o });
/** Not seen anyone: the bow easy in its left hand, its other arm hanging. */
export const BOW_EASE = K({ pel: [0, 0.48, -0.03], pr: [0.14, -0.2, 0], ch: [0.42, -0.2, 0], hd: [-0.05, 0.1, 0], face: [0.2, -0.2, 0, 1, 0.9], hR: [-0.3, 0.42, 0.1], wR: [-0.2, -0.9, 0.3], hL: [0.36, 0.48, 0.2], sh: [0.32, 0.86, -0.3], fL: [0.13, 0, 0.12, 0, 0.35], fR: [-0.13, 0, -0.13, 0.1, -0.5], eR: [-0.8, 0.2, -0.6], eL: [0.8, 0.2, -0.6] }, PROWL);
/** Awake: an arrow on the string, the bow low across its legs. */
export const BOW_READY = K({ pel: [0, 0.47, -0.05], pr: [0.14, -0.5, 0], ch: [0.42, -0.62, 0], hd: [-0.12, 0, 0], face: [0.3, -0.1, 0.1, 1.15, 1], hR: [0.04, 0.52, 0.2], wR: [0.4, -0.4, 0.8], hL: [0.24, 0.5, 0.42], sh: [0.72, 0.68, 0.1], fL: [0.15, 0, 0.18, 0, 0.25], fR: [-0.15, 0, -0.2, 0.15, -0.65], eR: [-0.9, 0.3, -0.4], eL: [0.8, 0.1, -0.3] }, BOW_EASE);
/** Now and then it lifts its head and looks for the shot. */
const PEER = K({ pel: [0, 0.51, -0.04], ch: [0.26, -0.7, 0], hd: [-0.2, 0.15, 0.1], face: [0.5, -0.5, 0.3, 1.4, 1.1], hL: [0.24, 0.58, 0.44], hR: [0.03, 0.6, 0.22] }, BOW_READY);
export const BOW_STAND: Key[] = [[0, BOW_READY], [0.25, PEER, 3], [1.0, K({ hd: [-0.18, -0.25, 0.05] }, PEER)], [1.6, BOW_READY, 2]];

/** Full draw: side on and tall, the bow arm straight at you, the string back under its jaw, that elbow up high behind. */
export const DRAW = K({ pel: [0, 0.49, -0.08], pr: [0.02, -0.9, 0], ch: [0.08, -1.0, -0.04], hd: [0.06, -0.05, 0.16], face: [0.25, -0.5, 0.35, 1.25, 0.5], hR: [-0.17, 0.85, 0.0], wR: [0.2, 0.04, 1], hL: [0.05, 0.9, 0.64], sh: [0.5, 0.86, 0.05], fL: [0.12, 0, 0.27, 0, 0.1], fR: [-0.13, 0, -0.34, 0, -1.2], eR: [-0.95, 0.3, -0.45], eL: [0.6, -0.5, 0] }, BOW_READY);
/** The last of it: hauled back an inch more, its weight gone onto the back foot. */
export const BRINK = K({ pel: [0, 0.48, -0.12], ch: [0.0, -1.04, -0.06], hR: [-0.21, 0.86, -0.07], eR: [-0.8, 0.36, -0.6] }, DRAW);
/** Let go: the hand flung back open, the bow rocked on, its teeth bared after the arrow. */
export const LOOSE = K({ pel: [0, 0.49, -0.03], ch: [0.14, -1.0, -0.02], hd: [-0.05, 0, 0.05], face: [0.75, -0.9, 0.4, 1.5, 1.4], hR: [-0.38, 0.93, -0.3], wR: [-0.4, 0.3, -0.8], hL: [0.05, 0.9, 0.7], sh: [0.42, 0.84, 0.34], eR: [-0.6, 0.6, -0.6] }, DRAW);
/** Over the shoulder for another, the bow let down. */
const REACH = K({ pel: [0, 0.46, -0.04], pr: [0.1, -0.6, 0], ch: [0.36, -0.7, 0.1], hd: [-0.05, 0.05, -0.12], face: [0.3, -0.3, 0.1, 1.15, 0.9], hR: [-0.17, 1.05, -0.12], wR: [0.35, -0.75, -0.3], hL: [0.26, 0.55, 0.42], sh: [0.62, 0.76, 0.1], eR: [-0.9, 0.7, 0.1], fL: [0.14, 0, 0.22, 0, 0.2], fR: [-0.14, 0, -0.26, 0.1, -0.9] }, BOW_READY);
/** Through the room's `recover`: watched home, another fetched, and on the string. */
export const BOW_BACK: Key[] = [[0, LOOSE], [0.22, LOOSE], [0.48, REACH, 2], [0.6, REACH], [0.88, BOW_READY, 1.6], [1, BOW_READY]];
/** The share of `recover` by which it has the next arrow out, and has it on the string. */
export const FETCHED = 0.56, NOCKED = 0.8;

/** Staggered: propped on its own bow, the foot of it in the ground, the arrow crushed to its gut. */
export const BOW_HURT = K({ pel: [0.04, 0.36, -0.1], ch: [0.62, 0.1, -0.14], hd: [0.3, 0.1, -0.2], hL: [0.3, 0.75, 0.3], sh: [0.1, 0.98, -0.12], hR: [-0.02, 0.44, 0.28], wR: [0.75, 0.3, 0.4], eR: [-0.9, 0.1, -0.2], eL: [0.9, 0.3, -0.2] }, HURT);
export const BOW_GLARE = K({ hd: [-0.2, 0.05, 0], face: [0.6, -0.8, 0.2, 1.3, 0.8] }, BOW_HURT);
export const BOW_COWER = K({ pel: [0, 0.37, -0.14], pr: [0.2, -0.3, 0], ch: [0.6, -0.3, 0.1], hd: [0.1, 0, 0.1], face: [0.4, -0.5, -0.1, 1.15, 0.8], hL: [0.16, 0.66, 0.36], sh: [0.75, 0.6, 0.1], hR: [-0.1, 0.6, 0.26] }, BOW_READY);

/** Its arms and back over the run (gobmoves.ts scurry): upright, the bow out beside it, the arrow back in its fist; or backing off, the arrow kept on the string. */
export function bowRun(p: KP, s: number, two: number, back: boolean): void {
  const lift = back ? 0.1 : 0;
  (p.pel[1] += 0.05), (p.pr[0] = back ? 0.1 : 0.34), (p.pr[1] = -0.3 + s * 0.15), (p.ch[0] = (back ? 0.34 : 0.62) + two * 0.05), (p.ch[1] = -0.45 - s * 0.12), (p.hd[0] = -0.12), (p.hd[1] = 0);
  if (back) {
    (p.hR[0] = 0.02), (p.hR[1] = 0.56 + lift + two * 0.02), (p.hR[2] = 0.24), (p.wR[0] = 0.3), (p.wR[1] = 0), (p.wR[2] = 1);
    (p.hL[0] = 0.2), (p.hL[1] = 0.56 + lift + two * 0.02), (p.hL[2] = 0.48), (p.sh[0] = 0.62), (p.sh[1] = 0.76), (p.sh[2] = 0.05);
  } else {
    (p.hR[0] = -0.36), (p.hR[1] = 0.5 + two * 0.02), (p.hR[2] = 0.08 - s * 0.24), (p.wR[0] = -0.3), (p.wR[1] = -0.15), (p.wR[2] = -0.95);
    (p.hL[0] = 0.4), (p.hL[1] = 0.52 + two * 0.03), (p.hL[2] = 0.24 + s * 0.05), (p.sh[0] = 0.3), (p.sh[1] = 0.62), (p.sh[2] = 0.7);
  }
  (p.eR[0] = -0.9), (p.eR[1] = 0.4), (p.eR[2] = -0.5), (p.eL[0] = 0.9), (p.eL[1] = 0.3), (p.eL[2] = -0.4);
}
