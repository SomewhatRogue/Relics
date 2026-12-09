/**
 * Every player-facing word of the champions (shared/champions.ts), in one place for the lore keeper and the line
 * editor. ALL PLACEHOLDERS: each champion's name (on its plate, over it as it comes in, in the goal's "Kill ..."
 * and on the recap) and the one line under its name on the plate, which says what its move is.
 */
import type { ChampId } from './champions.js';

export const CHAMP_WORDS: Record<ChampId, { name: string; line: string }> = {
  flail: {
    name: 'WINNOW', // PLACEHOLDER
    line: 'Spins its flail, then reels', // PLACEHOLDER
  },
  leap: {
    name: 'LONG LOPE', // PLACEHOLDER
    line: 'Leaps where you stand, then sticks', // PLACEHOLDER
  },
  lane: {
    name: 'OLD TINES', // PLACEHOLDER
    line: 'Jabs from far off. Get inside the fork', // PLACEHOLDER
  },
  keg: {
    name: 'TALLOW', // PLACEHOLDER
    line: 'Hurt it and its keg goes up', // PLACEHOLDER
  },
};

/** The recap's row for a champion killed (client/recap). */
export const CHAMP_RECAP = 'CHAMPION'; // PLACEHOLDER

export const champName = (id: ChampId) => CHAMP_WORDS[id].name;
