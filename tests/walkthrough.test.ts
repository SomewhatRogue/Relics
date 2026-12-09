/**
 * Small things walked through (shared/walkthrough.ts; Kyle, 2026-12-09): a lone bush, stump or stone never stops a body,
 * but small things that close a gap (a hedge line, a wood's edge, scrub out to the map's edge) stay a wall, so no map
 * opens up past its edge.
 */
import { describe, expect, it } from 'vitest';
import { ARENA, collide, passable, useMap, type GameMap, type Round } from '../src/shared/arena';
import { reachable } from '../src/shared/reach';
import { markWalls } from '../src/shared/walkthrough';
import { landJob, territoryPlan, type LandId } from '../src/shared/territory';

const field = (rounds: Round[]): GameMap => ({ ...ARENA, w: 30, h: 20, rounds, blocks: [], braziers: [], water: [], ledges: undefined, hero: { x: 3, y: 10 } }) as GameMap;

describe('walking through small things', () => {
  it('a lone bush, stump and stone are walked through; a tree and a boulder still stand', () => {
    const rs: Round[] = [{ kind: 'bush', x: 10, y: 10, r: 0.6 }, { kind: 'stump', x: 14, y: 10, r: 0.4 }, { kind: 'stone', x: 18, y: 10, r: 0.3 }, { kind: 'tree', x: 22, y: 10, r: 0.6 }, { kind: 'rock', x: 26, y: 10, r: 0.7 }];
    useMap(field(rs));
    expect(rs.map(passable)).toEqual([true, true, true, false, false]);
    const p = { x: 10, y: 10.05, z: 0 };
    collide(p, 0.32);
    expect(p).toMatchObject({ x: 10, y: 10.05 });
  });

  it('a hedge line across the field stays a wall, and nobody gets past it', () => {
    const hedge: Round[] = [];
    for (let y = 0.3; y < 20; y += 1) hedge.push({ kind: 'bush', x: 15, y, r: 0.5 });
    const m = field(hedge);
    markWalls(m);
    expect(hedge.every((b) => b.wall)).toBe(true);
    expect(reachable(m, 25, 10)).toBe(false);
  });

  // The lands whose wood-edge scrub runs out to the map's edge: the band outside it stays shut.
  for (const land of ['gatefields', 'knoll', 'hill'] as LandId[]) {
    it(`${land}: the corners past the scrub stay out of reach`, () => {
      for (const day of [3, 9]) {
        const m = territoryPlan(landJob(land, day)).map;
        for (const [x, y] of [[0.1, 0.1], [m.w - 0.1, 0.1], [0.1, m.h - 0.1], [m.w - 0.1, m.h - 0.1]]) expect(reachable(m, x, y), `${land} ${day} ${x},${y}`).toBe(false);
      }
    });
  }
});
