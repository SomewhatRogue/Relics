/**
 * The locked look's effects (docs/design/valley-effects.md): the Mage's fire, frost and storm, and everything thrown and
 * shot, in flat facets. actors3d.ts hands it each bolt, javelin and hand; the strikes come from the fight's events
 * (news.ts); the rest is read off the room, the same on every screen. Two draws in all: what stands and flies, and what
 * lies on the ground. Made only under `?crisp`; `Effects.make()` is nothing otherwise, and every old effect is as it was.
 */
import * as THREE from 'three';
import { CHARGE, TICK, WEAPONS } from '../../../shared/tuning';
import { groundLv } from '../../../shared/heights';
import { castElement } from '../../../sim/channel';
import { chargeFull } from '../../../sim/hero';
import { releaseWindow } from '../../../sim/knacks';
import type { ArenaRoom } from '../../../sim/room';
import { type Bolt, type Hero, type Javelin, isRound } from '../../../sim/types';
import { tapCast } from '../../magetap';
import { levelAt, waterField } from '../../waterfield';
import { STREAM_TOP, streaming } from '../../../sim/stream';
import type { Lerp } from '../actors3d';
import { CRISP } from '../crisp/crispon';
import { type RoomLights, light, newLit } from '../crisp/light';
import { STEEL, wear } from '../crisp/paint';
import { Bits } from './bits';
import { chains } from './chains';
import { Facets } from './facets';
import * as fire from './fire';
import { CHEST, Flights } from './flights';
import type { Frame, Tip } from './frame';
import * as frost from './frost';
import * as holy from './holy';
import { Javelins } from './javelins';
import { Kit, clamp, stepOf } from './kit';
import { Lodged } from './lodged';
import * as mixes from './mixes';
import * as nets from './nets';
import { type Path, type Strike, news } from './news';
import { Rain } from './rain';
import { STORM, STORM_LOW } from './ramps';
import { Clouds } from './smoke';
import * as storm from './storm';
import { Theirs } from './theirs';
import { Thrown } from './thrown';
import { STREAK, trail } from './trail';
import { HeroSigns } from './herosigns';

/** The most facets that can be up at once, standing and on the ground. */
export const SOLID_MAX = 5000, GROUND_MAX = 1000;
const SAME: Lerp = (_k, x, y) => [x, y];

export class Effects implements Frame {
  readonly group = new THREE.Group();
  readonly solid = new Facets(SOLID_MAX, false, 0);
  readonly ground = new Facets(GROUND_MAX, true, -1);
  readonly k = new Kit(this.solid, this.ground);
  readonly bits = new Bits();
  readonly lodged = new Lodged();
  room!: ArenaRoom;
  now = 0;
  step = 0;
  time = 0;
  frame = 0;
  at: Lerp = SAME;
  private flights = new Flights();
  private javs = new Javelins();
  private rain = new Rain();
  private clouds = new Clouds();
  private theirs = new Theirs();
  private thrown = new Thrown();
  private tips: Tip[] = Array.from({ length: 8 }, () => ({ id: '', x: 0, y: 0, z: 0, seen: -9 }));
  /** The room's last two times and when the second came, to go smoothly between them. */
  private tick = { was: 0, is: -1, mark: 0 };
  private signs = new HeroSigns();
  private under = (x: number, z: number): number => this.floor(x, z);
  private wear = wear([STEEL]);
  private lit = newLit();
  private v = new THREE.Vector3();

  /** One if the crisp look is on; nothing at all if not. */
  static make(layer: number, ledge: number, on = CRISP): Effects | null { return on ? new Effects(layer, ledge) : null; }
  /** `layer`: the camera layer they are drawn on, after the figures (hazards3d.ts). `ledge`: a level's height (ground.ts). */
  constructor(layer = 2, private ledge = 0.75) {
    for (const f of [this.solid, this.ground]) f.mesh.layers.set(layer), this.group.add(f.mesh);
  }

