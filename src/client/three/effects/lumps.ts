/** What is lobbed, true size: pots, flasks, the smoke bomb, the gall, the lodestone, a stone, a torch. Each about its middle, the way `face` or `tip` (turned.ts) has just set it. */
import type { Kit } from './kit';
import { tongue } from './fire';
import { ASH, BRASS, CLAY, EMBER, FIRE, FIRE_LOW, FOUL, GALL, GRIP, LODE, ROCK, type Tones } from './ramps';
import { A, turned } from './turned';

const POT = [-0.2, 0, -0.18, 0.11, -0.04, 0.2, 0.1, 0.15, 0.15, 0.08, 0.21, 0.1, 0.22, 0], RAG = [0.2, 0.075, 0.27, 0.05, 0.3, 0];
/** A goblin's pot of lamp oil, as big as its head; `lit`: the rag in its neck alight. */
export function pot(k: Kit, x: number, y: number, z: number, lit: boolean, step: number, seed: number): void {
  turned(k, x, y, z, POT, 6, CLAY, 1, 1, true), turned(k, x, y, z, RAG, 4, FOUL, 1, 1);
  if (!lit) return;
  const tx = x + A.fx * 0.28, ty = y + A.fy * 0.28, tz = z + A.fz * 0.28;
  tongue(k, tx, ty - 0.03, tz, 0.44, 0.12, -A.fx * 0.5, step, seed, FIRE, true);
}
const BOMB = [-0.15, 0, -0.11, 0.11, 0, 0.155, 0.1, 0.12, 0.14, 0.05, 0.19, 0.045, 0.19, 0], STRAP = [-0.03, 0.165, 0.03, 0.165];
/** The Rogue's smoke bomb: a ball of black clay strapped in leather, its fuse spitting. */
export function smokebomb(k: Kit, x: number, y: number, z: number, step: number): void {
  turned(k, x, y, z, BOMB, 6, SOOTY, 1, 1.2, true), turned(k, x, y, z, STRAP, 6, GRIP, 1, 1.2, true);
  fuse(k, x + A.fx * 0.23, y + A.fy * 0.23, z + A.fz * 0.23, 0.13, step);
}
const SOOTY: Tones = [0x1b1a20, 0x34323c, 0x565260, 0x7f7a88, 0xb4aeb8];
/** A spark on a fuse, never still. */
export function fuse(k: Kit, x: number, y: number, z: number, r: number, step: number): void {
  k.star(x, y, z, Math.max(r * (step & 1 ? 1.2 : 0.8), k.at(x, y, z) * 1.6), 4, 0.3, step * 1.7, [EMBER[2], EMBER[1], 0xfffdf0]);
}
const FLASK = [-0.17, 0, -0.16, 0.1, -0.02, 0.12, 0.07, 0.045, 0.16, 0.045, 0.17, 0], CORK = [0.16, 0.04, 0.21, 0.035, 0.21, 0];
/** A stoppered flask, the drink in it showing through. */
export function flask(k: Kit, x: number, y: number, z: number, ramp: Tones): void {
  turned(k, x, y, z, FLASK, 6, ramp, 1, 1, true), turned(k, x, y, z, CORK, 4, ASH, 1, 1);
}
const NUT = [-0.17, 0, -0.12, 0.13, 0.03, 0.17, 0.13, 0.11, 0.17, 0];
/** The gall bomb: an oak gall, wrinkled and swollen, packed and fused. */
export function gall(k: Kit, x: number, y: number, z: number, step: number): void {
  turned(k, x, y, z, NUT, 5, GALL, 0.9, 1.2, true);
  fuse(k, x + A.fx * 0.22, y + A.fy * 0.22, z + A.fz * 0.22, 0.14, step);
}
const STONE = [-0.2, 0, -0.12, 0.12, 0.05, 0.15, 0.2, 0];
/** The lodestone: a dark cut stone in a brass band. */
export function lodestone(k: Kit, x: number, y: number, z: number): void {
  turned(k, x, y, z, STONE, 4, LODE, 1, 1.2, true), turned(k, x, y, z, STRAP, 4, BRASS, 1, 1);
}
const COBBLE = [-0.13, 0, -0.08, 0.1, 0.05, 0.115, 0.13, 0];
/** A stone off the road, as big as a fist. */
export function cobble(k: Kit, x: number, y: number, z: number): void { turned(k, x, y, z, COBBLE, 5, ROCK, 0.85, 1.5, true); }

const STICK = [-0.42, 0.028, 0.26, 0.032], WRAP = [0.2, 0.05, 0.34, 0.075, 0.44, 0];
export function torch(k: Kit, x: number, y: number, z: number, step: number, seed: number): void {
  turned(k, x, y, z, STICK, 4, FOUL, 1, 0.8), turned(k, x, y, z, WRAP, 4, GRIP, 1, 1);
  const tx = x + A.fx * 0.36, ty = y + A.fy * 0.36, tz = z + A.fz * 0.36;
  tongue(k, tx, ty, tz, 0.55, 0.15, -A.fx * 0.7, step, seed, FIRE, true), tongue(k, tx + 0.05, ty, tz, 0.36, 0.1, -A.fx * 1.1, step, seed + 4, FIRE_LOW, true);
}
