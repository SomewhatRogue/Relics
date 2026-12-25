/** The cuts of cloth the town's clothes are made to (folkwear.ts skirt), and what a person is: how they are dressed, how they stand, how they walk. */
import type { GaitName } from './folkacts';
import type { StandName } from './folkkeys';
import type { Dress } from './folkshape';
import type { SkirtCut } from './folkwear';

export interface Person extends Dress { stand: StandName; gait?: GaitName }
export const CUTS = {
  tunic: { to: 0.36, out: 0.215 }, smock: { to: 0.46, out: 0.25, folds: 6 }, coat: { to: 0.52, out: 0.25, open: 0.24 }, longcoat: { to: 0.74, out: 0.29, open: 0.22, folds: 5 },
  dress: { to: 0.72, out: 0.285, folds: 6 }, gown: { to: 0.87, out: 0.33, folds: 7 }, robe: { to: 0.88, out: 0.29, folds: 6 }, rag: { to: 0.44, out: 0.24, folds: 5, torn: 0.1 },
} satisfies Record<string, SkirtCut>;
/** A cut with a band at its hem, or of another cloth. */
export const hemmed = (s: SkirtCut, hem: SkirtCut['hem'], of?: SkirtCut['of']): SkirtCut => ({ ...s, hem, of });
