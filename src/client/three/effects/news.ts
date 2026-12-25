/**
 * Where the fight's events meet the new effects (fxmagic.ts, fxmage.ts, fxmagetap.ts write here; effects.ts draws): a pool
 * of strikes, each a thing that landed, and whether the new effects are drawing at all. They are only while the 2.5D view
 * draws under `?crisp`, so with either off every event is painted as it always was. No three.js here: tests read it plain.
 */
import type { Augment } from '../../../shared/tuning';
import type { El } from './ramps';
import type { Shaft } from './trail';

/** The way a thing flew: where it is, the way it goes, and the hand or bow it left from (`o*`, let go of over its first tiles). */
export interface Path { x: number; y: number; z: number; g: number; dx: number; dz: number; ox: number; oy: number; oz: number; flew: number; speed: number; range: number; seed: number }
/** quick: a tap landing (or fizzling, `weak`). burst: a held one, `r` round. fan: a cold blast. jump: lightning from one to another. trail: an arrow's, after it. */
/** Of what is thrown: net: one open on the ground. smite: a Cleric's light come down. steam, flare, shatter: two elements met, or ice broken. blast: a bomb. pop: a smoke bomb. spill: a pot of oil. splash: anything into water. board: stopped by a shield. nick: gone through someone and on. loose: let go of. post: a watch post's bolt, which the room has none of. */
export type StrikeKind = 'quick' | 'burst' | 'fan' | 'jump' | 'trail' | 'net' | 'smite' | 'steam' | 'flare' | 'shatter' | 'blast' | 'pop' | 'spill' | 'splash' | 'board' | 'nick' | 'loose' | 'post';
export interface Strike extends Path { kind: StrikeKind; el: El; thing: Shaft; r: number; arc: number; x2: number; z2: number; g2: number; weak: boolean; ours: boolean; t0: number; live: boolean; fresh: boolean; tail: boolean }

const blank = (): Strike => ({ kind: 'quick', el: 'fire', thing: 'arrow', x: 0, y: 0, z: 0, g: 0, dx: 0, dz: -1, ox: 0, oy: 0, oz: 0, flew: 0, speed: 1, range: 0, seed: 0, r: 0, arc: 0, x2: 0, z2: 0, g2: 0, weak: false, ours: true, t0: 0, live: false, fresh: false, tail: false });

class News {
  /** When the view last drew the new effects (ms), or never. */
  drawn = -1e9;
  /** Made the first time the new effects draw: with them off there is nothing here. */
  strikes: Strike[] = [];
  /** Shields that have just stopped something (x, z, and how many frames ago): whatever flew into one comes off it. */
  readonly boards = new Float32Array(8 * 3).fill(99);
  private next = 0;
  private rolls = 0;
  get on(): boolean { return performance.now() - this.drawn < 600; }
  /** Called by effects.ts every frame it draws. */
  drawing(size = 56): void {
    this.drawn = performance.now();
    while (this.strikes.length < size) this.strikes.push(blank());
    for (let i = 2; i < 24; i += 3) this.boards[i]++;
  }
  /** A shield at (x, z) has stopped a shot. */
  board(x: number, z: number): void {
    let i = 0;
    for (let j = 3; j < 24; j += 3) if (this.boards[j + 2] > this.boards[i + 2]) i = j;
    (this.boards[i] = x), (this.boards[i + 1] = z), (this.boards[i + 2] = 0);
  }
  /** Was one stopped by a shield near (x, z) just now? Asked once: that shot is spent. */
  boarded(x: number, z: number, near: number): boolean {
    for (let i = 0; i < 24; i += 3) if (this.boards[i + 2] < 3 && Math.hypot(this.boards[i] - x, this.boards[i + 1] - z) < near) return (this.boards[i + 2] = 99), true;
    return false;
  }
  /** A free strike, or the oldest one's place. */
  take(kind: StrikeKind, el: El, x: number, z: number): Strike {
    const s = this.strikes[this.next];
    this.next = (this.next + 1) % this.strikes.length;
    (s.kind = kind), (s.el = el), (s.thing = 'arrow'), (s.x = x), (s.z = z), (s.y = s.g = s.g2 = s.r = s.arc = s.ox = s.oy = s.oz = s.flew = s.range = 0), (s.dx = 0), (s.dz = -1), (s.speed = 1), (s.x2 = x), (s.z2 = z);
    (s.weak = false), (s.ours = true), (s.live = s.fresh = true), (s.tail = false), (s.seed = (this.rolls = (this.rolls + 1) % 977) + 1), (s.t0 = 0);
    return s;
  }
  /** Something of this element already struck here this moment (a burst, then a hit for each goblin in it). */
  struck(el: El, x: number, z: number): boolean {
    for (const s of this.strikes) if (s.fresh && s.live && s.el === el && (s.kind === 'quick' || s.kind === 'burst' || s.kind === 'fan' || s.kind === 'jump') && Math.hypot(s.x2 - x, s.z2 - z) < s.r + 0.9) return true;
    return false;
  }
}
export const news = new News();
export const isEl = (el: Augment | undefined): el is El => el === 'fire' || el === 'frost' || el === 'storm';

/** A tap landing on someone. */
export function quickHit(el: Augment, x: number, z: number): void {
  if (isEl(el) && !news.struck(el, x, z)) news.take('quick', el, x, z);
}
/** A held spell going off, `r` tiles round, at the size the room judged it. */
export function burstAt(el: El, x: number, z: number, r: number): void {
  news.take('burst', el, x, z).r = r;
}
/** A cold blast from (x, z) along (dx, dz), `r` tiles out and `arc` degrees wide. */
export function fanAt(x: number, z: number, dx: number, dz: number, r: number, arc: number): void {
  const s = news.take('fan', 'frost', x, z);
  (s.dx = dx), (s.dz = dz), (s.r = r), (s.arc = arc);
}
export function jumpTo(x: number, z: number, x2: number, z2: number): void {
  const s = news.take('jump', 'storm', x, z);
  (s.x2 = x2), (s.z2 = z2);
}
/** What lands that has no element: `r` round, at the size the room judged it. */
export function landed(kind: StrikeKind, x: number, z: number, r = 0): Strike {
  const s = news.take(kind, 'fire', x, z);
  s.r = r;
  return s;
}
/** A watch post's bolt (sim/campguard.ts) from (x, z), `far` tiles at `speed`: the room counts its time and sends no bolt. */
export function posted(x: number, z: number, dx: number, dz: number, far: number, speed: number): void {
  const s = landed('post', x, z, far);
  (s.dx = dx), (s.dz = dz), (s.speed = speed);
}
