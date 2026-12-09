/**
 * Self-play (docs/selfplay.md): a bot plays a scenario through the client's own Game, so a chat can watch a boss, an
 * ability or a map without a person at the stick. The same driver runs in Node (scripts/selfplay.ts: numbers only) and
 * in the page (client/selfplaypage.ts under ?selfplay=..., pictures by scripts/watch.cjs). Each step it gives the
 * page's hero an Intent from the bot's brain (sim/bot/brain.ts), sends the other bots' straight to the room, and counts
 * what happened off the room's events (sim/bot/tally.ts). It never decides anything in the fight.
 * What it does that a player couldn't: starts on the scenario; with `undying`, stands a fallen bot up again (counted);
 * and when a job's room has nothing left to fight but its way on stays shut (people to bring out, a nest to burn),
 * moves on after a wait, counted as `forced`.
 */
import { SKILL_CHOICES } from '../shared/magic';
import { CLASS_KITS, WEAPONS, type RelicId, type WeaponId } from '../shared/tuning';
import { isDead } from '../sim/damage';
import { isFinal, runRoom } from '../sim/run';
import type { ArenaRoom } from '../sim/room';
import { NO_INTENT, type Enemy, type FightEvent, type Hero, type Intent } from '../sim/types';
import { presses } from '../sim/bot/botkit';
import { newSeq, think, type Seq } from '../sim/bot/brain';
import { chore } from '../sim/bot/chores';
import { scenarioOf, type Scenario } from '../sim/bot/scenarios';
import { dressFor, gearKind, type GearKind } from '../sim/bot/gearbot';
import type { PlayerKind } from '../sim/bot/react';
import { Tally, rounded, type Report } from '../sim/bot/tally';
import type { Game } from './game';

export interface PlayOpts { scenario: string; kit?: WeaponId; skill?: RelicId; party: number; level: number; /** The kit worn (sim/bot/gearbot.ts); left out, `level` above level 1. */ gear?: GearKind; /** Who the bot plays as (sim/bot/react.ts): good (left out), average or new. */ player?: PlayerKind; seed: number; most: number; undying: boolean; /** By daylight, whatever hour the job was posted for (pictures read better). */ daylight?: boolean }
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Loose = any;

/** Nothing to fight for this long with the way on still shut (longer while there are cages, racks or nests to see to): move on (a job), or call it stuck. */
const QUIET = 8, CHORES = 45;
const hostile = (e: Enemy) => !isDead(e) && !e.escaped && !e.respawns && e.kind !== 'dummy' && e.kind !== 'nest' && (e.act !== 'carried' || !!(e.boss?.under && e.attack));

export class SelfPlay {
  readonly tally: Tally;
  readonly sc: Scenario;
  done = '';
  private seqs = new Map<string, Seq>();
  private ids: string[];
  private room: ArenaRoom | null = null;
  private quiet = 0;
  private working = false;
  private hadBoss = false;
  private wasDown = new Set<string>();
  private skip = new Map<Enemy, number>();
  private moved = new Map<string, { x: number; y: number; at: number }>();

  /** `g` already has its hero (Game.create): the kit, the skill and the level go on it, and the scenario starts. */
  constructor(private g: Game, private o: PlayOpts) {
    const p = g.profile, kit = o.kit ?? CLASS_KITS[p.cls][0], skill = o.skill ?? SKILL_CHOICES[p.cls][0];
    if (WEAPONS[kit]?.cls !== p.cls) throw new Error(`${kit} is not a ${p.cls} kit: ${CLASS_KITS[p.cls].join(', ')}`);
    if (!SKILL_CHOICES[p.cls].includes(skill)) throw new Error(`${skill} is not a ${p.cls} skill: ${SKILL_CHOICES[p.cls].join(', ')}`);
    Object.assign(p, { weapon: kit, skill, learned: ['skill', 'leave'], level: Math.max(1, o.level), prologue: true, wish: false });
    // Dressed as a hero of that level would be (sim/bot/gearbot.ts), or in the starter kit.
    const gear = gearKind(o.gear, p.level), kitOn = dressFor(p.cls, kit, p.level, gear, o.seed);
    if (kitOn) Object.assign(p, { arms: { ...p.arms, [kit]: kitOn.weapon }, armor: kitOn.armor, legs: kitOn.legs, rings: kitOn.rings, worn: kitOn.worn });
    this.sc = scenarioOf(o.scenario, o.seed);
    if (o.daylight) this.sc.job = { ...this.sc.job, time: 'day', twist: 'none' };
    this.ids = [g.hero.id, ...Array.from({ length: Math.max(0, o.party - 1) }, (_, i) => 'bot' + (i + 1))];
    this.tally = new Tally({ scenario: o.scenario, cls: p.cls, kit, skill, party: this.ids.length, level: p.level, gear, player: o.player ?? 'good', seed: o.seed, undying: o.undying }, this.ids);
    g.startJob(this.sc.job, this.ids.length);
  }

  /** A room come into: the scenario's own set-up (the first one), and the other bots, dressed as the page's hero is. */
  private enter(room: ArenaRoom): void {
    const g = this.g, me = g.hero, first = !this.room;
    this.room = room;
    this.quiet = 0;
    this.moved.clear();
    if (g.run && this.sc.ends === 'job') this.tally.entered((g as Loose).outside ? { indoors: true } as ArenaRoom : room, g.run.index);
    if ((g as Loose).outside) return;
    const at = (first && this.sc.prep?.(room)) || { x: me.x, y: me.y };
    this.ids.forEach((id, i) => {
      const h = id === me.id ? me : room.join(id);
      if (h !== me) Object.assign(h, { weapon: me.weapon, arms: me.arms, relics: [...me.relics], relic: me.relic, learned: me.learned, perks: me.perks, drills: me.drills, armor: me.armor, legs: me.legs, rings: [...me.rings], worn: { ...me.worn }, belt: [...me.belt], baseHp: me.baseHp, maxHp: me.maxHp, hp: me.maxHp, augments: { ...me.augments } });
      Object.assign(h, { x: at.x + (i - (this.ids.length - 1) / 2) * 1.2, y: at.y });
    });
  }

