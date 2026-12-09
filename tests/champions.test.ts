/**
 * Champions (shared/champions.ts, sim/champion.ts, sim/champmove.ts): which jobs keep one and where, that a job's
 * champion is the same every time, its coming in (the call, the held beat), its health alone and in a party, that
 * each signature move is the meaty sort's own blow at that sort's own wind-up, the way home shut while it stands,
 * and its chest.
 */
import { afterEach, describe, expect, it } from 'vitest';
import { CHAMPION, CHAMPIONS, championOf, championRoom, championThreat, courtBudget, hasChampion } from '../src/shared/champions';
import { CHAMP_WORDS } from '../src/shared/championwords';
import { board, type Job } from '../src/shared/jobs';
import { planRoom } from '../src/shared/terrain';
import { bigRooms, roomBudget } from '../src/shared/roombudget';
import { BOSS, BUTCHER, FORKER, KEGMAN, PARTY, POUNCER, SWINGLE, THREAT, TICK } from '../src/shared/tuning';
import { plateOf } from '../src/sim/bossplate';
import { bossGold, bossRoll } from '../src/sim/bosschest';
import { champFoe, champLeft } from '../src/sim/champion';
import { champMove } from '../src/sim/champmove';
import { isDead, kill, small } from '../src/sim/damage';
import { goal, newRun, runRoom, tally } from '../src/sim/run';
import type { ArenaRoom } from '../src/sim/room';
import type { Enemy, FightEvent } from '../src/sim/types';
import { field, run } from './foeyard';

afterEach(() => void (CHAMPION.on = true));

const days = Array.from({ length: 30 }, (_, d) => d + 70);
const jobs = days.flatMap((d) => board(d));
const kept = jobs.filter(hasChampion);

/** The job's last room, a lone hero by the way its champion comes in by, stepped till `until` (or `s` seconds). */
function lastRoom(job: Job, party = 1) {
  const r = { ...newRun(job), index: job.rooms - 1, party }, room = runRoom(r), c = room.champ!;
  const hs = Array.from({ length: party }, (_, i) => Object.assign(room.join('p' + i), { x: c.x + i * 0.8, y: c.y + 3, safeT: 0 }));
  return { r, room, hs, c };
}
const champ = (room: ArenaRoom) => room.enemies.find((e) => e.champ);

describe('which jobs keep one', () => {
  it('every medium and long board job with no boss of its own has exactly one, in its last room; short jobs, hunts and deep dives have none', () => {
    expect(kept.length).toBeGreaterThan(40);
    for (const j of jobs) {
      const want = !j.deep && j.objective !== 'hunt' && (j.size === 'medium' || j.size === 'long');
      expect(hasChampion(j), j.id).toBe(want);
      expect(championRoom(j)).toBe(want ? j.rooms - 1 : -1);
      const rooms = Array.from({ length: j.rooms }, (_, i) => planRoom(j, i));
      expect(rooms.filter((p) => p.champion).length, j.id).toBe(want ? 1 : 0);
      if (want) expect(rooms[j.rooms - 1].champion!.id).toBe(championOf(j)!.id);
      // (It is not laid in the room: it comes in.)
      for (const p of rooms) expect(p.foes.some((f) => f.champ)).toBe(false);
    }
    expect(jobs.filter((j) => j.size === 'short').some(hasChampion)).toBe(false);
    expect(jobs.filter((j) => j.boss || j.deep).some(hasChampion)).toBe(false);
  });

  it('a job meets the same one every time, and the pool all turn up', () => {
    for (const j of kept) {
      expect(championOf(j)).toEqual(championOf({ ...j }));
      expect(planRoom(j, j.rooms - 1).champion).toEqual(planRoom(j, j.rooms - 1).champion);
    }
    expect(new Set(kept.map((j) => championOf(j)!.id)).size).toBe(CHAMPIONS.length);
    for (const c of CHAMPIONS) expect(c.affixes.length).toBe(2), expect(new Set(c.affixes).size).toBe(2), expect(CHAMP_WORDS[c.id].name).toBeTruthy();
    expect(CHAMPIONS.length).toBe(4);
  });

  it('switched off, no job keeps one', () => {
    CHAMPION.on = false;
    expect(jobs.some(hasChampion)).toBe(false);
    expect(planRoom(kept[0], kept[0].rooms - 1).champion).toBeUndefined();
  });

  it("its room pays for it: fewer goblins' threat than the room's budget, no BIG ONE beside it, and the job keeps one BIG ONE fewer", () => {
    for (const j of kept) {
      const last = j.rooms - 1, c = championOf(j)!, foes = planRoom(j, last).foes;
      expect(championThreat(c)).toBeGreaterThanOrEqual(THREAT.meaty * THREAT.big * 1.5 + 2);
      expect(courtBudget(roomBudget(j, last), c)).toBeLessThan(roomBudget(j, last));
      expect(foes.some((f) => f.big)).toBe(false);
      expect(bigRooms(j)).not.toContain(last);
      expect(bigRooms(j).length).toBe(j.rooms >= 4 ? 1 : 0);
    }
  });
});

