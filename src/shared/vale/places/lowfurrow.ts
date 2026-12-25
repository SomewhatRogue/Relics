/**
 * Lowfurrow (docs/design/valley-map.md): rye strips running up a long rise to the great barn, its doors off and carts dragged
 * across the way in. The gleaners were taken at their work: their line of dropped things is where they were cutting, and the
 * trodden rye leads off from it. The hungry haul what is cut up to the barn and hold the yard. The barn yard (YARD) is kept
 * open for the fight at its doors. How it looks: client/three/vale/places/lowfurrow*.ts. Pure.
 */
import type { Round } from '../../arena.js';
import type { Place } from '../place.js';
import { run, solids, type Thing, type ThingKind } from '../things.js';
import { EDGE, FIELDS, FLATS, FRONT, HILLS, ROADS, ROPED, STANDING, STRIPS, laneX } from './lowfurrowground.js';

/** The barn, in tiles: its plan, its eave and ridge, its porch and the way in through it. `z` is its front wall. */
export const BARN = { x: 112, z: FRONT, w: 30, d: 14, eave: 5.8, ridge: 16, porch: { w: 9, d: 4.6, eave: 7, ridge: 11.6, gap: 5.8, high: 6.6 } };
/** Where the fight at the doors will be: nothing in it to walk into. */
export const YARD = { x: 101, y: 623.4, w: 22, h: 17.6 };
/** The granary's, the dovecote's and the pool's sizes. */
export const GRANARY = { w: 7.4, d: 5.6 }, COTE = 2.9, POOL = { rx: 4.6, ry: 2.9 };

const k = (n: string) => `lowfurrow.${n}` as ThingKind;
const run2 = (kind: ThingKind, x: number, y: number, x2: number, y2: number, seed = 1): Thing => ({ k: kind, x, y, x2, y2, seed });

/** A row of stooks, six sheaves leaned together, up a strip: where each stands. */
export function stooks(o: Thing): { x: number; y: number; s: number }[] {
  const n = Math.max(1, Math.round(Math.hypot(o.x2! - o.x, o.y2! - o.y) / 5.2));
  return Array.from({ length: n + 1 }, (_, i) => ({ x: o.x + ((o.x2! - o.x) * i) / n + Math.sin(i * 2.7 + (o.seed ?? 1)) * 0.5, y: o.y + ((o.y2! - o.y) * i) / n + Math.cos(i * 1.9) * 0.5, s: 0.94 + 0.1 * Math.sin(i * 4.1) }));
}

/** Things that stand near each other and are drawn as one, to keep the count of draws down: each a list, named by its place in SETS. */
const set = (x: number, y: number, x2: number, y2: number, seed: number): Thing => run2(k('set'), x, y, x2, y2, seed);
export const SETS: Thing[][] = [
  // The yard: its broken wall, the threshing floor, a door leaf where it was thrown, the rope brought ready; the granary, the dovecote, a stack.
  [{ k: k('granary'), x: 87.4, y: 627, t: 0.12 }, { k: k('cote'), x: 132.6, y: 621.6 }, { k: 'stack', x: 95.2, y: 626.4 }, run2('fence', 75.4, 630.4, 73, 624.6), run2('fence', 73, 624.6, 79, 622),
    run2('wall', 97.4, 641.6, 104, 642.4), run2('wall', 120.4, 642.4, 126.4, 641.4), run2('wall', 126.4, 641.4, 127, 633.6), { k: k('leaf'), x: 121.6, y: 619.2 }, { k: k('floor'), x: 112, y: 632.6 }, { k: k('coil'), x: 103.6, y: 624.8 }],
  // What they dropped, either side of the lane, their noon bread; the way they were walked; what the haul has spilt.
  [run2(k('line'), 103, EDGE + 0.7, 109.6, EDGE + 1.2, 1), run2(k('line'), 114.6, EDGE + 0.9, 121.4, EDGE + 0.6, 2), { k: k('trail'), x: ROPED[0].x, y: ROPED[0].y }, { k: k('noon'), x: 107.4, y: 688.4 }, run2(k('stooks'), 104.6, 694, 104.9, 684.6, 1), run2(k('spill'), laneX(676), 676, 112, 644, 3), run2(k('stooks'), 85.6, 695, 84.6, 673, 2), { k: k('scare'), x: 105.2, y: 653.4 }],
  // The gateway at the foot of it, the hedge along the bottom, a handcart left on the headland.
  [{ k: k('gate'), x: laneX(703.6), y: 703.6 }, run2('hedge', 82, 703, 101.6, 704.4), run2('hedge', 125.4, 704.2, 152, 702.4), run2('wall', 102, 704.2, 108.4, 703.8), run2('wall', 118.6, 703.8, 125, 704.2), { k: 'cart', x: 104.2, y: 699.4, s: 0.8, t: 0.5 }],
  // The sunk lane's hedges along the tops of its banks, west and east, with ways out through them.
  [run2('hedge', 64.4, 714, 63.6, 696), run2('hedge', 63.4, 692, 63.8, 674), run2('hedge', 63.8, 670, 65, 655)],
  [run2('hedge', 77.6, 711, 76.8, 694), run2('hedge', 76.6, 689, 76.6, 672), run2('hedge', 76.8, 667, 77.6, 657)],
  // Off to the east: stooks, and the corn the hungry have been hacking.
  [run2(k('stooks'), 143, 696, 141.6, 687, 3), run2(k('stooks'), 123.2, 662, 123.8, 652, 4), run2(k('hacked'), 125.4, 653, 132.4, 664, 4)],
  // The pool and its willows.
  [{ k: k('pool'), x: 142, y: 619 }, { k: k('willow'), x: 137.4, y: 613.6, seed: 1 }, { k: k('willow'), x: 144.6, y: 612.8, s: 0.86, seed: 2 }],
  // The standing corn as it is seen from far off, a strip at a time: west of the lane, and east.
  ...[-1, 1].map((side) => STANDING.filter(({ i }) => STRIPS[i].a * side > 0).map(({ i, y0, y1 }) => { const m = laneX((y0 + y1) / 2) + (STRIPS[i].a + STRIPS[i].b) / 2; return run2(k('rye'), m, y0, m, y1, i); })),
];

