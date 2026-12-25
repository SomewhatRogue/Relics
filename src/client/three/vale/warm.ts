/**
 * The valley made ahead of time, so walking out of the town gate has no wait in it (docs/design/valley-map.md, "Out of the
 * gate"). While you are in town it is built a few milliseconds a frame; when you walk out it is already there. Walking back
 * in, it is put by rather than thrown away, so going out again costs nothing. One land and one town are kept, never two of either.
 */
import type { GameMap } from '../../../shared/arena';
import type { Ground } from '../ground';
import { valeSteps } from './valeground';
import { townSteps } from './wickhold/ground';

interface Kept { key: string; steps: Generator<void, Ground> | null; ground: Ground | null }
/** One of each: the land outside, and the town remade (wickhold/), so going out and coming in cost nothing either way. */
const shelf: { land: Kept | null; town: Kept | null } = { land: null, town: null };
/** The same land has the same ground whatever the day's goblins are; a town, until its state changes. */
const keyOf = (m: GameMap) => `${m.name}:${m.w}x${m.h}:${m.vale?.town?.key ?? m.vale?.things.length}`;
const bay = (m: GameMap): 'land' | 'town' => (m.vale?.town ? 'town' : 'land');

/** Spend up to `ms` on it. True once it is ready. */
export function warmVale(m: GameMap, ms: number): boolean {
  const key = keyOf(m), b = bay(m), until = performance.now() + ms;
  if (shelf[b]?.key !== key) dropVale(b), (shelf[b] = { key, steps: (m.vale?.town ? townSteps : valeSteps)(m), ground: null });
  const kept = shelf[b]!;
  while (kept.steps && performance.now() < until) {
    const r = kept.steps.next();
    if (r.done) (kept.ground = r.value), (kept.steps = null);
  }
  return !kept.steps;
}

/** The ground for this map: the one made ahead, finished now if it was only part way, or a new one. */
export function takeVale(m: GameMap): Ground {
  warmVale(m, Infinity);
  const g = shelf[bay(m)]!.ground!;
  g.near?.(m.hero.x, m.hero.y, 0);
  return g;
}

export function dropVale(b: 'land' | 'town'): void {
  const kept = shelf[b];
  // (Half made: run it out, so what it holds on the graphics card is let go too.)
  if (kept?.steps) for (let r = kept.steps.next(); ; r = kept.steps.next()) if (r.done) { kept.ground = r.value; break; }
  kept?.ground?.dispose();
  shelf[b] = null;
}
