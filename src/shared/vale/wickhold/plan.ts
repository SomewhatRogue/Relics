/**
 * Wickhold remade, its bones (docs/design/wickhold.md): the buildings you can go into, each at its true size with its door to the
 * south, the town wall, the rails along every drop. One list for what you walk into (blocks) and what is drawn (things). The
 * plain houses: houses.ts. The heights and the paving: ground.ts. Who stands where: people.ts. Pure.
 */
import type { Block, Round } from '../../arena.js';
import type { WorldState } from '../../story.js';
import { workDone } from '../../works.js';
import type { More, Thing, ThingKind } from '../things.js';
import { EAST, EAST_STEPS, FLIGHTS, LIP, MARKET_STEPS, QUARTER, RAT_STEPS, ROW_TOP, TH, TW } from './ground.js';
import { HOME, HOMES, HOUSES } from './houses.js';

export const k = (name: string) => `wick.${name}` as ThingKind;
export interface Piece { block?: Block; thing?: Thing }
const bl = (x: number, y: number, w: number, h: number, kind: Block['kind'], more: Partial<Block> = {}): Block => ({ x, y, w, h, kind, ...more });
/** A building: its footprint, and a thing of its own kind standing on the middle of its front wall. */
const built = (name: string, b: Block, more: More = {}, seed = 1): Piece => ({ block: b, thing: { k: k(name), x: b.x + b.w / 2, y: b.y + b.h, seed, more: { w: b.w, d: b.h, ...more } } });

/** The north gate: the arch's middle, how wide you walk through, how deep it is, and what it stands between. */
export const GATE = { x: 56, w: 5, deep: 5.4, reach: 5.6 };
/** The town wall: how thick, how high; and the stretch the assault brought down, either side of the gate. */
export const RAMPART = { t: 2.6, h: 9 };
export const BREACH = { x0: 39.4, x1: 69 };

/** Halls, shops and holds, by what the world has done. */
export function buildings(w: WorldState, homes: number): Piece[] {
  const worn = !workDone(w, 'shutters'), quarter = workDone(w, 'oldquarter');
  return [
    // Kirkhill: the tower at the head of the Kirk Steps with the door in its foot, the nave behind it.
    built('church', bl(35, 25.5, 7, 11, 'church', { label: 'CHURCH', door: 'church', worn }), { worn }), { block: bl(26.8, 23.8, 23.4, 9.8, 'wall') },
    // The square: the town hall at its head on the left, its stair hard by the Kirk Steps.
    built('hall', bl(23.6, 55.6, 10.8, 7.9, 'hall', { label: 'TOWN HALL', door: 'townhall', worn }), { worn }),
    // Smiths' Lane, west off the square and clear of the hall's door (the lens stands thirteen tiles behind you): the forge open to the street, the barracks, the counting house with its roof in.
    built('forge', bl(18.6, 67.6, 8.4, 7.9, 'forge', { label: 'FORGE', door: 'forge', worn }), { worn }),
    built('barracks', bl(10.5, 68, 7.6, 7.5, 'hall', { label: 'BARRACKS', door: 'hall', worn }), { worn }),
    built('bank', bl(3.2, 68.2, 6.8, 7.3, 'hall', { label: 'COUNTING HOUSE', door: 'bank', worn: true })),
    // The terrace over the square: the infirmary by the Kirk Steps, the lodge past the Gate Road.
    built('infirmary', bl(43.2, 43, 9.2, 7, 'house', { label: 'INFIRMARY', door: 'infirmary', worn }), { worn }),
    built('lodge', bl(60, 43, 9, 7, 'house', { label: "HUNTERS' LODGE", door: 'lodge', worn }), { worn }),
    // The Gate Road's right hand: the mage's tower, the keep.
    built('tower', bl(60.4, 21.8, 6, 6.2, 'tower', { label: 'TOWER', door: 'tower' })),
    built('keep', bl(62, 4.6, 11.2, 9, 'wall', { label: 'THE KEEP', door: 'keep', locked: true })),
    ...(w.flags['north-fields'] === 'farm' ? [built('granary', bl(69, 31, 4.4, 5.2, 'granary', { label: 'GRANARY', door: 'granary' }))] : []),
    // The lower quarter: the Drowned Rat west of the Rat Steps, the Old Quarter's chapel, Rescue Row.
    built('rat', bl(17.7, 93.6, 11.8, 7.4, 'tavern', { label: 'THE DROWNED RAT', door: 'tavern', worn }), { worn }),
    built('chapel', bl(5.2, 88.2, 9.2, 5.8, 'house', { label: 'OLD CHAPEL', door: 'chapel', locked: true })),
    ...HOMES.map((o, i): Piece => (i < homes ? built('home', bl(o.x, o.y, HOME.w, HOME.d, 'house', { door: 'home:' + i }), {}, i) : { thing: { k: k('plot'), x: o.x + HOME.w / 2, y: o.y + HOME.d, seed: i, more: { w: HOME.w, d: HOME.d } } })),
    ...HOUSES.map((o): Piece => ({ block: bl(o.x, o.y, o.w, o.h, 'house'), thing: { k: k('house'), x: o.x + o.w / 2, y: o.y + o.h / 2, t: (o.turn * Math.PI) / 2, seed: o.seed, more: { ...(o as unknown as More), w: o.turn ? o.h : o.w, d: o.turn ? o.w : o.h } } })),
    // The way into the Old Quarter: its wall, its arch, and what came down in it.
    { block: bl(2.6, 99, 5.2, 1.2, 'wall'), thing: run('oldwall', 2.6, 99.6, 7.8, 99.6) }, { block: bl(12.4, 99, 5.4, 1.2, 'wall'), thing: run('oldwall', 12.4, 99.6, 17.8, 99.6) }, { thing: { k: k('oldarch'), x: 10.1, y: 99.6, more: { w: 4.6 } } },
    ...(quarter ? [] : [{ block: bl(7.8, 97.6, 4.6, 3, 'rubble'), thing: { k: k('fall'), x: 10.1, y: 99.4, more: { w: 4.8, d: 3.2 } } } as Piece]),
  ];
}

