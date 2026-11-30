/** A fish kept for the road (shared/fishmeal.ts, Kyle 2026-11-29): what each kind gives, how size counts, one at a time. */
import { describe, expect, it } from 'vitest';
import { MEAL_RANGE, mealGives, mealJobs, newMeal, packMeal, unpackMeal } from '../src/shared/fishmeal';
import { SPECIES } from '../src/shared/fishtune';
import { ArenaRoom } from '../src/sim/room';
import { statsOf } from '../src/sim/gearstats';
import { NO_INTENT } from '../src/sim/types';

describe('a fish for the road', () => {
  it('the hunters give a harder blow, the big fish health, the quick ones breath; bigger gives more and lasts longer', () => {
    expect(mealGives({ fish: 'pike', oz: 64 }).stat).toBe('damage');
    expect(mealGives({ fish: 'carp', oz: 40 }).stat).toBe('health');
    expect(mealGives({ fish: 'roach', oz: 2 }).stat).toBe('breath');
    for (const s of SPECIES) {
      const small = mealGives({ fish: s.id, oz: s.min }), big = mealGives({ fish: s.id, oz: s.max });
      expect(small.v).toBeCloseTo(MEAL_RANGE[small.stat][0], 2);
      expect(big.v).toBeCloseTo(MEAL_RANGE[big.stat][1], 2);
      expect(mealJobs(s.id, s.min)).toBe(1);
      expect(mealJobs(s.id, s.max)).toBe(3);
    }
    expect(newMeal('perch', 50)).toEqual({ fish: 'perch', oz: 50, left: 3 });
  });

  it('travels packed, and nothing odd gets through', () => {
    expect(unpackMeal(packMeal({ fish: 'eel', oz: 80 }))).toEqual({ fish: 'eel', oz: 80 });
    expect(unpackMeal('whale:9')).toBeNull();
    expect(unpackMeal('pike:99999')).toBeNull();
    expect(unpackMeal('pike:9999')?.oz).toBe(560);
  });

  it('on the input, the hero takes it on for the job: the stat goes up, health with it', () => {
    const room = new ArenaRoom(1, { scrappers: false, props: false }), h = room.join('me');
    const dmg = statsOf(h).damage, hp = h.maxHp;
    room.setIntent('me', { ...NO_INTENT, meal: packMeal({ fish: 'pike', oz: 560 }) });
    room.step();
    expect(statsOf(h).damage).toBeCloseTo(dmg + MEAL_RANGE.damage[1], 3);
    room.setIntent('me', { ...NO_INTENT, meal: packMeal({ fish: 'carp', oz: 448 }) });
    room.step();
    expect(h.maxHp).toBe(hp + MEAL_RANGE.health[1]);
    // One at a time: the carp put the pike back.
    expect(statsOf(h).damage).toBeCloseTo(dmg, 3);
  });
});