  floor(x: number, z: number): number { return this.room ? groundLv(this.room.map, x, z) * this.ledge : 0; }
  wet(x: number, z: number): boolean { return levelAt(waterField(this.room.map), x, z) > 0; }
  tip(id: string): Tip | null {
    for (const t of this.tips) if (t.id === id && this.now - t.seen < 0.5) return t;
    return null;
  }

  /** Before the actors: the frame's camera, light and telegraphs. `rows`: pixels drawn down the screen. */
  begin(room: ArenaRoom, now: number, cam: THREE.Camera, rows: number, lights: RoomLights, at: { x: number; z: number }): void {
    news.drawing();
    const dt = Math.max(0, now - this.now), k = this.k, c = this.tick;
    (this.room = room), (this.now = now), (this.step = stepOf(now)), this.frame++;
    if (room.time !== c.is) (c.was = Math.abs(room.time - c.is) < 0.3 ? c.is : room.time), (c.is = room.time), (c.mark = now);
    this.time = c.was + (c.is - c.was) * clamp((now - c.mark) / TICK);
    this.solid.begin(), this.ground.begin(), k.look(cam, rows);
    light(this.wear, this.lit, lights, at.x, this.floor(at.x, at.z), at.z, dt);
    const l = this.wear.uLit.value;
    (k.lit[0] = l.r), (k.lit[1] = l.g), (k.lit[2] = l.b), (k.teles = 0);
    for (const e of room.enemies) {
      const a = e.attack;
      if (!a || e.act !== 'attack' || k.teles >= 8) continue;
      const i = k.teles++ * 3, round = isRound(a.kind);
      (k.tele[i] = round ? a.cx : a.ox + a.dx * a.range * 0.5), (k.tele[i + 1] = round ? a.cy : a.oy + a.dy * a.range * 0.5), (k.tele[i + 2] = round ? a.radius : a.range * 0.6);
    }
  }

  /** A hero's weapon's end (a wand's or staff's tip, a mace's head): kept for where spells leave from, and a Mage's spell gathering there. */
  hand(h: Hero, tip: THREE.Object3D | null | undefined): void {
    if (!tip) return;
    tip.getWorldPosition(this.v);
    const { x, y, z } = this.v;
    const t = this.tips.find((q) => q.id === h.id) ?? this.tips.reduce((a, b) => (b.seen < a.seen ? b : a));
    (t.id = h.id), (t.x = x), (t.y = y), (t.z = z), (t.seen = this.now);
    if (WEAPONS[h.weapon].cls !== 'MAGE') return;
    const tap = h.weapon === 'wand' ? tapCast(h) : null, held = h.act === 'charge';
    if (!held && !tap?.wind) return;
    // (White only in the room's own window for a perfect release: sim/hero.ts.)
    const w = WEAPONS[h.weapon], at = h.actT + CHARGE.start, need = chargeFull(w, h), full = held && at >= need && at <= need + releaseWindow(h);
    const grow = held ? 0.45 + 0.55 * Math.min(1, at / need) : 0.55 * tap!.k, el = castElement(h), seed = h.id.length + 3;
    (el === 'fire' ? fire : el === 'frost' ? frost : storm).hand(this.k, x, y, z, grow, full, this.step, seed);
  }

  /** A bolt of the room's. True if it is drawn here (the old one must not be). `base`: the height of the ground it was loosed on. */
  bolt(b: Bolt, base: number): boolean { return this.flights.bolt(this, b, base); }
  javelin(j: Javelin): true { return this.javs.draw(this, j), true; }

