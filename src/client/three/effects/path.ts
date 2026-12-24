/** Where a flying thing was, any way back along its flight: out of the hand it left from, level, and (an arrow) down at the end of its range. */
import type { Path } from './news';

/** Filled by `along`. */
export const AT = { x: 0, y: 0, z: 0 };
/** How far an arrow comes down over its range, a little from the first and more toward the end; how many tiles a shot takes to come in from the hand (long, so from behind him it is seen past his shoulder). */
const DOWN = 1, HAND = 7;
export const drop = (p: Path, d: number): number => { const u = p.range ? Math.min(1, d / p.range) : 0; return DOWN * (0.3 * u + 0.7 * u * u); };
/** How steeply it is going there (rise over run). */
export const slope = (p: Path, d: number): number => (p.range ? (-DOWN * (0.3 + 1.4 * Math.min(1, d / p.range))) / p.range : 0) - (1.5 * Math.sqrt(Math.max(0, 1 - d / HAND)) * p.oy) / HAND;
export function along(p: Path, d: number): void {
  const b = Math.max(0, d), q = Math.max(0, 1 - b / HAND) ** 1.5, back = p.flew - b;
  AT.x = p.x - p.dx * back + p.ox * q;
  AT.y = p.y - drop(p, b) + p.oy * q;
  AT.z = p.z - p.dz * back + p.oz * q;
}

/** A lob: from a hand to a spot on the ground, `up` over the straight line between at the middle of it. */
export interface Arc { x0: number; y0: number; z0: number; x1: number; y1: number; z1: number; up: number }
/** How high a throw of so many tiles goes: a real one, as a stone would. */
export const loft = (d: number): number => 0.5 + 0.17 * d;
/** Where it is `q` of the way (into AT), and how steeply it is going there. */
export function lob(a: Arc, q: number): number {
  (AT.x = a.x0 + (a.x1 - a.x0) * q), (AT.z = a.z0 + (a.z1 - a.z0) * q), (AT.y = a.y0 + (a.y1 - a.y0) * q + 4 * a.up * q * (1 - q));
  return (a.y1 - a.y0 + 4 * a.up * (1 - 2 * q)) / Math.max(0.1, Math.hypot(a.x1 - a.x0, a.z1 - a.z0));
}
