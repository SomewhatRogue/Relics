/**
 * Every room from the second asks something (shared/roomasks.ts, shared/encounter.ts; docs/design/teeth.md slice 3):
 * no room is left empty, none is chaff alone twice running, the six meaty sorts come round a job in turn once they
 * are common (and only then), and elites are met at the new numbers (shared/elites.ts).
 */
import { describe, expect, it } from 'vitest';
import { deepFloor } from '../src/shared/deep';
import { ELITE } from '../src/shared/elites';
import { eliteChance, eliteMost } from '../src/shared/eliteroll';
import { board, type Job } from '../src/shared/jobs';
import { MEATY_SORTS } from '../src/shared/meaty';
import { MEATY_ASKS, asksFor } from '../src/shared/roomasks';
import { planRoom, type RoadId, type RoomPlan } from '../src/shared/terrain';
import { THREAT_TIER } from '../src/shared/threat';

const span = (from: number, n: number) => Array.from({ length: n }, (_, d) => d + from).flatMap((d) => board(d).filter((j) => !j.deep));
const early = span(1, 30), late = span(80, 30);

/** Room `i` of `j` by each way into it (a fork before it: both roads). */
function ways(j: Job, i: number): RoomPlan[] {
  const roads = (i > 0 ? planRoom(j, i - 1).map.roads?.map((r) => r.road) : undefined) ?? [undefined];
  return roads.map((road) => planRoom(j, i, road as RoadId | undefined, road ? ({ [i]: road } as Record<number, RoadId>) : undefined));
}
/** More than chaff alone: a champion to come, a backer, a meaty one, a heavy, an elite, a named one, spiders, or goblins busy at a scene. */
const asks = (p: RoomPlan) => !!p.champion || p.foes.some((f) => f.kind !== 'scrapper' || f.name || f.bow || f.task || f.elite?.length || (f.role && THREAT_TIER[f.role] !== 'chaff'));

describe('every room from the second asks something', () => {
  it('no room from the second is empty, and none is chaff alone twice running (hardly one is at all)', () => {
    let rooms = 0, chaff = 0;
    for (const j of [...early, ...late]) {
      let was = true;
      for (let i = 1; i < j.rooms; i++) {
        const ps = ways(j, i);
        for (const p of ps) {
          rooms++;
          expect(p.foes.length + (p.champion ? 1 : 0), `${j.id} room ${i + 1}`).toBeGreaterThan(0);
          if (!asks(p)) chaff++;
        }
        const now = ps.every(asks);
        expect(was || now, `${j.id} rooms ${i} and ${i + 1}`).toBe(true);
        was = now;
      }
    }
    expect(rooms).toBeGreaterThan(500);
    expect(chaff / rooms).toBeLessThan(0.02);
  });

  it('the six meaty sorts are asked for in turn once they are common: all six across a long job, never the same two rooms running; none before, none on a Deep floor', () => {
    for (const j of late) {
      const per = Array.from({ length: j.rooms }, (_, i) => asksFor(j, i));
      expect(per[0]).toEqual([]);
      for (let i = 1; i < j.rooms; i++) {
        expect(per[i].length).toBe(j.rooms >= 5 ? 2 : 1);
        for (const id of per[i]) expect(MEATY_ASKS).toContain(id);
        if (i > 1) expect(per[i].some((id) => per[i - 1].includes(id))).toBe(false);
      }
      if (j.rooms >= 5) expect(new Set(per.slice(1, 4).flat()).size).toBe(6);
    }
    for (const j of early) for (let i = 0; i < j.rooms; i++) expect(asksFor(j, i)).toEqual([]);
    expect(asksFor(deepFloor(7, 90, 'x'), 1)).toEqual([]);
  });

  it('and they turn up: a long job shows three or more of the six on average and never fewer than two; a room lays its first ask more often than not', () => {
    const long = late.filter((j) => j.rooms >= 5), seen = long.map((j) => {
      const s = new Set<string>();
      for (let i = 1; i < j.rooms; i++) for (const p of ways(j, i)) for (const f of p.foes) if (f.variant && MEATY_SORTS.has(f.variant)) s.add(f.variant);
      return s.size;
    });
    expect(seen.reduce((a, b) => a + b, 0) / seen.length).toBeGreaterThanOrEqual(3);
    expect(Math.min(...seen)).toBeGreaterThanOrEqual(2);
    let asked = 0, laid = 0;
    const sortOf: Record<string, string> = { plank: 'planker', swing: 'swingle', fork: 'forker', keg: 'kegman', pounce: 'pouncer', gorge: 'gorger' };
    for (const j of late) for (let i = 1; i < j.rooms; i++) {
      const p = planRoom(j, i);
      if (p.champion) continue;
      asked++;
      if (p.foes.some((f) => f.variant === sortOf[asksFor(j, i)[0]])) laid++;
    }
    expect(laid / asked).toBeGreaterThan(0.5);
  });
});

describe('elites met more', () => {
  it('one meaty goblin in four from the second room (5% more a point of ruin); a Deep floor keeps its one in ten', () => {
    const j = late.find((x) => x.place.ruin === 2)!;
    expect(ELITE.chance).toBe(0.25);
    expect(eliteChance(j, 0)).toBe(0);
    expect(eliteChance(j, 1)).toBeCloseTo(0.35, 5);
    const f = deepFloor(3, 90, 'x');
    expect(eliteChance(f, 1)).toBeCloseTo(ELITE.floor + ELITE.perRuin * f.place.ruin, 5);
  });

  it('up to two a room on a medium or long job, one on a short one, and the rooms hold them', () => {
    let most = 0, shortMost = 0, n = 0;
    for (const j of [...early, ...late, ...span(120, 30)]) {
      expect(eliteMost(j)).toBe(j.size === 'short' ? 1 : 2);
      for (let i = 1; i < j.rooms; i++) {
        const el = planRoom(j, i).foes.filter((f) => f.elite?.length).length;
        n += el;
        if (j.size === 'short') shortMost = Math.max(shortMost, el);
        else most = Math.max(most, el);
      }
    }
    expect(shortMost).toBeLessThanOrEqual(1);
    expect(most).toBe(2);
    // About one job in three shows one (it was about one in eight).
    expect(n / (early.length + late.length + 90)).toBeGreaterThan(0.25);
  });
});