const things: Thing[] = [
  // The barn on the rise, its way in blocked; an oak for shade, clear of the east road (the lens stands sixteen tiles south of a hero); the hut where the sunk lane comes up; the wagon, half loaded, its shafts on the ground.
  { k: k('barn'), x: BARN.x, y: BARN.z, far: true }, { k: k('block'), x: BARN.x, y: BARN.z + BARN.porch.d - 0.5 },
  { k: k('hut'), x: 79, y: 631, t: 0.14 }, { k: k('wagon'), x: 120.4, y: 689.4, t: 0.62 }, { k: 'oak', x: 139.4, y: 656.4, s: 0.86, seed: 5 },
  set(75, 619, 135, 642, 0), set(85, 644, 122, 695, 1), set(82, 700, 152, 705, 2), set(63, 655, 65, 714, 3), set(77, 657, 78, 711, 4), set(123, 652, 143, 696, 5), set(137, 613, 145, 619, 6),
  set(81, 649, 109, 697, 7), set(112, 647, 142, 697, 8),
  // Trees: thorns leaning over the sunk lane; the rest few, off the skyline the barn stands on. (One sort of each: every sort is a draw of its own.)
  { k: 'thorn', x: 64.1, y: 703, s: 0.9, seed: 1 }, { k: 'thorn', x: 77.4, y: 691.4, s: 0.9, seed: 1 }, { k: 'ash', x: 63, y: 683, s: 0.8, seed: 3 }, { k: 'thorn', x: 77.4, y: 672.2, s: 0.85, seed: 1 },
  { k: 'ash', x: 88.4, y: 607, s: 1, seed: 3 }, { k: 'ash', x: 82.6, y: 612, s: 0.86, seed: 3 }, { k: 'oak', x: 74, y: 604, s: 0.9, seed: 5 }, { k: 'ash', x: 135.4, y: 602.9, s: 0.9, seed: 3 }, { k: 'thorn', x: 100.4, y: 691.3, s: 0.8, seed: 1 }, { k: 'thorn', x: 134.3, y: 694.5, s: 0.9, seed: 1 },
  { k: 'thorn', x: 87.4, y: 690, s: 0.75, seed: 1 }, { k: 'oak', x: 99, y: 714.6, s: 0.86, seed: 5 }, { k: 'ash', x: 128.6, y: 711, s: 0.95, seed: 3 }, { k: 'ash', x: 150, y: 712, s: 1, seed: 3 }, { k: 'oak', x: 157, y: 662.4, s: 0.9, seed: 5 }, { k: 'thorn', x: 62.6, y: 652, seed: 1 },
];
for (const [x, y, s] of [[97.6, 712.4, 0.9], [130.6, 709.4, 0.8], [106.6, 706.2, 0.7], [120.6, 705.6, 0.8], [90.4, 608.6, 1], [130, 647.4, 0.8], [143, 655.4, 0.9], [99.8, 655, 0.7], [123.9, 690.6, 0.7], [134.6, 692, 0.8], [88, 654, 0.8], [78.8, 664, 0.9], [147.8, 616, 1], [135.4, 615.6, 0.8], [74.6, 639, 0.9], [66, 648.6, 1], [146, 656, 1], [98.6, 640.4, 0.6]]) things.push({ k: 'bush', x, y, s, seed: 1 + (Math.round(x) % 2) });

