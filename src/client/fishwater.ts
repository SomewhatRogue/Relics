/**
 * Reading the millpond (docs/design/pastimes-redesign.md, slice 2; Kyle, 2026-11-29: "casting into areas and seeing
 * disturbances where there are fish and/or weeds"), for fishing in 2.5D (fishmode.ts, three/fishing3d.ts). The pond is
 * the town map's water near the seat. Signs come up on it and go: rises where roach and rudd feed at the top, bubbles
 * over the bottom feeders, a swirl where a pike or perch turns. Weed beds lie off the reeds. A cast is aimed at a spot on
 * the water and lands there, or off it by how early it was let go; where it lands says how far out it is (0 by the bank,
 * 1 the deepest), and whether it's by a sign or in the weeds (shared/fishing.ts `CastAt`). The signs come from a seeded
 * Rng, never Math.random: they change the fish.
 */
import type { GameMap, Water } from '../shared/arena';
import { Rng } from '../shared/rng';
import { depthFit, type CastAt } from '../shared/fishing';
import { SPECIES, type FishId } from '../shared/fishtune';

export type SignKind = 'rise' | 'bubbles' | 'swirl';
export interface Sign { x: number; y: number; sp: FishId; kind: SignKind; born: number; life: number }
/** What each kind shows: rises at the top, bubbles off the bottom, a swirl where a hunter turns. */
const SHOWS: Record<FishId, SignKind> = { roach: 'rise', rudd: 'rise', perch: 'swirl', pike: 'swirl', eel: 'bubbles', tench: 'bubbles', bream: 'bubbles', carp: 'bubbles' };

/**
 * - `near`: a cast this close to a sign is by it. `reach`: the furthest a cast goes from the seat.
 * - `scatter`: how far off a cast let go at the bottom of the meter can land (none at the top).
 * - `signs`: at most this many up at once, a new one every `every` seconds, each lasting `life`.
 * - `weed`: a weed bed's size round its reed.
 */
export const READ = { near: 1.1, reach: 7.5, scatter: 1.8, signs: 3, every: [1.5, 3.5] as const, life: [5, 9] as const, weed: 0.9 };

export class PondWater {
  readonly water: Water[];
  readonly weeds: { x: number; y: number; r: number }[] = [];
  readonly signs: Sign[] = [];
  private deepest = 1;
  private rng: Rng;
  private nextAt = 0;

  constructor(map: GameMap, readonly seat: readonly [number, number], seed: number) {
    this.water = (map.water ?? []).filter((w) => Math.hypot(w.x + w.w / 2 - seat[0], w.y + w.h / 2 - seat[1]) < 12);
    this.rng = new Rng(seed);
    // The deepest spot: how far the middle is from the bank.
    for (const w of this.water) for (let x = w.x; x < w.x + w.w; x += 0.4) for (let y = w.y; y < w.y + w.h; y += 0.4) this.deepest = Math.max(this.deepest, this.bank(x, y));
    // A weed bed off each reed by the water, pushed a little into it.
    for (const r of map.rounds) {
      if (r.kind !== 'reed' || this.bank(r.x, r.y) > 0) continue;
      const [x, y] = this.into(r.x, r.y);
      if (x !== r.x || y !== r.y) this.weeds.push({ x, y, r: READ.weed });
    }
  }

  wet(x: number, y: number): boolean {
    return this.water.some((w) => x > w.x && x < w.x + w.w && y > w.y && y < w.y + w.h);
  }

  /** How far from the nearest bank (tiles; 0 on dry ground). */
  bank(x: number, y: number): number {
    if (!this.wet(x, y)) return 0;
    let best = 9;
    for (let a = 0; a < 24; a++) {
      const dx = Math.cos((a / 24) * Math.PI * 2), dy = Math.sin((a / 24) * Math.PI * 2);
      for (let d = 0.1; d < best; d += 0.1) if (!this.wet(x + dx * d, y + dy * d)) (best = d);
    }
    return best;
  }

  /** 0 by the bank, 1 the deepest. */
  depth(x: number, y: number): number {
    return Math.min(1, this.bank(x, y) / this.deepest);
  }

  /** A dry spot by the water, a step out into it (the nearest wet ground). */
  private into(x: number, y: number): [number, number] {
    for (let d = 0.3; d < 1.6; d += 0.1) for (let a = 0; a < 16; a++) {
      const px = x + Math.cos((a / 16) * Math.PI * 2) * d, py = y + Math.sin((a / 16) * Math.PI * 2) * d;
      if (this.bank(px, py) > 0.35) return [px, py];
    }
    return [x, y];
  }

