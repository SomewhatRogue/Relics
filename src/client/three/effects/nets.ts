/** Nets: knotted cord on the slant with lead round the rim. One bundled in the hand, thrown open as it flies, over a body, or flat on the ground having missed. */
import type { Frame } from './frame';
import { type Kit, clamp, roll } from './kit';
import { CORD, LEAD, ROPE, type Tones } from './ramps';
import { face, turned } from './turned';

/** Each way of lying puts a spot of the net (a, b, in a circle of 1) into the world, into Q. */
const Q = { x: 0, y: 0, z: 0 };
type Lie = (a: number, b: number) => void;
const LINES = [-0.8, -0.4, 0, 0.4, 0.8], FEW = [-0.6, 0, 0.6], WEIGHT = [-0.075, 0, 0, 0.06, 0.075, 0], WAD = [-0.17, 0, -0.13, 0.12, 0.02, 0.17, 0.12, 0.09, 0.2, 0];
const WADDED: Tones = [0x4e3e26, 0x7a6440, CORD[1], CORD[2], 0xfff0c8], ROPED: Tones = [0x1c180f, ROPE[0], ROPE[1], ROPE[2], 0xb0a068];

function weave(k: Kit, x: number, y: number, z: number, ours: boolean, lie: Lie, wide = 0.016): void {
  const px = k.at(x, y, z), lines = px > 0.036 ? FEW : LINES, tones = ours ? CORD : ROPE, segs = lines === FEW ? 3 : 4;
  for (let f = 0; f < 2; f++) for (const c of lines) {
    const h = Math.sqrt(1 - c * c), col = TWO[ours ? 0 : 1][f];
    let lx = 0, ly = 0, lz = 0;
    for (let i = 0; i <= segs; i++) {
      const s = (i / segs) * 2 * h - h;
      f ? lie(c, s) : lie(s, c);
      if (i) k.stroke(lx, ly, lz, Q.x, Q.y, Q.z, wide, col, 0.5);
      (lx = Q.x), (ly = Q.y), (lz = Q.z);
    }
  }
  const n = lines === FEW ? 7 : 10;
  let lx = 0, ly = 0, lz = 0;
  for (let i = 0; i <= n; i++) {
    const g = (i / n) * 6.283;
    lie(Math.cos(g), Math.sin(g));
    if (i) k.stroke(lx, ly, lz, Q.x, Q.y, Q.z, wide * 1.5, [tones[1]], 0.6), face(0, 1, 0), turned(k, Q.x, Q.y, Q.z, WEIGHT, 4, LEAD, 1, 1);
    (lx = Q.x), (ly = Q.y), (lz = Q.z);
  }
}
/** (The two ways of the cord, one catching the light more than the other.) */
const TWO: readonly (readonly [Tones, Tones])[] = [[[CORD[2]], [CORD[1]]], [[ROPE[2]], [ROPE[1]]]];

/** In the air, going (dx, dz): `open` 0 a bundle, 1 spread `r` round; `lay` 0 stood up before you, 1 coming down flat; turning as it goes. */
export function thrown(k: Kit, x: number, y: number, z: number, dx: number, dz: number, r: number, open: number, lay: number, spin: number, step: number, ours: boolean): void {
  // (Bundled up, it is a lump of cord with its weights hanging.)
  if (open < 0.2) {
    face(0.2, 1, 0), turned(k, x, y, z, WAD, 6, ours ? WADDED : ROPED, 0.85, 1, true);
    for (let i = 0; i < 3; i++) face(0, 1, 0), turned(k, x + (i - 1) * 0.11, y - 0.2 - 0.05 * (i & 1), z + 0.06, WEIGHT, 4, LEAD, 1, 1);
    return;
  }
  const R = r * clamp(open, 0.14, 1), up = 0.82 * (1 - lay), on = 0.57 + 0.43 * lay, c = Math.cos(spin), s = Math.sin(spin), w = step * 1.7;
  weave(k, x, y, z, ours, (a, b) => {
    const d = Math.hypot(a, b), g = Math.atan2(b, a), q = R * (1 + 0.12 * d * Math.sin(g * 3 + w)), u = (a * c - b * s) * q, v = (a * s + b * c) * q, bag = R * 0.5 * (1 - d * d);
    (Q.x = x - dz * u + dx * (v * on - bag)), (Q.y = y + v * up + bag * 0.25 + 0.05 * Math.sin(g * 5 + w)), (Q.z = z + dx * u + dz * (v * on - bag));
  }, open < 0.4 ? 0.026 : 0.016);
}

