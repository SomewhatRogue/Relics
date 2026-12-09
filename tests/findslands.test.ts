/**
 * The finds on the Fen and the High Wood (shared/finds.ts; fenroam.ts FEN_FINDS, highwood.ts WOOD_FINDS): laid by the
 * day the same on every screen, off the paths, the boards and the High Wood's banks, and settled in the room for the
 * whole party as on the North Fields (tests/finds.test.ts).
 */
import { describe, expect, it } from 'vitest';
import { levelAt, type GameMap } from '../src/shared/arena';
import { offLine } from '../src/shared/expedkit';
import { FIND } from '../src/shared/finds';
import { FEN_FINDS } from '../src/shared/fenroam';
import { WOOD_FINDS } from '../src/shared/highwood';
import { landJob, territoryPlan, type LandId } from '../src/shared/territory';
import { stateOf } from '../src/client/snap';
import { newRun, runRoom } from '../src/sim/run';
import { NO_INTENT } from '../src/sim/types';

const LANDS: [LandId, typeof FEN_FINDS][] = [['fenroam', FEN_FINDS], ['highwood', WOOD_FINDS]];
const gap = (b: { x: number; y: number; w: number; h: number }, x: number, y: number) =>
  Math.hypot(Math.max(b.x - x, 0, x - b.x - b.w), Math.max(b.y - y, 0, y - b.y - b.h));

describe('finds on the Fen and the High Wood', () => {
  for (const [land, areas] of LANDS) {
    it(`${land}: laid by the day, the same on every screen, never on a path, a board or a bank`, () => {
      const kinds: Record<string, number> = {};
      for (let day = 1; day <= 12; day++) {
        const a: GameMap = territoryPlan(landJob(land, day)).map, b = territoryPlan(landJob(land, day)).map;
        expect(a.finds).toEqual(b.finds);
        for (const f of a.finds!) {
          kinds[f.kind] = (kinds[f.kind] ?? 0) + 1;
          const area = areas.find((g) => g.kind === f.kind)!, d = Math.min(...a.trails!.map((l) => offLine(l, f.x, f.y)));
          expect(d).toBeGreaterThanOrEqual(area.road[0]);
          // No board, net or log within two tiles; no bank, ridge or rise within three.
          expect(a.blocks.filter((bl) => (bl.deck || bl.soft) && gap(bl, f.x, f.y) < 2)).toEqual([]);
          expect((a.ledges ?? []).filter((l) => gap(l, f.x, f.y) < 3)).toEqual([]);
          // Its pack is one the map's stretch knows (so it fights and counts like the rest).
          if (f.pack) expect(a.stretches![0].packs).toContain(f.pack);
        }
      }
      // Each kind nearly every day (the Fen is mostly water, its dry bog edge kept clear by the way in: a day may lack one).
      for (const k of ['camp', 'cart', 'rise']) expect(kinds[k], k).toBeGreaterThanOrEqual(10);
    });

    it(`${land}: one player climbs the tower for the party`, () => {
      let day = 1;
      while (!territoryPlan(landJob(land, day)).map.finds!.some((f) => f.kind === 'rise')) day++;
      const run = newRun(landJob(land, day));
      run.party = 2;
      const room = runRoom(run), hs = ['a', 'b'].map((id) => room.join(id));
      for (const h of hs) room.setIntent(h.id, NO_INTENT), Object.assign(h, { hp: 1e6, maxHp: 1e6 });
      for (const l of [room.allEnemies, room.enemies]) for (const e of l) Object.assign(e, { hp: 0, act: 'dead' });
      const f = room.map.finds!.find((x) => x.kind === 'rise')!;
      const at = (h: (typeof hs)[0], x: number, y: number) => Object.assign(h, { x, y, z: levelAt(room.map, x, y), safeT: 99, act: 'idle' });
      at(hs[1], f.top!.x, f.top!.y), at(hs[0], room.map.hero.x, room.map.hero.y);
      for (let n = 0; n < (FIND.climb + 0.5) * 30; n++) room.step();
      expect(room.finds.find((s) => s.id === 'rise')!.state).toBe('seen');
      expect(stateOf(room).finds.find((s) => s.id === 'rise')).toMatchObject({ state: 'seen' });
    });
  }
});
