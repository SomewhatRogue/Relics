/**
 * The whole valley at its true size (docs/design/valley-map.md): 512 by 768, town's gate at the middle of the south edge.
 * So far only its bones: the hills, the roads, the woods and the open ground, and the drove by the gate. The Barrowfields
 * are laid as their map has them (docs/design/img/barrowfields.svg, 512 further south here). A test map, `?land=valley`.
 */
import type { GameMap } from '../arena.js';
import { pack } from '../cutkit.js';
import { newKit } from '../expedkit.js';
import type { Job } from '../jobs.js';
import { Rng } from '../rng.js';
import { THEMES } from '../terrain.js';
import type { TerrPlan } from '../territory.js';
import { lightFor, timeOf } from '../timeofday.js';
import type { Role } from '../encounters.js';
import { fitting } from './crowns.js';
import { drawUp } from './foes.js';
import { DX, DY, LANE, LANE_FIELDS, LANE_ROADS } from './lane.js';
import { PLACES } from './places/index.js';
import { inField, offRoad, solids, type Field, type Thing, type Vale } from './things.js';

export const VALLEY = { w: 512, h: 768 };
const { w: W, h: H } = VALLEY, B = 512;
type P = [number, number];
const line = (half: number, ...p: P[]) => ({ half, pts: p.map(([x, y]) => ({ x, y })) });
const roads: Vale['roads'] = [
  // Up from the gate through the drove, past the mill and away north to the crag.
  line(2, [256, 780], [256, 764], [253, 736], [255, 724], [260, 713], [259, 702], [253, 690], [255, 676], [260, 664], [254, 650], [272, B + 120], [268, B + 104], [286, B + 84], [284, B + 60], [276, B], [292, 452], [262, 396], [270, 330], [306, 268], [300, 200], [340, 140], [392, 96]),
  line(1.4, [254, 650], [210, B + 140], [160, B + 124], [128, B + 116]), line(1.4, [160, B + 124], [164, B + 98], [146, B + 74], [122, B + 60], [116, B], [98, 440], [120, 360], [96, 280], [110, 190], [84, 110], [96, 40]),
  line(1.2, [253, 736], [200, 734], [150, 730], [96, 726], [62, 724]), line(1.4, [272, B + 120], [330, B + 112], [384, B + 98], [440, B + 68]),
  line(1.2, [384, B + 98], [430, B + 140], [470, B + 142], [500, B + 120], [470, 440], [420, 380], [440, 300], [400, 230]), line(1.2, [256, 745], [320, 738], [400, 732], [452, 724]),
];
const fields: Field[] = [{ x: 346, y: B + 116, w: 46, h: 20, mat: 'stubble' }, { x: 36, y: B + 184, w: 25, h: 16, mat: 'crop' }];

const allRoads = [...roads, ...PLACES.flatMap((q) => q.roads ?? []), ...LANE_ROADS], allFields = [...fields, ...PLACES.flatMap((q) => q.fields ?? []), ...LANE_FIELDS];
/** Every place's open ground, where the lens must stand clear of trees too (crowns.ts). */
export const OPEN = PLACES.flatMap((q) => q.open ?? []);

/** On a place's own ground (place.ts), or within two tiles of it. */
const owned = (x: number, y: number) => PLACES.some((q) => q.own.some((b) => x > b.x - 2 && y > b.y - 2 && x < b.x + b.w + 2 && y < b.y + b.h + 2));

/** How thick the wood is at a spot, 0 to 1: Greyhollow all but shut, the Barrowfields open with copses, the far north bare rock. */
export function woodAt(x: number, y: number): number {
  const n = Math.sin(x * 0.043 + 1) * Math.cos(y * 0.051) + 0.6 * Math.sin(x * 0.097 + y * 0.071) + 0.3 * Math.sin(x * 0.19 - y * 0.23), edge = Math.max(0, 1 - Math.min(x, W - x) / 26);
  const grey = y < B + 34 && y > 230 && x < 236 ? 0.85 : 0, fen = y < B && y > 250 && x > 300 ? 0.22 : 0, north = y < 230 ? 0.16 : 0, open = y >= B ? 0.08 : 0;
  return Math.max(0, Math.min(1, Math.max(grey, fen, north, open, edge * 0.9) + n * (grey ? 0.12 : 0.17)));
}

