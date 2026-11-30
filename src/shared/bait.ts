/**
 * Bait (docs/design/pastimes-redesign.md, Kyle 2026-11-29: "different bait matters, found as materials in the
 * wilderness"): worms, grubs and minnows from the satchel (shared/materials.ts), one used a cast, or none. Each brings
 * some fish on and puts others off: a weight on each kind's share of the bite (shared/fishing.ts rollFish).
 */
import type { FishId } from './fishtune.js';

export const BAITS = ['worms', 'grubs', 'minnows'] as const;
export type BaitId = (typeof BAITS)[number];
export const isBait = (x: unknown): x is BaitId => typeof x === 'string' && (BAITS as readonly string[]).includes(x);

/** How much likelier each kind takes it (1: as on a bare hook). */
export const BAIT_PULL: Record<BaitId, Partial<Record<FishId, number>>> = {
  worms: { roach: 2.5, rudd: 2, perch: 2.5, eel: 2.5, bream: 0.6, tench: 0.6, carp: 0.4, pike: 0.3 },
  grubs: { bream: 3, tench: 3, rudd: 2, carp: 1.6, roach: 0.8, perch: 0.5, eel: 0.6, pike: 0.2 },
  minnows: { pike: 5, perch: 2.5, eel: 1.5, roach: 0.3, rudd: 0.3, bream: 0.3, tench: 0.4, carp: 0.4 },
};
export const baitPull = (b: BaitId | null | undefined, f: FishId) => (b ? BAIT_PULL[b][f] ?? 1 : 1);
