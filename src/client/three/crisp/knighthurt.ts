/**
 * The crisp Warrior's key poses when it goes badly: rocked back on one foot by a blow, stunned, his knees going, over on his side with
 * the sword and the shield out of his hands, and up on one knee; and going in behind the shield. `face` is what he has let go of:
 * [the weapon, the shield, the left hand off a two-handed grip], 0 held to 1 on the ground by him (crispknightbody.ts).
 */
import type { KnightKit } from './knightarms';
import { BASE, K, up } from './knightkeys';
import type { KP } from './pose';

const HELD = [0, 0, 0, 0, 0], LOOSE = [0, 0, 1, 0, 0], LOST = [1, 1, 1, 0, 0];
type Way = Record<KnightKit, KP>;
/** One pose for the three kits: the sword's, and what the other two hold otherwise. */
const ways = (sword: KP, great: Partial<KP>, spear: Partial<KP>): Way => ({ sword: up(sword), greatsword: up(K(great, sword)), spear: up(K(spear, sword)) });

/** The blow takes him: thrown back onto the right foot, the left off the ground, arms wide, the shield knocked out to his side. */
export const STRUCK_K = ways(
  K({ pel: [-0.05, 0.8, -0.2], pr: [-0.16, 0.12, -0.05], ch: [-0.4, 0.25, 0.14], hd: [0.16, 0.3, 0.1], hR: [-0.6, 1.24, 0.02], wR: [-0.75, 0.55, 0.35], eR: [-0.6, -0.6, -0.4], hL: [0.54, 1.12, 0.08], sh: [0.86, 0.25, 0.45], eL: [0.6, -0.6, -0.4], fL: [0.2, 0.16, 0.3, -0.5, 0.25], fR: [-0.17, 0, -0.36, 0.05, -0.6], face: HELD }),
  { hR: [-0.3, 1.36, 0.16], wR: [-0.5, 0.78, -0.36], hL: [-0.2, 1.1, 0.24], eR: [-0.9, -0.3, -0.3], eL: [0.7, -0.7, 0.1] }, { wR: [-0.4, 0.9, 0.1] });
/** And gathers himself: down over his knees, the shield dragged back in front of him. */
export const WINCE_K = ways(
  K({ pel: [0, 0.75, -0.12], pr: [0.1, -0.25, 0], ch: [0.42, -0.35, -0.05], hd: [0.28, -0.05, 0], hR: [-0.44, 0.94, 0.18], wR: [-0.4, 0.3, 0.86], hL: [0.22, 1.1, 0.42], sh: [0.24, 0.16, 1], fL: [0.18, 0, 0.18, 0, 0.2], fR: [-0.2, 0, -0.38, 0.25, -0.6], face: HELD }),
  { hR: [-0.26, 1.14, 0.3], wR: [-0.3, 0.86, -0.3], hL: [-0.2, 0.92, 0.38], eR: [-0.9, -0.3, -0.3], eL: [0.6, -0.8, 0.2] }, { hR: [-0.42, 1.0, 0.1], wR: [0.1, 0.5, 0.86] });
/** Stunned: his head hung, the point dragging, the shield let down along his leg (knightmoves.ts has him reel). */
export const DAZED_K = ways(
  K({ pel: [0, 0.78, -0.04], pr: [0.08, 0, 0], ch: [0.46, 0, 0], hd: [0.6, 0, 0], hR: [-0.42, 0.72, 0.24], wR: [-0.45, -0.75, 0.42], eR: [-0.7, 0, -0.6], hL: [0.4, 0.74, 0.2], sh: [0.7, -0.2, 0.7], eL: [0.8, 0, -0.5], fL: [0.2, 0, 0.14, 0, 0.35], fR: [-0.2, 0, -0.16, 0, -0.5], face: HELD }),
  { hR: [-0.16, 0.86, 0.36], wR: [-0.1, -0.94, 0.3], hL: [-0.12, 1.02, 0.32] }, { hR: [-0.42, 0.9, 0.3], wR: [-0.12, -0.92, 0.3] });

