/** Fire: torn, curling tongues that rise and come apart. Gathered in the hand, in flight, striking, and the scorch it leaves. */
import { type Kit, clamp, roll } from './kit';
import type { Path, Strike } from './news';
import { AT, along } from './path';
import { EMBER, FIRE, FIRE_LOW, FIRE_OUT, SCORCH, CHAR, SMOKE, type Tones } from './ramps';

const BALL: Tones = [FIRE[1], FIRE[2], FIRE[3], FIRE[4]];
const HEAD: Tones = [FIRE[1], FIRE[3], FIRE[4]];
const LICK: Tones = [FIRE[0], FIRE[1], FIRE[2]];
const FLASH: Tones = [0xd05a16, 0xf8c04a, 0xfffdf0];

/** One flame rooted at a spot, `h` long: it bellies, sways and curls right over at the tip, a lesser lick splitting off its back and a torn scrap flying from it. `loose`: off the ground, its foot drawn to a point. */
export function tongue(k: Kit, x: number, y: number, z: number, h: number, w: number, lean: number, step: number, seed: number, tones: Tones, loose = false): void {
  const { P, W } = k, n = 7, ph = step * 1.6 + seed * 2.3, hook = roll(seed, (step + seed) >> 2) < 0.5 ? -1 : 1, ds = h / (n - 1);
  let cx = x, cy = y, bx = x, by = y, bt = 0;
  for (let i = 0; i < n; i++) {
    const s = i / (n - 1), j = i * 3, turn = lean * (0.4 + s) + Math.sin(ph - s * 4.4) * 0.75 * s + hook * 2 * s ** 3;
    (P[j] = cx), (P[j + 1] = cy), (P[j + 2] = z);
    if (i === 2) (bx = cx), (by = cy), (bt = turn);
    (cx += Math.sin(turn) * ds), (cy += Math.cos(turn) * ds);
    W[i] = i === n - 1 ? 0 : w * (s < 0.3 ? (loose ? 0.1 : 0.66) + (loose ? 0.9 : 0.34) * (s / 0.3) : (1 - (s - 0.3) / 0.7) ** 0.9) * (0.86 + 0.28 * roll(seed + step, i));
  }
  const tx = P[18], ty = P[19];
  k.ribbon(n, tones);
  if (h > 0.45) {
    // The lick off its back, the other way.
    const l = h * (0.34 + 0.2 * roll(seed + step, 11));
    for (let i = 0; i < 5; i++) {
      const s = i / 4, j = i * 3, turn = bt - hook * (0.75 + 0.9 * s);
      (P[j] = bx), (P[j + 1] = by), (P[j + 2] = z + 0.012), (W[i] = i === 4 ? 0 : w * 0.5 * (1 - s) ** 0.8);
      (bx += (Math.sin(turn) * l) / 4), (by += (Math.cos(turn) * l) / 4);
    }
    k.ribbon(5, tones.length > 3 ? LICK : FIRE_OUT);
  }
  if (roll(seed, step) < 0.55) scrap(k, tx + hook * w * 0.5, ty + h * 0.16, z, w * 0.36, seed + step, tones[Math.min(tones.length - 1, 2)]);
}
/** A little torn bit of flame. */
function scrap(k: Kit, x: number, y: number, z: number, s: number, seed: number, col: number): void {
  const px = k.at(x, y, z), q = Math.max(s, px * 1.3), a = (roll(seed, 3) - 0.5) * q;
  k.f.tri(x - q * 0.6, y, z, x + q * 0.5, y + q * 0.3, z, x + a, y + q * 1.9, z, col);
  k.f.tri(x - q * 0.6, y, z, x + q * 0.5, y + q * 0.3, z, x - a * 0.6, y - q * 0.7, z, col);
}

