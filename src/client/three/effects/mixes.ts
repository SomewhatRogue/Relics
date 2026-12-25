/** What comes of things meeting: steam, a flare, ice shattering; and of a thing landing: a bomb, a smoke bomb, a pot of oil, anything into water, into a shield, or through someone. */
import { tongue } from './fire';
import type { Frame } from './frame';
import { clamp, roll } from './kit';
import { type Strike, landed } from './news';
import { CHAR, EARTH, FIRE, FIRE_LOW, FIRE_OUT, FOUL, FROST, FUG, SCORCH, SPRAY, STEAM, type Tones } from './ramps';
import { type What, fly, shadow } from './shafts';
import { lump } from './smoke';

const HOT: Tones = [0xd05a16, 0xf8c04a, 0xfffdf0], CLEAN: Tones = [0xc4cad2, 0xffffff], DUSTY: Tones = [EARTH[1], EARTH[2], EARTH[3]], BREATH: Tones = [0x8f8b98, 0xcfccd6], OILY: Tones = [0x0d0a07, FOUL[1]];

/** Fire on frost: white, rolling up and over itself. It is gone in under a second. */
export function steam({ k }: Frame, s: Strike, age: number): boolean {
  const st = Math.floor(age * 12);
  if (st === 0) k.star(s.x, s.g + 1, s.z + 0.2, 0.75, 8, 0.4, s.seed, CLEAN);
  for (let i = 0; i < 11; i++) {
    const t = age - 0.04 * (i % 4);
    if (t < 0 || roll(s.seed, i + 30) < (age - 0.45) * 2) continue;
    const a = i * 2.4, out = 0.25 + (0.75 + 0.5 * roll(s.seed, i)) * (1 - Math.exp(-t * 5)), up = 0.5 + t * (1.5 + 1.6 * roll(s.seed, i + 9));
    lump(k, s.x + Math.cos(a) * out, s.g + up, s.z + Math.sin(a) * out * 0.7, (0.3 + 0.22 * roll(s.seed, i + 14)) * (1 + 0.5 * clamp(t * 2)), s.seed + i + (st >> 1), STEAM, 205 - Math.min(90, st * 9));
  }
  return age < 1;
}

/** Fire on oil or storm: a white flash and flames thrown flat out all round, then up. */
export function flare({ k, step }: Frame, s: Strike, age: number): boolean {
  const st = Math.floor(age * 12);
  if (st < 2) k.star(s.x, s.g + 1, s.z + 0.3, st ? 0.8 : 1.5, 9, 0.34, s.seed + st, HOT);
  if (st < 6) for (let i = 0; i < 11; i++) {
    if (roll(s.seed, i + 90) < (st - 2) * 0.24) continue;
    const a = (i / 11) * 6.283 + roll(s.seed, i) * 0.4, c = Math.cos(a), d = Math.sin(a), q = 0.35 + 0.95 * (1 - Math.exp(-age * 14)), h = (1.15 + 0.6 * roll(s.seed, i + 20)) * FLARE[st];
    tongue(k, s.x + c * q, s.g + 0.35 + age * 1.8, s.z + d * q * 0.8, h, h * 0.24, c * (st < 2 ? 1.25 : 0.5), step, s.seed + i, st < 2 ? FIRE : st < 4 ? FIRE_LOW : FIRE_OUT, true);
  }
  ring(k, s, age, 1.5, CHAR, SCORCH, 2);
  return age < 2.6;
}
const FLARE = [0.8, 1.1, 1, 0.8, 0.55, 0.3];

/** Burnt or broken ground, streaked outward from the middle. */
function ring(k: Frame['k'], s: Strike, age: number, r: number, rim: number, heart: number, stay: number): void {
  const go = clamp((age - stay) * 1.8), R = r * (1 - go * 0.7), y = s.g + 0.03;
  k.patch(s.x, y, s.z, R * 0.8, 18, 0.5, s.seed, rim, 130), k.patch(s.x, y + 0.004, s.z, R * 0.45, 11, 0.5, s.seed + 9, heart, 150);
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * 6.283 + roll(s.seed, i + 20) * 0.6, c = Math.cos(a) * R, d = Math.sin(a) * R, q = 0.8 + 0.4 * roll(s.seed, i + 33);
    k.score(s.x + c * 0.4, s.z + d * 0.4, s.x + c * q, s.z + d * q, y + 0.01, 0.07 * r, 0.01, heart, 140);
  }
}

