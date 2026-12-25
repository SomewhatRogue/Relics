/**
 * Who else is about, beside the room's fighters (actors3d.ts): the map's people (Wickhold's folk, Hew,
 * the dead on the field: npcs3d.ts and work3d.ts), other players' heroes in town (drawn only, never in
 * the room), a Mage's blink image flickering where they stood until it goes, and the yard's cage.
 */
import * as THREE from 'three';
import { ARENA, levelAt, npcAt, type GameMap } from '../../shared/arena';
import { bodyLv } from '../../shared/heights';
import { LEDGE_H } from './ground';
import { makeFolk } from './folk3d';
import type { ArenaRoom } from '../../sim/room';
import type { Hero } from '../../sim/types';
import { clsOf, heroKey, makeHero, type HeroFig } from './heroes3d';
import { poseHero } from './heropose3d';
import { GHOST, M } from './mats';
import { makeNpc, type NpcFig } from './npcs3d';
import { letGo, Pool } from './pool3d';
import { flash, part, type Figure } from './rig';
import { poseNpc } from './work3d';
import { BOXFIGS } from './look';
import { ROUTE1, route1Hero } from './route1';
import { clothKey, makeR1, poseR1 } from './route1figs';
import { houndKey, houndPlace, makeHoundIn, poseHoundIn } from './houndr1';
import { dress, wornKey, wornOf } from './armour3d';
import { TownHounds } from './townhounds3d';
import { companion } from '../idlehound';
import type { KnightFig } from './knight3d';
import { makeVillager, poseVillager } from './villager3d';
import { HUNG3, makeRack, showRack, type RackFig } from './rack3d';
import { makeStrawGob } from './straw3d';
import { rackMen } from '../rackdraw';
import { RACK } from '../../shared/practice';
import type { Enemy } from '../../sim/types';
import type { Npc } from '../../shared/arena';
import { rest } from './rig';
import { waiting } from '../../sim/practice';
import { KEEP_GOB } from '../keepgob';
import type { CrispFolks } from './crisp/crispfolk';
import type { CrispHeroes } from './crisp/crispheroes';
import { faced } from './crisp/folkfacing';

export class People {
  readonly group = new THREE.Group();
  private npcs = new Pool<NpcFig>(this.group);
  private others = new Pool<HeroFig>(this.group);
  private hounds = new Pool<Figure>(this.group);
  private dogs = new TownHounds(this.group);
  private decoys = new Pool<HeroFig>(this.group);
  private walked = new Map<string, [number, number, number]>();
  /** `crisp`: the figures drawn at twice the pixels (crisp/crispheroes.ts), which take other players, the images and every hound. */
  constructor(private readonly crisp: CrispHeroes | null = null) {}
  /** The yard's cage, someone in it swaying (the flat scene's cage). */
  private cage: THREE.Group | null = null;
  /** The yard's straw-man rack and Pell's board (rack3d.ts). */
  private rack: RackFig | null = null;
  /** The watch's two ropes from their hands to the rack's bar. */
  private watchRopes: THREE.Group | null = null;

  private stride(key: string, x: number, y: number): number {
    const w = this.walked.get(key);
    if (!w) return this.walked.set(key, [x, y, 0]), 0;
    w[2] += Math.min(1, Math.hypot(x - w[0], y - w[1]));
    w[0] = x;
    w[1] = y;
    return w[2];
  }

