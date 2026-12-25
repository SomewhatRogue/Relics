// THE SPEAR RUNNER (sim/spearrun.ts; numbers: shared/vale/foes.ts RUNNER): each rule of docs/design/far-and-near.md, 1.
import { describe, expect, it } from 'vitest';
import { GUARD, HERO, TICK, WEAPONS } from '../src/shared/tuning';
import { RUNNER } from '../src/shared/vale/foes';
import { damage } from '../src/sim/damage';
import { paceAt, spearDown } from '../src/sim/spearrun';
import { NO_INTENT, type Enemy, type FightEvent } from '../src/sim/types';
import { field, run } from './foeyard';
import { noSpread } from './nospread';
import { foe, openField } from './valeyard';

noSpread();
/** One runner 26 tiles north of a hero with health to spare, and till his run begins. */
function yard(o: Parameters<typeof openField>[2] = {}, more: Parameters<typeof openField>[0] = [], heroes?: Parameters<typeof openField>[1]) {
  const f = openField([foe('runner', 50, 34.5), ...more], heroes, o), e = f.room.enemies[0];
  return { ...f, e };
}
const running = (e: Enemy) => spearDown(e) && e.attack!.t >= e.attack!.windup;

describe('the run', () => {
  it('catches a hero of any speed who only holds the stick sideways, and never one who steps aside at the last', () => {
    for (const kit of ['sword', 'staff', 'daggers', 'longbow'] as const) for (const late of [99, 8]) {
      let hit = 0;
      for (let i = 0; i < 6; i++) {
        const f = openField([foe('runner', 50, 34.5 + i)], [['a', 50.3, 60]]), h = f.h, e = f.room.enemies[0];
        Object.assign(h, { weapon: kit, hp: 9999, maxHp: 9999 });
        for (let t = 0, ran = false; t < 14; t += TICK) {
          const on = spearDown(e) && Math.hypot(e.x - h.x, e.y - h.y) < late;
          f.room.setIntent('a', { ...NO_INTENT, mx: on ? (i % 2 ? 1 : -1) : 0 });
          f.room.step();
          if (spearDown(e)) ran = true;
          else if (ran) break;
        }
        hit += Number(h.hp < 9999);
      }
      late === 99 ? expect(hit, kit).toBeGreaterThanOrEqual(3) : expect(hit, kit).toBe(0);
    }
  });
  it('from about 25 tiles he lowers his spear, stands a second, then comes faster and faster down the line he shows', () => {
    const { room, h, e } = yard(), ev = run(room, 3, () => spearDown(e));
    expect(ev.some((x) => x.k === 'windup' && x.kind === 'charge')).toBe(true);
    expect(Math.hypot(e.x - h.x, e.y - h.y)).toBeGreaterThan(24);
    const at = { x: e.x, y: e.y };
    run(room, RUNNER.lower - 0.1);
    expect(Math.hypot(e.x - at.x, e.y - at.y)).toBeLessThan(0.05);
    const v: number[] = [];
    for (let i = 0; i < 60; i++) {
      const p = { x: e.x, y: e.y }, a = e.attack!, dir = [a.dx, a.dy];
      room.step();
      if (e.attack !== a || a.t < a.windup + 0.1) continue;
      v.push(Math.hypot(e.x - p.x, e.y - p.y) / TICK);
      // What he does is what is drawn: he moved the way his line pointed, and the line starts where he is.
      expect(((e.x - p.x) * dir[0] + (e.y - p.y) * dir[1]) / Math.hypot(e.x - p.x, e.y - p.y)).toBeGreaterThan(0.995);
      expect([a.ox, a.oy]).toEqual([e.x, e.y]);
    }
    for (let i = 1; i < v.length; i++) expect(v[i]).toBeGreaterThanOrEqual(v[i - 1] - 0.01);
    expect(v[0]).toBeLessThan(6);
    expect(v[v.length - 1]).toBeGreaterThan(9);
    expect(paceAt(99)).toBe(RUNNER.top);
  });

  it('someone who only stands there is hit once, hard', () => {
    const { room, h, e } = yard();
    run(room, 9, () => e.attack === null && e.ranAt !== undefined);
    expect(h.maxHp - h.hp).toBe(RUNNER.spec.dmg);
  });

  it('stepped aside from late, he runs on past and stands with his back to them, open for a second and a half', () => {
    const { room, h, e } = yard();
    run(room, 9, () => !!e.attack?.lock);
    expect(Math.hypot(e.x - h.x, e.y - h.y)).toBeLessThanOrEqual(RUNNER.lock);
    room.setIntent('me', { ...NO_INTENT, mx: 1 });
    run(room, 0.45);
    room.setIntent('me', NO_INTENT);
    let open = 0;
    run(room, 3, () => { if (e.attack && !spearDown(e)) (open += TICK), expect(e.fx * (h.x - e.x) + e.fy * (h.y - e.y)).toBeLessThan(0); return !!e.ranAt && !e.attack; });
    expect(h.hp).toBe(h.maxHp);
    expect(e.y).toBeGreaterThan(h.y + 3);
    expect(open).toBeGreaterThan(1.45);
  });

  it('stepped aside from early, he turns after them', () => {
    const { room, h, e } = yard();
    run(room, 9, () => running(e));
    room.setIntent('me', { ...NO_INTENT, mx: 1 });
    run(room, 0.6);
    room.setIntent('me', NO_INTENT);
    run(room, 5, () => !e.attack);
    expect(h.hp).toBeLessThan(h.maxHp);
  });

  it('a tree in the way stops him hard, dazed', () => {
    const { room, h, e } = yard();
    run(room, 9, () => running(e));
    room.map.rounds.push({ kind: 'tree', x: e.x + e.attack!.dx * 12, y: e.y + e.attack!.dy * 12, r: 0.6 } as never);
    const ev = run(room, 5, () => e.act === 'stunned');
    expect(ev.some((x) => x.k === 'wallhit')).toBe(true);
    expect(e.actDur).toBe(RUNNER.wall);
    expect(h.hp).toBe(h.maxHp);
  });

  it('so does a friend of his, and it hurts them both', () => {
    const { room, h, e } = yard({}, [foe('heavy', 90, 10, 2)]), o = room.enemies[1];
    run(room, 9, () => running(e));
    Object.assign(o, { x: e.x + e.attack!.dx * 10, y: e.y + e.attack!.dy * 10, frozenUntil: 999 });
    run(room, 3, () => e.act === 'stunned');
    expect(e.act).toBe('stunned');
    expect(o.hp).toBeLessThan(o.maxHp);
    expect(h.hp).toBe(h.maxHp);
  });
});

