/**
 * Finds on the land (docs/design/teeth.md item 5; Kyle, 2026-12-08: "the free roam land outside of the gate can be more
 * interesting, not even necessarily more enemies, just more interesting"): small scenes you come upon and choose about.
 * Laid last on a land's map from its seed (the day's, so each trip out has its own), off every path and claim, and kept
 * as plain data on the map (`map.finds`); the room keeps each one's record and settles it for the whole party
 * (sim/finds.ts). Pure.
 *   cart: a cart on its side, goblins at the load. Drive them off and the carter gives you what they left (a small
 *     cache) and a word about another find. Walk past and it's gone next trip.
 *   camp: goblins asleep round a fire, their stash at the camp's edge. Keep clear and they sleep on; open the stash and
 *     they're up.
 *   rise: an old watchtower. Stand at its stair a moment and you see the land: the next shelter and the finds on the map.
 */
import { block, claim, mark, offLine, prop, type Kit } from './expedkit.js';
import type { Rng } from './rng.js';
import { put } from './gatefieldsfoes.js';

export type FindKind = 'cart' | 'camp' | 'rise';
type P = { x: number; y: number };
type Box = { x: number; y: number; w: number; h: number };

export interface Find {
  id: string; kind: FindKind; x: number; y: number;
  /** cart: the looters; camp: the sleepers. */
  pack?: number;
  /** cart: who hides behind it, and where the thanks is set down. */
  carter?: P; cache?: P;
  /** camp: the stash (a chest in the map's plan). */
  stash?: P;
  /** rise: where you stand to look out (the stair's foot). */
  top?: P;
}

/**
 * `near`: how close any hero comes before the scene's line is said; `climb`: seconds at the stair to see out; `top`: how
 * near the stair's foot counts; `clear`: how far a find keeps from any other foe and from the other finds; `packs`: the
 * finds' own packs (not the bounties', 401 to 408, or the nooks').
 */
export const FIND = { near: 7, climb: 1.2, top: 1.2, clear: 7, packs: { cart: 420, camp: 421 } };

/** Where each kind may lie: a box, and how far from the road (min, max); `wade`: it may stand in shallow water (the Fen's reeds). */
export interface FindArea { kind: FindKind; box: [number, number, number, number]; road: [number, number]; wade?: boolean }

/** Cover a find may clear a space in (it is the land's loose scatter); anything else keeps it off. */
const SOFT = new Set(['bush', 'tree', 'pine', 'deadtree', 'stump', 'hay', 'rock', 'reed', 'crows']);
const allClaims = (k: Kit) => [...k.claims.values()].flat();

/**
 * Is a disk of radius `r` free of everything but loose cover: the map's edge, the water, every block, chest, prop,
 * fire and fixed round thing, and every big claim (a nook, a shelter's ring, the den, the pond; not the road's, which
 * the area's distance keeps)?
 */
function roomy(k: Kit, x: number, y: number, r: number, off: Box[] = [], wade = false): boolean {
  if (x < r + 3 || y < r + 3 || x > (k.mw ?? 0) - r - 3 || y > (k.mh ?? 0) - r - 3) return false;
  if (!k.water.every((w) => (wade && !w.deep) || x < w.x - r - 1 || x > w.x + w.w + r + 1 || y < w.y - r - 1 || y > w.y + w.h + r + 1)) return false;
  const gap = (bx: number, by: number, bw: number, bh: number) => Math.hypot(Math.max(bx - x, 0, x - bx - bw), Math.max(by - y, 0, y - by - bh));
  if (k.blocks.some((b) => gap(b.x, b.y, b.w, b.h) < r + 0.6)) return false;
  if (off.some((b) => gap(b.x, b.y, b.w, b.h) < r + 1)) return false;
  if ([...k.chests, ...k.props, ...k.braziers].some((p) => Math.hypot(p.x - x, p.y - y) < r + 1)) return false;
  if (k.rounds.some((o) => !SOFT.has(o.kind) && Math.hypot(o.x - x, o.y - y) < r + o.r + 0.5)) return false;
  return allClaims(k).every((c) => c.r < 2.4 || Math.hypot(c.x - x, c.y - y) >= c.r + r);
}

/** Clear the loose cover out of a find's space (a clearing, the cart's verge). */
function clearing(k: Kit, s: P, r: number): void {
  k.rounds = k.rounds.filter((o) => !SOFT.has(o.kind) || Math.hypot(o.x - s.x, o.y - s.y) > r + o.r);
}

