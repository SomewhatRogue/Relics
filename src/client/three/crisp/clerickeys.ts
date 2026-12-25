/**
 * The crisp Cleric's key poses off his blows (docs/design/crisp-figures.md): at ease and ready with each of his three kits, with it put
 * by, the light held up over him and struck, knelt over a friend, sliding, hurt, fallen and up again. He stands wide and square, his weight
 * low. In a pose of his `sh` throws what is on the chain and `face` is [the mace's light, the coals, the light in his palm]
 * (crispcleric.ts). Blows are clericblows.ts, skills clericskills.ts; clericmoves.ts times them all by the room.
 */
import type { ClericKit } from './clericarms';
import { K } from './knightkeys';
import type { KP } from './pose';
import { FALLEN as DOWN, KNEEL as ONE_KNEE, KNEES as BUCKLE, STRUCK as KNOCKED, WINCE as DOUBLED } from './rangerkeys';

const HANGS = [0, 0, 0], REST = [0, 0.3, 0, 0, 0];
export const lit = (mace: number, coals: number, palm = 0): number[] => [mace, coals, palm, 0, 0];

/** At ease: the mace laid on his right shoulder, the censer hung from his left hand. */
export const BASE_C: KP = {
  pel: [0.02, 0.885, 0], pr: [0, -0.05, 0.03], ch: [0.03, -0.12, -0.02], hd: [0.04, 0.04, 0.01],
  hR: [-0.37, 1.17, 0.25], wR: [-0.1, 0.84, -0.52], hL: [0.4, 0.98, 0.16], sh: HANGS,
  fL: [0.17, 0, 0.1, 0, 0.35], fR: [-0.17, 0, -0.08, 0, -0.5], eR: [-0.8, -0.6, -0.1], eL: [0.9, 0, -0.5], face: REST,
};
/** The sword on the same shoulder; the flail's haft over it, the ball hung down behind him. */
export const EASY_C: Record<ClericKit, KP> = {
  mace: BASE_C, censer: K({ hR: [-0.36, 1.12, 0.26], wR: [-0.12, 0.8, -0.58] }, BASE_C),
  flail: K({ hR: [-0.38, 1.36, 0.1], wR: [-0.16, 0.3, -0.94], eR: [-0.6, -0.7, 0.3], hL: [0.37, 0.92, 0.12], eL: [0.8, 0.05, -0.6] }, BASE_C),
};
/** Put by: the right hand easy at his side, the other with the censer, or its thumb in his belt. */
export const AWAY_C: Record<ClericKit, KP> = {
  mace: K({ hR: [-0.4, 0.9, 0.08], eR: [-0.8, 0.05, -0.6] }, BASE_C), censer: K({ hR: [-0.38, 0.9, 0.1], eR: [-0.8, 0.05, -0.6] }, BASE_C),
  flail: K({ hR: [-0.4, 0.92, 0.12], eR: [-0.8, 0.05, -0.6], hL: [0.24, 0.98, 0.17], eL: [0.9, 0, -0.5] }, BASE_C),
};

const WIDE: Partial<KP> = { fL: [0.18, 0, 0.24, 0, 0.12], fR: [-0.2, 0, -0.2, 0, -0.75] };
const SET = K({ pel: [0, 0.83, 0], pr: [0.02, -0.3, 0], ch: [0.1, -0.42, 0], hd: [0.02, -0.03, 0], ...WIDE }, BASE_C);
/** Ready: the mace up and out over his shoulder, the censer before him; the sword on guard; the haft up, the ball hung clear. */
export const READY_C: Record<ClericKit, KP> = {
  mace: K({ hR: [-0.46, 1.32, 0.1], wR: [-0.28, 0.93, 0.18], eR: [-0.9, -0.4, -0.3], hL: [0.3, 1.2, 0.4], eL: [0.8, -0.5, 0] }, SET),
  censer: K({ hR: [-0.46, 1.06, 0.14], wR: [-0.34, 0.86, 0.36], eR: [-0.8, -0.3, -0.6], hL: [0.28, 1.22, 0.42], eL: [0.8, -0.5, 0] }, SET),
  flail: K({ hR: [-0.45, 1.24, 0.14], wR: [-0.38, 0.86, 0.28], eR: [-0.9, -0.3, -0.4], hL: [0.24, 1.2, 0.4], eL: [0.8, -0.5, 0] }, SET),
};