  /** `crisp`: the townsfolk drawn crisp (crisp/crispfolk.ts, under `?crisp`), in place of today's figures. */
  update(room: ArenaRoom, map: GameMap, others: Hero[], now: number, crisp: CrispFolks | null = null): void {
    for (const p of [this.npcs, this.others, this.decoys, this.hounds]) p.begin();
    // Flat cards stand for all of these (cards3d.ts) unless ?figs=3d.
    if (BOXFIGS) this.boxes(room, map, others, now);
    // (Route 1's test: the townsfolk as jointed figures, villager3d.ts; their cards go blank, cards3d.ts.)
    else if (ROUTE1)
      (map.npcs ?? []).forEach((n, i) => {
        const at = npcAt(n, room.time), key = 'n' + i + n.name;
        // (Not the goblin the Keeping Room keeps: he is no townsman.)
        if (crisp && n.look !== KEEP_GOB) return crisp.person(map.name + key, n, { ...faced(map, n, at), still: !n.walking && (!!at.still || !n.path || n.heldAt !== undefined) }, bodyLv(room.map, at.x, at.y, levelAt(room.map, at.x, at.y)) * LEDGE_H + (n.lift ?? 0) / 16, now);
        const f = this.npcs.get(key, 'r1' + n.look, () => makeVillager(n.look));
        poseVillager(f as ReturnType<typeof makeVillager>, { ...n, path: at.still ? undefined : n.path }, at.fx, at.fy, at.x, now, this.stride(key, at.x, at.y));
        // (Stood on the ground's height there, as the heroes are: at level 0 their legs sank into the raised square.)
        f.root.position.set(at.x, f.root.position.y + bodyLv(room.map, at.x, at.y, levelAt(room.map, at.x, at.y)) * LEDGE_H, at.y);
      });
    // Other players about the town, jointed as your own hero is (route1figs.ts).
    if (ROUTE1) for (const h of others) {
      if (!route1Hero(h)) continue;
      const key = 'o' + h.id, f = this.others.get(key, 'r1' + h.weapon + (h.look ?? 0) + wornKey(wornOf(h)) + clothKey(h.clothLook), () => dress(makeR1(h.weapon, clsOf(h.weapon), h.look ?? 0, h.clothLook) as KnightFig, wornOf(h)));
      // (Posed as your own hero is, actors3d.ts: poseHero first, which stands the figure back on the ground each frame.
      // Without it the ground's height was added again every frame, and other players flew up off the screen on any
      // raised ground, Kyle 2026-12-01: "I can see their names but not their feet ... they fly up on the screen".)
      const walked = this.stride(key, h.x, h.y);
      poseHero(f, h, now, walked);
      poseR1(f as KnightFig, h, now, walked);
      const lift = bodyLv(room.map, h.x, h.y, levelAt(room.map, h.x, h.y)) * LEDGE_H;
      f.root.position.set(h.x, f.root.position.y + lift, h.y);
      this.crisp?.hero(h, f as KnightFig, h.x, lift, h.y, now, false);
      // Their Ranger's hound at heel, as this screen walks it (idlehound.ts), jointed too (houndr1.ts).
      const d = companion(h, now);
      if (!d) continue;
      const p = houndPlace(h, d, d.x, d.y, h.x, h.y, now);
      if (this.crisp) { this.crisp.hounds.put('o' + h.id, h.houndLook, p, now, bodyLv(room.map, p.x, p.y, levelAt(room.map, p.x, p.y)) * LEDGE_H); continue; }
      const g = this.hounds.get('d' + h.id, 'r1' + houndKey(h.houndLook), () => makeHoundIn(h.houndLook));
      poseHoundIn(g, p, this.stride('d' + h.id, p.x, p.y), now, bodyLv(room.map, p.x, p.y, levelAt(room.map, p.x, p.y)) * LEDGE_H);
    }
    // A Mage's blink image where they stood: their own jointed figure, stood still, in the violet see-through ghost,
    // flickering and thinning in its last half second (Kyle, 2026-12-07: still the old flat sprite).
    if (ROUTE1) for (const h of room.heroes) {
      if (!(h.decoyUntil > room.time) || !route1Hero(h)) continue;
      if (this.crisp) { this.crisp.image(h, h.decoyX, bodyLv(room.map, h.decoyX, h.decoyY, levelAt(room.map, h.decoyX, h.decoyY)) * LEDGE_H, h.decoyY, now, h.decoyUntil - room.time); continue; }
      const key = 'v' + h.id, f = this.decoys.get(key, 'r1' + h.weapon + (h.look ?? 0) + wornKey(wornOf(h)) + clothKey(h.clothLook), () => dress(makeR1(h.weapon, clsOf(h.weapon), h.look ?? 0, h.clothLook) as KnightFig, wornOf(h)));
      const still = { ...h, act: 'idle' as const, actT: 0, moving: false, blocking: false, x: h.decoyX, y: h.decoyY };
      poseHero(f, still, now, 0);
      poseR1(f as KnightFig, still, now, 0);
      flash(f, true, GHOST);
      f.root.position.set(h.decoyX, f.root.position.y + bodyLv(room.map, h.decoyX, h.decoyY, levelAt(room.map, h.decoyX, h.decoyY)) * LEDGE_H, h.decoyY);
      const left = h.decoyUntil - room.time;
      f.root.visible = Math.sin(room.time * 18) > -0.5 && (left > 0.5 || Math.floor(now * 20) % 2 === 0);
    }
    // Maeve's hound at the lodge, her runner, Tollan's farm dog: jointed too (townhounds3d.ts).
    if (ROUTE1) this.dogs.update(this.crisp, room.map, others.length ? [...room.heroes, ...others] : room.heroes, room.enemies.some((e) => !!e.name && e.act !== 'dead'), now);
    if (ROUTE1 && !BOXFIGS) this.yard(room, map, now, crisp);
    for (const p of [this.npcs, this.others, this.decoys, this.hounds]) p.end();
    if (map === ARENA && !this.cage) this.group.add((this.cage = cage()));
    if (map !== ARENA && this.cage) this.group.remove(this.cage), (this.cage = null);
    if (this.cage) this.cage.children[0].position.x = Math.floor(now * 0.7) % 4 === 0 ? 0.06 : 0;
    // (Whoever is in it, crisp too.)
    if (this.cage && crisp) (this.cage.children[0].visible = false), crisp.person('caged', { name: '', talk: '', x: ARENA.cage.x, y: ARENA.cage.y, look: 'survivor', mute: true }, { x: ARENA.cage.x, y: ARENA.cage.y, fx: 0, fy: 1, still: true }, 0, now, 7003, { led: false, thanks: 0, fallen: 0 });
    if (map === ARENA && !this.rack) this.group.add((this.rack = makeRack()).root);
    if (map !== ARENA && this.rack) letGo(this.rack.root), (this.rack = null);
    if (this.rack) showRack(this.rack, waiting(room));
  }

