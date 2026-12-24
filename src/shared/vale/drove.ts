/**
 * The drove: the first piece of the valley at its true size (docs/design/valley-look.md). A look test, `?land=drove`:
 * 76 by 100, in from the south up a lane between oaks, a cottage and its yard on the right, wheat on the left, a goblin
 * camp by the standing stones past the wall, and a burnt mill on the hill beyond. Laid by hand; nothing on it is final.
 */
import type { GameMap } from '../arena.js';
import { pack } from '../cutkit.js';
import { newKit } from '../expedkit.js';
import type { Job } from '../jobs.js';
import { Rng } from '../rng.js';
import { THEMES } from '../terrain.js';
import type { TerrPlan } from '../territory.js';
import { lightFor, timeOf } from '../timeofday.js';
import { solids, type Thing, type Vale } from './things.js';

const W = 76, H = 100;
const road = [{ x: 37, y: 112 }, { x: 37, y: 92 }, { x: 34, y: 80 }, { x: 36, y: 68 }, { x: 41, y: 57 }, { x: 40, y: 46 }, { x: 34, y: 34 }, { x: 36, y: 20 }, { x: 41, y: 8 }, { x: 40, y: -14 }, { x: 46, y: -34 }];
const run = (k: Thing['k'], x: number, y: number, x2: number, y2: number): Thing => ({ k, x, y, x2, y2 });

const things: Thing[] = [
  // The lane in, between two oaks.
  { k: 'oak', x: 27.5, y: 84, s: 1.05, seed: 3 }, { k: 'oak', x: 46.5, y: 78.5, s: 0.92, seed: 8 },
  run('hedge', 4, 90, 24, 87.5), run('hedge', 50.5, 88, 72, 90), { k: 'post', x: 40.6, y: 86.4 }, { k: 'rock', x: 31.6, y: 87.8, s: 0.6 },
  // The cottage, its yard behind a low wall, its well, its cart.
  { k: 'cottage', x: 57, y: 62, t: -0.12, seed: 5 }, { k: 'well', x: 47.6, y: 67.2 }, { k: 'cart', x: 51.5, y: 71.4, t: 0.5 }, { k: 'stack', x: 67.4, y: 69.5 },
  run('wall', 45.5, 75.4, 54.5, 77), run('wall', 58.4, 77.4, 71.5, 76), run('wall', 71.5, 76, 72, 56), run('fence', 45, 60, 45.6, 53.6),
  { k: 'ash', x: 65.8, y: 55.2, s: 1, seed: 2 }, { k: 'thorn', x: 49.8, y: 55.6, seed: 4 }, { k: 'log', x: 62.5, y: 72.4, t: 0.15 },
  // The wheat, a scarecrow in it, stooks at the cut end.
  { k: 'scare', x: 17, y: 61 }, ...[[26, 71.6], [21.4, 73.4], [16.6, 72], [11.6, 74], [7, 72.2]].map(([x, y]): Thing => ({ k: 'stook', x, y })),
  run('hedge', 4, 50.6, 27, 49.4), { k: 'ash', x: 5.4, y: 52.6, s: 1.1, seed: 6 }, { k: 'thorn', x: 29.4, y: 51.6, s: 0.8, seed: 9 },
  // The wall across, the way through it broken down.
  run('wall', 28, 47.6, 35.6, 48), run('wall', 45, 47.8, 73, 46.4), { k: 'rock', x: 44, y: 49.8, s: 0.55 }, { k: 'rock', x: 36.6, y: 49, s: 0.45 },
  // The stones, and the camp among them.
  { k: 'stone', x: 17.6, y: 33.4, s: 1.05, t: 0.2, seed: 1 }, { k: 'stone', x: 12.6, y: 28.2, s: 0.9, t: -0.3, seed: 2 }, { k: 'stone', x: 15.4, y: 21.8, s: 1.1, seed: 3 }, { k: 'stone', x: 22.8, y: 20.4, s: 0.95, t: 0.4, seed: 4 }, { k: 'stone', x: 27.2, y: 25.8, s: 0.8, t: -0.2, seed: 5 },
  { k: 'fire', x: 20.4, y: 27.2 }, { k: 'tent', x: 21.6, y: 15.6, t: 0.25, seed: 1 }, { k: 'log', x: 20.6, y: 22.6, t: 0.1 },
  // The far side: rocks, thorns, the great oak.
  { k: 'oak', x: 57, y: 27, s: 1.3, seed: 11 }, { k: 'rock', x: 47.6, y: 21, s: 1.3, seed: 2 }, { k: 'rock', x: 50, y: 22.8, s: 0.7, seed: 3 }, { k: 'thorn', x: 66.6, y: 38, seed: 6 }, { k: 'thorn', x: 28.6, y: 9, s: 1.1, seed: 7 }, { k: 'ash', x: 8.6, y: 10.6, s: 0.95, seed: 8 }, { k: 'ash', x: 69, y: 11.4, s: 1.1, seed: 12 },
  run('fence', 48, 9, 60, 7), run('hedge', 46, -1.6, 72, -3), run('hedge', 4, -2, 34, -1.4),
  // Past the edge: the burnt mill on the hill.
  { k: 'mill', x: 58, y: -44, s: 1, seed: 1 },
];
// Bushes, walked through: at the feet of things and along the hedges, never scattered evenly.
for (const [x, y, s] of [[24.6, 86, 1.1], [23, 82.6, 0.8], [49.6, 80.4, 0.9], [51.2, 77.9, 0.7], [70, 58.6, 1.1], [68.6, 53.4, 0.9], [8.6, 54, 1], [28.8, 54, 0.8], [31.4, 53.2, 0.6], [68.4, 40.4, 1], [64, 36.6, 0.8], [53.6, 30.4, 0.9], [61.6, 24.4, 1.1], [30.6, 11, 0.9], [26.4, 7, 0.8], [10.6, 24.6, 0.8], [6, 14, 1.1], [71, 14.6, 1], [47.8, 5.6, 0.7], [62.6, 5.4, 1]]) things.push({ k: 'bush', x, y, s, seed: Math.round(x * 7 + y) });

