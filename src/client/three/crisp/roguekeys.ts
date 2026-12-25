/**
 * The crisp Rogue's key poses off his weapons (docs/design/crisp-figures.md): how he stands with each kit, at ease, with them put by,
 * the dash, the slide, hurt, fallen and got up again. Low, elbows wide, a blade out at either side: from behind that is what he is.
 * `wR` is the way the right blade points, `sh` the left one (or the pipe's far end), `face[0]` how much of the pipe is at his mouth.
 */
import { K } from './knightkeys';
import type { KP } from './pose';
import type { RogueKit } from './roguearms';

/** The other way about: his left for his right. */
export const mirror = (p: KP): KP => {
  const x = ([a, b, c]: number[]) => [-a, b, c], r = ([a, b, c]: number[]) => [a, -b, -c], f = ([a, b, c, d, e]: number[]) => [-a, b, c, d, -e];
  return { pel: x(p.pel), pr: r(p.pr), ch: r(p.ch), hd: r(p.hd), hR: x(p.hL), wR: x(p.sh), hL: x(p.hR), sh: x(p.wR), fL: f(p.fR), fR: f(p.fL), eR: x(p.eL), eL: x(p.eR), face: p.face.slice() };
};

/** On guard: coiled over bent knees, the left side leading, the right blade out and up, the left turned back along its arm. */
const G: KP = {
  pel: [0, 0.66, -0.02], pr: [0.12, -0.3, 0], ch: [0.42, -0.42, 0.03], hd: [0.02, -0.06, 0],
  hR: [-0.55, 0.96, 0.02], wR: [-0.62, 0.62, 0.42], hL: [0.5, 0.94, 0.34], sh: [0.72, -0.22, -0.52],
  fL: [0.22, 0, 0.3, 0, 0.3], fR: [-0.25, 0, -0.29, 0.3, -0.8], eR: [-0.75, 0.02, -0.75], eL: [0.95, 0.0, -0.5], face: [0, 0, 0, 0, 0],
};
export const READY_R: Record<RogueKit, KP> = {
  daggers: G,
  // The claws: hands higher and wider, both fans open.
  rapier: K({ pel: [0, 0.62, -0.02], ch: [0.5, -0.3, 0.02], hR: [-0.56, 1.14, 0.02], wR: [-0.66, 0.7, 0.2], hL: [0.56, 0.82, 0.34], sh: [0.85, 0.05, 0.4], eR: [-0.7, 0.0, -0.8], eL: [0.9, 0.2, -0.5] }, G),
  // The sword low and out, the pipe up in the left like a short stave.
  poisoner: K({ hR: [-0.53, 0.88, 0.02], wR: [-0.72, 0.3, 0.5], hL: [0.46, 0.96, 0.3], sh: [0.6, 0.72, 0.3] }, G),
};
/** At ease, never quite straight: weight on one leg, the blades let hang out from him. */
const E = K({ pel: [0.03, 0.78, 0], pr: [0.06, -0.16, 0.05], ch: [0.26, -0.24, -0.04], hd: [0.03, 0.04, 0.02], hR: [-0.44, 0.86, 0.05], wR: [-0.62, -0.42, 0.55], hL: [0.43, 0.9, 0.16], sh: [0.66, -0.4, -0.55], eR: [-0.6, -0.15, -0.8], eL: [0.7, -0.15, -0.7], fL: [0.2, 0, 0.2, 0, 0.35], fR: [-0.19, 0, -0.16, 0, -0.6] }, G);
export const EASY_R: Record<RogueKit, KP> = {
  daggers: E,
  rapier: K({ hR: [-0.46, 0.88, 0.1], wR: [-0.7, -0.5, 0.4], hL: [0.46, 0.92, 0.2], sh: [0.72, -0.45, 0.4] }, E),
  poisoner: K({ hL: [0.42, 0.92, 0.16], sh: [0.5, 0.84, 0.2], wR: [-0.6, -0.46, 0.55] }, E),
};
/** With them put by: slouched on one leg, a hand at his belt by the hilts with the elbow out, the other let hang. */
export const AWAY_R = K({ pel: [-0.05, 0.79, 0], pr: [0.08, 0.14, -0.09], ch: [0.26, 0.2, 0.06], hd: [0.04, -0.04, -0.03], hR: [-0.27, 0.93, -0.02], eR: [-1, 0.1, -0.45], hL: [0.36, 0.72, 0.16], eL: [0.9, 0, -0.6], wR: [-0.3, -0.9, 0.2], sh: [0.3, -0.9, 0.2], fL: [0.23, 0, 0.2, 0, 0.5], fR: [-0.15, 0, -0.08, 0, -0.45] }, E);
/** Hands by his sides, for a walk with nothing in them. */
export const LOOSE = K({ pr: [0.06, 0, 0], ch: [0.2, -0.05, 0], hR: [-0.32, 0.88, 0.04], eR: [-0.9, 0.1, -0.6], hL: [0.32, 0.88, 0.08], eL: [0.9, 0.1, -0.6] }, AWAY_R);

