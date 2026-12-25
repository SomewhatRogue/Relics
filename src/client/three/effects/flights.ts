/**
 * The room's bolts, each in the air as what it is, and what becomes of it when it stops: stuck in the ground or a wall,
 * in a body (lodged.ts), knocked down off a shield (bits.ts), under the water; a net open, a bomb gone off, a light come down.
 */
import { POTIONS } from '../../../shared/potions';
import { HEARTSEEKER, TICK, type Augment } from '../../../shared/tuning';
import type { Bolt } from '../../../sim/types';
import * as fire from './fire';
import type { Frame } from './frame';
import * as frost from './frost';
import * as holy from './holy';
import { clamp } from './kit';
import { flask, gall, lodestone, smokebomb } from './lumps';
import * as nets from './nets';
import { type Path, type Strike, isEl, landed, news } from './news';
import { AT, along, lob, loft, type Arc } from './path';
import { GALL, LODE, SHADE, type El, type Tones } from './ramps';
import { type What, fly, shadow, stuck } from './shafts';
import * as storm from './storm';
import type { Shaft } from './trail';
import { tip } from './turned';

/** How high a spell goes: from the hand down to the chest of what it is thrown at. */
export const CHEST = 1.05;
/** For each thing with a point (and a net): how high it goes, and where it leaves him from: to his right, and up. (Over its first tiles it comes in to the room's own line: path.ts.) */
const FROM: Record<Shaft | 'net', readonly [number, number, number]> = { arrow: [1.15, 0, 0.35], heart: [1.15, 0, 0.35], bolt: [1.15, 0.12, 0.3], knife: [1.08, 0.44, 0.6], dart: [1.1, 0.16, 0.72], javelin: [1.1, 0.4, 0.7], net: [0.95, 0.36, 0.45] };
/** How far off a body a shot is still taken to have gone into it, past a tick's flight (tiles). */
const NEAR = 0.7;
const isShaft = (k: string): k is Shaft => k in FROM && k !== 'net';

interface Flight extends Path {
  id: number; kind: Bolt['kind'] | 'heart' | 'spell'; what: What; el: El; burst: number; seen: number; stuck: number; on: boolean; hits: number;
  /** How far on it is by the room's last two ticks, and when the last came: drawn between them. */
  was: number; is: number; mark: number; tx: number; tz: number; arc: Arc; potion: string; holy: boolean;
}

export class Flights {
  private all: Flight[] = Array.from({ length: 48 }, () => ({
    x: 0, y: 0, z: 0, g: 0, dx: 0, dz: 1, ox: 0, oy: 0, oz: 0, flew: 0, speed: 1, range: 0, seed: 0, id: -1, kind: 'spell' as const, what: { kind: 'arrow' as Shaft, ours: true, el: '' as Augment, seed: 0 }, el: 'fire' as El, burst: 0, seen: 0, stuck: 0, on: false, hits: 0,
    was: 0, is: 0, mark: 0, tx: 0, tz: 0, arc: { x0: 0, y0: 0, z0: 0, x1: 0, y1: 0, z1: 0, up: 0 }, potion: '', holy: false,
  }));

