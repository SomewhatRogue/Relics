/**
 * Lowfurrow's ground (docs/design/valley-map.md): the cart lane up the middle in the long slow S an ox team ploughs, eight
 * strips laid to the same bend either side of it with grass balks between, the sunk lane down the west side, and the trodden
 * line the gleaners were roped along. One bend for all of it, so the corn, the lane and what is drawn never part. Pure.
 */
import type { Relief } from '../relief.js';
import type { Field, Vale } from '../things.js';

type P = { x: number; y: number };
/** The great barn's front wall, the top and the foot of the strips. */
export const FRONT = 618, TOP = 647, FOOT = 699;
/** Where the reapers had got to: cut below it, standing above. */
export const EDGE = 679;

/** The lane's middle, and what every strip bends with. */
export const laneX = (y: number): number => (y < 640 ? 112 : 112 - 2.8 * Math.sin(((y - 640) / 40) * Math.PI));

/** The strips, west to east (a pasture bank beyond the last, then the sunk lane): from and to (tiles off the lane), then what lies on each from the top down, each till its y. */
export const STRIPS: { a: number; b: number; lies: [Field['mat'], number][]; top?: number }[] = [
  { a: -30.6, b: -23.8, lies: [['crop', 668], ['stubble', 699]], top: 650 },
  { a: -21.4, b: -13, lies: [['crop', 697]], top: 649 },
  { a: -10.4, b: -2.6, lies: [['crop', EDGE], ['stubble', 699]] },
  { a: 2.6, b: 10.6, lies: [['crop', EDGE], ['stubble', 698]] },
  { a: 13.2, b: 20.6, lies: [['stubble', 663], ['crop', 696]], top: 651 },
  { a: 23.2, b: 31.8, lies: [['crop', 684], ['stubble', 698]], top: 658 },
  { a: 34.4, b: 41, lies: [['crop', 694]], top: 664 },
];

/** Each strip in lengths of four, stepped to the bend, lapping a tile so the corn does not thin where they meet. */
const LONG = 4;
function strips(): Field[] {
  const out: Field[] = [];
  for (const s of STRIPS) {
    let y = s.top ?? TOP;
    for (const [mat, to] of s.lies) {
      for (let q = y; q < to - 0.5; q += LONG) { const end = Math.min(to, q + LONG); out.push({ x: s.a + laneX((q + end) / 2), y: q, w: s.b - s.a, h: end - q + (end < to ? 1 : 0), mat }); }
      y = to;
    }
  }
  return out;
}
/** Where the corn still stands, a length for each: which strip, from and to. */
export const STANDING = STRIPS.flatMap((s, i) => { let y = s.top ?? TOP; return s.lies.flatMap(([mat, to]) => { const a = y; y = to; return mat === 'crop' ? [{ i, y0: a, y1: to }] : []; }); });

const pts = (...p: [number, number][]): P[] => p.map(([x, y]) => ({ x, y }));
const lane: P[] = [{ x: 111.4, y: 727.4 }, ...[718, 710, 702, 694, 686, 678, 670, 662, 654, 646, 638].map((y) => ({ x: laneX(y), y })), { x: 112, y: 623.6 }];
/** The rope marks: from the reapers' line, through two strips of standing rye and out by the sunk lane. */
export const ROPED: P[] = pts([109.4, 681.6], [106.4, 678], [103.6, 671.6], [98.6, 665.4], [92.6, 661], [86.4, 657.6], [80.4, 652.4], [74.4, 647.6]);
/** The sunk lane: up from the south road, hedged in, and round by the shepherd's hut into the yard. */
export const SUNK: P[] = pts([76, 725.4], [73.4, 717], [70.4, 708], [69.6, 696], [70.6, 684], [69.5, 672], [70.4, 660], [73, 650], [78, 643], [85.6, 637.6], [94, 633.4], [102, 631]);
/** Ways the hungry have beaten through the corn, side to side. */
const BEATEN: P[][] = [pts([126.4, 672], [132, 670.4], [140, 671.6], [147, 668]), pts([113.6, 664.4], [118, 662.8], [120.8, 661.9])];

export const ROADS: Vale['roads'] = [{ pts: lane, half: 1.35 }, { pts: SUNK, half: 1.15 }, { pts: ROPED, half: 0.62 }, ...BEATEN.map((p) => ({ pts: p, half: 0.6 }))];
export const FIELDS: Field[] = [
  ...strips(),
  // The yard and under the barn, trodden bare; the gateway at the foot; where they were driven together.
  { x: 96, y: 603, w: 32, h: 26, mat: 'mud' }, { x: 100.4, y: 627, w: 23.6, h: 14.4, mat: 'mud' }, { x: 89.6, y: 620.6, w: 8, h: 8, mat: 'mud' }, { x: 123, y: 624.6, w: 7, h: 6, mat: 'mud' },
  { x: 109, y: 700.6, w: 8.4, h: 5.4, mat: 'mud' }, { x: 107.6, y: 680.4, w: 8.8, h: 4.2, mat: 'mud' }, { x: 137, y: 623.4, w: 10, h: 3.6, mat: 'mud' },
];
/**
 * A long easy rise to the barn, whose own ground is level; and the sunk lane, worn down by carts, two and a half tiles deep:
 * its bed is two of the lattice's points across (relief.ts, four tiles apart) and its banks climb in the next.
 */
export const HILLS: Relief['hills'] = [
  { x: 112, y: 652, r: 40, h: 3 },
  ...Array.from({ length: 17 }, (_, i) => 716 - i * 4).flatMap((y) => [68, 72].map((x) => ({ x, y, r: 3.9, h: y > 712 || y < 656 ? -1.3 : -2.6 }))),
];
export const FLATS: Relief['flats'] = [{ x: 112, y: 621, r: 22 }, { x: 142, y: 619, r: 5 }];
