/**
 * Barrowby's houses, as blocks (tiles, from each one's own middle, z south): one table for what is drawn
 * (client/three/vale/places/barrowbyhouses.ts) and what is walked into. No two are the same plan. Pure.
 */
import type { Round } from '../../arena.js';
import { run, type Thing } from '../things.js';

/** One roofed block. `along`: which way its ridge runs. `foot`: stone at its base. `jut`: its upper floor stands out over the street by this. `lean`: a lean-to, its roof falling that way from `ridge` to `eave`. */
export interface Block {
  x: number; z: number; w: number; d: number; eave: number; ridge: number; along: 'x' | 'z'; foot: number;
  wall: 'daub' | 'lime' | 'madder' | 'stone' | 'plank'; roof: 'thatch' | 'shingle' | 'slate'; jut?: number; lean?: 'e' | 'w';
}
export const PLANS: Record<string, Block[]> = {
  // A longhouse: people at one end, the byre at the other.
  long: [{ x: 0, z: 0, w: 16, d: 6.5, eave: 3.6, ridge: 8.2, along: 'x', foot: 0.85, wall: 'daub', roof: 'thatch' }],
  // Tall and narrow, its gable to the street and its upper floor out over it.
  tall: [{ x: 0, z: 0, w: 6.4, d: 8, eave: 6.8, ridge: 11.8, along: 'z', foot: 0.7, wall: 'madder', roof: 'shingle', jut: 0.75 }],
  // The alehouse: two floors under slate, a wing to the front.
  ale: [{ x: -0.4, z: -0.6, w: 12, d: 6, eave: 6.3, ridge: 11.2, along: 'x', foot: 1, wall: 'lime', roof: 'slate' }, { x: -3.6, z: 2.6, w: 5, d: 4.6, eave: 5.6, ridge: 9.7, along: 'z', foot: 1, wall: 'lime', roof: 'slate' }],
  // Stone, low, a plank lean-to on its end.
  lean: [{ x: -1.4, z: 0, w: 8.4, d: 6.2, eave: 3.3, ridge: 7.7, along: 'x', foot: 0, wall: 'stone', roof: 'thatch' }, { x: 4.4, z: 0.5, w: 3.4, d: 4.6, eave: 2.4, ridge: 4, along: 'x', foot: 0.4, wall: 'plank', roof: 'shingle', lean: 'e' }],
  // The smallest: one room, its roof nearly to the ground, a lean-to the other way.
  low: [{ x: 1.2, z: 0, w: 7, d: 5.8, eave: 2.95, ridge: 7.1, along: 'x', foot: 0.6, wall: 'madder', roof: 'thatch' }, { x: -3.7, z: -0.4, w: 2.9, d: 4.4, eave: 2.3, ridge: 3.5, along: 'x', foot: 0.5, wall: 'plank', roof: 'shingle', lean: 'w' }],
  // An L: the old stone end gable on, the newer timbered half beside it.
  ell: [{ x: 2, z: -0.9, w: 7.6, d: 6, eave: 3.8, ridge: 8, along: 'x', foot: 0.9, wall: 'daub', roof: 'shingle' }, { x: -3.3, z: 0.6, w: 5.2, d: 9, eave: 4.2, ridge: 9, along: 'z', foot: 0, wall: 'stone', roof: 'shingle' }],
  // The grain loft, up off the rats on stone feet.
  loft: [{ x: 0, z: 0, w: 6.6, d: 6, eave: 5.6, ridge: 9.9, along: 'z', foot: 1.5, wall: 'plank', roof: 'thatch' }],
};
/** The burnt one: its stone foot still stands, open at its door and where the back wall fell. */
export const BURNT = { w: 10.4, d: 6.4, door: [0.6, 3.6] as const, back: [-3.6, -0.6] as const };
/** The church, from the middle of its tower: tower, nave, chancel (half sizes and ends). */
export const CHURCH = { half: 4, stone: 18, nave: { x0: 4, x1: 16.5, z0: -3.2, z1: 3.5, eave: 6.4, ridge: 12.8 }, chancel: { x0: 16.5, x1: 21.6, z0: -2.7, z1: 2.8, eave: 5, ridge: 10 } };

const spin = (o: Thing) => { const s = o.s ?? 1, c = Math.cos(o.t ?? 0), n = Math.sin(o.t ?? 0); return (u: number, v: number): [number, number] => [o.x + (u * c + v * n) * s, o.y + (v * c - u * n) * s]; };
/** A line of a thing's own, as circles. */
export const bar = (out: Round[], o: Thing, x: number, z: number, x2: number, z2: number, r = 0.45): void => { const at = spin(o); run(out, ...at(x, z), ...at(x2, z2), r); };
/** A shut box: circles round its edge, their outsides on its walls, and its middle filled. */
export function shut(out: Round[], o: Thing, x0: number, z0: number, x1: number, z1: number, r = 0.8): void {
  bar(out, o, x0 + r, z0 + r, x1 - r, z0 + r, r), bar(out, o, x1 - r, z0 + r, x1 - r, z1 - r, r), bar(out, o, x1 - r, z1 - r, x0 + r, z1 - r, r), bar(out, o, x0 + r, z1 - r, x0 + r, z0 + r, r);
  const w = x1 - x0, d = z1 - z0, q = Math.min(w, d) / 2 - 0.3, x = (x0 + x1) / 2, z = (z0 + z1) / 2;
  bar(out, o, x - Math.max(0, w / 2 - q - 0.3), z - Math.max(0, d / 2 - q - 0.3), x + Math.max(0, w / 2 - q - 0.3), z + Math.max(0, d / 2 - q - 0.3), q);
}
export const house = (kind: string) => (out: Round[], o: Thing): void => { for (const b of PLANS[kind]) shut(out, o, b.x - b.w / 2, b.z - b.d / 2, b.x + b.w / 2, b.z + b.d / 2); };
export function church(out: Round[], o: Thing): void {
  const { half: h, nave: n, chancel: c } = CHURCH;
  shut(out, o, -h - 0.3, -h, h + 0.3, h + 0.6), shut(out, o, n.x0, n.z0, n.x1, n.z1 + 0.5), shut(out, o, c.x0 - 1, c.z0, c.x1, c.z1);
}
export function burnt(out: Round[], o: Thing): void {
  const W = BURNT.w / 2, D = BURNT.d / 2, [a, b] = BURNT.door, [c, d] = BURNT.back;
  bar(out, o, -W, D, a, D), bar(out, o, b, D, W, D), bar(out, o, -W, -D, c, -D), bar(out, o, d, -D, W, -D), bar(out, o, -W, -D, -W, D), bar(out, o, W, -D, W, D);
  bar(out, o, W - 1.1, -0.9, W - 1.1, 0.7, 0.8);
}
