/**
 * Loose things: whatever has been knocked off, broken up or dropped. Each goes on a real arc, turning as it goes, hits the
 * ground, hops once and lies there a moment. One pool; when it is full the oldest gives its place up.
 */
import type { Frame } from './frame';
import { type Kit, roll } from './kit';
import { ASH, CLAY, EARTH, ICE, ROCK, type Tones } from './ramps';
import { type What, thing } from './shafts';
import { torch } from './lumps';
import { A, tip, turned } from './turned';

/** A stone, a sherd of pot, a clod, a splinter, a lump of ice, a torch; or anything with a point, bounced off. */
export type Bit = 'stone' | 'sherd' | 'clod' | 'splint' | 'ice' | 'chip' | 'torch' | 'shaft';
interface Loose { on: boolean; kind: Bit; what: What; t0: number; x: number; y: number; z: number; vx: number; vy: number; vz: number; spin: number; size: number; stays: number; g: number; seed: number }
/** How fast things fall (tiles a second, a second): true to a tile of 0.8 m. */
export const FALLS = 12.5;
const NONE: What = { kind: 'arrow', ours: true, el: '', seed: 0 };
const ROCKY = [-1, 0, -0.62, 0.8, 0.45, 0.86, 1, 0], SHERD = 0.5;
const PAINT: Partial<Record<Bit, Tones>> = { clod: EARTH, ice: ICE, chip: ROCK };

export class Bits {
  private all: Loose[] = Array.from({ length: 72 }, () => ({ on: false, kind: 'clod' as Bit, what: NONE, t0: 0, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, spin: 0, size: 1, stays: 0, g: 0, seed: 0 }));
  private next = 0;
  private rolls = 0;

  /** One thing let go of at (x, y, z), going (vx, vy, vz). `stays`: how long it lies there after. */
  drop(e: Frame, kind: Bit, x: number, y: number, z: number, vx: number, vy: number, vz: number, size = 1, stays = 0.9, what: What = NONE): void {
    const b = this.all[this.next];
    (this.next = (this.next + 1) % this.all.length), (this.rolls = (this.rolls + 1) % 991);
    (b.on = true), (b.kind = kind), (b.what = what), (b.t0 = e.now), (b.x = x), (b.y = y), (b.z = z), (b.vx = vx), (b.vy = vy), (b.vz = vz), (b.size = size), (b.stays = stays), (b.seed = this.rolls + 1);
    (b.spin = (roll(b.seed, 1) < 0.5 ? -1 : 1) * (9 + 9 * roll(b.seed, 2))), (b.g = e.floor(x + vx * 0.3, z + vz * 0.3));
  }
  /** `n` of them thrown out all round from a spot, at about `v`, `up` as well, and on along (dx, dz). */
  burst(e: Frame, kind: Bit, n: number, x: number, y: number, z: number, v: number, up: number, size = 1, stays = 0.9, dx = 0, dz = 0): void {
    for (let i = 0; i < n; i++) {
      const s = this.rolls + i * 7 + 3, a = ((i + roll(s, 4)) / n) * 6.283, q = v * (0.45 + 0.75 * roll(s, 5));
      this.drop(e, kind, x, y, z, Math.cos(a) * q + dx, up * (0.6 + 0.7 * roll(s, 6)), Math.sin(a) * q + dz, size * (0.7 + 0.6 * roll(s, 7)), stays * (0.6 + 0.6 * roll(s, 8)));
    }
  }

