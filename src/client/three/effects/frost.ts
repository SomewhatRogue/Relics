/** Frost: straight shards that snap out and then stand dead still, until they crack. Nothing here bends or wavers. */
import { type Kit, clamp, roll } from './kit';
import type { Path, Strike } from './news';
import { AT, along } from './path';
import { FROST, ICE, RIME, RIME_HI, type Tones } from './ramps';

const FLASH: Tones = [0x74a6c4, 0xffffff];

/** The needles it leaves hanging in the air behind it, each where it was made, gone one at a time from the back. */
export function wake(k: Kit, p: Path, since: number, size: number): void {
  const gap = 0.5;
  for (let d = Math.floor((p.flew - 0.7) / gap) * gap, i = 0; d > 0.4 && i < 9; d -= gap, i++) {
    const id = p.seed + Math.round(d / gap), age = (p.flew - d) / p.speed + since;
    if (age > 0.3 + 0.2 * roll(id, 7)) continue;
    along(p, d);
    const a = (roll(id, 1) - 0.5) * 1.1, up = (roll(id, 2) - 0.35) * 0.7, l = Math.hypot(1, a, up), side = (i & 1 ? 1 : -1) * 0.12 * roll(id, 3), len = size * (0.55 + 0.5 * roll(id, 4));
    k.shard(AT.x - p.dz * side, AT.y + side * 0.5, AT.z + p.dx * side, (p.dx - p.dz * a) / l, up / l, (p.dz + p.dx * a) / l, len, Math.max(0.028, len * 0.075), ICE, 0.4);
  }
}
/** `size`: 1 for a burst's; the tap's three icicles are each a little less (shared/spellbook.ts ICICLES). */
export function fly(k: Kit, p: Path, burst: number, size = 1): void {
  const m = (burst ? 1.2 + burst * 0.5 : 1) * size;
  wake(k, p, 0, 0.42 * m);
  along(p, p.flew);
  const x = AT.x, y = AT.y, z = AT.z, n = size < 1 ? 2 : 4;
  // One long needle and shorter ones lying close about it, fixed to each other: ice, thrown.
  k.shard(x - p.dx * 0.7 * m, y, z - p.dz * 0.7 * m, p.dx, 0, p.dz, 1.35 * m, 0.105 * m, ICE, 0.66);
  for (let i = 0; i < n; i++) {
    const a = (i * 6.283) / n + 0.5, u = Math.cos(a) * 0.15 * m, v = Math.sin(a) * 0.13 * m, back = (0.75 + 0.35 * roll(p.seed, i)) * m, sx = -p.dz * u, sz = p.dx * u;
    k.shard(x - p.dx * back + sx, y + v, z - p.dz * back + sz, p.dx, 0, p.dz, 0.75 * m, 0.055 * m, ICE, 0.6);
  }
  k.star(x + p.dx * 0.5 * m, y, z + p.dz * 0.5 * m, 0.14 * m, 4, 0.3, 0.4, FLASH);
}

/** In the hand: needles come in from all round, a step at a time, and lock on the tip. */
export function hand(k: Kit, x: number, y: number, z: number, grow: number, full: boolean, step: number, seed: number): void {
  const n = 4 + Math.floor(grow * 4.99);
  for (let i = 0; i < n; i++) {
    const a = i * 2.4 + seed, e = (roll(seed, i) - 0.3) * 1.2, c = Math.cos(e), dx = Math.cos(a) * c, dy = Math.sin(e), dz = Math.sin(a) * c;
    // (The newest is still on its way; the rest have locked.)
    const off = i === n - 1 && !full ? 0.3 - 0.1 * (step % 3) : 0.02, len = (0.16 + 0.26 * grow) * (0.7 + 0.6 * roll(seed, i + 9));
    k.shard(x + dx * off, y + dy * off, z + dz * off, dx, dy, dz, len, 0.035 + 0.012 * grow, ICE, 0.3);
  }
  if (full) k.star(x, y, z, 0.3, 4, 0.22, 0.78, FLASH);
}