  /** Where an aim at (x, y) can go: on the line from the seat, no further than the reach or the far bank. */
  aim(x: number, y: number): [number, number] | null {
    const [sx, sy] = this.seat, d = Math.hypot(x - sx, y - sy);
    if (d < 0.2) return null;
    const ux = (x - sx) / d, uy = (y - sy) / d, to = Math.min(d, READ.reach);
    for (let k = to; k > 0.3; k -= 0.1) if (this.wet(sx + ux * k, sy + uy * k)) return [sx + ux * k, sy + uy * k];
    return null;
  }

  /** Where it lands: at the aim, or off it the earlier the meter was let go (`meter` 1 at its top); always in the water. */
  land(at: readonly [number, number], meter: number, seed: number): [number, number] {
    const r = new Rng(seed ^ 0x5bd1e995), off = (1 - meter) * READ.scatter * Math.sqrt(r.next()), a = r.next() * Math.PI * 2;
    const x = at[0] + Math.cos(a) * off, y = at[1] + Math.sin(a) * off;
    // (Off the pond: back along the way to the aim till it's in the water.)
    for (let k = 1; k >= 0; k -= 0.1) {
      const px = at[0] + (x - at[0]) * k, py = at[1] + (y - at[1]) * k;
      if (this.wet(px, py)) return [px, py];
    }
    return [at[0], at[1]];
  }

  /** What a cast landing at (x, y) is: how far out, and whether by a sign (alive at `now`) or in the weeds. */
  read(x: number, y: number, now: number): { reach: number; at: CastAt } {
    const sign = this.signs.filter((s) => now < s.born + s.life && Math.hypot(s.x - x, s.y - y) < READ.near).sort((a, b) => Math.hypot(a.x - x, a.y - y) - Math.hypot(b.x - x, b.y - y))[0];
    const weeds = this.weeds.some((w) => Math.hypot(w.x - x, w.y - y) < w.r);
    return { reach: this.depth(x, y), at: { ...(sign ? { sign: sign.sp } : {}), ...(weeds ? { weeds } : {}) } };
  }

  /** The signs as time goes: the old ones gone, a new one now and then where something's feeding. */
  step(now: number): void {
    if (!this.nextAt) this.nextAt = now - 9;
    while (now >= this.nextAt) {
      for (let i = this.signs.length - 1; i >= 0; i--) if (this.nextAt > this.signs[i].born + this.signs[i].life) this.signs.splice(i, 1);
      if (this.signs.length < READ.signs) this.spawn(this.nextAt);
      this.nextAt += this.rng.range(READ.every[0], READ.every[1]);
    }
    for (let i = this.signs.length - 1; i >= 0; i--) if (now > this.signs[i].born + this.signs[i].life) this.signs.splice(i, 1);
  }

  /** Something feeding somewhere on the pond: what's likeliest that far out, and the weeds' own. */
  private spawn(now: number): void {
    const b = this.water.reduce((o, w) => ({ x0: Math.min(o.x0, w.x), y0: Math.min(o.y0, w.y), x1: Math.max(o.x1, w.x + w.w), y1: Math.max(o.y1, w.y + w.h) }), { x0: 1e9, y0: 1e9, x1: -1e9, y1: -1e9 });
    for (let tries = 0; tries < 20; tries++) {
      const x = this.rng.range(b.x0, b.x1), y = this.rng.range(b.y0, b.y1);
      if (this.bank(x, y) < 0.35 || this.signs.some((s) => Math.hypot(s.x - x, s.y - y) < 1.6)) continue;
      const d = this.depth(x, y), weeds = this.weeds.some((w) => Math.hypot(w.x - x, w.y - y) < w.r);
      const w = SPECIES.map((s) => s.often * depthFit(d, s) * (weeds && (s.id === 'rudd' || s.id === 'tench') ? 3 : 1));
      let r = this.rng.next() * w.reduce((n, v) => n + v, 0), sp = SPECIES[0].id;
      for (let i = 0; i < SPECIES.length; i++) if ((r -= w[i]) < 0) { sp = SPECIES[i].id; break; }
      this.signs.push({ x, y, sp, kind: SHOWS[sp], born: now, life: this.rng.range(READ.life[0], READ.life[1]) });
      return;
    }
  }
}
