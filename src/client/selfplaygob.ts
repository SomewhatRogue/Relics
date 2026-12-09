/**
 * One goblin on a still stage, for a close strip of how it looks and how a blow lands on it (docs/selfplay.md;
 * `?selfplay=..&pose=gob-<what>&foe=<kind>[:<variant>][:<affix>+<affix>]`, taken by scripts/watch.cjs --pose=gob-<what>
 * --foe=..). A goblin of that sort is made for the stage (the room's own are taken out), awake and facing the hero:
 *  - `idle`: held where it stands;                `walk`: let go a few tiles off, it comes in and strikes;
 *  - `windup`: the strip starts as its blow does;  `tap`: two light blows on it;
 *  - `heavy`: a held blow let go on it;            `stagger`: stunned, then tapped;
 *  - `knock`: thrown back hard off its feet;       `die`, `dieheavy`: a tap, or a held blow, kills it.
 * `bow` as the variant makes an archer; `way=ne|nw|e|w|n|s` the side of the hero it stands on (ne first). Only for looking: it reaches into the room as no player can.
 */
import { collide } from '../shared/arena';
import { HERO } from '../shared/tuning';
import type { Affix } from '../shared/elites';
import type { Foe } from '../shared/terrain';
import { shove } from '../sim/bodies';
import { isDead } from '../sim/damage';
import { stun } from '../sim/stuns';
import { NO_INTENT, type Enemy, type Intent } from '../sim/types';
import { holdOver, presses } from '../sim/bot/botkit';
import { newSeq } from '../sim/bot/brain';
import type { Game } from './game';

export const isGobPose = (name: string) => name.startsWith('gob-');
/** How far off it stands (tiles): let go to come in, or in the sword's reach. */
const FAR = 3.4, NEAR = 1.2, SETTLE = 0.6;
const FREE = new Set(['walk', 'windup']), HELD = new Set(['heavy', 'dieheavy']);

export class GobPose {
  acting = false;
  focus: Enemy | null = null;
  private s = newSeq(true);
  private t0 = -1;
  private at = { x: 0, y: 0, ux: 1, uy: 0 };
  private taps = 0;
  private let = false;
  private done = false;

  /** `first`: the side of the hero it stands on, if that way is clear (ne, nw, e, w, n, s; ne shows its face and its flank). */
  constructor(private name: string, private spec: string, private g: Game, private first = '') {}

  private get what(): string { return this.name.slice(4); }
  private get dist(): number { return FREE.has(this.what) ? FAR : this.what === 'idle' ? 2.4 : NEAR + (this.focus?.radius ?? 0.3); }

  intent(): Intent {
    const room = this.g.room, h = this.g.hero, now = room.time, w = this.what;
    if (this.t0 < 0) this.stage();
    const e = this.focus, s = this.s, tt = now - this.t0 - SETTLE, { ux, uy } = this.at;
    const i: Intent = { ...NO_INTENT, attackSeq: s.a, rollSeq: s.r, ...presses(s), ax: ux, ay: uy };
    h.hp = h.maxHp;
    Object.assign(h, { x: this.at.x, y: this.at.y });
    if (!e) return i;
    if (!w.startsWith('die')) (e.maxHp = Math.max(e.maxHp, 900)), (e.hp = e.maxHp);
    if (tt < 0) return this.pin(e), i;
    if (w !== 'windup' && !HELD.has(w)) this.acting = true;
    if (w === 'windup' && e.attack) this.acting = true;
    if (!FREE.has(w)) Object.assign(e, { cooldown: 1, attack: e.act === 'attack' ? null : e.attack });
    if (w === 'stagger' && !this.done) (this.done = true), stun(e, undefined, now, 2.4, undefined, 'stunned', true, true);
    if (w === 'knock' && !this.done && tt > 0.15) (this.done = true), stun(e, undefined, now, 1.4, undefined, 'stunned', false, true), shove(e, ux, uy, 11, 1);
    const tapAt = w === 'stagger' ? [0.9, 1.5] : w === 'tap' ? [0.15, 0.85] : w === 'die' ? [0.15] : [];
    if (this.taps < tapAt.length && tt >= tapAt[this.taps] && now >= s.next) this.taps++, s.a++, (s.next = now + 0.27);
    if (HELD.has(w) && !this.let) {
      if (s.hold < 0) s.a++, (s.hold = now);
      else if (holdOver(h, s, now)) this.let = this.acting = true;
      return { ...i, ...presses(s), attackSeq: s.a, attack: !this.let };
    }
    return { ...i, ...presses(s), attackSeq: s.a };
  }