const HELD = K({ pel: [0, 0.82, 0], pr: [0, -0.1, 0], ch: [-0.04, -0.12, -0.03], hd: [-0.14, 0.05, 0], fL: [0.19, 0, 0.2, 0, 0.15], fR: [-0.2, 0, -0.18, 0, -0.6], eL: [-0.6, 0.3, -1] }, BASE_C);
/** The light held up over him, for it is round him and not before him (the room's guard is every way): the censer high, or his bare palm; what he fights with kept low and ready. */
export const LIGHT_UP: Record<ClericKit, KP> = {
  mace: K({ hL: [0.52, 1.84, 0.1], hR: [-0.46, 1.1, 0.24], wR: [-0.36, 0.78, 0.5], eR: [-0.9, -0.2, -0.4], face: lit(0, 1, 1) }, HELD),
  censer: K({ hL: [0.52, 1.84, 0.1], hR: [-0.48, 1.0, 0.18], wR: [-0.4, 0.7, 0.58], eR: [-0.9, -0.1, -0.5], face: lit(0, 1, 1) }, HELD),
  flail: K({ hL: [0.36, 1.9, 0.12], hR: [-0.47, 1.1, 0.2], wR: [-0.5, 0.6, 0.62], eR: [-0.9, -0.2, -0.4], face: lit(0, 0, 1.2) }, HELD),
};
/** A blow taken on it: driven down under it, the arm giving. */
export const BORNE: Partial<KP> = { pel: [0, 0.66, -0.1], pr: [0.1, -0.1, 0], ch: [0.22, -0.1, 0.08], hd: [0.2, 0.1, 0], hL: [0.46, 1.6, 0.16], fL: [0.2, 0, 0.24, 0, 0.15], fR: [-0.21, 0, -0.3, 0.2, -0.6] };

/** Knelt by a friend who is out, the light let down over them; what he fights with stood on the ground by him. */
export const OVER: Record<ClericKit, KP> = (() => {
  const B = K({ pel: [0.02, 0.5, -0.06], pr: [0.1, 0, 0], ch: [0.34, 0.1, 0], hd: [0.24, 0, 0], hL: [0.06, 1.2, 0.6], eL: [0.9, -0.2, 0], eR: [-0.9, 0.1, -0.2], fL: [0.17, 0, 0.3, 0, 0.12], fR: [-0.15, 0.02, -0.32, 1, -0.1], face: lit(0.3, 1, 0.9) }, BASE_C);
  return { mace: K({ hR: [-0.5, 0.64, -0.04], wR: [-0.04, -1, -0.03] }, B), censer: K({ hR: [-0.48, 0.98, -0.2], wR: [0, -1, -0.02] }, B), flail: K({ hL: [0.12, 0.92, 0.58], hR: [-0.12, 0.9, 0.56], eR: [-0.9, -0.2, 0], face: lit(0, 0, 1) }, B) };
})();

/** Stood a while: he looks the censer over, held up; or his fist to his breast and his head bowed. */
export const TEND: Partial<KP> = { hL: [0.22, 1.5, 0.36], eL: [1, -0.3, 0] };
export const BOWED: Partial<KP> = { hL: [0.03, 1.27, 0.25], eL: [0.9, -0.3, 0] };

/** Out of a run: down on the back shin and the lead leg shot out in front, whatever his hands are doing. */
export const LOW_C: Partial<KP> = { pel: [0, 0.42, 0], fL: [0.12, 0.02, 0.7, -0.35, 0], fR: [-0.16, 0.03, -0.3, 1.1, -0.35] };
/** Up out of the roll on bent knees. */
export const CAUGHT: Partial<KP> = { pel: [0, 0.6, 0], pr: [0.12, -0.3, 0], ch: [0.3, -0.35, 0], fL: [0.19, 0, 0.32, 0, 0.2], fR: [-0.2, 0, -0.22, 0.2, -0.6] };

/** Knocked, then doubled over it; his knees going; on his side with an arm flung out; and up on a knee. */
const as = (o: Partial<KP>, b: KP): KP => K({ sh: HANGS, face: REST, ...o }, b);
export const STRUCK_C = as({ hR: [-0.58, 1.2, 0.08], wR: [-0.75, 0.6, 0.2], hL: [0.56, 1.26, 0.1] }, KNOCKED);
export const WINCE_C = as({ hR: [-0.42, 1.0, 0.24], wR: [-0.5, 0.6, 0.6], hL: [0.14, 1.06, 0.3], eL: [0.9, -0.2, 0] }, DOUBLED);
export const KNEES_C = as({ hR: [-0.4, 0.72, 0.32], wR: [-0.8, 0.2, 0.5], hL: [0.36, 0.74, 0.36] }, BUCKLE);
export const FALLEN_C = as({ pel: [0.02, 0.18, 0], hR: [-0.86, 0.07, 0.55], wR: [-0.6, 0.03, 0.8], hL: [-0.12, 0.12, 0.56], fL: [0.6, 0.12, 0.08, 0, 0] }, DOWN);
export const KNEEL_C = as({ hR: [-0.4, 0.8, 0.34], wR: [-0.1, 0.99, 0.1], hL: [0.3, 0.92, 0.4], eL: [0.9, 0, 0] }, ONE_KNEE);
/** Stunned: his head hung, the mace dragging at his arm (clericmoves.ts has him reel). */
export const DAZED_C = as({ pel: [0, 0.8, -0.03], pr: [0.07, 0, 0], ch: [0.44, 0, 0], hd: [0.55, 0, 0], hR: [-0.42, 0.78, 0.24], wR: [-0.4, -0.7, 0.5], eR: [-0.8, 0.1, -0.5], hL: [0.42, 0.78, 0.24], eL: [0.8, 0.1, -0.5], fL: [0.2, 0, 0.14, 0, 0.35], fR: [-0.2, 0, -0.14, 0, -0.5] }, BASE_C);
