/**
 * The forge errand (Kyle, 2026-12-08: "get a quest somewhat early saying you can upgrade your weapon and lead to the
 * smith"). Once the first job is done and the trainer has heard of it, a note says a weapon can be made better at the
 * forge: see Halvard. Done when his panel opens. Never given, and gone if it was, once the weapon in hand is +1 or more.
 *
 * Why then: a +1 on a plain weapon is 75 copper and 2 steel (forgeplus.ts). The first job pays about 45 copper and the
 * two errands before it 60, so the coin is there after it; the steel comes from melting spare gear, which Halvard says.
 * Halvard upgrades every weapon kind, a Mage's wand and staff too (gear.ts adds a plus's damage to any weapon).
 * Pure, on the profile (shared/errands.ts asks here for the list of open errands).
 */
import { questBack } from './heroquests.js';
import { plusOf } from './forgeplus.js';
import type { Profile } from './progress.js';

/** The weapon in hand is already at +1 or more (a hero on their starting kit holds no item: +0). */
export const weaponPlus = (p: Profile): number => {
  const w = p.arms[p.weapon];
  return w ? plusOf(w) : 0;
};

/** Halvard's word is waiting for this hero and not yet given. */
export function forgeDue(p: Profile): boolean {
  const e = p.errands;
  if (!e?.told || !e.trainer || e.yard === 1 || e.forge !== undefined || questBack(p)) return false;
  const firstJob = !!p.quests?.done.includes('q1') || p.level >= 3;
  return firstJob && weaponPlus(p) < 1;
}

/** Given: SEE HALVARD (once). True if that was news. */
export function giveForge(p: Profile): boolean {
  if (!forgeDue(p)) return false;
  p.errands!.forge = 1;
  return true;
}

/** Open now: given, not done, and the weapon still plain of any plus. */
export const forgeOpen = (p: Profile): boolean => p.errands?.forge === 1 && weaponPlus(p) < 1;

/** His panel opened: that errand is done. True if it was open. */
export function forgeSeen(p: Profile): boolean {
  if (p.errands?.forge !== 1) return false;
  p.errands.forge = 2;
  return true;
}
