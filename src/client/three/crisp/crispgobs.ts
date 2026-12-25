/**
 * The goblins drawn crisp (docs/design/crisp-figures.md): actors3d.ts asks whether one is (`takes`) and, once today's
 * figure stands posed, undrawn, hands it over (`foe`). Their bodies are pooled: a goblin that is gone or goes off the
 * screen gives its body back for the next. A dying one keeps the body it had till the ground closes over it (`dead`, crispdead.ts).
 */
import * as THREE from 'three';
import type { Enemy } from '../../../sim/types';
import { SCRAPPER } from '../../../shared/tuning';
import type { FoeFig } from '../goblins3d';
import { LOWU } from '../lowcam3d';
import { HIT } from '../../hitways';
import { Dead, deadLook } from './crispdead';
import type { Floor } from './crispfallen';
import { readGob } from './gobread';
import { sortOf, type GobSort } from './gobarms';
import { gobEyes, gobPose, recoil, scrambling, type Blow } from './gobmoves';
import { marksOf } from './gobmarks';
import { GROW, CrispGob } from './gobone';
import { odd } from './gobodd';
import { FLUNG, string, type Swing } from './gobways';
import { clamp } from './kit';
import { light, type RoomLights } from './light';
import { FLASH, TAG } from './paint';
import { copyP, newPose, type KP } from './pose';

/** How many bodies are kept for the next to come. */
const SPARE = 14;
/** How much of the strike its trail covers (s), and how long the last of it hangs. */
const TRAIL = 0.06, HANG = 0.05;
/** The most time its rags are stepped by in a frame (s): two steps, one less on a slow frame than a hero's cloak. And further from the eye than `far` (tiles; only the low view has any), where they are a pixel or two, one step one frame in three. */
const RAGS = { most: 2 / 60, far: 30, step: 1 / 60 };
/** How far (tiles) round it must be off the screen to be left out. */
const ROUND = 1.7;

export class CrispGobs {
  private live = new Map<number, CrispGob>();
  private spare: CrispGob[] = [];
  private frame = 0;
  private view = new THREE.Frustum();
  private ball = new THREE.Sphere(new THREE.Vector3(), ROUND);
  private m = new THREE.Matrix4();
  private eye = new THREE.Vector3();
  private tail = newPose();
  private fallen: Dead;
  /** The strike being drawn, for its trail. */
  private s = { a: { windup: 0, active: 0, recover: 0, kind: 'stab' as Swing['kind'] }, from: 0, to: 0, c: null as CrispGob | null };

