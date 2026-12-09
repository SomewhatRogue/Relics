/**
 * The parts of a weapon at Halvard's anvil, and the patterns he taps for each (docs/design/forge-on-the-beat.md).
 * A pattern is where the blows fall in its phrase, in half-beats from its start (a bar is 8: 0, 2, 4, 6 are
 * the beats, the odd ones the off-beats between). Each part is one call and its answer; the seed picks a
 * pattern from the part's list. Slice 1: the blade's parts; every other kind of piece borrows them for now.
 */
import type { WeaponId } from './weapons.js';

export type PartId = 'draw' | 'shape' | 'edge' | 'point' | 'quench';
export type FamilyId = 'blade';

export interface Part {
  id: PartId;
  /** Patterns to pick from, in half-beats from the phrase's start. */
  pats: readonly (readonly number[])[];
  /** Bars a phrase of this part lasts (the call and the answer each). */
  bars: number;
  /** How much its blows count toward the temper (the point and the quench double). */
  w: number;
  /** The quench: no taps in the call (the piece goes back in the fire), one blow as it fades to the colour. */
  quench?: boolean;
}

/**
 * 1. Draw it out: one a beat, even. 2. Shape it: a rest in the bar (strike on it and you hit the tongs).
 * 3. The edge: two a beat, one side then the other. 4. The point: three heavy blows, silence before each.
 * 5. The quench: one tap as it fades to the right colour.
 */
export const BLADE: readonly Part[] = [
  { id: 'draw', pats: [[0, 2, 4, 6]], bars: 1, w: 1 },
  { id: 'shape', pats: [[0, 2, 6], [0, 4, 6], [0, 2, 4]], bars: 1, w: 1 },
  { id: 'edge', pats: [[0, 1, 2, 3, 4, 5], [0, 1, 2, 3, 6, 7], [2, 3, 4, 5, 6, 7]], bars: 1, w: 1 },
  { id: 'point', pats: [[0, 8, 12], [0, 4, 12]], bars: 2, w: 2 },
  { id: 'quench', pats: [[2], [4], [6]], bars: 1, w: 2, quench: true },
];

export const FAMILIES: Record<FamilyId, readonly Part[]> = { blade: BLADE };

/** The kind of piece a weapon is (slice 1: all of them the blade's). */
export const familyOf = (_kit?: WeaponId): FamilyId => 'blade';