  /**
   * The yard's straw men waiting on the rack and the two of the watch holding its ropes, jointed (Kyle, 2026-12-07:
   * "the old sprites still in the training yard"): the straw goblin the practice fights use (straw3d.ts), stood at
   * the rack or hung from its bar, swaying; the watch as the town's guards (villager3d.ts), a rope from each to the bar.
   */
  private yard(room: ArenaRoom, map: GameMap, now: number, crisp: CrispFolks | null): void {
    if (map !== ARENA) {
      if (this.watchRopes) this.group.remove(this.watchRopes), (this.watchRopes = null);
      return;
    }
    const front = RACK.y + RACK.h - 0.05;
    for (const m of rackMen(waiting(room))) {
      const f = this.npcs.get('rk' + m.i, 'straw', () => makeStrawGob({ id: 7000 + m.i, kind: 'scrapper', fx: 0, fy: 1 } as unknown as Enemy) as unknown as NpcFig);
      rest(f);
      const sway = m.hung ? Math.sin(now * 1.1 + m.i * 1.3) * 0.06 : 0;
      f.root.rotation.set(0, 0, sway);
      f.root.position.set(m.x, m.hung ? HUNG3 : 0, front + 0.05);
      // Hung: the legs dangling, the arms slack, the head dropped; stood: propped, a little slumped.
      for (const L of f.legs) L.rotation.x = m.hung ? 0.12 : 0;
      f.aR.rotation.z = -0.08, f.aL.rotation.z = 0.08;
      f.head.rotation.x = m.hung ? 0.5 : 0.25;
      f.mid.rotation.x = m.hung ? 0 : 0.12;
    }
    RACK.watch.forEach((w, i) => {
      if (crisp) return crisp.person('rw' + i, { name: 'THE WATCH', talk: '', x: w.x, y: w.y, look: 'guard', mute: true }, { x: w.x, y: w.y, fx: i ? -1 : 1, fy: -0.4, still: true }, 0, now);
      const f = this.npcs.get('rw' + i, 'r1guard', () => makeVillager('guard'));
      poseVillager(f as ReturnType<typeof makeVillager>, { name: 'THE WATCH', x: w.x, y: w.y, look: 'guard', mute: true } as unknown as Npc, i ? -1 : 1, -0.4, w.x, now, 0);
      f.root.position.set(w.x, f.root.position.y, w.y);
    });
    if (!this.watchRopes) this.group.add((this.watchRopes = watchRopes(front)));
  }

