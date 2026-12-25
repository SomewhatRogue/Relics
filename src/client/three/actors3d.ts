/**
 * Everyone and everything that moves, placed each frame from the room: heroes, goblins, the freed,
 * hounds, telegraphs, props, chests, drops, shots, javelins, rings on the floor and the way out.
 * Positions are eased between the room's ticks the way the 2D scene eases them (room.prev, alpha).
 */
import { GRAB } from '../../shared/tuning';
import { FISH3D, fishFacing, poseFisher, unFish } from './fishing3d';
import { Effects } from './effects/effects';
import { WandTrails } from './wandtrail3d';
import { DashFx } from './dashfx3d';
import { exitMats } from '../exitmark';
import { makeExitMat } from './exitmat3d';
import * as THREE from 'three';
import type { ArenaRoom } from '../../sim/room';
import type { Hero } from '../../sim/types';
import { asleep } from '../foes';
import { LEDGE_H } from './ground';
import { bodyLv, groundLv, groundTop, isLand, shotLv } from '../../shared/heights';
import { ARENA, levelAt } from '../../shared/arena';
import { clsOf, heroKey, makeHero, type HeroFig } from './heroes3d';
import { poseHero } from './heropose3d';
import { foeLook, makeGoblin, type FoeFig } from './goblins3d';
import { makeKnight, type KnightFig } from './knight3d';
import { clothKey, makeR1, poseR1 } from './route1figs';
import { makeStrawGob } from './straw3d';
import { FOE_LAYER, HERO_LAYER, onLayer } from './xray3d';
import { behindTree } from './behindtree';
import { dress, wornKey, wornOf } from './armour3d';
import { makeSurvivor, poseSurvivor, route1Survivor, survivorLook } from './survivor3d';
import type { VillagerFig } from './villager3d';
import { hempenPhase, isHempen } from './hempen3d';
import { houndKey, houndPlace, makeHoundIn, poseHoundIn } from './houndr1';
import { makeGob } from './gob3d';
import { makeWolf, poseWolf } from './wolf3d';
import { isKeeper3d, keeperLook, makeKeeper } from './doorkeep3d';
import { poseKeeper } from './doorkeeppose3d';
import { isHaulier, makeHaulier } from './haulier3d';
import { cartHeld, poseHaulier } from './haulierpose3d';
import { isListener, makeListener } from './listener3d';
import { poseListener } from './listenerpose3d';
import { isLeechman, makeLeechman } from './leechman3d';
import { poseLeechman } from './leechmanpose3d';
import { makeLogCarry, poseLogCarry } from './logcarry3d';
import { BEASTS, DUMMIES, ROUTE1, SPIDERS, route1Foe, route1Hero } from './route1';
import { makeDummyR1, poseDummyR1 } from './dummy3dr1';
import { makeSpiderR1 } from './spider3dr1';
import { poseSpiderR1 } from './spiderpose3dr1';

/** Route 1's things on the floor, smaller to sit with its smaller heroes. */
const small = <T extends THREE.Object3D>(o: T): T => (ROUTE1 && o.scale.multiplyScalar(0.6), o);
/** How long a blow's mark stays on the floor (s). */
const MARK_TIME = 1.1;
/**
 * The valley has a hundred goblins and more out in it, and making one's figure takes a phone some tens of milliseconds: made
 * all at once they held the page for seconds as you walked in (2026-12-24). Only those near enough to see have a figure
 * (FOE_SEEN tiles); those close by (FOE_NOW) get theirs at once, the rest a few a frame (FOE_MS).
 */
