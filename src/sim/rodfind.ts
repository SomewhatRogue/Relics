/**
 * A fishing rod in a chest (shared/rods.ts; Kyle, 2026-11-29: "better fishing poles ... rare or unique loot in the
 * world ... higher chances at higher levels"): as a chest starts opening, each player's own chance at each rod, the
 * best one that comes up kept for them; given as it opens (a `rod` event: the rack is on their save, client/game.ts).
 * Decided from the chest, the player and the level alone, never the room's dice, so no other roll moves and every
 * screen agrees.
 */
import { ROD_IDS, rodChance, type RodId } from '../shared/rods';

/** A number in [0, 1) from the chest, the player and the rod (FNV-1a over them). */
function roll(c: { id: number; x: number; y: number }, who: string, rod: string, lv: number): number {
  let h = 2166136261;
  for (const ch of `${c.id}:${Math.round(c.x * 100)}:${Math.round(c.y * 100)}:${who}:${rod}:${lv}`) h = Math.imul(h ^ ch.charCodeAt(0), 16777619) >>> 0;
  return (h % 100000) / 100000;
}

/** Each player's rod from this chest, if one comes up: the best first. */
export function rollRods(c: { id: number; x: number; y: number; boss?: number; rods?: Record<string, RodId> }, players: { id: string }[], lv: number): void {
  for (const p of players) {
    if (c.rods?.[p.id]) continue;
    const got = [...ROD_IDS].reverse().find((r) => roll(c, p.id, r, lv) < rodChance(r, lv, c.boss !== undefined));
    if (got) (c.rods ??= {})[p.id] = got;
  }
}
