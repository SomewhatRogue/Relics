/**
 * The locked look's effects (docs/design/valley-effects.md), slice 1: the Mage's fire, frost and storm (kind 'spark' and
 * what comes of it) and the arrow, in flat facets. actors3d.ts hands it each bolt and each Mage's hand; the strikes come
 * from the fight's events (news.ts). Two draws in all: what stands and flies, and what lies on the ground. Made only
 * under `?crisp`; `Effects.make()` is nothing otherwise, and every old effect is then exactly as it was.
 */
import * as THREE from 'three';
import { CHARGE, WEAPONS } from '../../../shared/tuning';
import { groundLv } from '../../../shared/heights';
import { castElement } from '../../../sim/channel';
import { chargeFull } from '../../../sim/hero';
import { releaseWindow } from '../../../sim/knacks';
import type { ArenaRoom } from '../../../sim/room';
import { type Bolt, type Hero, isRound } from '../../../sim/types';
import { tapCast } from '../../magetap';
import { STREAM_TOP, streaming } from '../../../sim/stream';
import type { Lerp } from '../actors3d';
import { CRISP } from '../crisp/crispon';
import { type RoomLights, light, newLit } from '../crisp/light';
import { STEEL, wear } from '../crisp/paint';
import * as arrow from './arrow';
import { Facets } from './facets';
import * as fire from './fire';
import * as frost from './frost';
import { Kit, stepOf } from './kit';
import { type Path, isEl, news } from './news';
import { AT, along } from './path';
import { SHADE, STORM_LOW, type El } from './ramps';
import * as storm from './storm';
import { Theirs } from './theirs';
import { HeroSigns } from './herosigns';

/** The most facets that can be up at once, standing and on the ground. */
export const SOLID_MAX = 5000, GROUND_MAX = 1000;
/** How high a shot goes: a spell from the hand down to the chest of what it is thrown at, an arrow a little over that. */
const CHEST = 1.05, ARROW_UP = 1.15, BOW = 0.35;

interface Flight extends Path { id: number; arrow: boolean; ours: boolean; el: El; burst: number; seen: number; stuck: number; on: boolean }
interface Tip { id: string; x: number; y: number; z: number; seen: number }

export class Effects {
  readonly group = new THREE.Group();
  readonly solid = new Facets(SOLID_MAX, false, 0);
  readonly ground = new Facets(GROUND_MAX, true, -1);
  private kit = new Kit(this.solid, this.ground);
  private flights: Flight[] = Array.from({ length: 48 }, () => ({ x: 0, y: 0, z: 0, g: 0, dx: 0, dz: 1, ox: 0, oy: 0, oz: 0, flew: 0, speed: 1, range: 0, seed: 0, id: -1, arrow: false, ours: true, el: 'fire' as El, burst: 0, seen: 0, stuck: 0, on: false }));
  private tips: Tip[] = Array.from({ length: 8 }, () => ({ id: '', x: 0, y: 0, z: 0, seen: -9 }));
  private theirs = new Theirs();
  private signs = new HeroSigns();
  private under = (x: number, z: number): number => this.floor(x, z);
  private now = 0;
  private step = 0;
  private frame = 0;
  private room: ArenaRoom | null = null;
  private wear = wear([STEEL]);
  private lit = newLit();
  private v = new THREE.Vector3();

  /** One if the crisp look is on; nothing at all if not. */
  static make(layer: number, ledge: number, on = CRISP): Effects | null { return on ? new Effects(layer, ledge) : null; }
  /** `layer`: the camera layer they are drawn on, after the figures (hazards3d.ts). `ledge`: a level's height (ground.ts). */
  constructor(layer = 2, private ledge = 0.75) {
    for (const f of [this.solid, this.ground]) f.mesh.layers.set(layer), this.group.add(f.mesh);
  }

  /** The floor's height at a spot. */
  private floor(x: number, z: number): number { return this.room ? groundLv(this.room.map, x, z) * this.ledge : 0; }

  /** Before the actors: the frame's camera, light and telegraphs. `rows`: pixels drawn down the screen. */
  begin(room: ArenaRoom, now: number, cam: THREE.Camera, rows: number, lights: RoomLights, at: { x: number; z: number }): void {
    news.drawing();
    const dt = Math.max(0, now - this.now), k = this.kit;
    (this.room = room), (this.now = now), (this.step = stepOf(now)), this.frame++;
    this.solid.begin(), this.ground.begin(), k.look(cam, rows);
    light(this.wear, this.lit, lights, at.x, this.floor(at.x, at.z), at.z, dt);
    const c = this.wear.uLit.value;
    (k.lit[0] = c.r), (k.lit[1] = c.g), (k.lit[2] = c.b), (k.teles = 0);
    for (const e of room.enemies) {
      const a = e.attack;
      if (!a || e.act !== 'attack' || k.teles >= 8) continue;
      const i = k.teles++ * 3, round = isRound(a.kind);
      (k.tele[i] = round ? a.cx : a.ox + a.dx * a.range * 0.5), (k.tele[i + 1] = round ? a.cy : a.oy + a.dy * a.range * 0.5), (k.tele[i + 2] = round ? a.radius : a.range * 0.6);
    }
  }

