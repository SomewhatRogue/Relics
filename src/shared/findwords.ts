/**
 * What the land's finds say (shared/finds.ts, sim/finds.ts). Checked by the lore keeper and the line editor (2026-12-08).
 * The town calls goblins "the hungry" in speech; the game's own voice says goblins. The tower is never just "the tower"
 * (that is Vell's).
 */
import type { FindKind } from './finds.js';

/** dirOf's eight, east first, clockwise (y down). */
export const DIRS = ['east', 'south-east', 'south', 'south-west', 'west', 'north-west', 'north', 'north-east'];

export const FINDW = {
  /** Said over the scene when a hero first comes near. */
  near: { cart: 'A cart on its side, goblins at the load.', camp: 'Goblins asleep by a fire. Open their hoard and they wake.', rise: 'An old watchtower. Stand at the stair to look out.' } as Record<FindKind, string>,
  /** The carter, once the looters are dead. */
  saved: 'Burn me, I thought I was meat, I did, so take what they left.',
  /** And his word about another find, if there is one. */
  tip: {
    camp: (dir: string) => `The hungry are asleep round a fire, off to the ${dir}, and I'd not wake them, mind.`,
    rise: (dir: string) => `There's an old watchtower off to the ${dir}, and you see a long way from the stair, I'm told.`,
    cart: (dir: string) => `Another cart went over off to the ${dir}, and somebody'll be crouched behind that one too, I'd think.`,
  } as Record<FindKind, (dir: string) => string>,
  /** The hoard opened. */
  robbed: 'They woke.',
  /** From the top of the watchtower. */
  seen: (shelter: string, dir: string) => `From up here: ${shelter}, to the ${dir}.`,
  seenNone: 'From up here, nothing left to find.',
  /** The land's map: a find seen from the tower. */
  pin: { cart: 'CART', camp: 'CAMP', rise: 'TOWER' } as Record<FindKind, string>,
};
