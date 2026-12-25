/**
 * The key poses of a goblin dying (gobdeaths.ts plays them). Each is written over its own hips (z 0) facing the blow, and is
 * put down wherever the blow has thrown it. The hips' height in the lying ones is only a guess: what is true for a brute's
 * back is not for a thief's, so it is set by the body itself (crispfallen.ts). Hands and feet lie on the ground by their numbers.
 */
import { PROWL } from './gobkeys';
import type { KP } from './pose';

const K = (o: Partial<KP>, b: KP = PROWL): KP => ({ ...b, ...o });
const GAPE = [0.85, -0.7, 0.4, 1.4, 0.5], DEAD = [0.55, -0.9, -0.25, 1.1, 0.35];

/** Thrown off its feet, going over backward: folded round the blow, arms and legs left behind it. */
export const AIR = K({ pel: [0, 0.5, 0], pr: [-0.75, 0.1, 0.06], ch: [-0.5, 0.25, 0.1], hd: [0.55, 0.1, 0.1], face: GAPE, hR: [-0.42, 0.86, 0.34], hL: [0.44, 0.9, 0.3], fL: [0.2, 0.34, 0.5, -0.5, 0.3], fR: [-0.18, 0.2, 0.46, -0.3, -0.3], eR: [-0.9, 0.1, 0.4], eL: [0.9, 0.1, 0.4], wR: [-0.6, 0.6, 0.3] });
/** Flat on its back, one knee fallen up, an arm over its head, the other flung out; its head rolled over. */
export const ONBACK = K({ pel: [0, 0.08, 0], pr: [-1.5, 0.05, 0.05], ch: [-1.46, 0.22, 0.05], hd: [-0.6, 1.4, -1.35], face: DEAD, hR: [-0.5, 0.03, -0.62], hL: [0.42, 0.02, -0.28], fL: [0.22, 0, 0.5, -1.25, 0.5], fR: [-0.2, 0, 0.2, -0.15, -0.6], eR: [-0.8, 0.1, 0.5], eL: [0.8, 0.1, 0.4], wR: [-0.8, 0, -0.5] });
/** The same as it hits: driven in, the limbs still coming down. */
export const HITBACK = K({ hd: [-1.3, 0.5, -0.4], face: GAPE, hR: [-0.52, 0.34, -0.5], hL: [0.5, 0.36, -0.3], fL: [0.2, 0.34, 0.42, -1.1, 0.3], fR: [-0.19, 0.26, 0.38, -0.7, -0.4] }, ONBACK);

/** Knocked on from behind: the chest driven out ahead of it, the head and the arms left back. */
export const PITCHED = K({ pel: [0, 0.42, 0], pr: [0.5, 0.1, 0], ch: [0.35, 0.2, 0], hd: [-0.8, 0, 0.1], face: GAPE, hR: [-0.5, 0.62, -0.1], hL: [0.52, 0.66, -0.06], fL: [0.13, 0.04, -0.2, 0.8, 0.2], fR: [-0.13, 0.14, -0.36, 1.3, -0.2], eR: [-0.9, 0, 0.3], eL: [0.9, 0, 0.3], wR: [-0.5, 0.2, -0.8] });
/** On its face, a cheek in the dirt, one arm under it and one out ahead. */
export const ONFACE = K({ pel: [0, 0.09, 0], pr: [1.5, 0.05, 0.05], ch: [1.5, 0.12, 0.06], hd: [0.05, 1.35, 1.3], face: DEAD, hR: [-0.34, 0.02, 0.74], hL: [0.4, 0.02, 0.06], fL: [0.19, 0, -0.46, 1.45, 0.35], fR: [-0.21, 0, -0.38, 1.4, -0.6], eR: [-0.9, 0.12, 0.1], eL: [0.9, 0.12, 0], wR: [0.2, 0, 1] });
export const HITFACE = K({ hd: [1.1, 0.5, 0.5], face: GAPE, hR: [-0.42, 0.24, 0.6], hL: [0.46, 0.2, 0.2], fL: [0.16, 0.16, -0.42, 1.7, 0.2], fR: [-0.17, 0.24, -0.36, 1.9, -0.3] }, ONFACE);

/** Down on both knees, the arms hanging, the head gone forward: a beat, no more. */
export const KNEEL = K({ pel: [0, 0.25, 0], pr: [0.1, 0, 0], ch: [0.3, 0.05, 0.08], hd: [0.55, 0.1, 0.15], face: DEAD, hR: [-0.27, 0.14, 0.16], hL: [0.28, 0.12, 0.14], fL: [0.12, 0.01, -0.3, 1.35, 0.15], fR: [-0.12, 0.01, -0.28, 1.35, -0.15], eR: [-0.9, 0.2, -0.3], eL: [0.9, 0.2, -0.3], wR: [-0.2, -0.6, 0.7] });
/** On its knees with its one hand shut on where the other arm was. */
export const CLUTCH = K({ ch: [0.55, -0.35, 0.2], hd: [0.2, -0.5, 0.2], face: [0.9, -1, 0.3, 1.5, 0.7], hL: [-0.12, 0.6, 0.16], eL: [0.6, -0.4, 0.5] }, KNEEL);
/** On its knees round a hole in its belly. */
export const HOLED = K({ ch: [0.85, 0.1, 0.05], hd: [0.1, 0, 0.15], face: GAPE, hR: [-0.06, 0.4, 0.2], hL: [0.08, 0.36, 0.22], eR: [-0.9, 0.1, 0.1], eL: [0.9, 0.1, 0.1] }, KNEEL);
/** Lying on its left side, drawn up small. */
export const CURLED = K({ pel: [0, 0.1, 0], pr: [0.35, 0.2, -1.4], ch: [0.75, 0.3, -1.3], hd: [0.7, 0.2, -1.25], face: DEAD, hR: [0.26, 0.1, 0.42], hL: [0.42, 0.03, 0.36], fL: [0.42, 0.0, 0.14, 0.4, 0.9], fR: [0.36, 0.1, 0.26, 0.3, 0.7], eR: [0, 0.8, 0.3], eL: [0.7, 0, 0.6], wR: [0, 0, 1] });
/** Run through: hung on the point, off its feet, folded over it. */
export const SPITTED = K({ pel: [0, 0.52, 0], pr: [0.25, 0, 0.05], ch: [1.05, 0.12, 0.06], hd: [-0.25, 0.1, 0.12], face: GAPE, hR: [-0.32, 0.6, 0.62], hL: [0.36, 0.55, 0.6], fL: [0.15, 0.1, 0.2, 0.5, 0.2], fR: [-0.13, 0.12, 0.1, 0.7, -0.2], eR: [-0.9, 0.2, 0], eL: [0.9, 0.2, 0], wR: [-0.4, 0.2, 0.9] });

