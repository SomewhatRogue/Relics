/**
 * The four pieces worn besides the hand, body, legs and rings (docs/design/paper-doll.md, Kyle 2026-11-28): the
 * head (a hooded cloak, a coif, a helm), the hands, the feet and an amulet at the neck. Modifiers and costs only;
 * the BODY still sets the weight. Kept on a profile and a hero as `worn`, by slot; none in older saves.
 */
import type { Item } from './loot.js';
import { WORN_SLOTS, type WornSlot } from './mods.js';

export type Worn = Partial<Record<WornSlot, Item>>;
export { WORN_SLOTS, type WornSlot };

/** Is this a slot kept in `worn`? */
export const isWornSlot = (s: string | undefined): s is WornSlot => !!s && (WORN_SLOTS as string[]).includes(s);

/** The worn four as a list (for gearStats, hunger and the like), in slot order. */
export const wornList = (w: Worn | undefined): Item[] => (w ? WORN_SLOTS.flatMap((s) => (w[s] ? [w[s]!] : [])) : []);

/** Swap `was` for `next` (or take it off) wherever it's worn among the four. */
export function swapWorn(w: Worn | undefined, was: Item, next: Item | null): void {
  if (!w) return;
  for (const s of WORN_SLOTS) if (w[s] === was) next ? (w[s] = next) : delete w[s];
}

/** Each of the four put through `f` (a save's tidy, a job's growth), in place. */
export function mapWorn(w: Worn | undefined, f: (it: Item) => Item): void {
  if (w) for (const s of WORN_SLOTS) if (w[s]) w[s] = f(w[s]!);
}
