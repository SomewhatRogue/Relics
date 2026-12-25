/**
 * A goblin archer's arrow. The room has no bolt for it: the shot is judged all along its line at the end of the wind-up
 * (sim/enemies.ts), so the arrow is flown down that same line over the blow's own `active` time, to the first hero the
 * room's own test covers, or into the ground at the end of its range. Black wood, a short sooty trail (ramps.ts THEIRS).
 * What goblins throw (stones, pots, nets, torches) is thrown.ts.
 */
import { attackCovers } from '../../../sim/combat';
import type { ArenaRoom } from '../../../sim/room';
import type { EnemyAttack } from '../../../sim/types';
import type { Frame } from './frame';
import { clamp } from './kit';
import { type Path, landed } from './news';
import { type What, fly, shadow, stuck } from './shafts';
import { SOOT, trail } from './trail';

/** From the bow, and how long one stays standing where it missed (s): as a hero's. */
const FROM = 0.5, UP = 1.15, STAYS = 1.5;
const WHAT: What = { kind: 'arrow', ours: false, el: '', seed: 1 };
interface Loosed extends Path { of: object | null; t0: number; time: number; end: number; hit: boolean; g0: number; g1: number; down: boolean }

/** How far down a line the first hero the room's own test covers is: the whole of it with none. */
export function stops(a: EnemyAttack, room: ArenaRoom, least: number): number {
  let end = a.range;
  for (const h of room.heroes) {
    const d = (h.x - a.ox) * a.dx + (h.y - a.oy) * a.dy;
    if (h.act !== 'roll' && h.act !== 'down' && d < end && attackCovers(a, h)) end = Math.max(least, d);
  }
  return end;
}

export class Theirs {
  private shots: Loosed[] = Array.from({ length: 10 }, () => ({ x: 0, y: 0, z: 0, g: 0, dx: 0, dz: 1, ox: 0, oy: 0, oz: 0, flew: 0, speed: 1, range: 1, seed: 1, of: null, t0: -9, time: 0.08, end: 1, hit: false, g0: 0, g1: 0, down: false }));

  draw(f: Frame): void {
    const { k, room, now, step } = f;
    for (const e of room.enemies) {
      const a = e.attack;
      if (!a || a.kind !== 'shot' || a.stone || a.t < a.windup || a.t > a.windup + a.active + 0.1 || this.shots.some((s) => s.of === a || (s.seed === e.id + 1 && now - s.t0 < 0.4))) continue;
      const s = this.shots.reduce((p, q) => (q.t0 < p.t0 ? q : p));
      (s.of = a), (s.t0 = now), (s.time = Math.max(0.04, a.active)), (s.seed = e.id + 1), (s.range = a.range), (s.end = stops(a, room, FROM)), (s.hit = s.end < a.range), (s.dx = a.dx), (s.dz = a.dy), (s.down = false);
      (s.x = a.ox), (s.z = a.oy); // (Its start, until it is placed below.)
      (s.g0 = f.floor(a.ox, a.oy)), (s.g1 = f.floor(a.ox + a.dx * s.end, a.oy + a.dy * s.end)), (s.flew = 0);
      // (How quickly its soot goes, not how fast it flies: that is the room's.)
      s.speed = 14;
    }
    for (const s of this.shots) {
      const age = now - s.t0, q = clamp(age / s.time), was = s.flew, late = age - s.time;
      if (late > (s.hit ? 0.3 : STAYS)) { s.of = null; continue; }
      s.flew = Math.max(was, FROM + (s.end - FROM) * q);
      (s.x += s.dx * (s.flew - was)), (s.z += s.dz * (s.flew - was)), (s.g = s.g0 + (s.g1 - s.g0) * (s.flew / s.end)), (s.y = s.g + UP);
      if (late < 0) fly(k, s, WHAT, step), shadow(k, s, WHAT);
      else if (s.hit) trail(k, s, SOOT, 0, late + 0.001, step);
      else if (!f.wet(s.x, s.z)) stuck(k, s, WHAT, late, step);
      else if (!s.down) (s.down = true), landed('splash', s.x, s.z, 0.6);
    }
  }
}
