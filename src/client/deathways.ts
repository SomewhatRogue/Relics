/**
 * Which way each death's blow went, for the 2.5D view's deaths (three/death3d.ts): the room's death event carries
 * the blow's direction but not who died, so the figure finds the death nearest where it fell. Kept a few seconds.
 */
export interface Way { x: number; y: number; dx: number; dy: number; at: number; src: string; /** Its body and its blood are the crisp goblin's own (three/crisp/crispdead.ts): the flat drops are left out. */ own?: boolean }

const WAYS: Way[] = [];

/** A death event (tiles), from fx.ts; `src` what the blow just before it was (hitways.ts). */
export function noteDeath(x: number, y: number, dx: number, dy: number, src = ''): Way {
  const at = performance.now();
  while (WAYS.length && at - WAYS[0].at > 3000) WAYS.shift();
  const w: Way = { x, y, dx, dy, at, src };
  return WAYS.push(w), w;
}

function near(x: number, y: number): Way | null {
  let best: Way | null = null, bd = 1.2;
  for (const w of WAYS) {
    const d = Math.hypot(w.x - x, w.y - y);
    if (d <= bd) (bd = d), (best = w);
  }
  return best;
}

/** The blow's direction for a death at (x, y), or null when none was seen near (a death before this view opened). */
export function deathWay(x: number, y: number): [number, number] | null {
  const best = near(x, y);
  if (!best) return null;
  const l = Math.hypot(best.dx, best.dy);
  return l > 0.01 ? [best.dx / l, best.dy / l] : null;
}
/** What it was that struck it there: a weapon, a shot's kind, a spell's; '' when nobody saw. */
export const deathSrc = (x: number, y: number): string => near(x, y)?.src ?? '';
/** That death's body is drawn crisp, blood and all. */
export function ownDeath(x: number, y: number): void {
  const w = near(x, y);
  if (w) w.own = true;
}