  /** A Mage's hand (the wand's or staff's tip): kept for where its spells leave from, and the spell gathering there. */
  hand(h: Hero, tip: THREE.Object3D | null | undefined): void {
    if (!tip) return;
    tip.getWorldPosition(this.v);
    const { x, y, z } = this.v;
    const t = this.tips.find((q) => q.id === h.id) ?? this.tips.reduce((a, b) => (b.seen < a.seen ? b : a));
    (t.id = h.id), (t.x = x), (t.y = y), (t.z = z), (t.seen = this.now);
    const tap = h.weapon === 'wand' ? tapCast(h) : null, held = h.act === 'charge';
    if (!held && !tap?.wind) return;
    // (White only in the room's own window for a perfect release: sim/hero.ts.)
    const w = WEAPONS[h.weapon], at = h.actT + CHARGE.start, need = chargeFull(w, h), full = held && at >= need && at <= need + releaseWindow(h);
    const grow = held ? 0.45 + 0.55 * Math.min(1, at / need) : 0.55 * tap!.k, el = castElement(h), seed = h.id.length + 3;
    (el === 'fire' ? fire : el === 'frost' ? frost : storm).hand(this.kit, x, y, z, grow, full, this.step, seed);
  }

  private flight(id: number): Flight | null {
    for (const f of this.flights) if (f.on && f.id === id) return f;
    return null;
  }
  /** A bolt of the room's. True if it is drawn here (the old one must not be). `base`: the height of the ground it was loosed on. */
  bolt(b: Bolt, base: number): boolean {
    const spell = (b.kind === 'spark' || b.kind === 'lance') && isEl(b.el);
    if (!spell && b.kind !== 'arrow') return false;
    let f = this.flight(b.id);
    const g = this.floor(b.x, b.y);
    if (!f) {
      f = this.flights.find((q) => !q.on) ?? this.flights[0];
      (f.on = true), (f.id = b.id), (f.arrow = !spell), (f.stuck = -1), (f.seed = (b.id % 251) + 1), (f.burst = b.burst), (f.speed = Math.max(1, b.speed)), (f.range = spell ? 0 : b.range), (f.ox = f.oy = f.oz = 0);
      if (spell) f.el = b.el as El;
      f.ours = this.room!.heroes.some((h) => h.id === b.owner);
      const up = base + (spell ? CHEST : ARROW_UP), t = this.tips.find((q) => q.id === b.owner && this.now - q.seen < 0.5);
      if (spell && t) (f.ox = t.x - (b.x - b.dx * b.travelled)), (f.oy = t.y - up), (f.oz = t.z - (b.y - b.dy * b.travelled));
      else if (!spell && f.ours) f.oy = BOW;
    }
    if (b.state !== 'stuck' || f.stuck < 0) (f.x = b.x), (f.z = b.y), (f.y = base + (spell ? CHEST : ARROW_UP)), (f.g = g), (f.dx = b.dx), (f.dz = b.dy), (f.flew = b.travelled);
    f.seen = this.frame;
    const k = this.kit;
    if (b.state === 'stuck') {
      if (f.stuck < 0) f.stuck = this.now;
      arrow.stuck(k, f, f.ours, this.now - f.stuck, this.step);
    } else if (f.arrow) arrow.fly(k, f, f.ours, this.step), arrow.shadow(k, f);
    else {
      if (f.el === 'fire') fire.fly(k, f, b.burst, this.step);
      else if (f.el === 'frost') frost.fly(k, f, b.burst, b.kind === 'lance' ? 0.95 : 1);
      else storm.fly(k, f, b.burst, this.step);
      along(f, f.flew);
      k.patch(AT.x, g + 0.035, AT.z, 0.24 + 0.14 * b.burst, 8, 0.12, 3, SHADE, 120);
    }
    return true;
  }

