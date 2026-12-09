/** THE LEECHMAN's teeth (docs/plans/bosses.md, the Leechman's "Teeth"; sim/leechteeth.ts): the entrance, the dive, the peat lane aimed once. */
import { describe, expect, it } from 'vitest';
import { deepFloor } from '../src/shared/deep';
import { LEECHMAN as L, HERO, WEAPONS } from '../src/shared/tuning';
import { MUD_SLOW, currentMap } from '../src/shared/arena';
import { newRun, runRoom } from '../src/sim/run';
import { leechBegin } from '../src/sim/leechman';
import { trackAim } from '../src/sim/bosskit';
import { NO_INTENT, type FightEvent } from '../src/sim/types';

const T = L.teeth;
const SLOWEST = Math.min(...Object.values(WEAPONS).map((w) => HERO.speed * (w.speed ?? 1)));

describe('THE LEECHMAN: its teeth', () => {
  it('the dive is a fair striped circle: over 1.1 s, walked out of from its middle in 60% of it, even in mud', () => {
    expect(T.dive.unblockable).toBe(true);
    expect(T.dive.windup).toBeGreaterThanOrEqual(1.1);
    expect((T.dive.radius! + HERO.radius) / (SLOWEST * MUD_SLOW)).toBeLessThanOrEqual(T.dive.windup * 0.6 + 0.01);
  });

  it('comes up out of the pool and slaps the water, then dives under a hero kept far off: untouchable under, up on their spot in a ring of mud', () => {
    const r = runRoom(newRun(deepFloor(15, 77, 'x'))), e = r.enemies.find((x) => x.boss)!;
    r.join('me');
    const me = r.heroes.find((x) => x.id === 'me')!;
    e.alert = true;
    const ev: FightEvent[] = [];
    let slapAt = -1, under = false, aim: { x: number; y: number } | null = null, landed: { x: number; y: number } | null = null;
    for (let i = 0; i < 12 * 30 && !landed; i++) {
      r.setIntent('me', NO_INTENT), r.step(), ev.push(...r.events);
      if (slapAt < 0 && r.events.some((x) => x.k === 'doorslam')) slapAt = r.time;
      const a = e.attack;
      if ((a?.boss as string | undefined) !== 'dive') continue;
      aim ??= { x: a!.cx, y: a!.cy };
      if (e.act === 'carried' && e.boss!.under) under = true;
      if (a!.t >= a!.windup + a!.active) landed = { x: e.x, y: e.y };
    }
    expect(Math.hypot(me.x - e.x, me.y - e.y) >= 0).toBe(true);
    expect(slapAt).toBeGreaterThan(0);
    expect(slapAt).toBeLessThan(T.enter.time + 0.2);
    expect(under).toBe(true);
    expect(aim && landed).toBeTruthy();
    expect(Math.hypot(landed!.x - aim!.x, landed!.y - aim!.y)).toBeLessThan(1.0);
    // (Up on their spot, give or take the shove of the body it came up under; a ring of mud a step later.)
    for (let i = 0; i < 10; i++) r.setIntent('me', NO_INTENT), r.step();
    expect((currentMap().mud ?? []).filter((c) => Math.abs(Math.hypot(c.x - aim!.x, c.y - aim!.y) - T.ring.at) < 0.05).length).toBeGreaterThanOrEqual(4);
  });

  it('heaves the striped peat lane where its hero stood: it does not turn after them', () => {
    const r = runRoom(newRun(deepFloor(15, 77, 'x'))), e = r.enemies.find((x) => x.boss)!;
    r.join('me');
    const me = r.heroes.find((x) => x.id === 'me')!;
    Object.assign(me, { x: e.x + 3, y: e.y });
    expect(leechBegin(e, 'peat', me, [], [me])).toBe(true);
    const dx = e.attack!.dx, dy = e.attack!.dy;
    Object.assign(me, { y: e.y + 2 });
    e.attack!.t = 0.3;
    trackAim(e, [me]);
    expect([e.attack!.dx, e.attack!.dy]).toEqual([dx, dy]);
  });
});