const FOE_SEEN = 72, FOE_NOW = 12, FOE_MS = 4;
import { makeDummy, makeSpider } from './spiders3d';
import { poseFoe } from './foepose3d';
import { makeFolk, makeHound, poseFolk, poseHound } from './folk3d';
import { Pool, type Held } from './pool3d';
import { makeTele, shapeTele } from './teleg3d';
import { beatDown } from './vale/fell';
import { watching } from '../../sim/longdraw';
import { OpenFoes, openPose } from './vale/openfoes3d';
import { strikeShape } from '../../sim/stormshape';
import { sparkShapes } from '../../sim/sparkshape';
import { trackShapes } from '../../sim/trackshape';
import { quakeShapes } from '../../sim/quakeshape';
import { sackShapes } from '../../sim/sackshape';
import { columnShapes } from '../../sim/columnshape';
import { LISTENER } from '../../shared/listentune';
import { caveLook } from '../cavedraw';
import { blastShape } from '../../sim/blastshape';
import { shakeProp } from './prophit3d';
import { makeCart, poseCart } from './cartcard3d';
import { makeChest, makeCoal, makeHole, makePickup, makeProp, poseChest, type ChestFig } from './props3d';
import { makeMatCard } from './matcards';
import { makeBottle, makeCoins, makeLoot } from './loot3d';
import { itemCol } from '../uniquelook';
import { boltLook, makeBolt, makeExit, makeJavelin, makeRing, placeBolt, placeJavelin } from './shots3d';
import { FX_LAYER, surfAt } from './hazards3d';
import { isRound, type EnemyAttack } from '../../sim/types';
import { flashFig, quietTell } from './tell3d';
import { poseGob } from './gobpose3d';
import { relicCol } from '../relicicons';
import type { Figure } from './rig';
import { BOXFIGS } from './look';
import { CRISP, UNDRAWN_LAYER } from './crisp/crispon';
import { CrispHeroes } from './crisp/crispheroes';
import { freed } from './crisp/folkfreed';

/** Heroes are drawn on their own layer, after the rest: as a silhouette wherever a wall or a roof hides them, then over it as themselves. */
export const XRAY_LAYER = 1;
function xray<T extends Figure>(f: T): T {
  f.root.traverse((o) => !o.userData.keep && o.layers.set(XRAY_LAYER));
  return f;
}

export type Lerp = (key: string, x: number, y: number) => [number, number];

export class Actors {
  readonly group = new THREE.Group();
  private heroes = new Pool<HeroFig>(this.group);
  private foes = new Pool<FoeFig>(this.group);
  private folk = new Pool<Figure>(this.group);
  private hounds = new Pool<Figure>(this.group);
  /** The rod's tip while fishing (fishing3d.ts), for the line. */
  fishTip: THREE.Object3D | null = null;
  /** The Mage's wand streaks (wandtrail3d.ts): view3d.ts adds them to the scene and steps them. */
  readonly wands = new WandTrails();
  /** Magic and everything thrown in the locked look (effects/, under `?crisp`), in place of the old ones: view3d.ts begins and finishes each frame. */
  readonly fxs = Effects.make(FX_LAYER, LEDGE_H);
  /** The Rogue's dash, a vanish and a reappearing with afterimages between (dashfx3d.ts): added, stepped and drawn by view3d.ts. */
  readonly dashes = new DashFx();
  /** The heroes drawn at twice the pixels (crisp/, under `?crisp`), over today's figures, which still do the posing. */
  readonly crisp = CRISP ? new CrispHeroes() : null;
  private villagers = new Pool<VillagerFig>(this.group);
  /** The spear runner's line and the horn's rings (vale/openfoes3d.ts). */
  private open = new OpenFoes();
  private teles = new Pool<Held & { root: THREE.Mesh }>(this.group);
  /** Route 1's after-marks: each big blow once (`marked`), where it landed and when. */
  private marked = new WeakSet<object>();
  private marks: { a: EnemyAttack; at: number; floor: number }[] = [];
  private things = new Pool<Held>(this.group);
  private chests = new Pool<ChestFig>(this.group);
  private walked = new Map<string, [number, number, number]>();
  /** The room's clock this frame. */
  private clock = 0;
  private was = 0;

