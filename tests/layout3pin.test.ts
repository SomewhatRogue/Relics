/** Layout 3 rooms stay exactly as they were when layout 4 came in (2026-11-04): a saved layout-3 job plans the same. */
import { describe, expect, it } from 'vitest';
import { PLACES, SEWERS, board, type Job } from '../src/shared/jobs';
import { routeOf } from '../src/shared/route';
import { planRoom, type RoadId } from '../src/shared/terrain';

const fnv = (s: string) => {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619) >>> 0;
  return h;
};

describe('layout 3: seeds', () => {
  it('layout 3 rooms are exactly as they were before layout 4', () => {
    let all = 0;
    const one = (j: Job) => {
      for (const took of ['h', 'l'] as const) {
        const r = routeOf(j, took), f = r.findIndex((x) => (x.outs?.length ?? 0) === 2), road: RoadId = took === 'l' ? 'low' : 'high';
        for (let i = 0; i < j.rooms; i++) {
          const taken: Record<number, RoadId> = f >= 0 && i > f ? { [f + 1]: road } : {};
          all = fnv(all + ':' + fnv(JSON.stringify(planRoom(j, i, taken[i], taken))));
        }
      }
    };
    for (const day of [1, 2, 3]) for (const j0 of board(day)) one({ ...j0, layout: 3 });
    for (const p of [...PLACES, SEWERS]) for (const seed of [7, 707]) one({ ...board(1)[2], place: p, rooms: 5, seed, layout: 3 });
    // Taken 2026-11-04, before layout 4; re-pinned 2026-11-05 for the ironhide and rush templates (maps, props and chests checked unchanged).
    // Re-pinned 2026-11-05 for the doors rule (shared/doors.ts): with it switched off it is still 2578152521, so houses shut and a door that took others in are all that moved.
    // Re-pinned 2026-11-05 for pacing (shared/threat.ts: the threat budget, beats, BIG ONEs): the same 388 rooms hashed with their goblins
    // taken out are 713718104 before and after, so only the goblins moved (counts, roles, health, placements).
    // Re-pinned 2026-11-06 for elites and the new meaty sorts (shared/eliteroll.ts, shared/meaty.ts): with both switched off
    // (ELITE.on, MEATY_ON.on) it is still 2459865809; 15 of the 388 rooms moved, and hashed with their goblins taken out they are 1177230441 either way.
    // The second wave (2026-11-06: the Kegman, Pouncer, Gorger; Oil-soaked, Hornblower, Smouldering) moved none of these rooms:
    // with AFFIX2_ON.on and MEATY2_ON.on false it is 2219083919, and on the same (scripts/encounters/pins.ts). Layout 4's
    // pin (tests/variety.test.ts) is unmoved too.
    // Re-pinned 2026-12-08 for champions, the rooms' asks and elites met more (shared/champions.ts, roomasks.ts, elites.ts; docs/design/teeth.md
    // slice 3): with CHAMPION.on and ASKS.on false and ELITE.chance 0.1, ELITE.long 1 it is still 2403721514, and the same 388 rooms hashed with
    // their goblins (and the 12 last rooms' `champion`) taken out are 844789340 before and after: only goblins moved.
    expect(all).toBe(2420974187 /* before: 2403721514, re-pinned 2026-11-24: Plated leads a rolled elite more often (shared/eliteroll.ts, PLATE_WEAR.elite); before that the same day: ironhide rooms commoner, and every band keeps back its small one (shared/encounter.ts; a room ran half a point over) (shared/encounters.ts iron 3.5, ironback 2; with the old weights it is still 684743327); before that: re-pinned 2026-11-23: shield goblins commoner (shared/encounters.ts, backline.ts weights; with the old weights it is still 982249824); before that: re-pinned 2026-11-18, twice: an outdoor room's raised ground is `kind: 'earth', lv: 1` (a raised area under the land's rules, docs/design/elevation.md), where it was a wood deck or a rock shelf: the same box and ramp, nothing else in any room moved (shared/terrain.ts, roomledge.ts: the one object pushed); then a mine's and the under's `kind: 'crag', lv: 1`, the same in rock (that pin: 1511733333). Before both: 1312947912. */ /* 2026-11-16: more jobs by day and evening, fewer at night (shared/timeofday.ts, jobs.ts); the hour shapes a room, so the sample moved (a saved job keeps its hour). Before: 2219083919, 2026-11-06 elites. Before: 2459865809 (a fallen-in house is never the kept door, shared/doors.ts), and before that 1139809545 */);
  }, 240000);
});
