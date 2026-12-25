/**
 * Where everyone and everything of today's town stands in the one remade (docs/design/wickhold.md): the spots you use, the
 * people by name, the pastimes' seats. Said outright, not worked out: the buildings are three times their old size, so nothing
 * keeps its old distance from a door. Everyone is north of where you come from, at their work. What is not named here
 * is left where FALLBACK says and the town's test fails (tests/wickhold.test.ts). Pure.
 */
import type { Npc } from '../../arena.js';

type P = readonly [number, number];
/** The spots, by id (shared/town.ts SPOTS). */
export const SPOT_AT: Record<string, P> = {
  board: [33, 66.5], works: [44.2, 104], best: [42.3, 74.8], roll: [35.9, 80.3], well: [32.8, 83.4], market: [47.6, 72.2], gate: [56, 3.2], sewer: [31.9, 94.2], locked: [10.1, 101.7],
};
/** The seats you play a pastime from, by today's spot: the millpond's south bank, so the water is before you and the town over it; the line at the butts. */
export const SEATS: { at: P; to: P }[] = [{ at: [48.85, 33.4], to: [49.2, 101.75] }, { at: [45.4, 23.6], to: [64.5, 60.4] }];
/** Where the town's rats nose about (client/rats.ts), and anything else asked for by a point of today's town: district by district. */
export const NEAR: { x: number; y: number; w: number; h: number; to: P }[] = [
  { x: 21, y: 33.5, w: 6, h: 5, to: [31.6, 96] }, { x: 10, y: 29, w: 13, h: 9, to: [24, 103.4] }, { x: 34, y: 9, w: 12, h: 10, to: [48.6, 79] }, { x: 22, y: 0, w: 14, h: 8, to: [51.4, 13] }, { x: 0, y: 0, w: 16, h: 12, to: [20, 37.6] }, { x: 28, y: 6, w: 12, h: 4, to: [22.6, 78] },
  { x: 32, y: 29, w: 16, h: 10, to: [64, 83] }, { x: 47, y: 28, w: 8, h: 10, to: [54.6, 99] }, { x: 0, y: 17, w: 11, h: 10, to: [8, 79] }, { x: 0, y: 28, w: 11, h: 8, to: [54.6, 52.6] }, { x: 14, y: 10, w: 28, h: 18, to: [47.4, 85.6] },
];
export const FALLBACK: P = [38.5, 85];

/** Where someone stands, or walks (`path`, with the seconds they stop at each point). */
interface Stand { at: P; face?: P; path?: P[]; stops?: number[] }
const s = (x: number, y: number, face?: P): Stand => ({ at: [x, y], face });
const go = (path: P[], stops?: number[]): Stand => ({ at: path[0], path, stops });
const RING: P[] = [[32.8, 73], [39.4, 73], [39.4, 80.2], [33.2, 80.2]];

/** By name; where there are two of a name, one each in their order. */
export const FOLK_AT: Record<string, Stand[]> = {
  // Lantern Square.
  'OLD WENNA': [s(35, 85.6)], TAM: [s(39.4, 80.6)], 'ROWAN THE BARD': [s(41.6, 79.4, [-0.4, 1])], 'GOODWIFE MAB': [s(34.6, 81.9, [-1, 0.1])], 'SERGEANT DUNN': [go([[31.2, 71.4], [40.8, 71.4], [40.8, 85.4], [36.6, 85.8], [31.2, 84.8]])],
  'TOBIN THE PAWNBROKER': [s(46.2, 77.4)], 'HESTER THE TAILOR': [s(45.4, 83.2)], 'DESSA THE TRADER': [s(47.6, 71.9)], 'A CHILD': [go(RING, [0, 0, 0, 0]), go([[34.4, 73], ...RING.slice(1), RING[0]], [0, 0, 0, 0, 0])],
  // Smiths' Lane, and Perrin's plot across it.
  'A SMITH': [go([[26.35, 77.9], [24.6, 76.9]], [9, 3])], 'RECRUIT WAT': [s(12.2, 77.2)], 'WATCHMAN HOB': [go([[4.6, 78.8], [31, 78.8]])], 'WIDOW PERRIN': [s(18.6, 82.6, [-1, 0.3])],
  // Up on Kirkhill.
  'GRAVEDIGGER COBB': [go([[24, 36.9], [20.2, 37.4], [19.6, 37.45], [20.2, 37.4], [19.6, 37.45], [20.2, 37.4]])], 'A WOODCUTTER': [go([[26.45, 36.3], [27, 35.1]], [9, 2.5])],
  // The terrace, the butts, the Gate Road and the gate.
  ABEL: [s(62, 60)], 'ORLA OF THE WATCH': [go([[56, 65.2], [56, 8], [57.4, 8], [57.4, 65.2]])], 'GATE GUARD': [s(59.4, 7.4)], 'GOODMAN TULL': [s(51.9, 11.4, [-1, 0.25])], "TULL'S WIFE": [s(50.3, 11.3, [1, 0.3])], 'A TULL': [s(51.1, 12.45, [0, -1])],
  // The lower quarter: the pond, the works, the Rat's step, the grate, Rescue Row.
  'OLD PENNOCK': [s(47.5, 102.2, [0.5, -1])], 'FOREMAN JUDD': [s(41.8, 103.2, [1, 0.4])], 'A SWEEPER': [go([[42.2, 104], [46.6, 104], [46.8, 105.4], [44.6, 105.8], [42, 105.4]], [3, 2.5, 3, 2.5, 2])], 'A HAULER': [go([[51.4, 106], [47.4, 105.2], [46.6, 103.6]], [2.5, 0, 2.5])],
  'A POTBOY': [go([[20.6, 102.4], [22.8, 102.7], [26, 102.4]], [3, 3, 3])], COBB: [s(33.4, 94.8)], 'A DIGGER': [go([[11.2, 102.2], [13, 103.4], [15, 104.4]], [7, 0, 3])], 'A CARTER': [go([[19, 106], [55, 106]], [6, 6])], 'WATCHMAN PIKE': [go([[4.6, 106.6], [71, 106.6]])],
  'A WASHERWOMAN': [go([[54.6, 98.4], [55.4, 92], [60.4, 90.2], [63.6, 89.4]], [4, 0, 8, 5])],
};

/** Someone of today's town, stood in the new one. `nth`: which of their name. */
export function moveNpc(n: Npc, nth: number): Npc {
  const list = FOLK_AT[n.name], o = list?.[Math.min(nth, list.length - 1)];
  if (!o) return { ...n, x: FALLBACK[0], y: FALLBACK[1], path: undefined, stops: undefined };
  return { ...n, x: o.at[0], y: o.at[1], ...(o.face ? { fx: o.face[0], fy: o.face[1] } : {}), path: o.path?.map((p): [number, number] => [p[0], p[1]]), stops: o.path ? o.stops : undefined };
}
export function movePoint(x: number, y: number): [number, number] {
  const seat = SEATS.find((q) => Math.hypot(q.at[0] - x, q.at[1] - y) < 0.05);
  if (seat) return [seat.to[0], seat.to[1]];
  const a = NEAR.find((q) => x >= q.x && x <= q.x + q.w && y >= q.y && y <= q.y + q.h);
  // (A few beside each other stay beside each other, a tile or two about the spot.)
  return a ? [a.to[0] + ((x * 7.3) % 1.6) - 0.8, a.to[1] + ((y * 5.1) % 1.2) - 0.6] : [FALLBACK[0], FALLBACK[1]];
}
