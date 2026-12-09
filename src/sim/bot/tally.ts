/**
 * The self-play report (docs/selfplay.md): what a watched fight came to, counted off the room and its events, never
 * off what the bot meant to do. `before` is called with the room just before a step (who is winding up what, so a
 * blow that lands can be laid at the right door), `after` with the step's events. With a party the counts are the
 * party's together.
 */
import { WEAPONS } from '../../shared/tuning';
import { isDead } from '../damage';
import type { ArenaRoom } from '../room';
import type { Enemy, FightEvent, Hero } from '../types';
import { heldLine, holdOf, type Held } from './held';

export interface Report {
  scenario: string; cls: string; kit: string; skill: string; party: number; level: number; seed: number;
  /** What the bots wore (sim/bot/gearbot.ts): starter, level or good. */
  gear: string;
  /** Who the bot played as (sim/bot/react.ts): good, average or new. */
  player: string;
  /** Did it clear, and how it ended: cleared, lost, time, or stuck (and on what). */
  cleared: boolean; how: string; secs: number; rooms: number; forced: number;
  /** Times a hero went down (the bot's heroes); `undying`: they were stood up again each time, so the fight ran on. */
  downs: number; undying: boolean;
  /** Health lost, by the blow that took it: a boss's move by name (`LATCH lock`), else the goblin and its blow. */
  taken: { total: number; by: Record<string, number> };
  blocked: number; dodged: number; countered: number; perfects: number; staggers: number;
  /** Uses of the skill carried, the class's button and the belt, by id. */
  skills: Record<string, number>;
  /** Damage dealt: quick blows, held blows (a pounce's cut, a shot), the counter's answer, the skill, bleed, other ticks, the rest; and by the room's own source word. */
  dealt: { total: number; taps: number; held: number; counter: number; skill: number; bleed: number; ticks: number; other: number; bySrc: Record<string, number> };
  kills: Record<string, number>;
  /** Each boss move: times begun and seconds on screen (wind-up to recovery). */
  moves: Record<string, { n: number; secs: number }>;
  /** Who was met: elites (kind and affixes), named mini-bosses, bosses of the boss kit. */
  met: { elites: Record<string, number>; minis: string[]; bosses: string[] };
  /** What each room of a job held as the bot came into it, and how long it took (sim/bot/held.ts). */
  held: Held[];
  /** Anything the reader should know: a room the bot was moved on from, and why. */
  notes: string[];
}

/** How long after the skill is used a blow that isn't the kit's own counts as the skill's. */
const SKILL_WINDOW: Record<string, number> = { horn: 1, stamp: 0, bash: 1.5, net: 2, volley: 4.5, sic: 2, vanish: 0, knives: 1.2, smoke: 0, grasp: 2, firering: 5.5, tether: 5, sanctuary: 9, chain: 2, light: 1.2 };
const label = (e: Enemy) => e.name ?? (e.champ ? `champion ${e.champ.id}` : (e.elite?.length ? 'elite ' : '') + (e.kind === 'scrapper' && e.bow ? 'archer' : e.kind));

export class Tally {
  r: Report;
  private winding: { x: number; y: number; kind: string; who: string }[] = [];
  private seenAttack = new WeakSet<object>();
  private seenFoe = new WeakSet<Enemy>();
  private ready = new Map<string, number>();
  private skillAt = -99;
  private skillId = '';
  private last = -1;
  private at?: Held;

  constructor(head: Pick<Report, 'scenario' | 'cls' | 'kit' | 'skill' | 'party' | 'level' | 'gear' | 'player' | 'seed' | 'undying'>, private ids: string[]) {
    this.r = { ...head, cleared: false, how: '', secs: 0, rooms: 1, forced: 0, downs: 0, taken: { total: 0, by: {} }, blocked: 0, dodged: 0, countered: 0, perfects: 0, staggers: 0, skills: {}, dealt: { total: 0, taps: 0, held: 0, counter: 0, skill: 0, bleed: 0, ticks: 0, other: 0, bySrc: {} }, kills: {}, moves: {}, met: { elites: {}, minis: [], bosses: [] }, held: [], notes: [] };
  }

  /** A room of the job come into (not a house inside one): what it holds, once. */
  entered(room: ArenaRoom, index: number): void {
    this.at = this.r.held.find((h) => h.room === index + 1) ?? (room.indoors ? undefined : this.r.held[this.r.held.push(holdOf(room, index)) - 1]);
  }

