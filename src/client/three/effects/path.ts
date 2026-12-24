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