/** A flame streaming back from the head of a thing in flight, lifting and whipping as it goes. */
function stream(k: Kit, p: Path, len: number, rise: number, side: number, w: number, step: number, seed: number, tones: Tones): void {
  const { P, W } = k, n = 7, ph = step * 2.1 + seed;
  for (let i = 0; i < n; i++) {
    const s = i / (n - 1), j = i * 3, wave = Math.sin(ph - s * 4.6) * 0.2 * s + side * s;
    along(p, p.flew - s * len);
    (P[j] = AT.x - p.dz * wave), (P[j + 1] = AT.y + rise * s ** 1.6 + Math.cos(ph - s * 4) * 0.08 * s), (P[j + 2] = AT.z + p.dx * wave);
    W[i] = i === n - 1 ? 0 : w * (s < 0.2 ? 0.75 + 1.25 * s : (1 - (s - 0.2) / 0.8) ** 0.85) * (0.88 + 0.24 * roll(seed + step, i));
  }
  k.ribbon(n, tones);
}
/** Licks left standing in the air where it went by, rising and dying in turn. */
export function wake(k: Kit, p: Path, since: number, step: number, size: number): void {
  const gap = 0.62;
  // (The first a little way back, more for a big one, or it stands in front of the heart seen from behind.)
  for (let d = Math.floor((p.flew - size * 1.4) / gap) * gap, i = 0; d > 0.3 && i < 7; d -= gap, i++) {
    const age = (p.flew - d) / p.speed + since, q = age / 0.42;
    if (q >= 1) break;
    along(p, d);
    const id = p.seed + Math.round(d / gap), h = size * (0.75 - 0.5 * q) * (0.45 + 0.95 * roll(id, 5));
    tongue(k, AT.x + (roll(id, 1) - 0.5) * 0.34, AT.y - 0.1 + (roll(id, 6) - 0.5) * 0.2 + age * 1.1, AT.z + (roll(id, 7) - 0.5) * 0.34, h, h * 0.3, (roll(id, 2) - 0.5) * 0.8, step, id, q < 0.4 ? FIRE_LOW : FIRE_OUT, true);
  }
}
export function fly(k: Kit, p: Path, burst: number, step: number): void {
  const big = burst > 0, R = big ? 0.2 + 0.15 * burst : 0.17;
  wake(k, p, 0, step, big ? 0.75 + burst * 0.2 : 0.55);
  // (Its tail, but not a big one's going straight away: seen end on, that is a dark scrawl over its heart.)
  k.at(p.x, p.y, p.z);
  if (!big || p.dx * k.ex + p.dz * k.ez > -0.55) stream(k, p, big ? 1.1 + burst * 0.4 : 1.35, big ? R * 1.6 : 0.3, 0, R * 1.05, step, p.seed, FIRE);
  // Flames rooted along it, blown back the way it came and up.
  const n = big ? 6 : 3;
  for (let i = 0; i < n; i++) {
    const a = big ? (i / (n - 1) - 0.5) * 2.4 : 0, h = (big ? R * (2 + 0.5 * Math.cos(a)) : 0.62 - i * 0.08) * (0.8 + 0.4 * roll(p.seed + (step >> 1), i));
    along(p, p.flew - (big ? R * 0.6 : 0.28 + i * 0.36));
    tongue(k, AT.x + Math.sin(a) * R * 0.75, AT.y + (big ? Math.cos(a) * R * 0.45 : 0.02 + i * 0.05), AT.z, h, h * 0.27, a * 0.55 - p.dx * (0.95 - i * 0.05), step, p.seed + i * 5, i % 2 ? FIRE_LOW : FIRE, true);
  }
  along(p, p.flew);
  // (Its heart, laid over the flames toward the eye: from behind him it is what you follow.)
  k.at(AT.x, AT.y, AT.z);
  const near = big ? R * 1.3 : 0.12;
  k.star(AT.x + k.ex * near, AT.y + k.ey * near, AT.z + k.ez * near, R * (big ? 1.05 : 1.2) * (0.95 + 0.12 * (step & 1)), big ? 7 : 5, 0.8, p.seed + step, big ? BALL : HEAD);
}

