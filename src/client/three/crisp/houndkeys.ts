/**
 * The crisp hound's pose, plain numbers in its own space (its feet at the origin, its nose along +z) for a leg of full length, and its
 * key poses: stood, sat, down on its belly, over on its back, the play bow, nose to the ground, the lunge and the hold, the leap, and
 * hurt. houndgait.ts moves it, houndmoves.ts says which.
 */
export interface HP {
  /** The middle of its back: how high, how far forward, how far to its left. */
  at: number[];
  /** The whole trunk's turn (nose down is positive, to its left, rolled); the spine's bend (humped up, round to the left, the haunch twisted against the ribs). */
  turn: number[]; bend: number[];
  /** The neck's way (up from level, to its left); the head's own turn against the ground; how far the jaw is open, the ears back. */
  neck: number[]; head: number[]; jaw: number[];
  /** The tail: up from hanging, the curl along it, its swing. */
  tail: number[];
  /** Each paw: x, y, z, heel up. */
  fl: number[]; fr: number[]; hl: number[]; hr: number[];
}
export const PARTS = ['at', 'turn', 'bend', 'neck', 'head', 'jaw', 'tail', 'fl', 'fr', 'hl', 'hr'] as const;

export const newHound = (): HP => ({ at: [0, 0, 0], turn: [0, 0, 0], bend: [0, 0, 0], neck: [0, 0], head: [0, 0, 0], jaw: [0, 0], tail: [0, 0, 0], fl: [0, 0, 0, 0], fr: [0, 0, 0, 0], hl: [0, 0, 0, 0], hr: [0, 0, 0, 0] });
/** `k` of the way from `a` to `b`, into `out` (which may be either). */
export function mixH(out: HP, a: HP, b: HP, k: number): HP {
  for (const q of PARTS) for (let i = 0; i < out[q].length; i++) out[q][i] = a[q][i] + (b[q][i] - a[q][i]) * k;
  return out;
}
export const copyH = (out: HP, a: HP): HP => mixH(out, a, a, 0);

