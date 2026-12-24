import { describe, expect, it } from 'vitest';
import { heightAt } from '../src/shared/heights';
import { scatterOf } from '../src/shared/scatter';
import { landJob } from '../src/shared/territory';
import { reachOf, running, seeing } from '../src/shared/vale/reach';
import { VALLEY, valleyPlan } from '../src/shared/vale/valley';

const plan = valleyPlan(landJob('valley', 3)), map = plan.map;
describe('the whole valley', () => {
  it('is laid the same for everyone', () => {
    expect(JSON.stringify(valleyPlan(landJob('valley', 3)))).toBe(JSON.stringify(plan));
    expect([map.w, map.h]).toEqual([VALLEY.w, VALLEY.h]);
  });
  it('stands no goblin in a tree or a wall', () => {
    for (const f of plan.foes) expect(map.rounds.some((r) => Math.hypot(r.x - f.x, r.y - f.y) < r.r)).toBe(false);
  });
  it('has hills, and level ground at the gate', () => {
    expect(heightAt(map, 262, 578)).toBeGreaterThan(heightAt(map, 256, 762) + 5);
    expect(Math.abs(heightAt(map, 254, 760) - heightAt(map, 258, 760))).toBeLessThan(0.2);
  });
  it('has none of the old maps\' clutter to work out', () => {
    const t = performance.now();
    expect(scatterOf(map).stand).toEqual([]);
    expect(performance.now() - t).toBeLessThan(50);
  });
});
describe('reach in the valley', () => {
  const far = { vale: map.vale }, old = {};
  it('is only in the valley', () => {
    expect(reachOf(old, 'longbow').reach).toBe(1);
    expect([seeing(old), running(old, 30)]).toEqual([1, 1]);
  });
  it('gives each weapon its own ground', () => {
    const L = reachOf(far, 'longbow'), S = reachOf(far, 'shortbow'), C = reachOf(far, 'crossbow');
    expect(L.reach).toBeGreaterThan(C.reach);
    expect(L.near).toBeLessThan(S.near);
    expect(L.far).toBeGreaterThan(S.far);
    expect(C.near).toBe(C.far);
  });
  it('has them run in the open and fight at the old pace close to', () => {
    expect(running(far, 20)).toBeGreaterThan(1.5);
    expect(running(far, 5)).toBe(1);
  });
});