/** In the hand: tongues climbing off the tip, fuller as it gathers; at the full, white. */
export function hand(k: Kit, x: number, y: number, z: number, grow: number, full: boolean, step: number, seed: number): void {
  const h = 0.2 + 0.42 * grow;
  for (let i = 0; i < 3; i++) if (i === 1 || grow > 0.3) tongue(k, x + (i - 1) * 0.07 * (1 + grow), y - 0.05, z + (i === 1 ? 0.03 : 0), h * (i === 1 ? 1 : 0.68), h * 0.27, (i - 1) * 0.5, step, seed + i * 7, i === 1 ? FIRE : FIRE_LOW);
  if (full) k.star(x, y + 0.08, z, 0.24 + 0.1 * (step & 1), 5, 0.4, seed + step, FLASH);
}

const GROW = [0.62, 1, 1.05, 0.86, 0.6, 0.34], UP = [0, 0, 0.12, 0.34, 0.62, 0.95], PILLAR = [0.55, 1, 1.15, 1.2, 1.25, 1.3];
export function strike(k: Kit, s: Strike, age: number, step: number): boolean {
  const st = Math.floor(age * 12), big = s.kind === 'burst', r = s.r;
  if (s.tail) wake(k, s, age, step, big ? 0.7 : 0.5);
  if (!big) {
    const m = s.weak ? 0.6 : 1;
    if (st === 0) k.star(s.x, s.y, s.z + 0.1, 0.5 * m, 7, 0.58, s.seed, FLASH);
    if (st < 6) for (let i = 0; i < 5; i++) {
      // (Coming apart, they go one by one, each off its own way.)
      if (roll(s.seed, i + 70) < (st - 2) * 0.27) continue;
      const a = i - 2, h = 1.05 * m * (1 - 0.16 * Math.abs(a)) * GROW[st] * (0.8 + 0.4 * roll(s.seed, i));
      tongue(k, s.x + a * (0.13 + UP[st] * 0.14) * m, s.y - 0.3 + UP[st] * (0.6 + 0.6 * roll(s.seed, i + 40)), s.z + 0.02 * i, h, h * 0.27, a * 0.42, step, s.seed + i * 3, st < 2 ? FIRE : st < 4 ? FIRE_LOW : FIRE_OUT, st > 1);
    }
    if (s.weak) return age < 0.5;
    left(k, s, age, 0.42, 3, step);
    return age < 2.4;
  }
  // The held one: the ground goes up in a ring as wide as the room judged it, tallest in the middle.
  // (A big one is more flames, not bigger ones: past a man's height they would be paper.)
  const tall = Math.min(r, 1.5);
  if (st === 0) k.star(s.x, s.g + 0.6 + tall * 0.2, s.z, tall * 0.6 + 0.2, 11, 0.7, s.seed, FLASH);
  const n = Math.min(26, Math.round(7 + r * 6)), heart = Math.round(clamp((r - 0.7) / 1.7) * 7);
  // (A wide one's middle is a pillar: flames stood on the shoulders of flames, half as high again as a man, leaning out at the top.)
  if (st < 6) for (let i = 0; i < heart; i++) {
    if (roll(s.seed, i + 190) < (st - 2) * 0.22) continue;
    const up = i / heart, a = i * 2.4 + s.seed, w = r * (0.1 + 0.14 * up), h = (1.75 - 0.35 * up) * GROW[st] * (0.85 + 0.3 * roll(s.seed, i + 130));
    tongue(k, s.x + Math.cos(a) * w, s.g + up * 1.75 * PILLAR[st] + UP[st] * 0.7, s.z + Math.sin(a) * w * 0.6 + 0.05 * i, h, h * 0.27 + 0.06, Math.cos(a) * (0.12 + 0.5 * up), step, s.seed + i + 50, st < 2 ? BALL : st < 4 ? FIRE_LOW : FIRE_OUT, up > 0.2 || st > 2);
  }
  if (st < 6) for (let i = 0; i < n; i++) {
    if (roll(s.seed, i + 90) < (st - 2) * 0.2) continue;
    const q = i < n * 0.64 ? 0.92 : 0.5, a = i * 2.4 + roll(s.seed, i) * 0.5, x = s.x + Math.cos(a) * r * q, z = s.z + Math.sin(a) * r * q, f = st < 2 || q < 0.8 ? GROW[st] : GROW[st] * 0.86;
    const h = (0.75 + tall * 0.42) * (1.45 - 0.75 * q) * f * (0.75 + 0.5 * roll(s.seed, i + 30));
    tongue(k, x, s.g + UP[st] * (0.6 + tall * 0.25), z, h, h * 0.25 + 0.05, Math.cos(a) * 0.45 * q, step, s.seed + i, st < 2 ? BALL : st < 4 ? FIRE_LOW : FIRE_OUT, st > 2);
  }
  for (let i = 0, m = 3 + Math.round(r * 1.6); i < m && st > 2 && st < 11; i++) {
    const a = i * 2.4 + roll(s.seed, i + 60), up = 0.5 + tall * 0.4 + (st - 3) * (0.12 + 0.12 * roll(s.seed, i + 64)) + i * 0.09, q = i % 2 ? 0.65 : 0.3;
    k.star(s.x + Math.cos(a) * r * q, s.g + up, s.z + Math.sin(a) * r * q * 0.7, (0.2 + 0.14 * roll(s.seed, i + 68)) * (1 + st * 0.05), 5, 0.82, s.seed + i + (st >> 1), SMOKE, 190 - (st - 3) * 20);
  }
  if (st < 7) for (let i = 0; i < 8 + r * 2; i++) {
    // Sparks thrown out and falling.
    const a = i * 2.1 + roll(s.seed, i), v = Math.min(r, 2) * (1.6 + 1.4 * roll(s.seed, i + 9)), y = s.g + 0.4 + (3.4 * (0.6 + roll(s.seed, i + 19)) - 9 * age) * age;
    if (y > s.g) scrap(k, s.x + Math.cos(a) * v * age * 1.4, y, s.z + Math.sin(a) * v * age * 1.4, 0.045, i + step, EMBER[Math.min(2, st >> 1)]);
  }
  left(k, s, age, r, Math.round(6 + r * 5), step);
  return age < 3.4;
}

