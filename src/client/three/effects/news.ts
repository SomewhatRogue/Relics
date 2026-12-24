/**
 * Where the fight's events meet the new effects (fxmagic.ts, fxmage.ts, fxmagetap.ts write here; effects.ts draws): a pool
 * of strikes, each a thing that landed, and whether the new effects are drawing at all. They are only while the 2.5D view
 * draws under `?crisp`, so with either off every event is painted as it always was. No three.js here: tests read it plain.
 */
import type { Augment } from '../../../shared/tuning';
import type { El } from './ramps';

/** The way a thing flew: where it is, the way it goes, and the hand or bow it left from (`o*`, let go of over its first tiles). */
export interface Path { x: number; y: number; z: number; g: number; dx: number; dz: number; ox: number; oy: number; oz: number; flew: number; speed: number; range: number; seed: number }
/** quick: a tap landing (or fizzling, `weak`). burst: a held one, `r` round. fan: a cold blast. jump: lightning from one to another. trail: an arrow's, after it. */
export type StrikeKind = 'quick' | 'burst' | 'fan' | 'jump' | 'trail';
export interface Strike extends Path { kind: StrikeKind; el: El; r: number; arc: number; x2: number; z2: number; g2: number; weak: boolean; ours: boolean; t0: number; live: boolean; fresh: boolean; tail: boolean }

const blank = (): Strike => ({ kind: 'quick', el: 'fire', x: 0, y: 0, z: 0, g: 0, dx: 0, dz: -1, ox: 0, oy: 0, oz: 0, flew: 0, speed: 1, range: 0, seed: 0, r: 0, arc: 0, x2: 0, z2: 0, g2: 0, weak: false, ours: true, t0: 0, live: false, fresh: false, tail: false });

class News {
  /** When the view last drew the new effects (ms), or never. */
  drawn = -1e9;
  /** Made the first time the new effects draw: with them off there is nothing here. */
  strikes: Strike[] = [];
  private next = 0;
  private rolls = 0;
  get on(): boolean { return performance.now() - this.drawn < 600; }
  /** Called by effects.ts every frame it draws. */
  drawing(size = 40): void {
    this.drawn = performance.now();
    while (this.strikes.length < size) this.strikes.push(blank());
  }
  /** A free strike, or the oldest one's place. */
  take(kind: StrikeKind, el: El, x: number, z: number): Strike {
    const s = this.strikes[this.next];
    this.next = (this.next + 1) % this.strikes.length;
    (s.kind = kind), (s.el = el), (s.x = x), (s.z = z), (s.y = s.g = s.g2 = s.r = s.arc = s.ox = s.oy = s.oz = s.flew = s.range = 0), (s.dx = 0), (s.dz = -1), (s.speed = 1), (s.x2 = x), (s.z2 = z);
    (s.weak = false), (s.ours = true), (s.live = s.fresh = true), (s.tail = false), (s.seed = (this.rolls = (this.rolls + 1) % 977) + 1), (s.t0 = 0);
    return s;
  }
  /** Something of this element already struck here this moment (a burst, then a hit for each goblin in it). */
  struck(el: El, x: number, z: number): boolean {
    for (const s of this.strikes) if (s.fresh && s.live && s.el === el && s.kind !== 'trail' && Math.hypot(s.x2 - x, s.z2 - z) < s.r + 0.9) return true;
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
