/**
 * Loot: weapons with traits. A trait is a word with one rule, and every rule pays off only when you
 * execute something well (a counter after a block, a dodge through a blow, a perfect release, a backstab, a throw
 * into a wall, a fully charged hit). No stat sheets: at most two traits, one weapon per kit.
 */
import { gearName } from './itemnames.js';
import { CLASS_DODGES, CLASS_GUARD, WEAPONS, type HeroClass, type WeaponId } from './weapons.js';
import { barWords } from './barword.js';
import { elementTraitOf } from './edges.js';
import { HUNGRY, type HungryId } from './hungry.js';
import { UNIQUE_NAMES } from './uniquenames.js';

export type TraitId = 'riposte' | 'tempo' | 'bulwark' | 'deadeye' | 'crushing' | 'brutal' | 'reaper' | 'ember' | 'rime' | 'storm';

export const TRAITS: Record<TraitId, { name: string; text: string }> = {
  riposte: { name: 'COUNTERSTROKE', text: 'Counters after a block do 40% more damage' },
  tempo: { name: 'SIDESTEP', text: 'Dodge through a blow: your next hit within 1.5 s does double damage' },
  bulwark: { name: 'STAMINA ON COUNTER', text: 'A counter after a block refills stamina' },
  deadeye: { name: 'DEADEYE', text: 'PERFECT shots do 60% more damage' },
  crushing: { name: 'CRUSHING', text: 'Goblins knocked into a wall take triple damage' },
  brutal: { name: 'BRUTAL', text: '50% more damage to stunned, pinned, netted or frozen goblins' },
  reaper: { name: 'REAPER', text: 'A backstab or counter kill heals you 100' },
  ember: { name: 'FIREFORGED', text: 'Charged hits and full draws set goblins on fire' },
  rime: { name: 'FROSTFORGED', text: 'Charged hits and full draws chill goblins. Two chills freeze' },
  storm: { name: 'STORMFORGED', text: 'Charged hits and full draws shock goblins near the target too' },
};

/** How much each trait does. */
export const TRAIT = { riposte: 1.4, tempo: 2, tempoTime: 1.5, deadeye: 1.6, crushing: 3, brutal: 1.5, reaper: 10 };
/** Releasing a draw within this long after it is full is perfect; holding past `overdraw` shakes and weakens it. */
export const RELEASE = { perfect: 0.25, overdraw: 0.8, overdrawn: 0.75 };

export const ELEMENT_TRAITS: TraitId[] = ['ember', 'rime', 'storm'];
const DRAWN: WeaponId[] = ['longbow', 'shortbow', 'wand', 'staff', 'mace', 'poisoner', 'flail'];
const MELEE: WeaponId[] = ['sword', 'greatsword', 'spear', 'daggers', 'mace', 'rapier', 'poisoner', 'censer', 'flail', 'staff', 'spellblade'];

/**
 * The skill traits a kit can roll: the ones that make sense for how it fights, and only what its class
 * can do (Kyle, 2026-11-02): COUNTERSTROKE and STAMINA ON COUNTER need a held block (ids `riposte` and
 * `bulwark` kept from when they were parry traits, so saves keep them), SIDESTEP a dodge.
 */
export function traitsFor(kit: WeaponId): TraitId[] {
  const cls = WEAPONS[kit].cls, out: TraitId[] = ['crushing', 'brutal'];
  if (CLASS_DODGES[cls]) out.push('tempo');
  if (CLASS_GUARD[cls] === 'full') out.push('bulwark');
  if (MELEE.includes(kit)) out.push('reaper');
  if (MELEE.includes(kit) && CLASS_GUARD[cls] === 'full') out.push('riposte');
  if (DRAWN.includes(kit)) out.push('deadeye');
  return out;
}

/** A trait's words for a class: REAPER without a block (so no counters) is a backstab's alone. */
export const traitText = (t: TraitId, cls?: HeroClass) => barWords(t === 'reaper' && cls && CLASS_GUARD[cls] === 'none' ? 'A backstab kill heals you 100' : TRAITS[t].text, cls);

/** Gear tiers, white to red (gear.ts): white, green, blue, purple (id 'tolmouth', shown PRE-WAR), then the
 *  three rare and dangerous ones, yellow, orange and red. Ids stay as saved; only names show. */