  private begin(e: Frame, b: Bolt, base: number, spell: boolean): Flight {
    const f = this.all.find((q) => !q.on) ?? this.all[0], h = e.room.heroes.find((q) => q.id === b.owner), t = e.tip(b.owner), sx = b.x - b.dx * b.travelled, sz = b.y - b.dy * b.travelled;
    const heart = b.kind === 'arrow' && !!b.charged && b.speed === HEARTSEEKER.speed;
    (f.on = true), (f.id = b.id), (f.kind = spell ? 'spell' : heart ? 'heart' : b.kind), (f.stuck = -1), (f.seed = (Math.abs(b.id) % 251) + 1), (f.burst = b.burst), (f.speed = Math.max(1, b.speed)), (f.range = isShaft(f.kind) ? b.range : 0), (f.ox = f.oy = f.oz = 0), (f.hits = b.hit.length);
    (f.potion = b.potion ?? ''), (f.holy = !!b.holy), (f.is = f.was = b.flight ? b.t : b.travelled), (f.mark = e.now);
    // (A new note each time: the last one may still be stuck in someone.)
    f.what = { kind: isShaft(f.kind) ? f.kind : 'arrow', ours: !!h, el: b.el, seed: f.seed };
    if (spell) {
      f.el = b.el as El;
      if (t) (f.ox = t.x - sx), (f.oy = t.y - (base + CHEST)), (f.oz = t.z - sz);
    } else if (isShaft(f.kind) || f.kind === 'net') {
      const [, side, up] = FROM[f.kind];
      if (f.what.ours) (f.ox = -b.dy * side), (f.oz = b.dx * side), (f.oy = up);
      if (f.what.ours && (f.kind === 'dart' || f.kind === 'heart' || f.kind === 'bolt')) {
        const s = landed('loose', sx + f.ox + b.dx * 0.5, sz + f.oz + b.dy * 0.5);
        (s.thing = f.kind), (s.y = base + FROM[f.kind][0] + up), (s.dx = b.dx), (s.dz = b.dy);
      }
    } else {
      // A lob, from his right hand to its spot; a smite's light, from the mace.
      const a = f.arc, side = h ? 0.42 : 0;
      (a.x0 = b.sx - b.dy * side), (a.z0 = b.sy + b.dx * side), (a.y0 = base + 1.75), (a.x1 = b.tx), (a.z1 = b.ty), (a.y1 = e.floor(b.tx, b.ty) + 0.12), (a.up = loft(Math.hypot(b.tx - b.sx, b.ty - b.sy)));
      if (f.kind === 'smite') t ? ((a.x0 = t.x), (a.y0 = t.y), (a.z0 = t.z)) : h && ((a.x0 = h.x - h.fy * 0.4), (a.z0 = h.y + h.fx * 0.4), (a.y0 = base + 2));
    }
    return f;
  }

  /** One of the room's, this frame. `base`: the height of the ground it was loosed on. False if it is not for these to draw. */
  bolt(e: Frame, b: Bolt, base: number): boolean {
    const spell = (b.kind === 'spark' || b.kind === 'lance') && isEl(b.el);
    if (!spell && (b.kind === 'spark' || b.kind === 'lance' || b.kind === 'orb')) return false;
    const f = this.all.find((q) => q.on && q.id === b.id) ?? this.begin(e, b, base, spell), v = b.flight ? b.t : b.travelled, k = e.k;
    if (v !== f.is) (f.was = f.is), (f.is = v), (f.mark = e.now);
    const at = b.state === 'stuck' ? f.is : f.was + (f.is - f.was) * clamp((e.now - f.mark) / TICK);
    f.seen = e.frame, (f.tx = b.x), (f.tz = b.y);
    if (f.kind === 'smite') return holy.thrown(e, b, clamp(at / Math.max(0.01, b.flight)), f.arc.x0, f.arc.y0, f.arc.z0), true;
    if (!isShaft(f.kind) && f.kind !== 'net' && f.kind !== 'spell') return this.lobbed(e, f, b, clamp(at / Math.max(0.01, b.flight))), true;
    if (b.state !== 'stuck' || f.stuck < 0) (f.x = b.x - b.dx * (f.is - at)), (f.z = b.y - b.dy * (f.is - at)), (f.y = base + (f.kind === 'spell' ? CHEST : FROM[f.kind as Shaft][0])), (f.g = e.floor(f.x, f.z)), (f.dx = b.dx), (f.dz = b.dy), (f.flew = at);
    if (f.kind === 'spell') this.spell(e, f, b);
    else if (f.kind === 'net') this.net(e, f);
    else if (b.state === 'stuck') {
      if (f.stuck < 0) (f.stuck = e.now), this.wet(e, f) && landed('splash', b.x, b.y, 0.6);
      if (!this.wet(e, f)) stuck(k, f, f.what, e.now - f.stuck, e.step);
    } else {
      fly(k, f, f.what, e.step), shadow(k, f, f.what);
      // Gone through someone, and on.
      if (b.hit.length > f.hits) (f.hits = b.hit.length), along(f, f.flew), (landed('nick', b.x - b.dx * 0.4, b.y - b.dy * 0.4, f.kind === 'heart' ? 1 : 0).y = AT.y);
    }
    return true;
  }
  private wet(e: Frame, f: Flight): boolean { return f.flew > f.range * 0.98 && e.wet(f.x, f.z); }

