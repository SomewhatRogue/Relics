/**
 * What goblins throw: a stone off the road, a pot of oil (its rag alight, or not), a net, a torch. The room has only the
 * blow (sim/foethrow.ts, oil.ts, netter.ts), judged where and when its wind-up ends, so the thing is held up in the hand,
 * let go in time to come down on that moment at that spot, and breaks, bounces or burns from there.
 */
import type { Enemy, EnemyAttack } from '../../../sim/types';
import type { Frame } from './frame';
import { tongue } from './fire';
import { clamp, roll } from './kit';
import { cobble, fuse, pot, torch } from './lumps';
import * as nets from './nets';
import { landed } from './news';
import { AT, lob, loft, type Arc } from './path';
import { FIRE, FIRE_LOW, SHADE } from './ramps';
import { stops } from './theirs';
import { tip } from './turned';

type Kind = 'stone' | 'pot' | 'oil' | 'net' | 'torch';
const kindOf = (a: EnemyAttack): Kind | '' => (a.stone ? 'stone' : a.kind === 'lob' ? (a.pot ? 'pot' : 'oil') : a.kind === 'net' ? 'net' : a.kind === 'torch' ? 'torch' : '');
/** How fast a stone goes, and a lob (tiles a second). */
const PACE = 26, LOB = 11.5, CHEST = 1.05;
interface Throw { on: boolean; foe: number; kind: Kind; /** It has landed: kept till the blow is over, or the same one would be thrown again. */ down: boolean; t: number; last: number; w: number; fly: number; x: number; y: number; z: number; dx: number; dz: number; end: number; hit: boolean; r: number; arc: Arc; seed: number }

export class Thrown {
  private all: Throw[] = Array.from({ length: 16 }, () => ({ on: false, foe: -1, kind: 'stone' as Kind, down: false, t: 0, last: -9, w: 1, fly: 0.3, x: 0, y: 0, z: 0, dx: 0, dz: 1, end: 0, hit: false, r: 1, arc: { x0: 0, y0: 0, z0: 0, x1: 0, y1: 0, z1: 0, up: 0 }, seed: 1 }));

  draw(e: Frame): void {
    for (const f of e.room.enemies) {
      const a = f.attack, kind = a && f.act === 'attack' ? kindOf(a) : '';
      if (a && kind && a.t < a.windup + 0.12) this.wind(e, f, a, kind);
    }
    for (const s of this.all) {
      if (!s.on) continue;
      // (Dropped before it was let go of, it falls at its feet; cut off in the air, short.)
      if (e.now - s.last > 0.12) (s.on = false), !s.down && s.t > s.w * 0.4 && this.fumbled(e, s);
    }
    this.fuses(e);
  }

  private wind(e: Frame, f: Enemy, a: EnemyAttack, kind: Kind): void {
    let s = this.all.find((q) => q.on && q.foe === f.id && q.kind === kind);
    if (!s) {
      if (a.t >= a.windup) return;
      s = this.all.find((q) => !q.on) ?? this.all[0];
      (s.on = true), (s.foe = f.id), (s.kind = kind), (s.t = a.t), (s.seed = (f.id % 90) + 1), (s.last = e.now), (s.down = false);
    }
    if (s.down) {
      // (The next blow already: a stone after a stone.)
      if (a.t < a.windup * 0.5) s.on = false;
      return void (s.last = e.now);
    }
    const { k, step } = e, dt = e.now - s.last, big = f.scale ?? 1, [x, z] = e.at('e:' + f.id, f.x, f.y), g = e.floor(x, z), arc = s.arc;
    // (The room's clock for the blow, smooth between its ticks.)
    (s.t += dt), Math.abs(s.t - a.t) > 0.07 && (s.t = a.t), (s.last = e.now), (s.w = a.windup), (s.r = a.radius), (s.dx = a.dx), (s.dz = a.dy);
    const flat = kind === 'stone', end = flat ? stops(a, e.room, 0.6) : 0, tx = flat ? a.ox + a.dx * end : a.cx, tz = flat ? a.oy + a.dy * end : a.cy, d = Math.hypot(tx - x, tz - z);
    (s.hit = flat && end < a.range), (s.fly = flat ? clamp(d / PACE, 0.12, 0.3) : Math.min(a.windup * 0.55, Math.max(0.3, d / LOB)));
    const q = (s.t - (s.w - s.fly)) / s.fly, held = clamp(s.t / (s.w * 0.45));
    // In the hand: out to its right, up and back over its head as it winds.
    if (q <= 0) (arc.x0 = x - f.fy * 0.18 * big - f.fx * 0.1 * held), (arc.z0 = z + f.fx * 0.18 * big - f.fy * 0.1 * held), (arc.y0 = g + (0.75 + 0.8 * held) * big);
    (arc.x1 = tx), (arc.z1 = tz), (arc.y1 = e.floor(tx, tz) + (s.hit ? CHEST : 0.12)), (arc.up = flat ? 0.22 : loft(d));
    const u = clamp(q), rise = lob(arc, u), px = AT.x, py = AT.y, pz = AT.z;
    (s.x = px), (s.y = py), (s.z = pz);
    if (s.t < s.w * 0.12) return;
    if (u > 0) k.patch(px, e.floor(px, pz) + 0.036, pz, kind === 'net' ? s.r * 0.75 * Math.min(1, u * 1.6) : 0.2, 9, 0.12, 3, SHADE, kind === 'net' ? 90 : 140);
    if (kind === 'net') nets.thrown(k, px, py + 0.2 * u, pz, s.dx, s.dz, s.r * 0.95, 0.14 + u * 1.5, clamp(u * 1.6 - 0.6), u * 5, step, false);
    else {
      tip(s.dx, u ? rise * 0.4 : 1.4, s.dz, u ? -u * (flat ? 9 : 8.2) : 0, 0.4);
      if (flat) cobble(k, px, py, pz);
      else if (kind === 'torch') torch(k, px, py, pz, step, s.seed);
      else pot(k, px, py, pz, kind === 'pot', step, s.seed);
      // A pot's rag and a torch leave licks of flame behind them on the way.
      if (u > 0 && (kind === 'pot' || kind === 'torch')) for (let i = 1; i < 4; i++) if (u > i * 0.09) lob(arc, u - i * 0.09), tongue(k, AT.x, AT.y + i * 0.05, AT.z, 0.34 - i * 0.07, 0.09, 0, step, s.seed + i * 3, i < 2 ? FIRE : FIRE_LOW, true);
    }
    if (s.t >= s.w) (s.down = true), this.lands(e, s);
  }