  /** Just before a step: who is winding up what, who is in sight, and the clocks of the bots' skills. */
  before(room: ArenaRoom): void {
    const dt = this.last < 0 || room.time < this.last ? 0 : room.time - this.last;
    this.last = room.time;
    this.r.secs += dt;
    if (this.at) this.at.secs += dt;
    this.winding = [];
    const mine = room.heroes.filter((h) => this.ids.includes(h.id));
    for (const e of room.enemies) {
      if (isDead(e)) continue;
      const a = e.attack;
      const move = a?.boss ?? a?.champ ?? a?.kind;
      if (a) this.winding.push({ x: e.x, y: e.y, kind: a.kind, who: `${label(e)} ${move}` });
      if (e.champ && this.at) this.at.champSecs = +((this.at.champSecs ?? 0) + dt).toFixed(3);
      if ((e.boss || e.champ) && a) {
        const m = (this.r.moves[`${label(e)} ${move}`] ??= { n: 0, secs: 0 });
        if (!this.seenAttack.has(a)) this.seenAttack.add(a), m.n++;
        m.secs = +(m.secs + dt).toFixed(3);
      }
      if (this.seenFoe.has(e) || !(e.alert || mine.some((h) => Math.hypot(h.x - e.x, h.y - e.y) < 10))) continue;
      this.seenFoe.add(e);
      if (e.boss) this.r.met.bosses.push(label(e));
      else if (e.champ) this.r.met.minis.push(`champion ${e.champ.id}`);
      else if (e.elite?.length) bump(this.r.met.elites, `${e.kind} ${e.elite.join('+')}`);
      else if (e.name) this.r.met.minis.push(e.name);
    }
    // A skill or the class's button used: its clock has gone on since the last step.
    for (const h of mine) {
      for (const [id, at] of [[h.relics[0], h.relicReady[h.relics[0]] ?? 0], ['sign', h.signReady ?? 0]] as [string, number][]) {
        const key = h.id + id, was = this.ready.get(key);
        this.ready.set(key, at);
        if (was === undefined || at <= was + 0.5 || at <= room.time) continue;
        bump(this.r.skills, id);
        if (id !== 'sign') (this.skillAt = room.time), (this.skillId = id);
      }
    }
  }

  /** A step's events. `me`: the hero whose kit names its own blows (the bots all carry the same). */
  after(room: ArenaRoom, ev: FightEvent[], me: Hero | undefined): void {
    const r = this.r, kit = me?.weapon ?? '', own = me && WEAPONS[me.weapon].cls === 'RANGER' ? 'sword' : kit;
    for (const e of ev) {
      if (e.k === 'block' && !e.more) r.blocked++;
      else if (e.k === 'dodge') r.dodged++;
      else if (e.k === 'countercatch') r.countered++;
      else if (e.k === 'perfect') r.perfects++;
      else if (e.k === 'staggered') r.staggers++;
      else if (e.k === 'drink') bump(r.skills, 'potion');
      else if (e.k === 'death') bump(r.kills, e.kind);
      else if (e.k === 'hit' && e.on === 'hero') {
        const src = e.src ?? 'blow', from = this.winding.filter((w) => w.kind === src).sort((a, b) => Math.hypot(a.x - e.x, a.y - e.y) - Math.hypot(b.x - e.x, b.y - e.y))[0];
        r.taken.total += e.n;
        bump(r.taken.by, from ? from.who : src, e.n);
      } else if (e.k === 'hit' && e.on === 'enemy' && e.n > 0) {
        const d = r.dealt, src = e.src ?? 'blow', kitBlow = src === kit || src === own;
        d.total += e.n;
        bump(d.bySrc, src, e.n);
        if (e.tick) src === 'bleed' ? (d.bleed += e.n) : (d.ticks += e.n);
        else if (e.counter && kitBlow && e.heavy) d.counter += e.n;
        else if (kitBlow) e.heavy ? (d.held += e.n) : (d.taps += e.n);
        else if (room.time - this.skillAt <= (SKILL_WINDOW[this.skillId] ?? 0) + 0.1) d.skill += e.n;
        else if (e.heavy) d.held += e.n;
        else if (src === 'blow') d.other += e.n;
        else d.taps += e.n;
      }
    }
  }
}

/** Every count to a tenth (poison and bleed tick in fractions). */
export function rounded<T>(v: T): T {
  if (typeof v === 'number') return (Math.round(v * 10) / 10) as T;
  if (Array.isArray(v) || !v || typeof v !== 'object') return v;
  return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, rounded(x)])) as T;
}

function bump(o: Record<string, number>, k: string, n = 1): void {
  o[k] = (o[k] ?? 0) + n;
}

/** One line of the table scripts/selfplay.ts prints. */
export function line(r: Report): string {
  const top = (o: Record<string, number>, n = 4) => Object.entries(o).sort((a, b) => b[1] - a[1]).slice(0, n).map(([k, v]) => `${k} ${Math.round(v)}`).join(', ') || 'none';
  const d = r.dealt;
  return [
    `seed ${r.seed}: ${r.cleared ? 'CLEARED' : r.how.toUpperCase()} in ${r.secs.toFixed(1)} s, downs ${r.downs}${r.undying ? ' (undying)' : ''}, rooms ${r.rooms}${r.forced ? ` (${r.forced} forced on)` : ''}`,
    `  taken ${r.taken.total}: ${top(r.taken.by, 6)}`,
    `  blocked ${r.blocked}, dodged ${r.dodged}, countered ${r.countered}, perfect holds ${r.perfects}, boss staggers ${r.staggers}; used: ${top(r.skills, 6)}`,
    `  dealt ${d.total}: taps ${d.taps}, held ${d.held}, counter ${d.counter}, skill ${d.skill}, bleed ${d.bleed}, ticks ${d.ticks}, other ${d.other}`,
    `  moves: ${Object.entries(r.moves).map(([k, m]) => `${k} x${m.n} ${m.secs.toFixed(1)}s`).join(', ') || 'none'}`,
    ...(r.held.length > 1 ? [`  rooms: ${r.held.map(heldLine).join(' | ')}`] : []),
    ...r.notes.map((n) => `  note: ${n}`),
    `  met: bosses ${r.met.bosses.join(', ') || 'none'}; minis ${r.met.minis.join(', ') || 'none'}; elites ${top(r.met.elites, 8)}; kills ${top(r.kills, 8)}`,
  ].join('\n');
}
