/**
 * Modifiers (Kyle, 2026-11-05: "Weapons should reflect upgrades to their core functionalities", "light
 * armor high level can and should be just as good as heavy", "stats and bonuses rolled as attributes
 * need to be related"). Every modifier is worth budget points (one point is about 1% less damage taken),
 * every tier gives each modifier a share of points, and a roll turns those points into a value. So a
 * piece's worth is countable, the card shows the truth, and light and heavy armor can be held level.
 *
 * Where each rolls (the rule, said once):
 * - A weapon rolls only what improves its own job, for its own class: a sweep widens, a thrust reaches,
 *   a bow draws, knives stab in the back, a Mage's focus casts stronger and cheaper. BLOCK only on a kit
 *   that holds a block. No flat DAMAGE on a weapon.
 * - Armor rolls its weight's list: heavy is BLOCK, TOUGHNESS and HEALTH; light is DODGE, STAMINA, SPEED
 *   and CRIT; medium a bit of both.
 * - Rings roll what any class can use, and, rolled for a class, that class's own (BLOCK, DODGE...).
 * - PARRY is gone (Kyle, 2026-11-05: no parry anywhere); old pieces with it: shared/oldparry.ts.
 * - Rolled for a class (your drops, your class's vendor), nothing that class can't use. Rolled for nobody
 *   (the pawn's stall), armor keeps its weight's whole list; on the card a modifier the wearer can't use
 *   shows dim with the classes it's for, and changes nothing.
 */
import type { Rng } from './rng.js';
import type { Tier } from './loot.js';
import { CLASS_DODGES, CLASS_KITS, WEAPONS, guardOf, type HeroClass, type WeaponId } from './weapons.js';

export type ModId = 'damage' | 'quick' | 'reach' | 'draw' | 'guard' | 'knock' | 'health' | 'tough' | 'breath' | 'foot' | 'dodge' | 'focus' | 'mending'
  | 'arc' | 'crit' | 'backstab' | 'finisher' | 'spell' | 'thrift' | 'rest' | 'endure' | 'hold' | 'stagger' | 'sight' | 'evade';
export interface Mod { id: ModId; v: number }
export type Slot = 'weapon' | 'armor' | 'legs' | 'ring' | WornSlot;
/** The pieces worn besides the hand, body, legs and rings (docs/design/paper-doll.md): kept in a hero's `worn`. */
export type WornSlot = 'head' | 'hands' | 'feet' | 'neck';
export const WORN_SLOTS: WornSlot[] = ['head', 'hands', 'feet', 'neck'];
export type ArmorKind = 'light' | 'medium' | 'heavy';

/** Each modifier: its name, its unit (1% / 0.01 s / 1 health), and `per`, the points one unit is worth. */
export const MODS: Record<ModId, { name: string; unit: '%' | 's' | ''; per: number }> = {
  damage: { name: 'DAMAGE', unit: '%', per: 1.2 },
  quick: { name: 'QUICKNESS', unit: '%', per: 0.65 },
  reach: { name: 'REACH', unit: '%', per: 0.8 },
  arc: { name: 'SWEEP', unit: '%', per: 0.6 },
  draw: { name: 'CHARGE SPEED', unit: '%', per: 0.67 },
  finisher: { name: 'FINISHER', unit: '%', per: 0.5 },
  knock: { name: 'KNOCKBACK', unit: '%', per: 0.4 },
  backstab: { name: 'BACKSTAB', unit: '%', per: 0.4 },
  crit: { name: 'CRIT CHANCE', unit: '%', per: 1.2 },
  guard: { name: 'BLOCK', unit: '%', per: 0.67 },
  mending: { name: 'HEALING', unit: '%', per: 0.6 },
  spell: { name: 'SPELL POWER', unit: '%', per: 0.8 },
  thrift: { name: 'CHEAPER SPELLS', unit: '%', per: 0.8 },
  health: { name: 'HEALTH', unit: '', per: 0.6 },
  tough: { name: 'TOUGHNESS', unit: '%', per: 1 },
  breath: { name: 'STAMINA RECOVERY', unit: '%', per: 0.5 },
  foot: { name: 'SPEED', unit: '%', per: 1 },
  dodge: { name: 'DODGE COST', unit: '%', per: 0.6 },
  focus: { name: 'SKILL RECHARGE', unit: '%', per: 0.8 },
  // The wait before stamina (MAGIC, FAITH) starts coming back, shorter (2026-11-28, modifier-ranges.md).
  rest: { name: 'EARLY RECOVERY', unit: '%', per: 0.5 },
  // A bigger bar, a wider PERFECT, longer stuns dealt (2026-11-28, modifier-ranges.md section 3).
  endure: { name: 'MAX STAMINA', unit: '', per: 0.8 },
  hold: { name: 'PERFECT WINDOW', unit: 's', per: 3 },
  stagger: { name: 'STUN LENGTH', unit: '%', per: 0.6 },
  // Kyle, 2026-11-28: "giving light around you and/or a passive dodge percent chance". The pool of light round
  // you, wider (drawing only); a chance a blow misses you (never a striped one).
  sight: { name: 'SIGHT RADIUS', unit: '%', per: 0.4 },
  evade: { name: 'EVASION', unit: '%', per: 1.6 },
};
/**
 * What each modifier does, after its name and value on the card: one short line saying when it helps
 * (docs/design/gear-levels.md section 5; tests/gearmods.test.ts holds every line under 45 characters).
 */
