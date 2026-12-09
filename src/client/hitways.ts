/**
 * Which way each blow went, for the 2.5D view's goblins (three/gobhit3d.ts: the recoil along it, the cut it leaves):
 * the room's hit event says where and how hard but not who was hit or from where, so fxhit.ts works the way out as the
 * event comes by and the figure finds the blow nearest where it stands. Kept a moment (as deathways.ts keeps deaths).
 */
export interface HitWay { x: number; y: number; dx: number; dy: number; heavy: boolean; /** A burn's, a poison's or a bleed's tick: no blow at all. */ tick: boolean; at: number }

const WAYS: HitWay[] = [];
const KEEP = 400;

/** A hit on a goblin at (x, y) tiles, the blow going along (dx, dy), from fxhit.ts. */
export function noteHit(x: number, y: number, dx: number, dy: number, heavy: boolean, tick: boolean): void {
  const at = performance.now();
  while (WAYS.length && (at - WAYS[0].at > KEEP || WAYS.length > 40)) WAYS.shift();
  WAYS.push({ x, y, dx, dy, heavy, tick, at });
}

/** The blow that landed at (x, y) just now, or null when none was seen near. */
export function hitWay(x: number, y: number): HitWay | null {
  const now = performance.now();
  let best: HitWay | null = null, bd = 1;
  for (const w of WAYS) {
    const d = Math.hypot(w.x - x, w.y - y);
    if (now - w.at <= KEEP && d <= bd) (bd = d), (best = w);
  }
  return best;
}
