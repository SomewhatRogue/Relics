/** THE LISTENER's teeth (sim/listenteeth.ts; numbers shared/listentune.ts LISTENER.teeth). */
import { describe, expect, it } from 'vitest';
import { DOORKEEPERS, HERO, LISTENER as L, WEAPONS } from '../src/shared/tuning';
import { begun, hushEnd, listenEnter, listenFall, listenSlam, sweepEnd, teethNext } from '../src/sim/listenteeth';
import type { ListenState } from '../src/sim/listennoise';
import type { Enemy, FightEvent, Hero } from '../src/sim/types';

const T = L.teeth;
const state = (): ListenState => ({ noise: new Map(), seen: new Map(), rings: new Map(), hp: new Map(), was: false, nextAdds: 0, riseAt: -1, farAt: 0, pouncedAt: -99, hushAt: Infinity });
const boss = (x = 6, y = 7): Enemy => ({ x, y, fx: 0, fy: 1, boss: { phase: 1, roarUntil: 0, rotAt: 0 } } as unknown as Enemy);
const hero = (x: number, y: number, id = 'p0'): Hero => ({ id, x, y, act: 'idle', hp: 100 } as unknown as Hero);

describe('the Listener has teeth', () => {
  it('enters: nothing lands till it is up, the fists hit the floor at enter.slam', () => {
    const st = state(), e = boss(), ev: FightEvent[] = [];
    listenEnter(st, e, 10);
    expect(e.boss!.roarUntil).toBeCloseTo(10 + T.enter.time);
    listenSlam(st, e, 10 + T.enter.slam - 0.05, ev);
    expect(ev).toHaveLength(0);
    listenSlam(st, e, 10 + T.enter.slam, ev);
    expect(ev.map((x) => x.k)).toEqual(['doorslam']);
  });

  it('falls: the shake once, fall s after it dies', () => {
    const st = state(), e = boss(), ev: FightEvent[] = [];
    listenFall(st, e, 50, ev);
    listenFall(st, e, 50 + T.fall, ev);
    listenFall(st, e, 52 + T.fall, ev);
    expect(ev).toHaveLength(1);
  });

  it('pounces on a hero kept far off, not on one close; a pounce goes on into the sweep', () => {
    const st = state(), e = boss(6, 3);
    expect(teethNext(st, e, hero(6, 5), 5)).toBeNull();
    expect(teethNext(st, e, hero(6, 12), 5)).toBe('pounce');
    begun(st, 'pounce', 5);
    expect(st.follow).toBe('sweep');
    // (Leapt clear of the landing: heard, so a rock.)
    expect(teethNext(st, e, hero(6, 12), 6)).toBe('rock');
    begun(st, 'rock', 6);
    expect(teethNext(st, e, hero(6, 12), 6.2)).toBeNull();
  });

  it('the hush: a loud hero is pounced on at its end, a quiet one is lost', () => {
    for (const [n, want] of [[1, 'pounce'], [0.1, undefined]] as const) {
      const st = state(), e = boss(), h = hero(6, 10);
      st.noise.set(h.id, n);
      e.attack = { boss: 'hush', t: 1.3, windup: 1.3 } as unknown as Enemy['attack'];
      hushEnd(st, e, [h]);
      expect(e.attack).toBeNull();
      expect(st.follow).toBe(want);
    }
  });

  it('a hero out of the sweep draws a rock at once (its recover cut)', () => {
    const st = state(), e = boss(), h = hero(6, 12);
    st.noise.set(h.id, 1);
    e.attack = { boss: 'sweep', t: 1, windup: 0.85, active: 0.12, recover: 1.4 } as unknown as Enemy['attack'];
    sweepEnd(st, e, [h]);
    expect(e.attack!.recover).toBe(T.chainRecover);
    expect(st.follow).toBe('rock');
  });

  it('the pounce is a fair striped floor: 1.1 s or more, walked out of from the middle in under 60% of it', () => {
    const slowest = Math.min(...Object.values(WEAPONS).map((w) => HERO.speed * (w.speed ?? 1)));
    const p = T.pounce, quick = Math.max(DOORKEEPERS.enrage.floor.striped, p.windup / L.faster);
    expect(p.unblockable).toBe(true);
    expect(quick).toBeGreaterThanOrEqual(1.1);
    expect((p.radius! + HERO.radius) / slowest).toBeLessThan(quick * 0.6);
  });
});