  /** What the heroes' own signs say (herosigns.ts), and the wand's storm stream, for each Mage with one on. */
  streams(lerp: Lerp): void {
    const room = this.room;
    this.at = lerp;
    this.signs.draw(this.k, room, this.now, this.step, this.under, lerp);
    for (const h of room.heroes) {
      if (!streaming(h, room.time)) continue;
      const st = h.stream!, built = (Math.min(STREAM_TOP, st.step ?? 1) - 1) / (STREAM_TOP - 1), flare = Math.max(0, 1 - (room.time - st.at) / 0.2), g = this.floor(h.x, h.y), seed = (st.id % 97) + 2;
      const t = this.tip(h.id), x = t ? t.x : h.x + h.fx * 0.4, y = t ? t.y : g + 1.3, z = t ? t.z : h.y + h.fy * 0.4;
      const e = this.foe(st.id), o = st.hop && e ? this.foe(st.hop) : null;
      if (!e) { storm.stream(this.k, x, y, z, x + h.fx * (1 + 0.5 * built), y, z + h.fy * (1 + 0.5 * built), false, built, flare, this.step, seed); continue; }
      const [ex, ez] = lerp('e:' + e.id, e.x, e.y), ey = this.floor(ex, ez) + CHEST;
      storm.stream(this.k, x, y, z, ex, ey, ez, true, built, flare, this.step, seed);
      if (o && this.step % 3 !== 1) storm.fork(this.k, ex, ey, ez, ...this.chest(lerp('e:' + o.id, o.x, o.y)), 0.045, 0.24, seed + this.step, this.step % 3 ? STORM_LOW : STORM, 0.3);
    }
  }
  private chest([x, z]: [number, number]): [number, number, number] { return [x, this.floor(x, z) + CHEST, z]; }
  private foe(id: number): ArenaRoom['enemies'][number] | null {
    if (id) for (const e of this.room.enemies) if (e.id === id && e.act !== 'dead') return e;
    return null;
  }

  /** After the actors: what flew and is gone, the strikes, and all of it to the card. */
  finish(): void {
    this.flights.finish(this);
    this.thrown.draw(this), this.theirs.draw(this), this.rain.draw(this), chains(this);
    for (const s of news.strikes) {
      if (!s.live) continue;
      if (s.fresh) {
        (s.fresh = false), (s.t0 = this.now), (s.g = this.floor(s.x, s.z)), (s.g2 = this.floor(s.x2, s.z2));
        if (s.kind === 'quick' && !s.tail) (s.y = s.g + CHEST), (s.z += 0.3);
        if (s.kind === 'jump') (s.oy = s.g + CHEST), (s.tail = this.fromHand(s));
      } else if (s.kind === 'jump' && s.tail) this.fromHand(s); // (The wand comes down as it goes: the line stays on its tip.)
      s.live = this.strike(s, this.now - s.t0);
    }
    this.lodged.draw(this), this.bits.draw(this), nets.held(this), this.clouds.draw(this);
    this.solid.end(), this.ground.end();
  }
  /** One strike, so long after it landed. False when there is no more of it. */
  private strike(s: Strike, age: number): boolean {
    const { k, step } = this;
    switch (s.kind) {
      case 'trail': return trail(k, s, STREAK[s.thing], 0, age + 0.001, step);
      case 'net': return nets.flat(this, s.x, s.z, s.g, s.r, age, s.seed, s.ours);
      case 'smite': return holy.smite(k, s, age, step);
      case 'quick': case 'burst': case 'fan': case 'jump': return s.el === 'fire' ? fire.strike(k, s, age, step) : s.el === 'frost' ? frost.strike(k, s, age) : storm.strike(k, s, age, step);
      default: return mixes[s.kind](this, s, age);
    }
  }
  /** A jump that starts at a Mage starts at the wand; one from goblin to goblin, at the chest. */
  private fromHand(s: Path): boolean {
    for (const t of this.tips) if (this.now - t.seen < 0.3 && Math.hypot(t.x - s.x, t.z - s.z) < 1.3) return (s.ox = t.x - s.x), (s.oz = t.z - s.z), (s.oy = t.y), true;
    return false;
  }
}