describe('its coming in', () => {
  const job = kept.find((j) => j.size === 'medium')!;

  it('a hero near the way home: the call, then it is in after the call, awake, and holds its beat before it moves', () => {
    const { room, c } = lastRoom(job);
    expect(champ(room)).toBeUndefined();
    expect(champLeft(room)).toBe(true);
    const ev: FightEvent[] = run(room, 0.3);
    expect(ev.filter((e) => e.k === 'champcall').length).toBe(1);
    expect(champ(room)).toBeUndefined();
    const called = room.champ!.callAt!;
    ev.push(...run(room, CHAMPION.enter.call + 0.2, () => !!champ(room)));
    const e = champ(room)!;
    expect(room.time - called).toBeGreaterThanOrEqual(CHAMPION.enter.call - TICK);
    expect(ev.filter((x) => x.k === 'champion').length).toBe(1);
    expect(e.champ!.id).toBe(c.id);
    expect(e.alert).toBe(true);
    expect(e.big).toBe(true);
    expect(e.elite).toEqual(CHAMPIONS.find((q) => q.id === c.id)!.affixes);
    expect(small(e)).toBe(false);
    // The held beat: nothing begun, it has not moved.
    const at = { x: e.x, y: e.y };
    run(room, CHAMPION.enter.beat - 0.15);
    expect(e.attack).toBeNull();
    expect(Math.hypot(e.x - at.x, e.y - at.y)).toBeLessThan(0.05);
    expect(room.enemies.filter((x) => x.champ).length).toBe(1);
    // Its plate: its name and its line, a small one.
    expect(plateOf(room.enemies, room.time)).toMatchObject({ name: CHAMP_WORDS[c.id].name, line: CHAMP_WORDS[c.id].line, small: true });
  });

  it('with nobody near the way, it still comes once nothing else is left standing', () => {
    const { room, hs } = lastRoom(job);
    Object.assign(hs[0], { x: room.map.hero.x, y: room.map.hero.y });
    const far = Math.hypot(hs[0].x - room.champ!.x, hs[0].y - room.champ!.y);
    if (far > CHAMPION.enter.near + 1) {
      for (const e of room.enemies) e.alert = false;
      room.step();
      expect(room.champ!.callAt).toBeUndefined();
    }
    for (const e of room.enemies) if (!isDead(e)) kill(e, []);
    run(room, 0.2);
    expect(room.champ!.callAt).toBeDefined();
  });

  it('its health: CHAMPION.hp butchers alone, PARTY.boss more a player, whichever of the four it is', () => {
    const alone = BUTCHER.hp * CHAMPION.hp;
    for (const c of CHAMPIONS) {
      const j = kept.find((x) => championOf(x)!.id === c.id)!;
      for (const n of [1, 3]) {
        const { room } = lastRoom(j, n);
        run(room, CHAMPION.enter.call + 0.5, () => !!champ(room));
        const e = champ(room)!;
        expect(e.maxHp / (alone * (1 + PARTY.boss * (n - 1))), `${c.id} x${n}`).toBeGreaterThan(0.98);
        expect(e.maxHp / (alone * (1 + PARTY.boss * (n - 1))), `${c.id} x${n}`).toBeLessThan(1.02);
      }
    }
    // More than a BIG ONE, less than a hunt's named butcher at its least (420 in its build).
    expect(alone).toBeGreaterThan(110 * 2.5 * 1.5);
    expect(alone).toBeLessThan(420 * 1.6);
  });
});