  /** How far (tiles) this thing has walked, for its stride. */
  private stride(key: string, x: number, y: number): number {
    const w = this.walked.get(key);
    if (!w) return this.walked.set(key, [x, y, 0]), 0;
    w[2] += Math.min(1, Math.hypot(x - w[0], y - w[1]));
    w[0] = x;
    w[1] = y;
    return w[2];
  }

  /** One of THE LISTENER's dripstone columns: leaning its way, toppling about its foot along the lean, or broken (as client/columndraw.ts). */
  private column(p: ArenaRoom['props'][number], t: number): void {
    const l = p.lean ?? { x: 0, y: 1 }, n = Math.hypot(l.x, l.y) || 1, lx = l.x / n, lz = l.y / n;
    const o = this.things.get('p' + p.id, p.fallen ? 'colrubble' : 'column', () => ({ root: makeProp(p.fallen ? 'colrubble' : 'column') })).root;
    o.position.set(p.x, 0, p.y);
    o.rotation.set(0, 0, 0);
    if (p.fallen) return void o.rotation.set(0, Math.atan2(lx, lz), 0);
    const k = p.fallAt === undefined ? 0 : Math.min(1, Math.max(0, 1 - (p.fallAt - t) / LISTENER.column.fall)), th = 0.1 + (Math.PI / 2 - 0.1) * k ** 2.6;
    o.quaternion.setFromAxisAngle(new THREE.Vector3(lz, 0, -lx), th);
  }

