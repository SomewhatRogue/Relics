/** Aiming in the low view (docs/design/aiming.md): the sums by themselves. The bot that plays it is aimbot.test.ts. */
import { describe, expect, it } from 'vitest';
import { led } from '../src/client/aimlead';
import { SoftMark, type Cand, type Want } from '../src/client/aimpick';
import { flicked, inTurn, nextOver, tapped, type Bar } from '../src/client/aimscreen';

const foe = (id: number, dx: number, dy: number, o: Partial<Cand> = {}): Cand => ({ id, dx, dy, r: 0.34, blow: false, roused: true, seen: true, odd: 0, ...o });
const bow: Want = { way: [0, -1], look: 31, reach: 26 }, blade: Want = { way: [0, -1], look: 6, reach: 1.7 }, yes = () => true;
const first = (l: Cand[], w: Want, clear = yes as (c: Cand) => boolean) => new SoftMark().step(l, w, 0, false, clear);

describe('the mark made for you', () => {
  it('goes by the way you push first, then by how near, then by who is hurting someone', () => {
    expect(first([foe(1, 0, -20), foe(2, 12, -9)], bow)).toBe(1);
    expect(first([foe(1, 0, -20), foe(2, 1, -11)], bow)).toBe(2);
    expect(first([foe(1, -2, -12), foe(2, 2, -12, { blow: true })], bow)).toBe(2);
  });
  it('turns to one stabbing you in the back from one you were shooting further off, but not from one as near before you', () => {
    const s = new SoftMark(), wand: Want = { way: [0, -1], facing: [0, -1], look: 13, reach: 11 };
    s.step([foe(1, 0, -4)], wand, 0, false, yes);
    expect(s.step([foe(1, 0, -4), foe(2, 0.1, 1, { blow: true })], wand, 1, false, yes)).toBe(2);
    expect(first([foe(1, 0, -1.3), foe(2, 0.1, 1.1, { blow: true })], blade)).toBe(1);
  });
  it('sees to the one in your face before the one far up the road, and what a blade reaches before what it does not', () => {
    expect(first([foe(1, 0, -14), foe(2, 1, -1.3)], bow)).toBe(2);
    expect(first([foe(1, 0, -4), foe(2, 0.9, -1.1)], blade)).toBe(2);
  });
  it('marks nobody off the screen, behind a wall, or past where it looks, and one behind you only when nobody is ahead', () => {
    expect(first([foe(1, 9, -9, { seen: false })], bow)).toBe(null);
    expect(first([foe(1, 0, 12)], bow)).toBe(1);
    expect(first([foe(1, 0, 6), foe(2, 6, -20)], bow)).toBe(2);
    expect(first([foe(1, 0, -9)], bow, () => false)).toBe(null);
    expect(first([foe(1, 0, -9)], blade)).toBe(null);
    expect(first([foe(1, 0, 2)], blade)).toBe(1);
  });
  it('does not hop between two side by side, however they jostle', () => {
    const s = new SoftMark();
    for (let t = 0; t < 20; t += 1 / 30) s.step([foe(1, -0.8 + Math.sin(t * 5) * 0.4, -9 + Math.sin(t * 3) * 0.7), foe(2, 0.8 + Math.cos(t * 4) * 0.4, -9 + Math.cos(t * 3.4) * 0.7, { blow: Math.sin(t * 2) > 0.6 })], { ...bow, way: [Math.sin(t * 1.3) * 0.15, -1] }, t, false, yes);
    expect(s.moves / 20).toBeLessThan(0.2);
  });
  it('stays on the one you shoot as you back away from it, and moves on when it falls', () => {
    const s = new SoftMark(), away: Want = { ...bow, way: [0, 1], facing: [0, -1] };
    s.step([foe(1, 0, -9), foe(2, 1, -13)], bow, 0, false, yes);
    for (let t = 0.1; t < 3; t += 0.1) expect(s.step([foe(1, 0, -9 - t), foe(2, 1, -11)], away, t, true, yes)).toBe(1);
    expect(s.step([foe(2, 1, -11)], away, 3.1, true, yes)).toBe(2);
  });
});

describe('fingers and flicks', () => {
  const bars: Bar[] = [{ id: 1, x: 100, top: 300, foot: 330, half: 7, d: 20 }, { id: 2, x: 160, top: 302, foot: 332, half: 7, d: 20 }, { id: 3, x: 240, top: 310, foot: 350, half: 10, d: 14 }];
  it('takes the one nearest a finger, a finger wide, and nobody on open ground', () => {
    expect(tapped(bars, 118, 318)).toBe(1);
    expect(tapped(bars, 142, 340)).toBe(2);
    expect(tapped(bars, 200, 420)).toBe(null);
  });
  it('knows a flick from a push, a tap and a swipe up', () => {
    expect(flicked(50, 8, 120)).toBe(1);
    expect(flicked(-40, -10, 90)).toBe(-1);
    expect([flicked(12, 2, 80), flicked(60, 5, 600), flicked(40, 40, 100)]).toEqual([0, 0, 0]);
  });
  it('goes to the next one that way, and stays at the end; the key goes round', () => {
    expect([nextOver(bars, 1, 1), nextOver(bars, 2, 1), nextOver(bars, 2, -1), nextOver(bars, 3, 1)]).toEqual([2, 3, 1, null]);
    expect([inTurn(bars, 1), inTurn(bars, 3), inTurn(bars, 1, -1), inTurn([bars[0]], 1)]).toEqual([2, 1, 3, 1]);
  });
});

describe('leading', () => {
  const arrow = { speed: 34, wait: 0.04, shot: true };
  it('aims an arrow where a runner will be, a third of a second on at most, and a blade at the runner', () => {
    const [x, y] = led(0, -7, 4, 0, arrow), t = 0.04 + 1 / 30 + (Math.hypot(x, y) - 0.5) / 34;
    expect(x).toBeCloseTo(4 * t, 1);
    expect(led(0, -30, 4, 0, { ...arrow, speed: 17 })[0]).toBeCloseTo(4 / 3, 5);
    expect(led(0, -2, 4, 0, { speed: 0, wait: 0.2, shot: false })).toEqual([0, -2]);
  });
});
