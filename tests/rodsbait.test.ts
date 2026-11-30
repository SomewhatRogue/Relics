/** Rods and bait (shared/rods.ts, bait.ts, sim/rodfind.ts, baitlay.ts; Kyle 2026-11-29). */
import { describe, expect, it } from 'vitest';
import { RODS, bestRod, fitRods, rodChance } from '../src/shared/rods';
import { baitPull } from '../src/shared/bait';
import { rollFish } from '../src/shared/fishing';
import { rollRods } from '../src/sim/rodfind';

const tally = (bait: Parameters<typeof rollFish>[4], rod: Parameters<typeof rollFish>[3] = 'plain') => {
  const n: Record<string, number> = {};
  let oz = 0;
  for (let i = 0; i < 4000; i++) {
    const f = rollFish(0.6, (i * 0.618) % 1, (i * 0.377) % 1, rod, bait);
    n[f.sp] = (n[f.sp] ?? 0) + 1;
    oz += f.oz;
  }
  return { n, oz };
};

describe('rods and bait', () => {
  it('rods are straight upgrades, and the best on the rack is the one fished with', () => {
    expect(RODS.ash.strong).toBeLessThan(RODS.yew.strong);
    expect(RODS.yew.strong).toBeLessThan(RODS.miller.strong);
    expect(bestRod(['ash', 'miller', 'yew'])).toBe('miller');
    expect(bestRod(undefined)).toBe('plain');
    expect(fitRods(['ash', 'ash', 'whale', 3])).toEqual(['ash']);
    expect(tally(null, 'miller').oz).toBeGreaterThan(tally(null, 'plain').oz);
  });

  it('a better rod only from its level, likelier higher, a boss chest doubles; the best from a boss early', () => {
    expect(rodChance('yew', 4, false)).toBe(0);
    expect(rodChance('yew', 12, false)).toBeGreaterThan(rodChance('yew', 5, false));
    expect(rodChance('ash', 3, true)).toBeCloseTo(rodChance('ash', 3, false) * 2, 6);
    expect(rodChance('miller', 2, true)).toBeGreaterThan(0);
    expect(rodChance('miller', 2, false)).toBe(0);
  });

  it('a chest decides from itself, the player and the level: the same every time, about as often as the table says', () => {
    let found = 0;
    for (let id = 0; id < 4000; id++) {
      const c = { id, x: id * 0.37, y: 3 } as Parameters<typeof rollRods>[0], d = { id, x: id * 0.37, y: 3 } as Parameters<typeof rollRods>[0];
      rollRods(c, [{ id: 'me' }], 10);
      rollRods(d, [{ id: 'me' }], 10);
      expect(c.rods?.me).toBe(d.rods?.me);
      if (c.rods?.me) found++;
    }
    const want = rodChance('ash', 10, false) + rodChance('yew', 10, false) + rodChance('miller', 10, false);
    expect(found / 4000).toBeGreaterThan(want * 0.6);
    expect(found / 4000).toBeLessThan(want * 1.4);
  });

  it('bait brings its fish: minnows the pike, worms the perch, grubs the bream', () => {
    expect(baitPull('minnows', 'pike')).toBeGreaterThan(1);
    const bare = tally(null), minnow = tally('minnows'), worm = tally('worms'), grub = tally('grubs');
    expect(minnow.n.pike ?? 0).toBeGreaterThan((bare.n.pike ?? 0) * 2);
    expect(worm.n.perch ?? 0).toBeGreaterThan(bare.n.perch ?? 0);
    expect(grub.n.bream ?? 0).toBeGreaterThan(bare.n.bream ?? 0);
  });
});
