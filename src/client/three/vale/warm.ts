/**
 * The valley made ahead of time, so walking out of the town gate has no wait in it (docs/design/valley-map.md, "Out of the
 * gate"). While you are in town it is built a few milliseconds a frame; when you walk out it is already there. Walking back
 * in, it is put by rather than thrown away, so going out again costs nothing. One valley is kept, never two.
 */
import type { GameMap } from '../../../shared/arena';
import type { Ground } from '../ground';
import { valeSteps } from './valeground';

let kept: { key: string; steps: Generator<void, Ground> | null; ground: Ground | null } | null = null;
/** The same land has the same ground whatever the day's goblins are. */
const keyOf = (m: GameMap) => `${m.name}:${m.w}x${m.h}:${m.vale?.things.length}`;

/** Spend up to `ms` on it. True once it is ready. */
export function warmVale(m: GameMap, ms: number): boolean {
  const key = keyOf(m), until = performance.now() + ms;
  if (kept?.key !== key) dropVale(), (kept = { key, steps: valeSteps(m), ground: null });
  while (kept!.steps && performance.now() < until) {
    const r = kept!.steps.next();
    if (r.done) (kept!.ground = r.value), (kept!.steps = null);
  }
  return !kept!.steps;
}

/** The ground for this map: the one made ahead, finished now if it was only part way, or a new one. */
export function takeVale(m: GameMap): Ground {
  warmVale(m, Infinity);
  const g = kept!.ground!;
  g.near?.(m.hero.x, m.hero.y, 0);
  return g;
}

export function dropVale(): void {
  // (Half made: run it out, so what it holds on the graphics card is let go too.)
  if (kept?.steps) for (let r = kept.steps.next(); ; r = kept.steps.next()) if (r.done) { kept.ground = r.value; break; }
  kept?.ground?.dispose();
  kept = null;
}
