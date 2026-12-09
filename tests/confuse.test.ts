// Blind is confusion (docs/design/teeth.md items 12 and 14): a blinded goblin or boss fights on, wildly, at
// whatever is nearest, its floor true to where the blow lands; never a stun, and never chained for good.
import { describe, expect, it } from 'vitest';
import { BLIND, TICK } from '../src/shared/tuning';
import { ArenaRoom } from '../src/sim/room';
import { newEnemy } from '../src/sim/enemies';
import { attackCovers } from '../src/sim/combat';
import { blind, WILD } from '../src/sim/confuse';
import type { EnemyAttack, FightEvent, Hero } from '../src/sim/types';
import { barn, place, run, wake } from './bossarena';

/** Two goblins side by side, the only hero far off. */
function pair() {
  const room = new ArenaRoom(1, { scrappers: false, props: false });
  const h = room.join('me');
  Object.assign(h, { x: 2, y: 2 });
  const mk = (id: number, x: number) => Object.assign(newEnemy(id, 'scrapper', x, 8), { hp: 400, maxHp: 400, alert: true, cooldown: 0, respawns: false, fx: 1, fy: 0 });
  const a = mk(10, 12), b = mk(11, 13);
  b.cooldown = 99;
  room.enemies.push(a, b);
  return { room, h, a, b };
}

describe('blind is confusion', () => {
  it('a blinded goblin lashes out at the goblin beside it, and its floor shows where the blow lands', () => {
    const { room, a, b } = pair();
    blind(a, 'me', room.time, []);
    let shown: Pick<EnemyAttack, 'dx' | 'dy' | 'cx' | 'cy'> | null = null, landed = false, covered = false;
    for (let k = 0; k < 160 && !landed; k++) {
      const before = b.hp, under = !!a.attack && attackCovers(a.attack, b as unknown as Hero);
      room.step();
      const at = a.attack;
      if (at && at.aimed === WILD && !shown) shown = { dx: at.dx, dy: at.dy, cx: at.cx, cy: at.cy };
      if (b.hp < before && at) {
        landed = true;
        covered = under;
        expect({ dx: at.dx, dy: at.dy, cx: at.cx, cy: at.cy }).toEqual(shown);
      }
    }
    expect(shown).toBeTruthy();
    expect(landed).toBe(true);
    expect(covered).toBe(true);
    expect(room.heroes[0].hp).toBe(room.heroes[0].maxHp);
  });

  it('nobody near: it gropes about and swings at nothing', () => {
    const { room, a, b } = pair();
    Object.assign(b, { x: 30, y: 20 });
    blind(a, 'me', room.time, []);
    let swung = false;
    while (room.time < a.blindUntil! - TICK) (room.step(), (swung ||= !!a.attack));
    expect(swung).toBe(false);
  });

  it('a blow already wound up carries on (blind is not a stun)', () => {
    const e = Object.assign(newEnemy(1, 'scrapper', 5, 5), { act: 'attack', attack: { kind: 'stab' } as EnemyAttack });
    blind(e, 'me', 10, []);
    expect(e.act).toBe('attack');
    expect(e.attack).toBeTruthy();
    expect(e.blindUntil).toBeCloseTo(10 + BLIND.time);
  });

  it('a second blind before the first has run out and rested is shrugged off', () => {
    const e = newEnemy(1, 'scrapper', 5, 5), ev: FightEvent[] = [];
    blind(e, 'me', 10, ev);
    blind(e, 'you', 11, ev);
    expect(e.blindUntil).toBeCloseTo(10 + BLIND.time);
    expect(ev.map((x) => x.k)).toEqual(['blinded', 'shrug']);
    blind(e, 'me', 10 + BLIND.time + BLIND.rest - 0.1, ev);
    expect(ev.filter((x) => x.k === 'blinded').length).toBe(1);
    blind(e, 'me', 10 + BLIND.time + BLIND.rest + 0.1, ev);
    expect(ev.filter((x) => x.k === 'blinded').length).toBe(2);
  });

  it('a blinded Doorkeeper is not stunned: it keeps throwing blows, aimed wild', () => {
    const b = barn(['sword'], [[3, 12]]);
    wake(b);
    const e = b.hasp, me = b.heroes[0];
    me.hp = me.maxHp = 9999;
    place(b.latch, 7, 6, 0, 1);
    place(e, 8.2, 6, -1, 0);
    blind(e, 'me', b.room.time, []);
    expect(e.blindUntil! - b.room.time).toBeCloseTo(BLIND.boss);
    expect(e.holdUntil ?? -9).toBeLessThan(b.room.time);
    let wild = 0, stunned = false;
    while (b.room.time < e.blindUntil! - TICK) {
      run(b, TICK);
      if (e.attack?.aimed === WILD) wild++;
      stunned ||= e.act === 'stunned';
    }
    expect(stunned).toBe(false);
    expect(wild).toBeGreaterThan(0);
  });
});
