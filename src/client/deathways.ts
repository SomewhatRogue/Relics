/**
 * Which way each death's blow went, for the 2.5D view's deaths (three/death3d.ts): the room's death event carries
 * the blow's direction but not who died, so the figure finds the death nearest where it fell. Kept a few seconds.
 */
interface Way { x: number; y: number; dx: number; dy: number; at: number }

const WAYS: Way[] = [];

/** A death event (tiles), from fx.ts. */
export function noteDeath(x: number, y: number, dx: number, dy: number): void {
  const at = performance.now();
  while (WAYS.length && at - WAYS[0].at > 3000) WAYS.shift();
  WAYS.push({ x, y, dx, dy, at });
}

/** The blow's direction for a death at (x, y), or null when none was seen near (a death before this view opened). */
export function deathWay(x: number, y: number): [number, number] | null {
  let best: Way | null = null, bd = 1.2;
  for (const w of WAYS) {
    const d = Math.hypot(w.x - x, w.y - y);
    if (d < bd) (bd = d), (best = w);
  }
  if (!best) return null;
  const l = Math.hypot(best.dx, best.dy);
  return l > 0.01 ? [best.dx / l, best.dy / l] : null;
}
