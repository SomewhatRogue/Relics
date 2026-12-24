/**
 * Everything with a point: how each flies (the knife turning end over end, the dart and the bolt true, the javelin with a
 * flutter in its tail), its shadow, and how it stands in what it struck: the ground, a wall, a body (left.ts).
 */
import type { Augment } from '../../../shared/tuning';
import { body } from './arrow';
import { type Kit, roll } from './kit';
import type { Path } from './news';
import { AT, along, slope } from './path';
import { CHIP, DUST, OURS, SHADE, THEIRS, type Tones } from './ramps';
import { HALF, dart, javelin, knife, quarrel } from './things';
import { SOOT, STREAK, type Shaft, trail } from './trail';
import { A, face, tip } from './turned';

/** What is being drawn: the thing, whose it is, and (a javelin) its element. */
export interface What { kind: Shaft; ours: boolean; el: Augment; seed: number }

/** One of them, its middle at (x, y, z), pointing along (dx, dy, dz), turned over by `over` and about itself by `roll`. */
export function thing(k: Kit, w: What, x: number, y: number, z: number, dx: number, dy: number, dz: number, over: number, turn: number, step: number): void {
  if (w.kind === 'arrow' || w.kind === 'heart') {
    if (over) tip(dx, dy, dz, over), (dx = A.fx), (dy = A.fy), (dz = A.fz);
    // (An arrow seen dead end on has no side to it: it is never quite upright.)
    return body(k, x, y, z, dx + (Math.hypot(dx, dz) < 1e-3 ? 1e-3 : 0), dy, dz, w.ours ? OURS : THEIRS, w.kind === 'heart' ? HALF.heart / HALF.arrow : 1, w.kind === 'heart' ? 1.7 : 1);
  }
  over ? tip(dx, dy, dz, over, turn) : face(dx, dy, dz, turn);
  if (w.kind === 'knife') knife(k, x, y, z);
  else if (w.kind === 'bolt') quarrel(k, x, y, z);
  else if (w.kind === 'dart') dart(k, x, y, z);
  else javelin(k, x, y, z, w.el, step, w.seed);
}

const streak = (w: What) => (w.ours ? STREAK[w.kind] : SOOT);
/** An eighth of a turn for every so many tiles: a knife, 26 cm of it, goes round about once in four metres. */
const EIGHTH = 0.55;

/** In flight, where `along` says it is. */
export function fly(k: Kit, p: Path, w: What, step: number): void {
  trail(k, p, streak(w), HALF[w.kind] * 0.95, 0, step);
  along(p, p.flew);
  const x = AT.x, y = AT.y, z = AT.z, up = slope(p, p.flew);
  if (w.kind === 'knife') {
    const n = Math.floor(p.flew / EIGHTH) + (p.seed & 7);
    thing(k, w, x, y, z, p.dx, up, p.dz, (n * Math.PI) / 4, 0.35, step);
    // (Its flat catching the light once a turn: far off, that is all there is of it.)
    if ((n & 3) === 1) k.star(x + k.ex * 0.1, y + k.ey * 0.1, z + k.ez * 0.1, Math.max(0.13, k.at(x, y, z) * 3), 4, 0.18, 0.4, GLINT);
  } else if (w.kind === 'javelin') {
    // The tail swings a little after it leaves the hand, and settles.
    const q = Math.sin(p.flew * 2.6) * 0.09 * Math.exp(-p.flew * 0.32);
    thing(k, w, x, y, z, p.dx - p.dz * q, up + q * 0.5, p.dz + p.dx * q, 0, p.flew * 0.8, step);
  } else thing(k, w, x, y, z, p.dx, up, p.dz, 0, w.kind === 'dart' ? 0 : p.flew * 1.1, step);
  // HEARTSEEKER pushes the air before it: two swept strokes off its head.
  if (w.kind === 'heart') for (const s of SIDES) k.stroke(x + p.dx * 0.62, y, z + p.dz * 0.62, x - p.dx * 0.2 - p.dz * s * 0.34, y + 0.05, z - p.dz * 0.2 + p.dx * s * 0.34, 0.045, WAVE, 0.6, 0);
}
const SIDES = [-1, 1], GLINT: Tones = [0xe2e8f0, 0xffffff], WAVE: Tones = [0xf0c456, 0xfffbe6];

