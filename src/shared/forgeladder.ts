/**
 * The patterns Halvard taps, by kind of part and by plus (docs/design/forge-on-the-beat.md, "Harder as the
 * plus goes up"). A pattern is where the blows fall in its phrase, in half-beats from its start (a bar is 8:
 * 0, 2, 4, 6 the beats, the odd ones the off-beats between). +1 and +2 are plain, every blow on a beat; from
 * +3 off-beats come in; +4 is busier; at +5 the shaping and the edge run two bars. The quickening of the beat
 * itself is forgebeat.ts's (BEAT.perPlus). Every family's parts are these five kinds in this order.
 */
export type Kind = 'draw' | 'shape' | 'edge' | 'point' | 'quench';
type Pats = readonly (readonly number[])[];

/**
 * draw: even blows, one a beat. shape: a rest on a beat (strike on it and you hit the tongs). edge: light
 * and quick, two a beat once the off-beats come. point: three heavy blows, a held breath before each.
 * quench: one tap as it fades to the colour.
 */
const LADDER: Record<Kind, readonly [Pats, Pats, Pats, Pats, Pats]> = {
  draw: [
    [[0, 2, 4, 6]],
    [[0, 2, 4, 6]],
    [[0, 2, 4, 6], [0, 2, 4, 5, 6]],
    [[0, 2, 4, 6, 7], [0, 2, 3, 4, 6]],
    [[0, 2, 3, 4, 6, 7], [0, 1, 2, 4, 5, 6]],
  ],
  shape: [
    [[0, 2, 6], [0, 4, 6], [0, 2, 4]],
    [[0, 2, 6], [0, 4, 6], [0, 2, 4], [2, 4, 6]],
    [[0, 2, 3, 6], [0, 3, 4, 6], [0, 2, 4, 5]],
    [[0, 1, 2, 6, 7], [0, 3, 4, 5, 6], [0, 2, 3, 4, 7]],
    [[0, 2, 3, 6, 8, 10, 11, 12], [0, 3, 4, 6, 8, 9, 10, 14], [0, 1, 2, 6, 8, 11, 12, 14]],
  ],
  edge: [
    [[0, 2, 4, 6]],
    [[0, 2, 4, 6]],
    [[0, 1, 2, 3, 4, 6], [0, 2, 4, 5, 6, 7], [0, 2, 3, 4, 6]],
    [[0, 1, 2, 3, 4, 5], [0, 1, 2, 3, 6, 7], [2, 3, 4, 5, 6, 7]],
    [[0, 1, 2, 3, 4, 5, 8, 9, 10, 11, 12, 13], [0, 1, 2, 3, 6, 7, 8, 9, 12, 13, 14, 15], [2, 3, 4, 5, 6, 7, 10, 11, 12, 13, 14, 15]],
  ],
  point: [
    [[0, 8, 12], [0, 4, 12]],
    [[0, 8, 12], [0, 4, 12]],
    [[0, 8, 12], [0, 4, 12], [0, 6, 12]],
    [[0, 6, 12], [0, 7, 12], [0, 4, 11]],
    [[0, 7, 12], [0, 5, 11], [4, 11, 15]],
  ],
  quench: [[[2], [4], [6]], [[2], [4], [6]], [[2], [4], [6]], [[2], [4], [6]], [[2], [4], [6]]],
};

/** The patterns for a part of this kind at this plus (+1 to +5; past +5 as +5). */
export const patsFor = (kind: Kind, plus: number): Pats => LADDER[kind][Math.max(1, Math.min(5, Math.round(plus))) - 1];

/** Bars a phrase of this pattern lasts (anything past the first bar's half-beats takes two). */
export const barsOf = (pat: readonly number[]) => (Math.max(0, ...pat) >= 8 ? 2 : 1);
