/**
 * What each sort of crisp goblin carries and wears over the bare one (crispgob.ts): sculpted into its one mesh, on bones
 * of its own where it has to move by itself. A sort is told by its outline at twenty tiles, and by one bright thing on dark gear:
 * the knife its filed edge, the archer a bow of bone as tall as itself, the shield a skull nailed to a door of a board,
 * the lunger the leaf of a spear longer than a man, the brute a block of pale stone, the thieves somebody's gold candlestick.
 */
import { board, hatchet } from './gobboard';
import type { Enemy } from '../../../sim/types';
import { archer } from './gobbow';
import { BRUTE, brute } from './gobmaul';
import { lunger } from './gobpike';
import { sack } from './gobsack';
import { cut, horn, loft, type Part } from './kit';
import { BONE, HIDE, IRON, RUST } from './paint';

export type Bones = Record<string, Part>;
export interface GobKit {
  /** Bones it needs beyond the bare goblin's; its shape. */
  bones?: readonly string[];
  make: (g: Bones) => void;
  /** Something in the left hand too: a fist, not claws. */
  holds?: 'bow' | 'board';
  /** Something on its head in place of its hair. */
  hood?: boolean;
  /** Both hands on what the right holds: the left's room on it, behind the right (ahead is under 0), as twohand.ts. */
  grip?: [number, number];
  /** Broader than the bare goblin, a bone at a time. */
  build?: Record<string, [number, number, number]>;
  /** The part of what is in its right hand that cuts, from the fist (its trail). */
  edge: [number, number];
}

/** The knife (its -y the point): long, notched, bound in hide, rust up the back, a bright filed edge. */
export function knife(w: Part): void {
  loft(w, HIDE, [[0.07, 0.018, 0.02], [0.03, 0.016, 0.018], [-0.05, 0.019, 0.021]], { seg: 6, open: true });
  horn(w, BONE, 0.02, 0.05, [0, 0.065, 0], [0, 0, 0], 0, 4);
  cut(w, IRON, [[-0.05, 0.012], [0.05, 0.02], [0.055, -0.008], [-0.05, -0.016]], 0.036, [0, -0.06, 0], [0, Math.PI / 2, 0]);
  const flat: [number, number, number] = [0, -Math.PI / 2, 0];
  cut(w, RUST, [[-0.028, -0.06], [0.03, -0.06], [0.046, -0.2], [0.028, -0.215], [0.05, -0.25], [0.05, -0.36], [0.034, -0.375], [0.05, -0.405], [0.03, -0.5], [-0.034, -0.6], [-0.03, -0.42], [-0.012, -0.4], [-0.034, -0.36]], 0.012, [0, 0, 0], flat, 0.004);
  cut(w, BONE, [[0.034, -0.08], [0.048, -0.2], [0.03, -0.212], [0.054, -0.25], [0.054, -0.36], [0.037, -0.374], [0.053, -0.405], [0.032, -0.5], [-0.03, -0.6], [0.018, -0.49], [0.034, -0.4], [0.034, -0.26]], 0.024, [0, 0, 0], flat);
}

export type GobSort = '' | 'bow' | 'shield' | 'lunger' | 'heavy' | 'looter' | 'thief';
const thief: GobKit = { make: (g) => { knife(g.kn), sack(g); }, hood: true, edge: [0.12, 0.58] };
export const KITS: Record<GobSort, GobKit> = {
  '': { make: (g) => knife(g.kn), edge: [0.12, 0.58] },
  bow: { bones: ['bw', 'bU', 'bL', 'sU', 'sL', 'ar'], make: archer, holds: 'bow', hood: true, edge: [0, 0] },
  shield: { bones: ['bd'], make: (g) => { board(g.bd), hatchet(g.kn); }, holds: 'board', edge: [0.2, 0.44] },
  lunger: { make: lunger, hood: true, grip: [-0.5, -0.22], edge: [1.1, 1.36] },
  heavy: { make: brute, grip: [0.18, 0.34], build: BRUTE, edge: [0.5, 0.9] },
  looter: thief,
  thief,
};

const SORTS = new Set<string>(Object.keys(KITS));
/** Which crisp body a goblin has, if any (gobarms.ts has them all; a pack's leader wears its marks, gobmarks.ts): no champion or named one yet. */
export function sortOf(e: Enemy): GobSort | null {
  if (e.kind !== 'scrapper' || e.boss || e.champ || e.name) return null;
  const s = e.bow ? (e.variant && e.variant !== 'roofer' ? null : 'bow') : e.variant ?? '';
  return s !== null && SORTS.has(s) ? (s as GobSort) : null;
}