  /** `room`: the lights, and whether real shadows are on (crispheroes.ts holds them for both). */
  constructor(private group: THREE.Group, private room: { lights: RoomLights | null; shadows: boolean }) { group.add((this.fallen = new Dead(room)).blood.group); }
  get any(): boolean { return this.live.size > 0; }
  /** What the camera sees, before anyone is posed (layer.ts). */
  look(cam: THREE.Camera): void { this.eye.copy(cam.position), this.view.setFromProjectionMatrix(this.m.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse)); }
  /** `floor`: the ground's height at a spot. */
  begin(now = 0, floor: Floor = () => 0): void { this.frame++, (this.floor = floor), this.fallen.begin(now, floor); }
  end(): void {
    for (const [id, c] of this.live) if (c.seen !== this.frame) this.live.delete(id), this.putBy(c);
    this.fallen.end();
  }
  private floor: Floor = () => 0;

  private putBy(c: CrispGob): void {
    this.group.remove(c.body.root);
    const pool = c.f && poolOf(c.f);
    if (pool) pool.visible = true;
    if (c.f) c.f.mid.visible = true;
    c.body.putBy();
    if (this.spare.length >= SPARE) this.group.remove(this.spare[0].body.root), this.spare.shift()!.body.dispose();
    this.spare.push(c);
  }
  private take(e: Enemy, f: FoeFig | null, sort: GobSort, marks: string): CrispGob {
    const i = this.spare.findIndex((s) => s.sort === sort && s.marks === marks), c = i < 0 ? new CrispGob(sort, marks) : this.spare.splice(i, 1)[0];
    if (c.fall) (c.fall = null), c.body.whole();
    Object.assign(c, { f, t: NaN, scr: 0, turning: 0, flat: false, at: 0 });
    c.lit.at = -1, (c.walk.phase = (e.id * 0.37) % 1), (c.walk.v = 0);
    c.shown.turn('new', -9, true);
    this.group.add(c.body.root);
    this.live.set(e.id, c);
    return c;
  }

  /** Is this one drawn crisp now: a sort with a body, alive, on the screen? */
  takes(e: Enemy, x: number, up: number, y: number): boolean {
    return e.act !== 'dead' && sortOf(e) !== null && this.sees(x, up, y);
  }
  private sees(x: number, up: number, y: number): boolean {
    this.ball.center.set(x, up + 0.7, y);
    return this.view.intersectsSphere(this.ball);
  }
  /** A dead one that is drawn here (seen or not): nothing of today's figure is wanted for it. */
  has = (e: Enemy): boolean => deadLook(e, this.live.get(e.id)?.fall?.look ?? this.fallen.known(e.id)) !== null;
  dead(e: Enemy, x: number, up: number, y: number, t: number, now: number): boolean {
    let c = this.live.get(e.id);
    const look = deadLook(e, c?.fall?.look ?? this.fallen.known(e.id));
    if (!look) return false;
    if (e.actDur - e.actT <= 0 || !this.sees(x, up, y)) return true;
    const fresh = !c;
    c ??= this.take(e, null, sortOf(e)!, marksOf(e));
    c.seen = this.frame;
    this.fallen.draw(c, e, look, x, up, y, t, now, this.floor, fresh);
    return true;
  }

  /** Goblin `e`, whose figure of today `f` stands posed: `ground` the height under it, `t` the room's time, `treed` behind a tree. */
  foe(e: Enemy, f: FoeFig, ground: number, t: number, now: number, walked: number, treed: boolean): void {
    const sort = sortOf(e) ?? '', marks = marksOf(e);
    let c = this.live.get(e.id);
    if (c && (c.sort !== sort || c.marks !== marks || c.fall)) this.live.delete(e.id), this.putBy(c), (c = undefined);
    const first = !c;
    c ??= this.take(e, f, sort, marks);
    if (c.f && c.f !== f) c.f.mid.visible = true;
    (c.seen = this.frame), (c.f = f);
    const dt = first ? 0 : Math.max(0, now - c.t), b = c.body, at = f.root.position, scale = f.root.scale.x * GROW * (e.champ ? e.scale ?? 1 : 1), yaw = f.root.rotation.y, u = f.root.userData as { hit?: Blow; lit?: boolean; turned?: number }, frozen = e.frozenUntil > t;
    (c.t = now), (c.scale = scale);
    const pool = poolOf(f);
    if (pool) pool.visible = !this.room.shadows;
    // (Today's figure is only read from here on: hidden, so no pass walks its parts. putBy shows it again, for its death.)
    f.mid.visible = false;
    b.root.visible = f.root.visible && !e.under;
    if (!b.root.visible) return;

    const full = SCRAPPER.speed / scale;
    c.walk.move(at.x, at.z, yaw, scale, dt, full, e.moving);
    c.scr += ((e.moving && c.ways.scrambles && scrambling(e, t, walked) ? 1 : 0) - c.scr) * (1 - Math.exp(-dt / 0.08));
    c.turning += ((Math.abs(Math.atan2(Math.sin(yaw - c.yaw), Math.cos(yaw - c.yaw))) > 0.004 ? 1 : 0) - c.turning) * (1 - Math.exp(-dt / 0.06));
    c.yaw = yaw;

    // (Frozen solid, it stays as it was caught.)
    let key = '', hit = false;
    if (!frozen || first) {
      [key, hit] = this.pose(c, e, t, now);
      // (An archer tips its bow away from the way it is turned, so the bow never crosses its face from where you are.)
      if (sort === 'bow') (c.tip += ((Math.sin(yaw) < -0.15 ? -1 : 1) - c.tip) * (first ? 1 : 1 - Math.exp(-dt / 0.07))), (c.final.sh[0] *= c.tip);
    }
    // (Both hands on it but when it is flung, leant on or laid out: then the left is wherever it was thrown.)
    if (!frozen || first) b.grip += ((!hit && key && key !== 'ease' ? 1 : 0) - b.grip) * (first ? 1 : 1 - Math.exp(-dt / 0.04));
    odd(b.odd, e, hit ? '' : key, now, dt, e.moving ? c.walk.v : 0);
    if (sort === 'bow' && !frozen) string(b.bowed, e, hit ? 'rig' : key, c.walk.back, dt);
    b.stand(at.x, at.y, at.z, yaw, scale, 2);
    b.far(farOff(this.eye, at));
    b.cuts(u.hit && t - u.hit.at < HIT.cuts ? u.hit.n : 0);
    b.pose(c.final);
    this.trail(c, e, hit);
    const far = LOWU.uLow.value.x > 0.5 && this.eye.distanceToSquared(at) > RAGS.far * RAGS.far;
    if (!frozen && (first || !far || (this.frame + e.id) % 3 === 0)) b.blow(at.x, at.y, at.z, yaw, now, far ? RAGS.step : Math.min(dt, RAGS.most), e.moving ? c.walk.v : 0, c.walk.dx * (c.walk.back ? -1 : 1), c.walk.dz * (c.walk.back ? -1 : 1), (ground - at.y) / scale, key === 'prowl' || key === 'ease');

    const w = b.wear;
    w.uFl.value = frozen ? FLASH.ice : f.flashed || u.lit ? FLASH.hit : FLASH.none;
    w.uTag.value = treed ? TAG.treed : TAG.gob;
    if (this.room.lights) light(w, c.lit, this.room.lights, at.x, at.y, at.z, dt, 0.7);
  }

  /** This frame's pose into `c.final`: its name, and whether a blow has it reeling. */
  private pose(c: CrispGob, e: Enemy, t: number, now: number): [string, boolean] {
    const f = c.f!, r = f.mid.rotation, a = e.attack, p = c.shown, h = (f.root.userData as { hit?: Blow }).hit;
    // Laid out flat (thrown, pinned, held overhead, asleep): today's pose, and no easing into or out of it.
    const flat = Math.abs(r.x) > 0.9 || Math.abs(r.z) > 0.9, cut = flat || c.flat;
    c.flat = flat;
    const fresh = e.act === 'attack' && !!a && a.t < c.at;
    c.at = e.act === 'attack' && a ? a.t : 9;
    if (fresh) p.turn('again', now, true);
    const key = flat ? '' : gobPose(c.own, { e, ways: c.ways, t, walk: c.walk, full: SCRAPPER.speed / (f.root.scale.x * GROW), scr: c.scr, turned: (f.root.userData as { turned?: number }).turned ?? 0, turning: c.turning, was: p.was });
    if (!key) readGob(f, c.rig, c.sort);
    if (p.turn(key || (flat ? 'flat' : 'rig'), now, cut || key === 'blow') && key === 'blow') c.ways.blow(c.own, a!.t, a!, p.was);
    copyP(c.final, p.show(key ? c.own : c.rig, now));
    // (Today's figure has its recoil in it already.)
    const reeling = !!h && !!key && t - h.at < HIT.holdHeavy + HIT.back;
    // (A champion is jolted, not thrown about.)
    if (reeling) recoil(c.final, e.champ ? { ...h, heavy: false, bf: h.bf * 0.4, bs: h.bs * 0.4 } : h, t - h.at, e.id, FLUNG[c.sort]);
    gobEyes(c.final, e, t);
    return [key, reeling];
  }

  /** A blade's pale trail, by the same keys that pose it. */
  private trail(c: CrispGob, e: Enemy, reeling: boolean): void {
    const m = c.body.trail, a = e.attack, s = this.s;
    m.mesh.visible = false;
    if (reeling || e.act !== 'attack' || !a || !c.ways.cuts || !c.ways.has(a)) return;
    (s.to = Math.min(a.t, a.windup + a.active)), (s.from = Math.max(a.windup, a.t - TRAIL)), (s.c = c), Object.assign(s.a, { windup: a.windup, active: a.active, recover: a.recover, kind: a.kind });
    if (a.t > a.windup + a.active + HANG || s.to - s.from < 0.01) return;
    m.draw(this.swept, clamp(1 - (a.t - s.to) / HANG));
  }
  private swept = (k: number, base: THREE.Vector3, tip: THREE.Vector3): void => {
    const s = this.s, p: KP = this.tail;
    s.c!.ways.blow(p, s.from + (s.to - s.from) * k, s.a, p);
    s.c!.body.blade(p, base, tip);
    // (A point runs along itself: its streak is given a leaf's breadth, as the knight's spear's is.)
    if (s.c!.ways.cuts === 'point') base.copy(tip), (tip.y += 0.03 + 0.06 * Math.sin(Math.PI * k ** 0.7)), (base.y -= 0.05 + 0.12 * Math.sin(Math.PI * k ** 0.7));
  };
}

/** How far off it is as laypass.ts counts it: 0 up to 6 tiles past your hero, 1 from 14 (the low view's; no other has a far). */
export const farOff = (eye: THREE.Vector3, at: THREE.Vector3): number => (LOWU.uLow.value.x > 0.5 ? clamp((eye.distanceTo(at) - 19) / 7) : 0);

/** Today's figure's dark pool on the floor: wanted under the crisp one only where there are no real shadows. */
function poolOf(f: FoeFig): THREE.Object3D | undefined {
  const u = f.root.userData as { pool?: THREE.Object3D };
  return (u.pool ??= f.root.children.find((o) => (o as THREE.Mesh).isMesh && o.userData.keep));
}
