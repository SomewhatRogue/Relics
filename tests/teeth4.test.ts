/** The bosses' fourth teeth pass (docs/plans/bosses.md, both "Teeth" sections): the Doorkeepers' second sack and shrug, the Haulier eased in reach. */
import { describe, expect, it } from 'vitest';
import { DOORKEEPERS as D, HAULIER, HERO } from '../src/shared/tuning';
import { heave } from '../src/sim/doorteeth';
import { shotAtDoor } from '../src/sim/doorwall';
import { sackAt, sackShapes } from '../src/sim/sackshape';
import { useBook } from '../src/sim/bosskit';
import { barn, place, run, still, wake } from './bossarena';
import type { FightEvent } from '../src/sim/types';

const front = (e: { fx: number; fy: number }) => ({ dx: -e.fx, dy: -e.fy, el: undefined, charged: true, perfect: false }) as never;

describe('the Doorkeepers, fourth pass', () => {
  it('a heave lobs a second sack `apart` behind the spot from the wall, landing `gap` s after, a fair striped floor', () => {
    const b = barn(['longbow']), h = b.heroes[0];
    wake(b);
    still(b.hasp);
    place(b.latch, 6, 4, 0, 1);
    Object.assign(h, { x: 6, y: 9.5 });
    const bk = b.room.bosses!, ev: FightEvent[] = [];
    useBook(bk);
    bk.heaveAt = 0;
    expect(heave(b.latch, b.heroes, b.room.enemies, b.room.time, ev)).toBe(true);
    const a = b.latch.attack!, s = sackAt(b.latch);
    expect(a.cx).toBeCloseTo(6);
    expect(s.x).toBeCloseTo(6);
    expect(s.y - a.cy).toBeCloseTo(D.sack.apart);
    expect(s.at).toBeCloseTo(a.windup + D.sack.gap);
    const shape = sackShapes(b.latch)[0];
    expect(shape.windup - (shape.tell ?? 0)).toBeGreaterThanOrEqual(1.1);
    // Walked out of it from its middle in 60% of its floor.
    expect((D.heave.radius! + HERO.radius) / HERO.speed).toBeLessThan((shape.windup - (shape.tell ?? 0)) * 0.6);
    useBook(null);
    // Standing where the second one comes down: caught once, as it lands.
    Object.assign(h, { x: s.x, y: s.y });
    const hp = h.hp, out = run(b, s.at + 0.15);
    expect(out.some((e) => e.k === 'impact' && Math.hypot(e.x - s.x, e.y - s.y) < 0.01)).toBe(true);
    expect(h.hp).toBeLessThan(hp);
    expect(sackShapes(b.latch)).toHaveLength(0);
  });

  it('up from a DOWN, a keeper shrugs off shots at its straps for `downShrug` s', () => {
    const b = barn(['longbow']);
    wake(b);
    place(b.latch, 6, 6, 0, 1);
    Object.assign(b.latch.boss!, { openUntil: -9, downUntil: -9, roarUntil: -9, straps: 0 });
    useBook(b.room.bosses!);
    const ev: FightEvent[] = [];
    for (let i = 0; i < D.straps; i++) shotAtDoor(b.latch, front(b.latch), 10, ev);
    const up = b.latch.boss!.downUntil;
    expect(up).toBeCloseTo(10 + D.down);
    b.latch.boss!.downUntil = -9;
    shotAtDoor(b.latch, front(b.latch), up + D.pair.downShrug - 0.5, ev);
    expect(b.latch.boss!.straps).toBe(0);
    shotAtDoor(b.latch, front(b.latch), up + D.pair.downShrug + 0.5, ev);
    expect(b.latch.boss!.straps).toBeGreaterThan(0);
    useBook(null);
  });
});

describe('the Haulier, fourth pass', () => {
  it('its leap is a striped floor of 1.1 s or more, and its reach blows are softer than its far ones', () => {
    expect(HAULIER.leap.windup).toBeGreaterThanOrEqual(1.1);
    expect(HAULIER.pick.dmg).toBeLessThan(HAULIER.leap.dmg);
    expect(HAULIER.wrench.dmg).toBeLessThan(HAULIER.leap.dmg);
  });
});
