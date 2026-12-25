/** A Rogue UNSEEN (sim/unseen.ts, shared/skillkit.ts UNSEEN) out of the valley's cover (shared/vale/cover.ts). */
import { describe, expect, it } from 'vitest';
import type { Field, Thing } from '../src/shared/vale/things';
import { STEALTH, TICK, UNSEEN, VANISH, type WeaponId } from '../src/shared/tuning';
import { coverAt, longGrassIn } from '../src/shared/vale/cover';
import { vanished } from '../src/sim/rogue';
import { hitEnemy } from '../src/sim/combat';
import { newBoss } from '../src/sim/bosskit';
import { NO_INTENT, type FightEvent, type Intent } from '../src/sim/types';
import { foe, openField } from './valeyard';

const CORN: Field = { x: 40, y: 50, w: 20, h: 20, mat: 'crop' };
/** A Rogue in a field of corn (40 to 60 by 50 to 70), and goblins that see them unless told otherwise. */
function field(foes: [number, number][] = [], heroes: [string, number, number][] = [['me', 50, 60]], weapon: WeaponId = 'daggers', things: Thing[] = []) {
  const f = openField(foes.map(([x, y]) => foe('fodder', x, y, 1, { awake: true })), heroes);
  f.room.map.vale!.fields.push(CORN), f.room.map.vale!.things.push(...things);
  for (const h of f.hs) Object.assign(h, { weapon, hp: 500, maxHp: 500, noHound: true });
  const evs: FightEvent[] = [], step = (secs: number, i: Partial<Intent> = {}, who = 'me') => {
    for (let t = 0; t < secs - 1e-6; t += TICK) f.room.setIntent(who, { ...NO_INTENT, ...i }), f.room.step(), evs.push(...f.room.events);
  };
  return { ...f, evs, step, es: f.room.allEnemies };
}

describe('what is cover', () => {
  const v = { things: [{ k: 'bush', x: 20, y: 20, s: 1 }, { k: 'bush', x: 30, y: 20, s: 0.6 }] as Thing[], roads: [{ half: 1, pts: [{ x: 40, y: 60 }, { x: 60, y: 60 }] }], fields: [CORN, { x: 70, y: 50, w: 10, h: 10, mat: 'stubble' as const }], skirt: 8 };
  it('standing corn, but not its edge, a way trodden through it, or what is cut', () => {
    expect(coverAt({ vale: v }, 45, 55)).toBe('corn');
    expect(coverAt({ vale: v }, 40.1, 55)).toBeNull();
    expect(coverAt({ vale: v }, 45, 60.4)).toBeNull();
    expect(coverAt({ vale: v }, 75, 55)).toBeNull();
  });
  it('a big bush, not a small one; nothing on the old maps', () => {
    expect(coverAt({ vale: v }, 20.5, 20.3)).toBe('bush');
    expect(coverAt({ vale: v }, 23, 20)).toBeNull();
    expect(coverAt({ vale: v }, 30, 20)).toBeNull();
    expect(coverAt({}, 45, 55)).toBeNull();
  });
  it('long grass here and there, never on a road, a field or against a trunk', () => {
    const open = { things: [], roads: [], fields: [], skirt: 8 };
    let n = 0, at: [number, number] | null = null;
    for (let y = 0; y < 300; y += 2) for (let x = 0; x < 300; x += 2) if (coverAt({ vale: open }, x, y) === 'grass') n++, (at ??= [x, y]);
    expect(n / 22500).toBeGreaterThan(0.01);
    expect(n / 22500).toBeLessThan(0.1);
    const [x, y] = at!;
    expect(longGrassIn({ ...open, roads: [{ half: 1, pts: [{ x: x - 5, y }, { x: x + 5, y }] }] }, x, y)).toBeLessThan(0);
    expect(longGrassIn({ ...open, things: [{ k: 'oak', x: x + 1, y }] }, x, y)).toBeLessThan(0);
  });
});

