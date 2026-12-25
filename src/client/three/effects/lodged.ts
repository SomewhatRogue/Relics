/**
 * What is stuck in a body. It goes where the body goes and turns as it turns, shivers as it bites, and after a moment works
 * loose and drops; killed, the body lets go of it at once. Nothing here says who was hit: the room did that.
 */
import type { Enemy } from '../../../sim/types';
import type { Frame } from './frame';
import { roll } from './kit';
import { type What, thing } from './shafts';
import { HALF } from './things';
import type { Tones } from './ramps';

/** How long one stays in (s); how much of it is in. */
const STAYS = 1.7, IN = 0.13;
interface Stuck { on: boolean; what: What; foe: number; t0: number; along: number; across: number; up: number; side: number; y: number }
const WHITE: Tones = [0xc4cad2, 0xffffff], BLOW: Tones = [0xb07a24, 0xf0c456, 0xffffff];

/** How high the middle of each body stands (tiles). */
export const chest = (e: Enemy): number => (e.kind === 'butcher' ? 1.35 : e.kind === 'spider' ? 0.4 : e.kind === 'nest' ? 0.5 : e.variant === 'wolf' ? 0.65 : 0.94) * (e.scale ?? 1);

export class Lodged {
  private all: Stuck[] = Array.from({ length: 18 }, () => ({ on: false, what: { kind: 'arrow', ours: true, el: '', seed: 0 }, foe: 0, t0: 0, along: 1, across: 0, up: 0, side: 0, y: 1 }));
  private next = 0;

  /** `w` has gone into `foe` the way (dx, up, dz). */
  into(e: Frame, w: What, foe: Enemy, dx: number, up: number, dz: number): void {
    const s = this.all[this.next], l = Math.hypot(dx, up, dz) || 1, a = dx / l, c = dz / l;
    this.next = (this.next + 1) % this.all.length;
    (s.on = true), (s.what = w), (s.foe = foe.id), (s.t0 = e.now), (s.along = a * foe.fx + c * foe.fy), (s.across = a * -foe.fy + c * foe.fx), (s.up = up / l);
    (s.side = (roll(w.seed, 21) - 0.5) * 0.3), (s.y = chest(foe) + (roll(w.seed, 22) - 0.5) * 0.3);
  }

  draw(e: Frame): void {
    const k = e.k;
    for (const s of this.all) {
      if (!s.on) continue;
      const foe = e.room.enemies.find((o) => o.id === s.foe), age = e.now - s.t0;
      if (!foe) { s.on = false; continue; }
      const [x, z] = e.at('e:' + foe.id, foe.x, foe.y), g = e.floor(x, z), dx = foe.fx * s.along - foe.fy * s.across, dz = foe.fy * s.along + foe.fx * s.across, h = HALF[s.what.kind], heavy = s.what.kind === 'heart' || s.what.kind === 'javelin';
      const q = Math.sin(age * 80) * Math.exp(-age * 8) * 0.16, back = h - Math.min(IN, h * 0.3) + foe.radius * 1.12, px = x - dx * back - dz * s.side, pz = z - dz * back + dx * s.side, py = g + s.y - s.up * back;
      if (foe.act === 'dead' || age > STAYS) {
        s.on = false;
        e.bits.drop(e, 'shaft', px, py, pz, -dx * 0.9, foe.act === 'dead' ? 1.6 : 0.4, -dz * 0.9, 1, 0.8, s.what);
        continue;
      }
      thing(k, s.what, px, py, pz, dx - dz * q, s.up + q, dz + dx * q, 0, 0.4, e.step);
      // The bite itself: one short flash, a drawing long.
      if (age < 0.085) k.star(x - dx * (foe.radius + 0.35), g + s.y, z - dz * (foe.radius + 0.35) + 0.1, heavy ? 0.5 : s.what.kind === 'dart' ? 0.1 : 0.19, heavy ? 7 : 5, 0.26, s.what.seed, heavy ? BLOW : WHITE);
    }
  }
}