/** The dash: gone low and flat, everything swept back off him; flung off backward instead, still facing it; and come out of the smoke on a hand and a skid. */
export const DASH = K({ pel: [0, 0.6, 0.12], pr: [0.6, 0, 0], ch: [1.15, 0, 0], hd: [0.35, 0, 0], hR: [-0.5, 0.86, -0.12], wR: [-0.5, 0.2, -0.85], eR: [-0.6, 0.7, -0.2], hL: [0.5, 0.86, -0.12], sh: [0.5, 0.2, -0.85], eL: [0.6, 0.7, -0.2], fL: [0.13, 0.05, 0.42, 0.1, 0], fR: [-0.15, 0.1, -0.62, 1.2, -0.1] }, G);
export const FLING = K({ pel: [0, 0.72, -0.1], pr: [-0.3, 0, 0], ch: [0.35, 0, 0], hd: [0, 0, 0], hR: [-0.52, 1.02, 0.42], wR: [-0.5, 0.35, 0.8], hL: [0.52, 1.02, 0.42], sh: [0.5, 0.35, 0.8], fL: [0.16, 0.12, 0.5, -0.4, 0.1], fR: [-0.17, 0.05, 0.12, 0.4, -0.2] }, G);
export const SKID = K({ pel: [0.04, 0.44, -0.08], pr: [0.25, -0.35, 0], ch: [0.72, -0.4, 0.12], hd: [-0.06, 0, 0], hR: [-0.62, 0.92, -0.12], wR: [-0.7, 0.65, -0.3], eR: [-0.6, 0.5, -0.6], hL: [0.3, 0.26, 0.5], sh: [0.85, 0.1, 0.5], eL: [0.9, 0.1, 0], fL: [0.3, 0, 0.42, 0, 0.35], fR: [-0.3, 0, -0.24, 0.5, -0.8] }, G);

/** Knocked: thrown back off the blow, then folded over it. */
export const STRUCK_R = K({ pel: [0.02, 0.7, -0.16], pr: [-0.15, 0.2, 0.05], ch: [-0.3, 0.4, 0.16], hd: [0.12, 0.45, 0.14], hR: [-0.58, 1.16, 0.08], wR: [-0.75, 0.4, 0.5], hL: [0.56, 1.02, 0.02], sh: [0.8, 0.2, 0.5], eR: [-0.6, -0.6, -0.4], eL: [0.6, -0.6, -0.4], fL: [0.2, 0, 0.16, -0.1, 0.3], fR: [-0.2, 0, -0.4, 0.3, -0.5] }, G);
export const WINCE_R = K({ pel: [0, 0.6, -0.1], pr: [0.2, -0.2, 0], ch: [0.75, -0.35, -0.06], hd: [0.4, -0.1, 0], hR: [-0.06, 0.8, 0.26], wR: [0.75, 0.1, 0.5], eR: [-0.95, 0.1, 0], hL: [0.46, 0.72, 0.18], sh: [0.75, -0.4, -0.4], fL: [0.2, 0, 0.16, 0, 0.3], fR: [-0.2, 0, -0.36, 0.2, -0.5] }, G);
/** Stunned: hung over his own knees, arms loose (roguemoves.ts has him reel). */
export const DAZED_R = K({ pel: [0, 0.66, -0.04], pr: [0.1, 0, 0], ch: [0.66, 0, 0], hd: [0.75, 0, 0], hR: [-0.34, 0.58, 0.24], wR: [-0.45, -0.85, 0.2], eR: [-0.8, 0.1, -0.5], hL: [0.36, 0.56, 0.2], sh: [0.5, -0.8, 0.1], eL: [0.8, 0.1, -0.5], fL: [0.2, 0, 0.12, 0, 0.35], fR: [-0.2, 0, -0.14, 0, -0.5] }, G);
/** Down: the knees go, and over on his right side, a hand still on a hilt. */
export const KNEES_R = K({ pel: [0, 0.42, -0.06], pr: [0.12, 0.1, 0.1], ch: [0.6, 0.2, 0.15], hd: [0.7, 0.1, 0.1], hR: [-0.4, 0.5, 0.3], wR: [-0.6, -0.2, 0.7], hL: [0.42, 0.52, 0.28], sh: [0.6, -0.2, 0.7], fL: [0.14, 0.02, -0.34, 1.2, 0.1], fR: [-0.14, 0.02, -0.38, 1.2, -0.1] }, G);
export const FALLEN_R = K({ pel: [0.02, 0.135, 0], pr: [0.05, 0.42, 1.42], ch: [0.2, 0.5, 1.22], hd: [0.35, 0.6, 1.5], hR: [-0.8, 0.05, 0.58], wR: [-0.9, 0.02, 0.45], hL: [-0.06, 0.12, 0.5], sh: [0.75, 0.02, 0.65], eR: [-0.3, 0.6, 0.3], eL: [0.4, 0.7, 0], fL: [0.5, 0.1, 0.22, 0, 0], fR: [0.72, 0, -0.22, 0, 0], face: [0, 1, 0, 0, 0] }, G);
/** Got up: off one knee, a fist to the ground. */
export const KNEEL_R = K({ pel: [0.02, 0.46, -0.06], pr: [0.2, 0, 0], ch: [0.7, -0.15, 0], hd: [0.12, 0, 0], hR: [-0.3, 0.2, 0.4], wR: [-0.85, 0.1, 0.5], eR: [-0.9, 0.2, 0], hL: [0.36, 0.7, 0.34], sh: [0.7, 0.3, -0.5], eL: [0.9, 0.3, -0.2], fL: [0.18, 0, 0.3, 0, 0.1], fR: [-0.15, 0.02, -0.3, 1.0, -0.1] }, G);
/** The legs of a slide: down on the back shin, the lead leg shot out in front. */
export const LOW_R: Partial<KP> = { fL: [0.12, 0.02, 0.76, -0.35, 0], fR: [-0.18, 0.03, -0.28, 1.1, -0.35] };