describe('going unseen', () => {
  it('two seconds in the corn, standing or walking, with any weapon; and it lasts out of it, with no end', () => {
    for (const w of ['daggers', 'rapier', 'poisoner'] as const) {
      const f = field([], undefined, w);
      f.step(UNSEEN.wait - 0.1, { mx: 0.3 });
      expect(f.h.unseen).toBeFalsy();
      f.step(0.2, { mx: 0.3 });
      expect(f.h.unseen).toBe(true);
      f.step(4, { my: 1 });
      expect(f.h.y).toBeGreaterThan(71);
      f.step(30);
      expect(vanished(f.h, f.room.time)).toBe(true);
      expect(f.evs.filter((e) => e.k === 'unseen')).toHaveLength(1);
    }
  });
  it('nobody but a Rogue, and out of the corn before it is up starts it again', () => {
    const w = field([], undefined, 'sword');
    w.step(4);
    expect(w.h.unseen).toBeFalsy();
    const f = field([], [['me', 50, 69]]);
    f.step(1.5), f.step(0.6, { my: 1 });
    expect(f.h.coverAt ?? null).toBeNull();
    f.step(0.6, { my: -1 }), f.step(1);
    expect(f.h.unseen).toBeFalsy();
    f.step(1.2);
    expect(f.h.unseen).toBe(true);
  });
  it('a swing, a throw and a blow taken start it again', () => {
    const f = field();
    f.step(1.6), f.step(0.1, { attackSeq: 1 }), f.step(1.6, { attackSeq: 1 });
    expect(f.h.unseen).toBeFalsy();
    const g = field();
    g.step(1.6), (g.h.hp -= 5);
    // (Hurt between ticks is nothing the room did; hurt in one is.)
    g.room.puddles = [];
    g.h.poison = 1, g.h.poisonUntil = g.room.time + 9, g.h.poisonNext = g.room.time + 0.1;
    g.step(1);
    expect(g.h.unseen).toBeFalsy();
  });

  it('whoever was after them loses them, a blow wound up included, goes where it saw them last, and gives up', () => {
    const f = field([[50, 52]]);
    const e = f.es[0];
    // (Held off till the count is nearly up, then winding up at them, its back half turned.)
    for (let i = 0; i < (UNSEEN.wait - 0.1) / TICK; i++) f.step(TICK), Object.assign(e, { x: 50, y: 52, act: 'chase', attack: null, cooldown: 9 });
    Object.assign(e, { act: 'attack', attack: { kind: 'stab', aimed: 'me', t: 0.1, windup: 0.9, active: 0.1, recover: 0.3, dmg: 9, knock: 1, unblockable: false, dx: 0, dy: 1, ox: 50, oy: 52, range: 1.3, arc: 50, cx: 0, cy: 0, radius: 0, done: false } });
    f.step(0.2);
    expect(f.h.unseen).toBe(true);
    expect(e.attack).toBeNull();
    expect(e.lost).toMatchObject({ x: 50, y: 60 });
    f.step(5, { mx: 1 });
    expect(Math.hypot(e.x - 50, e.y - 60)).toBeLessThan(4);
    f.step(UNSEEN.search);
    expect(e.alert).toBe(false);
    // Walked right up to, it still sees nobody.
    Object.assign(f.h, { x: e.x + e.fx, y: e.y + e.fy });
    f.step(2);
    expect(e.alert).toBe(false);
    expect(f.h.hp).toBe(500);
  });

  it('it does not come under the eyes of a foe within three tiles, and does once it looks away', () => {
    const f = field([[50, 57.8]]), e = f.es[0];
    const hold = (fy: number, secs: number) => { for (let t = 0; t < secs; t += TICK) f.step(TICK), Object.assign(e, { x: 50, y: 57.8, fx: 0, fy, act: 'stare', attack: null, cooldown: 9 }); };
    hold(1, 3);
    expect(f.h.unseen).toBeFalsy();
    expect(typeof f.h.coverAt).toBe('number');
    hold(-1, 0.1);
    expect(f.h.unseen).toBe(true);
  });
});

