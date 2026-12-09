/**
 * The numbers for a shift at Halvard's forge (shared/forgeshift.ts has the rules; Kyle, 2026-11-06: "I'd
 * like you to be able to work in the forge for gold, and high scores also, as a mini-game"). Re-exported
 * through tuning.ts, so what's drawn and what's judged come from here. Since 2026-12-09 the shift is on the
 * forge's beat (docs/design/forge-on-the-beat.md, slice 3): Halvard taps a piece's pattern, you strike it back.
 *
 * - `length`: the shift (s), to the bell. `fps`: fixed steps, as the anvil's. `first`: before the count-in bar.
 * - `bpm`: the beat at the start of the shift and at its end; each piece keeps the beat it was laid at, the
 *   pace rising in a straight line between, in whole steps of `bpmStep`. `breath`: beats between one piece
 *   and the next (Halvard laying it on).
 * - `pieces`: each kind of town work and the points it's worth done. `pats`: its patterns, in half-beats from
 *   the phrase's start (a bar is 8: 0, 2, 4, 6 the beats, the odd ones the off-beats), plain for the first
 *   third of the shift, off-beats in the second, busier in the last; past 8 runs two bars.
 * - `keep`: the share of a piece's blows that must land (clean or fair) for it to be done; less and it's spoiled.
 * - `clean`, `fair`: the judging windows, the anvil's own (forgestrike.ts STRIKE, judged by forgebeat.ts).
 * - `knight`: a Warrior's windows, as a share of `clean` and `fair` (Kyle, 2026-11-06: "Forge is for knight! Same
 *   as arm wrestle"), the way a Rogue's hand is steadier at the knives and a Ranger's at the butts.
 * - `points`: a clean and a fair blow; `streak`: each good blow in a row after the first adds `per`,
 *   up to `cap` of them. A cold blow, one let go by, or a spoiled piece ends the streak.
 * - `mix`: how often each kind comes up, at the start of the shift and at its end.
 */
export type PieceKind = 'nail' | 'shoe' | 'hinge' | 'blank';
export const PIECE_KINDS: readonly PieceKind[] = ['nail', 'shoe', 'hinge', 'blank'];
type Pats = readonly (readonly number[])[];

export const SHIFT = {
  fps: 60,
  length: 75,
  first: 0.6,
  bpm: [84, 128] as const,
  bpmStep: 4,
  breath: 1,
  pieces: { nail: { pts: 4 }, shoe: { pts: 8 }, hinge: { pts: 14 }, blank: { pts: 20 } } as Record<PieceKind, { pts: number }>,
  pats: {
    /** Tap, tap, the head. */
    nail: [[[0, 4], [0, 2, 4], [0, 4, 6]], [[0, 2, 3], [0, 3, 4], [0, 4, 5]], [[0, 1, 2, 4], [0, 2, 3, 4], [0, 4, 5, 6]]],
    /** Draw the shank, bend the hook. */
    shoe: [[[0, 2, 4, 6], [0, 2, 6], [0, 4, 6]], [[0, 2, 3, 6], [0, 2, 4, 5], [0, 3, 4, 6]], [[0, 1, 2, 4, 6], [0, 2, 3, 4, 6, 7], [0, 2, 4, 5, 6]]],
    /** Two leaves, then roll the knuckle. */
    hinge: [[[0, 2, 4, 6], [0, 2, 4], [2, 4, 6]], [[0, 2, 4, 5, 6], [0, 1, 2, 4, 6]], [[0, 1, 2, 3, 4, 6], [0, 2, 3, 4, 5, 6]]],
    /** Two bars: draw it out, then the point. */
    blank: [[[0, 2, 4, 6, 8, 12], [0, 4, 8, 10, 12, 14]], [[0, 2, 4, 6, 8, 10, 11, 12], [0, 2, 3, 4, 8, 10, 12, 14]], [[0, 1, 2, 4, 6, 8, 9, 10, 12, 14], [0, 2, 3, 4, 6, 8, 10, 11, 12, 13]]],
  } as Record<PieceKind, readonly [Pats, Pats, Pats]>,
  keep: 0.65,
  clean: 0.08,
  fair: 0.17,
  knight: 1.35,
  points: { clean: 10, fair: 4 },
  streak: { per: 2, cap: 5 },
  mix: { nail: [3, 1], shoe: [3, 3], hinge: [1, 3], blank: [0.3, 2.5] } as Record<PieceKind, readonly [number, number]>,
  /** No real shift can strike more often than this (a claim with more is no shift). */
  most: 400,
} as const;

/**
 * Pay for a shift: a copper for every `per` points, at most `cap`, and only one paid shift every
 * `rest` seconds after the last paid one ends (you can still work one in the rest, for the board).
 * At the most, 20c every 75 + 240 s is under 4c a minute; a short job at the gentlest place pays 29c for
 * about five minutes before its kill copper (jobs.ts payFor), so the forge stays a side earner, not a farm.
 */
export const SHIFT_PAY = { per: 50, cap: 20, rest: 240 } as const;

/** The forge's board: the top ten, each hero once. */
export const SHIFT_BOARD = 10;
