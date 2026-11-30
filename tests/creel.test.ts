import { describe, expect, it } from 'vitest';
import { BARE, buyCreel, CELLAR, CREELS, creelHolds, eatFish, fitCatch, keepFish, nextCreel, shelveFish, unshelveFish, type Creeled } from '../src/shared/creel';
import { mealJobs } from '../src/shared/fishmeal';

const fresh = (gold = 100000): Creeled => ({ gold });

describe('the creel', () => {
  it("Pennock's creels: 10 silver holds 3, 20 holds 4, and up", () => {
    expect(CREELS.slice(0, 2)).toEqual([{ holds: 3, price: 1000 }, { holds: 4, price: 2000 }]);
    const p = fresh(2500);
    // No creel: one fish, wrapped in dock leaves in the pack.
    expect(creelHolds(p)).toBe(BARE);
    expect(keepFish(p, { fish: 'roach', oz: 5 })).toBe(true);
    expect(keepFish(p, { fish: 'roach', oz: 5 })).toBe(false);
    p.catch = [];
    expect(buyCreel(p)).toBe(true);
    expect([p.gold, creelHolds(p), nextCreel(p)?.holds]).toEqual([1500, 3, 4]);
    expect(buyCreel(p)).toBe(false);
    p.gold = 1e6;
    while (buyCreel(p));
    expect(creelHolds(p)).toBe(CREELS[CREELS.length - 1].holds);
    expect(nextCreel(p)).toBeNull();
  });

  it('keeps what fits, moves fish to the vault shelf and back, and eating one is the meal', () => {
    const p = fresh();
    buyCreel(p);
    for (const oz of [4, 9, 30]) expect(keepFish(p, { fish: 'perch', oz })).toBe(true);
    expect(keepFish(p, { fish: 'perch', oz: 2 })).toBe(false);
    expect(shelveFish(p, 0)).toBe(true);
    expect([p.catch!.length, p.cellar!.length]).toEqual([2, 1]);
    expect(keepFish(p, { fish: 'pike', oz: 200 })).toBe(true);
    expect(unshelveFish(p, 0)).toBe(false);
    const m = eatFish(p, 2)!;
    expect(m).toEqual({ fish: 'pike', oz: 200, left: mealJobs('pike', 200) });
    expect(p.meal).toBe(m);
    expect(unshelveFish(p, 0)).toBe(true);
    expect(p.cellar).toEqual([]);
    // Eating another puts it in place of the last.
    eatFish(p, 0);
    expect(p.meal!.fish).toBe('perch');
  });

  it('a saved creel keeps only real fish, no more than it holds', () => {
    expect(fitCatch([{ fish: 'roach', oz: 4.4 }, { fish: 'whale', oz: 9 }, { fish: 'carp', oz: -1 }, null, { fish: 'eel', oz: 12 }], 1)).toEqual([{ fish: 'roach', oz: 4 }]);
    expect(fitCatch('nope', 3)).toBeUndefined();
    expect(CELLAR).toBeGreaterThan(CREELS[0].holds);
  });
});