  draw(e: Frame): void {
    for (const b of this.all) if (b.on) b.on = this.one(e, b, e.now - b.t0);
  }
  private one(e: Frame, b: Loose, age: number): boolean {
    const down = (b.vy + Math.sqrt(Math.max(0, b.vy * b.vy + 2 * FALLS * Math.max(0, b.y - b.g)))) / FALLS, hit = Math.max(0, FALLS * down - b.vy), up2 = hit * (b.kind === 'stone' ? 0.42 : 0.28), hop = (2 * up2) / FALLS, late = age - down;
    if (late > hop + b.stays) return false;
    const fly = Math.min(age, down), slow = Math.max(0, Math.min(late, hop)), rolls = b.kind === 'stone' ? Math.min(0.5, Math.max(0, late - hop)) : 0, on = fly + slow * 0.45 + rolls * (0.5 - rolls * 0.5) * 0.9;
    const x = b.x + b.vx * on, z = b.z + b.vz * on, low = b.g + LIES[b.kind] * b.size;
    const y = late < 0 ? Math.max(low, b.y + b.vy * age - (FALLS * age * age) / 2) : low + Math.max(0, up2 * slow - (FALLS * slow * slow) / 2), over = b.spin * (fly + slow * 0.6) + (rolls ? rolls * b.spin * 0.4 : 0);
    // (It goes out as it came, whole, but a little one is let shrink.)
    const left = hop + b.stays - late, size = b.size * (left < 0.17 && b.kind !== 'shaft' ? 0.6 : 1);
    if (e.wet(x, z) && late > 0) return false;
    this.shape(e.k, b, x, y, z, over, late > hop, size, e.step);
    return true;
  }
  private shape(k: Kit, b: Loose, x: number, y: number, z: number, over: number, lies: boolean, size: number, step: number): void {
    const l = Math.hypot(b.vx, b.vz) || 1, a = b.seed * 2.4, dx = lies ? Math.cos(a) : b.vx / l, dz = lies ? Math.sin(a) : b.vz / l;
    if (b.kind === 'shaft') return thing(k, b.what, x, y, z, dx, lies ? -0.03 : 0, dz, lies ? 0 : over, 0.4, step);
    if (b.kind === 'torch') return tip(dx, 0, dz, lies ? 0.12 : over), torch(k, x, y, z, step, b.seed);
    if (b.kind === 'stone' || b.kind === 'chip') return tip(dx, 0, dz, over), turned(k, x, y, z, ROCKY, b.kind === 'stone' ? 5 : 3, ROCK, 0.85, 1, size > 0.12, size);
    tip(dx, 0, dz, over);
    if (b.kind === 'splint') return k.stroke(x - A.fx * 0.14 * size, y - A.fy * 0.14 * size, z - A.fz * 0.14 * size, x + A.fx * 0.14 * size, y + A.fy * 0.14 * size, z + A.fz * 0.14 * size, 0.022, SPLINT, 0.6, 0.2);
    if (b.kind === 'sherd') {
      // A curved bit of the pot's side: its glazed outside and its raw inside, as it turns over.
      const s = 0.15 * size, c = (n: number) => k.shade(CLAY[n], 0.6), m = lies ? 0.03 : 0, { fx, fy, fz, sx, sy, sz, ux, uy, uz } = A, t = Math.floor(over * 1.2) & 1 ? 3 : 1;
      k.f.tri(x - fx * s, y - fy * s, z - fz * s, x + sx * s, y + sy * s + m, z + sz * s, x + ux * s * SHERD, y + uy * s * SHERD + m, z + uz * s * SHERD, c(t));
      return k.f.tri(x + fx * s, y + fy * s, z + fz * s, x + sx * s, y + sy * s + m, z + sz * s, x + ux * s * SHERD, y + uy * s * SHERD + m, z + uz * s * SHERD, c(t - 1));
    }
    k.shard(x - A.fx * 0.12 * size, y - A.fy * 0.12 * size, z - A.fz * 0.12 * size, A.fx, A.fy, A.fz, 0.27 * size, 0.09 * size, PAINT[b.kind] ?? EARTH, 0.45, b.seed);
  }
}
const SPLINT: Tones = [ASH[0], ASH[3]];
/** How high each lies off the ground. */
const LIES: Record<Bit, number> = { stone: 0.8, sherd: 0.03, clod: 0.05, splint: 0.03, ice: 0.06, chip: 0.6, torch: 0.07, shaft: 0.05 };
