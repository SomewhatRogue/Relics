/**
 * What stands about Wickhold's streets, remade: the Lantern, the well, the stalls, lamp posts, carts, graves, washing, and
 * what the assault left, each as the world's state has it (the same calls today's town makes: shared/mend.ts, siege.ts). Rounds
 * and blocks for the room; the drawing makes a thing of each (town.ts). Pure.
 */
import type { Block, Circle, Mark, Round } from '../../arena.js';
import { GARDEN, mending } from '../../mend.js';
import type { WorldState } from '../../story.js';
import { workDone } from '../../works.js';
import type { Life } from '../../townlife.js';
import { CRATES_UP } from '../../townlife.js';

const rd = (kind: Round['kind'], x: number, y: number, r: number): Round => ({ kind, x, y, r });
const mk = (kind: Mark['kind'], x: number, y: number, w: number, h: number): Mark => ({ kind, x: x - w / 2, y: y - h / 2, w, h });
const at = (kind: Block['kind'], x: number, y: number, w: number, h: number, more: Partial<Block> = {}): Block => ({ kind, x: x - w / 2, y: y - h / 2, w, h, ...more });

/** The Last Lantern on its dais, and the plinth on its south step. */
export const LANTERN = { x: 38.5, y: 76.6, r: 2.6 }, STATUE_AT = { x: 38.5, y: 78.6, r: 0.8 };
/** The millpond: rows of deep water stepped to an oval, as today's town has it, by the bank you fish from. */
const POND = { x: 45.5, y: 94, rows: [[27.2, 31.6], [26.2, 33.1], [26, 33.8], [25.9, 34], [25.9, 34], [26, 33.8], [26.3, 33.3], [26.9, 32.6], [28, 31.4]] };
export const POND_WATER = POND.rows.map(([a, b], i) => ({ x: POND.x + a - 25.9, y: POND.y + i * 0.8, w: b - a, h: i === POND.rows.length - 1 ? 0.7 : 0.8, deep: true, soft: true }));
/** Its middle and half its size, for the drawing. */
export const POND_AT = { x: 49.55, y: 97.55, rx: 4.05, ry: 3.55 };

/** Lamp posts that always stood, and the ones the lanes get back (shared/mend.ts LANE_LAMPS, one for one). */
const LAMPS: [number, number][] = [[34.2, 64.9], [42.9, 64.9], [43.1, 54.6], [34.3, 40.2], [43, 37.8], [52.2, 88.6], [31.4, 88.4], [59.8, 12.6], [52.2, 24.6], [43.2, 99.4], [57.4, 95.2]];
const LANES: [number, number][] = [[20.4, 79.9], [10.8, 79.9], [51.2, 70.4], [52.2, 34.4], [60, 34], [30.6, 101.9], [17.2, 103.2], [60.2, 57.4]];
const GRAVES: [number, number][] = [0, 1, 2, 3, 4].flatMap((i) => [0, 1, 2, 3].map((j): [number, number] => [13.6 + i * 2.7 + (j % 2) * 0.9 + ((i * 7 + j * 3) % 5) * 0.12, 26.6 + j * 2.7 + ((i * 3 + j * 5) % 4) * 0.16]));

