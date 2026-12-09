/** The Haulier's second pass (docs/plans/bosses.md, the Haulier's "Teeth"): it shrugs off a second stagger or fall for a while, and the bot walks round its overhead the short way. */
import { describe, expect, it } from 'vitest';
import { deepFloor } from '../src/shared/deep';
import { DOORKEEPERS, HAULIER, POISE_KIT } from '../src/shared/tuning';
import { newRun, runRoom } from '../src/sim/run';
import { addPoise, shrugging } from '../src/sim/poise';
import { shotAtDoor } from '../src/sim/doorwall';
import { blind } from '../src/sim/confuse';
import { roundAbout } from '../src/sim/bot/haulsee';
import type { EnemyAttack, FightEvent } from '../src/sim/types';

const S = HAULIER.teeth.shrug;
const setup = () => {
  const r = runRoom(newRun(deepFloor(5, 77, 'x'))), h = r.enemies.find((e) => e.boss)!;
  return { r, h };
};
const fill = (h: ReturnType<typeof setup>['h'], now: number, ev: FightEvent[]) => {
  for (let i = 0; i < 12; i++) addPoise(h, 'perfect', now, ev);
};

describe('the Haulier, second pass', () => {
  it('shrugs off another stagger for `shrug` s after one ends, and says so', () => {
    const { h } = setup(), ev: FightEvent[] = [];
    fill(h, 10, ev);
    expect(ev.filter((e) => e.k === 'staggered')).toHaveLength(1);
    const over = 10 + POISE_KIT.stagger;
    fill(h, over + S - 0.5, ev);
    expect(ev.filter((e) => e.k === 'staggered')).toHaveLength(1);
    expect(ev.some((e) => e.k === 'shrug')).toBe(true);
    expect(h.boss!.poise).toBe(0);
    fill(h, over + S + 0.1, ev);
    expect(ev.filter((e) => e.k === 'staggered')).toHaveLength(2);
  });

  it('a front shot DOWN is shrugged off the same way (a bow can not keep it on its back)', () => {
    const { h } = setup(), ev: FightEvent[] = [], shot = { dx: -h.fx, dy: -h.fy, el: undefined, charged: true, perfect: false } as never;
    h.attack = null;
    for (let i = 0; i < DOORKEEPERS.straps; i++) shotAtDoor(h, shot, 10, ev);
    expect(h.boss!.downUntil).toBeGreaterThan(10);
    const up = h.boss!.downUntil;
    expect(shrugging(h, up + S - 0.5)).toBe(true);
    for (let i = 0; i < DOORKEEPERS.straps; i++) shotAtDoor(h, shot, up + 1, ev);
    expect(h.boss!.downUntil).toBe(up);
    expect(shrugging(h, up + S + 0.1)).toBe(false);
  });

  it('blinding it neither staggers it nor clears the shrug', () => {
    const { h } = setup(), ev: FightEvent[] = [];
    fill(h, 10, ev);
    const until = h.boss!.shrugUntil!;
    blind(h, 'me', 13, ev);
    expect(h.boss!.shrugUntil).toBe(until);
    expect(ev.filter((e) => e.k === 'staggered')).toHaveLength(1);
  });

  it('the bot leaves an overhead it hugs the boss inside sideways, not back through the middle', () => {
    const { h } = setup();
    Object.assign(h, { x: 0, y: 0, fx: 1, fy: 0 });
    const a = { cx: HAULIER.overhead.ahead!, cy: 0 } as EnemyAttack;
    // Hero between the boss and the circle's middle: straight out from the middle runs into the boss.
    const hx = 1.2, hy = 0.05, l = Math.hypot(hx - a.cx, hy - a.cy);
    const [ox, oy] = roundAbout(h, a, hx, hy, (hx - a.cx) / l, (hy - a.cy) / l);
    expect(Math.abs(ox)).toBeLessThan(0.2);
    expect(oy).toBeGreaterThan(0.9);
  });
});
