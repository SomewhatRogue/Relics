/**
 * Trees never block the view (Kyle, twice). The lens stands behind your hero at the height of a tree's crown, so a crown it
 * is inside, or one between it and them, is a wall of black. The rule is kept twice. Here, by where a tree may stand: none
 * whose crown reaches the strip the lens looks along from any spot on a road or a place's open ground. And where you walk
 * off the road into the woods, by the drawing: a crown in the way is gone, all of it together (client three/seefade.ts). Pure.
 */
import type { Thing, Vale } from './things.js';

/** How far a crown reaches from its trunk, in tiles at scale 1: what is drawn (three/vale/trees.ts), held to it by a test. */
export const CROWN: Partial<Record<Thing['k'], number>> = { oak: 8.9, ash: 4.7, thorn: 4.1, 'lowfurrow.willow': 5 };
/** How far south of your hero the lens stands at its furthest (client/lowview.ts), and what it lags by as they run. */
export const BEHIND = 15.5;
/** Air left between a crown and that strip. */
export const AIR = 0.6;

type P = { x: number; y: number };
export interface Box { x: number; y: number; w: number; h: number }
const off = (a: P, b: P, x: number, y: number): number => {
  const dx = b.x - a.x, dy = b.y - a.y, k = Math.max(0, Math.min(1, ((x - a.x) * dx + (y - a.y) * dy) / (dx * dx + dy * dy || 1)));
  return Math.hypot(x - a.x - dx * k, y - a.y - dy * k);
};

/** How far a spot is from a leg of road or the strip south of it that the lens crosses; 0 in it. */
function offLeg(a: P, b: P, x: number, y: number): number {
  const k = (x - a.x) / (b.x - a.x || 1e-9), top = a.y + (b.y - a.y) * k;
  if (k >= 0 && k <= 1 && y >= top && y <= top + BEHIND) return 0;
  const c = { x: a.x, y: a.y + BEHIND }, d = { x: b.x, y: b.y + BEHIND };
  return Math.min(off(a, b, x, y), off(c, d, x, y), off(a, c, x, y), off(b, d, x, y));
}

/** How far a spot is outside everything the lens looks along: every road's whole width, every place's open ground. Less than 0 inside. `most`: stop caring past this. */
export function offView(roads: Vale['roads'], open: readonly Box[], x: number, y: number, most = 14): number {
  let best = most;
  for (const { pts, half } of roads) for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1], b = pts[i], q = best + half;
    if (x < Math.min(a.x, b.x) - q || x > Math.max(a.x, b.x) + q || y < Math.min(a.y, b.y) - q || y > Math.max(a.y, b.y) + BEHIND + q) continue;
    best = Math.min(best, offLeg(a, b, x, y) - half);
  }
  for (const o of open) best = Math.min(best, Math.hypot(Math.max(o.x - x, 0, x - o.x - o.w), Math.max(o.y - y, 0, y - o.y - o.h - BEHIND)));
  return best;
}

/** How much too near a tree stands (tiles; nothing or less is well). What has no crown is never too near. */
export const crowds = (o: Thing, roads: Vale['roads'], open: readonly Box[]): number => (CROWN[o.k] ? CROWN[o.k]! * (o.s ?? 1) + AIR - offView(roads, open, o.x, o.y) : 0);

/** A tree at a spot, or the widest there is room for there; nothing if there is none. */
export function fitting(o: Thing, roads: Vale['roads'], open: readonly Box[]): Thing | null {
  for (const k of [o.k, ...(['ash', 'thorn'] as const).filter((k) => CROWN[k]! < (CROWN[o.k] ?? 0))]) if (crowds({ ...o, k }, roads, open) <= 0) return { ...o, k };
  return null;
}
