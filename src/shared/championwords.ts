/**
 * Every player-facing word of the champions (shared/champions.ts), in one place for the lore keeper and the line
 * editor (checked 2026-12-08). Each champion's name (on its plate, over it as it comes in, in the goal's "Kill ..."
 * and on the recap) and the one line under its name on the plate, which says what its move is.
 */
import type { ChampId } from './champions.js';

export const CHAMP_WORDS: Record<ChampId, { name: string; line: string }> = {
  flail: {
    name: 'WINNOW',
    line: 'Spins its flail, then staggers',
  },
  leap: {
    name: 'LONG LOPE',
    line: 'Leaps where you stood, then is stuck',
  },
  lane: {
    name: 'OLD TINES',
    line: 'Long jab in a line, safe up close',
  },
  keg: {
    name: 'COOPER',
    line: 'Hurt it and its keg goes up',
  },
};

/** The recap's row for a champion killed (client/recap). */
export const CHAMP_RECAP = 'CHAMPION';

export const champName = (id: ChampId) => CHAMP_WORDS[id].name;