  update(room: ArenaRoom, meId: string, now: number, lerp: Lerp): void {
    const t = room.time, lift = (z?: number) => (z ?? 0) * LEDGE_H;
    for (const p of [this.heroes, this.foes, this.folk, this.hounds, this.villagers, this.teles, this.things, this.chests]) p.begin();
    this.crisp?.begin(room.heroes, t);
    if (room.map.vale) beatDown(room.heroes, now - this.was);
    this.was = now, (this.clock = t);
    // The figures are flat cards (cards3d.ts) unless ?figs=3d: then these, built from boxes.
    for (const h of room.heroes) if (BOXFIGS || route1Hero(h)) this.hero(h, lerp, now, bodyLv(room.map, h.x, h.y, h.z) * LEDGE_H, room.map, h.id === meId);
    this.crisp?.gobs.begin(now, isLand(room.map) ? (x, z) => groundLv(room.map, x, z) * LEDGE_H : (x, z) => levelAt(room.map, x, z) * LEDGE_H);
    const here = room.map.vale ? room.heroes.find((h) => h.id === meId) : undefined, until = performance.now() + FOE_MS;
    for (const e of room.enemies) {
      const off = here ? Math.hypot(e.x - here.x, e.y - here.y) : 0;
      // (A goblin dead is the crisp one's own to draw, room and all: crisp/crispdead.ts.)
      if (e.act === 'dead' && this.crisp && room.map !== ARENA && this.fell(room, e, now, lerp, off < FOE_SEEN)) continue;
      if ((BOXFIGS || route1Foe(e)) && off < FOE_SEEN) this.foe(room, e, now, lerp, off < FOE_NOW || performance.now() < until);
      // (Route 1: a small goblin's blow has no floor cone; the goblin flashes just before it lands instead: foe().)
      if (e.attack && !e.attack.run && (e.act === 'attack' || (e.boss?.who === 'listener' && e.boss.lmove === 'rise')) && !(route1Foe(e) && quietTell(e))) {
        // A round one on water lies on its surface, with the oil it's about (hazards3d.ts).
        const m = this.teles.get('t' + e.id, '', () => ({ root: makeTele() })).root, a = e.attack;
        const floor = isLand(room.map) ? (isRound(a.kind) ? groundTop(room.map, a.cx, a.cy, a.radius) : bodyLv(room.map, e.x, e.y, e.z)) * LEDGE_H : e.z ? lift(e.z) : isRound(a.kind) ? surfAt(room.map, a.cx, a.cy) : 0;
        m.visible = shapeTele(m, a, now, floor, ROUTE1 ? 1 : 0);
        // (Route 1: a big blow landing leaves its mark on the floor a moment: marks below.)
        if (ROUTE1 && a.t >= a.windup && !this.marked.has(a) && (isRound(a.kind) || a.kind === 'cleave')) this.marked.add(a), this.marks.push({ a: { ...a }, at: now, floor });
      }
    }
    this.crisp?.gobs.end();
    if (!this.open.group.parent) this.group.add(this.open.group);
    this.open.update(room, now, (e) => lerp('e:' + e.id, e.x, e.y));
    // Where big blows landed (route 1): cracks and scorch, and a slam's dust ring, thinning away.
    this.marks = this.marks.filter((k) => now - k.at < MARK_TIME);
    this.marks.forEach((k, i) => {
      const m = this.teles.get('mk' + i, '', () => ({ root: makeTele() })).root;
      m.visible = shapeTele(m, k.a, now, k.floor - 0.005, 1, (now - k.at) / MARK_TIME);
    });
    // A storm's lightning coming: its circle, the striped edge (sim/stormshape.ts, the shape the room judges).
    for (const s of room.strikes ?? []) {
      const a = strikeShape(s, t);
      if (!a) continue;
      const m = this.teles.get('k' + s.id, '', () => ({ root: makeTele() })).root;
      m.visible = shapeTele(m, a, now, 0);
    }
    // The Haulier's sparks coming down (sim/sparkshape.ts, the circles the room judges) and its next cart's lane (sim/trackshape.ts).
    for (const e of room.enemies) [...sparkShapes(e), ...quakeShapes(e), ...sackShapes(e), ...trackShapes(e, t)].forEach((a, i) => {
      const m = this.teles.get('s' + e.id + ':' + i, '', () => ({ root: makeTele() })).root;
      m.visible = shapeTele(m, a, now, 0);
    });
    // THE LISTENER's cave: the torches going out in the dark (cavedraw.ts); each falling column's lane (sim/columnshape.ts).
    caveLook(room, now);
    columnShapes(room.props, t).forEach((a, i) => {
      const m = this.teles.get('col' + i, '', () => ({ root: makeTele() })).root;
      m.visible = shapeTele(m, a, now, 0);
    });
    // A keg, oil or embers about to go up (sim/blastshape.ts, the circle the room judges).
    for (const e of room.enemies) {
      const a = blastShape(e, t);
      if (!a) continue;
      const m = this.teles.get('b' + e.id, '', () => ({ root: makeTele() })).root;
      m.visible = shapeTele(m, a, now, 0);
    }
    // The freed, jointed as the townsfolk are (survivor3d.ts).
    if (!BOXFIGS) for (const s of room.survivors ?? []) {
      if (!route1Survivor(s)) continue;
      const [x, y] = lerp('s:' + s.id, s.x, s.y);
      if (this.crisp) { freed(this.crisp.folk, s, x, y, bodyLv(room.map, x, y, s.z) * LEDGE_H, t, now); continue; }
      const f = this.villagers.get('s' + s.id, survivorLook(s), () => makeSurvivor(s));
      poseSurvivor(f, s, x, y, t, now, this.stride('s' + s.id, x, y));
      f.root.position.set(x, f.root.position.y + bodyLv(room.map, x, y, s.z) * LEDGE_H, y);
    }
    if (BOXFIGS) for (const s of room.survivors ?? []) {
      if (s.gone) continue;
      const [x, y] = lerp('s:' + s.id, s.x, s.y), f = this.folk.get('s' + s.id, '', () => makeFolk(s.id));
      poseFolk(f, s, t, this.stride('s' + s.id, x, y));
      f.root.position.set(x, f.root.position.y + bodyLv(room.map, x, y, s.z) * LEDGE_H, y);
    }
    // THE LEECHMAN's old windlass on the west bank: a drum on two timbers, a crank, a chain (as client/windlassdraw.ts).
    if (room.map.windlass) {
      const w = room.map.windlass, o = this.things.get('windlass', 'windlass', () => ({ root: makeProp('windlass') })).root;
      o.position.set(w.x, 0, w.y);
    }
    for (const p of room.props) {
      if (p.broken) continue;
      if (p.kind === 'column') { this.column(p, t); continue; }
      // THE LEECHMAN's log is the gangway block's trunk (client/staithebox.ts): nothing more to stand here.
      if (p.kind === 'log') continue;
      const carrier = p.lifted ? room.heroes.find((h) => h.lifting === p.id) : undefined, o = this.things.get('p' + p.id, p.kind, () => ({ root: p.kind === 'cart' ? makeCart() : makeProp(p.kind) })).root;
      const hauled = p.heldBy === 'haulier' ? cartHeld(room.enemies, p.x, p.y) : undefined;
      const [x, y] = carrier ? lerp('h:' + carrier.id, carrier.x, carrier.y) : hauled ?? [p.x, p.y];
      o.position.set(x, carrier ? 1.3 : hauled ? hauled[2] : (p.air ?? 0) > 0 ? 0.3 : isLand(room.map) ? groundLv(room.map, x, y) * LEDGE_H : lift(p.z), y);
      if (p.kind === 'cart') poseCart(o, p);
      else o.rotation.set(0, p.spin, (p.air ?? 0) > 0 ? p.spin * 2 : 0);
      if (!carrier) shakeProp(o, p, t);
    }
    (room.map.holes ?? []).forEach((h, i) => this.things.get('hole' + i, '', () => ({ root: makeHole() })).root.position.set(h.x, 0, h.y));
    // (Chests are cards now, drawn the tile way: cards3d.ts, ../chestart.ts.)
    for (const d of room.drops) {
      if (d.owner && d.owner !== meId) continue;
      // Lying on the floor as itself, a glint down its blade now and then (loot3d.ts).
      // (Route 1: smaller, as the heroes are now: Kyle, 2026-11-29, "way too big".)
      const o = this.things.get('d' + d.id, d.item.quality, () => ({ root: small(makeLoot(d.item, itemCol(d.item), d.id)) })).root;
      o.position.set(d.x, bodyLv(room.map, d.x, d.y, levelAt(room.map, d.x, d.y)) * LEDGE_H, d.y);
      o.userData.tick?.(now);
    }
    for (const p of room.pickups) this.things.get('k' + p.id, '', () => ({ root: small(p.gold ? makeCoins(p.gold) : p.mat ? makeMatCard(p.mat) : p.potion ? makeBottle(p.potion) : makePickup(false, undefined, p.relic && relicCol(p.relic))) })).root.position.set(p.x, bodyLv(room.map, p.x, p.y, levelAt(room.map, p.x, p.y)) * LEDGE_H, p.y);
    // (On a land everything in the air or on the floor is at the ground's height there; a shot flies from the level it
    // was loosed at: shared/heights.ts shotLv. It was all drawn at level 0, under a hero stood on a height.)
    const gl = (x: number, y: number) => groundLv(room.map, x, y) * LEDGE_H;
    for (const c of room.coals) this.things.get('o' + c.id, '', () => ({ root: makeCoal() })).root.position.set(c.x, gl(c.x, c.y) + Math.sin(now * 6 + c.id) * 0.02, c.y);
    for (const b of room.bolts) {
      if (this.fxs?.bolt(b, shotLv(room.map, b) * LEDGE_H)) continue;
      // (A hero's arrow drawn to be followed: shots3d.ts makeBolt `ours`.)
      const ours = (b.kind === 'arrow' || b.kind === 'bolt') && room.heroes.some((h) => h.id === b.owner);
      placeBolt(this.things.get('b' + b.id, boltLook(b) + (ours ? ':ours' : ''), () => ({ root: makeBolt(b, ours) })).root, b, shotLv(room.map, b) * LEDGE_H);
    }
    for (const j of room.javelins) if (!this.fxs?.javelin(j)) placeJavelin(this.things.get('j' + j.id, '', () => ({ root: makeJavelin() })).root, j, gl(j.x, j.y));
    // (A wind-up bow's reach is dotted on the overlay, as in the flat view: found3d.ts.)
    room.zones.forEach((z, i) => z.kind !== 'sentry' && z.kind !== 'firewall' && z.kind !== 'stormring' && z.kind !== 'caltrops' && z.kind !== 'blinkburst' && z.kind !== 'taunt' && z.kind !== 'skystrike' && z.kind !== 'trap' && this.things.get('z' + i, String(z.r), () => ({ root: makeRing(z.r, 0xffd27a, true, 0.12) })).root.position.set(z.x, gl(z.x, z.y) + 0.04, z.y));
    // (Snares, smoke and steam, poison and oil: hazards3d.ts.)
    const ex = room.map.exit;
    if (ex && ex.y < 1) this.things.get('exit', String(room.exitOpen), () => ({ root: makeExit(ex.w, room.exitOpen) })).root.position.set(ex.x, 0, ex.y - 0.4);
    // A way out through a side wall: the same stakes (shut), turned to face along it.
    else if (ex && (ex.x < 1 || ex.x + ex.w > room.map.w - 1) && ex.w < 1.5) {
      const e = this.things.get('exit', `side${ex.x < 1 ? 'W' : 'E'}${room.exitOpen}`, () => ({ root: makeExit(ex.h, room.exitOpen) })).root, west = ex.x < 1;
      e.rotation.y = west ? Math.PI / 2 : -Math.PI / 2;
      e.position.set(west ? ex.x - 0.4 : ex.x + ex.w + 0.4, 0, west ? ex.y + ex.h : ex.y);
    }
    // The lit threshold with its arrow out, in front of every way out (../exitmark.ts).
    if (room.exitOpen) exitMats(room.map).forEach((t, i) => this.things.get('exitmat' + i, `${t.w}:${t.d}:${t.out}:${t.dir}`, () => ({ root: makeExitMat(t) })).root.position.set(t.x, 0, t.y));
    for (const p of [this.heroes, this.foes, this.folk, this.hounds, this.villagers, this.teles, this.things, this.chests]) p.end();
  }

