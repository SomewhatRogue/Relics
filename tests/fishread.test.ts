import { describe, expect, it } from 'vitest';
import { rollFish, castPull, cast, newFishing, seedOf } from '../src/shared/fishing';
import { cleanFishClaim, fishClaimCatch } from '../src/shared/fishboard';
import { FISH } from '../src/shared/fishtune';
import { PondWater, READ } from '../src/client/fishwater';
import { newWorld } from '../src/shared/story';
import { oldTown } from '../src/shared/town';
import { layoutTown } from '../src/shared/layouttown';
import { MILLPOND } from '../src/shared/pastimes';

const share = (f: (a: number) => string, want: string) => {
  let n = 0;
  for (let i = 0; i < 400; i++) if (f((i + 0.5) / 400) === want) n++;
  return n / 400;
};

describe('reading the water', () => {
  it('a sign makes its kind much likelier, and the weeds rudd and tench', () => {
    const bare = share((a) => rollFish(0.5, a, 0.5).sp, 'pike'), by = share((a) => rollFish(0.5, a, 0.5, 'plain', null, { sign: 'pike' }).sp, 'pike');
    expect(by).toBeGreaterThan(bare * 2.5);
    expect(share((a) => rollFish(0.3, a, 0.5, 'plain', null, { weeds: true }).sp, 'tench')).toBeGreaterThan(share((a) => rollFish(0.3, a, 0.5).sp, 'tench'));
    expect(castPull({ sign: 'carp' }, 'carp')).toBe(FISH.sign);
  });

  it('a cast by a sign bites sooner', () => {
    const a = newFishing(), b = newFishing();
    cast(a, 0.5, 1234), cast(b, 0.5, 1234, { sign: 'roach' });
    expect(b.biteAt).toBeCloseTo(a.biteAt * FISH.soon, 5);
  });

  it("the town's board rolls the same fish the cast did: the rod, the bait and where it landed with it", () => {
    const c = cleanFishClaim({ n: 7, reach: 0.6, rod: 'yew', bait: 'minnows', at: { sign: 'pike', weeds: true, junk: 1 } })!;
    expect(c).toEqual({ n: 7, reach: 0.6, rod: 'yew', bait: 'minnows', at: { sign: 'pike', weeds: true } });
    const s = newFishing();
    s.rod = 'yew', (s.bait = 'minnows');
    cast(s, 0.6, seedOf('hero-1', 7), { sign: 'pike', weeds: true });
    expect(fishClaimCatch('hero-1', c)).toEqual({ sp: s.fish!.sp, oz: s.fish!.oz });
    expect(cleanFishClaim({ n: 1, reach: 0.2, rod: 'magic', bait: 'gold', at: { sign: 'whale' } })).toEqual({ n: 1, reach: 0.2 });
  });

  it('the millpond: aimed casts land in the water, deeper in the middle, and signs come and go', () => {
    const w = newWorld(), m = layoutTown(w, oldTown(w)), seat = MILLPOND.seat, p = new PondWater(m, [seat[0] - 23.6, seat[1] + 11.1], 99);
    expect(p.water.length).toBeGreaterThan(3);
    expect(p.weeds.length).toBeGreaterThan(0);
    const [sx, sy] = p.seat, at = p.aim(sx + 5, sy)!;
    expect(p.wet(at[0], at[1])).toBe(true);
    for (const m2 of [0, 0.5, 1]) for (let k = 0; k < 20; k++) {
      const l = p.land(at, m2, k * 977 + 1);
      expect(p.wet(l[0], l[1])).toBe(true);
      expect(Math.hypot(l[0] - at[0], l[1] - at[1])).toBeLessThanOrEqual((1 - m2) * READ.scatter + 1e-6);
    }
    expect(p.depth(at[0], at[1])).toBeGreaterThan(p.depth(sx + 0.9, sy));
    // Aiming at dry ground beyond the far bank stops at the water.
    const far = p.aim(sx + 40, sy);
    expect(far && p.wet(far[0], far[1])).toBe(true);
    p.step(100);
    expect(p.signs.length).toBeGreaterThan(0);
    for (const sg of p.signs) expect(p.wet(sg.x, sg.y)).toBe(true);
    const sg = p.signs[0];
    expect(p.read(sg.x, sg.y, 100).at.sign).toBe(sg.sp);
    p.step(200);
    expect(p.signs.every((x) => 200 < x.born + x.life)).toBe(true);
  });
});