  /** After the room's step: a goblin held on the stage is put back on its mark once a blow's shove is spent. */
  after(): void {
    const e = this.focus, now = this.g.room.time, w = this.what;
    if (!e || isDead(e) || FREE.has(w) || w === 'knock' || now - this.t0 < SETTLE) return;
    if (w === 'idle') Object.assign(e, { act: 'idle', moving: false });
    if (now - e.hitAt > 0.6 && e.act !== 'stunned') this.pin(e);
  }

  /** A line for the strip's stamp: what the room says each of the two is doing. */
  state(): string {
    const h = this.g.hero, e = this.focus, a = e?.attack, now = this.g.room.time;
    if (!e) return 'no goblin';
    const hit = now - e.hitAt < 2 ? ` hit ${(now - e.hitAt).toFixed(2)} ago` : '';
    return `${h.act}${h.heavy && h.act === 'attack' ? ' heavy' : ''} | ${e.variant ?? e.kind} ${e.act}${e.death ? ' ' + e.death : ''}${a ? ` ${a.kind} ${a.t < a.windup ? 'in ' + (a.windup - a.t).toFixed(2) : 'lands'}` : ''}${hit}`;
  }

  private pin(e: Enemy): void {
    const { x, y, ux, uy } = this.at, d = this.dist;
    Object.assign(e, { x: x + ux * d, y: y + uy * d, kvx: 0, kvy: 0, alert: true, fx: -ux, fy: -uy, moving: false });
    if (!FREE.has(this.what)) Object.assign(e, { cooldown: 1 });
  }

  /** The stage: the room's goblins out, a clear line of floor found, the one asked for made on it. */
  private stage(): void {
    const room = this.g.room, h = this.g.hero, [kind, variant, affixes] = this.spec.split(':');
    room.enemies.splice(0, room.enemies.length);
    room.dread = null;
    h.safeT = 0;
    const free = (x: number, y: number) => {
      const p = { x, y, z: h.z ?? 0, kvx: 0, kvy: 0 };
      collide(p, HERO.radius);
      return Math.hypot(p.x - x, p.y - y) < 0.02;
    };
    const need = FAR + 2.5;
    const D = 0.7071, WAYS: Record<string, number[]> = { ne: [D, -D], nw: [-D, -D], e: [1, 0], w: [-1, 0], n: [0, -1], s: [0, 1] };
    const way = [...(WAYS[this.first] ? [WAYS[this.first]] : []), ...Object.values(WAYS)].find(([ux, uy]) => Array.from({ length: Math.ceil(need / 0.5) }, (_, k) => k * 0.5).every((k) => free(h.x + ux * k, h.y + uy * k))) ?? [1, 0];
    this.at = { x: h.x, y: h.y, ux: way[0], uy: way[1] };
    const plan: Foe = { kind: (kind || 'scrapper') as Foe['kind'], x: h.x + way[0] * FAR, y: h.y + way[1] * FAR, awake: true };
    if (variant === 'bow') plan.bow = true;
    else if (variant) plan.variant = variant as Foe['variant'];
    const id = room.wake([plan])[0], e = room.enemies.find((x) => x.id === id) ?? null;
    if (e && affixes) e.elite = affixes.split('+') as Affix[];
    // (One blow from dead, for the deaths.)
    if (e && this.what.startsWith('die')) e.hp = 1;
    this.focus = e;
    this.t0 = room.time;
  }
}
