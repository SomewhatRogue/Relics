/**
 * Key poses of the goblins that do not simply cut you: the netter, the torch, the hexer, the drummer, the oil thrower, the sapper,
 * the horn blower and the butcher (their gear: gobnet, gobfire, gobhex, gobdrum, goboil, gobsap, gobhorn, gobbutch). `sh` is the way whatever is in the left fist hangs or points.
 */
import { COWER, HURT, PROWL } from './gobkeys';
import type { Key, KP } from './pose';

const K = (o: Partial<KP>, b: KP = PROWL): KP => ({ ...b, ...o });
/** The three a sort has when it is hit or cowed, holding what it holds: `r` and `l` its hands' places and lines. */
export const beaten = (o: Partial<KP>): [hurt: KP, glare: KP, cower: KP] => { const h = K(o, HURT); return [h, K({ hd: [-0.2, 0.05, 0], face: [0.6, -0.8, 0.2, 1.3, 0.8] }, h), K(o, COWER)]; };

/** The netter: the net swinging from its left fist, the gaff low. It shakes the net out at you; and to throw, whirls it over its head (gobways.ts turns it). */
export const NET_READY = K({ pel: [0, 0.44, -0.08], ch: [0.52, -0.2, 0], hR: [-0.42, 0.42, 0.22], wR: [-0.25, 0.25, 0.94], hL: [0.42, 0.66, 0.32], sh: [0.05, -1, 0.05], eL: [0.9, 0.2, -0.3] });
const NET_SHAKE = K({ pel: [0, 0.46, 0], hL: [0.36, 0.84, 0.44], sh: [0.05, -0.9, 0.4], face: [0.62, -0.9, 0.35, 1.4, 1.2], hd: [-0.2, 0.1, 0.1] }, NET_READY);
export const NET_STAND: Key[] = [[0, NET_READY], [0.2, NET_SHAKE, 2], [0.5, NET_READY, 2], [0.8, NET_SHAKE, 2], [1.4, NET_READY, 2]];
export const NET_WHIRL = K({ pel: [0, 0.42, -0.12], pr: [0.08, 0.4, 0], ch: [0.24, 0.5, 0], hd: [0.02, -0.3, 0], face: [0.5, -0.4, 0.3, 1.25, 0.55], hR: [-0.4, 0.5, 0.3], hL: [0.28, 1.16, -0.02], fL: [0.17, 0, -0.26, 0.2, 0.7], fR: [-0.15, 0, 0.22, 0, -0.1], eL: [0.9, 0.2, 0] }, NET_READY);
export const NET_FLUNG = K({ pel: [0, 0.4, 0.1], pr: [0.45, -0.3, 0], ch: [0.75, -0.4, 0], hd: [-0.15, 0.2, 0], face: [0.75, -1, 0.4, 1.6, 1.5], hL: [0.12, 0.72, 0.74], sh: [0, -0.4, 0.9], hR: [-0.46, 0.5, -0.1], fL: [0.15, 0, 0.36, 0, 0.2], fR: [-0.15, 0.05, -0.36, 0.9, -0.3], eL: [0.7, -0.4, 0] }, NET_READY);

/** The torch: held out and up on its right, its face half turned from the heat. */
export const TORCH_READY = K({ pel: [0, 0.43, -0.06], ch: [0.55, 0.15, 0], hR: [-0.42, 0.72, 0.36], wR: [-0.3, 0.92, 0.25], hL: [0.46, 0.46, 0.3] });
const TORCH_WAVE = K({ pel: [0, 0.45, 0.02], hR: [-0.2, 0.84, 0.5], wR: [0.35, 0.8, 0.45], face: [0.62, -0.9, 0.35, 1.4, 1.2], hd: [-0.18, 0.1, 0.1] }, TORCH_READY);
export const TORCH_STAND: Key[] = [[0, TORCH_READY], [0.22, TORCH_WAVE, 2], [0.5, K({ hR: [-0.5, 0.8, 0.42], wR: [-0.7, 0.6, 0.4] }, TORCH_WAVE), 2], [0.8, TORCH_WAVE, 2], [1.3, TORCH_READY, 2]];
/** Lighting the oil: the torch drawn up over its shoulder; then its fire put to the ground. */
export const TORCH_UP = K({ pel: [0, 0.36, -0.16], pr: [0.1, -0.4, 0], ch: [0.4, -0.45, 0], face: [0.6, -0.5, 0.3, 1.3, 0.6], hR: [-0.34, 1.06, -0.08], wR: [-0.1, 0.9, -0.4], hL: [0.3, 0.5, 0.46] }, TORCH_READY);
export const TORCH_DOWN = K({ pel: [0, 0.3, 0.1], pr: [0.5, 0.2, 0], ch: [1.0, 0.25, 0], hd: [-0.4, 0, 0], face: [0.8, -1, 0.4, 1.6, 1.4], hR: [-0.1, 0.44, 0.6], wR: [0.05, -0.55, 0.8], hL: [0.46, 0.5, -0.06] }, TORCH_READY);

