/**
 * The crisp goblin's key poses, from the mock (docs/mocks/hd-figures/goblin.ts). In the mock a track carried it to and
 * fro; here the room does that, and a knife's stab does not move it at all, so the leap and the stab reach out from
 * over its own feet and come back to them.
 */
import type { Key, KP } from './pose';

export const PROWL: KP = {
  pel: [0, 0.43, -0.06], pr: [0.3, 0.15, 0], ch: [0.62, 0.1, 0], hd: [-0.16, 0.05, 0], face: [0.3, 0, 0.15, 1.15, 1.05], sh: [0, 0, 1],
  hR: [-0.4, 0.5, 0.34], wR: [-0.3, 0.75, 0.6], hL: [0.52, 0.5, 0.26], fL: [0.17, 0, 0.18, 0, 0.3], fR: [-0.15, 0, -0.17, 0.15, -0.45], eR: [-0.9, 0.35, -0.5], eL: [0.9, 0.4, -0.5],
};
const K = (o: Partial<KP>, b: KP = PROWL): KP => ({ ...b, ...o });
/** Now and then, standing: up on its toes, all teeth, the knife shown. */
const SNARL = K({ pel: [0, 0.44, 0], ch: [0.5, -0.25, 0], hd: [-0.15, 0.1, 0.12], face: [0.62, -0.9, 0.35, 1.4, 1.2], hR: [-0.42, 0.72, 0.22], wR: [-0.4, 0.8, 0.4], hL: [0.4, 0.62, 0.42] });
export const SNARLS: Key[] = [[0, PROWL], [0.3, SNARL, 3], [1.1, K({ hd: [-0.15, 0.1, -0.05] }, SNARL)], [1.6, PROWL, 2]];
/** Just hit, on its feet: low and tucked. */
export const COWER = K({ pel: [0, 0.35, -0.13], pr: [0.2, 0.2, 0], ch: [0.62, 0, 0.1], hd: [0.05, 0, 0.1], face: [0.4, -0.5, -0.1, 1.15, 0.8] });
/**
 * Staggered: the hips dropped, listing, the blade still out toward you, the free hand across its gut, the head hanging.
 * (The mock had it down on its knife hand. From the game's high camera that reads as a thing crawling: gobhurt3d.ts.)
 */
export const HURT = K({ pel: [0.03, 0.34, -0.1], pr: [0.1, 0.2, 0.12], ch: [0.66, 0.15, 0.16], hd: [0.3, 0.1, 0.24], face: [0.45, -0.5, -0.5, 1, 0.6], hR: [-0.38, 0.36, 0.36], wR: [-0.25, -0.1, 0.95], hL: [0.06, 0.42, 0.26], fL: [0.24, 0, 0.16, 0, 0.5], fR: [-0.21, 0, -0.2, 0.2, -0.5], eR: [-0.9, 0.4, -0.3], eL: [0.9, 0.1, -0.2] });
/** And every so often the head jerked up to glare. */
export const GLARE = K({ hd: [-0.2, 0.05, 0], face: [0.6, -0.8, 0.2, 1.3, 0.8] }, HURT);

/** The knife's threat: weight back on the rear foot, the blade cocked behind its head, the claws spread out at you. */
export const THREAT = K({ pel: [0, 0.29, -0.18], pr: [0.1, -0.5, 0], ch: [0.42, -0.55, 0.05], hd: [0.14, 0.1, 0.06], face: [0.5, -0.35, 0.3, 1.25, 0.5], hR: [-0.32, 0.98, -0.22], wR: [0.2, 0.35, -0.95], hL: [0.24, 0.5, 0.52], fL: [0.16, 0, 0.2, 0, 0.2], fR: [-0.17, 0, -0.36, 0.3, -0.6], eR: [-0.9, 0.2, -0.3] });
const LEAP = K({ pel: [0, 0.62, 0.02], pr: [0.5, -0.1, 0], ch: [0.5, -0.1, 0], hd: [-0.2, 0, 0], face: [0.8, -1, 0.5, 1.6, 1.5], hR: [-0.22, 1.16, 0.26], wR: [0.05, 0.75, 0.5], hL: [0.34, 0.8, 0.48], fL: [0.13, 0.36, 0.12, 0.6, 0.2], fR: [-0.13, 0.2, -0.44, 1.3, -0.2], eR: [-0.9, 0.3, 0] });
const STAB = K({ pel: [0, 0.45, 0.06], pr: [0.6, 0.35, 0], ch: [0.85, 0.4, 0], hd: [-0.1, -0.1, 0], face: [0.7, -1, 0.4, 1.6, 1.4], hR: [-0.08, 0.66, 0.66], wR: [0.05, -0.25, 0.95], hL: [0.42, 0.6, -0.04], fL: [0.14, 0.04, 0.3, 0, 0.2], fR: [-0.13, 0.12, -0.46, 1.2, -0.2], eR: [-0.9, 0.3, 0] });
const SKID = K({ pel: [0, 0.29, -0.02], pr: [0.2, 0.2, 0], ch: [0.8, 0.1, 0], hd: [-0.05, 0, 0], face: [0.35, -0.4, 0.1, 1.1, 0.6], hR: [-0.4, 0.42, 0.12], wR: [-0.6, 0.1, 0.7], hL: [0.24, 0.05, 0.42], fL: [0.2, 0, 0.3, -0.2, 0.4], fR: [-0.18, 0, -0.3, 0.4, -0.6] });
/** Through the room's `active` (0 to 1): up, over, and in to the hilt with a third of it left. */
export const STRIKE: Key[] = [[0, THREAT], [0.3, LEAP], [0.65, STAB, 1.6], [1, STAB]];
/** Through its `recover`: held at the end of the arc, down on its claws, up again. */
export const BACK: Key[] = [[0, STAB], [0.12, STAB], [0.36, SKID, 2.4], [0.6, SKID], [1, PROWL, 1.6]];
