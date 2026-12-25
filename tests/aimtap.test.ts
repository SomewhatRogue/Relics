/** Fingers and blades in the low view (docs/design/aiming.md): a tap on a goblin 20 tiles off, as wide of it as thumbs are, locks on to that one; a lock holds for every class and lets go when it should; a blade goes at whoever is right in front. */
import { describe, expect, it } from 'vitest';
import { Aiming } from '../src/client/aiming';
import { LOCK, MARK } from '../src/client/targetlock';
import { Rng } from '../src/shared/rng';
import { landJob, territoryPlan } from '../src/shared/territory';
import { TICK, WEAPONS, WEAPON_ORDER, type WeaponId } from '../src/shared/tuning';
import { ArenaRoom } from '../src/sim/room';
import { NO_INTENT, type Intent } from '../src/sim/types';
import { Lens, PHONE } from './aimbot';
import { FIELD } from './foeyard';

const HAND = { hand: null, pointer: null, drag: false };
/** A long field of the valley's reaches with foes at these places from the hero, who stands at its foot. */
function stage(kit: WeaponId, spots: [number, number][]) {
  const map = { ...FIELD(), w: 60, h: 90, hero: { x: 30, y: 80 }, vale: { things: [], roads: [], fields: [], skirt: 0 } } as unknown as ReturnType<typeof FIELD>;
  const room = new ArenaRoom(5, { map, foes: spots.map(([x, y]) => ({ kind: 'scrapper', x: 30 + x, y: 80 + y })) as never, furniture: [] }), h = room.join('me'), lens = new Lens(), aiming = new Aiming(lens.eye, () => PHONE);
  Object.assign(h, { x: 30, y: 80, fx: 0, fy: -1, weapon: kit, safeT: 0, stamina: 100 });
  const pin = () => room.enemies.forEach((e, i) => Object.assign(e, { x: 30 + spots[i][0], y: 80 + spots[i][1], act: 'idle', attack: null, cooldown: 9, hp: Math.max(e.hp, 1), kvx: 0, kvy: 0 }));
  aiming.clear(), pin(), lens.look(h, 0, room.enemies, 1);
  return { room, h, lens, aiming, pin };
}
const bell = (r: Rng) => Math.sqrt(-2 * Math.log(1 - r.next())) * Math.cos(2 * Math.PI * r.next());

describe('tapping a goblin 20 tiles off', () => {
  // The valley's own packs, as they stand; the shield lines too, shoulder to shoulder, the hardest to tell apart. (A thumb lands about a millimetre and a half off what it goes for, a little low: 8 pixels each way, 4 down.)
  const foes = territoryPlan(landJob('valley', 3)).foes, packs = [...new Set(foes.map((f) => f.pack))].map((p) => foes.filter((f) => f.pack === p)).filter((l) => l.length > 1);
  const tries = (run: number, alone = false) => {
    const r = new Rng(11);
    let ok = 0;
    for (let n = 0; n < 500; n++) {
      const l = r.pick(packs), t = r.pick(l), x = r.range(-4, 4), { room, h, lens, aiming } = stage('longbow', [t, ...(alone ? [] : l.filter((f) => f !== t))].map((f) => [f.x - t.x + x, f.y - t.y - 20]));
      const e = room.enemies[0], w = r.range(0, 6.28);
      // (The game has been watching them a while, as it has whenever anyone taps: it keeps where they were a moment ago.)
      const go = () => ((e.x += Math.cos(w) * run * 0.05), (e.y += Math.sin(w) * run * 0.05));
      for (let k = 12; k > 0; k--) (e.x -= Math.cos(w) * run * 0.05), (e.y -= Math.sin(w) * run * 0.05);
      for (let k = 12; k > 0; k--) aiming.step(room, h, NO_INTENT, HAND, 1 - k * 0.05), go();
      aiming.step(room, h, NO_INTENT, HAND, 1);
      const [px, py] = lens.eye(e.x, e.y, 0.75);
      // (By the time the thumb lands, 0.15 s on, one that runs has gone on.)
      for (let k = 1; k <= 3; k++) go(), aiming.step(room, h, NO_INTENT, HAND, 1 + k * 0.05);
      aiming.toggle(aiming.touched(px + bell(r) * 8, py + 4 + bell(r) * 8));
      ok += Number(LOCK.id === e.id);
    }
    return ok / 500;
  };
  it('locks on to it at the first try, nine in ten', () => {
    const alone = tries(0, true), still = tries(0), walking = tries(3.1), running = tries(5.9), pc = (v: number) => (v * 100).toFixed(0) + '%';
    console.log(`tap at 20 tiles: alone ${pc(alone)}, in its pack standing ${pc(still)}, walking ${pc(walking)}, flat out ${pc(running)}`);
    expect(alone).toBeGreaterThanOrEqual(0.95);
    expect(still).toBeGreaterThanOrEqual(0.9);
    expect(running).toBeGreaterThanOrEqual(0.9);
  });
});

