/**
 * Trees that hide nobody (Kyle, 2026-12-06 for the tutorial wood, then every map): the 2.5D camera looks from the
 * south, so a tall tree's picture rises up the screen over whatever ground lies NORTH of it. A tall tree with ground
 * a hero can reach north of it, within its picture's reach and a tile either side, is drawn as just its crown's top
 * (`Round.top`, paint only: propcards.ts `topCut`), and the wood still closes the screen as a row of treetops.
 *
 * A tree with ground both north and south of it stands in the play space. Kyle, 2026-12-08 ("less trees occluding
 * things", "shouldn't block the playable sightlines"): it too shows only its top when its picture covers real play
 * space: at least `AMONG_MIN` of OPEN ground straight behind its trunk (`openGround`: a path, the boards, a clearing,
 * not the wood's own floor among other trunks), or something the player must see (a door, the way out, a shrine, the
 * start, a find). So a stand keeps its trees whole and only the row in front of a clearing shows tops; a tree beside
 * open ground, with a sliver of it behind a crown's edge, stays whole (behindtree.ts shows a body behind it), and a
 * tree with no ground north of it (the wood's walls) always does. Pure: the caller says what ground is; the room never reads it.
 */
import type { Round, RoundKind } from './arena.js';

type Pt = { x: number; y: number };
/** How far (tiles) each tall kind's picture reaches back up the screen: (its height less the bare trunk) over 12 pixels a tile. */
export const TREE_REACH: Partial<Record<RoundKind, number>> = { pine: 7, tree: 5.5, deadtree: 3.5 };
/** A tile either side of the trunk: a crown is about two to three tiles wide. */
const SIDE = 1;
/** Among the play space, only the ground straight behind the trunk counts (half a tile either side)... */
const AMONG_SIDE = 0.5;
/** ...and the tree is a top once its picture covers this many sample points of it (about one and a half tiles). */
const AMONG_MIN = 6;
/** How far south ground counts as "stands among the play space". */
const SOUTH = 2.5;
const STEP = 0.5;

/** How far (tiles) from any tall tree's trunk ground counts as open, out from under the wood. */
const OPEN = 1.75;

/** Ground out from under the trees: walkable (by `ground`) and `OPEN` tiles clear of every tall tree in `rounds`. */
export function openGround(ground: (x: number, y: number) => boolean, rounds: Round[]): (x: number, y: number) => boolean {
  const cells = new Map<number, Round[]>(), key = (i: number, j: number) => i * 4096 + j;
  for (const r of rounds) if (TREE_REACH[r.kind]) {
    const k = key(Math.floor(r.x / 2), Math.floor(r.y / 2));
    (cells.get(k) ?? cells.set(k, []).get(k)!).push(r);
  }
  return (x, y) => {
    if (!ground(x, y)) return false;
    const i = Math.floor(x / 2), j = Math.floor(y / 2);
    for (let a = i - 1; a <= i + 1; a++) for (let b = j - 1; b <= j + 1; b++) for (const r of cells.get(key(a, b)) ?? []) if (Math.hypot(r.x - x, r.y - y) < OPEN) return false;
    return true;
  };
}

/** How many points (a half-tile grid) of ground lie in x within `side` of `x`, y from `y0` to `y1`? */
function groundIn(ground: (x: number, y: number) => boolean, x: number, y0: number, y1: number, side = SIDE): number {
  let n = 0;
  for (let gy = y0; gy <= y1; gy += STEP) for (let gx = x - side; gx <= x + side + 1e-6; gx += STEP) if (ground(gx, gy)) n++;
  return n;
}
const anyGround = (ground: (x: number, y: number) => boolean, x: number, y0: number, y1: number) => groundIn(ground, x, y0, y1) > 0;

/** Is this tree one whose picture covers the play space behind it, and so should be shown as only its top? */
export function hidesGround(r: Round, ground: (x: number, y: number) => boolean, must: Pt[] = [], h = Infinity, among = true, open = ground): boolean {
  const reach = TREE_REACH[r.kind];
  if (!reach || r.low || r.top) return false;
  // Ground north of it, from its trunk's foot back up the picture's reach.
  if (!anyGround(ground, r.x, r.y - reach, r.y - r.r - 0.1)) return false;
  // Ground south of it too: it stands in the play space; a top only if it covers real ground or a sight. (In the map's
  // last rows the strip left south of it is the wood closing the screen: that counts as its edge, not as play space.)
  if (!among || r.y + SOUTH >= h || !anyGround(ground, r.x, r.y + r.r + 0.1, r.y + SOUTH)) return true;
  if (groundIn(open, r.x, r.y - reach, r.y - r.r - 0.1, AMONG_SIDE) >= AMONG_MIN) return true;
  return must.some((p) => Math.abs(p.x - r.x) <= SIDE + 0.5 && p.y < r.y - r.r && r.y - p.y <= reach);
}

/** The trees of `rounds` to draw as their tops only. */
/** `h`: the map's height in tiles. `among` false: every tree is an edge tree (a wood whose open ground is all drawn, shared/woodedge.ts), none stands in the play space. */
/** `open`: what counts as open ground among the trees (by default `openGround` of these rounds). */
export function topTrees(rounds: Round[], ground: (x: number, y: number) => boolean, must: Pt[] = [], h = Infinity, among = true, open = openGround(ground, rounds)): Round[] {
  return rounds.filter((r) => hidesGround(r, ground, must, h, among, open));
}
