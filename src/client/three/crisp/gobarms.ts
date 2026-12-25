/**
 * What each sort of crisp goblin carries and wears over the bare one (crispgob.ts): sculpted into its one mesh, on bones
 * of its own where it has to move by itself. A sort is told by its outline at twenty tiles, and by one bright thing on dark gear:
 * the knife its filed edge, the archer a bow of bone as tall as itself, the shield a skull nailed to a door of a board,
 * the lunger the leaf of a spear longer than a man, the brute a block of pale stone, the thieves somebody's gold candlestick.
 */
import { board, hatchet } from './gobboard';
import type { Enemy } from '../../../sim/types';
import { archer } from './gobbow';
import { BUTCHER_BUILD, butcher } from './gobbutch';
import { drummer } from './gobdrum';
import { TORCH_TOP, torcher } from './gobfire';
import { bearer } from './gobflag';
import { hexer } from './gobhex';
import { blower } from './gobhorn';
import { runner } from './gobhorse';
import { PLATED_BUILD, ironhide } from './gobiron';
import { BRUTE, brute } from './gobmaul';
import { netter } from './gobnet';
import { oiler } from './goboil';
import { lunger } from './gobpike';
import { sack } from './gobsack';
import { WICK, sapper } from './gobsap';
import { rank } from './gobstakes';
import { stoker } from './gobstoke';
import { cut, horn, loft, type Part } from './kit';
import { BONE, HIDE, IRON, RUST } from './paint';

export type Bones = Record<string, Part>;
export interface GobKit {
  /** Bones it needs beyond the bare goblin's; its shape. */
  bones?: readonly string[];
  make: (g: Bones, marks: string) => void;
  /** Something in the left hand too: a fist, not claws (`thing`: on the bone `of`, gobheld.ts). */
  holds?: 'bow' | 'board' | 'thing';
  /** What is on its back stands straight up however it bends; the bone it throws; where its fire is: a bone, and the spot on it. */
  upright?: boolean; throws?: 'kn' | 'of'; fire?: [on: string, x: number, y: number, z: number];
  /** Something on its head in place of its hair. */
  hood?: boolean;
  /** Both hands on what the right holds: the left's room on it, behind the right (ahead is under 0), as twohand.ts. */
  grip?: [number, number];
  /** Broader than the bare goblin, a bone at a time. */
  build?: Record<string, [number, number, number]>;
  /** How much stouter what it holds is drawn far off (crispgobbody.ts `far`), if not the knife's half as much again. */
  stout?: number;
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

export type GobSort = '' | 'bow' | 'shield' | 'lunger' | 'heavy' | 'looter' | 'thief' | 'runner' | 'blower' | 'rank' | 'netter' | 'torch' | 'hexer' | 'drummer' | 'banner' | 'oiler' | 'sapper' | 'stoker' | 'ironhide' | 'butcher';
const CUTS: [number, number] = [0.12, 0.58], thief: GobKit = { bones: ['sk'], make: (g) => { knife(g.kn), sack(g); }, hood: true, edge: CUTS };
export const KITS: Record<GobSort, GobKit> = {
  '': { make: (g) => knife(g.kn), edge: CUTS },
  bow: { bones: ['bw', 'bU', 'bL', 'sU', 'sL', 'ar'], make: archer, holds: 'bow', hood: true, stout: 0.3, edge: [0, 0] },
  shield: { bones: ['bd'], make: (g) => { board(g.bd), hatchet(g.kn); }, holds: 'board', edge: [0.2, 0.44] },
  lunger: { make: lunger, hood: true, grip: [-0.5, -0.22], stout: 0.4, edge: [1.1, 1.36] },
  heavy: { make: brute, grip: [0.18, 0.34], build: BRUTE, stout: 0.08, edge: [0.5, 0.9] },
  looter: thief,
  thief,
  // The valley's three ways on open ground (shared/vale/foes.ts), by their part in the pack; then the back line and the crafts.
  runner: { make: runner, hood: true, grip: [-0.5, -0.22], stout: 0.4, edge: [1.1, 1.36] },
  blower: { bones: ['hn'], make: blower, hood: true, edge: CUTS },
  rank: { bones: ['bd'], make: rank, holds: 'board', hood: true, edge: [0.2, 0.44] },
  netter: { bones: ['of'], make: netter, holds: 'thing', throws: 'of', hood: true, edge: [0.4, 0.75] },
  torch: { bones: ['sk', 'fl'], make: torcher, fire: ['kn', 0, TORCH_TOP, 0], hood: true, stout: 0.2, edge: [0.3, 0.6] },
  hexer: { make: hexer, hood: true, stout: 0.35, edge: [0, 0] },
  drummer: { bones: ['of', 'sk'], make: drummer, holds: 'thing', edge: [0.1, 0.4] },
  banner: { bones: ['sk', 'fg'], make: bearer, upright: true, edge: CUTS },
  oiler: { bones: ['sk'], make: oiler, throws: 'kn', hood: true, stout: 0.15, edge: [0, 0] },
  sapper: { bones: ['sk', 'fl'], make: sapper, fire: ['hd', ...WICK], hood: true, edge: [0.4, 0.66] },
  stoker: { make: stoker, grip: [0.18, 0.34], build: BRUTE, hood: true, stout: 0.2, edge: [0.7, 1.05] },
  butcher: { make: butcher, build: BUTCHER_BUILD, stout: 0.15, edge: [0.15, 0.62] },
  ironhide: { make: ironhide, grip: [0.1, 0.2], build: PLATED_BUILD, hood: true, stout: 0.15, edge: [0.42, 0.68] },
};

const SORTS = new Set<string>(Object.keys(KITS));
/** The parts in a pack that have a body of their own, whatever sort they are made from (shared/vale/foes.ts OPEN). */
const PARTS: Partial<Record<NonNullable<Enemy['role']>, GobSort>> = { runner: 'runner', blower: 'blower', rank: 'rank' };
/** Which crisp body a goblin has, if any (a pack's leader wears its marks and one with a name its trophies, gobmarks.ts): a champion is one of these grown big, and named. The butcher, named or not. No boss yet. */
export function sortOf(e: Enemy): GobSort | null {
  if (e.boss) return null;
  if (e.kind === 'butcher') return 'butcher';
  if (e.kind !== 'scrapper') return null;
  const s = (e.role && PARTS[e.role]) ?? (e.bow ? (e.variant && e.variant !== 'roofer' ? null : 'bow') : e.variant ?? '');
  return s !== null && SORTS.has(s) ? (s as GobSort) : null;
}