/** One spike out of the ground, leaning (dx, dz): snapped to its height, still, then its head cracks off and lies there. */
function spike(k: Kit, x: number, z: number, g: number, dx: number, dz: number, h: number, w: number, age: number, crack: number, seed: number): void {
  const l = Math.hypot(dx, 1, dz), late = age - crack, up = h * (age < 0.05 ? 0.55 : age < 0.11 ? 1.12 : 1) * k.clear(x, z);
  if (late > 0.85) return;
  if (late < 0) return k.shard(x - dx * 0.06, g - 0.06, z - dz * 0.06, dx / l, 1 / l, dz / l, up, w, ICE, 0.16, 0.6 + seed);
  const s = late < 0.09 ? 1 : 1 - Math.floor(late * 6) * 0.16;
  k.shard(x, g - 0.05, z, dx / l, 1 / l, dz / l, up * 0.42 * s, w * s, ICE, 0.3, 0.6 + seed);
  const a = seed * 5, fall = Math.max(g + 0.05, g + up * 0.5 - late * late * 22);
  k.shard(x + dx * up * 0.5, fall, z + dz * up * 0.5, Math.cos(a), 0, Math.sin(a), up * 0.5 * s, w * 0.75 * s, ICE, 0.3);
}

export function strike(k: Kit, s: Strike, age: number): boolean {
  if (s.tail) wake(k, s, age, 0.45);
  if (s.kind === 'fan') return fan(k, s, age);
  if (s.kind === 'burst') return ring(k, s, age);
  const st = Math.floor(age * 12), m = s.weak ? 0.6 : 1;
  if (st === 0) k.star(s.x, s.y, s.z + 0.1, 0.62 * m, 6, 0.3, s.seed, FROST);
  // Thick shards broken out of it, more to the sides and up than down, all in one snap, held; then each drops in its own moment.
  // (A fizzle: only a few splinters, dropping.)
  for (let i = 0, n = s.weak ? 4 : 7; i < n; i++) {
    const a = -0.5 + ((i + 0.7 * roll(s.seed, i)) / n) * 4.1, cx = Math.cos(a), cy = Math.sin(a), dz = 0.2 + 0.7 * roll(s.seed, i + 20), l = Math.hypot(1, dz), end = (s.weak ? 0.02 : 0.42) + 0.22 * roll(s.seed, i + 30), fall = Math.max(0, age - end);
    if (fall > 0.26) continue;
    const len = (s.weak ? 0.3 : 0.38 + 0.6 * roll(s.seed, i + 10)) * (st === 0 && !s.weak ? 0.6 : 1) * (fall ? 0.6 : 1);
    k.shard(s.x + (cx / l) * 0.08, Math.max(s.g + 0.05, s.y + (cy / l) * 0.08 - fall * fall * 16), s.z + 0.05, cx / l, cy / l, dz / l, len, 0.045 + 0.085 * len, ICE, 0.3);
  }
  if (s.weak) return age < 0.8;
  rime(k, s, age, 0.55, 0, Math.PI * 2, 2, 2);
  for (let i = 0; i < 4; i++) {
    const a = i * 1.7 + roll(s.seed, i) * 0.8, x = s.x + Math.cos(a) * 0.36, z = s.z + Math.sin(a) * 0.36;
    spike(k, x, z, s.g, Math.cos(a) * 0.35, Math.sin(a) * 0.35, 0.3 + 0.3 * roll(s.seed, i + 3), 0.075, age, 1.1 + 0.6 * roll(s.seed, i + 6), roll(s.seed, i));
  }
  return age < 2.8;
}