/** The hexer: upright for a goblin, the staff planted, a claw working at the air. To cast it goes up on its toes, staff and claw as high as they go; and brings it down. */
export const HEX_READY = K({ pel: [0, 0.48, -0.04], pr: [0.1, -0.1, 0], ch: [0.4, -0.15, 0], hd: [-0.08, 0, 0], hR: [-0.38, 0.62, 0.28], wR: [-0.03, -1, 0.06], hL: [0.36, 0.66, 0.36], fL: [0.13, 0, 0.12, 0, 0.35], fR: [-0.13, 0, -0.14, 0.05, -0.45] });
const HEX_BECK = K({ hL: [0.28, 0.86, 0.46], hd: [-0.16, 0.15, 0.2], face: [0.55, -0.6, 0.3, 1.35, 1.1] }, HEX_READY);
export const HEX_STAND: Key[] = [[0, HEX_READY], [0.3, HEX_BECK, 2], [0.6, K({ hL: [0.38, 0.76, 0.4], hd: [-0.1, 0.1, 0.14] }, HEX_BECK), 1], [0.9, HEX_BECK, 1], [1.5, HEX_READY, 2]];
export const HEX_UP = K({ pel: [0, 0.54, -0.06], pr: [-0.05, 0, 0], ch: [-0.05, 0, 0], hd: [-0.35, 0, 0], face: [0.85, -0.4, 0.5, 1.4, 0.8], hR: [-0.32, 1.14, 0.14], wR: [0.06, -1, -0.08], hL: [0.36, 1.18, 0.16], fL: [0.13, 0.03, 0.1, 0.5, 0.3], fR: [-0.13, 0.03, -0.12, 0.5, -0.4], eL: [0.9, 0.3, 0] }, HEX_READY);
export const HEX_DOWN = K({ pel: [0, 0.36, 0], pr: [0.35, 0, 0], ch: [0.85, 0, 0], hd: [-0.3, 0, 0], face: [0.9, -1, 0.4, 1.6, 1.5], hR: [-0.2, 0.64, 0.52], wR: [0, -1, 0.05], hL: [0.34, 0.24, 0.56] }, HEX_READY);

/** The drummer: leaning back against the weight of it, a bone up in each fist; and each stroke. */
export const DRUM_READY = K({ pel: [0, 0.45, -0.12], pr: [-0.02, 0, 0], ch: [0.14, 0, 0], hd: [0.02, 0, 0], hR: [-0.42, 0.72, 0.3], wR: [0.45, 0.55, 0.6], hL: [0.42, 0.72, 0.3], sh: [-0.45, 0.55, 0.6], fL: [0.2, 0, 0.08, 0, 0.5], fR: [-0.2, 0, -0.02, 0, -0.5], eR: [-0.9, 0.1, -0.2], eL: [0.9, 0.1, -0.2] });
export const DRUM_STAND: Key[] = [[0, DRUM_READY], [0.3, K({ hR: [-0.36, 0.94, 0.26], hL: [0.36, 0.94, 0.26], wR: [0.6, 0.6, 0.3], sh: [-0.6, 0.6, 0.3], face: [0.7, -0.8, 0.4, 1.4, 1.1] }, DRUM_READY), 2], [1.2, DRUM_READY, 2]];
export const DRUM_R = K({ pel: [0.02, 0.44, -0.12], ch: [0.18, 0.18, 0.06], hd: [0.05, -0.1, -0.12], face: [0.6, -0.5, 0.3, 1.3, 0.9], hR: [-0.3, 0.6, 0.42], wR: [0.72, -0.25, 0.3], hL: [0.44, 0.98, 0.24], sh: [-0.4, 0.85, 0.2] }, DRUM_READY);
export const DRUM_L = K({ pel: [-0.02, 0.44, -0.12], ch: [0.18, -0.18, -0.06], hd: [0.05, 0.1, 0.12], face: [0.3, -0.5, 0.3, 1.3, 0.9], hL: [0.3, 0.6, 0.42], sh: [-0.72, -0.25, 0.3], hR: [-0.44, 0.98, 0.24], wR: [0.4, 0.85, 0.2] }, DRUM_READY);

