/**
 * The crisp Mage's key poses off his spells (docs/design/crisp-figures.md): at ease and ready with each of the three, with it put
 * by, blinking, sliding, struck, fallen and up again. He stands tall with his feet together where the knight stands wide. The
 * casting hand is kept out at his right, clear of the hat's brim, because from behind it is the arm and the light you read him by. Spells are
 * castkeys.ts; magemoves.ts times them all by the room. A staff's way is written up its length, to the crystal (`up`).
 */
import type { MageKit } from '../../../shared/spellbook';
import { K } from './knightkeys';
import type { KP } from './pose';
import { FALLEN as DOWN, KNEEL as ONE_KNEE, KNEES as BUCKLE, STRUCK as KNOCKED, WINCE as DOUBLED } from './rangerkeys';

/** The staff's way, said by its crystal: a pose holds the way of its foot, as today's figure does. */
export const up = (x: number, y: number, z: number): number[] => [-x, -y, -z];
const FACE = [0, 0, 0, 0, 0], BOTH = [1, 0, 0, 0, 0], FLAT = [0, 0, 1, 0, 0];

export const BASE_M: KP = {
  pel: [0.02, 0.915, 0], pr: [0, -0.1, 0.03], ch: [0.02, -0.18, -0.02], hd: [0.04, 0.05, 0.02],
  hR: [-0.35, 1.12, 0.2], wR: [-0.42, 0.86, 0.28], hL: [0.27, 0.93, 0.1], sh: [0, 0, 1],
  fL: [0.1, 0, 0.1, 0, 0.3], fR: [-0.1, 0, -0.06, 0, -0.35], eR: [-0.8, -0.3, -0.5], eL: [0.8, 0.05, -0.6], face: FACE,
};
/** At ease: the wand up by his shoulder, the staff stood by him like a walking stick, the blade let down beside him. */
export const EASY_M: Record<MageKit, KP> = {
  wand: BASE_M,
  staff: K({ hR: [-0.4, 1.165, 0.16], wR: up(-0.05, 1, 0.03), eR: [-0.7, -0.6, -0.3] }, BASE_M),
  spellblade: K({ hR: [-0.38, 0.95, 0.1], wR: [-0.34, -0.72, 0.5], eR: [-0.8, 0.1, -0.6], face: FLAT }, BASE_M),
};
/** It is put by: his hands in front of him, one over the other, up his sleeves. */
export const AWAY_M = K({ hR: [-0.05, 1.05, 0.25], hL: [0.09, 1.02, 0.24], eR: [-0.9, -0.3, -0.2], eL: [0.9, -0.3, -0.2], ch: [0.03, -0.1, 0] }, BASE_M);

const WIDE: Partial<KP> = { fL: [0.13, 0, 0.2, 0, 0.1], fR: [-0.14, 0, -0.16, 0, -0.7] };
/** Ready: the wand levelled past his shoulder and the other palm out; the staff aslant in both hands; the blade up and out, a hand back for the spell. */
export const READY_M: Record<MageKit, KP> = {
  wand: K({ pel: [0, 0.875, 0], pr: [0.02, -0.28, 0], ch: [0.08, -0.42, 0], hd: [0.03, -0.02, 0], hR: [-0.38, 1.32, 0.34], wR: [-0.12, 0.62, 0.78], eR: [-0.8, -0.6, -0.2], hL: [0.2, 1.16, 0.38], eL: [0.8, -0.6, 0], ...WIDE }, BASE_M),
  staff: K({ pel: [0, 0.87, 0], pr: [0.02, -0.3, 0], ch: [0.08, -0.45, 0], hd: [0.03, -0.02, 0], hR: [-0.27, 1.3, 0.34], wR: up(-0.3, 0.92, 0.22), eR: [-0.9, -0.4, -0.2], hL: [-0.04, 0.95, 0.36], eL: [0.8, -0.6, 0], face: BOTH, ...WIDE }, BASE_M),
  spellblade: K({ pel: [0, 0.83, 0], pr: [0.03, -0.3, 0], ch: [0.12, -0.4, 0], hd: [0.03, -0.02, 0], hR: [-0.42, 1.06, 0.26], wR: [-0.24, 0.66, 0.71], eR: [-0.8, -0.3, -0.5], hL: [0.34, 1.2, 0.14], eL: [0.7, -0.3, -0.7], fL: [0.15, 0, 0.24, 0, 0.1], fR: [-0.16, 0, -0.2, 0, -0.75], face: FLAT }, BASE_M),
};

