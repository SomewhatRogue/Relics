/**
 * The dead among the crisp goblins, drawn where the room has them: which way the blow went (../../deathways.ts), the fall
 * (crispfallen.ts) on the room's own clock, their blood (gobblood.ts), the flash of the blow that did it, and at the end the
 * ground closing over them, as it always has. Today's figure is not made or posed for one of these at all.
 */
import * as THREE from 'three';
import type { Enemy } from '../../../sim/types';
import { deathSrc, deathWay, ownDeath } from '../../deathways';
import { HIT_FLASH } from '../rig';
import { Fallen, type Floor } from './crispfallen';
import { sortOf } from './gobarms';
import { Blood } from './gobblood';
import { lookOf, type Look } from './gobdeaths';
import { PROWL } from './gobkeys';
import { GROW, type CrispGob } from './gobone';
import { V } from './kit';
import { light, type RoomLights } from './light';
import { FLASH, TAG } from './paint';
import { copyP } from './pose';

/** A corpse laid out with the map never runs its clock (death3d.ts): shown as it ends. The last of its time, it sinks. How long its rags go on settling. */
const LAID = 1e6, SINKS = 0.8, SETTLE = 0.7;
/** A sort's size when it was never seen alive (gob3d.ts). */
const SIZE = (e: Enemy) => (e.kind === 'butcher' ? 2.1 : e.variant === 'heavy' || e.variant === 'stoker' ? 1.75 : e.variant === 'looter' || e.variant === 'thief' ? 1.05 : 1.35) * GROW;
const p = V();

/** Is this a dead goblin that is drawn here, and how did it die? Null: today's figure's (or nobody's) to draw. */
export function deadLook(e: Enemy, had?: Look): Look | null {
  if (e.act !== 'dead' || sortOf(e) === null) return null;
  const now = lookOf(e, had ? '' : deathSrc(e.x, e.y), had ? true : !!deathWay(e.x, e.y));
  // (What it died of is settled the frame it is first seen; only a javelin that takes it to a wall is news.)
  return now === null ? null : now === 'pinned' || !had ? now : had;
}

export class Dead {
  readonly blood = new Blood();
  /** How each of the dead died and which way it lies, for one that is off the screen and back: the note of its blow is gone by then. `u`: how long it had lain when last drawn. */
  private kept = new Map<number, { look: Look; way: 1 | -1; yaw: number; scale: number; till: number; u: number }>();
  /** (Another room starts its numbers again: one that has lain less long than it had is another goblin, with a death of its own.) */
  private of(e: Enemy) { const k = this.kept.get(e.id); return k && e.actT > k.u - 0.3 ? k : undefined; }
  known(e: Enemy): Look | undefined { return this.of(e)?.look; }
  constructor(private room: { lights: RoomLights | null }) {}

  begin(now: number, floor: Floor): void {
    this.blood.begin(now, floor);
    for (const [id, k] of this.kept) if (now > k.till) this.kept.delete(id);
  }
  end(): void { this.blood.end(); }

  /** Goblin `e`, dead `look`'s way, on the body `c` it had (or a new one, `fresh`): at (x, up, y); `t` the room's clock, `now` the view's. */
  draw(c: CrispGob, e: Enemy, look: Look, x: number, up: number, y: number, t: number, now: number, floor: Floor, fresh: boolean): void {
    const b = c.body, w = b.wear, left = e.actDur - e.actT, u = e.actDur >= LAID ? 9 : Math.max(0, e.actT), dt = c.fall ? Math.min(0.1, Math.max(0, now - c.t)) : 0, end = now + Math.min(left, 60), had = c.fall, was = had ? undefined : this.of(e);
    c.t = now;
    if (fresh) copyP(c.final, PROWL), (c.scale = SIZE(e) * (e.name ? 1.2 : 1) * (e.champ ? e.scale ?? 1 : 1)), (c.yaw = Math.atan2(e.fx, e.fy)), was && ((c.yaw = was.yaw), (c.scale = was.scale));
    let struck = false;
    const stand = () => b.stand(x, up - (left < SINKS ? 0.5 * (1 - left / SINKS) : 0), y, c.yaw, c.scale, 2);
    if (!had || had.look !== look) {
      const blow = had || was ? null : deathWay(e.x, e.y), front = !!blow && blow[0] * e.fx + blow[1] * e.fy < 0.25;
      // (Turned square to the blow in the flash of it, so what falls falls along it.)
      if (blow) c.yaw = front ? Math.atan2(-blow[0], -blow[1]) : Math.atan2(blow[0], blow[1]);
      const { yaw, scale } = c, cs = Math.cos(yaw), sn = Math.sin(yaw);
      b.whole(), stand();
      c.fall = new Fallen(b, c.sort, look, had?.way ?? was?.way ?? (front ? -1 : 1), c.final, e.id, (fx, fz) => (floor(b.root.position.x + (fx * cs + fz * sn) * scale, b.root.position.z + (fz * cs - fx * sn) * scale) - b.root.position.y) / scale);
      struck = !had && !was && u < 0.3;
      this.kept.set(e.id, { look, way: c.fall.way, yaw, scale, till: now + Math.min(left, 60), u: e.actT });
      if (struck) ownDeath(e.x, e.y);
    }
    const fall = c.fall!, note = this.kept.get(e.id);
    if (note) note.u = Math.max(note.u, e.actT);
    b.root.visible = true, b.trail.mesh.visible = false;
    stand(), fall.at(u);
    if (dt === 0 || u < fall.rest + SETTLE) b.blow(x, up, y, c.yaw, now, Math.min(dt, 2 / 60), 0, 0, 0, 0);
    w.uFl.value = look === 'ice' ? FLASH.ice : look === 'burn' ? (u > 0.3 || Math.floor(u * 30) % 3 === 1 ? FLASH.burned : FLASH.none) : t - e.hitAt < HIT_FLASH ? FLASH.hit : FLASH.none;
    w.uTag.value = TAG.gob;
    if (this.room.lights && (u < fall.rest + 0.5 || c.lit.at < 0)) light(w, c.lit, this.room.lights, x, up, y, dt, 0.4);
    b.root.updateMatrix();
    if (struck) this.blood.struck(fall, x, up, y, Math.sin(c.yaw) * fall.way, Math.cos(c.yaw) * fall.way, c.scale, end, w.uLit.value);
    this.blood.body(fall, u, dt, end, (q: THREE.Vector3) => p.copy(q).applyMatrix4(b.root.matrix) && q.copy(p));
  }
}
