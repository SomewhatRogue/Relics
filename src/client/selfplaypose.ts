/**
 * One move on a still stage, for a strip of pictures of it (docs/selfplay.md; `?selfplay=..&pose=<name>`, taken by
 * scripts/watch.cjs --pose). A hero's move is done on purpose against one goblin held where it stands, every other
 * goblin taken out of the room: `leap` (the Warrior's LEAP onto it from a few tiles off), `counter` (the stance planted
 * as its blow comes in, the catch and the answer), `pounce` (the claws' hold let go on it from a few tiles off), `rupture`
 * (the pounce onto a goblin kept at full bleed stacks, so it bursts), `claws` (three slashes). Any other name is a boss's move (`lock`, `spin`, `overhead`..): the bot fights the scenario's boss
 * as usual and the strip starts when that move begins. `acting` turns true as the move starts; `focus` is who to look at.
 */
import { collide } from '../shared/arena';
import { CLAWS } from '../shared/claws';
import { HERO, SKEWER } from '../shared/tuning';
import { isDead } from '../sim/damage';
import { NO_INTENT, type Enemy, type Intent } from '../sim/types';
import { holdOver, presses } from '../sim/bot/botkit';
import { newSeq } from '../sim/bot/brain';
import type { Game } from './game';

export const HERO_POSES = ['leap', 'counter', 'pounce', 'rupture', 'claws'];
/** How far off the goblin stands for each (tiles), and the seconds the stage is held still first. */
const DIST: Record<string, number> = { leap: 3.6, pounce: 3.6, rupture: 3.6, claws: 1.5, counter: 2.6 };
/** The strip begins this long after the move is set going (a pounce's long draw is mostly skipped). */
const LEAD: Record<string, number> = { leap: -0.15, claws: -0.15, pounce: 0.45, rupture: 0.45, counter: 0 };
const SETTLE = 0.8;

export class Pose {
  acting = false;
  focus: Enemy | null = null;
  private s = newSeq(true);
  private t0 = -1;
  private at = { x: 0, y: 0, ux: 1, uy: 0 };
  private taps = 0;
  private let = false;
  private struck = false;

  /** A boss's move by name; `boss-leap` is the boss's leap, not the Warrior's. */
  private get move(): string { return this.name.replace(/^boss-/, ''); }

  constructor(private name: string, private g: Game) {}

  /** This frame's Intent for the hero, or null to let the bot play (a boss's move: the fight goes on till it comes). */
  intent(): Intent | null {
    const room = this.g.room, h = this.g.hero, now = room.time;
    if (!HERO_POSES.includes(this.name)) {
      const e = room.enemies.find((x) => x.attack && (x.attack.boss === this.move || x.attack.champ === this.move || x.attack.kind === this.move));
      if (e && !this.acting) (this.acting = true), (this.focus = e);
      return null;
    }
    if (this.t0 < 0) this.stage();
    const e = this.focus, s = this.s, tt = now - this.t0 - SETTLE, { ux, uy } = this.at, d = DIST[this.name];
    const i: Intent = { ...NO_INTENT, attackSeq: s.a, rollSeq: s.r, ...presses(s), ax: ux * d, ay: uy * d };
    h.hp = h.maxHp;
    if (!e) return i;
    // Held where it stands, wide awake and not striking, till the move begins (the counter wants its blow).
    // (The counter's goblin is let go to walk in and strike as it likes; the strip begins as its blow does.)
    const going = tt >= 0;
    if (!going) Object.assign(e, { x: this.at.x + ux * d, y: this.at.y + uy * d, kvx: 0, kvy: 0, alert: true, fx: -ux, fy: -uy, cooldown: 1, attack: null });
    if (!going) Object.assign(h, { x: this.at.x, y: this.at.y, fx: ux, fy: uy });
    // (It outlives whatever it is shown: a dead goblin ends the room, and the way on is called over the picture.)
    if (e.hp < e.maxHp) this.struck = true;
    (e.maxHp = Math.max(e.maxHp, 600)), (e.hp = e.maxHp);
    if (this.name === 'counter' ? !!e.attack : tt >= LEAD[this.name]) this.acting = true;
    if (!going) return i;
    // (The claws' goblin is held for all three slashes, and never strikes back; the leap's and the pounce's till the blow lands on it.)
    if (this.name === 'claws' || (this.name !== 'counter' && !this.struck)) Object.assign(e, { x: this.at.x + ux * d, y: this.at.y + uy * d, kvx: 0, kvy: 0, cooldown: 1, attack: null });
    if (this.name === 'counter') (i.ax = e.x - h.x), (i.ay = e.y - h.y);
    if (this.name === 'leap' && !this.let) (this.let = true), s.rel!++, (s.sax = ux * d), (s.say = uy * d);
    if (this.name === 'counter' && !this.let && e.attack && e.attack.windup - e.attack.t <= 0.3) (this.let = true), s.rel!++;
    if (this.name === 'claws' && this.taps < 3 && now >= s.next) this.taps++, s.a++, (s.next = now + 0.27);
    if ((this.name === 'pounce' || this.name === 'rupture') && !this.let) {
      // (The rupture's goblin kept at full claw stacks till the pounce is let go.)
      if (this.name === 'rupture') Object.assign(e, { bleedStacks: CLAWS.bleed.most, bleedPer: CLAWS.bleed.perTick, bleedUntil: now + CLAWS.bleed.time, bleedNext: now + SKEWER.every });
      if (s.hold < 0) s.a++, (s.hold = now);
      else if (holdOver(h, s, now)) this.let = true;
      return { ...i, ...presses(s), attackSeq: s.a, attack: !this.let };
    }
    return { ...i, ...presses(s), attackSeq: s.a };
  }

