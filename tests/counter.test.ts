/**
 * The Warrior's COUNTER stance (sim/counter.ts; numbers: shared/skillkit.ts COUNTER; id 'stamp'): the first blow from the
 * front half is caught (a striped one and an arrow too), the attacker staggers and is hit back, a blow from behind lands
 * as normal, nothing caught leaves the hero stuck a beat, no walking in the stance, then its wait.
 */
import { describe, expect, it } from 'vitest';
import { ARENA, type GameMap } from '../src/shared/arena';
import { COUNTER, RELICS, TICK } from '../src/shared/tuning';
import { hitHero } from '../src/sim/combat';
import { newEnemy } from '../src/sim/enemies';
import { ArenaRoom } from '../src/sim/room';
import { NO_INTENT, type EnemyAttack, type FightEvent, type Intent } from '../src/sim/types';
import { noSpread } from './nospread';

noSpread();

const open: GameMap = { ...ARENA, name: 'OPEN', rounds: [], braziers: [], blocks: [], hero: { x: 3, y: 8 }, exit: null } as GameMap;

/** A Warrior with the counter stance in hand at (6, 8) facing east, in a room with no one else. */
function scene(weapon = 'sword') {
  const room = new ArenaRoom(1, { map: open, foes: [], props: false });
  const h = room.join('me');
  Object.assign(h, { x: 6, y: 8, fx: 1, fy: 0, relics: ['stamp'], relic: 'stamp', stamina: 100, weapon });
  return { room, h };
}
const goblin = (room: ArenaRoom, x: number, y: number, kind: 'scrapper' | 'butcher' = 'scrapper') => {
  const e = Object.assign(newEnemy(room.enemies.length + 1, kind, x, y), { hp: 500, maxHp: 500, cooldown: 99, alert: false, respawns: false });
  room.enemies.push(e);
  return e;
};
const press = (room: ArenaRoom, o: Partial<Intent> = {}) => room.setIntent('me', { ...NO_INTENT, relicSeq: 1, ...o });
function run(room: ArenaRoom, s: number, ev: FightEvent[] = []): FightEvent[] {
  for (let i = 0; i < Math.round(s / TICK); i++) room.step(), ev.push(...room.events);
  return ev;
}
const blow = (e: { x: number; y: number }, h: { x: number; y: number }, o: Partial<EnemyAttack> = {}): EnemyAttack =>
  ({ kind: 'swing', t: 1, windup: 0.5, active: 0.1, recover: 1, dmg: 20, knock: 4, dx: Math.sign(h.x - e.x), dy: 0, ox: e.x, oy: e.y, range: 3, arc: 90, cx: h.x, cy: h.y, ...o }) as EnemyAttack;
/** In the stance, the hold begun. */
function planted(weapon = 'sword') {
  const s = scene(weapon);
  press(s.room);
  run(s.room, COUNTER.windup + 0.1);
  expect(s.h.stance).toBeDefined();
  return s;
}

describe('the counter stance', () => {
  it('is the counter, in the stamp\'s place', () => {
    expect(RELICS.stamp.short).toBe('COUNTER');
  });

  it('catches a front blow: no damage, the attacker staggers and is hit back, then the stance is over', () => {
    const { room, h } = planted();
    const e = goblin(room, 7.4, 8);
    const hp = h.hp, ev: FightEvent[] = [];
    hitHero(e, blow(e, h), h, room.time, ev);
    expect(h.hp).toBe(hp);
    expect(ev.some((x) => x.k === 'countercatch')).toBe(true);
    expect(ev.some((x) => x.k === 'counteranswer')).toBe(true);
    expect(e.act).toBe('stunned');
    expect(h.stance).toBeUndefined();
    expect(h.act).toBe('attack');
    expect(h.counter).toBe(true);
    run(room, 1, ev);
    expect(e.hp).toBeLessThan(500);
    expect(e.x).toBeGreaterThan(7.4);
  });

  it('works for the greatsword too', () => {
    const { room, h } = planted('greatsword');
    const e = goblin(room, 7.4, 8);
    hitHero(e, blow(e, h), h, room.time, []);
    expect(e.act).toBe('stunned');
    run(room, 1.5);
    expect(e.hp).toBeLessThan(500);
  });

  it('catches a striped blow from the front too', () => {
    const { room, h } = planted();
    const e = goblin(room, 7.4, 8, 'butcher');
    const hp = h.hp;
    hitHero(e, blow(e, h, { unblockable: true, arc: 360 }), h, room.time, []);
    expect(h.hp).toBe(hp);
    expect(h.stance).toBeUndefined();
  });

  it('catches an arrow from the front: no damage, the archer far off is not touched', () => {
    const { room, h } = planted();
    const e = goblin(room, 12, 8);
    const hp = h.hp, ev: FightEvent[] = [];
    hitHero(e, blow(e, h, { kind: 'shot', range: 10, arc: 6 }), h, room.time, ev);
    expect(h.hp).toBe(hp);
    expect(ev.some((x) => x.k === 'countercatch')).toBe(true);
    expect(e.act).not.toBe('stunned');
    expect(h.stance).toBeUndefined();
  });

  it('does not catch a blow from behind', () => {
    const { room, h } = planted();
    const e = goblin(room, 4.6, 8);
    const hp = h.hp, ev: FightEvent[] = [];
    hitHero(e, blow(e, h), h, room.time, ev);
    expect(h.hp).toBeLessThan(hp);
    expect(ev.some((x) => x.k === 'countercatch')).toBe(false);
    expect(h.stance).toBeDefined();
  });

  it('catches only the first blow', () => {
    const { room, h } = planted();
    const e = goblin(room, 7.4, 8), f = goblin(room, 7.4, 8.6);
    hitHero(e, blow(e, h), h, room.time, []);
    const hp = h.hp;
    run(room, 0.05);
    hitHero(f, blow(f, h), h, room.time, []);
    expect(h.hp).toBeLessThan(hp);
  });

  it('catching nothing leaves the hero stuck 0.4 s more, then free', () => {
    const { room, h } = scene();
    press(room);
    run(room, COUNTER.windup + COUNTER.hold - 0.1);
    expect(h.stance).toBeDefined();
    run(room, 0.2);
    // Past the hold: the shield no longer catches, but the hero is still stuck.
    const e = goblin(room, 7.4, 8), hp = h.hp;
    expect(h.act).toBe('bash');
    hitHero(e, blow(e, h), h, room.time, []);
    expect(h.hp).toBeLessThan(hp);
    run(room, COUNTER.open - 0.05);
    expect(h.act).not.toBe('idle');
    run(room, 0.2);
    expect(h.act).toBe('idle');
    expect(h.stance).toBeUndefined();
  });

  it("can't walk in the stance, and keeps its facing", () => {
    const { room, h } = scene();
    press(room);
    run(room, COUNTER.windup + 0.1);
    const x = h.x, y = h.y;
    room.setIntent('me', { ...NO_INTENT, relicSeq: 1, mx: 0, my: -1 });
    run(room, 0.8);
    expect([h.x, h.y]).toEqual([x, y]);
    expect(h.fx).toBe(1);
  });

  it('then waits its cooldown', () => {
    const { room, h } = scene();
    press(room);
    run(room, COUNTER.windup + COUNTER.hold + COUNTER.open + 0.2);
    expect(h.act).toBe('idle');
    room.setIntent('me', { ...NO_INTENT, relicSeq: 2 });
    run(room, 1);
    expect(h.stance).toBeUndefined();
  });
});