/** Its shadow: a stroke on the ground right under it, as long as it is (a knife's comes and goes as it turns). */
export function shadow(k: Kit, p: Path, w: What): void {
  along(p, p.flew);
  const h = HALF[w.kind] * (w.kind === 'knife' ? 0.45 + 0.55 * Math.abs(Math.cos((Math.floor(p.flew / EIGHTH) * Math.PI) / 4)) : 1), px = k.at(AT.x, p.g, AT.z), s = Math.max(w.kind === 'dart' ? 0.03 : 0.045, px * 1.4);
  k.score(AT.x - p.dx * h, AT.z - p.dz * h, AT.x + p.dx * h, AT.z + p.dz * h, p.g + 0.035, s, s * 0.6, SHADE, 135);
}

/** How steeply each stands in the ground, and how much of it goes in. */
const LEAN: Record<Shaft, number> = { arrow: -0.95, heart: -0.8, bolt: -0.75, knife: -1.1, dart: -1.2, javelin: -1 }, IN: Record<Shaft, number> = { arrow: 0.06, heart: 0.16, bolt: 0.14, knife: 0.1, dart: 0.05, javelin: 0.3 };

/** How far each sags in a wall. */
const HANGS: Record<Shaft, number> = { arrow: 0.3, heart: 0.25, bolt: 0.2, knife: 0.7, dart: 0.5, javelin: 0.22 };

/** Stuck in what it hit, its point at the spot: it shivers a moment about it, and a puff goes up from there. `age`: since it stuck. */
export function stuck(k: Kit, p: Path, w: What, age: number, step: number, floor = p.range > 0 && p.flew > p.range * 0.98): void {
  trail(k, p, streak(w), 0, age + 0.001, step);
  along(p, p.flew);
  // (In the ground it stands up out of it, tail high, so it is seen from behind him; in a wall its tail sags, or he would see only the end of it.)
  const up = floor ? LEAN[w.kind] : slope(p, p.flew) + HANGS[w.kind], h = HALF[w.kind] * 0.95, l = Math.hypot(1, up), q = Math.sin(age * 85) * Math.exp(-age * 7) * 0.2, tx = AT.x + (floor ? 0 : p.dx * h * 0.7), ty = floor ? p.g + 0.02 : AT.y, tz = AT.z + (floor ? 0 : p.dz * h * 0.7);
  const dx = p.dx - p.dz * q, dz = p.dz + p.dx * q, uy = up + q * 0.5, m = Math.hypot(dx, uy, dz), back = (h - IN[w.kind]) / m;
  // (Swung about its point, which stays where it bit.)
  thing(k, w, tx - dx * back, ty - uy * back, tz - dz * back, dx, uy, dz, 0, w.kind === 'knife' ? 0.5 : 0, step);
  puff(k, tx - (p.dx / l) * 0.06, ty, tz + 0.04, p.g, age, p.seed, w.kind === 'javelin' || w.kind === 'heart' ? 1.7 : w.kind === 'dart' ? 0.45 : w.kind === 'knife' ? 0.65 : 1, floor ? DUST : CHIP);
}
/** Dust off the ground, or chips off a wall: a few lumps going out and up, gone in a third of a second. */
export function puff(k: Kit, x: number, y: number, z: number, g: number, age: number, seed: number, size: number, tones: Tones): void {
  const st = Math.floor(age * 12);
  if (st > 3) return;
  for (let i = 0; i < 5; i++) {
    const a = (i - 2) * 0.6 + roll(seed, i) * 0.4, out = (0.1 + st * (0.1 + 0.05 * roll(seed, i + 5))) * size, r = PUFF[st] * size;
    k.star(x + Math.sin(a) * out, Math.max(g + 0.05, y + Math.cos(a) * out * 0.7), z, r, 4, 0.7, seed + i + st, tones);
  }
}
const PUFF = [0.1, 0.15, 0.12, 0.06];
