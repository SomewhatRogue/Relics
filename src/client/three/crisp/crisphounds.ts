/**
 * The hounds drawn crisp: a Ranger's at her heel, her friends', Maeve's and the farm's (actors3d.ts, people3d.ts and townhounds3d.ts hand
 * them over, where today's figure was made and posed). Each is stood where the room or its play has it; but when its Ranger is down it
 * goes and stands over her, on the far side of her from the camera, so it never hides her. Drawing only: the room's hound is where it was.
 */
import type * as THREE from 'three';
import type { Hero } from '../../../sim/types';
import { houndBusy, houndSelf } from '../../houndidle';
import type { HoundPlace } from '../houndr1';
import type { HoundLook } from '../../../shared/houndlook';
import { CrispHound } from './crisphound';
import { HoundWalk } from './houndgait';
import { HoundMoves } from './houndmoves';
import { light, newLit, type RoomLights } from './light';

/** Against its own units: today's figure's size, so it stands as tall at a hero's side. How fast it goes to its Ranger's side when she falls, and back (tiles a second). */
const SIZE = 1.44, HURRY = 5.5;
class One {
  readonly walk = new HoundWalk();
  readonly moves = new HoundMoves();
  readonly lit = newLit();
  seen = 0; t = NaN; yaw = NaN; x = 0; y = 0;
  /** Off its own spot, by her or on its way back. */
  off = false;
  constructor(readonly body: CrispHound, readonly sort: string) {}
}
const sortOf = (l?: HoundLook): string => (l ? l.breed + l.coat + l.mark : 'plain');

export class CrispHounds {
  private all = new Map<string, One>();
  private frame = 0;
  constructor(private readonly group: THREE.Group, private readonly room: { lights: RoomLights | null }) {}
  get any(): boolean { return this.all.size > 0; }
  begin(): void { this.frame++; }
  end(): void { for (const [k, c] of this.all) if (c.seen !== this.frame) this.drop(k, c); }
  private drop(k: string, c: One): void { this.group.remove(c.body.root), c.body.dispose(), this.all.delete(k); }

  /** The hound `key` that looks like `look`, where `p` has it (houndr1.ts), the ground `up` high there; `her`: its Ranger, drawn at (hx, hy), if she is down. */
  put(key: string, look: HoundLook | undefined, p: HoundPlace, now: number, up: number, her?: { h: Hero; x: number; y: number }): void {
    const sort = sortOf(look);
    let c = this.all.get(key);
    if (c && c.sort !== sort) this.drop(key, c), (c = undefined);
    if (!c) this.all.set(key, (c = new One(new CrispHound(look), sort))), this.group.add(c.body.root);
    c.seen = this.frame;
    const dt = Number.isNaN(c.t) ? 0 : Math.max(0, now - c.t), first = Number.isNaN(c.yaw), b = c.body;
    c.t = now;
    const over = her && p.own.state === 'heel' && !p.mood && !p.d.down ? her : undefined;
    // Where it goes: its place, or over her; at a run between the two, never at a jump.
    let tx = p.x, ty = p.y, face = Math.atan2(p.d.fx, p.d.fy);
    if (over) (tx = over.x + (over.h.fy < 0 ? 0.25 : -0.25)), (ty = over.y - 0.72), (face = over.h.fy < 0 ? 1.15 : -1.15), (c.off = true);
    const dx = tx - c.x, dy = ty - c.y, d = Math.hypot(dx, dy), most = HURRY * dt;
    if (first || !c.off || d <= most || d > 5) (c.x = tx), (c.y = ty), (c.off = !!over);
    else (c.x += (dx / d) * most), (c.y += (dy / d) * most);
    const going = c.off && d > most + 0.02;
    if (going) face = Math.atan2(dx, dy);

    if (p.mood) houndBusy(p.own, now, p.seed);
    const idle = p.mood || over ? null : houndSelf(p.own, now, p.seed).idle, scale = SIZE * b.build.size;
    const da = Math.atan2(Math.sin(face - c.yaw), Math.cos(face - c.yaw));
    c.yaw = first ? face : c.yaw + da * (1 - Math.exp(-dt / 0.07));
    c.walk.move(c.x, c.y, scale, dt);
    const said = going ? { ...p.d, moving: true } : p.d;
    b.stand(c.x, up, c.y, c.yaw, scale, 2);
    b.set(c.moves.pose(said, c.walk, now, { mood: p.mood, idle }, { tail: b.build.tail.rest < 0 ? 1.5 : 0 }, over && !going ? 0.5 * Math.sign(over.h.fy) : null), !!p.mood?.stick);
    if (this.room.lights) light(b.wear, c.lit, this.room.lights, c.x, up, c.y, dt, 0.5);
  }
}