/** Over a body `h` tall and `r` round, down to its weights on the ground. `kick`: how hard whoever is under it fights it. */
export function over(k: Kit, x: number, g: number, z: number, r: number, h: number, kick: number, step: number, seed: number, ours: boolean): void {
  const jx = (roll(seed, step) - 0.5) * kick, jz = (roll(seed, step + 9) - 0.5) * kick, up = h * (1 + (roll(seed, step + 5) - 0.5) * kick * 0.6);
  weave(k, x, g + h / 2, z, ours, (a, b) => {
    const d = Math.min(1, Math.hypot(a, b)), t = Math.atan2(b, a), fold = 1 + 0.2 * d * Math.sin(t * 5 + seed), q = r * d ** 0.62 * fold, top = 1 - d;
    (Q.x = x + Math.cos(t) * q + jx * top), (Q.y = g + 0.05 + up * (1 - d ** 3) * (1 - 0.1 * Math.sin(t * 3 + seed))), (Q.z = z + Math.sin(t) * q + jz * top);
  }, 0.011);
}
/** Is anyone the net came down on in it? Then it is over them, and not on the ground as well. */
export const caught = (e: Frame, x: number, z: number, r: number): boolean => e.room.enemies.some((f) => f.snareUntil > e.room.time && f.act !== 'dead' && Math.hypot(f.x - x, f.y - z) < r + f.radius + 0.2) || e.room.heroes.some((h) => (h.netUntil ?? -9) > e.room.time && Math.hypot(h.x - x, h.y - z) < r + 0.8);
/** Flat on the ground, thrown and missed: it falls the last of the way, settles, and is hauled in. */
export function flat(e: Frame, x: number, z: number, g: number, r: number, age: number, seed: number, ours: boolean): boolean {
  const fall = clamp(1 - age / 0.1), out = clamp((age - 1.3) / 0.25), R = r * (1 - 0.75 * out);
  // (The drawing can get here a frame or two before the room says who is in it: then it is over them after all.)
  if (age > 1.55 || (age < 0.2 && caught(e, x, z, r))) return false;
  weave(e.k, x, g, z, ours, (a, b) => {
    const d = Math.hypot(a, b), t = Math.atan2(b, a), q = R * (1 + 0.14 * Math.sin(t * 4 + seed) * d);
    (Q.x = x + Math.cos(t) * q * d), (Q.y = g + 0.05 + fall * (0.7 - 0.35 * d) + 0.07 * Math.max(0, Math.sin(a * 5 + b * 4 + seed)) + out * 0.2 * (1 - d)), (Q.z = z + Math.sin(t) * q * d);
  });
  return true;
}

/** Everyone held in a net: goblins by a Ranger's, friends by a netter's. */
export function held(e: Frame): void {
  const { k, room, time, step } = e;
  for (const f of room.enemies) {
    if (!(f.snareUntil > time) || f.act === 'dead' || f.act === 'carried') continue;
    const [x, z] = e.at('e:' + f.id, f.x, f.y), s = f.scale ?? 1, big = f.kind === 'butcher', left = f.snareUntil - time;
    over(k, x, e.floor(x, z), z, (big ? 1.05 : 0.68) * s, (big ? 2.3 : 1.42) * s * clamp(left * 5, 0.15, 1), f.moving || f.act === 'chase' ? 0.16 : 0.07, step, (f.id % 90) + 1, true);
  }
  for (const h of room.heroes) {
    // (Hoisted by the ankle, or down: no net over them.)
    if (!((h.netUntil ?? -9) > time) || h.hoisted || h.act === 'down') continue;
    const [x, z] = e.at('h:' + h.id, h.x, h.y), left = h.netUntil! - time;
    over(k, x, e.floor(x, z), z, 0.74, 2.05 * clamp(left * 5, 0.15, 1), 0.12, step, 5, false);
  }
}