  private spell(e: Frame, f: Flight, b: Bolt): void {
    const k = e.k;
    if (f.el === 'fire') fire.fly(k, f, b.burst, e.step);
    else if (f.el === 'frost') frost.fly(k, f, b.burst, b.kind === 'lance' ? 0.95 : 1);
    else storm.fly(k, f, b.burst, e.step);
    along(f, f.flew), k.patch(AT.x, f.g + 0.035, AT.z, 0.24 + 0.14 * b.burst, 8, 0.12, 3, SHADE, 120);
  }
  private net(e: Frame, f: Flight): void {
    const open = 0.14 + f.flew / 4.2;
    along(f, f.flew);
    nets.thrown(e.k, AT.x, AT.y + 0.25 * Math.min(1, open), AT.z, f.dx, f.dz, f.burst * 0.92, open, 0, f.flew * 0.8, e.step, f.what.ours);
    e.k.patch(AT.x, f.g + 0.035, AT.z, f.burst * 0.7 * Math.min(1, open), 12, 0.2, 3, SHADE, 80);
  }
  private lobbed(e: Frame, f: Flight, b: Bolt, q: number): void {
    const { k, step } = e, a = f.arc, g = e.floor(b.x, b.y), r = b.smokeR ?? b.burst;
    if (b.state === 'well') return this.well(e, f, b);
    holy.mark(k, a.x1, a.z1, a.y1 - 0.12, Math.max(0.5, r), q, MARK[b.kind === 'bomb' ? 'bomb' : b.kind === 'lodestone' ? 'lode' : 'flask']);
    const up = lob(a, q), x = AT.x, y = AT.y, z = AT.z;
    // (Its shadow, small when it is high.)
    k.patch(x, g + 0.036, z, 0.22 - Math.min(0.1, (y - g) * 0.03), 8, 0.1, 3, SHADE, 140);
    tip(b.dx, up * 0.3, b.dy, -b.t * 11 + 1.2, 0.5);
    if (b.kind === 'bomb') gall(k, x, y, z, step);
    else if (b.kind === 'lodestone') lodestone(k, x, y, z);
    else if (b.potion === 'smoke') smokebomb(k, x, y, z, step);
    else flask(k, x, y, z, glass(b.potion ?? 'oil'));
    // A thread of smoke off the fuse.
    if (b.kind === 'bomb' || b.potion === 'smoke') for (let i = 1; i < 6; i++) if (q > i * 0.07) lob(a, q - i * 0.07), k.star(AT.x, AT.y + 0.1 + i * 0.03, AT.z, 0.035 + i * 0.012, 4, 0.8, f.seed + i + step, WISP);
  }
  /** The lodestone down and pulling: it stands spinning, and the ground's dust is drawn in to it in long strokes. */
  private well(e: Frame, f: Flight, b: Bolt): void {
    const { k } = e, g = e.floor(b.x, b.y), reach = 3.4;
    for (let i = 0; i < 14; i++) {
      const t = (e.now * 1.5 + i * 0.37) % 1, c = Math.cos(i * 2.4 + t * 0.7), s = Math.sin(i * 2.4 + t * 0.7), r0 = reach * (1 - t), r1 = r0 * 0.78;
      k.score(b.x + c * r0, b.y + s * r0, b.x + c * r1, b.y + s * r1, g + 0.04, 0.012, 0.05, LODE[4], 60 + Math.round(150 * t));
    }
    tip(1, 6, 0, 0, e.now * 9), lodestone(k, b.x, g + 0.5 + 0.06 * Math.sin(e.now * 14), b.y);
    k.patch(b.x, g + 0.036, b.y, 0.24, 8, 0.1, 3, SHADE, 150);
  }

