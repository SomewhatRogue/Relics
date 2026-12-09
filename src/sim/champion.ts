/**
 * A job's champion in its room (numbers and the pool: shared/champions.ts; its move: sim/champmove.ts). Once a tick:
 * - not yet called: a hero within CHAMPION.enter.near of the way it comes by, the job's objective done (`due`), or
 *   nobody else left standing in the room, and its CALL goes out from that way (`champcall`: the client marks the way and sounds it);
 * - CHAMPION.enter.call later it is IN (`champion`): made there as a BIG ONE of its body with its two affixes and
 *   its health (a party's more, as a named one's: PARTY.boss a player), awake, holding CHAMPION.enter.beat before
 *   it moves (sim/enemies.ts stands it, as a Hornblower at its horn);
 * - standing with no blow laid on it for CHAMPION.wait: the way home opens without it (till it is hit again);
 * - dead: its chest where it fell (sim/bosschest.ts rolls it, each hero their own) and `champdead`.
 * The room keeps `champ` as plain data, so a room handed on brings it; the champion itself is a goblin like any,
 * so a friend's screen has it, its plate (sim/bossplate.ts) and its mark the moment it is in. No dice of its own.
 */
import { collide } from '../shared/arena';
import { CHAMPION, CHAMPIONS, type ChampId } from '../shared/champions';
import type { Foe } from '../shared/terrain';
import { BIG, BUTCHER, PARTY } from '../shared/tuning';
import { PLATE_WEAR } from '../shared/plate';
import { newChest, type Chest } from './chests';
import { isDead } from './damage';
import { players } from './party';
import type { Enemy, FightEvent, Hero } from './types';

/** The room's champion: which, where it comes in, its chest's seed; then when it was called, its goblin once in, and paid once dead. */
export interface ChampWait { id: ChampId; x: number; y: number; seed: number; /** The job's objective is done (sim/run.ts says): it comes. */ due?: boolean; callAt?: number; eid?: number; inAt?: number; paid?: boolean; /** Nobody has laid a blow on it for CHAMPION.wait: the way home opens without it. */ let?: boolean }
/** What the room lends: its clock, its people, and `wake` to make a goblin of a plan. */
interface Stage { time: number; heroes: Hero[]; enemies: Enemy[]; chests: Chest[]; events: FightEvent[]; champ?: ChampWait; wake(foes: Foe[]): number[] }

const up = (h: Hero) => h.act !== 'down' && !h.out;
const stands = (e: Enemy) => (e.kind === 'scrapper' || e.kind === 'butcher') && !isDead(e) && !e.escaped && !e.respawns;

/** The champion as planned: a BIG ONE of its body (shared/threat.ts BIG), an elite with its two affixes, at its health. */
export function champFoe(id: ChampId, x: number, y: number): Foe {
  const c = CHAMPIONS.find((q) => q.id === id)!;
  // (One in plate is made a quarter tougher as it's made, sim/room.ts: taken off here, so all four have the same health.)
  const plate = c.body === 'ironhide' || c.affixes.includes('plated') ? PLATE_WEAR.hp : 1;
  return { kind: 'scrapper', x, y, variant: c.body, role: c.body, big: true, harm: BIG.harm, hp: Math.round((BUTCHER.hp * CHAMPION.hp) / plate), elite: [...c.affixes], champ: id, pack: CHAMPION.pack, awake: true };
}

/** Is the room's champion still to kill (not come yet, or standing)? The way home stays shut while it is (sim/goal.ts). */
export const champLeft = (r: { champ?: ChampWait }) => !!r.champ && !r.champ.paid && !r.champ.let;
/** Has it been called (so the goal may name it)? */
export const champCalled = (r: { champ?: ChampWait }) => r.champ?.callAt !== undefined;

export function stepChampion(r: Stage): void {
  const c = r.champ;
  if (!c || c.paid) return;
  const now = r.time;
  if (c.eid === undefined) {
    if (c.callAt === undefined) {
      const hs = players(r.heroes).filter(up);
      if (!hs.length || (!c.due && !hs.some((h) => Math.hypot(h.x - c.x, h.y - c.y) <= CHAMPION.enter.near) && r.enemies.some(stands))) return;
      c.callAt = +now.toFixed(3);
      r.events.push({ k: 'champcall', x: c.x, y: c.y, id: c.id });
      return;
    }
    if (now < c.callAt + CHAMPION.enter.call) return;
    const at = { x: c.x, y: c.y, z: 0 };
    collide(at, 0.6);
    const eid = r.wake([champFoe(c.id, at.x, at.y)])[0], e = r.enemies.find((x) => x.id === eid)!, n = Math.max(1, Math.min(4, players(r.heroes).length));
    e.hp = e.maxHp = Math.round(e.maxHp * (1 + PARTY.boss * (n - 1)));
    e.radius = +(e.radius * CHAMPION.girth).toFixed(3);
    // (Drawn bigger than its body is in the room: Enemy.scale, client/pacedraw.ts.)
    Object.assign(e, { alert: true, stompAt: now, scale: +((e.scale ?? 1) * CHAMPION.size).toFixed(3), champ: { id: c.id, enter: +(now + CHAMPION.enter.beat).toFixed(3) } });
    c.eid = e.id;
    c.inAt = +now.toFixed(3);
    r.events.push({ k: 'champion', x: e.x, y: e.y, id: c.id });
    return;
  }
  const e = r.enemies.find((x) => x.id === c.eid);
  // Standing, and nobody has laid a blow on it for a long while (it can't get to them, or they to it): the way home
  // opens without it, so a job can never be held shut by a champion out of reach. It is still there to kill, and pays.
  if (e && !isDead(e)) return void (c.let = now - Math.max(c.inAt ?? now, e.hitAt ?? -99) > CHAMPION.wait);
  c.paid = true;
  const at = { x: e?.x ?? c.x, y: (e?.y ?? c.y) + 0.2, z: 0 };
  collide(at, 0.5);
  r.chests.push(Object.assign(newChest(at.x, at.y, false, c.seed), { sure: 'champion' as const }));
  r.events.push({ k: 'champdead', x: at.x, y: at.y, id: c.id });
}
