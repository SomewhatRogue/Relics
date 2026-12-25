/**
 * The drove (drove.ts) as it stands in the whole valley: set down by the town gate, where two more roads leave its lane, east to
 * Barrowby and west to Lowfurrow. So a hedge that ran where a road now goes, trees that hung over where the lens stands
 * (crowns.ts) and what stood on a path are each gone or set a little aside. The test piece itself is left as Kyle saw it. Pure.
 */
import { DROVE } from './drove.js';
import type { Thing, Vale } from './things.js';

/** Where its corner lies in the valley. */
export const DX = 219, DY = 656;
/** What stands somewhere else here, by where it stood in the drove: its new spot, and its size if that changes; or nowhere. */
const MOVED: [k: Thing['k'], x: number, y: number, to: [number, number] | null, s?: number][] = [
  // The two hedges along its south: a road runs over one, and both stood right under the lens of whoever walked the new roads.
  ['hedge', 50.5, 88, null], ['hedge', 4, 90, null],
  // The lane's two oaks: one left standing in the wheat, one over the yard wall.
  ['oak', 27.5, 84, [20.6, 66.4]], ['oak', 46.5, 78.5, [77.6, 70.4]],
  // Clear of the lens: the thorn at the wheat's corner, and two that the road over the hill looks through.
  ['thorn', 29.4, 51.6, [27.4, 52.2]], ['thorn', 28.6, 9, [30, 18.6], 0.7], ['ash', 8.6, 10.6, [8, 18.8]],
  // The cart, out of the way to the cottage door.
  ['cart', 51.5, 71.4, [53.6, 73.9]],
];

export const LANE: Thing[] = DROVE.things.filter((o) => o.k !== 'mill' && o.y > 0).flatMap((o) => {
  const m = MOVED.find(([k, x, y]) => k === o.k && x === o.x && y === o.y);
  if (m && !m[3]) return [];
  const [x, y] = m?.[3] ?? [o.x, o.y];
  return { ...o, x: x + DX, y: y + DY, ...(m?.[4] ? { s: m[4] } : {}), ...(o.x2 === undefined ? {} : { x2: o.x2 + x - o.x + DX, y2: o.y2! + y - o.y + DY }) };
});
/** Its side paths: to the cottage, and to the stones, where it stops short of the fire. (The lane itself is the valley's.) */
export const LANE_ROADS: Vale['roads'] = DROVE.roads.slice(1).map((q, i) => ({ half: q.half, pts: (i ? [...q.pts.slice(0, -1), { x: 22.8, y: 28.4 }] : q.pts).map((p) => ({ x: p.x + DX, y: p.y + DY })) }));
export const LANE_FIELDS = DROVE.fields.map((f) => ({ ...f, x: f.x + DX, y: f.y + DY }));