/** Burnt ground, bitten in from its rim as it goes, and embers that crawl about it. */
function left(k: Kit, s: Strike, age: number, r: number, n: number, step: number): void {
  const go = clamp((age - (r > 0.6 ? 2.6 : 1.8)) * 1.4), y = s.g + 0.03, R = r * (1 - go * 0.6);
  // (Bitten all round and streaked outward, the ground still showing through it: burnt earth, not a hole.)
  k.patch(s.x, y, s.z, R, 22, 0.5, s.seed, CHAR, 120);
  k.patch(s.x, y + 0.004, s.z, R * 0.7, 16, 0.6, s.seed + 9, SCORCH, 130);
  k.patch(s.x + R * 0.08, y + 0.008, s.z, R * 0.36, 9, 0.5, s.seed + 5, SCORCH, 150);
  for (let i = 0, m = Math.round(7 + r * 5); i < m; i++) {
    const a = (i / m) * 6.28 + roll(s.seed, i + 20) * 0.6, c = Math.cos(a) * R, e = Math.sin(a) * R, q = 0.8 + 0.45 * roll(s.seed, i + 33);
    k.score(s.x + c * 0.45, s.z + e * 0.45, s.x + c * q, s.z + e * q, y + 0.012, 0.03 + 0.035 * r, 0.006, SCORCH, 150);
  }
  for (let i = 0; i < n; i++) {
    const life = 0.7 + 1.7 * roll(s.seed, i + 80), q = age / life;
    if (q >= 1) continue;
    const a = i * 2.4 + (roll(s.seed, i + 5) < 0.5 ? -1 : 1) * Math.floor(age * 6) * 0.045, d = r * (0.35 + 0.58 * roll(s.seed, i + 50)), x = s.x + Math.cos(a) * d, z = s.z + Math.sin(a) * d;
    if (i % 4 === 0 && r > 0.6 && q < 0.55 && age > 0.4) tongue(k, x, s.g, z, (0.42 - 0.4 * q) * k.clear(x, z), 0.09, 0, step, s.seed + i, FIRE_LOW);
    else scrap(k, x, y + 0.03, z, 0.035, i + (step >> 1), EMBER[Math.min(3, Math.floor(q * 4))]);
  }
}