function things(): Thing[] {
  const out: Thing[] = [...LANE];
  // (A tree too wide for where it fell is a narrower one, or none: nothing hangs over where the lens stands.)
  const plant = (o: Thing) => { const t = fitting(o, allRoads, OPEN); if (t) out.push(t); };
  const mine = (x: number, y: number) => x > DX - 4 && x < DX + 80 && y > DY - 6;
  out.push({ k: 'mill', x: 258, y: B + 68, seed: 1 }), out.push(...[[0, 0], [3, -7], [9, -11], [16, -9]].map(([x, y], i): Thing => ({ k: 'rock', x: 236 + x, y: B + 92 + y, s: 0.7 + (i % 3) * 0.3, seed: i })));
  const r = new Rng(20261224), CELL = 6.5;
  for (let y = 4; y < H - 6; y += CELL) for (let x = 4; x < W - 4; x += CELL) {
    const px = x + r.range(0, CELL), py = y + r.range(0, CELL), roll = r.next(), pick = r.next(), seed = r.int(1000), s = r.range(0.8, 1.2);
    if (mine(px, py) || owned(px, py)) continue;
    const road = Math.min(...allRoads.map((q) => offRoad(q.pts, px, py) - q.half)), wood = woodAt(px, py);
    if (road < 2.6 || allFields.some((f) => inField(f, px, py) > -2) || Math.hypot(px - 258, py - B - 68) < 34) continue;
    // (Kept back from the road in the wood too, so there is always sky over it.)
    if (roll < wood * 0.8 && road > 4.5) plant(pick < 0.42 ? { k: 'oak', x: px, y: py, s: s * 0.9, seed } : pick < 0.88 ? { k: 'ash', x: px, y: py, s, seed } : { k: 'thorn', x: px, y: py, s, seed });
    else if (roll > 0.9 - wood * 0.25) plant(pick < 0.7 ? { k: 'bush', x: px, y: py, s, seed } : pick < 0.85 ? { k: 'thorn', x: px, y: py, s, seed } : { k: 'rock', x: px, y: py, s: s * 0.9, seed });
  }
  return out.push(...PLACES.flatMap((q) => q.things)), out;
}

let laid: Vale | null = null;
const vale = (): Vale => (laid ??= {
  things: things(), roads: allRoads, fields: allFields, skirt: 60,
  relief: {
    roll: 1.5,
    hills: [{ x: 262, y: B + 66, r: 66, h: 12 }, { x: 112, y: B + 108, r: 50, h: 6.5 }, { x: 404, y: 84, r: 110, h: 30 }, { x: 90, y: 90, r: 90, h: 14 }, { x: 200, y: 330, r: 60, h: 7 }, { x: 330, y: B + 30, r: 46, h: 5 }, ...PLACES.flatMap((q) => q.hills ?? [])],
    flats: [{ x: DX + 57, y: DY + 66, r: 16 }, { x: 258, y: B + 68, r: 10 }, { x: DX + 19, y: DY + 26, r: 10 }, { x: 256, y: 760, r: 10 }, ...PLACES.flatMap((q) => q.flats ?? [])],
  },
});

/** The packs along the roads: where, and how many of the usual, or who. (A runner, a horn blower and a shield line wants a straight look at you down a road: foes.ts.) */
const USUAL: Role[] = ['fodder', 'fodder', 'archer', 'shield', 'fodder'], RANKS: Role[] = ['rank', 'rank', 'rank', 'rankbow', 'rankbow'];
const packs: [number, number, number | Role[]][] = [
  [DX + 20.6, DY + 30, 3], [DX + 40, DY + 40, 2], [DX + 52, DY + 14, 3], [270, B + 100, ['fodder', 'fodder', 'blower']], [250, B + 80, 3], [200, B + 134, 3], [118, B + 112, 4],
  [340, B + 108, ['fodder', 'fodder', 'blower']], [386, B + 92, ['fodder', 'archer', 'runner', 'fodder']], [280, 470, 3], [264, 390, ['fodder', 'runner', 'runner']], [104, 420, RANKS], [100, 270, 4], [300, 230, ['fodder', 'blower', 'fodder']], [384, 104, 5], [280, B + 30, RANKS], [256, B + 138, ['fodder', 'runner', 'archer']],
];

export function valleyPlan(job: Job): TerrPlan {
  const k = newKit(new Rng(job.seed * 7919 + 23)), v = vale();
  Object.assign(k, { mw: W, mh: H });
  let id = 401;
  const sleepers: { x: number; y: number }[] = [];
  for (const [x, y, who] of packs) if (!owned(x, y)) drawUp(pack(k, id++, { x, y }, typeof who === 'number' ? USUAL.slice(0, who) : who, 2.4), { x, y });
  for (const q of PLACES) for (const p of q.packs ?? []) {
    const lot = pack(k, id++, p, p.who, p.spread ?? 2.4, p.asleep ? { feeding: true, ...p.more } : p.more);
    drawUp(lot, p);
    if (p.asleep) sleepers.push(...lot.map((f) => ({ x: f.x, y: f.y })));
  }
  const lit = lightFor(THEMES.field, 'field', timeOf(job)), theme = { ...lit, ambient: [lit.ambient[0] * 0.55, lit.ambient[1] * 0.68, lit.ambient[2] * 0.84] as [number, number, number] };
  const map: GameMap = {
    name: 'THE VALLEY', w: W, h: H, wallFace: 3, rounds: solids(v.things, Object.assign({}, ...PLACES.map((q) => q.solid ?? {}))), blocks: [], braziers: [], torches: [],
    hero: { x: 256, y: 762 }, exit: null, sleepers, theme, water: [], soil: [], marks: [], vale: v, stretches: [{ name: 'THE VALLEY', keep: [], packs: Array.from({ length: id - 401 }, (_, i) => 401 + i) }],
  };
  return { map, foes: k.foes, props: k.props, chests: k.chests, zones: [{ name: 'The Valley', kind: 'zone', x: 0, y: 0, w: W, h: H, stretch: 0 }] };
}
