import { describe, expect, it } from 'vitest';
import { SIDE, TALL, WIDE, easing, lowMarks, lowMix, nextLift, slide, wantLift } from '../src/client/lowview';
import { CLUSTER_H } from '../src/client/phoneband';

describe('the low view', () => {
  it('stands low by default and high when lifted, for each shape of screen', () => {
    expect(lowMix(1200, 750, 0)).toEqual(WIDE.low);
    expect(lowMix(390, 844, 0)).toEqual(TALL.low);
    expect(lowMix(844, 390, 0)).toEqual(SIDE.low);
    for (const [W, H, s] of [[1200, 750, WIDE], [390, 844, TALL], [844, 390, SIDE]] as const) expect(lowMix(W, H, 1).down).toBeCloseTo(s.high.down);
  });
  it('keeps the horizon on screen when low', () => {
    for (const s of [WIDE, TALL, SIDE]) {
      const n = s.low, rad = Math.PI / 180, y = Math.tan(n.down * rad) / Math.tan((n.fov * rad) / 2) + slide(n);
      expect(y).toBeGreaterThan(0.3);
      expect(y).toBeLessThan(0.95);
    }
  });
  it('on an upright phone puts the horizon 22 to 28% down, the hero over the thumbs, and keeps a goblin at 20 tiles readable', () => {
    const n = TALL.low, half = Math.tan((n.fov * Math.PI) / 360), horizon = (1 - (Math.tan((n.down * Math.PI) / 180) / half + slide(n))) / 2;
    expect(horizon).toBeGreaterThan(0.22);
    expect(horizon).toBeLessThan(0.28);
    expect(n.feet * 844).toBeLessThan(844 - CLUSTER_H);
    expect((1.55 * 422) / half / (n.behind + 20)).toBeGreaterThan(29.5);
  });
  it('on a laptop has the horizon where the phone has it, and your hero no smaller for it', () => {
    const n = WIDE.low, half = Math.tan((n.fov * Math.PI) / 360), down = (n.down * Math.PI) / 180, horizon = (1 - (Math.tan(down) / half + slide(n))) / 2;
    expect(horizon).toBeGreaterThan(0.25);
    expect(horizon).toBeLessThan(0.3);
    // (Before: 7 up, 14.5 behind, 12.5 down, a lens of 46.)
    expect(1 / half / (n.behind * Math.cos(down) + n.up * Math.sin(down))).toBeGreaterThan(0.97 / Math.tan((46 * Math.PI) / 360) / 15.67);
  });
  it('lifts faster than it settles, the same at any frame rate', () => {
    expect(nextLift(0, 1, 0.1)).toBeGreaterThan(1 - nextLift(1, 0, 0.1));
    const once = nextLift(0, 1, 0.1), twice = nextLift(nextLift(0, 1, 0.05), 1, 0.05);
    expect(once).toBeCloseTo(twice);
    expect(easing(6, 0)).toBe(0);
  });
  it('lifts for turning back and for awake foes behind, not for sleepers or those ahead', () => {
    const me = { x: 10, y: 10 }, foe = (y: number, act: string) => ({ x: 10, y, act });
    expect(wantLift(0, me, [])).toBe(0);
    expect(wantLift(0.8, me, [])).toBe(1);
    expect(wantLift(0, me, [foe(14, 'chase')])).toBeGreaterThan(0.5);
    expect(wantLift(0, me, [foe(6, 'chase'), foe(14, 'idle'), foe(14, 'dead'), foe(40, 'chase')])).toBe(0);
  });
  it('shows the near marks and one beyond', () => {
    const at = (x: number) => ({ x, y: 0 });
    expect(lowMarks([at(90), at(5), at(40), at(20)], at(0)).map((m) => m.x)).toEqual([5, 20, 40]);
  });
  it('marks at most the two nearest foes, and never the one you are aiming at', () => {
    const foe = (id: number, x: number) => ({ x, y: 0, id }), all = [foe(1, 9), foe(2, 3), foe(3, 6), foe(4, 30)];
    expect(lowMarks(all, { x: 0, y: 0 }).map((m) => m.id)).toEqual([2, 3]);
    expect(lowMarks(all, { x: 0, y: 0 }, 2).map((m) => m.id)).toEqual([3]);
  });
});
