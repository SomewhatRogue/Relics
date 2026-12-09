/** The bosses' third teeth pass (docs/plans/bosses.md, both "Teeth" sections): the Haulier's chase and straps, the Doorkeepers working together. */
import { describe, expect, it } from 'vitest';
import { deepFloor } from '../src/shared/deep';
import { DOORKEEPERS, HAULIER } from '../src/shared/tuning';
import { newRun, runRoom } from '../src/sim/run';
import { shotAtDoor } from '../src/sim/doorwall';
import { oneTwo } from '../src/sim/haulteeth';
import { sparkSpots } from '../src/sim/sparkshape';
import { useBook } from '../src/sim/bosskit';
import { barn, place, wake } from './bossarena';
import type { EnemyAttack, FightEvent, Hero } from '../src/sim/types';

const T = HAULIER.teeth;
const haulier = () => runRoom(newRun(deepFloor(5, 77, 'x'))).enemies.find((e) => e.boss)!;
const front = (e: { fx: number; fy: number }) => ({ dx: -e.fx, dy: -e.fy, el: undefined, charged: true, perfect: false }) as never;

describe('the Haulier, third pass', () => {
  it('takes `straps` cuts to shoot DOWN, is down `down` s, and gets up into the chase (the leap)', () => {
    const h = haulier(), ev: FightEvent[] = [];
    h.attack = null;
    const shots = Math.ceil(T.straps / 2);
    for (let i = 0; i < shots - 1; i++) shotAtDoor(h, front(h), 10, ev);
    expect(h.boss!.downUntil).toBeLessThanOrEqual(10);
    shotAtDoor(h, front(h), 10, ev);
    expect(h.boss!.downUntil).toBeCloseTo(10 + T.down);
    expect(h.boss!.follow).toBe('leap');
    expect(h.boss!.chase).toBe(true);
  });

  it('the chase chains: a hurl into the leap (phase 1 too), the leap into the wrench; outside it, neither', () => {
    const h = haulier(), b = h.boss!;
    h.attack = { recover: 1 } as EnemyAttack;
    b.chase = true;
    oneTwo(h, 'hurl');
    expect(b.follow).toBe('leap');
    oneTwo(h, 'leap');
    expect(b.follow).toBe('wrench');
    expect(h.attack.recover).toBe(HAULIER.chainRecover);
    b.chase = false;
    oneTwo(h, 'hurl');
    expect(b.follow).toBeUndefined();
    oneTwo(h, 'leap');
    expect(b.follow).toBeUndefined();
  });

  it('kept far off, the crank drops one more spark circle behind its hero; close in, not', () => {
    const h = haulier(), x = h.x, y = h.y;
    const hero = (d: number) => ({ id: 'a', x: x + d, y, act: 'idle' }) as Hero;
    expect(sparkSpots(h, [hero(T.far.from + 1)])).toHaveLength(4);
    expect(sparkSpots(h, [hero(2)])).toHaveLength(3);
  });
});

describe('the Doorkeepers, working together', () => {
  it('one shot DOWN sends its partner after the shooter at once', () => {
    const b = barn(['longbow']);
    wake(b);
    place(b.latch, 6, 6, 0, 1);
    Object.assign(b.latch, { attack: null, act: 'chase' });
    Object.assign(b.latch.boss!, { openUntil: -9, downUntil: -9, roarUntil: -9, straps: 0 });
    const bk = b.room.bosses!, ev: FightEvent[] = [];
    useBook(bk);
    bk.farAt = 50;
    bk.heaveAt = 99;
    for (let i = 0; i < DOORKEEPERS.straps; i++) shotAtDoor(b.latch, front(b.latch), 10, ev);
    expect(b.latch.boss!.downUntil).toBeCloseTo(10 + DOORKEEPERS.down);
    expect(bk.farAt).toBeLessThan(0);
    expect(bk.heaveAt).toBe(0);
    useBook(null);
  });
});