const H = (o: Partial<HP>, b: HP): HP => ({ ...b, ...o });
/** Stood at heel: the weight on three legs, the head level, watching. */
export const STAND: HP = {
  at: [0.6, 0, 0], turn: [-0.03, 0, 0], bend: [0.05, 0, 0], neck: [0.72, 0], head: [0.12, 0, 0], jaw: [0.05, 0.1], tail: [0.42, 0.28, 0],
  fl: [0.075, 0, 0.27, 0], fr: [-0.075, 0, 0.21, 0], hl: [0.085, 0, -0.38, 0], hr: [-0.085, 0, -0.27, 0],
};
export const SIT = H({ at: [0.385, -0.04, 0], turn: [-0.9, 0, 0], bend: [0.16, 0, 0], neck: [1.05, 0], head: [0.1, 0, 0], tail: [1.15, 0.12, 0], fl: [0.07, 0, 0.17, 0], fr: [-0.07, 0, 0.14, 0], hl: [0.13, 0, 0.02, 0], hr: [-0.13, 0, 0.0, 0] }, STAND);
/** On its belly, its elbows down, its head up; and laid on its paws. */
export const LIE = H({ at: [0.215, 0, 0], turn: [-0.08, 0, 0], bend: [0.02, 0.12, 0.1], neck: [0.85, 0], head: [0.08, 0, 0], tail: [1.2, 0.05, 0.3], fl: [0.085, 0, 0.56, 0], fr: [-0.085, 0, 0.5, 0], hl: [0.17, 0, 0.0, 0], hr: [-0.13, 0, -0.04, 0] }, STAND);
export const REST = H({ at: [0.2, 0, 0], turn: [0.06, 0, 0], neck: [-0.24, 0.1], head: [0.12, 0.12, 0.1], jaw: [0, 0.6] }, LIE);
/** Over on its back for a rub, all four in the air. */
export const BELLY = H({ at: [0.17, 0, 0], turn: [0, 0, 2.75], bend: [-0.1, 0.1, 0.2], neck: [0.1, -0.3], head: [-0.2, -0.3, 2.5], jaw: [0.6, 0.5], tail: [1.3, 0, 0], fl: [-0.02, 0.42, 0.3, 0.6], fr: [-0.2, 0.46, 0.22, 0.8], hl: [0.04, 0.44, -0.24, 0.6], hr: [-0.24, 0.5, -0.32, 0.4] }, STAND);
export const BOW = H({ at: [0.45, -0.05, 0], turn: [0.52, 0, 0], bend: [-0.14, 0, 0], neck: [0.95, 0], head: [-0.12, 0, 0], jaw: [0.45, 0], tail: [2.3, -0.1, 0], fl: [0.09, 0, 0.5, 0], fr: [-0.09, 0, 0.46, 0], hl: [0.09, 0, -0.32, 0], hr: [-0.09, 0, -0.3, 0] }, STAND);
export const SNIFF = H({ at: [0.57, 0, 0], turn: [0.12, 0, 0], bend: [0.1, 0, 0], neck: [-0.72, 0], head: [0.62, 0, 0], jaw: [0, 0.2], tail: [0.75, 0.2, 0] }, STAND);
export const LEAP = H({ at: [0.86, 0, 0], turn: [-0.42, 0, 0], bend: [-0.08, 0, 0], neck: [0.5, 0], head: [-0.1, 0, 0], jaw: [0.5, 0.2], tail: [1.5, 0, 0], fl: [0.07, 0.62, 0.42, 0.9], fr: [-0.07, 0.56, 0.36, 0.9], hl: [0.09, 0.12, -0.52, 1.1], hr: [-0.09, 0.08, -0.46, 1.1] }, STAND);
/** Going in: long and low, the jaws open; shut on it; and hung on to what it has, hauling back. */
export const LUNGE = H({ at: [0.55, 0.12, 0], turn: [0.06, 0, 0], bend: [-0.14, 0, 0], neck: [0.12, 0], head: [-0.08, 0, 0], jaw: [1, 0.7], tail: [1.35, 0, 0], fl: [0.08, 0.05, 0.52, 0.1], fr: [-0.08, 0.02, 0.42, 0.1], hl: [0.09, 0, -0.42, 0.5], hr: [-0.09, 0, -0.5, 0.7] }, STAND);
export const SNAP = H({ at: [0.53, 0.08, 0], turn: [0.14, 0, 0], bend: [0.06, 0, 0], neck: [-0.02, 0], head: [0.24, 0, 0], jaw: [0.1, 0.9], tail: [1.1, 0.1, 0], fl: [0.1, 0, 0.44, 0], fr: [-0.1, 0, 0.36, 0], hl: [0.1, 0, -0.34, 0.1], hr: [-0.1, 0, -0.42, 0.3] }, STAND);
export const HOLD = H({ at: [0.46, -0.12, 0], turn: [0.1, 0, 0], bend: [0.12, 0, 0], neck: [0.05, 0], head: [0.12, 0, 0], jaw: [0.22, 1], tail: [1.0, 0.2, 0], fl: [0.13, 0, 0.3, 0], fr: [-0.13, 0, 0.26, 0], hl: [0.13, 0, -0.2, 0], hr: [-0.13, 0, -0.26, 0] }, STAND);
/** A yelp: thrown off its forefeet and round, the tail clamped under. */
export const YELP = H({ at: [0.5, -0.1, 0], turn: [-0.34, 0.3, 0.16], bend: [0.24, 0.3, 0], neck: [0.7, 0.5], head: [-0.25, 0.7, 0.3], jaw: [0.9, 1], tail: [-0.5, -0.2, 0], fl: [0.12, 0.16, 0.24, 0.5], fr: [-0.04, 0.05, 0.3, 0.4], hl: [0.13, 0, -0.16, 0], hr: [-0.12, 0, -0.2, 0] }, STAND);
/** Stood over a fallen Ranger: legs braced, hackles up, the head low and the teeth showing; then down to nose at her. */
export const GUARD_H = H({ at: [0.57, 0.02, 0], turn: [0.05, 0, 0], bend: [0.1, 0, 0], neck: [0.2, 0], head: [0.08, 0, 0], jaw: [0.32, 0.85], tail: [1.25, 0.05, 0], fl: [0.12, 0, 0.32, 0], fr: [-0.12, 0, 0.22, 0], hl: [0.12, 0, -0.4, 0], hr: [-0.12, 0, -0.28, 0] }, STAND);
export const NUDGE = H({ at: [0.56, 0.04, 0], turn: [0.14, 0, 0], neck: [-0.62, 0], head: [0.5, 0, 0], jaw: [0, 0.7], tail: [0.2, 0.3, 0] }, STAND);
/** Sat, a hind foot up at its ear. */
export const SCRATCH = H({ turn: [-0.8, 0, 0.16], bend: [0.24, -0.25, 0], neck: [0.8, 0.35], head: [0.35, 0.3, 0.5], jaw: [0.15, 0.4], hl: [0.2, 0.36, 0.14, -0.4] }, SIT);
