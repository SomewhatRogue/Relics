/**
 * The room's own walkable ground (shared/reach.ts `outOfBounds`, `reachable`, `inSolid`) walks the boards as movement
 * does (arena.ts `solid`, `collide`): a duckboard, a hung net, a laid log over a gap. Before 2026-12-08 it took them for
 * solid, so a hero on Sallow Carr 2's duckboards or the Fen's boards counted as out of bounds (the dread, switched off
 * for now, would have taken them) and a keeper's road never set anyone down on boards.
 */
import { describe, expect, it } from 'vitest';
import { solid, type Block, type GameMap } from '../src/shared/arena';
import { inSolid, outOfBounds, reachable, walkedFn } from '../src/shared/reach';
import { landJob, territoryPlan } from '../src/shared/territory';

/** The middles of a map's open boards (decks and nets nobody collides with) that the drawing's flood walks. */
function boardSpots(m: GameMap): { b: Block; x: number; y: number }[] {
  const walked = walkedFn(m);
  return m.blocks.filter((b) => (b.deck || b.soft) && !solid(b) && b.w * b.h >= 0.5)
    .map((b) => ({ b, x: b.x + b.w / 2, y: b.y + b.h / 2 })).filter((p) => walked(p.x, p.y));
}

describe('the room walks the boards', () => {
  const maps: [string, GameMap][] = [
    ['Sallow Carr 2', territoryPlan(landJob('sallow', 3), 1).map],
    ['the Fen', territoryPlan(landJob('fenroam', 3)).map],
  ];
  for (const [name, m] of maps) {
    it(`${name}: every board the heroes walk on is in bounds`, () => {
      const spots = boardSpots(m);
      expect(spots.length).toBeGreaterThan(3);
      const out = spots.filter((p) => outOfBounds(m, p.x, p.y) || !reachable(m, p.x, p.y) || inSolid(m, p.x, p.y));
      expect(out.map((p) => `${p.b.kind}@${p.x.toFixed(1)},${p.y.toFixed(1)}`)).toEqual([]);
    });
  }
  it('a jetty burnt through stops you again', () => {
    const m = { w: 10, h: 10, rounds: [], braziers: [], hero: { x: 5, y: 9.5 }, blocks: [{ kind: 'jetty', deck: true, ruined: true, x: 4, y: 0, w: 2, h: 6 }],
      water: [{ x: 0, y: 0, w: 4, h: 6, deep: true }, { x: 6, y: 0, w: 4, h: 6, deep: true }] } as never as GameMap;
    expect(outOfBounds(m, 5, 2)).toBe(true);
    expect(outOfBounds(m, 5, 8)).toBe(false);
  });
  it('a laid log over a gap (a hand over each bank) is ground, the gap beside it is not', () => {
    const m = { w: 10, h: 10, rounds: [], braziers: [], hero: { x: 5, y: 9.5 }, blocks: [{ kind: 'gangway', deck: true, x: 4.5, y: 2.5, w: 1, h: 5 }],
      water: [{ x: 0, y: 3, w: 10, h: 4, deep: true, span: true }] } as never as GameMap;
    expect(outOfBounds(m, 5, 5)).toBe(false);
    expect(outOfBounds(m, 2, 5)).toBe(true);
  });
});
