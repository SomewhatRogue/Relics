/**
 * The self-play bot's gear (docs/selfplay.md, "Gear"): what a hero of a given level would be wearing, so a boss met at
 * level 8 is judged against a level-8 kit, not the starter one. Pure and seeded (the game's Rng, from the run's seed and
 * the level), so the same run dresses the same way every time. Every piece is rolled the way loot rolls it
 * (shared/gear.ts rollGear: the tier's modifiers from the slot's own list, in the loot's band), raised to its item
 * level as a drop is (budget.ts raise), then given Halvard's plus (forgeplus.ts).
 *
 * Assumptions (from the game's own rules, docs/design/gear-levels.md section 2 and scripts/rarity.ts):
 * - `level`, a typical hero of that level. An hour of play finds a few FINE and one or two FORGED a job, a PRE-WAR every
 *   hour or two, a TOUCHED about once in six hours. So most slots are FINE or FORGED, FORGED growing likelier with
 *   level; the weapon and the body may be PRE-WAR, likelier with level (about 4% a level, at most 30%); nothing rarer.
 *   Pieces were found over the last few levels: each is the hero's level, one under or two under (half, 30%, 20%).
 *   The forge's plus (+1 one job of copper, +2 two and a half, +3 five and hides, +4 thirty): the weapon +1 by level 2,
 *   +2 by 5, +3 by 8; the body +1 from 4, +2 from 8; the rest +1 from 6. Modifiers drawn as loot draws them.
 * - `good`, a strong but plausible kit for the top of the range: everything at the hero's own level, the weapon and the
 *   body PRE-WAR (the weapon TOUCHED one time in three, its cost and trait with it), the rest FORGED or PRE-WAR (one in
 *   three), every roll leaned halfway to the top of its band; the weapon +4 by level 8, the body +3, the rest +2.
 * - `starter`: the kit a new hero has (nothing here). Uniques, hungry gear, edges, perks and drills are left out.
 */
import { Rng } from '../../shared/rng';
import { CLASS_ARMOR, raise, rollGear, type Slot } from '../../shared/gear';
import type { Item, Tier } from '../../shared/loot';
import type { HeroClass, WeaponId } from '../../shared/tuning';
import type { Worn } from '../../shared/worn';

export type GearKind = 'starter' | 'level' | 'good';
export const GEAR_KINDS: GearKind[] = ['starter', 'level', 'good'];
export interface BotKit { weapon: Item; armor: Item; legs: Item; rings: Item[]; worn: Worn }

const BIG: Slot[] = ['weapon', 'armor'];
const REST: Slot[] = ['legs', 'ring', 'ring', 'head', 'hands', 'feet', 'neck'];

/** A tier from [tier, chance] pairs, the last taking what is left. */
function pick(rng: Rng, odds: [Tier, number][]): Tier {
  let r = rng.next();
  for (const [t, p] of odds) if ((r -= p) < 0) return t;
  return odds[odds.length - 1][0];
}

/** One slot's tier, item level, plus and lean, for `kind` at hero level `lv`. */
function plan(rng: Rng, kind: GearKind, slot: Slot, lv: number): { tier: Tier; ilvl: number; plus: number; lean: number } {
  const big = BIG.includes(slot);
  if (kind === 'good') {
    const tier: Tier = slot === 'weapon' ? (rng.next() < 1 / 3 ? 'touched' : 'tolmouth') : big ? 'tolmouth' : rng.next() < 1 / 3 ? 'tolmouth' : 'forged';
    const plus = slot === 'weapon' ? Math.min(4, Math.floor(lv / 2)) : slot === 'armor' ? Math.min(3, Math.floor(lv / 3)) : Math.min(2, Math.floor(lv / 4));
    return { tier, ilvl: lv, plus, lean: 0.5 };
  }
  const pre = big ? Math.min(0.3, 0.04 * (lv - 1)) : 0, forged = Math.min(big ? 0.65 : 0.6, (big ? 0.3 : 0.2) + 0.05 * lv);
  const tier = pick(rng, [['tolmouth', pre], ['forged', forged], ['fine', 1]]);
  const r = rng.next(), ilvl = Math.max(1, lv - (r < 0.5 ? 0 : r < 0.8 ? 1 : 2));
  const plus = slot === 'weapon' ? (lv >= 8 ? 3 : lv >= 5 ? 2 : lv >= 2 ? 1 : 0) : slot === 'armor' ? (lv >= 8 ? 2 : lv >= 4 ? 1 : 0) : lv >= 6 ? 1 : 0;
  return { tier, ilvl, plus, lean: 0 };
}

/** The kit a `cls` hero of level `lv` with weapon `kit` wears, for `kind`; null for the starter kit. */
export function dressFor(cls: HeroClass, kit: WeaponId, lv: number, kind: GearKind, seed: number): BotKit | null {
  if (kind === 'starter') return null;
  const rng = new Rng(seed * 7717 + lv * 131 + (kind === 'good' ? 59 : 17)), weight = CLASS_ARMOR[cls];
  const piece = (slot: Slot): Item => {
    const p = plan(rng, kind, slot, lv);
    const it = rollGear(rng, cls, p.tier, slot, slot === 'weapon' ? kit : undefined, slot === 'ring' ? undefined : weight, p.lean);
    return { ...raise(it, p.ilvl), level: p.plus };
  };
  const weapon = piece('weapon'), armor = piece('armor'), [legs, r1, r2, head, hands, feet, neck] = REST.map(piece);
  return { weapon, armor, legs, rings: [r1, r2], worn: { head, hands, feet, neck } };
}

/** The gear asked for: `--gear=` if given, else `level` above level 1 and `starter` at it. */
export const gearKind = (asked: string | null | undefined, lv: number): GearKind =>
  GEAR_KINDS.includes(asked as GearKind) ? (asked as GearKind) : lv > 1 ? 'level' : 'starter';
