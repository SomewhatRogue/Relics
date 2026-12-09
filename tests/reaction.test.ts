/** The self-play bot's reaction time (sim/bot/react.ts): seeded, never under its floor, and a new player slower than a good one. */
import { describe, expect, it } from 'vitest';
import { delayFor, newEyes, sees, PLAYERS } from '../src/sim/bot/react';
import { playOnce } from '../scripts/selfplayrun';
import type { Enemy, EnemyAttack, Hero } from '../src/sim/types';

const hero = (act = 'idle') => ({ id: 'h1', act }) as unknown as Hero;
const keys = Array.from({ length: 400 }, (_, i) => `blow${i}`);
const mean = (kind: 'good' | 'average' | 'new', seed = 1) => keys.reduce((s, k) => s + delayFor(newEyes(kind, seed), hero(), k), 0) / keys.length;

describe('reaction time', () => {
  it('is seeded: the same run, hero and event give the same delay; another run another', () => {
    const a = keys.map((k) => delayFor(newEyes('good', 3), hero(), k)), b = keys.map((k) => delayFor(newEyes('good', 3), hero(), k));
    expect(a).toEqual(b);
    expect(keys.map((k) => delayFor(newEyes('good', 4), hero(), k))).not.toEqual(a);
    expect(new Set(a.map((d) => d.toFixed(3))).size).toBeGreaterThan(50);
  });

  it('a good player is about 0.22 s and never under 0.15; average and new are later; busy later still', () => {
    for (const k of keys) expect(delayFor(newEyes('good'), hero(), k)).toBeGreaterThanOrEqual(PLAYERS.good.least);
    expect(mean('good')).toBeGreaterThan(0.2);
    expect(mean('good')).toBeLessThan(0.24);
    expect(mean('average')).toBeGreaterThan(mean('good') + 0.05);
    expect(mean('new')).toBeGreaterThan(mean('average') + 0.08);
    expect(delayFor(newEyes('good'), hero('attack'), 'x')).toBeCloseTo(delayFor(newEyes('good'), hero(), 'x') + PLAYERS.good.busy);
  });

  it('a floor is not seen on its first frame, and is once its delay has passed', () => {
    const e = { id: 'b1' } as unknown as Enemy, a = { kind: 'slam', t: 0.1, cx: 2, cy: 2, radius: 1.5 } as EnemyAttack;
    e.attack = a;
    for (const kind of ['good', 'new'] as const) {
      const eyes = newEyes(kind);
      expect(sees(eyes, hero(), e, a, 10)).toBe('no');
      expect(sees(eyes, hero(), e, a, 10 + PLAYERS[kind].least - 0.01)).toBe('no');
      expect(sees(eyes, hero(), e, a, 11)).not.toBe('no');
    }
  });

  it('wired through self-play: on the same seed a new Rogue is hit more than a good one, and the report says who played', () => {
    const o = { scenario: 'doorkeepers', party: 1, level: 3, gear: 'level' as const, seed: 1, most: 90, undying: true };
    // (Summed over three seeds: one seed swings with every retune of the boss.)
    const runs = (player: 'good' | 'new') => [1, 2, 3].map((seed) => playOnce('ROGUE', { ...o, seed, player }));
    const good = runs('good'), raw = runs('new'), sum = (r: typeof good) => r.reduce((n, x) => n + x.taken.total, 0);
    expect(good[0].player).toBe('good');
    expect(raw[0].player).toBe('new');
    expect(sum(raw)).toBeGreaterThan(sum(good));
  });
});