  /** One dead that the crisp goblins draw, near enough to (`near`): true, and today's figure is left out of it. */
  private fell(room: ArenaRoom, e: ArenaRoom['enemies'][number], now: number, lerp: Lerp, near: boolean): boolean {
    if (!near) return this.crisp!.gobs.has(e);
    const [x, y] = lerp('e:' + e.id, e.x, e.y);
    return this.crisp!.gobs.dead(e, x, bodyLv(room.map, x, y, e.z) * LEDGE_H, y, room.time, now);
  }

  /** `make`: its figure may be made now if it hasn't one (else it waits for a frame with time to spare). */
  private foe(room: ArenaRoom, e: ArenaRoom['enemies'][number], now: number, lerp: Lerp, make = true): void {
    const lift = (z?: number) => (z ?? 0) * LEDGE_H;
    const r1 = route1Foe(e), straw = r1 && e.kind === 'scrapper' && room.map === ARENA && !BEASTS.has(e.variant ?? ''), look = foeLook(e) + (e.role === 'blower' ? ':blower' : '') + (r1 ? (straw ? ':straw' : ':r1') + (isHempen(e) ? ':p' + hempenPhase(e) : '') + (isKeeper3d(e) ? ':' + keeperLook(e) : '') : '');
    if (!make && !this.foes.has('e' + e.id, look)) return;
    const f = this.foes.get('e' + e.id, look, () => r1 ? (isKeeper3d(e) ? makeKeeper(e) : isHaulier(e) ? makeHaulier(e) : isListener(e) ? makeListener(e) : isLeechman(e) ? makeLeechman(e) : SPIDERS.has(e.kind) ? makeSpiderR1(e) : DUMMIES.has(e.kind) ? makeDummyR1(e) : e.variant === 'wolf' ? makeWolf(e) : e.variant === 'log' ? makeLogCarry(e) : straw ? makeStrawGob(e) : makeGob(e)) : (e.kind === 'spider' || e.kind === 'brood' || e.kind === 'nest' ? makeSpider(e) : e.kind === 'dummy' || e.kind === 'swingDummy' ? makeDummy(e) : makeGoblin(e)));
    const carrier = room.heroes.find((h) => h.carrying === e.id);
    const [x, y] = carrier ? lerp('h:' + carrier.id, carrier.x, carrier.y) : lerp('e:' + e.id, e.x, e.y);
    const walked = this.stride('e' + e.id, x, y), up = carrier ? lift(carrier.z) : bodyLv(room.map, x, y, e.z) * LEDGE_H;
    if (!(r1 ? (isKeeper3d(e) ? poseKeeper : isHaulier(e) ? poseHaulier : isListener(e) ? poseListener : isLeechman(e) ? poseLeechman : SPIDERS.has(e.kind) ? poseSpiderR1 : DUMMIES.has(e.kind) ? poseDummyR1 : e.variant === 'wolf' ? poseWolf : e.variant === 'log' ? poseLogCarry : poseGob) : poseFoe)(f, e, room.time, now, walked)) f.root.visible = false;
    if (e.attack?.run || e.call) openPose(f as FoeFig, e, room.time, now);
    // (Seen through a tree in front of it, as its card was: xray3d.ts.)
    const crisp = r1 && !straw && this.crisp?.gobs.takes(e, x, up, y) ? this.crisp.gobs : null, treed = r1 && e.act !== 'dead' && behindTree(room.map, x, y);
    if (r1) onLayer(f, crisp ? UNDRAWN_LAYER : treed ? FOE_LAYER : 0);
    // A small goblin's tell (route 1, in place of its cone): it flashes pale twice in the last moment of its wind-up.
    if (r1) {
      const a = e.attack, left = a && e.act === 'attack' && quietTell(e) ? a.windup - a.t : -1;
      flashFig(f.root, left > 0 && left < 0.22 && Math.floor(left * 28) % 2 === 0);
    }
    f.root.position.x = x;
    f.root.position.z = y;
    // (On the crisp hero's own hands: they are lower than today's figure's: crisp/borne.ts.)
    f.root.position.y += (carrier ? (crisp ? 0.65 : 1.25) : 0) + up;
    if (carrier && r1) held(f as FoeFig, carrier, now);
    if (carrier) (f.mid.rotation.z = Math.PI / 2), (f.legs[0].rotation.x = Math.sin(now * 14) * 0.6);
    if (asleep(room.map, e)) (f.mid.rotation.z = Math.PI / 2), (f.mid.position.y = 0.15);
    crisp?.foe(e, f, up, room.time, now, walked, treed);
  }

