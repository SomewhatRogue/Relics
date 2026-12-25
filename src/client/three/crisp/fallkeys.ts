/**
 * The key poses of a hero down, by class (fallen.ts times them): each class's own fall, and what is the same for all of them, the free
 * arm put up for help and being sat up by a friend. He lies on his right side, so the left arm is the free one: what it held is let go
 * on the ground by him (each body's own business: its `face`, or its gear).
 */
import { FALLEN_C, KNEEL_C, KNEES_C } from './clerickeys';
import type { Fall } from './fallen';
import { FALLEN_K, KNEEL_K, KNEES_K } from './knighthurt';
import { FALLEN_M, KNEEL_M, KNEES_M, STAVES } from './magekeys';
import { K } from './knightkeys';
import type { KP } from './pose';
import { FALLEN, KNEEL, KNEES } from './rangerkeys';
import { FALLEN_R, KNEEL_R, KNEES_R } from './roguekeys';

/** The arm straight up out of the grass, the head lifted off the ground after it. */
const ask = (lie: KP): KP => K({ hL: [-0.36, 1.12, 0.1], eL: [0.7, 0.3, -0.5], ch: [lie.ch[0], lie.ch[1], lie.ch[2] - 0.16], hd: [lie.hd[0] - 0.1, lie.hd[1], lie.hd[2] - 0.5] }, lie);
/** Sat up on the ground, a knee drawn up, the right hand behind to hold him there. */
const sat = (lie: KP): KP => K({ pel: [0.02, lie.pel[1] + 0.03, -0.04], pr: [-0.1, 0.35, 0.08], ch: [0.14, 0.2, 0.05], hd: [0.12, 0.05, 0], hR: [-0.44, 0.16, -0.16], eR: [-0.6, 0.3, -0.7], hL: [0.18, 0.95, 0.44], eL: [0.8, -0.4, 0], fL: [0.22, 0, 0.5, 0, 0.15], fR: [-0.1, 0.02, 0.84, -0.75, -0.1] }, lie);
const fall = (knees: KP, lie: KP, kneel: KP, up: Partial<KP> = {}): Fall => ({ knees, lie, ask: ask(lie), sat: K(up, sat(lie)), kneel });
const staff = (p: KP, way: keyof typeof STAVES): KP => K({ wR: STAVES[way] }, p);

export const KNIGHT_FALL = fall(KNEES_K, FALLEN_K, KNEEL_K);
export const RANGER_FALL = fall(KNEES, FALLEN, KNEEL);
export const ROGUE_FALL = fall(KNEES_R, FALLEN_R, KNEEL_R);
export const MAGE_FALL = fall(KNEES_M, FALLEN_M, KNEEL_M), STAFF_FALL = fall(staff(KNEES_M, 'knees'), staff(FALLEN_M, 'fallen'), staff(KNEEL_M, 'kneel'));
export const CLERIC_FALL = fall(KNEES_C, FALLEN_C, KNEEL_C);
