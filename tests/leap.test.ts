/**
 * The Warrior's LEAP (sim/leap.ts, sim/leapspot.ts; numbers: shared/skillkit.ts LEAP): lands where the press aimed,
 * held to 1.5..5 tiles, stopped short by a wall, knocks small goblins flat and staggers big ones, untouchable in
 * the air, then its wait.
 */
import { describe, expect, it } from 'vitest';
import { ARENA, type GameMap } from '../src/shared/arena';
import { WARRIOR_LEAP, RELICS, TICK } from '../src/shared/tuning';
import { hitHero } from '../src/sim/combat';
import { newEnemy } from '../src/sim/enemies';
import { ArenaRoom } from '../src/sim/room';
import { NO_INTENT, type EnemyAttack, type FightEvent, type Intent } from '../src/sim/types';
import { noSpread } from './nospread';

noSpread();

const open: GameMap = { ...ARENA, name: 'OPEN', rounds: [], braziers: [], blocks: [], hero: { x: 3, y: 8 }, exit: null } as GameMap;
const walled: GameMap = { ...open, name: 'WALLED', blocks: [{ x: 10, y: 0, w: 0.35, h: 16, kind: 'fence' }] } as GameMap;

/** A Warrior with the leap in hand at (x, 8) facing east, in a room with no one else. */
function scene(map: GameMap, x = 3) {
  const room = new ArenaRoom(1, { map, foes: [], props: false });
  const h = room.join('me');
  Object.assign(h, { x, y: 8, fx: 1, fy: 0, relics: ['horn'], relic: 'horn', stamina: 100 });
  return { room, h };
}
const press = (room: ArenaRoom, o: Partial<Intent> = {}) => room.setIntent('me', { ...NO_INTENT, relicSeq: 1, ...o });
function run(room: ArenaRoom, s: number, ev: FightEvent[] = []): FightEvent[] {
  for (let i = 0; i < Math.round(s / TICK); i++) room.step(), ev.push(...room.events);
  return ev;
}
const SETTLED = WARRIOR_LEAP.windup + WARRIOR_LEAP.air + 0.2;

describe('the leap', () => {
  it('lands on the spot the press aimed at, and is the leap, not the war cry', () => {
    const { room, h } = scene(open);
    expect(RELICS.horn.short).toBe('LEAP');
    press(room, { sax: 3, say: -1 });
    const ev = run(room, SETTLED);
    expect(h.x).toBeCloseTo(6, 1);
    expect(h.y).toBeCloseTo(7, 1);
    expect(h.leap).toBeUndefined();
    expect(h.act).toBe('idle');
    expect(ev.some((e) => e.k === 'leapup')).toBe(true);
    expect(ev.some((e) => e.k === 'leapdown')).toBe(true);
  });

  it('with no aim it goes to the goblin faced, else ahead; the pointer aims it too', () => {
    const a = scene(open);
    press(a.room);
    run(a.room, SETTLED);
    expect(a.h.x).toBeCloseTo(3 + WARRIOR_LEAP.fallback, 1);
    const b = scene(open);
    press(b.room, { ax: 0, ay: 3 });
    run(b.room, SETTLED);
    expect(b.h.y).toBeCloseTo(11, 1);
  });

  it('is held to 5 tiles at most and 1.5 at least', () => {
    const far = scene(open);
    press(far.room, { sax: 9, say: 0 });
    run(far.room, SETTLED);
    expect(far.h.x).toBeCloseTo(3 + WARRIOR_LEAP.max, 1);
    const near = scene(open);
    press(near.room, { sax: 0.3, say: 0 });
    run(near.room, SETTLED);
    expect(near.h.x).toBeCloseTo(3 + WARRIOR_LEAP.min, 1);
  });

  it('shows the landing spot to everyone the moment it goes, and the height while up', () => {
    const { room, h } = scene(open);
    press(room, { sax: 4, say: 0 });
    run(room, WARRIOR_LEAP.windup + WARRIOR_LEAP.air / 2);
    expect(h.leap).toBeDefined();
    expect(h.leap!.x1).toBeCloseTo(7, 1);
    expect(h.leap!.air).toBeGreaterThan(0.8);
    expect(h.x).toBeGreaterThan(3.5);
    expect(h.x).toBeLessThan(6.5);
  });

  it('stops short at a wall, never landing in it', () => {
    const { room, h } = scene(walled, 7);
    press(room, { sax: 5, say: 0 });
    run(room, SETTLED);
    expect(h.x).toBeGreaterThan(7.5);
    expect(h.x).toBeLessThan(10);
  });

  it('knocks small goblins flat and staggers big ones', () => {
    const room = new ArenaRoom(1, { map: open, foes: [], props: true });
    const h = room.join('me');
    Object.assign(h, { x: 3, y: 8, fx: 1, fy: 0, relics: ['horn'], relic: 'horn' });
    const small = Object.assign(newEnemy(1, 'scrapper', 6.8, 8), { hp: 500, maxHp: 500, cooldown: 99, alert: false, respawns: false });
    const big = Object.assign(newEnemy(2, 'butcher', 6, 9.6), { hp: 500, maxHp: 500, cooldown: 99, alert: false, respawns: false });
    const out = Object.assign(newEnemy(3, 'scrapper', 13, 2), { hp: 500, maxHp: 500, cooldown: 99, alert: false, respawns: false });
    room.enemies.push(small, big, out);
    press(room, { sax: 3, say: 0 });
    run(room, SETTLED);
    expect(small.act).toBe('stunned');
    expect(small.hp).toBeLessThan(500);
    expect(big.act).toBe('flinch');
    expect(big.hp).toBeLessThan(500);
    expect(out.hp).toBe(500);
    expect(out.act).not.toBe('stunned');
  });

  it('nothing can touch the Warrior in the air, and a blow after landing does', () => {
    const { room, h } = scene(open);
    const e = Object.assign(newEnemy(1, 'butcher', 5, 8), { cooldown: 99, alert: true });
    room.enemies.push(e);
    const blow = (): EnemyAttack => ({ kind: 'cleave', t: 1, windup: 1, active: 0.1, recover: 1, dmg: 20, knock: 4, unblockable: true, dx: 1, dy: 0, ox: e.x, oy: e.y, range: 3, arc: 360, cx: h.x, cy: h.y } as EnemyAttack);
    press(room, { sax: 3, say: 0 });
    run(room, WARRIOR_LEAP.windup + WARRIOR_LEAP.air / 2);
    expect(h.leap).toBeDefined();
    const hp = h.hp, ev: FightEvent[] = [];
    hitHero(e, blow(), h, room.time, ev);
    expect(h.hp).toBe(hp);
    run(room, WARRIOR_LEAP.air);
    expect(h.leap).toBeUndefined();
    hitHero(e, blow(), h, room.time, ev);
    expect(h.hp).toBeLessThan(hp);
  });

  it('then waits its cooldown', () => {
    const { room, h } = scene(open);
    press(room, { sax: 3, say: 0 });
    run(room, SETTLED);
    expect(h.relicReady.horn).toBeGreaterThan(room.time + 10);
    // A second press at once does nothing.
    const x = h.x;
    press(room, { sax: 3, say: 0, relicSeq: 2 });
    run(room, SETTLED);
    expect(h.x).toBeCloseTo(x, 1);
  });
});