/** The oil thrower: bent under the cask, the pot swinging at its side; swung up and back; let go. */
export const OIL_READY = K({ pel: [0, 0.42, -0.02], pr: [0.34, 0.1, 0], ch: [0.7, 0.05, 0], hd: [-0.24, 0.05, 0], hR: [-0.46, 0.66, 0.22], wR: [-0.05, -1, 0.05], hL: [0.36, 0.42, 0.34] });
export const OIL_STAND: Key[] = [[0, OIL_READY], [0.35, K({ wR: [0.25, -0.95, 0.15], face: [0.5, -0.7, 0.3, 1.3, 1] }, OIL_READY), 1], [0.8, K({ wR: [-0.3, -0.95, 0.1] }, OIL_READY), 1], [1.4, OIL_READY, 2]];
export const OIL_BACK = K({ pel: [0, 0.4, -0.14], pr: [0.02, -0.5, 0], ch: [0.2, -0.65, 0], hd: [0.05, 0.1, 0.05], face: [0.5, -0.4, 0.3, 1.25, 0.55], hR: [-0.38, 1.02, -0.26], wR: [-0.15, 0.2, -0.95], hL: [0.24, 0.64, 0.5], fL: [0.16, 0, 0.26, 0, 0.15], fR: [-0.17, 0, -0.3, 0.2, -0.8] }, OIL_READY);
export const OIL_GONE = K({ pel: [0, 0.42, 0.08], pr: [0.45, 0.3, 0], ch: [0.75, 0.4, 0], face: [0.8, -1, 0.4, 1.6, 1.5], hR: [-0.06, 0.86, 0.6], wR: [0.05, 0.3, 0.95], hL: [0.46, 0.5, -0.1], fL: [0.16, 0, 0.34, 0, 0.15], fR: [-0.15, 0.05, -0.34, 0.9, -0.3] }, OIL_READY);

/** The sapper: the pick on its shoulder. */
export const PICK_READY = K({ pel: [0, 0.42, -0.06], ch: [0.6, 0.05, 0], hR: [-0.3, 0.6, 0.32], wR: [-0.35, 0.7, -0.62], hL: [0.46, 0.44, 0.3] });
export const PICK_STAND: Key[] = [[0, PICK_READY], [0.3, K({ pel: [0, 0.44, 0], hR: [-0.4, 0.82, 0.3], wR: [-0.4, 0.8, 0.4], face: [0.62, -0.9, 0.35, 1.4, 1.2] }, PICK_READY), 2], [1, PICK_READY, 2]];

/** The horn blower's call: feet planted, both hands to the horn, all of him bent back behind it. */
export const BLOWING = K({ pel: [0, 0.5, -0.1], pr: [-0.12, 0, 0], ch: [-0.18, 0, 0], hd: [-0.5, 0, 0], face: [0.1, -0.9, 0.2, 1.3, 0.35], hR: [-0.17, 0.98, 0.3], wR: [-0.2, -0.9, -0.3], hL: [0.18, 1.1, 0.42], fL: [0.17, 0, 0.16, 0, 0.45], fR: [-0.16, 0, -0.16, 0, -0.55], eR: [-0.9, -0.3, 0.1], eL: [0.9, -0.3, 0.1] });

/** The butcher: square on, the cleaver hung at the end of the big arm, the other hand opening and shutting. It lifts the blade to look at you over it. */
export const CLEAVE_READY = K({ pel: [0, 0.47, -0.05], pr: [0.1, -0.12, 0], ch: [0.42, -0.12, -0.04], hd: [-0.06, 0.05, 0], face: [0.35, 0, 0, 1.15, 0.85], hR: [-0.5, 0.4, 0.24], wR: [-0.2, -0.72, 0.62], hL: [0.52, 0.44, 0.3], fL: [0.22, 0, 0.12, 0, 0.4], fR: [-0.22, 0, -0.12, 0, -0.5], eR: [-0.9, 0, -0.4], eL: [0.9, 0, -0.4] });
const CLEAVE_UP = K({ pel: [0, 0.5, 0], ch: [0.3, -0.3, -0.08], hd: [-0.1, 0.15, 0.14], face: [0.7, -0.5, 0.2, 1.35, 1], hR: [-0.38, 0.78, 0.4], wR: [0.15, 0.9, 0.35] }, CLEAVE_READY);
export const CLEAVE_STAND: Key[] = [[0, CLEAVE_READY], [0.3, CLEAVE_UP, 2], [1, K({ hd: [-0.1, -0.15, -0.1] }, CLEAVE_UP)], [1.6, CLEAVE_READY, 2]];
