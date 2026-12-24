/**
 * The crisp Ranger shooting: each bow's key poses. The longbow is a long haul, side on: the arrow set, the bow coming
 * up, half drawn at the breast, then hauled to the jaw with the back opened, the elbow high behind and the weight sunk
 * between her feet. The short bow is tipped over and snapped to the chest. The crossbow comes up into the shoulder, her cheek
 * down to it; it kicks; and it is wound, on its stirrup standing still or at the hip as she goes. `face`: crispranger.ts.
 */
import type { BowKind } from './bowshape';
import { K } from './knightkeys';
import type { KP } from './pose';
import { BASE_R } from './rangerkeys';

export interface Shots {
  /** An arrow on the string, the bow low; coming up; half drawn; full. */
  set: KP; lift: KP; half: KP; full: KP;
  /** The string gone, and the bow left to fall. */
  loose: KP; after: KP;
  /** How long to fetch an arrow over the shoulder and set it (s), when none is on. */
  fetch: number;
}
const LSET = K({ pel: [0, 0.86, 0], pr: [0.02, -0.4, 0], ch: [0.14, -0.65, 0], hd: [0.12, -0.05, 0], hL: [0.06, 0.98, 0.42], sh: [0.05, -0.4, 0.9], eL: [0.8, -0.5, 0], hR: [-0.08, 0.98, 0.3], eR: [-0.9, 0.1, -0.5], face: [0.6, 0.17, 1, 0, 0], fL: [0.13, 0, 0.24, 0, 0.1], fR: [-0.15, 0, -0.18, 0, -0.8] }, BASE_R);
const LLIFT = K({ pel: [0, 0.88, 0], pr: [0, -0.5, 0], ch: [0.08, -0.8, 0], hd: [0.08, 0, 0], hL: [0.0, 1.14, 0.54], sh: [0, -0.16, 0.99], hR: [-0.1, 1.14, 0.3], eR: [-1, 0.1, -0.2], eL: [0.7, -0.7, 0], face: [0.55, 0.26, 1, 0, 0], fL: [0.13, 0, 0.26, 0, 0.08], fR: [-0.16, 0, -0.2, 0, -0.95] }, LSET);
const LHALF = K({ pel: [0, 0.87, -0.01], pr: [0, -0.62, 0], ch: [0.03, -0.95, 0], hd: [0.05, 0, 0], hL: [-0.03, 1.27, 0.6], sh: [0, -0.04, 1], hR: [-0.1, 1.28, 0.18], eR: [-1, 0.12, -0.25], face: [0.52, 0.42, 1, 0, 0], fL: [0.14, 0, 0.29, 0, 0.1], fR: [-0.18, 0, -0.25, 0, -1.05] }, LLIFT);
const LFULL = K({ pel: [0.07, 0.78, -0.06], pr: [0, -0.85, 0.06], ch: [-0.18, -1.32, 0.1], hd: [-0.03, -0.04, -0.08], hL: [-0.06, 1.49, 0.59], sh: [-0.02, 0.17, 0.98], hR: [-0.1, 1.44, -0.1], eR: [-0.95, 0.6, -0.55], face: [0.46, 0.73, 1, 0, 0], fL: [0.22, 0, 0.36, 0, 0.12], fR: [-0.24, 0, -0.38, 0, -1.2] }, LHALF);
const LLOOSE = K({ pel: [0.06, 0.79, -0.02], pr: [0, -0.9, 0], ch: [-0.12, -1.42, 0.08], hd: [0, -0.02, 0], hL: [0.03, 1.42, 0.7], sh: [0.04, -0.12, 0.99], hR: [-0.44, 1.5, -0.42], eR: [-0.5, 0.7, -0.4], face: [0.3, 0, 0, 0, 0] }, LFULL);
const LAFTER = K({ pel: [0.04, 0.81, 0], pr: [0, -0.75, 0], ch: [-0.04, -1.1, 0.04], hL: [0.05, 1.36, 0.64], sh: [0.06, -0.62, 0.78], hR: [-0.46, 1.36, -0.34], eR: [-0.6, 0.4, -0.3], face: [0.35, 0, 0, 0, 0] }, LLOOSE);

const SSET = K({ pel: [0, 0.8, 0], pr: [0.03, -0.3, 0], ch: [0.2, -0.5, 0], hd: [0.1, -0.05, 0], hL: [0.04, 1.08, 0.48], sh: [0.02, -0.25, 0.97], eL: [0.8, -0.5, 0], hR: [-0.1, 1.05, 0.3], eR: [-0.9, 0.2, -0.4], face: [0.95, 0.2, 1, 0, 0], fL: [0.14, 0, 0.24, 0, 0.1], fR: [-0.15, 0, -0.2, 0.1, -0.7] }, BASE_R);
const SHALF = K({ pel: [0, 0.81, 0], ch: [0.14, -0.7, 0], hL: [0.0, 1.2, 0.57], sh: [0, -0.08, 1], hR: [-0.12, 1.2, 0.26], eR: [-1, 0.1, -0.2], face: [0.86, 0.36, 1, 0, 0] }, SSET);
const SFULL = K({ pel: [0.02, 0.76, -0.02], pr: [0.03, -0.5, 0], ch: [0.06, -1.0, 0.03], hd: [0.04, -0.03, 0], hL: [-0.04, 1.39, 0.63], sh: [0, 0.05, 1], hR: [-0.14, 1.36, 0.0], eR: [-1, 0.55, -0.45], face: [0.72, 0.62, 1, 0, 0], fL: [0.18, 0, 0.28, 0, 0.1], fR: [-0.2, 0, -0.26, 0.1, -0.75] }, SHALF);
const SLOOSE = K({ pel: [0, 0.77, 0.04], ch: [0.04, -1.05, 0.05], hL: [0.0, 1.32, 0.7], sh: [0.05, -0.1, 1], hR: [-0.46, 1.36, -0.16], eR: [-0.6, 0.6, -0.4], face: [0.6, 0, 0, 0, 0] }, SFULL);
const SAFTER = K({ pel: [0, 0.79, 0.02], ch: [0.12, -0.8, 0], hL: [0.05, 1.2, 0.62], sh: [0.1, -0.35, 0.93], hR: [-0.42, 1.3, -0.1], face: [0.7, 0, 0, 0, 0] }, SLOOSE);

