/**
 * A boss or a champion struck (Kyle, 2026-12-08: the goblins' hit made "a solid white blob" of the bigger ones too).
 * The white is rig.ts flash, on the body's own shape; this is the recoil, sized to something big: not a goblin's snap
 * and twist (gobhit3d.ts) but a small jolt along the blow, on the frame it lands, held a beat, then straight back.
 * A burn's or a poison's tick is no blow: no jolt. Drawing only; the room never sees it.
 */
import type { Enemy } from '../../sim/types';
import type { Figure } from './rig';
import { hitWay } from '../hitways';

/** How far it is shoved (tiles, a heavy blow half as much again), how long it holds there, how long the way back (s). */
export const JOLT = { far: 0.07, heavy: 1.5, hold: 0.05, back: 0.08 };

interface Jolt { stamp: number; at: number; dx: number; dy: number; k: number }

/** The jolt laid over the pose the room gave: `f.mid` moved along the blow in the figure's own frame. */
export function jolt(f: Pick<Figure, 'root' | 'mid'>, e: Enemy, t: number): void {
  const u = f.root.userData as { jolt?: Jolt };
  if (e.hitAt > (u.jolt?.stamp ?? -1e9) + 1e-4 && t >= e.hitAt && t - e.hitAt < 0.5) {
    const w = hitWay(e.x, e.y), kv = Math.hypot(e.kvx, e.kvy);
    if (w ? w.tick : kv < 0.5) u.jolt = { ...(u.jolt ?? { at: -1e9, dx: 0, dy: 0, k: 0 }), stamp: e.hitAt };
    else {
      const [dx, dy] = w ? [w.dx, w.dy] : [e.kvx / kv, e.kvy / kv];
      u.jolt = { stamp: e.hitAt, at: e.hitAt, dx, dy, k: w?.heavy || kv > 5 ? JOLT.heavy : 1 };
    }
  }
  const j = u.jolt, s = j ? t - j.at : -1;
  if (!j || s < 0 || s >= JOLT.hold + JOLT.back) return;
  // Full on the frame it lands, then back in a straight line (no ease, no wobble). The figure faces (fx, fy) as +z.
  const amt = (JOLT.far * j.k * (s < JOLT.hold ? 1 : 1 - (s - JOLT.hold) / JOLT.back)) / (f.root.scale.x || 1);
  f.mid.position.z += (j.dx * e.fx + j.dy * e.fy) * amt;
  f.mid.position.x += (j.dx * e.fy - j.dy * e.fx) * amt;
}