export type Tier = 'plain' | 'fine' | 'forged' | 'tolmouth' | 'touched' | 'turning' | 'hungry';
export type Quality = Tier;
export interface Item {
  /** Weapon (the default, for old saves), armor (the BODY), legs, ring, or a worn piece: head, hands, feet, neck. */
  slot?: 'weapon' | 'armor' | 'legs' | 'ring' | 'head' | 'hands' | 'feet' | 'neck';
  /** A weapon's type. */
  kit?: WeaponId;
  /** Armor's weight (a legs piece's too: it picks its modifiers and name, never the wearer's weight). */
  armor?: 'light' | 'medium' | 'heavy';
  quality: Tier;
  traits: TraitId[];
  /** An element put on a weapon by Old Merren, for some jobs (edges.ts). */
  edge?: import('./edges.js').Edge;
  /** Modifiers on base stats (gear.ts). */
  mods?: { id: 'damage' | 'quick' | 'reach' | 'draw' | 'guard' | 'knock' | 'health' | 'tough' | 'breath' | 'foot' | 'dodge' | 'focus' | 'mending'
    | 'arc' | 'crit' | 'backstab' | 'finisher' | 'spell' | 'thrift' | 'rest' | 'endure' | 'hold' | 'stagger' | 'sight' | 'evade'; v: number }[];
  /** What a touched or turning piece costs you (costs.ts), as hungry gear has its own. */
  cost?: { id: 'taken' | 'winded' | 'slow' | 'frail' | 'dull'; v: number };
  /** Where it dropped (itemlevel.ts), 1 to 20: its modifiers are saved grown to it. None on pieces from before levels. */
  ilvl?: number;
  /** Halvard's upgrades, +0 to +5. */
  level?: number;
  /** What striking it yourself at the anvil added on top of its upgrades, in levels (gear.ts `temperOf`). */
  temper?: number;
  /** A hungry piece's id (hungry.ts). */
  hungry?: string;
  /** A unique piece's id (uniques.ts): its own name, fixed modifiers, its boss's pool. */
  unique?: string;
  /** Its id in the item ledger, for a piece that can change hands (shared/ledger.ts): the server knows its owner. */
  ledger?: string;
  /** SOULBOUND: picked up by a hero of another class (sim/loot.ts). It sells, but never changes hands (shared/trade.ts). */
  bound?: true;
}

const ARMOR_NAME = { light: 'LEATHERS', medium: 'MAIL SHIRT', heavy: 'PLATE' };
/** Legs by weight (docs/design/gear-levels.md section 4). */
export const LEGS_NAME = { light: 'LEATHER TROUSERS', medium: 'MAIL SKIRT', heavy: 'GREAVES' };
/** The worn pieces by weight (docs/design/paper-doll.md; names from the lore keeper): the hood drawn as a cloak's top. */
export const HEAD_NAME = { light: 'HOOD', medium: 'MAIL COIF', heavy: 'HELM' };
export const HANDS_NAME = { light: 'GLOVES', medium: 'MAIL MITTENS', heavy: 'GAUNTLETS' };
export const FEET_NAME = { light: 'BOOTS', medium: 'SHOD BOOTS', heavy: 'SABATONS' };
/** "STORMFORGED SPEAR +2": an element if it has one, the base, its level. */
export function itemName(i: Item): string {
  const el = elementTraitOf(i);
  if (i.hungry) return HUNGRY[i.hungry as HungryId].name;
  if (i.unique && UNIQUE_NAMES[i.unique]) return UNIQUE_NAMES[i.unique];
  const w = i.armor ?? 'light';
  const base = i.slot === 'armor' ? ARMOR_NAME[w] : i.slot === 'legs' ? LEGS_NAME[w] : i.slot === 'ring' ? 'RING' : i.slot === 'head' ? HEAD_NAME[w] : i.slot === 'hands' ? HANDS_NAME[w] : i.slot === 'feet' ? FEET_NAME[w] : i.slot === 'neck' ? 'PENDANT' : WEAPONS[i.kit ?? 'sword'].name;
  return gearName(i.quality, i.mods, base, el ? TRAITS[el].name : undefined) + (i.level ? ' +' + i.level : '');
}

/** Drop chances by who died. */
/** Drop chances by who died (weapons are rare now: gold, potions and chests take over in the loot system, docs/DECISIONS.md). */
export const DROPS = { scrapper: 0.02, butcher: 0.15, forged: { scrapper: 0.2, butcher: 0.6 }, life: 45 };

/**
 * The treasure at the end of a job won: each player's own (rolled for their class, by their own
 * browser, so nobody fights over it). One piece always, a chance of a second, a better one for
 * worse places and deep jobs. Most gear comes from here; goblins on the way rarely drop any.
 */
// (The worn four since 2026-11-28, docs/design/paper-doll.md; weapons still most often.)
export const TREASURE = { second: 0.35, slots: [['weapon', 0.45], ['armor', 0.12], ['legs', 0.09], ['ring', 0.1], ['head', 0.08], ['hands', 0.06], ['feet', 0.06], ['neck', 0.04]] as const };