const XSET = K({ pel: [0, 0.82, 0], pr: [0.02, -0.25, 0], ch: [0.12, -0.45, 0], hd: [0.05, 0, 0], hL: [0.06, 1.04, 0.46], sh: [0.18, -0.3, 0.93], eL: [0.8, -0.6, 0], hR: [-0.16, 1.0, 0.2], eR: [-0.9, 0, -0.5], face: [0, 0, 1, 0, 0], fL: [0.14, 0, 0.22, 0, 0.12], fR: [-0.15, 0, -0.18, 0, -0.7] }, BASE_R);
const XLIFT = K({ pel: [0, 0.8, 0], ch: [0.12, -0.6, 0], hL: [-0.04, 1.28, 0.54], sh: [0.02, -0.05, 1], hR: [-0.14, 1.26, 0.28], eR: [-1, 0, -0.2] }, XSET);
const XFULL = K({ pel: [0, 0.74, 0.03], pr: [0.05, -0.4, 0], ch: [0.2, -0.72, 0], hd: [0.16, -0.06, 0.16], hL: [-0.1, 1.33, 0.56], sh: [0, 0.02, 1], hR: [-0.14, 1.32, 0.3], eR: [-1, 0.15, -0.2], eL: [0.6, -0.9, 0], fL: [0.15, 0, 0.34, 0, 0.08], fR: [-0.18, 0, -0.34, 0.12, -0.8] }, XLIFT);
const XKICK = K({ pel: [0, 0.76, -0.08], pr: [-0.04, -0.45, 0], ch: [-0.12, -0.85, 0.05], hd: [-0.06, 0, 0.05], hL: [-0.08, 1.46, 0.44], sh: [0.04, 0.5, 0.86], hR: [-0.16, 1.4, 0.18] }, XFULL);
const XAFTER = K({ pel: [0, 0.79, 0], ch: [0.12, -0.6, 0], hL: [0.02, 1.16, 0.5], sh: [0.12, -0.12, 0.98], hR: [-0.16, 1.12, 0.24] }, XFULL);

export const SHOTS: Record<BowKind, Shots> = {
  longbow: { set: LSET, lift: LLIFT, half: LHALF, full: LFULL, loose: LLOOSE, after: LAFTER, fetch: 0.34 },
  shortbow: { set: SSET, lift: SSET, half: SHALF, full: SFULL, loose: SLOOSE, after: SAFTER, fetch: 0.12 },
  crossbow: { set: XSET, lift: XLIFT, half: XLIFT, full: XFULL, loose: XKICK, after: XAFTER, fetch: 0 },
};
/** Winding: bent over it with a foot in the stirrup, both hands to the handles; or walking, the butt at her hip, the right hand turning. */
export const WIND_STOOD = K({ pel: [0, 0.76, -0.12], pr: [0.2, 0, 0], ch: [0.62, 0, 0], hd: [0.5, 0, 0], hL: [0.2, 0.85, 0.3], hR: [-0.2, 0.85, 0.3], sh: [0, -1, 0.08], eL: [1, 0.35, -0.3], eR: [-1, 0.35, -0.3], face: [0, 0, 1, 1, 0], fL: [0.17, 0, -0.1, 0, 0.4], fR: [-0.02, 0.05, 0.3, -0.1, 0] }, BASE_R);
export const WIND_WALK = K({ ch: [0.16, -0.35, 0], hd: [0.2, -0.1, 0], hL: [0.08, 1.02, 0.5], sh: [0.12, -0.12, 0.98], eL: [0.8, -0.6, 0], hR: [-0.1, 1.04, 0.1], eR: [-1, 0.1, -0.5], face: [0, 0, 1, 0, 0] }, BASE_R);
/** An arrow sent high: the sky over her, for the skill that rains them (shared/skillkit.ts VOLLEY). */
export const SKY = K({ pel: [0, 0.8, -0.04], ch: [-0.4, -1.15, 0.1], hd: [-0.45, -0.05, 0.05], hL: [-0.02, 1.78, 0.36], sh: [0, 0.8, 0.6], hR: [-0.1, 1.4, -0.1], eR: [-0.9, 0.1, -0.6], face: [0.15, 0.66, 1, 0, 0] }, LFULL);
