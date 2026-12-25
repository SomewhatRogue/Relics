/** What goblins throw and shoot, in the locked look (src/client/three/effects/thrown.ts, theirs.ts): the room has only the blow, so it lands when and where that is judged. */
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { type Any, clear, foe, frame, kinds, middle, room } from './effectsroom';
import { Effects } from '../src/client/three/effects/effects';
import { news } from '../src/client/three/effects/news';
import type { ArenaRoom } from '../src/sim/room';

beforeEach(clear), afterEach(clear);

describe("a goblin's arrow", () => {
  /** An arrow by itself: its shaft 4 facets, its head 4, its feathers 6. */
  const ARROW = 14;
  const shot = (o: object = {}) => ({ kind: 'shot', t: 1.0, windup: 1, active: 0.08, recover: 0.7, dx: 0, dy: 1, ox: 36, oy: 58, range: 8, arc: 7, radius: 0, cx: 0, cy: 0, done: true, ...o });
  const run = (a: object, heroY: number, act = 'idle') => {
    const e = new Effects(), foe = { id: 7, x: 36, y: 58, act: 'attack', attack: a }, r = room({ enemies: [foe], heroes: [{ id: 'me', x: 36, y: heroY, act }] });
    return [0, 0.04, 0.2, 1, 2].map((t) => frame(e, r, 1 + t)[0]);
  };
  it('flies the line in the time the room takes, and stands where it missed', () => {
    const [a, b, c, d, gone] = run(shot(), 70);
    expect(d).toBe(ARROW);
    expect([a, b, c, d].every((n) => n >= ARROW)).toBe(true);
    expect(gone).toBe(0);
  });
  it('stops at the hero the room says it covers, and goes past one rolling', () => {
    expect(run(shot(), 62)[3]).toBe(0);
    expect(run(shot(), 62, 'roll')[3]).toBe(ARROW);
  });
  it('nothing before it is loosed', () => {
    expect(run(shot({ t: 0.5 }), 70)).toEqual([0, 0, 0, 0, 0]);
  });
});

describe('what goblins throw', () => {
  const throws = (a: Any) => ({ ox: 36, oy: 60, dx: 0, dy: 1, t: 0, windup: 0.9, active: 0.1, recover: 1, range: 0, arc: 0, radius: 1, cx: 36, cy: 66, ...a });
  /** Its wind-up played through to `end` at the room's pace. */
  const play = (e: Effects, r: ArenaRoom, end: number, from = 0) => { for (let i = Math.round(from * 30); i <= Math.round(end * 30); i++) Object.assign(r.enemies[0].attack!, { t: i / 30 }), frame(e, r, 1 + i / 30); };
  it('a pot comes down on its spot as the wind-up ends, and breaks there', () => {
    const e = new Effects(), r = room({ enemies: [foe({ y: 60, act: 'attack', attack: throws({ kind: 'lob', pot: true }) })] });
    play(e, r, 0.86);
    expect(kinds()).toEqual([]), expect(middle(e)[1]).toBeGreaterThan(63.5);
    play(e, r, 0.94, 0.9);
    expect(news.strikes.filter((s) => s.live).map((s) => [s.kind, s.x, s.z])).toEqual([['spill', 36, 66]]);
  });
  it('a stone goes to the hero on its line by the time the blow is judged, or on along the ground', () => {
    for (const hit of [true, false]) {
      clear();
      const e = new Effects(), r = room({ enemies: [foe({ y: 60, act: 'attack', attack: throws({ kind: 'shot', stone: true, windup: 0.75, range: 7, arc: 6 }) })] });
      Object.assign(r.heroes[0], { x: hit ? 36 : 44, y: 65 });
      play(e, r, 0.8);
      expect(kinds()).toEqual(hit ? ['nick'] : []);
      expect(middle(e)[1]).toBeGreaterThan(hit ? 63.5 : 66);
    }
  });
  it('cut off before it is thrown, it is dropped, and nothing breaks where it was going', () => {
    const e = new Effects(), r = room({ enemies: [foe({ y: 60, act: 'attack', attack: throws({ kind: 'lob' }) })] });
    play(e, r, 0.6), Object.assign(r.enemies[0], { act: 'stunned', attack: null });
    frame(e, r, 1.8), frame(e, r, 1.83);
    expect(kinds()).toEqual([]), expect(e.solid.n).toBeGreaterThan(0);
    frame(e, r, 5);
    expect(frame(e, r, 5.1)).toEqual([0, 0]);
  });
  it('a net is over the friend the room has in it, or else on the ground, never both', () => {
    // (Drawn twice a tick, with a wind-up that ends between two: the drawing gets there before the room does.)
    for (const held of [true, false]) {
      clear();
      const e = new Effects(), r = room({ enemies: [foe({ y: 60, act: 'attack', attack: throws({ kind: 'net', windup: 0.91, cy: 65 }) })] }), a = r.enemies[0].attack!;
      Object.assign(r.heroes[0], { y: held ? 65 : 72 });
      for (let i = 0; i <= 60; i++) {
        a.t = Math.floor(i / 2) / 30;
        if (held && a.t >= a.windup) Object.assign(r.heroes[0], { netUntil: 8 });
        frame(e, r, 1 + i / 60);
      }
      expect(kinds().includes('net'), held ? 'in it' : 'missed').toBe(!held), expect(e.solid.n).toBeGreaterThan(60);
    }
  });
});