/** Under a mace: driven straight down, folded flat; then what is left of it, spread, everything the wrong way. */
export const DRIVEN = K({ pel: [0, 0.16, 0], pr: [0.2, 0.1, 0], ch: [1.3, 0.1, 0.1], hd: [1.1, 0.2, 0.3], face: GAPE, hR: [-0.52, 0.3, 0.2], hL: [0.54, 0.34, 0.16], fL: [0.34, 0, 0.2, 0, 1.1], fR: [-0.36, 0, 0.12, 0, -1.2], eR: [-0.5, 0.8, 0], eL: [0.5, 0.8, 0] }, HITBACK);
export const CRUSHED = K({ pel: [0, 0.07, 0], pr: [-1.5, 0.3, 0.1], ch: [-1.5, -0.35, 0.12], hd: [-0.75, -1.3, 1.3], hR: [-0.54, 0.02, -0.3], hL: [0.5, 0.02, -0.56], fL: [0.42, 0, 0.26, -0.9, 1.3], fR: [-0.44, 0, 0.12, -0.2, -1.5], eR: [-0.4, 0.2, 0.9], eL: [0.9, 0.2, 0.4] }, ONBACK);

/** Alight: up on its toes, clawing at itself, one way and the other. */
export const AFIRE = K({ pel: [0.03, 0.46, 0], pr: [-0.05, 0.4, 0.05], ch: [-0.05, 0.6, 0.15], hd: [-0.75, 0.2, 0.2], face: [1, -1, 0.7, 1.6, 1.3], hR: [-0.24, 0.98, 0.18], hL: [0.36, 0.74, 0.34], fL: [0.15, 0, 0.12, 0.4, 0.3], fR: [-0.13, 0.08, -0.16, 0.9, -0.4], eR: [-0.9, 0.2, 0], eL: [0.9, 0.1, 0] });
export const AFIRE2 = K({ pel: [-0.04, 0.42, 0], pr: [0.1, -0.4, -0.06], ch: [0.3, -0.6, -0.2], hd: [-0.5, -0.4, -0.25], hR: [-0.42, 0.7, 0.3], hL: [0.16, 0.96, 0.24], fL: [0.17, 0.1, 0.05, 0.8, 0.3], fR: [-0.15, 0, -0.1, 0.3, -0.4] }, AFIRE);

/** The two halves of one cut through. Its legs, left standing; giving at the knees; over on their side. */
export const LEGS = K({ pel: [0, 0.42, 0], pr: [0.05, 0, 0], fL: [0.15, 0, 0.1, 0, 0.3], fR: [-0.14, 0, -0.12, 0.15, -0.4] }), LEGSGIVE = K({ pel: [0.03, 0.24, -0.03], pr: [-0.2, 0.2, 0.25], fL: [0.17, 0, 0.12, 0, 0.6], fR: [-0.15, 0.01, -0.22, 0.9, -0.5] }, LEGS), LEGSDOWN = K({ pel: [0.12, 0.1, -0.06], pr: [0.1, 0.4, -1.45], fL: [0.12, 0, 0.42, 0.2, 1.2], fR: [0.2, 0.05, -0.36, 1.1, 0.7] }, LEGS);
/** The top of it, on its arms, pulling itself on: reaching with one, then the other. */
export const DRAG = K({ pel: [0, 0.1, 0], pr: [1.45, 0, 0], ch: [1.15, 0.15, 0], hd: [0.05, 0, 0.1], face: [0.6, -0.8, 0.1, 1.4, 1], hR: [-0.24, 0.03, 0.74], hL: [0.36, 0.03, 0.26] }, ONFACE), DRAG2 = K({ ch: [1.2, -0.15, 0], hd: [0.0, 0, -0.1], hR: [-0.36, 0.03, 0.26], hL: [0.24, 0.03, 0.74] }, DRAG);
/** Pinned to a wall by a javelin, hanging. */
export const PINNED = K({ pel: [0, 0.62, -0.05], pr: [-0.05, 0.1, 0.06], ch: [0.35, 0.1, 0.12], hd: [0.95, 0.15, 0.2], face: DEAD, hR: [-0.24, 0.44, 0.1], hL: [0.25, 0.42, 0.08], fL: [0.1, 0.08, 0.02, 0.9, 0.2], fR: [-0.1, 0.1, -0.04, 1.0, -0.3], eR: [-0.9, 0, -0.3], eL: [0.9, 0, -0.3] });