  /** A line for the strip's stamp: what the room says each of the two is doing. */
  state(): string {
    const h = this.g.hero, e = this.focus, a = e?.attack;
    if (!HERO_POSES.includes(this.name)) return a ? `${e!.name ?? (e!.champ ? 'champion ' + e!.champ.id : e!.kind)} ${a.boss ?? a.champ ?? a.kind} ${a.t < a.windup ? 'winds up' : 'lands'}` : `${e?.name ?? ''} ${e?.act ?? ''}`;
    return `${h.act}${h.leap ? ' in the air' : ''}${h.stance ? ' stance' : ''}${h.pounce ? ' pouncing' : ''}${h.heavy && h.act === 'attack' ? ' heavy' : ''} | goblin ${e ? e.act : 'gone'}${a ? ` ${a.kind} in ${Math.max(0, a.windup - a.t).toFixed(2)}` : ''}`;
  }

  /** The stage: one plain goblin kept, the rest taken out; a clear line of floor found for the two of them. */
  private stage(): void {
    const room = this.g.room, h = this.g.hero, d = DIST[this.name];
    // (A plain one, that walks up and stabs: no net, bow, shield or name.)
    const plain = (x: Enemy) => x.kind === 'scrapper' && !x.bow && !x.elite?.length && !x.name && !isDead(x);
    const e = room.enemies.find((x) => plain(x) && (!x.role || x.role === 'fodder')) ?? room.enemies.find(plain) ?? room.enemies.find((x) => !isDead(x) && x.kind !== 'nest');
    room.enemies.splice(0, room.enemies.length, ...(e ? [e] : []));
    room.dread = null;
    // (No grace on arriving: the goblin's blow has to be able to land for the counter to catch it.)
    h.safeT = 0;
    const free = (x: number, y: number) => {
      const p = { x, y, z: h.z ?? 0, kvx: 0, kvy: 0 };
      collide(p, HERO.radius);
      return Math.hypot(p.x - x, p.y - y) < 0.02;
    };
    const way = [[1, 0], [-1, 0], [0, 1], [0, -1]].find(([ux, uy]) => Array.from({ length: Math.ceil((d + 1.5) / 0.5) }, (_, k) => k * 0.5).every((k) => free(h.x + ux * k, h.y + uy * k))) ?? [1, 0];
    this.at = { x: h.x, y: h.y, ux: way[0], uy: way[1] };
    this.focus = e ?? null;
    this.t0 = room.time;
  }
}
