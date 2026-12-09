/**
 * What the land's finds say (shared/finds.ts, sim/finds.ts). Placeholders, short and plain, for the lore keeper and the
 * line editor to word later.
 */
import type { FindKind } from './finds.js';

/** dirOf's eight, east first, clockwise (y down). */
export const DIRS = ['east', 'south-east', 'south', 'south-west', 'west', 'north-west', 'north', 'north-east'];

export const FINDW = {
  /** Said over the scene when a hero first comes near. */
  near: { cart: 'A cart on its side. Goblins at the load.', camp: 'Goblins asleep by a fire. Keep clear, or take their stash.', rise: 'An old watchtower. Stand at the stair to look out.' } as Record<FindKind, string>,
  /** The carter, once the looters are dead. */
  saved: 'Thank you. Take what they left.',
  /** And his word about another find, if there is one. */
  tip: (what: string, dir: string) => `There's ${what} off to the ${dir}.`,
  what: { camp: 'a goblin camp asleep', rise: 'an old watchtower', cart: 'a cart' } as Record<FindKind, string>,
  /** The stash opened. */
  robbed: "They're awake!",
  /** From the top of the watchtower. */
  seen: (shelter: string, dir: string) => `From up here: ${shelter}, to the ${dir}.`,
  seenNone: 'From up here you can see the whole land.',
  /** The land's map: a find seen from the tower. */
  pin: { cart: 'CART', camp: 'CAMP', rise: 'TOWER' } as Record<FindKind, string>,
};
