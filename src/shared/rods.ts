/**
 * Fishing rods (docs/design/pastimes-redesign.md, Kyle 2026-11-29: "better fishing poles ... rare or unique loot in
 * the world ... higher chances at higher levels", "straight upgrades"): kept on the rack at the pond
 * (`Profile.rods`), never in the pack, never traded; you fish with the best you have. Each better than the last: a lean
 * to bigger fish (`size`, taken off the small-fish exponent), a line that holds a harder pull (`strong`, added to
 * FISH.snap), a quicker reel (`reel`, times FISH.reel) and the bite sooner (`quick`, times the wait).
 * Found in chests (sim/rodfind.ts): from level 1, `from` the level it can first come at, `chance` its share a chest
 * at that level and `per` more each level above; a boss's chest doubles it.
 */
export const ROD_IDS = ['plain', 'ash', 'yew', 'miller'] as const;
export type RodId = (typeof ROD_IDS)[number];
export interface Rod { size: number; strong: number; reel: number; quick: number; from: number; chance: number; per: number }

export const RODS: Record<RodId, Rod> = {
  plain: { size: 0, strong: 0, reel: 1, quick: 1, from: 0, chance: 0, per: 0 },
  ash: { size: 0.15, strong: 0.08, reel: 1.1, quick: 0.95, from: 1, chance: 0.03, per: 0.002 },
  yew: { size: 0.3, strong: 0.16, reel: 1.2, quick: 0.88, from: 5, chance: 0.01, per: 0.001 },
  miller: { size: 0.5, strong: 0.26, reel: 1.3, quick: 0.8, from: 10, chance: 0.003, per: 0.0005 },
};
export const isRod = (x: unknown): x is RodId => typeof x === 'string' && (ROD_IDS as readonly string[]).includes(x);
export const rodRank = (id: RodId) => ROD_IDS.indexOf(id);
/** The best rod on a rack (the plain one if none). */
export const bestRod = (rack: readonly string[] | undefined): RodId => (rack ?? []).filter(isRod).reduce<RodId>((b, r) => (rodRank(r) > rodRank(b) ? r : b), 'plain');
/** A save's rack, whatever it says: known rods once each. */
export const fitRods = (raw: unknown): RodId[] => (Array.isArray(raw) ? [...new Set(raw.filter(isRod))] : []);
/** A rod's chance in one chest at level `lv` (0 below its level), a boss's doubled. */
export const rodChance = (id: RodId, lv: number, boss: boolean) => {
  const r = RODS[id];
  if (!r.chance || (lv < r.from && !(boss && id === 'miller'))) return 0;
  return (r.chance + r.per * Math.max(0, lv - r.from)) * (boss ? 2 : 1);
};
