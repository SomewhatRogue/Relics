import { describe, expect, it } from 'vitest';
import { landJob, territoryPlan } from '../src/shared/territory';
import { PERSON, SIZE } from '../src/shared/vale/scale';
import { offRoad, solids } from '../src/shared/vale/things';

describe('the valley at its true size', () => {
  const plan = territoryPlan(landJob('drove', 3)), m = plan.map, v = m.vale!;
  it('is sized to a person: doors to walk through, eaves over your head, trees far over that', () => {
    expect(SIZE.door).toBeGreaterThan(PERSON * 1.15);
    expect(SIZE.eave).toBeGreaterThan(SIZE.door);
    expect(SIZE.ridge).toBeGreaterThan(PERSON * 3);
    expect(SIZE.oak).toBeGreaterThan(PERSON * 6);
    expect(SIZE.hedge).toBeLessThan(PERSON);
  });
  it('leaves the main road clear from end to end', () => {
    for (const r of m.rounds) if (r.y > 2 && r.y < m.h - 2) expect(offRoad(v.roads[0].pts, r.x, r.y) - r.r, `${r.x},${r.y}`).toBeGreaterThan(0.45);
  });
  it('stands nobody inside anything', () => {
    for (const p of [m.hero, ...plan.foes]) for (const r of m.rounds) expect(Math.hypot(p.x - r.x, p.y - r.y), `${p.x},${p.y}`).toBeGreaterThan(r.r + 0.3);
  });
  it('makes a wall you cannot slip through and a bush you can', () => {
    const w = solids([{ k: 'wall', x: 0, y: 0, x2: 10, y2: 0 }]);
    for (let i = 1; i < w.length; i++) expect(Math.hypot(w[i].x - w[i - 1].x, w[i].y - w[i - 1].y)).toBeLessThan(w[i].r * 2);
    expect(solids([{ k: 'bush', x: 0, y: 0 }])).toEqual([]);
  });
});