describe('its signature move is the sort\'s own blow', () => {
  /** A champion `id` on a bare field, a hero `d` tiles south of it, and its turn taken. */
  function move(id: (typeof CHAMPIONS)[number]['id'], d: number) {
    const { room, h } = field([], [['me', 15, 10 + d]]);
    const eid = room.wake([champFoe(id, 15, 10)])[0], e = room.enemies.find((x) => x.id === eid) as Enemy;
    Object.assign(e, { alert: true, fx: 0, fy: 1, cooldown: 0, champ: { id, enter: 0 } });
    const ev: FightEvent[] = [];
    return { room, h, e, ev, took: champMove(e, h, d, true, 1, room.time, ev) };
  }

  it('the flail: the Swingle\'s striped ring round itself at its wind-up, then it reels', () => {
    const { e, h, ev, took, room } = move('flail', 2);
    expect(took).toBe(true);
    expect(e.attack).toMatchObject({ kind: 'slam', champ: 'flail', windup: SWINGLE.spin.windup, unblockable: true, cx: e.x, cy: e.y });
    expect(e.attack!.radius).toBeGreaterThanOrEqual(SWINGLE.spin.radius!);
    e.attack = null;
    expect(champMove(e, h, 2, true, 1, room.time + 2, ev)).toBe(true);
    expect(e.act).toBe('stunned');
    expect(e.actDur).toBe(SWINGLE.reel);
    // And not again before its rest is up.
    Object.assign(e, { act: 'chase', cooldown: 0 });
    expect(champMove(e, h, 2, true, 1, room.time + 2.5, ev)).toBe(false);
  });

  it('the leap: the Pouncer\'s striped circle on where you stood, at its wind-up even on a Quick one, then stuck', () => {
    const { e, h, ev, took, room } = move('leap', 4.5);
    expect(took).toBe(true);
    expect(e.elite).toContain('quick');
    expect(e.attack).toMatchObject({ kind: 'slam', champ: 'leap', windup: POUNCER.leap.windup, unblockable: true, cx: h.x, cy: h.y });
    e.attack = null;
    expect(champMove(e, h, 1, true, 1, room.time + 2, ev)).toBe(true);
    expect(e.act).toBe('stunned');
    expect(e.actDur).toBe(POUNCER.stuck);
    // Too near, or too far: no leap.
    expect(move('leap', CHAMPION.leap.near - 0.5).took).toBe(false);
    expect(move('leap', CHAMPION.leap.from + 1).took).toBe(false);
  });

  it('the lane: the Forker\'s red jab from its tines out, at its wind-up, and nothing inside its fork', () => {
    const { e, took } = move('lane', 3.5);
    expect(took).toBe(true);
    expect(e.attack).toMatchObject({ kind: 'stab', champ: 'lane', windup: FORKER.jab.windup, unblockable: false, knock: FORKER.jab.knock });
    expect(e.attack!.range).toBeGreaterThan(FORKER.jab.range!);
    expect(Math.hypot(e.attack!.ox - e.x, e.attack!.oy - e.y)).toBeGreaterThan(FORKER.inner);
    expect(move('lane', CHAMPION.lane.inner - 0.3).took).toBe(false);
  });

  it('the keg: lit each time it has lost its share of health, the Kegman\'s own fuse and reach, and one more as it dies', () => {
    const { e, h, ev, room } = move('keg', 1.5);
    expect(e.blast).toBeUndefined();
    e.hp = e.maxHp * (1 - CHAMPION.keg.at) - 1;
    expect(champMove(e, h, 1.5, true, 1, room.time, ev)).toBe(true);
    expect(e.blast).toMatchObject({ k: 'keg', r: KEGMAN.keg.r });
    expect(e.blast!.at - room.time).toBeCloseTo(KEGMAN.keg.fuse, 2);
    expect(ev.some((x) => x.k === 'fuse')).toBe(true);
    const all = run(room, KEGMAN.keg.fuse + 0.3);
    expect(all.some((x) => x.k === 'burst')).toBe(true);
    expect(e.blast!.done).toBe(true);
    // Killed: the last keg.
    kill(e, []);
    const after = run(room, KEGMAN.keg.fuse + 0.4);
    expect(after.filter((x) => x.k === 'fuse').length).toBe(1);
    expect(after.filter((x) => x.k === 'burst').length).toBe(1);
  });
});