export function streetRounds(w: WorldState): Round[] {
  const lamps = workDone(w, 'lanterns');
  return [
    rd('dais', LANTERN.x, LANTERN.y, LANTERN.r), { ...rd('plinth', STATUE_AT.x, STATUE_AT.y, STATUE_AT.r), ...(w.statue ? { hero: w.statue.by } : {}) }, rd('well', 32.8, 81.6, 1.05),
    ...LAMPS.map(([x, y]) => rd('post', x, y, 0.15)), ...(lamps ? LANES.map(([x, y]) => rd('post', x, y, 0.15)) : []),
    ...GRAVES.map(([x, y]) => rd('stone', x, y, 0.25)),
    rd('target', 61.8, 52.4, 0.35), rd('target', 68.2, 52.4, 0.35), rd('anvil', 29.2, 77.75, 0.3), rd('sacks', 22, 76.4, 0.3), rd('sacks', 45.9, 101.2, 0.3), rd('chopblock', 31.7, 36.8, 0.25), rd('woodpile', 28.8, 34.6, 0.35),
    rd('washtub', 61.1, 90.4, 0.3), rd('clothesline', 62.6, 88.6, 0.1), rd('clothesline', 66.6, 87.4, 0.1), rd('clothesline', 64.2, 92, 0.1), rd('coop', 71.4, 90.6, 0.5), rd('handcart', 30.9, 103.4, 0.45),
    rd('barrels', 10.9, 76.3, 0.45), rd('barrels', 30.4, 101.3, 0.45), rd('barrels', 52, 64.6, 0.45), rd('crates', 49.7, 80, 0.45), rd('crates', 51.4, 77.8, 0.45),
    rd('pots', 36.6, 37.1, 0.15), rd('pots', 40.4, 37.1, 0.15), rd('pots', 46.2, 50.5, 0.15), rd('pots', 49.4, 50.5, 0.15), rd('pots', 27.4, 64, 0.15), rd('pots', 30.7, 64, 0.15),
    rd('statue', 7.6, 96.4, 0.5), rd('grate', 31.9, 92.8, 0.05),
    ...[[45.4, 94.6], [46.4, 94], [53.4, 95.6], [53.8, 97.4], [47.2, 101.4], [52, 101.2], [45.3, 99.8]].map(([x, y]) => rd('reed', x, y, 0.2)),
    ...[[55.2, 93.2], [12.6, 39.4], [25.8, 26.2], [60.8, 40.6], [72.4, 38.4], [60.4, 62.3], [70, 86.4]].map(([x, y]) => rd('bush', x, y, 0.35)),
    ...(workDone(w, 'wash') ? [] : [rd('crows', 54.6, 9.6, 0.02), rd('crows', 24, 37.2, 0.02), rd('crows', 41.6, 74, 0.02)]), rd('dog', 46.6, 86.8, 0.01),
  ];
}

/** Perrin's plot, moved whole from today's town. */
const SHIFT = [9.2 - GARDEN.x, 80 - GARDEN.y] as const;
const inPlot = (x: number, y: number) => x > GARDEN.x - 0.6 && x < GARDEN.x + GARDEN.w + 0.6 && y > GARDEN.y - 0.5 && y < GARDEN.y + GARDEN.h + 0.6;