/** His knees go; over on his right side, both hands empty; and up on a knee, his weight on the sword stood in the ground. */
export const KNEES_K = K({ pel: [0, 0.46, -0.06], pr: [0.1, 0.1, 0.08], ch: [0.5, 0.2, 0.12], hd: [0.62, 0.1, 0.1], hR: [-0.46, 0.62, 0.3], wR: [-0.6, -0.35, 0.7], hL: [0.42, 0.66, 0.34], sh: [0.55, 0.2, 0.8], fL: [0.15, 0.02, -0.34, 1.2, 0.1], fR: [-0.15, 0.02, -0.38, 1.2, -0.1], face: [0.1, 0, 1, 0, 0] });
export const FALLEN_K = K({ pel: [0.02, 0.2, 0], pr: [0.05, 0.42, 1.4], ch: [0.12, 0.5, 1.2], hd: [0.2, 0.6, 1.42], hR: [-0.86, 0.09, 0.56], wR: [-0.9, 0.02, 0.4], hL: [-0.12, 0.16, 0.54], sh: [0.2, 0.95, 0.2], eR: [-0.3, 0.6, 0.3], eL: [0.4, 0.7, 0], fL: [0.6, 0.14, 0.1, 0, 0], fR: [0.78, 0.02, -0.18, 0, 0], face: LOST });
export const KNEEL_K = K({ pel: [0.02, 0.52, -0.05], pr: [0.12, 0, 0], ch: [0.36, -0.1, 0], hd: [0.12, 0, 0], hR: [-0.36, 0.98, 0.42], wR: [-0.05, -1, 0.08], eR: [-0.9, 0, -0.2], hL: [0.34, 0.86, 0.34], sh: [0.4, 0.1, 0.9], fL: [0.17, 0, 0.32, 0, 0.1], fR: [-0.15, 0.02, -0.32, 1.0, -0.1], face: LOOSE });
/** Knelt to get a friend up: the shield on his back, a hand on his own knee. */
export const HELP_K = K({ hR: [-0.2, 0.7, 0.4], eR: [-0.9, 0.2, -0.3] }, KNEEL_K);

/** Going in behind the shield: low, the left shoulder leading into the back of it, the weapon trailed. His legs are the run's (knightwoes.ts). */
export const CHARGE_K = ways(
  K({ pel: [0, 0.7, 0.06], pr: [0.3, -0.35, 0], ch: [0.66, -0.95, 0.06], hd: [0.2, -0.05, 0], hR: [-0.5, 0.9, -0.3], wR: [-0.4, -0.1, -0.9], eR: [-0.6, 0.5, -0.6], hL: [0.1, 1.06, 0.62], sh: [0.06, 0.2, 1], eL: [0.8, -0.5, 0.1], face: HELD }),
  // (No shield: the flat of it braced across him, his left forearm behind the blade.)
  { ch: [0.62, -0.75, 0.04], hR: [-0.36, 0.86, 0.36], wR: [0.72, 0.6, 0.36], eR: [-0.9, -0.2, -0.3], hL: [0.24, 1.26, 0.5], eL: [0.9, -0.3, 0], face: LOOSE },
  { hR: [-0.48, 0.98, -0.16], wR: [-0.06, 0.3, 0.95], eR: [-0.6, 0.4, -0.7] });
/** The end of it: heels dug in, the shield still out where it struck. */
export const DUG_K = ways(
  K({ pel: [0, 0.72, -0.06], pr: [-0.05, -0.35, 0], ch: [0.18, -0.6, 0.02], hd: [0.05, -0.05, 0], hR: [-0.52, 1.0, -0.1], wR: [-0.6, 0.35, 0.6], hL: [0.18, 1.16, 0.56], sh: [0.12, 0.16, 1], fL: [0.18, 0, 0.4, -0.25, 0.1], fR: [-0.21, 0, -0.26, 0, -0.75], face: HELD }),
  { hR: [-0.34, 1.0, 0.36], wR: [0.6, 0.76, 0.26], hL: [0.22, 1.36, 0.46], eR: [-0.9, -0.2, -0.3], face: LOOSE }, { hR: [-0.46, 1.02, -0.06], wR: [0.1, 0.3, 0.95] });