  private boxes(room: ArenaRoom, map: GameMap, others: Hero[], now: number): void {
    (map.npcs ?? []).forEach((n, i) => {
      const at = npcAt(n, room.time), key = 'n' + i + n.name, f = this.npcs.get(key, n.look, () => makeNpc(n.look));
      poseNpc(f, { ...n, path: at.still ? undefined : n.path }, at.fx, at.fy, at.x, now, this.stride(key, at.x, at.y));
      f.root.position.set(at.x, f.root.position.y, at.y);
    });
    for (const h of others) {
      const f = this.others.get('o' + h.id, heroKey(h), () => makeHero(clsOf(h.weapon), h.look ?? 0, h.weapon));
      poseHero(f, h, now, this.stride('o' + h.id, h.x, h.y));
      f.root.position.set(h.x, f.root.position.y, h.y);
    }
    for (const h of room.heroes) {
      if (!(h.decoyUntil > room.time)) continue;
      const f = this.decoys.get('v' + h.id, heroKey(h), () => makeHero(clsOf(h.weapon), h.look ?? 0, h.weapon));
      poseHero(f, { ...h, act: 'idle', actT: 0, moving: false, blocking: false }, now, 0);
      flash(f, true, GHOST);
      f.root.position.set(h.decoyX, 0, h.decoyY);
      // Flickering, and thinning in its last half second.
      const left = h.decoyUntil - room.time;
      f.root.visible = Math.sin(room.time * 18) > -0.5 && (left > 0.5 || Math.floor(now * 20) % 2 === 0);
    }
  }

  clear(): void {
    for (const p of [this.npcs, this.others, this.decoys]) p.clear();
    if (this.cage) letGo(this.cage), (this.cage = null);
    if (this.rack) letGo(this.rack.root), (this.rack = null);
    this.walked.clear();
  }
}

/** Bars round someone caged, a rail top, middle and bottom. */
function cage(): THREE.Group {
  const g = new THREE.Group(), bar = M(0x6a6470), rail = M(0x57525e), c = ARENA.cage;
  g.position.set(c.x, 0, c.y);
  g.add(makeFolk(3).root);
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    part(g, 0.05, 1.5, 0.05, bar, Math.cos(a) * 0.72, 0.75, Math.sin(a) * 0.72);
  }
  for (const y of [0.05, 0.75, 1.5]) for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
    part(g, 0.58, 0.05, 0.05, rail, Math.cos(a) * 0.68, y, Math.sin(a) * 0.68, 0, -a + Math.PI / 2);
  }
  return g;
}

/** The watch's ropes: from each one's hands up to the rack's bar at its near end, sagging a little. */
function watchRopes(front: number): THREE.Group {
  const g = new THREE.Group(), mat = new THREE.LineBasicMaterial({ color: 0xa08a5a });
  RACK.watch.forEach((w, i) => {
    const hx = w.x + (i ? -0.25 : 0.25), hy = 0.85, hz = w.y + 0.05, bx = i ? RACK.x + RACK.w - 0.25 : RACK.x + 0.25, by = 1.9, bz = front;
    const pts = Array.from({ length: 13 }, (_, k) => {
      const t = k / 12;
      return new THREE.Vector3(hx + (bx - hx) * t, hy + (by - hy) * t - Math.sin(t * Math.PI) * 0.18, hz + (bz - hz) * t);
    });
    g.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), mat));
  });
  return g;
}
