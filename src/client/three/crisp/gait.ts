/**
 * Feet for the crisp figures, by the ground covered and never by a clock: a planted foot goes back under the hips exactly
 * as far as the figure goes on, so it never skates, at any pace, forward, back or sideways. The run is the mock's
 * (docs/mocks/hd-figures/knight.ts runFoot): down a little ahead, off well behind, the heel up high, the knee through.
 */
import { clamp, lerp, smooth } from './kit';
import type { KP } from './pose';

/** Where a foot lands ahead of the hips and leaves behind them, at a full stride. */
export const FRONT = 0.36, BACK = -0.46;
export interface Gait { /** The share of the cycle a foot is down. */ stance: number; /** Its stride against the full one. */ reach: number; lift: number }
export const WALK: Gait = { stance: 0.6, reach: 0.8, lift: 0.13 }, RUN: Gait = { stance: 0.36, reach: 1, lift: 0.42 };
export const between = (a: Gait, b: Gait, k: number): Gait => ({ stance: lerp(a.stance, b.stance, k), reach: lerp(a.reach, b.reach, k), lift: lerp(a.lift, b.lift, k) });
/** The ground one whole cycle (two steps) covers, in the figure's own units. */
export const cycle = (g: Gait): number => ((FRONT - BACK) * g.reach) / g.stance;

/** A foot `p` through its cycle: ahead of the hips, off the ground, its pitch (heel up is positive). */
export function footAt(p: number, g: Gait): [number, number, number] {
  p = ((p % 1) + 1) % 1;
  const push = 0.4 + 0.55 * clamp((g.lift - 0.13) / 0.29);
  if (p < g.stance) {
    const k = p / g.stance;
    return [lerp(FRONT, BACK, k) * g.reach, 0, k < 0.12 ? lerp(-0.35, 0, k / 0.12) : k > 0.55 ? ((k - 0.55) / 0.45) * push : 0];
  }
  const k = (p - g.stance) / (1 - g.stance);
  return [lerp(BACK, FRONT, smooth(clamp(k * 1.06))) * g.reach, Math.sin(Math.PI * Math.min(1, k ** 0.7)) * g.lift, k < 0.5 ? lerp(push, push + 0.15, k * 2) : lerp(push + 0.15, -0.35, (k - 0.5) * 2)];
}

/** How a figure is getting about: fed where it stands each frame, it keeps its place in the cycle. */
export class Walker {
  /** Its place in the cycle, its pace (its own units a second), and which way it goes against its facing (z 1: ahead). */
  phase = 0; v = 0; dx = 0; dz = 1;
  /** 1 going backwards: the cycle runs in reverse. */
  back = false;
  private x = NaN;
  private y = 0;
  /** How it walks and how it runs: a man's, unless told. */
  constructor(private slow = WALK, private fast = RUN) {}
  /** `yaw` the way the figure faces, `scale` its size, `full` its top pace; `on`: walking of its own will (not knocked about). */
  move(x: number, y: number, yaw: number, scale: number, dt: number, full: number, on: boolean): number {
    const wx = (x - this.x) / scale, wz = (y - this.y) / scale, d = Math.hypot(wx, wz);
    this.x = x, this.y = y;
    if (!(dt > 0) || !(d < 1.2)) return this.run(full);
    this.v += (d / dt - this.v) * (1 - Math.exp(-dt / 0.06));
    if (on && d > 1e-4) {
      const c = Math.cos(yaw), s = Math.sin(yaw), lx = (wx * c - wz * s) / d, lz = (wx * s + wz * c) / d;
      this.back = this.back ? lz < 0.1 : lz < -0.35;
      const sg = this.back ? -1 : 1, k = 1 - Math.exp(-dt / 0.05);
      this.dx += (lx * sg - this.dx) * k, this.dz += (lz * sg - this.dz) * k;
      this.phase += (sg * d) / cycle(this.gait(full));
    }
    return this.run(full);
  }
  /** How much of a run it is: 0 a walk, 1 a run. */
  run = (full: number): number => smooth(clamp((this.v / full - 0.5) / 0.25));
  gait = (full: number): Gait => between(this.slow, this.fast, this.run(full));
}

/** Both feet from the walk's cycle, under hips standing at `z`, along the way he goes. */
export function feet(p: KP, w: Walker, full: number, wide: number, z = 0, small = 1): void {
  const g = w.gait(full), turn = Math.atan2(w.dx, Math.max(0.2, w.dz)) * 0.6;
  for (const [f, o, x] of [[p.fL, 0, wide], [p.fR, 0.5, -wide]] as const) {
    const [fz, fy, pitch] = footAt(w.phase + o, g);
    (f[0] = x + fz * w.dx * small), (f[1] = fy * small), (f[2] = z + fz * w.dz * small), (f[3] = pitch), (f[4] = turn + Math.sign(x) * 0.05);
  }
}
