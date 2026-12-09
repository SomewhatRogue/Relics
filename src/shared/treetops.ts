/**
 * Trees that hide nobody (Kyle, 2026-12-06 for the tutorial wood, then every map): the 2.5D camera looks from the
 * south, so a tall tree's picture rises up the screen over whatever ground lies NORTH of it. A tall tree with ground
 * a hero can reach north of it, within its picture's reach and a tile either side, is drawn as just its crown's top
 * (`Round.top`, paint only: propcards.ts `topCut`), and the wood still closes the screen as a row of treetops.
 *
 * A tree with ground both north and south of it stands in the play space: it stays whole (behindtree.ts shows a body
 * behind it) unless something the player must see lies behind it (a door, the way out, a shrine, the start).
 * Pure: the caller says what ground is; the room never reads the result.
 */
import type { Round, RoundKind } from './arena.js';

type Pt = { x: number; y: number };
/** How far (tiles) each tall kind's picture reaches back up the screen: (its height less the bare trunk) over 12 pixels a tile. */
export const TREE_REACH: Partial<Record<RoundKind, number>> = { pine: 7, tree: 5.5, deadtree: 3.5 };
/** A tile either side of the trunk: a crown is about two to three tiles wide. */
const SIDE = 1;
/** How far south ground counts as "stands among the play space". */
const SOUTH = 2.5;
const STEP = 0.5;

/** Does ground (by `ground`) lie in x within `SIDE` of `x`, y from `y0` to `y1`? */
function anyGround(ground: (x: number, y: number) => boolean, x: number, y0: number, y1: number): boolean {
  for (let gy = y0; gy <= y1; gy += STEP) for (let gx = x - SIDE; gx <= x + SIDE; gx += STEP) if (ground(gx, gy)) return true;
  return false;
}

/** Is this tree one whose picture covers the play space behind it, and so should be shown as only its top? */
export function hidesGround(r: Round, ground: (x: number, y: number) => boolean, must: Pt[] = [], h = Infinity, among = true): boolean {
  const reach = TREE_REACH[r.kind];
  if (!reach || r.low || r.top) return false;
  // Ground north of it, from its trunk's foot back up the picture's reach.
  if (!anyGround(ground, r.x, r.y - reach, r.y - r.r - 0.1)) return false;
  // Ground south of it too: it stands in the play space; whole, unless something to be seen is behind it. (In the
  // map's last rows the strip left south of it is the wood closing the screen: that counts as its edge, not as play space.)
  if (among && r.y + SOUTH < h && anyGround(ground, r.x, r.y + r.r + 0.1, r.y + SOUTH)) return must.some((p) => Math.abs(p.x - r.x) <= SIDE + 0.5 && p.y < r.y - r.r && r.y - p.y <= reach);
  return true;
}

/** The trees of `rounds` to draw as their tops only. */
/** `h`: the map's height in tiles. `among` false: every tree is an edge tree (a wood whose open ground is all drawn, shared/woodedge.ts), none stands in the play space. */
export function topTrees(rounds: Round[], ground: (x: number, y: number) => boolean, must: Pt[] = [], h = Infinity, among = true): Round[] {
  return rounds.filter((r) => hidesGround(r, ground, must, h, among));
}