/** Ice gone to pieces: a hard white star, and the pieces (bits.ts) falling and lying there. */
export function shatter(e: Frame, s: Strike, age: number): boolean {
  if (age < 0.001) e.bits.burst(e, 'ice', 15, s.x, s.g + 0.9, s.z, 2.3, 3.4, 1.3, 0.9);
  if (age < 0.085) e.k.star(s.x, s.g + 1, s.z + 0.2, 1.15, 8, 0.2, s.seed, FROST);
  else if (age < 0.17) e.k.star(s.x, s.g + 1, s.z + 0.2, 0.7, 6, 0.16, s.seed + 1, CLEAN);
  return age < 0.17;
}

/** A bomb: a flash, the ground thrown up in clods, brown smoke over a broken hole. As wide as the room judged it. */
export function blast(e: Frame, s: Strike, age: number): boolean {
  const { k, step } = e, st = Math.floor(age * 12), r = s.r;
  if (age < 0.001) e.bits.burst(e, 'clod', Math.round(8 + r * 3), s.x, s.g + 0.2, s.z, 1.6 * r, 5.5, 1.4, 0.8);
  if (st < 2) k.star(s.x, s.g + 0.7, s.z + 0.2, r * (st ? 0.6 : 0.95), 10, 0.5, s.seed + st, HOT);
  if (st < 3) for (let i = 0; i < 9; i++) {
    // Earth going up in torn wedges, broad at the foot: a crown of them, leaning out.
    const a = (i / 9) * 6.283 + roll(s.seed, i) * 0.4, c = Math.cos(a), d = Math.sin(a), q = r * (0.35 + 0.35 * roll(s.seed, i + 8)), h = (0.4 + 0.26 * r) * SPOUT[st] * (0.55 + 0.9 * roll(s.seed, i + 4)), l = Math.hypot(0.55, 1);
    k.shard(s.x + c * q, s.g - 0.05, s.z + d * q, (c * 0.55) / l, 1 / l, (d * 0.55) / l, h * l, 0.13 + 0.06 * r, EARTH, 0.18, roll(s.seed, i) * 3);
  }
  if (st > 0 && st < 11) for (let i = 0; i < 7; i++) {
    const a = i * 2.4 + 1, q = r * (0.35 + 0.4 * roll(s.seed, i + 50)) * (0.7 + 0.3 * clamp(age * 3));
    lump(k, s.x + Math.cos(a) * q, s.g + 0.5 + age * (0.8 + 0.7 * roll(s.seed, i + 60)), s.z + Math.sin(a) * q * 0.8, (0.34 + 0.2 * roll(s.seed, i + 70)) * (1 + age * 0.4), s.seed + i + (st >> 1), i & 1 ? DUSTY : FUG, 200 - st * 14);
  }
  if (st < 4) for (let i = 0; i < 3; i++) tongue(k, s.x + (i - 1) * 0.35 * r, s.g + 0.2 + age, s.z, (1 - st * 0.2) * r * 0.7, 0.2, (i - 1) * 0.5, step, s.seed + i, st < 2 ? FIRE_LOW : FIRE_OUT, true);
  ring(k, s, age, r, EARTH[0], SCORCH, 2.4);
  return age < 3;
}
const SPOUT = [0.6, 1, 0.8];

/** A smoke bomb breaking: a white crack and its shell. (The cloud is the room's: smoke.ts.) */
export function pop(e: Frame, s: Strike, age: number): boolean {
  if (age < 0.001) e.bits.burst(e, 'sherd', 5, s.x, s.g + 0.15, s.z, 2.4, 3.2, 0.8, 0.8);
  if (age < 0.085) e.k.star(s.x, s.g + 0.35, s.z + 0.1, 0.7, 7, 0.3, s.seed, CLEAN);
  return age < 0.1;
}

/** A pot of oil bursting: its sherds, a crown of black drops, and splashes flung out over the ground. (The slick is the room's.) */
export function spill(e: Frame, s: Strike, age: number): boolean {
  const { k } = e, st = Math.floor(age * 12), go = clamp((age - 0.9) * 2);
  if (age < 0.001) e.bits.burst(e, 'sherd', 8, s.x, s.g + 0.2, s.z, 2.2, 3.4, 1.25, 1.6);
  if (st < 6) for (let i = 0; i < 11; i++) {
    // Fat drops, each on its own arc.
    const a = (i / 11) * 6.283 + roll(s.seed, i) * 0.5, v = 1 + 1.6 * roll(s.seed, i + 3), y = s.g + 0.15 + (2.6 + 1.8 * roll(s.seed, i + 5)) * age - 6.2 * age * age;
    if (y > s.g) k.star(s.x + Math.cos(a) * v * age, y, s.z + Math.sin(a) * v * age, 0.055 + 0.06 * roll(s.seed, i + 7), 4, 0.8, i, OILY);
  }
  for (let i = 0; i < 7; i++) {
    const a = i * 2.4 + s.seed, d = s.r * (0.95 + 0.4 * roll(s.seed, i + 12)) * clamp(age * 6);
    k.patch(s.x + Math.cos(a) * d, s.g + 0.032, s.z + Math.sin(a) * d, (0.1 + 0.12 * roll(s.seed, i + 16)) * (1 - go), 7, 0.3, s.seed + i, 0x120d08, 210);
  }
  return age < 1.4;
}

