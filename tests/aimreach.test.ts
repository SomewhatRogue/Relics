/** The ring never lies (client/aimreach.ts): every kit in every element strikes a standing foe just inside the reach the mark goes by, in the valley, and falls short just outside it. */
import { describe, expect, it } from 'vitest';
import { armsOf, readsAt } from '../src/client/aimreach';
import { ArenaRoom } from '../src/sim/room';
import { TICK, WEAPONS, WEAPON_ORDER } from '../src/shared/tuning';
import { NO_INTENT, type Hero, type Intent } from '../src/sim/types';
import { FIELD } from './foeyard';

/** (Let go past the white flash: a perfect one may reach further than the ring says, never less.) One foe standing `d` tiles north of a hero with `kit`; press or draw once: was it hit? */
function strikes(kit: Hero['weapon'], el: string, hold: boolean, d: number): boolean {
  const map = { ...FIELD(), w: 20, h: 60, hero: { x: 10, y: 50 }, vale: { things: [], roads: [], fields: [], skirt: 0 } } as unknown as ReturnType<typeof FIELD>;
  const room = new ArenaRoom(5, { map, foes: [{ kind: 'scrapper', x: 10, y: 50 - d }] as never, furniture: [] }), h = room.join('me'), e = room.enemies[0], w = WEAPONS[kit];
  Object.assign(h, { x: 10, y: 50, fx: 0, fy: -1, weapon: kit, safeT: 0, stamina: 100 });
  h.augments.channel = el as never;
  const i: Intent = { ...NO_INTENT, ax: 0, ay: -d };
  const held = hold ? (w.draw ?? 0.9) + 0.6 : 0;
  for (let t = 0; t < held + 2.5; t += TICK) {
    Object.assign(e, { x: 10, y: 50 - d, act: 'idle', attack: null, alert: false, cooldown: 9, hp: 900, maxHp: 900, kvx: 0, kvy: 0 });
    if (t === 0) i.attackSeq++;
    i.attack = hold && t < held;
    room.setIntent('me', { ...i });
    room.step();
    if (e.hp < 900 || e.frozenUntil > room.time) return true;
  }
  return false;
}
const ELS = ['fire', 'frost', 'storm'];
const cases = WEAPON_ORDER.flatMap((k) => (WEAPONS[k].cls === 'MAGE' ? ELS : ['']).flatMap((el) => [false, true].map((hold) => ({ k, el, hold }))));

describe('the reach the mark goes by', () => {
  it.each(cases)('$k $el hold $hold', ({ k, el, hold }) => {
    const map = { vale: {} } as never, h = Object.assign(new ArenaRoom(1).join('me'), { weapon: k });
    h.augments.channel = el as never;
    const a = armsOf(map, h), w = hold ? a.hold : a.tap, r = 0.34;
    expect(strikes(k, el, hold, w.reach + r - 0.25), `inside, ${(w.reach + r).toFixed(1)}`).toBe(true);
    expect(strikes(k, el, hold, w.reach + r + 0.9), `outside, ${(w.reach + r).toFixed(1)}`).toBe(false);
  });
  it('says too far, in reach and too close where a longbow is each, and does not flicker on the line', () => {
    const h = Object.assign(new ArenaRoom(1).join('me'), { weapon: 'longbow' as const }), a = armsOf({ vale: {} } as never, h);
    expect([3, 12, 25, 29].map((d) => readsAt(a, d, 0.34, false))).toEqual(['close', 'in', 'in', 'far']);
    const edge = a.hold.reach + 0.34;
    expect(readsAt(a, edge + 0.1, 0.34, false, 'in')).toBe('in');
    expect(readsAt(a, edge - 0.1, 0.34, false, 'far')).toBe('far');
  });
});

describe('a Rogue nobody can see', () => {
  it('is told what a tap would reach, not the blow they are not holding', () => {
    const h = new ArenaRoom(5, { foes: [] } as never).join('me');
    h.weapon = 'daggers';
    const a = armsOf({ vale: { things: [] } } as never, h);
    expect([a.main, readsAt(a, 4, 0.34, false), readsAt(a, 4, 0.34, false, undefined, true), readsAt(a, 1.5, 0.34, false, undefined, true), readsAt(a, 4, 0.34, true, undefined, true)]).toEqual(['hold', 'in', 'far', 'in', 'in']);
  });
});