describe('seen again', () => {
  const gone = (foes: [number, number][] = [], weapon: WeaponId = 'daggers') => { const f = field(foes, undefined, weapon); f.step(UNSEEN.wait + 0.1); expect(f.h.unseen).toBe(true); return f; };

  it('by striking: that blow is an ambush, the next is not', () => {
    const f = gone(), blow = { windup: 0, active: 0.1, recover: 0, dmg: 10, range: 1.5, arc: 90, lunge: 0, knock: 0 };
    const g = field([[50, 59]]), e = g.es[0];
    Object.assign(e, { hp: 900, maxHp: 900, fx: 0, fy: 1 });
    Object.assign(f.h, { fx: 0, fy: -1 });
    const ev: FightEvent[] = [];
    const n = hitEnemy(f.h, blow, e, f.room.time, ev);
    expect(ev.some((x) => x.k === 'hit' && x.ambush)).toBe(true);
    (f.h.unseen = undefined), (f.h.hitIds = []), Object.assign(e, { act: 'chase' });
    const m = hitEnemy(f.h, blow, e, f.room.time, ev);
    expect(n / m).toBeGreaterThan(STEALTH.ambush * 0.75);
  });
  it('in the room: a blow landed, a blow missed, a knife thrown, a fan of them, a flask', () => {
    const a = gone();
    a.step(0.6, { attackSeq: 1 });
    expect(a.h.unseen).toBeFalsy();
    expect(a.evs.some((e) => e.k === 'seenagain')).toBe(true);
    const b = gone();
    b.step(1.2, { attackSeq: 1, attack: true }), b.step(0.2, { attackSeq: 1 });
    expect(b.h.unseen).toBeFalsy();
    const c = gone();
    Object.assign(c.h, { relics: ['knives'], relic: 'knives' });
    c.step(0.4, { relicSeq: 1 });
    expect(c.h.unseen).toBeFalsy();
    const d = gone();
    d.h.belt = ['oil'];
    d.step(0.1, { potionSeq: 1 });
    expect(d.h.unseen).toBeFalsy();
  });
  it('not by a dash, a vanish, smoke, or a drink', () => {
    const f = gone();
    f.step(0.5, { rollSeq: 1, mx: 1 });
    Object.assign(f.h, { relics: ['vanish'], relic: 'vanish', belt: ['brandy'] });
    f.step(0.5, { rollSeq: 1, relicSeq: 1, potionSeq: 1 });
    f.step(VANISH.time, { rollSeq: 1, relicSeq: 1, potionSeq: 1 });
    expect(f.h.unseen).toBe(true);
  });
  it('a knife thrown unseen lands as an ambush, once', () => {
    const f = gone(), g = field([[50, 55]]);
    // (Head on, where a thrown knife is weakest.)
    const e = Object.assign(g.es[0], { x: 50, y: 56, fx: 0, fy: 1, hp: 900, maxHp: 900, alert: false, feeding: true });
    f.room.enemies.push(e);
    f.step(0.4, { attackSeq: 1, attack: true, ay: -1 }), f.step(0.6, { attackSeq: 1, ay: -1 });
    const n = 900 - e.hp;
    expect(n).toBeGreaterThan(0);
    expect(e.act).toBe('stunned');
    f.step(2, { attackSeq: 1, ay: -1 });
    Object.assign(e, { x: 50, y: 56, fx: 0, fy: 1, act: 'idle', hp: 900 }), Object.assign(f.h, { unseen: undefined, coverAt: undefined });
    f.step(0.4, { attackSeq: 2, attack: true, ay: -1 }), f.step(0.6, { attackSeq: 2, ay: -1 });
    expect(n).toBeGreaterThan((900 - e.hp) * 1.6);
  });
  it('by an area\'s blow, whoever it was meant for, and by a friend\'s', () => {
    const f = gone([[50, 40]]), e = f.es[0];
    Object.assign(e, { x: 50, y: 58, act: 'attack', attack: { kind: 'slam', aimed: '', t: 0.4, windup: 0.45, active: 0.1, recover: 0.3, dmg: 9, knock: 1, unblockable: true, dx: 0, dy: 1, ox: 50, oy: 58, range: 0, arc: 0, cx: 50, cy: 60, radius: 2, done: false } });
    f.step(0.2);
    expect(f.h.hp).toBeLessThan(500);
    expect(f.h.unseen).toBeFalsy();
  });
});

describe('with friends', () => {
  it('goblins go for the friend they can see', () => {
    const f = field([[50, 45]], [['me', 50, 60], ['b2', 58, 40]]);
    f.hs[1].weapon = 'sword';
    f.es[0].cooldown = 9;
    f.step(UNSEEN.wait + 0.1);
    Object.assign(f.es[0], { x: 50, y: 57, attack: null, act: 'chase', cooldown: 0 });
    f.step(1);
    expect(f.h.unseen).toBe(true);
    expect(f.es[0].lost).toBeFalsy();
    expect(Math.hypot(f.es[0].x - f.hs[1].x, f.es[0].y - f.hs[1].y)).toBeLessThan(16);
    expect(f.h.hp).toBe(500);
  });
  it('a boss loses them too, and looks about where it last saw them, for good', () => {
    const f = field([[50, 45]]), e = f.es[0];
    Object.assign(e, { kind: 'butcher', boss: newBoss('hasp', 1), hp: 900, maxHp: 900, cooldown: 0 });
    for (let i = 0; i < (UNSEEN.wait + 0.1) / TICK; i++) f.step(TICK), Object.assign(e, f.h.unseen ? {} : { x: 50, y: 45, attack: null, act: 'chase' });
    expect(f.h.unseen).toBe(true);
    f.step(25, { mx: 0.5 });
    expect(Math.hypot(e.x - 50, e.y - 60)).toBeLessThan(5);
    expect(e.attack).toBeFalsy();
    expect(e.lost).toBeTruthy();
    expect(f.h.hp).toBe(500);
  });
});
