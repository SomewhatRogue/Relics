/**
 * How each weight of body armour weighs on each class (Kyle, 2026-11-27: "plate doesn't slow down warrior and
 * cleric, only the others, as a debuff"; 2026-11-28: "wizards are VERY encumbered including attack speed by heavy
 * armor and slightly by leather, but they can do it, and not at all by light"). The game's weights are LEATHERS
 * (light), MAIL (medium) and PLATE (heavy), so a Mage's "slightly" is mail.
 * - speed: walking, times this.
 * - swing: slower attacks, casts and charging (0.25: a quarter longer), after gear's caps.
 * - dodge, cost: the dodge's reach and its stamina, times these (only classes that dodge feel them).
 * Damage taken and the stagger guard are the armour's own (budget.ts ARMOR), the same for everyone.
 */
import type { ArmorKind } from './mods.js';
import type { HeroClass } from './weapons.js';

export interface Burden { speed: number; swing: number; dodge: number; cost: number }

const FREE: Burden = { speed: 1, swing: 0, dodge: 1, cost: 1 };
/** Built for it: never slowed by any weight. */
const BORN: Record<ArmorKind, Burden> = { light: FREE, medium: FREE, heavy: FREE };
/** Rogue and Ranger: mail a touch slower, plate slower with a short, dear dodge. */
const NIMBLE: Record<ArmorKind, Burden> = { light: FREE, medium: { speed: 0.95, swing: 0, dodge: 1, cost: 1 }, heavy: { speed: 0.88, swing: 0, dodge: 0.75, cost: 1.3 } };
/** The Mage: mail a little slower at everything, plate a great deal. */
const ROBED: Record<ArmorKind, Burden> = {
  light: FREE,
  medium: { speed: 0.93, swing: 0.08, dodge: 0.9, cost: 1.1 },
  heavy: { speed: 0.8, swing: 0.25, dodge: 0.65, cost: 1.5 },
};

export const BURDEN: Record<HeroClass, Record<ArmorKind, Burden>> = { WARRIOR: BORN, HEALER: BORN, ROGUE: NIMBLE, RANGER: NIMBLE, MAGE: ROBED };

/** A class's burden in a weight (nobody's: the Rogue and Ranger's, the old one for everyone). */
export const burdenOf = (cls: HeroClass | undefined, w: ArmorKind): Burden => (cls ? BURDEN[cls] : NIMBLE)[w];