export const MOD_TEXT: Record<ModId, string> = {
  damage: 'more damage from hits, shots and spells', quick: 'faster swings and casts', reach: 'swings and shots reach further', arc: 'wider swings',
  draw: 'held attacks and bow draws charge faster', finisher: 'the last blow of a combo hits harder', knock: 'knocks foes back further',
  backstab: 'more damage from behind', crit: 'more hits crit, for 50% more damage',
  guard: 'blocking costs less stamina', mending: 'bigger heals', spell: 'spells hit harder',
  thrift: 'spells cost less magic', health: 'a bigger health bar', tough: 'less damage taken',
  breath: 'stamina comes back faster', foot: 'move faster', dodge: 'dodging costs less stamina',
  focus: 'your skill and relic come back sooner',
  rest: 'stamina starts coming back sooner',
  endure: 'a bigger stamina bar', hold: 'a longer window for a PERFECT', stagger: 'your stuns and staggers last longer',
  sight: 'you see further in the dark', evade: 'a chance a blow misses you',
};
/** Most a full set can stack, so gear never breaks the fight. */
// (2026-11-28, docs/design/modifier-ranges.md: REACH, SWEEP, FINISHER, BACKSTAB lower; KNOCKBACK, HEALING and HEALTH
// capped at last. sim/gearstats.ts CEILING then holds the timing and stamina ones with drills and knacks counted.)
export const CAPS: Partial<Record<ModId, number>> = {
  damage: 0.5, quick: 0.3, tough: 0.3, draw: 0.5, guard: 0.6, foot: 0.25, dodge: 0.4, focus: 0.4, breath: 0.6, reach: 0.3,
  arc: 0.4, crit: 0.3, backstab: 0.6, finisher: 0.5, spell: 0.5, thrift: 0.4, knock: 0.6, mending: 0.8, health: 150, rest: 0.4, endure: 40, hold: 0.1, stagger: 0.4, sight: 0.6, evade: 0.15,
};

/**
 * Points each modifier gets at a tier at item level 1, and how many modifiers a piece has. The tiers sit
 * close (docs/design/gear-levels.md): after its cost a piece is worth FINE 13, FORGED 16, PRE-WAR 20,
 * TOUCHED 24, TURNING 28, HUNGRY 32, so a level (7%, itemlevel.ts) can beat a tier: PRE-WAR beats a TOUCHED
 * three levels under it, a TURNING five, a HUNGRY seven. TOUCHED and TURNING carry their cost (costs.ts
 * COST_POINTS, 5 and 8) on top, so their modifiers are worth 29 and 36 before it.
 */