describe('a lock', () => {
  it.each(WEAPON_ORDER)('holds the aim for a %s, a flick moves it, and a tap or two seconds out of range lets it go', (kit) => {
    const { room, h, aiming } = stage(kit, [[-2, -12], [2, -12]]), [a, b] = room.enemies, go = (t: number, i: Partial<Intent> = {}) => aiming.step(room, h, { ...NO_INTENT, ...i }, HAND, t);
    go(0), aiming.toggle(a.id);
    expect(go(0.1)).toEqual([-2, -12]);
    expect([MARK.id, MARK.hard]).toEqual([a.id, true]);
    expect(aiming.flick(1)).toBe(true);
    expect(go(0.2)![0]).toBeCloseTo(2, 5);
    expect(aiming.flick(1)).toBe(false);
    aiming.toggle(b.id);
    expect(LOCK.id).toBe(null);
    go(0.3), aiming.toggle(b.id), (b.y = h.y - 37), go(1), go(2.5);
    expect(LOCK.id).toBe(b.id);
    go(3.2);
    expect(LOCK.id).toBe(null);
  });
  it('never turns a skill meant for a friend', () => {
    const { room, h, aiming } = stage('mace', [[0, -8]]);
    aiming.step(room, h, NO_INTENT, HAND, 0), aiming.toggle(room.enemies[0].id);
    h.relics = ['sanctuary'];
    aiming.step(room, h, NO_INTENT, HAND, 0.1);
    expect(aiming.step(room, h, { ...NO_INTENT, relicSeq: 1 }, HAND, 0.2)).toBe(null);
  });
  it('gives way to a thumb aiming for itself, and comes back after', () => {
    const { room, h, aiming } = stage('longbow', [[-6, -12], [6, -12]]), [a, b] = room.enemies;
    aiming.step(room, h, NO_INTENT, HAND, 0), aiming.toggle(a.id);
    const by = (x: number, y: number) => aiming.step(room, h, { ...NO_INTENT, attack: true }, { hand: [x, y], pointer: null, drag: true }, 0.1)!;
    expect(by(12, -3)).toEqual([12, -3]);
    expect(by(12, -23)).toEqual([6, -12]);
    expect([MARK.id, MARK.hard]).toEqual([b.id, false]);
    aiming.step(room, h, NO_INTENT, HAND, 0.2);
    expect([MARK.id, MARK.hard]).toEqual([a.id, true]);
  });
});