export function streetBlocks(w: WorldState, market: boolean): Block[] {
  const m = mending(w);
  return [
    at('stall', 45.4, 80.6, 4.2, 2.2, { label: 'TAILOR' }), at('stall', 46.4, 74.8, 4.2, 2.2, { label: 'PAWN' }), ...(market ? [at('stall', 47.6, 69.3, 4.2, 2.2, { label: 'TRADER' })] : []),
    at('stall', 31.6, 65.3, 3, 0.5, { label: 'JOBS' }), at('stall', 44.2, 102.6, 3.4, 0.6, { label: 'PUBLIC WORKS' }), at('stall', 33.4, 74.2, 1.9, 0.4, { label: 'BESTS' }),
    at('bench', 34.4, 87.4, 2, 0.5), at('bench', 44.8, 87.6, 2, 0.5), at('bench', 47.4, 92.4, 1.8, 0.5), at('cart', 49.8, 104.4, 2.4, 1.2), at('gallows', 50.4, 65.2, 1.8, 0.8), at('rack', 18.4, 76.3, 2.2, 0.5),
    ...(workDone(w, 'timber') ? [] : [at('hurdle', 52, 8.2, 2.2, 0.45), at('hurdle', 60.4, 8.2, 2, 0.45)]),
    ...(workDone(w, 'wash') ? [] : [at('cart', 24.6, 38.4, 2.4, 1.2, { look: 3 })]),
    ...(workDone(w, 'lanes') ? [] : [at('cart', 24.4, 84.4, 2.4, 1.2, { look: 1 }), at('cart', 56.2, 103, 2.4, 1.2, { look: 1 }), at('rubble', 51, 72.6, 1.6, 1), at('rubble', 32.4, 98.6, 1.4, 0.9), at('rubble', 59.6, 17.4, 1.3, 0.8), at('rubble', 21.8, 80.6, 1.2, 0.7)]),
    ...m.blocks.filter((b) => inPlot(b.x + b.w / 2, b.y + b.h / 2)).map((b) => ({ ...b, x: b.x + SHIFT[0], y: b.y + SHIFT[1] })),
  ];
}
/** The plot's own rounds (its stump, its bushes), and the marks on the ground everywhere. */
export const plotRounds = (w: WorldState): Round[] => mending(w).rounds.filter((o) => inPlot(o.x, o.y)).map((o) => ({ ...o, x: o.x + SHIFT[0], y: o.y + SHIFT[1] }));
export function streetMarks(w: WorldState): Mark[] {
  const done = (id: Parameters<typeof workDone>[1]) => workDone(w, id);
  return [
    ...mending(w).marks.filter((q) => inPlot(q.x + q.w / 2, q.y + q.h / 2)).map((q) => ({ ...q, x: q.x + SHIFT[0], y: q.y + SHIFT[1] })),
    ...(done('wash') ? [mk('mound', 17.6, 38, 1.2, 0.6), mk('mound', 15.4, 37.6, 1.2, 0.6), mk('mound', 22, 37.8, 1.2, 0.6)] : [mk('blood', 55.4, 7.6, 2.8, 1.6), mk('drag', 56.4, 14, 0.9, 9), mk('blood', 42.6, 73.6, 1.8, 1.1), mk('blood', 35.8, 84.6, 1.6, 0.9), mk('blood', 40.8, 69, 2, 1.2), mk('blood', 44, 85.8, 1.1, 0.8), mk('blood', 24.4, 39.8, 1.9, 1)]),
    ...(done('lanes') ? [] : [mk('scorch', 24.4, 84.6, 4.2, 2.8), mk('scorch', 56.2, 103.2, 4, 2.6), mk('scorch', 49, 4.4, 4, 2), mk('scorch', 62.6, 15.6, 3.4, 2), mk('scorch', 51.2, 73, 3, 1.8)]),
    ...(done('lanterns') ? [] : LANES.map(([x, y]) => mk('fallenpost', x, y, 2.4, 0.4))),
    ...[[40.2, 86.2, 1.4, 0.6], [28.4, 80.4, 1.6, 0.7], [56.6, 20, 1.5, 0.7], [25.6, 104.8, 2, 0.8], [36.2, 101.6, 1.4, 0.6], [49.2, 53.4, 1.2, 0.5], [55.2, 84, 1.3, 0.7]].map(([x, y, a, b]) => mk('puddle', x, y, a, b)),
    ...[[46.6, 72.8, 3, 1.2], [47.4, 84, 2.6, 1], [62.4, 82.8, 2.4, 1], [27, 79.4, 2.6, 0.9], [22.4, 102.6, 4, 1.2]].map(([x, y, a, b]) => mk('straw', x, y, a, b)),
  ];
}
export const streetFires = (w: WorldState): (Circle & { wild?: boolean })[] => [{ x: 34.4, y: 68.4, r: 0.35 }, { x: 42.8, y: 67.4, r: 0.35 }, ...(workDone(w, 'shutters') ? [] : [{ x: 51.1, y: 11.5, r: 0.35, wild: true }])];

export const LIVES: Life[] = [
  { kind: 'hens', x: 69, y: 91.6, n: 5, r: 1.9, seed: 3 }, { kind: 'cat', x: 49.7, y: 80, up: CRATES_UP, seed: 1 }, { kind: 'cat', x: 45.9, y: 101.25, up: 0.42, seed: 2 },
  { kind: 'ducks', x: 51.4, y: 99.6, n: 5, path: [[51.4, 99.6], [52.6, 102], [54.2, 103.4], [52.4, 103.1], [50.6, 102.4], [49.6, 100.4]] },
];

/** The barrels and crates you can shove, one for one with today's (shared/town.ts TOWN_PROPS). */
export const PROP_AT: [number, number][] = [[30.4, 99.6], [31.2, 100.3], [16.4, 102.4], [15.6, 103], [50.6, 81.6], [49.6, 76.6], [50.8, 86.4], [20.2, 77], [30.9, 79.3], [11.2, 77.7]];