  /** This step's Intent for the page's own hero; the other bots' go to the room. Call it just before Game.step. */
  intent(): Intent {
    const g = this.g, me = g.hero, rest = this.rest(me.id);
    if (this.done || g.mode !== 'run' || !g.run) return rest;
    const room = g.room;
    if (room !== this.room) this.enter(room);
    this.tally.before(room);
    const now = room.time, foes = room.enemies.filter((e) => hostile(e) && (this.skip.get(e) ?? -9) < now);
    this.hadBoss ||= room.enemies.some((e) => e.boss);
    let mine = rest;
    for (const h of room.heroes) {
      if (!this.ids.includes(h.id)) continue;
      const it = this.drive(room, h, foes);
      if (h === me) mine = it;
      else room.setIntent(h.id, it);
    }
    return mine;
  }

  /** Standing still, every press so far kept (so none fires again). */
  private rest(id: string): Intent {
    const s = this.seq(id);
    return { ...NO_INTENT, attackSeq: s.a, rollSeq: s.r, ...presses(s) };
  }
  private seq(id: string): Seq {
    return this.seqs.get(id) ?? (this.seqs.set(id, newSeq(true, this.o.player, this.o.seed + this.seqs.size * 1000)), this.seqs.get(id)!);
  }

  private drive(room: ArenaRoom, h: Hero, foes: Enemy[]): Intent {
    const s = this.seq(h.id), now = room.time;
    if (h.act === 'down') return this.rest(h.id);
    if (foes.length) {
      const it = think(room, h, foes, s);
      // Walking and getting nowhere for four seconds (a bank, water, a shut door): leave the nearest one be for a while.
      const m = this.moved.get(h.id);
      if (!m || Math.hypot(h.x - m.x, h.y - m.y) > 0.6 || !(it.mx || it.my)) this.moved.set(h.id, { x: h.x, y: h.y, at: now });
      else if (now - m.at > 4) {
        const near = foes.reduce((a, b) => (Math.hypot(b.x - h.x, b.y - h.y) < Math.hypot(a.x - h.x, a.y - h.y) ? b : a));
        if (!near.boss) this.skip.set(near, now + 12);
        this.moved.delete(h.id);
      }
      return it;
    }
    // Nothing to fight: the room's own work (cages, racks, nests, dens), then the way on (indoors: back out by the door).
    const todo = chore(room, h, s, room.exitOpen || !!(this.g as Loose).outside);
    if (h === this.g.hero) this.working = !!todo;
    return todo ? { ...this.rest(h.id), ...todo } : this.rest(h.id);
  }

  /** After Game.step, with its events: counted, the fallen stood up (undying), and whether the scenario is over. */
  heard(ev: FightEvent[], dt: number): void {
    const g = this.g, room = this.room, run = g.run as Loose;
    if (this.done || !room) return;
    this.tally.after(room, ev, g.hero);
    const r = this.tally.r;
    for (const h of room.heroes) {
      if (!this.ids.includes(h.id)) continue;
      const down = h.act === 'down';
      if (down && !this.wasDown.has(h.id)) r.downs++;
      down ? this.wasDown.add(h.id) : this.wasDown.delete(h.id);
      if (down && this.o.undying) Object.assign(h, { act: 'idle', actT: 0, hp: h.maxHp, bleeding: false, out: false }), this.wasDown.delete(h.id);
    }
    if (this.o.undying && run) Object.assign(run, { downs: 0, failed: false }), ((g as Loose).beatenAt = null);
    if (g.mode !== 'run' || !run) return this.end(g.result?.won ? 'cleared' : `lost (${g.result?.how ?? 'no result'}, mode ${g.mode})`);
    if (run.failed) return this.end('lost');
    r.rooms = Math.max(r.rooms, run.index + 1);
    const live = room.enemies.filter(hostile), ends = this.sc.ends, open = g.fightRoom.exitOpen;
    if (ends === 'boss' && this.hadBoss && !room.enemies.some((e) => e.boss && !isDead(e))) return this.end('cleared');
    if (ends === 'room' && open) return this.end('cleared');
    if (r.secs >= this.o.most) return this.end('time');
    // A room with nothing left to fight and its way on still shut.
    this.quiet = live.some((e) => (this.skip.get(e) ?? -9) < room.time) || open || ends === 'time' || ends === 'boss' ? 0 : this.quiet + dt;
    if (this.quiet < (this.working ? CHORES : QUIET)) return;
    if (ends === 'job' && !isFinal(run)) {
      r.forced++;
      r.notes.push(`room ${run.index + 1} left with its way on shut: ${g.goalText()}; still standing: ${room.enemies.filter((e) => !isDead(e)).map((e) => `${e.name ?? e.kind} at ${e.x.toFixed(0)},${e.y.toFixed(0)} (bot at ${g.hero.x.toFixed(0)},${g.hero.y.toFixed(0)})`).join(', ') || 'nothing'}`);
      run.index++;
      (g as Loose).place(runRoom(run), undefined, g.hero), (g as Loose).rooms.reset(g.room);
    } else this.end(`stuck: ${g.goalText()}`);
  }

  private end(how: string): void {
    this.done = how;
    Object.assign(this.tally.r, rounded(this.tally.r), { how, cleared: how === 'cleared' });
  }

  report(): Report {
    return rounded(this.tally.r);
  }
}