  /** After the actors: what was in the air and is there no more. */
  finish(e: Frame): void {
    for (const f of this.all) if (f.on && f.seen !== e.frame) (f.on = false), this.ended(e, f);
    // A shield that stopped something with no thing to it (a spell, a blade): only the star on its face.
    for (let i = 0; i < 24; i += 3) {
      const x = news.boards[i], z = news.boards[i + 1], o = news.boards[i + 2] === 2 ? e.room.enemies.find((q) => Math.hypot(q.x - x, q.y - z) < 0.5) : undefined;
      if (o) (landed('board', o.x + o.fx * 0.5, o.y + o.fy * 0.5).y = e.floor(o.x, o.y) + 0.85), (news.boards[i + 2] = 99);
    }
  }
  private ended(e: Frame, f: Flight): void {
    if (f.stuck >= 0) return;
    const { kind } = f;
    if (kind === 'net') return void (nets.caught(e, f.tx, f.tz, f.burst) || landed('net', f.tx, f.tz, f.burst));
    if (kind === 'smite') return void (landed('smite', f.arc.x1, f.arc.z1, f.burst).weak = !f.holy);
    if (kind === 'flask') return void (e.wet(f.arc.x1, f.arc.z1) ? landed('splash', f.arc.x1, f.arc.z1, 1) : landed('pop', f.arc.x1, f.arc.z1).weak = f.potion !== 'smoke');
    if (!isShaft(kind) && kind !== 'spell') return;
    f.flew = f.is, (f.x = f.tx), (f.z = f.tz);
    let s = isShaft(kind) ? undefined : news.strikes.find((q) => q.live && q.fresh && !q.tail && (q.kind === 'quick' || q.kind === 'burst') && Math.hypot(q.x - f.x, q.z - f.z) < 2 + q.r);
    if (isShaft(kind)) this.bit(e, f);
    // What it left in the air lives on with the strike it made, or it fizzles where it was (a wall, or as far as it goes).
    if (s) (s.y = e.floor(s.x, s.z) + CHEST), s.kind === 'quick' && (s.z += 0.3);
    else (s = news.take(isShaft(kind) ? 'trail' : 'quick', f.el, f.x, f.z)), (s.weak = kind === 'spell'), (s.thing = f.what.kind), along(f, f.flew), (s.y = AT.y);
    this.carry(f, s);
  }
  private carry(f: Flight, s: Strike): void {
    (s.tail = true), (s.ours = f.what.ours), (s.dx = f.dx), (s.dz = f.dz), (s.ox = f.ox), (s.oy = f.oy), (s.oz = f.oz), (s.flew = f.flew), (s.speed = f.speed), (s.range = f.range);
  }
  /** Something with a point stopped short: by a shield, or in whoever was next along its line. */
  private bit(e: Frame, f: Flight): void {
    const far = f.speed * TICK * 1.5 + NEAR;
    along(f, f.flew);
    const y = AT.y;
    if (news.boarded(f.tx, f.tz, far + 0.6)) {
      const s = landed('board', f.tx + f.dx * 0.1, f.tz + f.dz * 0.1);
      (s.y = y), (s.dx = f.dx), (s.dz = f.dz);
      return e.bits.drop(e, 'shaft', f.tx - f.dx * 0.3, y, f.tz - f.dz * 0.3, -f.dx * 1.7 - f.dz * 0.9, 3.4, -f.dz * 1.7 + f.dx * 0.9, 1, 1.1, f.what);
    }
    let best: (typeof e.room.enemies)[number] | null = null, near = far;
    for (const o of e.room.enemies) {
      const a = (o.x - f.tx) * f.dx + (o.y - f.tz) * f.dz, c = Math.abs((o.x - f.tx) * f.dz - (o.y - f.tz) * f.dx);
      if (a > -0.8 && a - o.radius < near && c < o.radius + 0.35 && (o.act !== 'dead' || o.actT < 0.15)) (best = o), (near = a - o.radius);
    }
    if (best) e.lodged.into(e, f.what, best, f.dx, -0.12, f.dz);
  }
}
/** Where each will come down, marked in its own colour. */
const MARK = { bomb: GALL[4], lode: LODE[4], flask: 0xb8b2c0 } as const;
const WISP: Tones = [0x5a5560, 0x8f8a94];
/** A flask's glass, tinted by what is in it. */
const GLASS = new Map<string, Tones>();
function glass(p: string): Tones {
  let t = GLASS.get(p);
  if (!t) {
    const c = parseInt((POTIONS[p as keyof typeof POTIONS] ?? POTIONS.oil).col.slice(1), 16), at = (m: number, w: number) => { let o = 0; for (const s of [16, 8, 0]) o |= Math.round(Math.min(255, ((c >> s) & 255) * m + 255 * w)) << s; return o; };
    GLASS.set(p, (t = [at(0.3, 0), at(0.55, 0), at(0.85, 0), at(0.8, 0.25), 0xffffff]));
  }
  return t;
}
