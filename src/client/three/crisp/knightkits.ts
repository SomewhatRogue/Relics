/** The Warrior's kits as he moves with them: each one's key poses, for knightmoves.ts to time by the room. Another class's kits go in a table like this. */
import { GREAT_BLOWS, GREAT_EASE, GREAT_GUARD, GREAT_HEAVY, GREAT_HOLD, greatRun } from './greatkeys';
import type { KnightKit } from './knightarms';
import { BLOWS, EASE, EMPTY, GUARD, type Blow } from './knightkeys';
import type { KP } from './pose';
import { SPEAR_BLOWS, SPEAR_EASE, SPEAR_GUARD, SPEAR_HEAVY, SPEAR_HOLD, spearRun } from './spearkeys';

export interface KitKeys {
  /** On guard, at ease (and walking), and at ease with it all put away. */
  guard: KP; ease: KP; empty: KP;
  /** His arms and shoulders at a run (`s` the stride's swing, `two` its bob), where they are not the sword's. */
  run?: (s: number, two: number) => Partial<KP>;
  /** The combo, blow by blow; the held blow, wound up (`hold`) and let go. Without them, today's figure is read. */
  blows: readonly Blow[]; hold?: KP; heavy?: Blow;
}
export const KNIGHT_KITS: Record<KnightKit, KitKeys> = {
  sword: { guard: GUARD, ease: EASE, empty: EMPTY, blows: BLOWS },
  greatsword: { guard: GREAT_GUARD, ease: GREAT_EASE, empty: EMPTY, run: greatRun, blows: GREAT_BLOWS, hold: GREAT_HOLD, heavy: GREAT_HEAVY },
  spear: { guard: SPEAR_GUARD, ease: SPEAR_EASE, empty: EMPTY, run: spearRun, blows: SPEAR_BLOWS, hold: SPEAR_HOLD, heavy: SPEAR_HEAVY },
};
