/**
 * The goblins drawn crisp (docs/design/crisp-figures.md): actors3d.ts asks whether one is (`takes`) and, once today's
 * figure stands posed, undrawn, hands it over (`foe`). Their bodies are pooled: a goblin that dies or goes off the
 * screen gives its body back for the next. A dying one goes back to today's figure, whose death it is (death3d.ts).
 */
import * as THREE from 'three';
import type { Enemy } from '../../../sim/types';
import { SCRAPPER } from '../../../shared/tuning';
import type { FoeFig } from '../goblins3d';
import { HIT } from '../../hitways';
import { CrispGoblin } from './crispgobbody';
import { Walker } from './gait';
import { readGob } from './gobread';
import { CREEP, SCURRY, gobEyes, gobPose, knifePose, recoil, scrambling, type Blow } from './gobmoves';
import { clamp } from './kit';
import { light, newLit, type RoomLights } from './light';
import { FLASH, TAG } from './paint';
import { Shown, copyP, newPose, type KP } from './pose';

/** Its size against today's figure's, so the two stand as tall; how many bodies are kept for the next to come. */
const GROW = 1.45 / 1.35, SPARE = 14;
/** How much of the strike its trail covers (s), and how long the last of it hangs. */
const TRAIL = 0.06, HANG = 0.05;
/** How far (tiles) round it must be off the screen to be left out. */
const ROUND = 1.7;
/** Which goblins have their crisp body: the plain knife goblin, no elite, champion or named one (slice 9 adds the sorts). */
const plain = (e: Enemy) => e.kind === 'scrapper' && e.variant === undefined && !e.bow && !e.boss && !e.champ && !e.name && !e.elite?.length;

class CrispGob {
  readonly body = new CrispGoblin();
  readonly rig = newPose();
  readonly own = newPose();
  readonly final = newPose();
  readonly shown = new Shown();
  readonly walk = new Walker(CREEP, SCURRY);
  readonly lit = newLit();
  f!: FoeFig;
  seen = 0;
  t = NaN;
  scr = 0;
  turning = 0;
  yaw = 0;
  /** The last blow's time in, to tell a new blow from the same; laid out flat last frame. */
  at = 0;
  flat = false;
}

export class CrispGobs {
  private live = new Map<number, CrispGob>();
  private spare: CrispGob[] = [];
  private frame = 0;
  private view = new THREE.Frustum();
  private ball = new THREE.Sphere(new THREE.Vector3(), ROUND);
  private m = new THREE.Matrix4();
  private tail = newPose();
  /** The strike being drawn, for its trail. */
  private s = { a: { windup: 0, active: 0, recover: 0 }, from: 0, to: 0, c: null as CrispGob | null };