/** A seeded spot for one find, or null: in its box, its distance from the road, clear of claims, foes and the others. */
export function spotFor(k: Kit, a: FindArea, r: number, taken: P[], off: Box[] = []): P | null {
  const [x0, y0, x1, y1] = a.box;
  for (let t = 0; t < 400; t++) {
    const x = k.rng.range(x0 + r, x1 - r), y = k.rng.range(y0 + r, y1 - r), d = Math.min(...k.roads.map((l) => offLine(l, x, y)));
    if (d < a.road[0] || d > a.road[1]) continue;
    if (k.foes.some((f) => Math.hypot(f.x - x, f.y - y) < FIND.clear) || taken.some((o) => Math.hypot(o.x - x, o.y - y) < FIND.clear * 2)) continue;
    if (roomy(k, x, y, r, off, a.wade)) return { x, y };
  }
  return null;
}

/** The looted cart: on its side, the load spilt, three goblins at it, the carter crouched behind. */
function cart(k: Kit, s: P): Find {
  const pk = FIND.packs.cart;
  block(k, 'cart', s.x - 1.2, s.y - 0.6, 2.4, 1.2, { ruined: true });
  mark(k, 'debris', s.x - 1.8, s.y + 0.7, 3.2, 0.7), mark(k, 'trample', s.x - 2.2, s.y + 1.6, 4.4, 0.6);
  prop(k, 'crate', s.x + 1.9, s.y + 0.9), prop(k, 'barrel', s.x - 2.1, s.y + 1.1);
  put(k, pk, s.x - 0.9, s.y + 1.9, 'swingle'), put(k, pk, s.x + 1, s.y + 2.1, 'fodder'), put(k, pk, s.x + 2.4, s.y - 0.4, 'fodder');
  const carter = { x: s.x - 0.4, y: s.y - 1.4 };
  claim(k, carter.x, carter.y, 0.6);
  return { id: 'cart', kind: 'cart', x: s.x, y: s.y, pack: pk, carter, cache: { x: s.x + 0.4, y: s.y + 1.3 } };
}

/** The sleeping camp: a fire, three or four asleep round it, the stash at the edge away from them. */
function camp(k: Kit, s: P): Find {
  const pk = FIND.packs.camp, n = 3 + k.rng.int(2), a0 = k.rng.range(0, Math.PI * 2);
  k.braziers.push({ x: s.x, y: s.y, r: 0.35, wild: true }), claim(k, s.x, s.y, 0.8);
  mark(k, 'scorch', s.x - 0.8, s.y - 0.4, 1.6, 0.8), mark(k, 'trample', s.x - 2.6, s.y - 1.6, 5.2, 3.2);
  for (let i = 0; i < n; i++) {
    // (On the far side of the fire from the stash: an arc of a half turn.)
    const a = a0 + Math.PI / 2 + (i / Math.max(1, n - 1)) * Math.PI, x = s.x + Math.cos(a) * 1.4, y = s.y + Math.sin(a) * 1.1;
    put(k, pk, x, y, 'fodder', { feeding: true }), k.sleepers.push({ x, y });
  }
  const stash = { x: s.x + Math.cos(a0) * 3.6, y: s.y + Math.sin(a0) * 3 };
  k.chests.push({ ...stash }), claim(k, stash.x, stash.y, 1.2);
  prop(k, 'crate', stash.x + 0.9, stash.y - 0.3);
  return { id: 'camp', kind: 'camp', x: s.x, y: s.y, pack: pk, stash };
}

/** The old watchtower: a square stone stump with a stair on its face; you stand at the stair's foot to see out. */
function rise(k: Kit, s: P): Find {
  block(k, 'watchtower', s.x - 0.9, s.y - 1.2, 1.8, 1.6);
  const top = { x: s.x, y: s.y + 1.1 };
  mark(k, 'trample', s.x - 1, s.y + 0.6, 2, 0.8);
  return { id: 'rise', kind: 'rise', x: s.x, y: s.y, top };
}

const LAY: Record<FindKind, { r: number; lay: (k: Kit, s: P) => Find }> = { cart: { r: 3, lay: cart }, camp: { r: 4.2, lay: camp }, rise: { r: 2.2, lay: rise } };

/**
 * Lay one of each kind the areas name (where there's room), in order, on their own `rng` (so the rest of the map is as
 * it was without them), kept a tile clear of anything in `off` the kit doesn't hold (a land's banks and rises). The finds laid.
 */
export function layFinds(k: Kit, areas: FindArea[], rng: Rng, off: Box[] = []): Find[] {
  const out: Find[] = [], was = k.rng;
  k.rng = rng;
  for (const a of areas) {
    const L = LAY[a.kind], s = spotFor(k, a, L.r, out, off);
    if (s) clearing(k, s, L.r), claim(k, s.x, s.y, L.r), out.push(L.lay(k, s));
  }
  k.rng = was;
  return out;
}

/** Which way `to` lies from `from`, in eight words' worth (findwords.ts turns it into a word). */
export function dirOf(from: P, to: P): number {
  const a = Math.atan2(to.y - from.y, to.x - from.x);
  return (Math.round(a / (Math.PI / 4)) + 8) % 8;
}