describe('a blade', () => {
  it.each(WEAPON_ORDER.filter((k) => !WEAPONS[k].combo[0].shot))('%s: a tap strikes whoever is right in front, whoever else is about', (kit) => {
    for (const push of [0, 0.35, -0.35]) {
      const { room, h, lens, aiming, pin } = stage(kit, [[0.2, -1.2], [2.2, -1.6], [-2.4, -0.6], [0.4, -9]]), front = room.enemies[0], i: Intent = { ...NO_INTENT, mx: Math.sin(push), my: -Math.cos(push) };
      room.enemies.forEach((e) => (e.hp = e.maxHp = 500));
      let first = 0;
      for (let t = 0; t < 1 && !first; t += TICK) {
        pin(), lens.look(h, 0, room.enemies);
        if (t > 0.2 && i.attackSeq === 0) (i.attackSeq = 1), (i.mx = i.my = 0);
        if (t < 0.2) Object.assign(h, { x: 30, y: 80 });
        [i.ax, i.ay] = aiming.step(room, h, i, HAND, t) ?? [0, 0];
        room.setIntent('me', { ...i }), room.step();
        first = front.hp < 500 ? front.id : room.enemies.find((e) => e.hp < 500)?.id ?? 0;
      }
      expect(first).toBe(front.id);
    }
  });
});

describe('a lock is for who you chose, and never leaves you to who is on you', () => {
  /** One locked on 12 tiles north, another at your back with a knife; what comes of `hands` for 6 seconds. */
  const fight = (kit: WeaponId, locked: boolean, hands: (t: number, i: Intent) => void) => {
    const { room, h, lens, aiming } = stage(kit, [[0, -12], [1.1, 0.8]]), [far, near] = room.enemies, i: Intent = { ...NO_INTENT };
    for (const e of room.enemies) Object.assign(e, { hp: 5000, maxHp: 5000, alert: true });
    Object.assign(h, { hp: 9999, maxHp: 9999 }), Object.assign(near, { cooldown: 0, act: 'chase' });
    aiming.step(room, h, i, HAND, 0.9);
    if (locked) aiming.toggle(far.id);
    let mine = 0, all = 0;
    for (let t = 0; t < 6; t += TICK) {
      Object.assign(far, { x: 30, y: 68, act: 'idle', attack: null }), Object.assign(h, { x: 30, y: 80, stamina: 100, winded: false });
      lens.look(h, 0, room.enemies), hands(t, i);
      [i.ax, i.ay] = aiming.step(room, h, i, HAND, 1 + t) ?? [0, 0];
      room.setIntent('me', { ...i }), room.step();
      if (t > 1) all++, (mine += Number(MARK.id === near.id));
    }
    return { near: 5000 - near.hp, lost: 9999 - h.hp, marked: mine / all, lock: LOCK.id === far.id };
  };
  const tapping = (t: number, i: Intent) => { if (Math.floor(t / 0.45) !== Math.floor((t - TICK) / 0.45)) i.attackSeq++; };
  it.each(WEAPON_ORDER)('%s: a tap answers whoever is on you, and the mark says so; the lock is kept', (kit) => {
    const free = fight(kit, false, tapping), mine = fight(kit, true, tapping);
    expect(mine.near).toBeGreaterThan(free.near * 0.6);
    expect(mine.marked).toBeGreaterThan(0.8);
    expect(mine.lock).toBe(true);
  });
  it.each(['sword', 'greatsword', 'spear', 'mace'] as WeaponId[])('%s: a block turns to who is on you', (kit) => {
    expect(fight(kit, true, (_t, i) => (i.block = true)).lost).toBe(0);
  });
  it('lets go of one off the picture for two seconds, and of the last when the key has been round them all', () => {
    const { room, h, aiming, lens } = stage('longbow', [[-3, -9], [0, -10], [3, -9]]), [a] = room.enemies, go = (t: number) => (lens.look(h, 0, room.enemies, 1), aiming.step(room, h, NO_INTENT, HAND, t));
    go(0), aiming.turn();
    const first = LOCK.id;
    aiming.turn(), aiming.turn();
    expect(LOCK.id).not.toBe(null);
    aiming.turn();
    expect([first === null, LOCK.id]).toEqual([false, null]);
    aiming.toggle(a.id), go(0.1), Object.assign(a, { x: 30, y: 94 }), go(0.2), go(1.5);
    expect(LOCK.id).toBe(a.id);
    go(2.5);
    expect(LOCK.id).toBe(null);
  });
});
