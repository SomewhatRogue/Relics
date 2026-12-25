/**
 * Where a crouched Rogue is hidden in the valley (sim/unseen.ts; Kyle, 2026-12-24: "get invisibility after being in corn for x
 * seconds"): standing corn and rye, long grass, a big bush. One answer for what is decided and what is drawn: vale/grass.ts grows
 * its corn and its long grass by these same sums, so what looks like cover is cover. Pure.
 */
import type { GameMap } from '../arena.js';
import { COTTAGE, inField, offRoad, type Vale } from './things.js';

export type Cover = 'corn' | 'grass' | 'bush';
/** `edge`: this far inside the corn or the long grass before it hides you (its edge is thin). `road`: corn stands this far off a trodden way, long grass `verge` off. `bush`: how big a bush must be, and how wide it hides (tiles, at scale 1). */
export const COVER = { edge: 0.3, road: 0.2, verge: 1, bush: 0.75, wide: 1.25, foot: 2, home: 2.2 };

/** How far inside a road's edge a spot is (less than 0: off it, by that much). */
export const roadAt = (v: Vale, x: number, y: number): number => v.roads.reduce((k, q) => Math.max(k, q.half - offRoad(q.pts, x, y)), -9);
/** The slow swell the grass grows by, -1 to 1: thick where it is high. */
export const lushAt = (x: number, y: number): number => Math.sin(x * 0.31 + Math.sin(y * 0.21) * 2) * 0.5 + Math.sin(y * 0.37 + x * 0.13 + 2) * 0.5;
/** Where the land has gone to long grass at all: here and there, not everywhere. */
const wild = (x: number, y: number): number => Math.sin(x * 0.047 + 2.1) * Math.cos(y * 0.039 + 0.6) + 0.4 * Math.sin(x * 0.017 - y * 0.023);

/** Only what of the valley touches a box, so a blade of grass is not asked about a road three miles off. */
export function nearBox(v: Vale, x0: number, y0: number, x1: number, y1: number, by = 5): Vale {
  const hit = (a: number, b: number, c: number, d: number) => a < x1 + by && c > x0 - by && b < y1 + by && d > y0 - by;
  const roads: Vale['roads'] = [];
  for (const { pts, half } of v.roads) for (let i = 1; i < pts.length; i++) { const a = pts[i - 1], b = pts[i]; if (hit(Math.min(a.x, b.x), Math.min(a.y, b.y), Math.max(a.x, b.x), Math.max(a.y, b.y))) roads.push({ half, pts: [a, b] }); }
  return { ...v, roads, fields: v.fields.filter((f) => hit(f.x, f.y, f.x + f.w, f.y + f.h)), things: v.things.filter((o) => o.x2 === undefined && hit(o.x - 6, o.y - 6, o.x + 6, o.y + 6)) };
}

/** How far inside standing corn a spot is (tiles; 0 or less, none stands there). `road`: roadAt there, if it is known already. */
export function cornIn(v: Vale, x: number, y: number, road = roadAt(v, x, y)): number {
  let best = -9;
  for (const f of v.fields) if (f.mat === 'crop') best = Math.max(best, inField(f, x, y));
  return Math.min(best, -COVER.road - road);
}

/** How far inside long grass a spot is (about tiles; 0 or less, none grows there): not on a field or a verge, nor about a house, a fire or the foot of anything. */
export function longGrassIn(v: Vale, x: number, y: number, road = roadAt(v, x, y)): number {
  const thick = Math.min((lushAt(x, y) - 0.62) * 6, wild(x, y) * 5);
  if (thick <= 0 || road > -COVER.verge || v.fields.some((f) => inField(f, x, y) > -0.5) || v.relief?.flats.some((f) => Math.hypot(f.x - x, f.y - y) < f.r)) return -1;
  for (const o of v.things) {
    if (o.k === 'bush' || o.x2 !== undefined) continue;
    const d = Math.hypot(o.x - x, o.y - y);
    if (d < (o.k === 'cottage' ? COTTAGE.w / 2 + COVER.home : o.k === 'fire' || o.k === 'tent' ? 4 : COVER.foot)) return -1;
  }
  return Math.min(thick, -COVER.verge - road);
}

const CELL = 8;
/** The valley in squares, each with only what is near it, made as it is first asked about. */
const squares = new WeakMap<Vale, Map<number, Vale>>();
function near(v: Vale, x: number, y: number): Vale {
  const i = Math.floor(x / CELL), j = Math.floor(y / CELL), k = i * 4096 + j, all = squares.get(v) ?? squares.set(v, new Map()).get(v)!;
  return all.get(k) ?? all.set(k, nearBox(v, i * CELL, j * CELL, (i + 1) * CELL, (j + 1) * CELL)).get(k)!;
}

/** What hides a crouched body at a spot, or null. The one place this is judged. */
export function coverAt(m: Pick<GameMap, 'vale'>, x: number, y: number): Cover | null {
  if (!m.vale) return null;
  const v = near(m.vale, x, y), road = roadAt(v, x, y);
  if (cornIn(v, x, y, road) > COVER.edge) return 'corn';
  for (const o of v.things) if (o.k === 'bush' && (o.s ?? 1) >= COVER.bush && Math.hypot((o.x - x) / COVER.wide, o.y - y) < o.s!) return 'bush';
  return longGrassIn(v, x, y, road) > COVER.edge ? 'grass' : null;
}