export const PER_MOD: Record<Tier, number> = { plain: 0, fine: 13, forged: 8, tolmouth: 10, touched: 29 / 3, turning: 12, hungry: 32 / 3 };
export const MOD_COUNT: Record<Tier, number> = { plain: 0, fine: 1, forged: 2, tolmouth: 2, touched: 3, turning: 3, hungry: 3 };

/**
 * Kits whose held attack is their job (Kyle, 2026-11-14: "enhancements make sense"): the bows' draws, the
 * greatsword's overhead, the staff's spell. Only these roll CHARGE SPEED; elsewhere QUICKNESS does the work.
 */
export const HELD_KITS: WeaponId[] = ['longbow', 'shortbow', 'crossbow', 'greatsword', 'staff', 'rapier', 'mace'];

/**
 * What a weapon's own job is: the modifiers that make this kit better at it. A bow's job is the shot, so
 * no SWEEP on a bow though one step of its combo is a close swing.
 */
export function weaponMods(kit: WeaponId): ModId[] {
  const k = WEAPONS[kit], cls = k.cls, g = guardOf(k), out: ModId[] = ['quick', 'reach'];
  if (HELD_KITS.includes(kit)) out.push('draw', 'hold');
  // Kits that knock goblins off their feet: their stuns can last longer.
  if (k.breaker || kit === 'mace' || kit === 'flail' || kit === 'sword' || kit === 'spear') out.push('stagger');
  if (cls !== 'RANGER' && k.combo.some((s) => !s.thrust && !s.shot && s.arc >= 100)) out.push('arc');
  if (k.combo.length >= 2) out.push('finisher');
  if (cls === 'WARRIOR' || cls === 'HEALER' || k.breaker || kit === 'crossbow') out.push('knock');
  if (k.backstab) out.push('backstab');
  if (cls === 'RANGER' || cls === 'ROGUE') out.push('crit');
  if (g === 'full') out.push('guard');
  if (cls === 'HEALER') out.push('mending');
  if (cls === 'MAGE') out.push('spell', 'thrift');
  return out;
}
export const ARMOR_MODS: Record<ArmorKind, ModId[]> = {
  heavy: ['guard', 'tough', 'health', 'endure'],
  medium: ['health', 'tough', 'breath', 'foot', 'endure'],
  light: ['dodge', 'breath', 'foot', 'crit', 'evade'],
};
/**
 * Legs (docs/design/gear-levels.md section 4): modifiers only, movement and staying up, never a weapon's
 * or a hand's. The weight picks the list and the name; the BODY still sets how you move and take.
 */
export const LEGS_MODS: Record<ArmorKind, ModId[]> = {
  light: ['dodge', 'breath', 'foot', 'rest'],
  medium: ['health', 'breath', 'foot', 'rest'],
  heavy: ['tough', 'health', 'breath'],
};
/** The head (a hooded cloak, a coif, a helm), hands, feet and the amulet (docs/design/paper-doll.md). */
export const HEAD_MODS: Record<ArmorKind, ModId[]> = { light: ['dodge', 'breath', 'focus', 'health', 'rest', 'sight', 'evade'], medium: ['health', 'tough', 'mending', 'focus', 'sight'], heavy: ['health', 'tough', 'guard', 'sight'] };
// (No CRIT on the hands or neck, no DAMAGE on mail mittens: too small there to ever be felt, modifier-ranges.md.)
export const HANDS_MODS: Record<ArmorKind, ModId[]> = { light: ['quick', 'draw', 'backstab', 'hold'], medium: ['knock', 'guard', 'tough'], heavy: ['damage', 'guard', 'knock', 'tough'] };
export const FEET_MODS: Record<ArmorKind, ModId[]> = { light: ['foot', 'dodge', 'breath', 'evade'], medium: ['foot', 'breath', 'health'], heavy: ['tough', 'health', 'breath'] };
export const NECK_MODS: ModId[] = ['spell', 'thrift', 'mending', 'focus', 'health', 'rest', 'endure', 'sight'];
/** Rings: anyone's, then (rolled for a class) the class's own. */
export const RING_MODS: ModId[] = ['damage', 'health', 'breath', 'focus', 'crit', 'foot'];
const RING_OWN: ModId[] = ['guard', 'dodge', 'mending', 'spell', 'thrift'];

