/**
 * Route 1's jointed figures by kit (`?route1`): which model each kit wears and which moves pose it.
 * The knight (sword and shield), the Rogue (daggers, chain sickle), the Mage (wand, staff, spellblade) and the Cleric
 * (mace and censer, sword and censer, flail), the Ranger (short sword, and the longbow, shortbow or crossbow).
 */
import type { Hero } from '../../sim/types';
import { makeKnight, type KnightFig } from './knight3d';
import { poseKnight } from './knightpose3d';
import { makeRogue } from './rogue3d';
import { poseRogue } from './roguepose3d';
import { makeMage } from './mage3d';
import { poseMage } from './magepose3d';
import { makeCleric } from './cleric3d';
import { poseCleric } from './clericpose3d';
import { makeRanger, type RangerFig } from './ranger3d';
import { poseRanger } from './rangerpose3d';
import { withSwap } from './bake3d';
import { dressedSwap } from './looks3d';
import { DYE } from '../clothlife';
import type { ClothLook } from '../../shared/clothlook';

type Pose = (f: KnightFig, h: Hero, now: number, walked: number) => void;
const BY_CLS: Record<string, { make: (weapon: string, look: number) => KnightFig; pose: Pose }> = {
  WARRIOR: { make: makeKnight, pose: poseKnight },
  ROGUE: { make: makeRogue, pose: poseRogue },
  MAGE: { make: makeMage, pose: poseMage },
  HEALER: { make: makeCleric, pose: poseCleric },
  RANGER: { make: makeRanger, pose: (f, h, now, walked) => poseRanger(f as RangerFig, h, now, walked) },
};

/** A class's figure in a kit, in one of its three looks (looks3d.ts) and the tailor's dye if one's worn (`cloth`). */
export const makeR1 = (weapon: string, cls: string, look = 0, cloth?: ClothLook) =>
  withSwap(dressedSwap(cls, look, cloth?.dye ? DYE[cloth.dye] ?? null : null), () => BY_CLS[cls].make(weapon, look));
/** The pool key part for the dye. */
export const clothKey = (cloth?: ClothLook) => (cloth?.dye ? ':d' + cloth.dye : '');
export const poseR1 = (f: KnightFig, h: Hero, now: number, walked: number) => BY_CLS[f.cls].pose(f, h, now, walked);
