/**
 * VOLLEY (sim/areas.ts, a zone): her arrows go up out of the picture, a ring closes on the spot, and they come down in it
 * thick and steep, each fall of them landing on the moment the room judges one; they stand there till it is over.
 */
import { VOLLEY } from '../../../shared/tuning';
import type { Zone } from '../../../sim/types';
import { ARROW, body } from './arrow';
import type { Frame } from './frame';
import { mark } from './holy';
import { clamp, roll } from './kit';
import { DUST, OURS, SHADE } from './ramps';
import { puff } from './shafts';

/** Arrows a fall; how fast they come (tiles a second) and for how long they are in the picture; how long one stands after. */
const EACH = 7, DROPS = 42, SEEN = 0.36, STANDS = 1.5, UP = 6;

export class Rain {
  /** The last fall drawn landing in each volley (by where it is), so each goes into those under it once. */
  private fell = new Map<number, number>();

  draw(e: Frame): void {
    let any = false;
    for (const z of e.room.zones) if (z.kind === 'volley') (any = true), this.volley(e, z);
    if (!any && this.fell.size) this.fell.clear();
  }
  private volley(e: Frame, z: Zone): void {
    const { k, time } = e, at = z.at ?? 0, seed = (Math.abs(Math.round(z.x * 31 + z.y * 17)) % 89) + 1, h = e.room.heroes.find((q) => q.id === z.owner), g0 = e.floor(z.x, z.y), wait = clamp((time - (at - VOLLEY.delay)) / VOLLEY.delay);
    // Which way they lean: on from where she shot.
    const lx = h ? z.x - h.x : 0, lz = h ? z.y - h.y : -1, ll = Math.hypot(lx, lz) || 1, ax = (lx / ll) * 0.22, az = (lz / ll) * 0.22;
    if (time < z.until) mark(k, z.x, z.y, g0, z.r, wait, 0xe8d8a0);
    if (h && time < at) for (let i = 0; i < UP; i++) {
      const t = time - (at - VOLLEY.delay) - i * 0.035, d = 0.7 + t * 34, s = (i - (UP - 1) / 2) * 0.07;
      if (t < 0 || d > 22) continue;
      const vx = ax * 1.6 + s * -(lz / ll), vz = az * 1.6 + s * (lx / ll), x = h.x + (lx / ll) * 0.3 + vx * d, y = e.floor(h.x, h.y) + 1.6 + d, zz = h.y + (lz / ll) * 0.3 + vz * d;
      body(k, x, y, zz, vx, 1, vz, OURS), k.stroke(x - vx * 0.5, y - 0.5, zz - vz * 0.5, x - vx * 3.6, Math.max(g0 + 1.8, y - 3.6), zz - vz * 3.6, 0.03, LINE, 0.7, 0);
    }
    const falls = Math.ceil(VOLLEY.time / VOLLEY.every - 1e-6), key = Math.round(z.x * 64) * 65536 + Math.round(z.y * 64);
    for (let n = 0; n < falls; n++) {
      const land = at + n * VOLLEY.every;
      if (time < land - SEEN || time > Math.min(land + STANDS, z.until + 0.6)) continue;
      if (time >= land && (this.fell.get(key) ?? -1) < n) this.fell.set(key, n), this.into(e, z, n, ax, az);
      for (let i = 0; i < EACH; i++) {
        const id = n * EACH + i, q = seed + id, a = id * 2.4 + roll(q, 1) * 0.7, d = z.r * 0.96 * Math.sqrt((i + roll(q, 2)) / EACH), x = z.x + Math.cos(a) * d, zz = z.y + Math.sin(a) * d, g = e.floor(x, zz), t = time - land - (roll(q, 3) - 0.5) * 0.07;
        if (t < 0) {
          const y = g - t * DROPS, m = ARROW / 2;
          if (y > 13) continue;
          body(k, x - ax * (y + m), y + m, zz - az * (y + m), ax, -1, az, OURS);
          k.stroke(x - ax * (y + 1), y + 1, zz - az * (y + 1), x - ax * (y + 4), y + 4, zz - az * (y + 4), 0.026, LINE, 0.7, 0);
          k.patch(x, g + 0.035, zz, 0.12, 5, 0.1, 3, SHADE, 110);
        } else if (!e.wet(x, zz)) {
          const j = Math.sin(t * 85) * Math.exp(-t * 9) * 0.2, bx = ax * (1 + roll(q, 5)) + (roll(q, 6) - 0.5) * 0.3 + j, bz = az * (1 + roll(q, 7)) + (roll(q, 8) - 0.5) * 0.24, m = ARROW * 0.42 * k.clear(x, zz);
          body(k, x - bx * m, g + m, zz - bz * m, bx, -1, bz, OURS);
          if (i & 1) puff(k, x, g + 0.05, zz + 0.04, g, t, q, 0.9, DUST);
        }
      }
    }
  }
  /** One of each fall goes into some of those the room has it land on. */
  private into(e: Frame, z: Zone, n: number, ax: number, az: number): void {
    for (const f of e.room.enemies) if (f.act !== 'dead' && f.act !== 'carried' && Math.hypot(f.x - z.x, f.y - z.y) <= z.r + f.radius && roll(f.id + n * 3, 5) < 0.45) e.lodged.into(e, { kind: 'arrow', ours: true, el: '', seed: (f.id * 7 + n) % 97 }, f, ax + 0.25, -0.8, az + 0.1);
  }
}
const LINE = [OURS.trail[1], OURS.trail[2]];