/** (Set down by the gate in the whole valley too: valley.ts.) */
export const DROVE: Vale = {
  things, roads: [{ pts: road, half: 1.9 }, { pts: [{ x: 38, y: 69.5 }, { x: 47, y: 72.6 }, { x: 53, y: 69 }, { x: 56.4, y: 66.4 }], half: 1.2 }, { pts: [{ x: 35, y: 36 }, { x: 28, y: 31 }, { x: 21, y: 27.4 }], half: 0.9 }],
  fields: [{ x: 5, y: 54.6, w: 23.5, h: 15, mat: 'crop' }, { x: 5, y: 69.6, w: 25, h: 7, mat: 'stubble' }, { x: 47, y: 64.8, w: 22, h: 10, mat: 'mud' }, { x: 15.6, y: 23, w: 9.6, h: 8.4, mat: 'mud' }],
  skirt: 60,
};

export function drovePlan(job: Job): TerrPlan {
  const k = newKit(new Rng(job.seed * 7919 + 17));
  Object.assign(k, { mw: W, mh: H });
  pack(k, 401, { x: 20.6, y: 30 }, ['fodder', 'fodder', 'archer'], 2.4);
  pack(k, 402, { x: 40, y: 40 }, ['fodder', 'fodder'], 1.6);
  pack(k, 403, { x: 52, y: 14 }, ['fodder', 'shield', 'fodder'], 2);
  // (The valley's own dusk: the sun nearly gone, the shadows cold. The old one was mixed for paint half as dark.)
  const lit = lightFor(THEMES.field, 'field', timeOf(job)), theme = { ...lit, ambient: [lit.ambient[0] * 0.55, lit.ambient[1] * 0.68, lit.ambient[2] * 0.84] as [number, number, number] };
  // (Walled all round by circles past the hedges, so nobody walks out onto the painted hills.)
  const edge = solids([run('fence', 2.6, 1, 2.6, H - 1), run('fence', W - 2.6, 1, W - 2.6, H - 1), run('fence', 2.6, 1, 38, 1), run('fence', 43.6, 1, W - 2.6, 1), run('fence', 2.6, H - 1, W - 2.6, H - 1)]);
  const map: GameMap = {
    name: 'THE DROVE', w: W, h: H, wallFace: 3, rounds: [...solids(things.filter((o) => o.y > 0)), ...edge], blocks: [], braziers: [], torches: [],
    hero: { x: 36.6, y: 90 }, exit: { x: 39, y: 0, w: 3.6, h: 0.9 }, theme, water: [], soil: [], marks: [], vale: DROVE,
    stretches: [{ name: 'THE DROVE', keep: [], packs: [401, 402, 403] }],
  };
  return { map, foes: k.foes, props: k.props, chests: k.chests, zones: [{ name: 'The Drove', kind: 'zone', x: 0, y: 0, w: W, h: H, stretch: 0 }] };
}
