// THE HORN BLOWER (sim/valehorn.ts, valecamp.ts; numbers: shared/vale/foes.ts BLOWER): docs/design/far-and-near.md, 2.
import { describe, expect, it } from 'vitest';
import { HERO } from '../src/shared/tuning';
import { BLOWER, RUNNER } from '../src/shared/vale/foes';
import { carries } from '../src/client/openfoesounds';
import { damage, isDead } from '../src/sim/damage';
import { calling } from '../src/sim/hornstate';
import { NO_INTENT } from '../src/sim/types';
import { run } from './foeyard';
import { foe, openField } from './valeyard';

const far = (a: { x: number; y: number }, b: { x: number; y: number }) => Math.hypot(a.x - b.x, a.y - b.y);
/** A blower 24 tiles north of a hero, a camp asleep 45 tiles beyond it and another further off still. */
function yard(o: Parameters<typeof openField>[2] = {}) {
  const f = openField([foe('blower', 50, 76), foe('fodder', 48, 30, 2), foe('archer', 51, 31, 2), foe('fodder', 90, 8, 3)], [['me', 50, 100]], o), at = (p: number) => f.room.allEnemies.filter((e) => e.pack === p);
  Object.assign(f.h, { hp: 9999, maxHp: 9999 });
  return { ...f, e: f.room.enemies[0], camp: at(2), other: at(3) };
}

describe('the horn', () => {
  it('goes up for two seconds, him standing; blown, the nearest camp asleep gets up and comes, and only that one', () => {
    const { room, h, e, camp, other } = yard();
    expect(camp.every((o) => o.alert === false)).toBe(true);
    const ev = run(room, 12, () => calling(e, room.time));
    expect(ev.some((x) => x.k === 'horn')).toBe(true);
    const at = { x: e.x, y: e.y }, t0 = room.time;
    const blown = run(room, 4, () => !!e.call!.blown);
    expect(room.time - t0).toBeCloseTo(BLOWER.lift, 1);
    expect(far(e, at)).toBeLessThan(0.05);
    expect(blown.some((x) => x.k === 'called')).toBe(true);
    expect(camp.every((o) => o.called)).toBe(true);
    run(room, 30, () => camp.every((o) => o.alert === true));
    for (const o of camp) expect(far(o, h)).toBeLessThan(BLOWER.arrive + 6);
    expect(room.allEnemies.length).toBe(4);
    expect(other.every((o) => o.alert === false && !o.called)).toBe(true);
  });

  it('any hit stops it, however light, and he waits before he tries again', () => {
    const { room, e, camp } = yard();
    run(room, 12, () => calling(e, room.time));
    run(room, BLOWER.lift - 0.2);
    damage(e, 1, room.time, [], { src: 'arrow' });
    const ev = run(room, BLOWER.again - 2);
    expect(ev.some((x) => x.k === 'horncut')).toBe(true);
    expect(ev.some((x) => x.k === 'horn')).toBe(false);
    expect(camp.every((o) => o.alert === false && !o.called)).toBe(true);
    expect(run(room, 8).some((x) => x.k === 'horn')).toBe(true);
  });

  it('with no camp left within its hearing he puts it away and comes in with the rest', () => {
    const { room, h, e } = openField([foe('blower', 50, 76)], [['me', 50, 100]]) as never as ReturnType<typeof yard>, b = e ?? room.enemies[0];
    Object.assign(h, { hp: 9999, maxHp: 9999 });
    const ev = run(room, 25);
    expect(ev.some((x) => x.k === 'horn')).toBe(false);
    expect(far(b, h)).toBeLessThan(4);
  });
});

describe('heard', () => {
  it('from where he stands, further than any fight, and so is a runner lowering his spear; nothing else is', () => {
    expect(carries({ k: 'horn', x: 0, y: 0 })).toBeGreaterThan(BLOWER.far);
    expect(carries({ k: 'windup', kind: 'charge', x: 0, y: 0 })).toBeGreaterThan(RUNNER.from);
    expect(carries({ k: 'windup', kind: 'stab', x: 0, y: 0 })).toBe(0);
  });
});

describe('where he stands', () => {
  it('he keeps his distance, and makes for a rise if there is one', () => {
    const { room, h, e } = yard({ hills: [{ x: 56, y: 74, r: 9, h: 3.8 }] });
    run(room, BLOWER.first + 2);
    expect(far(e, { x: 56, y: 74 })).toBeLessThan(5);
    expect(far(e, h)).toBeGreaterThan(BLOWER.keep);
  });

  it('he runs from whoever comes near and does not lift it, and a hero is quicker than he is', () => {
    const { room, h, e } = yard();
    room.setIntent('me', { ...NO_INTENT, my: -1 });
    run(room, 3);
    const ev = run(room, 24, () => (room.setIntent('me', { ...NO_INTENT, mx: e.x - h.x, my: e.y - h.y }), far(e, h) < 1.5));
    expect(far(e, h)).toBeLessThan(1.6);
    expect(ev.some((x) => x.k === 'horn')).toBe(false);
    expect(BLOWER.pace).toBeLessThan(HERO.speed * 0.85);
  });

  it('is not the Hornblower the old maps have: at half his health nobody appears beside you', () => {
    const { room, e } = yard();
    run(room, 1);
    e.hp = e.maxHp * 0.4;
    run(room, 8);
    expect(room.allEnemies.length).toBe(4);
  });
});

describe('the camp on its way', () => {
  it('comes round what is in the way, together', () => {
    const { room, camp } = yard({ rounds: Array.from({ length: 30 }, (_, i) => ({ kind: 'rock', x: 36 + i * 0.9, y: 45, r: 0.7 }) as never) });
    run(room, 45, () => camp.every((o) => o.alert === true));
    expect(camp.every((o) => o.alert === true && !isDead(o))).toBe(true);
    expect(far(camp[0], camp[1])).toBeLessThan(6);
  });
});