const run = (name: string, x: number, y: number, x2: number, y2: number, more?: More): Thing => ({ k: k(name), x, y, x2, y2, ...(more ? { more } : {}) });
/** A rail or low wall along a drop, walked into but seen over. */
const rail = (x: number, y: number, x2: number, y2: number, name = 'parapet'): Piece => { const t = 0.5; return { block: bl(Math.min(x, x2) - (y === y2 ? 0 : t / 2), Math.min(y, y2) - (y === y2 ? t / 2 : 0), Math.abs(x2 - x) || t, Math.abs(y2 - y) || t, 'fence'), thing: run(name, x, y, x2, y2) }; };
/** Ground nobody has a way into, shut by a garden wall or a building's back: walked into, and not drawn. */
const shut = (x: number, y: number, w: number, h: number): Piece => ({ block: bl(x, y, w, h, 'wall') });
/** The face of a drop, seen from below: from (x, y) to (x2, y2) along its foot, `lo` to `hi`. `clear`: no buttress near here along it. */
const scarp = (x: number, y: number, x2: number, y2: number, lo: number, hi: number, clear?: number): Piece => ({ thing: run('scarp', x, y, x2, y2, { lo, hi, clear }) });

const m = MARKET_STEPS, q = RAT_STEPS, e = EAST_STEPS;
/** The walls, the drops and their rails, the stairs. */
export function bones(): Piece[] {
  const t = RAMPART.t, g0 = GATE.x - GATE.reach, g1 = GATE.x + GATE.reach, a = GATE.x - GATE.w / 2, b = GATE.x + GATE.w / 2;
  return [
    // The town wall, west, east and north; the gatehouse in it, open through its middle.
    { block: bl(0, 0, t, TH, 'wall'), thing: run('rampart', t, 0, t, TH, { side: 1 }) }, { block: bl(TW - t, 0, t, TH, 'wall'), thing: run('rampart', TW - t, 0, TW - t, TH, { side: -1 }) },
    { block: bl(t, 0, g0 - t, t, 'wall'), thing: run('rampart', t, t, BREACH.x0, t) }, { block: bl(g1, 0, TW - t - g1, t, 'wall'), thing: run('rampart', BREACH.x1, t, TW - t, t) },
    { block: bl(g0, 0, a - g0, GATE.deep, 'wall'), thing: { k: k('gatehouse'), x: GATE.x, y: GATE.deep, more: { w: GATE.reach * 2, d: GATE.deep } } }, { block: bl(b, 0, g1 - b, GATE.deep, 'wall') },
    // The square's south lip over the lower quarter, and its east side over Rescue Row.
    rail(QUARTER.x, LIP - 0.4, q.x, LIP - 0.4), rail(q.x + q.w, LIP - 0.4, EAST, LIP - 0.4), rail(EAST - 0.25, 75.2, EAST - 0.25, LIP - 0.4), rail(2.6, QUARTER.y - 0.4, QUARTER.x, QUARTER.y - 0.4), rail(QUARTER.x + 0.25, QUARTER.y - 0.4, QUARTER.x + 0.25, LIP - 0.4),
    scarp(QUARTER.x, LIP, q.x, LIP, 0, 6, 15.3), scarp(q.x + q.w, LIP, EAST, LIP, 0, 6), scarp(EAST, LIP, EAST, ROW_TOP, 0, 6), scarp(2.6, QUARTER.y, QUARTER.x, QUARTER.y, 0, 6), scarp(e.x + e.w, ROW_TOP, TW - t, ROW_TOP, 0, 6),
    // The masons' yard over Rescue Row, and the stair down beside it.
    rail(e.x + e.w + 0.3, ROW_TOP - 0.4, TW - t, ROW_TOP - 0.4), rail(e.x - 0.25, e.y, e.x - 0.25, 75.2, 'stairwall'), rail(e.x + e.w + 0.25, e.y, e.x + e.w + 0.25, ROW_TOP, 'stairwall'),
    // The Rat Steps' two walls, going down with them.
    rail(q.x - 0.25, LIP - 0.4, q.x - 0.25, q.y + q.h, 'stairwall'), rail(q.x + q.w + 0.25, LIP - 0.4, q.x + q.w + 0.25, q.y + q.h, 'stairwall'),
    // The terrace over the square, and the stairs either side of it.
    rail(42.3, 63.3, m.x - 0.3, 63.3), rail(m.x + m.w + 0.3, 63.3, TW - t, 63.3), scarp(42, 63.5, m.x, 63.5, 6, 8.5), scarp(m.x + m.w, 63.5, TW - t, 63.5, 6, 8.5),
    rail(42.25, 57, 42.25, 63.5, 'stairwall'), rail(m.x - 0.25, 57, m.x - 0.25, 63.5, 'stairwall'), rail(m.x + m.w + 0.25, 57, m.x + m.w + 0.25, 63.5, 'stairwall'), rail(34.75, 55.4, 34.75, 63.5, 'stairwall'),
    // The upper flight, the Gate Road's rise, and Kirkhill's edge over the backs of the houses.
    rail(42.25, 42, 42.25, 50, 'stairwall'), rail(42.5, 42, 53, 42), scarp(42.4, 42.3, 53, 42.3, 8.5, 11), rail(52.75, 42, 52.75, 50, 'stairwall'), rail(59.25, 42, 59.25, 50, 'stairwall'), rail(59.4, 42, TW - t, 42), rail(28, 42, 35, 42), rail(11.4, 41, 28, 41, 'hedge'),
    // Between the houses, where nobody goes: the back yards.
    shut(2.6, 58, 20.6, 2.4), shut(2.6, 66.4, 20.6, 1.8), shut(21.6, 55, 2.2, 13), shut(2.6, 49.8, 32, 2.4), shut(9, 41.4, 19.4, 9), shut(27.6, 43, 7, 12.8), shut(34.4, 42, 0.5, 13.4), shut(9.8, 68.2, 0.9, 7), shut(17.9, 68, 0.9, 7.2), shut(23, 63.4, 3.8, 4.4), shut(30.4, 55.6, 4.4, 7.9),
    shut(42.4, 42.4, 1, 7.4), shut(52.2, 42.4, 0.6, 7.4), shut(59.4, 42.4, 0.8, 7.4), shut(68.8, 42.4, 4.6, 7.4), shut(50, 23.8, 0.4, 9.8), shut(9.6, 23.6, 1.6, 27), shut(9.6, 20.4, 40, 3.6), shut(2.6, 2.4, 40.8, 18.4), shut(43, 5.4, 6.8, 18.6), shut(73, 5, 0.6, 9), shut(43, 2.4, 7.6, 3.6), shut(61.4, 2.4, 12, 2.4), shut(2.6, 20.6, 7.4, 3.6), shut(28, 42.2, 6.9, 1), shut(42.4, 42.2, 10.4, 1), shut(59.4, 42.2, 14, 1),
    // What is seen to shut them: the churchyard's wall and hedge, board fences across the gaps between fronts.
    { thing: run('yardwall', 11.2, 24, 26.8, 24) }, { thing: run('yardwall', 11.3, 24, 11.3, 41) }, { thing: run('boards', 9.9, 74.8, 10.6, 74.8) }, { thing: run('boards', 18, 74.8, 18.7, 74.8) }, { thing: run('boards', 26.8, 63.6, 26.8, 67.7) }, { thing: run('boards', 2.6, 67.4, 23.6, 67.4) }, { thing: run('boards', 49.8, 24.2, 50.6, 24.2) }, { thing: run('yardwall', 49.8, 6, 49.8, 24) },
    // The brink: a timber rail, the gorge under it.
    { block: bl(2.6, TH - 0.5, TW - 5.2, 0.3, 'fence'), thing: run('brink', 2.6, TH - 0.35, TW - 2.6, TH - 0.35) },
    ...FLIGHTS.map((f): Piece => ({ thing: { k: k('stair'), x: f.x + f.w / 2, y: f.y + f.h, more: { ...(f as unknown as More), w: f.w, d: f.h } } })),
  ];
}
/** Trees inside the walls, few and none south of where anyone walks close behind. */
export const TREES: Round[] = [[24.6, 28, 0.6], [12.6, 26.4, 0.6], [72, 24.6, 0.6], [71.8, 61, 0.5]].map(([x, y, r]) => ({ kind: 'tree', x, y, r }));
