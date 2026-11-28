/**
 * Names for gear (Kyle, 2026-11-28: "I love that they give their items names"), from its modifiers, so a piece
 * keeps its name for good (the order they rolled in never changes) and two browsers agree. Words from the lore
 * keeper: they say only what the modifier does, from tools, animals and town things, never claiming power.
 * - PLAIN and FINE: the piece's plain name (HELM).
 * - FORGED: the first modifier's word before it (STOUT HELM).
 * - PRE-WAR: OF the first modifier's thing after it (HELM OF THE ANVIL).
 * - The two best (save ids touched, turning): both (STOUT GAUNTLETS OF THE ROAD).
 * An element on a weapon takes the first word's place (EMBER WAND OF THE CHALK). Hungry and unique pieces keep
 * their own names (loot.ts).
 */
import type { Tier } from './loot.js';
import type { ModId } from './mods.js';

const WORDS: Record<ModId, [string, string]> = {
  damage: ['BITING', 'THE WHETSTONE'], quick: ['QUICK', 'THE QUICK HAND'], reach: ['REACHING', 'THE LONG ARM'],
  draw: ['TAUT', 'THE BOWSTRING'], guard: ['BRACED', 'THE WALL'], knock: ['HEAVY', 'THE RAM'], health: ['HALE', 'THE OX'],
  tough: ['STOUT', 'THE ANVIL'], breath: ['TIRELESS', 'THE PLOUGH'], foot: ['SWIFT', 'THE ROAD'], dodge: ['NIMBLE', 'THE HARE'],
  focus: ['KEEN', 'THE VIGIL'], mending: ['MENDING', 'THE HEARTH'], arc: ['SWEEPING', 'THE SCYTHE'], crit: ['CRUEL', 'THE OPEN VEIN'],
  backstab: ['SLY', 'THE CUTPURSE'], finisher: ['FINAL', 'THE LAST WORD'], spell: ['FIERCE', 'THE CHALK'], thrift: ['THRIFTY', 'THE CANDLE END'],
  rest: ['RESTED', 'THE BELLOWS'], endure: ['HARDY', 'THE YOKE'], hold: ['STEADY', 'THE PLUMB LINE'], stagger: ['JARRING', 'THE MALLET'],
  sight: ['WATCHFUL', 'THE TORCH'], evade: ['ELUSIVE', 'THE EEL'],
};

/** The piece's name: its base (HELM, LONGBOW), the element's word if any, dressed by its tier and modifiers. */
export function gearName(tier: Tier | undefined, mods: { id: string }[] | undefined, base: string, el?: string): string {
  const w = (k: number) => WORDS[mods?.[k]?.id as ModId];
  const first = w(0), second = w(1);
  const adj = el ?? (tier === 'forged' || tier === 'touched' || tier === 'turning' ? first?.[0] : undefined);
  const of = tier === 'tolmouth' ? first?.[1] : tier === 'touched' || tier === 'turning' ? (second ?? first)?.[1] : undefined;
  return (adj ? adj + ' ' : '') + base + (of ? ' OF ' + of : '');
}