/** Into water: a crown of spray, then rings going out. `r`: how big a thing it was. */
export function splash({ k }: Frame, s: Strike, age: number): boolean {
  const st = Math.floor(age * 12), m = s.r || 1;
  if (st < 4) for (let i = 0; i < 7; i++) {
    const a = (i / 7) * 6.283 + roll(s.seed, i) * 0.5, c = Math.cos(a), d = Math.sin(a), h = m * [0.4, 0.75, 0.6, 0.25][st] * (0.6 + 0.7 * roll(s.seed, i + 5)), q = m * (0.1 + st * 0.07);
    k.stroke(s.x + c * q, s.g, s.z + d * q, s.x + c * (q + h * 0.35), s.g + h, s.z + d * (q + h * 0.35), 0.05 * m, SPRAY, 0.6, 0.15);
  }
  for (let j = 0; j < 2; j++) {
    const t = age - j * 0.16, R = m * (0.25 + t * 1.3);
    if (t < 0 || t > 0.6) continue;
    for (let i = 0; i < 12; i++) if ((i + st) % 4) { const a = (i / 12) * 6.283, b = a + 0.45; k.score(s.x + Math.cos(a) * R, s.z + Math.sin(a) * R * 0.9, s.x + Math.cos(b) * R, s.z + Math.sin(b) * R * 0.9, s.g + 0.02, 0.03, 0.03, SPRAY[1], 200 - Math.round(t * 200)); }
  }
  return age < 0.8;
}

/** Stopped by a shield: a hard flat star on the face of it, and splinters. */
export function board(e: Frame, s: Strike, age: number): boolean {
  if (age < 0.001) e.bits.burst(e, 'splint', 4, s.x, s.y, s.z, 1.6, 2.6, 1, 0.5, -s.dx * 1.2, -s.dz * 1.2);
  if (age < 0.085) e.k.star(s.x, s.y, s.z + 0.12, 0.44, 4, 0.2, 0.78, CLEAN);
  else if (age < 0.17) e.k.star(s.x, s.y, s.z + 0.12, 0.24, 4, 0.2, 0.2, CLEAN);
  return age < 0.17;
}
/** Through someone and on. */
export function nick({ k }: Frame, s: Strike, age: number): boolean {
  if (age < 0.085) k.star(s.x, s.y, s.z + 0.1, 0.2 + s.r * 0.22, 5, 0.22, s.seed, CLEAN);
  return age < 0.085;
}
/** Let go of: a breath out of the end of a blowpipe; the crack of a heavy string. */
export function loose({ k }: Frame, s: Strike, age: number): boolean {
  const st = Math.floor(age * 12);
  if (s.thing === 'dart') for (let i = 0; i < 3; i++) k.star(s.x + s.dx * (0.2 + age * (2 + i * 2)) + (i - 1) * 0.05, s.y + age * 0.5, s.z + s.dz * (0.2 + age * (2 + i * 2)), 0.07 - st * 0.015 + 0.01 * i, 4, 0.8, s.seed + i, BREATH);
  else k.star(s.x, s.y, s.z, s.thing === 'heart' ? 0.36 : 0.17, s.thing === 'heart' ? 6 : 4, 0.2, s.seed, s.thing === 'heart' ? [0xf0c456, 0xfffbe6] : CLEAN);
  return age < (s.thing === 'dart' ? 0.25 : 0.085);
}
const POST: What = { kind: 'bolt', ours: true, el: '', seed: 1 };
/** (Its start is kept in x2, z2, and how far it has to go in `r`.) */
export function post(e: Frame, s: Strike, age: number): boolean {
  (s.flew = age * s.speed), (s.x = s.x2 + s.dx * s.flew), (s.z = s.z2 + s.dz * s.flew), (s.g = e.floor(s.x, s.z)), (s.y = s.g + 1.15), (s.oy = 1);
  if (s.flew >= s.r) return (landed('nick', s.x2 + s.dx * s.r, s.z2 + s.dz * s.r).y = s.y), false;
  return fly(e.k, s, POST, e.step), shadow(e.k, s, POST), true;
}