describe('the way home and its chest', () => {
  const job = kept.find((j) => j.objective === 'larder' && j.size === 'medium') ?? kept[0];

  it('the way home stays shut while it stands, the goal names it once it is called, and killed it leaves its chest', () => {
    const { r, room, hs, c } = lastRoom(job);
    expect(goal(r, room).done).toBe(false);
    expect(goal(r, room).text).not.toContain(CHAMP_WORDS[c.id].name);
    run(room, CHAMPION.enter.call + 0.5, () => !!champ(room));
    expect(goal(r, room).text).toContain(`Kill ${CHAMP_WORDS[c.id].name}`);
    const e = champ(room)!, chests = room.chests.length;
    // Out of reach and never hit: after CHAMPION.wait the way home no longer waits on it (and does again once it is hit).
    Object.assign(e, { x: 1.5, y: 1.5, alert: false });
    for (const h of hs) Object.assign(h, { x: room.map.hero.x, y: room.map.hero.y });
    for (const o of room.enemies) if (o !== e && !isDead(o)) kill(o, []);
    run(room, CHAMPION.wait + 1, () => !champLeft(room));
    expect(room.time).toBeGreaterThan(CHAMPION.wait);
    expect(champLeft(room)).toBe(false);
    e.hitAt = room.time;
    run(room, 0.1);
    expect(champLeft(room)).toBe(true);
    kill(e, []);
    const ev = run(room, 0.2);
    tally(r, room, ev, hs[0].id);
    expect(ev.filter((x) => x.k === 'champdead').length).toBe(1);
    expect(r.champion).toBe(c.id);
    expect(champLeft(room)).toBe(false);
    expect(room.chests.length).toBe(chests + 1);
    expect(room.chests.at(-1)).toMatchObject({ sure: 'champion', state: 'shut' });
    expect(plateOf(room.enemies, room.time)?.small).not.toBe(true);
    expect(goal(r, room).text).not.toContain('Kill');
  });

  it('its chest: a butcher\'s roll a hero and never plain (FINE mostly, FORGED about one in five); less gold than a boss\'s', () => {
    let forged = 0, fine = 0;
    for (let s = 1; s <= 400; s++) {
      const q = bossRoll(s, { id: 'me', weapon: 'sword', found: [] } as never, 1, 'champion').item.quality;
      expect(q).not.toBe('plain');
      if (q === 'forged') forged++;
      if (q === 'fine') fine++;
      const g = bossGold(s, 'champion');
      expect(g).toBeGreaterThanOrEqual(CHAMPION.chest.gold[0]);
      expect(g).toBeLessThanOrEqual(CHAMPION.chest.gold[1]);
    }
    expect(fine / 400).toBeGreaterThan(0.65);
    expect(forged / 400).toBeGreaterThan(0.14);
    expect(forged / 400).toBeLessThan(0.32);
    expect(BOSS.chest.gold[0]).toBeGreaterThan(CHAMPION.chest.gold[1]);
  });
});