  private lands(e: Frame, s: Throw): void {
    const { x1: x, z1: z } = s.arc, g = e.floor(x, z);
    if (s.kind === 'stone') {
      // Off whoever it hit, back and down; or skipping on along the ground.
      if (s.hit) return (landed('nick', x, z, 0.2).y = g + CHEST), e.bits.drop(e, 'stone', x - s.dx * 0.35, g + CHEST, z - s.dz * 0.35, -s.dx * 1.6 + s.dz * 0.7, 2.2, -s.dz * 1.6 - s.dx * 0.7, 0.115, 0.9);
      if (e.wet(x, z)) return void landed('splash', x, z, 0.8);
      return e.bits.drop(e, 'stone', x, g + 0.12, z, s.dx * 4.2, 2.8, s.dz * 4.2, 0.115, 1), e.bits.burst(e, 'clod', 3, x, g + 0.1, z, 1, 2, 0.5, 0.2);
    }
    if (s.kind === 'net') {
      // (Someone in it: it is over them now, nets.ts.)
      if (!nets.caught(e, x, z, s.r)) landed('net', x, z, s.r).ours = false;
      return;
    }
    if (e.wet(x, z)) landed('splash', x, z, 1);
    if (s.kind === 'torch') return e.bits.drop(e, 'torch', x, g + 0.1, z, s.dx * 0.8, 1.6, s.dz * 0.8, 1, 1.2);
    landed('spill', x, z, s.r);
  }
  private fumbled(e: Frame, s: Throw): void {
    if (s.kind === 'net') return void (landed('net', s.x, s.z, s.r * 0.6).ours = false);
    const v = s.t > s.w - s.fly ? 2.5 : 0.3;
    if (s.kind === 'pot' || s.kind === 'oil') return e.bits.burst(e, 'sherd', 5, s.x, s.y, s.z, 0.8, 0.5, 1.2, 1, s.dx * v, s.dz * v);
    e.bits.drop(e, s.kind === 'torch' ? 'torch' : 'stone', s.x, s.y, s.z, s.dx * v, 0.4, s.dz * v, s.kind === 'torch' ? 1 : 0.115, 0.8);
  }

  /** A fire pot's rag, still burning in its oil: it climbs as the fuse runs down (sim/oil.ts lights the slick at the end of it). */
  private fuses(e: Frame): void {
    for (const s of e.room.slicks ?? []) {
      if (s.fuse === undefined || s.lit >= 0) continue;
      const left = clamp((s.fuse - e.time) / 1.3), g = e.floor(s.x, s.y), h = 0.35 + 0.55 * (1 - left);
      tongue(e.k, s.x, g + 0.03, s.y, h * e.k.clear(s.x, s.y), h * 0.26, 0, e.step, s.id % 60, FIRE), tongue(e.k, s.x + 0.12, g + 0.03, s.y, h * 0.55, h * 0.16, 0.4, e.step, (s.id % 60) + 9, FIRE_LOW);
      const a = e.step * 2.4, d = 0.3 + 0.5 * roll(e.step, 3);
      if (left < 0.6 || e.step & 1) fuse(e.k, s.x + Math.cos(a) * d, g + 0.15 + 0.4 * roll(e.step, 7), s.y + Math.sin(a) * d, 0.08, e.step);
    }
  }
}