/** Rime on the ground, in sharp cornered scabs, not a sheet, a bright crack through each; it shrinks back in bites. `n` scabs over the wedge from `from` to `to`. */
function rime(k: Kit, s: Strike, age: number, r: number, from: number, to: number, n: number, stay: number): void {
  const go = clamp((age - stay) * 1.5), left = (age < 0.05 ? 0.5 : 1) * (1 - 0.6 * (Math.floor(go * 5) / 5)), y = s.g + 0.03;
  for (let i = 0; i < n; i++) {
    const q = n > 3 ? ((i + 0.6) / n) ** 0.6 : i * 0.3, a = from + (to - from) * ((i * 0.618) % 1), R = r * (n > 3 ? 0.09 + 0.13 * roll(s.seed, i) : 0.5) * left, d = Math.min(r * q, r - R * 0.8), x = s.x + Math.cos(a) * d, z = s.z + Math.sin(a) * d;
    k.patch(x, y + i * 0.0004, z, R, 9, 0.5, s.seed + i, k.shade(RIME, 0.5), 135);
    k.patch(x, y + 0.01, z, R * 0.55, 7, 0.6, s.seed + i + 30, k.shade(RIME_HI, 0.55), 150);
    const b = roll(s.seed, i + 60) * 6.28, c = Math.cos(b) * R, e = Math.sin(b) * R;
    k.score(x - c * 0.8, z - e * 0.8, x + e * 0.12, z - c * 0.12, y + 0.014, 0.01, 0.03, 0xf4fcff, 220), k.score(x + e * 0.12, z - c * 0.12, x + c * 0.85, z + e * 0.85, y + 0.014, 0.03, 0.006, 0xf4fcff, 220);
  }
}

/** The cold blast: rows of spikes out along the wedge the room judged, each row a beat after the last, tallest at its reach. */
function fan(k: Kit, s: Strike, age: number): boolean {
  const a0 = Math.atan2(s.dz, s.dx), half = (s.arc * Math.PI) / 360, rows = Math.max(3, Math.round((s.r - 0.6) / 0.62));
  if (age < 0.09) k.star(s.x + s.dx * 0.9, s.g + 1.1, s.z + s.dz * 0.9, 0.6, 7, 0.22, s.seed, FROST);
  rime(k, s, age, s.r, a0 - half * 0.9, a0 + half * 0.9, Math.round(s.r * s.arc * 0.03), 2.3);
  for (let j = 0; j < rows; j++) {
    const d = 0.9 + ((s.r - 0.95) * j) / (rows - 1), q = j / (rows - 1), n = Math.max(2, Math.round((d * half * 2) / 0.7)), on = age - Math.floor(q * 2.99) / 24;
    if (on < 0) break;
    for (let i = 0; i < n; i++) {
      const id = j * 20 + i, a = a0 + half * (n > 1 ? (i / (n - 1)) * 1.84 - 0.92 : 0) + (roll(s.seed, id) - 0.5) * 0.12, D = d + (roll(s.seed, id + 200) - 0.5) * (j === rows - 1 ? 0.15 : 0.45), cx = Math.cos(a), cz = Math.sin(a), big = roll(s.seed, id + 400);
      const h = (0.3 + 0.75 * q) * (0.45 + 1.35 * big ** 3), w = 0.06 + h * 0.095, crack = 1.2 + 0.9 * roll(s.seed, id + 600), lean = 0.55 + 0.3 * big, x = s.x + cx * D, z = s.z + cz * D;
      spike(k, x, z, s.g, cx * lean, cz * lean, h, w, on, crack, big);
      if (big > 0.55) spike(k, x - cz * 0.14, z + cx * 0.14, s.g, cx * lean - cz * 0.35, cz * lean + cx * 0.35, h * 0.55, w * 0.8, on, crack - 0.2, big + 0.3);
    }
  }
  return age < 3.4;
}
/** A held burst of frost: the same, all round. */
function ring(k: Kit, s: Strike, age: number): boolean {
  if (age < 0.09) k.star(s.x, s.g + 0.8, s.z, 0.5 + s.r * 0.4, 9, 0.22, s.seed, FROST);
  rime(k, s, age, s.r, 0, Math.PI * 2, Math.round(6 + s.r * 5), 2.3);
  const n = Math.round(6 + s.r * 9);
  for (let i = 0; i < n; i++) {
    const q = i % 3 === 0 ? 0.45 : 0.86, a = i * 2.4 + roll(s.seed, i) * 0.3, cx = Math.cos(a), cz = Math.sin(a), h = (0.45 + s.r * 0.3) * (0.6 + 0.8 * roll(s.seed, i + 40)) * (q < 0.5 ? 1.25 : 1);
    spike(k, s.x + cx * s.r * q, s.z + cz * s.r * q, s.g, cx * 0.6 * q, cz * 0.6 * q, h, 0.07 + h * 0.08, age, 1.2 + 0.9 * roll(s.seed, i + 80), roll(s.seed, i));
  }
  return age < 3.4;
}