  /** What the heroes' own signs say (herosigns.ts), and the wand's storm stream, for each Mage with one on. */
  streams(lerp: Lerp): void {
    const room = this.room!;
    this.signs.draw(this.kit, room, this.now, this.step, this.under, lerp);
    for (const h of room.heroes) {
      if (!streaming(h, room.time)) continue;
      const st = h.stream!, built = (Math.min(STREAM_TOP, st.step ?? 1) - 1) / (STREAM_TOP - 1), flare = Math.max(0, 1 - (room.time - st.at) / 0.2), g = this.floor(h.x, h.y), seed = (st.id % 97) + 2;
      let x = h.x + h.fx * 0.4, y = g + 1.3, z = h.y + h.fy * 0.4;
      for (const t of this.tips) if (t.id === h.id && this.now - t.seen < 0.3) (x = t.x), (y = t.y), (z = t.z);
      const e = this.foe(st.id), o = st.hop && e ? this.foe(st.hop) : null;
      if (!e) { storm.stream(this.kit, x, y, z, x + h.fx * (1 + 0.5 * built), y, z + h.fy * (1 + 0.5 * built), false, built, flare, this.step, seed); continue; }
      const [ex, ez] = lerp('e:' + e.id, e.x, e.y), ey = this.floor(ex, ez) + CHEST;
      storm.stream(this.kit, x, y, z, ex, ey, ez, true, built, flare, this.step, seed);
      if (o && this.step % 3 !== 1) storm.fork(this.kit, ex, ey, ez, ...this.chest(lerp('e:' + o.id, o.x, o.y)), 0.026, 0.2, seed + this.step, STORM_LOW, 0.2);
    }
  }
  private chest([x, z]: [number, number]): [number, number, number] { return [x, this.floor(x, z) + CHEST, z]; }
  private foe(id: number): ArenaRoom['enemies'][number] | null {
    if (id) for (const e of this.room!.enemies) if (e.id === id && e.act !== 'dead') return e;
    return null;
  }

  /** After the actors: what flew and is gone, the strikes, and all of it to the card. */
  finish(): void {
    const k = this.kit;
    for (const f of this.flights) if (f.on && f.seen !== this.frame) (f.on = false), this.ended(f);
    for (const s of news.strikes) {
      if (!s.live) continue;
      if (s.fresh) {
        (s.fresh = false), (s.t0 = this.now), (s.g = this.floor(s.x, s.z)), (s.g2 = this.floor(s.x2, s.z2));
        if (s.kind === 'quick' && !s.tail) (s.y = s.g + CHEST), (s.z += 0.3);
        if (s.kind === 'jump') (s.oy = s.g + CHEST), (s.tail = this.fromHand(s));
      } else if (s.kind === 'jump' && s.tail) this.fromHand(s); // (The wand comes down as it goes: the line stays on its tip.)
      const age = this.now - s.t0;
      s.live = s.kind === 'trail' ? arrow.trail(k, s, s.ours, age + 0.001, this.step) : s.el === 'fire' ? fire.strike(k, s, age, this.step) : s.el === 'frost' ? frost.strike(k, s, age) : storm.strike(k, s, age, this.step);
    }
    if (this.room) this.theirs.draw(k, this.room, this.now, this.step, this.under);
    this.solid.end(), this.ground.end();
  }
  /** A jump that starts at a Mage starts at the wand; one from goblin to goblin, at the chest. */
  private fromHand(s: Path): boolean {
    for (const t of this.tips) if (this.now - t.seen < 0.3 && Math.hypot(t.x - s.x, t.z - s.z) < 1.3) return (s.ox = t.x - s.x), (s.oz = t.z - s.z), (s.oy = t.y), true;
    return false;
  }
  /** A flight's end: what it left in the air lives on with the strike it made, or it fizzles where it was (a wall, or as far as it goes). */
  private ended(f: Flight): void {
    if (f.stuck >= 0) return;
    let s = f.arrow ? undefined : news.strikes.find((q) => q.live && q.fresh && !q.tail && q.kind !== 'jump' && q.kind !== 'trail' && Math.hypot(q.x - f.x, q.z - f.z) < 2 + q.r);
    if (s) (s.y = this.floor(s.x, s.z) + CHEST), s.kind === 'quick' && (s.z += 0.3);
    else (s = news.take(f.arrow ? 'trail' : 'quick', f.el, f.x, f.z)), (s.weak = !f.arrow), along(f, f.flew), (s.y = AT.y);
    (s.tail = true), (s.ours = f.ours), (s.dx = f.dx), (s.dz = f.dz), (s.ox = f.ox), (s.oy = f.oy), (s.oz = f.oz), (s.flew = f.flew), (s.speed = f.speed), (s.range = f.range);
  }
}