  private hero(h: Hero, lerp: Lerp, now: number, up: number, map: ArenaRoom['map'], me: boolean): void {
    const r1 = route1Hero(h), [x, y] = lerp('h:' + h.id, h.x, h.y), f = this.heroes.get('h' + h.id, heroKey(h) + (r1 ? ':r1' + wornKey(wornOf(h)) + clothKey(h.clothLook) : ''), () => (r1 ? onLayer(dress(makeR1(h.weapon, clsOf(h.weapon), h.look ?? 0, h.clothLook) as KnightFig, wornOf(h)), HERO_LAYER) : xray(makeHero(clsOf(h.weapon), h.look ?? 0, h.weapon))));
    const walked = this.stride('h' + h.id, x, y);
    poseHero(f, h, now, walked);
    // (Route 1's knight: the cloak streams back as he moves, and stirs standing.)
    const cape = (f as Partial<KnightFig>).cape;
    if (cape) poseR1(f as KnightFig, h, now, walked);
    // (It hangs from the shoulders but falls straight down whatever the lean, not tilted out with the body like a board.)
    if (cape) cape.rotation.x = (h.moving ? 0.45 + Math.sin(now * 11) * 0.08 : 0.06 + Math.sin(now * 1.7) * 0.03) - f.mid.rotation.x;
    // Fishing in 2.5D (fishing3d.ts): sat on the bank, the rod out; the tip kept for the line.
    if (r1 && (f as KnightFig).cls === 'MAGE' && !this.fxs) this.wands.track(h, f as KnightFig, now);
    if (r1 && FISH3D.on && FISH3D.s && h.id === FISH3D.who) this.fishTip = poseFisher(f as KnightFig, FISH3D.s, now, fishFacing(x, y, h.fx, h.fy));
    else if (r1) unFish(f as KnightFig);
    f.root.position.set(x, f.root.position.y + up, y);
    if (r1) this.dashes.track(h, f.root, x, up, y, now);
    if (r1) this.crisp?.hero(h, f as KnightFig, x, up, y, now, me);
    // (After the crisp pose: spells gather at the wand's tip as it is drawn this frame, not the last.)
    if (r1) this.fxs?.hand(h, (f as KnightFig).bladeTip);
    // (Not while the view is in down her arrow: it stood in the lens.)
    if (h.hound && r1 && this.crisp && !(me && watching(h, this.clock))) {
      const d = h.hound, [dx, dy] = lerp('d:' + h.id, d.x, d.y), p = houndPlace(h, d, dx, dy, x, y, now);
      this.crisp.hounds.put('d' + h.id, h.houndLook, p, now, bodyLv(map, p.x, p.y, levelAt(map, p.x, p.y)) * LEDGE_H, h.act === 'down' ? { h, x, y } : undefined);
    } else if (h.hound && r1) {
      // (Jointed, in its coat, where it plays: houndr1.ts.)
      const d = h.hound, [dx, dy] = lerp('d:' + h.id, d.x, d.y), p = houndPlace(h, d, dx, dy, x, y, now), g = this.hounds.get('d' + h.id, 'r1' + houndKey(h.houndLook), () => makeHoundIn(h.houndLook));
      poseHoundIn(g, p, this.stride('d' + h.id, p.x, p.y), now, bodyLv(map, p.x, p.y, levelAt(map, p.x, p.y)) * LEDGE_H);
    } else if (h.hound) {
      const d = h.hound, [dx, dy] = lerp('d:' + h.id, d.x, d.y), g = this.hounds.get('d' + h.id, '', makeHound);
      poseHound(g, d, this.stride('d' + h.id, dx, dy));
      g.root.position.set(dx, 0, dy);
    }
  }
}