const none = () => {}, ring = (out: Round[], x: number, y: number, rx: number, ry: number, r: number) => { const n = Math.ceil((6.3 * Math.max(rx, ry)) / (r * 1.4)); for (let i = 0; i < n; i++) out.push({ kind: 'rock', x: x + Math.cos((i / n) * 6.283) * rx, y: y + Math.sin((i / n) * 6.283) * ry, r, wall: true }); };
/** The four sides of a box, turned. */
function box(out: Round[], o: Thing, w: number, d: number, r: number): void {
  const c = Math.cos(o.t ?? 0), n = Math.sin(o.t ?? 0), at = (u: number, v: number) => [o.x + u * c + v * n, o.y - u * n + v * c] as const, a = w / 2 - r, b = d / 2 - r, q = [at(-a, -b), at(a, -b), at(a, b), at(-a, b)];
  q.forEach((p, i) => run(out, p[0], p[1], q[(i + 1) % 4][0], q[(i + 1) % 4][1], r));
}

/** What each of its own kinds is to walk into. */
const solid: NonNullable<Place['solid']> = {
  [k('barn')]: (out, o) => {
    const { w, d, porch: q } = BARN, r = 0.9, x0 = o.x - w / 2 + r, x1 = o.x + w / 2 - r, y1 = o.y - r, y0 = o.y - d + r, p = q.w / 2 - 0.8;
    run(out, x0, y0, x1, y0, r), run(out, x0, y0, x0, y1, r), run(out, x1, y0, x1, y1, r), run(out, x0, y1, o.x - p, y1, r), run(out, o.x + p, y1, x1, y1, r);
    for (const s of [-1, 1]) run(out, o.x + s * p, y1, o.x + s * p, o.y + q.d - 0.8, 0.8);
    // (Shut till its doors open: filled, so nothing is ever knocked or dropped inside.)
    run(out, x0 + 5, o.y - d / 2, x1 - 5, o.y - d / 2, 6), run(out, o.x, o.y - 1, o.x, o.y + 2.2, 2.4);
  },
  [k('block')]: (out, o) => run(out, o.x - 2.9, o.y - 0.4, o.x + 2.9, o.y - 0.4, 0.9),
  [k('leaf')]: (out, o) => run(out, o.x - 2.7, o.y - 0.1, o.x + 2.7, o.y - 0.1, 0.6),
  [k('granary')]: (out, o) => { box(out, o, GRANARY.w, GRANARY.d, 0.8), run(out, o.x - 1.4, o.y, o.x + 1.4, o.y, 1.5); },
  [k('cote')]: (out, o) => out.push({ kind: 'rock', x: o.x, y: o.y, r: COTE, wall: true }),
  [k('hut')]: (out, o) => box(out, o, 5, 3.8, 0.8),
  [k('pool')]: (out, o) => { ring(out, o.x, o.y, POOL.rx - 1.3, POOL.ry - 1.1, 1), run(out, o.x - 2.6, o.y, o.x + 2.6, o.y, 1.4); },
  [k('willow')]: (out, o) => out.push({ kind: 'rock', x: o.x, y: o.y, r: 0.75 * (o.s ?? 1) }),
  [k('wagon')]: (out, o) => { const c = Math.cos(o.t ?? 0), n = Math.sin(o.t ?? 0); run(out, o.x - 2.4 * c, o.y + 2.4 * n, o.x + 2.4 * c, o.y - 2.4 * n, 1.05); },
  [k('stooks')]: (out, o) => { for (const p of stooks(o)) out.push({ kind: 'rock', x: p.x, y: p.y, r: 0.7 }); },
  [k('gate')]: (out, o) => { for (const s of [-1, 1]) out.push({ kind: 'rock', x: o.x + s * 3.1, y: o.y, r: 0.35 }); },
  [k('set')]: (out, o) => void out.push(...solids(SETS[o.seed!], solid)),
  [k('scare')]: (out, o) => out.push({ kind: 'rock', x: o.x, y: o.y, r: 0.15 }),
  [k('rye')]: none, [k('line')]: none, [k('trail')]: none, [k('spill')]: none, [k('hacked')]: none,
};

export const LOWFURROW: Place = {
  name: 'Lowfurrow',
  own: [{ x: 62, y: 598, w: 98, h: 128 }], open: [YARD],
  things, roads: ROADS, fields: FIELDS, hills: HILLS, flats: FLATS,
  packs: [
    // Hauling at the wagon; hacking at the corn; lying up in it by the trodden way; asleep under the oak; holding the doors.
    { x: 115.4, y: 687.4, who: ['fodder', 'fodder', 'fodder'], spread: 2, more: { task: { k: 'busy', x: 118.6, y: 687, what: 'winch' } } },
    { x: 127.6, y: 658, who: ['fodder', 'fodder', 'archer'], spread: 2.4 },
    { x: 95.4, y: 658, who: ['fodder', 'fodder', 'fodder'], spread: 1.7, more: { task: { k: 'lurk' } } },
    { x: 135.4, y: 655, who: ['fodder', 'archer'], spread: 1.5, asleep: true },
    { x: 80.4, y: 637, who: ['fodder', 'fodder'], spread: 1.6 },
    { x: 112, y: 630.4, who: ['shield', 'archer', 'fodder', 'fodder', 'archer'], spread: 5 },
  ],
  solid,
};
