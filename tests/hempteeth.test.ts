// Hempen's teeth (sim/hempteeth.ts): the swing's floor is fair, the one-two picks its second by where its hero
// went, range draws the swing, phase 2 swings on a clock, the entrance and the fall shake the ground once.
import { describe, expect, it } from 'vitest';
import { BOSS, HEMPEN_BOSS as H, HERO } from '../src/shared/tuning';
import { begun, hempEnter, hempFall, nooseEvery, secondOf, swingAt, swingFlight } from '../src/sim/hempteeth';
import type { BossBook } from '../src/sim/bosskit';
import type { Enemy, FightEvent, Hero } from '../src/sim/types';

const T = H.teeth;
const boss = (phase: 1 | 2 = 1) => ({ x: 0, y: 0, fx: 0, fy: 1, home: { x: 0, y: 0 }, attack: null, boss: { phase, rotAt: 0, roarUntil: 0 } }) as unknown as Enemy;
const hero = (x: number, y: number, id = 'a') => ({ id, x, y }) as unknown as Hero;
const book = () => ({}) as BossBook;

describe("Hempen's teeth", () => {
  it('the swing is striped long enough, and a hero in its middle walks out in 60% of it', () => {
    expect(H.swing.unblockable).toBe(true);
    expect(H.swing.windup).toBeGreaterThanOrEqual(1.1);
    expect(H.swing.radius! / HERO.speed).toBeLessThanOrEqual(0.6 * H.swing.windup);
    expect(T.air).toBeLessThan(H.swing.windup);
  });

  it('a cleave is followed: backed off, the noose; still in front, the slam; round behind it, nothing', () => {
    const e = boss();
    e.attack = { recover: 0.9 } as Enemy['attack'];
    begun(null, e, 'cleave', 0);
    expect(e.boss!.hfollow).toBe('yank');
    expect(e.attack!.recover).toBe(T.chainRecover);
    expect(secondOf(e, hero(0, 4))).toBe('noose');
    expect(secondOf(e, hero(0, 1.5))).toBe('slam');
    expect(secondOf(e, hero(0, -1.5))).toBeNull();
    // The second is not itself followed.
    begun(null, e, 'cleave', 1);
    expect(e.boss!.hfollow).toBeUndefined();
  });

  it('a swing is followed by a cleave at whoever stayed close', () => {
    const e = boss();
    begun(null, e, 'swing', 3);
    expect(e.boss!.hswung).toBe(3);
    expect(secondOf(e, hero(0, 2))).toBe('cleave');
    expect(secondOf(e, hero(0, 5))).toBeNull();
  });

  it('range draws the swing once no blow has begun for a moment; phase 2 swings on its clock', () => {
    const e = boss(), bk = book(), far = hero(0, 6), near = hero(0, 1, 'b');
    bk.farAt = 0;
    expect(swingAt(bk, e, [near, far], near, T.far.wait - 0.1)).toBeNull();
    expect(swingAt(bk, e, [near, far], near, T.far.wait + 0.1)).toBe(far);
    // Not off its own ground.
    expect(swingAt(bk, e, [hero(0, H.ground + 1)], near, 9)).toBeNull();
    const p2 = boss(2), mid = hero(0, 3);
    p2.boss!.hswung = 0;
    expect(swingAt(null, p2, [mid], mid, T.p2.swing - 0.1)).toBeNull();
    expect(swingAt(null, p2, [mid], mid, T.p2.swing + 0.1)).toBe(mid);
    expect(nooseEvery(p2)).toBe(T.p2.noose);
  });

  it('the swing flies only in the last of its wind-up, from where it began to where it lands', () => {
    const e = boss(), w = H.swing.windup + BOSS.tell;
    e.attack = { boss: 'swing', t: w - T.air - 0.05, windup: w, ox: 0, oy: 0, cx: 4, cy: 0 } as Enemy['attack'];
    swingFlight(e);
    expect(e.x).toBe(0);
    e.attack!.t = w - T.air / 2;
    swingFlight(e);
    expect(e.x).toBeCloseTo(2, 1);
  });

  it('the entrance holds its blows and shakes the ground once; so does the fall', () => {
    const e = boss(), bk = book(), ev: FightEvent[] = [];
    hempEnter(bk, e, 10);
    expect(e.boss!.roarUntil).toBe(10 + T.enter.time);
    expect(bk.slamAt).toBe(10 + T.enter.slam);
    hempFall(bk, e, 20, ev);
    hempFall(bk, e, 20 + T.fall, ev);
    hempFall(bk, e, 22 + T.fall, ev);
    expect(ev.filter((x) => x.k === 'doorslam').length).toBe(1);
  });
});