  /** `room`: the lights, and whether real shadows are on (crispheroes.ts holds them for both). */
  constructor(private group: THREE.Group, private room: { lights: RoomLights | null; shadows: boolean }) {}
  get any(): boolean { return this.live.size > 0; }
  /** What the camera sees, before anyone is posed (layer.ts). */
  look(cam: THREE.Camera): void { this.view.setFromProjectionMatrix(this.m.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse)); }
  begin(): void { this.frame++; }
  end(): void { for (const [id, c] of this.live) if (c.seen !== this.frame) this.live.delete(id), this.putBy(c); }

  private putBy(c: CrispGob): void {
    this.group.remove(c.body.root);
    const pool = poolOf(c.f);
    if (pool) pool.visible = true;
    c.body.putBy();
    if (this.spare.length < SPARE) this.spare.push(c);
    else c.body.dispose();
  }
  private take(e: Enemy, f: FoeFig): CrispGob {
    const c = this.spare.pop() ?? new CrispGob();
    Object.assign(c, { f, t: NaN, scr: 0, turning: 0, flat: false, at: 0 });
    c.lit.at = -1, (c.walk.phase = (e.id * 0.37) % 1), (c.walk.v = 0);
    c.shown.turn('new', -9, true);
    this.group.add(c.body.root);
    this.live.set(e.id, c);
    return c;
  }

  /** Is this one drawn crisp now: a sort with a body, alive, on the screen? */
  takes(e: Enemy, x: number, up: number, y: number): boolean {
    if (!plain(e) || e.act === 'dead') return false;
    this.ball.center.set(x, up + 0.7, y);
    return this.view.intersectsSphere(this.ball);
  }

  /** Goblin `e`, whose figure of today `f` stands posed: `ground` the height under it, `t` the room's time, `treed` behind a tree. */
  foe(e: Enemy, f: FoeFig, ground: number, t: number, now: number, walked: number, treed: boolean): void {
    let c = this.live.get(e.id);
    const first = !c;
    c ??= this.take(e, f);
    (c.seen = this.frame), (c.f = f);
    const dt = first ? 0 : Math.max(0, now - c.t), b = c.body, at = f.root.position, scale = f.root.scale.x * GROW, yaw = f.root.rotation.y, u = f.root.userData as { hit?: Blow; lit?: boolean; turned?: number }, frozen = e.frozenUntil > t;
    c.t = now;
    const pool = poolOf(f);
    if (pool) pool.visible = !this.room.shadows;
    b.root.visible = f.root.visible;
    if (!f.root.visible) return;

    const full = SCRAPPER.speed / scale;
    c.walk.move(at.x, at.z, yaw, scale, dt, full, e.moving);
    c.scr += ((e.moving && scrambling(e, t, walked) ? 1 : 0) - c.scr) * (1 - Math.exp(-dt / 0.08));
    c.turning += ((Math.abs(Math.atan2(Math.sin(yaw - c.yaw), Math.cos(yaw - c.yaw))) > 0.004 ? 1 : 0) - c.turning) * (1 - Math.exp(-dt / 0.06));
    c.yaw = yaw;

    // (Frozen solid, it stays as it was caught.)
    let key = '', hit = false;
    if (!frozen || first) [key, hit] = this.pose(c, e, t, now, walked);
    b.stand(at.x, at.y, at.z, yaw, scale, 2);
    b.cuts(u.hit && t - u.hit.at < HIT.cuts ? u.hit.n : 0);
    b.pose(c.final);
    this.trail(c, e, hit);
    if (!frozen) b.blow(at.x, at.y, at.z, yaw, now, dt, e.moving ? c.walk.v : 0, c.walk.dx * (c.walk.back ? -1 : 1), c.walk.dz * (c.walk.back ? -1 : 1), (ground - at.y) / scale, key === 'prowl');

    const w = b.wear;
    w.uFl.value = frozen ? FLASH.ice : f.flashed || u.lit ? FLASH.hit : FLASH.none;
    w.uTag.value = treed ? TAG.treed : TAG.foe;
    if (this.room.lights) light(w, c.lit, this.room.lights, at.x, at.y, at.z, dt, 0.7);
  }

  /** This frame's pose into `c.final`: its name, and whether a blow has it reeling. */
  private pose(c: CrispGob, e: Enemy, t: number, now: number, walked: number): [string, boolean] {
    const f = c.f, r = f.mid.rotation, a = e.attack, p = c.shown, h = (f.root.userData as { hit?: Blow }).hit;
    // Laid out flat (thrown, pinned, held overhead, asleep): today's pose, and no easing into or out of it.
    const flat = Math.abs(r.x) > 0.9 || Math.abs(r.z) > 0.9, cut = flat || c.flat;
    c.flat = flat;
    const fresh = e.act === 'attack' && !!a && a.t < c.at;
    c.at = e.act === 'attack' && a ? a.t : 9;
    if (fresh) p.turn('again', now, true);
    const key = flat ? '' : gobPose(c.own, { e, t, walk: c.walk, full: SCRAPPER.speed / (f.root.scale.x * GROW), scr: c.scr, turned: (f.root.userData as { turned?: number }).turned ?? 0, turning: c.turning, was: p.was });
    if (!key) readGob(f, c.rig);
    if (p.turn(key || (flat ? 'flat' : 'rig'), now, cut || key === 'knife') && key === 'knife') knifePose(c.own, a!.t, a!, p.was);
    copyP(c.final, p.show(key ? c.own : c.rig, now));
    // (Today's figure has its recoil in it already.)
    const reeling = !!h && !!key && t - h.at < HIT.holdHeavy + HIT.back;
    if (reeling) recoil(c.final, h, t - h.at, e.id);
    gobEyes(c.final, e, t);
    return [key, reeling];
  }

  /** The knife's pale trail, by the same keys that pose it. */
  private trail(c: CrispGob, e: Enemy, reeling: boolean): void {
    const m = c.body.trail, a = e.attack, s = this.s;
    m.mesh.visible = false;
    if (reeling || e.act !== 'attack' || !a || a.kind !== 'stab' || a.arc <= 40) return;
    (s.to = Math.min(a.t, a.windup + a.active)), (s.from = Math.max(a.windup, a.t - TRAIL)), (s.c = c), Object.assign(s.a, { windup: a.windup, active: a.active, recover: a.recover });
    if (a.t > a.windup + a.active + HANG || s.to - s.from < 0.01) return;
    m.draw(this.swept, clamp(1 - (a.t - s.to) / HANG));
  }
  private swept = (k: number, base: THREE.Vector3, tip: THREE.Vector3): void => {
    const s = this.s, p: KP = this.tail;
    knifePose(p, s.from + (s.to - s.from) * k, s.a, p);
    s.c!.body.blade(p, base, tip);
  };
}

/** Today's figure's dark pool on the floor: wanted under the crisp one only where there are no real shadows. */
function poolOf(f: FoeFig): THREE.Object3D | undefined {
  const u = f.root.userData as { pool?: THREE.Object3D };
  return (u.pool ??= f.root.children.find((o) => (o as THREE.Mesh).isMesh && o.userData.keep));
}
