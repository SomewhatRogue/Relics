// A raised shield stops an arrow for whoever stands behind it (sim/behindshield.ts).
import { describe, expect, it } from 'vitest';
import { TICK } from '../src/shared/tuning';
import { NO_INTENT } from '../src/sim/types';
import { foe, openField } from './valeyard';

/** Three bow goblins ten tiles off shoot at the friend for 20 seconds; what each lost. */
function shot(weapon: string, up: boolean, aside = 0, facing = -1) {
  const f = openField([foe('archer', 48, 50), foe('archer', 50, 50), foe('archer', 52, 50)], [['a', 50, 60], ['b', 50 + aside, 61.2]]), [a, b] = f.hs, room = f.room;
  Object.assign(a, { weapon, hp: 9999, maxHp: 9999 }), Object.assign(b, { weapon: 'longbow', hp: 9999, maxHp: 9999 });
  for (let t = 0; t < 20; t += TICK) {
    room.setIntent('a', { ...NO_INTENT, block: up });
    Object.assign(a, { stamina: 100, x: 50, y: 60, fx: 0, fy: facing }), Object.assign(b, { x: 50 + aside, y: 61.2 });
    for (const e of room.enemies) Object.assign(e, { tauntBy: 'b', tauntUntil: 1e9, y: 50 });
    room.step();
  }
  return { front: 9999 - a.hp, friend: 9999 - b.hp };
}

describe('an arrow and a raised shield', () => {
  it('goes no further than the shield, whoever it was meant for', () => {
    const down = shot('sword', false);
    expect(down.friend).toBeGreaterThan(100);
    for (const w of ['sword', 'spear']) expect(shot(w, true), w).toEqual({ front: 0, friend: 0 });
  });
  it('goes by when the friend stands out to one side, or the weapon has no shield', () => {
    expect(shot('sword', true, 2.5).friend).toBeGreaterThan(100);
    expect(shot('greatsword', true).friend).toBeGreaterThan(100);
  });
});