describe('what beats him', () => {
  it('arrows as he comes: quick ones hurt him and he still comes, a heavy one trips him, enough of either drop him', () => {
    const { room, e } = yard(), ev: FightEvent[] = [];
    run(room, 9, () => running(e));
    damage(e, 6, room.time, ev, { flinch: 0.3, src: 'arrow' });
    expect(running(e)).toBe(true);
    damage(e, 6, room.time, ev, { flinch: 0.3, src: 'arrow', heavy: true });
    expect([e.attack, e.act, e.actDur]).toEqual([null, 'flinch', RUNNER.trip]);
    expect(damage(e, 20, room.time, ev, { src: 'arrow' })).toBe(true);
  });

  it('a longbow drawn full from where he stands drops him at level 1', () => {
    expect(WEAPONS.longbow.heavy.dmg * 1.15).toBeGreaterThan(RUNNER.hp);
  });

  it('a raised shield from the front takes most of it and is shoved back; from behind it is no help', () => {
    const took = (fy: number) => {
      const { room, h, e } = yard();
      Object.assign(h, { weapon: 'sword' });
      room.setIntent('me', { ...NO_INTENT, ay: fy, block: true, blockSeq: 1 });
      run(room, 9, () => !!e.attack?.hit?.length || (!!e.ranAt && !e.attack));
      const y = h.y;
      run(room, 0.4);
      return { lost: h.maxHp - h.hp, back: h.y - y };
    };
    const front = took(-1);
    expect(front.lost).toBe(Math.round(RUNNER.spec.dmg * GUARD.striped.through.WARRIOR!));
    expect(front.back).toBeGreaterThan(0.5);
    expect(took(1).lost).toBe(RUNNER.spec.dmg);
  });
});

describe('fair', () => {
  it('one at a time at one hero; with two heroes, each may have one', () => {
    const three = [foe('runner', 46, 34.5), foe('runner', 54, 34.5)];
    const one = yard({}, three);
    let most = 0;
    run(one.room, 20, () => ((most = Math.max(most, one.room.enemies.filter(spearDown).length)), false));
    expect(most).toBe(1);
    expect(one.room.enemies.filter((e) => e.ranAt).length).toBeGreaterThan(1);
    const two = openField([foe('runner', 30, 34.5), foe('runner', 70, 34.5, 2)], [['a', 30, 60], ['b', 70, 60]]);
    run(two.room, 1);
    expect(new Set(two.room.enemies.filter(spearDown).map((e) => e.attack!.aimed))).toEqual(new Set(['a', 'b']));
  });

  it('he never begins with something between them, and never anywhere but the valley', () => {
    const { room, e } = yard({ rounds: Array.from({ length: 12 }, (_, i) => ({ kind: 'rock', x: 46 + i * 0.7, y: 48, r: 0.6 }) as never) });
    run(room, 2);
    expect(spearDown(e)).toBe(false);
    const f = field([foe('runner', 15, 2)], [['me', 15, 21]]);
    run(f.room, 6, () => spearDown(f.room.enemies[0]));
    expect(f.room.enemies[0].ranAt).toBeUndefined();
  });

  it('he begins only from where a phone held upright shows him: not from the side, nor from behind', () => {
    for (const [x, y] of [[74, 58], [50, 84]]) {
      const { room } = openField([foe('runner', x, y)]);
      Object.assign(room.enemies[0], { alert: true });
      expect(run(room, 4, () => spearDown(room.enemies[0])).some((e) => e.k === 'windup' && e.kind === 'charge')).toBe(false);
    }
  });

  it('a friend of his in the way who is not busy with a hero steps out of it', () => {
    const { room, h, e } = yard({}, [foe('fodder', 50.2, 44)]), o = room.enemies[1];
    run(room, 9, () => !!e.attack?.hit?.length || e.act === 'stunned');
    expect(e.attack?.hit).toEqual(['me']);
    expect(o.hp).toBe(o.maxHp);
    void h;
  });

  it('there is time to see the line fixed and walk out of it, however slow the hero', () => {
    const slowest = Math.min(...Object.values(WEAPONS).map((w) => w.speed ?? 1)) * HERO.speed;
    expect((RUNNER.lock - 1) / RUNNER.top).toBeGreaterThan(0.3 + (RUNNER.spec.radius! + HERO.radius) / slowest);
  });
});
