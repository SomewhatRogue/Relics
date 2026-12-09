/** The Haulier's teeth (docs/plans/bosses.md, the Haulier's "Teeth, 2026-12-09"; sim/haulteeth.ts). */
import { describe, expect, it } from 'vitest';
import { deepFloor } from '../src/shared/deep';
import { BOSS, HAULIER, TICK } from '../src/shared/tuning';
import { newRun, runRoom } from '../src/sim/run';
import { NO_INTENT, type FightEvent } from '../src/sim/types';
import { farDone, farMove, railsAt } from '../src/sim/haulteeth';
import { trackWeights, tracksOf } from '../src/sim/trackshape';

const T = HAULIER.teeth;
const mv = (h: { attack: { boss?: unknown } | null }) => h.attack?.boss as string | undefined;
const setup = () => {
  const r = runRoom(newRun(deepFloor(5, 77, 'x'))), h = r.enemies.find((e) => e.boss)!;
  r.join('me');
  const me = r.heroes.find((x) => x.id === 'me')!;
  Object.assign(me, { hp: 9999, maxHp: 9999, x: h.x, y: h.y + 2 });
  for (const o of r.heroes) if (o !== me) o.out = true;
  return { r, h, me };
};
const run = (r: ReturnType<typeof setup>['r'], secs: number, each?: () => void) => {
  const ev: FightEvent[] = [];
  for (let i = 0; i < secs / TICK; i++) (each?.(), r.setIntent('me', NO_INTENT), r.step(), ev.push(...r.events));
  return ev;
};

describe('the Haulier with teeth', () => {
  it('gets up off the heap and drives the pick in when it sees you: nothing lands till it is done', () => {
    const { r, h } = setup();
    let first = -1, slam = -1, began = -1;
    for (let i = 0; i < (T.enter.time + 1) / TICK; i++) {
      r.setIntent('me', NO_INTENT), r.step();
      if (h.alert && began < 0) began = r.time - TICK;
      if (r.events.some((e) => e.k === 'doorslam') && slam < 0) slam = r.time;
      if (h.attack && first < 0) first = r.time;
    }
    expect(began).toBeGreaterThanOrEqual(0);
    expect(Math.abs(slam - began - T.enter.slam)).toBeLessThan(0.15);
    expect(first < 0 || first - began >= T.enter.time - 0.05).toBe(true);
  });

  it('the one-two: a pick on a hero gone off to its side is followed at once by the wrench; one square in front is spared it', () => {
    for (const side of [true, false]) {
      const { r, h, me } = setup();
      run(r, T.enter.time + 0.2);
      // The pick next, the hero close, square in front.
      Object.assign(h.boss!, { rot: 0, rotAt: r.time });
      Object.assign(me, { x: h.x + h.fx * 1.6, y: h.y + h.fy * 1.6 });
      h.cooldown = 0;
      let picked = false, wrench = false;
      run(r, 3, () => {
        if (mv(h) === 'pick' && !picked) picked = true;
        // As the pick lands, the hero steps off to its side (a roll the wrong way), or stays square.
        if (picked && mv(h) === 'pick' && h.attack!.t >= h.attack!.windup && side) Object.assign(me, { x: h.x - h.fy * 1.6, y: h.y + h.fx * 1.6 });
        if (picked && mv(h) === 'wrench') wrench = true;
        if (picked && !side) Object.assign(me, { x: h.x + h.fx * 1.6, y: h.y + h.fy * 1.6 });
      });
      expect(picked).toBe(true);
      expect(wrench, side ? 'off to its side' : 'square').toBe(side);
    }
  });

  it('a hero kept out of reach with no blow begun for `far.wait` s: the leap, then a hurl (a cart near) or the crank', () => {
    const { r, h, me } = setup();
    Object.assign(h, { x: 10, y: 10, fx: 1, fy: 0 }), Object.assign(me, { x: 15, y: 10 });
    const bk = {} as Parameters<typeof farMove>[0], st = {} as Parameters<typeof farMove>[1];
    expect(farMove(bk, st, h, r.heroes, 0, true)).toBeNull();
    expect(farMove(bk, st, h, r.heroes, T.far.wait + 0.05, true)).toBe('leap');
    farDone(bk);
    farMove(bk, st, h, r.heroes, 5, true);
    expect(farMove(bk, st, h, r.heroes, 5 + T.far.wait + 0.05, true)).toBe('hurl');
    farDone(bk);
    farMove(bk, st, h, r.heroes, 9, false);
    expect(farMove(bk, st, h, r.heroes, 9 + T.far.wait + 0.05, false)).toBe('crank');
    // Close enough to strike: nothing to answer.
    Object.assign(me, { x: 12, y: 10 });
    expect(farMove(bk, st, h, r.heroes, 30, true)).toBeNull();
  });

  it('phase 2, the rails: the track picked leans to its hero, not to itself', () => {
    const { r, h, me } = setup();
    run(r, T.enter.time + 0.2);
    h.boss!.phase = 2;
    Object.assign(me, { x: 3, y: 3 });
    expect(railsAt(h, r.heroes, r.time)).toMatchObject({ x: me.x, y: me.y });
    h.boss!.phase = 1;
    expect(railsAt(h, r.heroes, r.time)).toBe(h);
    // (The weights follow where it leans: the hero's corner, not the Haulier's spot.)
    expect(trackWeights(tracksOf(), me, -1)).not.toEqual(trackWeights(tracksOf(), h, -1));
  });

  it('every striped floor it has is at least 1.1 s, the track lane too', () => {
    for (const m of [HAULIER.overhead, HAULIER.hurl, HAULIER.drag, HAULIER.leap, HAULIER.crank]) expect(m.windup + BOSS.tell).toBeGreaterThanOrEqual(1.1);
    expect(HAULIER.track.lane).toBeGreaterThanOrEqual(1.1);
  });

  it('dead, it goes to its knees and over on its face: the floor shakes as it lands, `fall` s on', () => {
    const { r, h } = setup();
    run(r, T.enter.time + 0.2);
    Object.assign(h, { hp: 0, act: 'dead', actT: 0, actDur: 30 });
    const t0 = r.time;
    let at = -1;
    run(r, T.fall + 0.5, () => void (at < 0 && r.events.some((e) => e.k === 'doorslam') && (at = r.time)));
    expect(at - t0).toBeGreaterThan(T.fall - 0.1);
    expect(at - t0).toBeLessThan(T.fall + 0.2);
  });
});