/** Straightening the hat, a hand to its brim; a hand down his beard; and the light at the end of it held up to be looked at. */
export const HAT_ON: Partial<KP> = { hL: [0.3, 1.7, 0.1], eL: [1, 0.1, 0.1] };
export const BEARD: Partial<KP> = { hR: [-0.03, 1.34, 0.26], eR: [-0.9, -0.5, 0.1] };
export const LOOK_AT: Record<MageKit, Partial<KP>> = {
  wand: { hR: [-0.2, 1.34, 0.36], wR: [0.1, 0.97, 0.2], eR: [-0.9, -0.5, 0] }, staff: { hR: [-0.32, 1.2, 0.24], wR: up(0.12, 0.98, 0.1), eR: [-0.8, -0.6, 0] },
  spellblade: { hR: [-0.3, 1.16, 0.3], wR: [-0.02, 0.99, 0.1], eR: [-0.9, -0.4, -0.2] },
};

/** Blinking: in on himself, arms crossed and turning; then out of it low, the arms and the robe thrown wide. */
export const FOLD = K({ pel: [0, 0.96, 0], pr: [0, 0.7, 0], ch: [0.12, 1.0, 0], hd: [0.3, 0.6, 0], hR: [0.08, 1.38, 0.2], wR: [0.3, 0.92, 0.1], hL: [-0.08, 1.32, 0.2], eR: [-0.7, -0.6, 0.2], eL: [0.7, -0.6, 0.2], fL: [0.05, 0.05, 0.03, 0.6, 0.2], fR: [-0.05, 0.05, -0.03, 0.6, -0.2] }, BASE_M);
export const BURST = K({ pel: [0, 0.7, 0], pr: [0.08, -0.2, 0], ch: [0.24, -0.25, 0], hd: [-0.08, 0, 0], hR: [-0.58, 1.22, 0.1], wR: [-0.62, 0.62, 0.45], hL: [0.6, 1.2, 0.06], eR: [-0.4, -0.5, -0.7], eL: [0.4, -0.5, -0.7], fL: [0.16, 0, 0.28, 0, 0.2], fR: [-0.17, 0, -0.24, 0.2, -0.6] }, BASE_M);

/** Out of a sprint: down on the back shin and the lead leg shot out in front, whatever his hands are doing. */
export const LOW_M: Partial<KP> = { pel: [0, 0.4, 0], fL: [0.1, 0.02, 0.7, -0.35, 0], fR: [-0.14, 0.03, -0.3, 1.1, -0.35] };

/** Knocked, then doubled over it; his knees going; on his side with an arm flung out; and up on a knee and his free hand. */
const as = (o: Partial<KP>, b: KP): KP => K({ face: FACE, ...o }, b);
export const STRUCK_M = as({ hR: [-0.54, 1.24, 0.1], wR: [-0.75, 0.6, 0.2], hL: [0.5, 1.3, 0.1] }, KNOCKED);
export const WINCE_M = as({ hR: [-0.34, 1.02, 0.24], wR: [-0.5, 0.75, 0.45], hL: [0.08, 1.06, 0.26], eL: [0.9, -0.2, 0] }, DOUBLED);
export const KNEES_M = as({ hR: [-0.36, 0.72, 0.32], wR: [-0.8, 0.4, 0.4], hL: [0.3, 0.62, 0.36] }, BUCKLE);
export const FALLEN_M = as({ hR: [-0.86, 0.05, 0.55], wR: [-0.93, 0, 0.36], hL: [-0.16, 0.08, 0.5] }, DOWN);
export const KNEEL_M = as({ hR: [-0.34, 0.82, 0.36], wR: [-0.25, 0.9, 0.3], hL: [0.26, 1.2, 0.2], eL: [0.9, 0, 0] }, ONE_KNEE);
/** Stunned: hung forward over his own beard, both arms loose (magemoves.ts has him reel). */
export const DAZED_M = as({ pel: [0, 0.86, -0.02], pr: [0.06, 0, 0], ch: [0.42, 0, 0], hd: [0.55, 0, 0], hR: [-0.38, 0.86, 0.26], wR: [-0.5, 0.3, 0.8], eR: [-0.8, 0.1, -0.5], hL: [0.36, 0.76, 0.24], eL: [0.8, 0.1, -0.5], fL: [0.13, 0, 0.1, 0, 0.35], fR: [-0.13, 0, -0.1, 0, -0.45] }, BASE_M);
/** (The staff goes down with him along the ground, and he comes up by it.) */
export const STAVES: Record<'struck' | 'wince' | 'knees' | 'fallen' | 'kneel', number[]> = { struck: up(-0.6, 0.76, 0.2), wince: up(-0.4, 0.86, 0.3), knees: up(-0.7, 0.6, 0.35), fallen: up(-0.93, 0.02, 0.36), kneel: up(-0.12, 0.98, 0.12) };
/** The spellblade's magic takes a blow for him: the blade up across him, his palm to the shell. */
export const WARD_M = K({ pel: [0, 0.8, -0.08], pr: [0, -0.2, 0], ch: [-0.04, -0.3, 0], hd: [0.12, 0, 0], hR: [-0.36, 1.3, 0.36], wR: [0.55, 0.8, 0.2], hL: [0.3, 1.45, 0.42], eR: [-0.9, -0.4, 0], eL: [0.9, -0.4, 0] }, READY_M.spellblade);