/**
 * A goblin held overhead (sim/grab.ts): across the hero's raised arms, face up, kicking and clawing at the air; in the
 * slam it goes up a little higher, then over and down in front of them (Kyle, 2026-12-07: still the old flat card).
 */
function held(f: FoeFig, h: Hero, now: number): void {
  const slam = h.act === 'slam' ? Math.min(1, h.actT / GRAB.slamWindup) : 0, up = Math.sin(Math.min(1, slam * 1.6) * Math.PI) * 0.25, down = slam > 0.6 ? (slam - 0.6) / 0.4 : 0;
  f.root.rotation.set(0, Math.atan2(h.fx, h.fy) + Math.PI / 2, 0);
  f.mid.rotation.set(0, 0, Math.PI / 2 - down * 0.6);
  f.root.position.y += up - down * 1.1;
  f.root.position.x += h.fx * down * 0.7;
  f.root.position.z += h.fy * down * 0.7;
  const kick = Math.sin(now * 16) * (1 - down);
  f.legs[0].rotation.x = 0.6 * kick;
  if (f.legs[1]) f.legs[1].rotation.x = -0.6 * kick;
  f.aR.rotation.x = -1.2 + 0.5 * Math.sin(now * 13 + 1);
  f.aL.rotation.x = -1.2 + 0.5 * Math.sin(now * 11);
}