/**
 * Whether a modifier does anything for `cls` (holding `kit`, if known). Without a kit: whether any of
 * the class's kits could use it.
 */
export function modFits(id: ModId, cls: HeroClass, kit?: WeaponId): boolean {
  if (!kit) return CLASS_KITS[cls].some((k) => modFits(id, cls, k));
  const k = WEAPONS[kit];
  if (id === 'guard') return guardOf(k) === 'full';
  if (id === 'dodge') return CLASS_DODGES[cls];
  if (id === 'mending') return cls === 'HEALER';
  if (id === 'spell' || id === 'thrift') return cls === 'MAGE';
  if (id === 'backstab') return !!k.backstab;
  if (id === 'hold') return HELD_KITS.includes(kit);
  // A Mage's pace is held at +10% from everything (MAGE_PACE): SPEED past it would do nothing.
  if (id === 'foot') return cls !== 'MAGE';
  return true;
}
/** The list a piece rolls from: its kit's, its weight's or a ring's, trimmed to `cls` when rolled for one. */
export function modPool(slot: Slot, cls: HeroClass | null, kit?: WeaponId, armor?: ArmorKind): ModId[] {
  if (slot === 'weapon') return weaponMods(kit!);
  const w = armor ?? 'light';
  const base = slot === 'armor' ? ARMOR_MODS[w] : slot === 'legs' ? LEGS_MODS[w] : slot === 'head' ? HEAD_MODS[w] : slot === 'hands' ? HANDS_MODS[w] : slot === 'feet' ? FEET_MODS[w] : slot === 'neck' ? NECK_MODS : [...RING_MODS, ...(cls ? RING_OWN : [])];
  return cls ? base.filter((id) => modFits(id, cls)) : base;
}

/** A value worth `pts` points for modifier `id`, rounded to look tidy. */
export function modValue(id: ModId, pts: number): number {
  const m = MODS[id], units = pts / m.per;
  return m.unit === '' ? Math.max(1, Math.round(units)) : Math.round(units) / 100;
}
/** The points a rolled modifier is worth. */
export const modPoints = (m: Mod) => (MODS[m.id] ? (MODS[m.id].unit === '' ? m.v : m.v * 100) * MODS[m.id].per : 0);

/** A roll in its band: a fifth either side of the middle; `lean` (0 to 1) pushes it toward the top. */
export const band = (rng: Rng, lean = 0) => 0.8 + 0.4 * (lean + (1 - lean) * rng.next());

/** `n` different modifiers from `pool`, sharing `total` points (fewer if the pool is short; the points still all go). */
/** Never on one piece with SPEED (Kyle, 2026-11-16: things that help magic or skills come back are never also
 *  on something that makes you faster): the recharges, the spells' power and cost, stamina (a Mage's magic). */
export const NOT_WITH_SPEED: ModId[] = ['focus', 'breath', 'spell', 'thrift', 'rest'];

export function rollMods(rng: Rng, pool: ModId[], n: number, total: number, lean = 0): Mod[] {
  let left = [...pool];
  const k = Math.min(n, left.length), got: { id: ModId; b: number }[] = [];
  // (Drawn in the same order as ever, a pick then its share, so a piece the rule doesn't touch rolls as it did.)
  for (let i = 0; i < k && left.length; i++) {
    const id = left.splice(Math.floor(rng.next() * left.length), 1)[0];
    got.push({ id, b: band(rng, lean) });
    // SPEED drawn: none of those after it; one of those drawn: no SPEED after it.
    if (id === 'foot') left = left.filter((m) => !NOT_WITH_SPEED.includes(m));
    else if (NOT_WITH_SPEED.includes(id)) left = left.filter((m) => m !== 'foot');
  }
  // The piece's worth shared among what it got: one that lost a pick to the rule isn't weaker for it.
  return got.map(({ id, b }) => ({ id, v: modValue(id, (total / got.length) * b) }));
}
