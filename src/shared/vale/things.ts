/**
 * What stands in the valley: one list, read by the room (what you walk into) and by the drawing (three/vale/). Pure.
 * `s` scales it, `t` turns it (radians, 0 faces south, the way the camera looks from), `x2`, `y2` end a run (a hedge, a wall).
 */
import type { Round } from '../arena.js';

export type ThingKind = 'oak' | 'ash' | 'thorn' | 'bush' | 'hedge' | 'rock' | 'cottage' | 'wall' | 'fence' | 'cart' | 'stack' | 'stook' | 'stone' | 'scare' | 'well' | 'tent' | 'fire' | 'post' | 'log' | 'mill'
  /** A place's own (place.ts): 'barrowby.church'. */
  | `${string}.${string}`;
export interface Thing { k: ThingKind; x: number; y: number; s?: number; t?: number; x2?: number; y2?: number; seed?: number; /** Seen from anywhere, however far (a tower, a mill). */ far?: boolean; /** What else its maker must know: its size, its state (a town's: wickhold/plan.ts). */ more?: More }
/** A made thing's own particulars. */
export interface More { w?: number; d?: number; h?: number; [k: string]: unknown }
export interface Field { x: number; y: number; w: number; h: number; mat: 'crop' | 'stubble' | 'mud' }
/** A piece of the valley. `skirt`: how far past its edge the ground is drawn, rising into hills. */
export interface Vale { things: Thing[]; roads: { pts: { x: number; y: number }[]; half: number }[]; fields: Field[]; skirt: number; /** Hills and hollows, for the eye (relief.ts). */ relief?: import('./relief.js').Relief; /** A town's paving (wickhold/plan.ts), and what state it was built in: the ground is made again when it changes. */ town?: { key: string; pave: Pave[] } }
/** A stretch of a town's ground: a box, or a line `line` tiles either side from (x, y) to (x + w, y + h), or a round (`round`). Cobbles where there is none. */
export interface Pave { mat: 'flags' | 'earth' | 'mud' | 'grass'; x: number; y: number; w: number; h: number; line?: number; round?: boolean }

/** A cottage's plan (tiles, at scale 1), turned with it. */
export const COTTAGE = { w: 10.5, d: 6.5 };

const FEET: Partial<Record<ThingKind, number>> = { oak: 1.05, ash: 0.6, thorn: 0.4, rock: 0.9, stack: 2.3, stook: 0.45, stone: 0.75, scare: 0.15, well: 1.15, tent: 1.5, fire: 0.7, post: 0.2 };

/** Circles along a line, close enough that nobody slips between. */
export function run(out: Round[], x: number, y: number, x2: number, y2: number, r: number): void {
  const n = Math.max(1, Math.ceil(Math.hypot(x2 - x, y2 - y) / (r * 1.5)));
  for (let i = 0; i <= n; i++) out.push({ kind: 'rock', x: x + ((x2 - x) * i) / n, y: y + ((y2 - y) * i) / n, r, wall: true });
}

/** What you walk into, as circles the room already knows. Bushes and crops are walked through. */
export function solids(things: readonly Thing[], own: Record<string, (out: Round[], o: Thing) => void> = {}): Round[] {
  const out: Round[] = [];
  for (const o of things) {
    const s = o.s ?? 1, c = Math.cos(o.t ?? 0), n = Math.sin(o.t ?? 0), at = (u: number, v: number): [number, number] => [o.x + u * c + v * n, o.y - u * n + v * c];
    if (own[o.k]) own[o.k](out, o);
    else if (o.x2 !== undefined && o.y2 !== undefined) run(out, o.x, o.y, o.x2, o.y2, o.k === 'hedge' ? 0.7 : 0.4);
    else if (o.k === 'cottage') {
      const w = (COTTAGE.w / 2) * s, d = (COTTAGE.d / 2) * s, r = 0.8, q = [at(-w + r, -d + r), at(w - r, -d + r), at(w - r, d - r), at(-w + r, d - r)];
      q.forEach((a, i) => run(out, a[0], a[1], q[(i + 1) % 4][0], q[(i + 1) % 4][1], r));
    } else if (o.k === 'cart') run(out, ...at(-1.3 * s, 0), ...at(1.3 * s, 0), 0.8);
    else if (o.k === 'log') run(out, ...at(-2 * s, 0), ...at(2 * s, 0), 0.45);
    else if (FEET[o.k]) out.push({ kind: 'rock', x: o.x, y: o.y, r: FEET[o.k]! * s });
  }
  return out;
}

/** How far inside a field a spot is (tiles; less than 0 outside). */
export const inField = (f: Field, x: number, y: number): number => Math.min(x - f.x, f.x + f.w - x, y - f.y, f.y + f.h - y);

/** How far a spot is from a line of points. */
export function offRoad(pts: readonly { x: number; y: number }[], x: number, y: number): number {
  let best = Infinity;
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1], b = pts[i], dx = b.x - a.x, dy = b.y - a.y, k = Math.max(0, Math.min(1, ((x - a.x) * dx + (y - a.y) * dy) / (dx * dx + dy * dy || 1)));
    best = Math.min(best, Math.hypot(x - a.x - dx * k, y - a.y - dy * k));
  }
  return best;
}
