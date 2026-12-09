/**
 * Trees that hide nobody, on every map (shared/treetops.ts has the rule; docs/design/teeth.md, slice 2). Worked out
 * once a map when it is first drawn, from where heroes can really walk (shared/reach.ts), and kept in a set of the
 * map's own round objects: paint only, so the room's data is never touched.
 */
import type { GameMap, Round } from '../../shared/arena';
import { walkedFn } from '../../shared/reach';
import { scatterOf } from '../../shared/scatter';
import { topTrees } from '../../shared/treetops';

const TOPS = new WeakSet<Round>();
const DONE = new WeakSet<GameMap>();
const SIGHTS = new Set(['shrine', 'fountain', 'cross', 'well', 'statue', 'plinth', 'cookfire', 'scarecrow', 'target']);

/** What the player must always see: the way out, the start, doors, stations, shrines, the folk, the land's finds. */
function sights(m: GameMap): { x: number; y: number }[] {
  const out = [m.hero, ...(m.stations ?? []), ...(m.npcs ?? []), ...(m.vignettes ?? []), ...(m.finds ?? []), ...(m.sleepers ?? [])] as { x: number; y: number }[];
  if (m.exit) out.push({ x: m.exit.x + m.exit.w / 2, y: m.exit.y + m.exit.h / 2 });
  for (const b of m.blocks) if (b.door) out.push({ x: b.x + b.w / 2, y: b.y + b.h + 0.3 });
  for (const r of m.rounds) if (SIGHTS.has(r.kind)) out.push({ x: r.x, y: r.y });
  return out;
}

/** Work the map's trees out (once). Call before drawing them. */
export function markTops(m: GameMap): void {
  if (DONE.has(m)) return;
  DONE.add(m);
  const rounds = [...m.rounds, ...scatterOf(m).stand];
  if (!rounds.some((r) => r.kind === 'pine' || r.kind === 'tree' || r.kind === 'deadtree')) return;
  const seeds = [...(m.stations ?? []), ...(m.exit ? [{ x: m.exit.x + m.exit.w / 2, y: m.exit.y + m.exit.h / 2 }] : [])];
  for (const r of topTrees(rounds, walkedFn(m, seeds), sights(m), m.h)) TOPS.add(r);
}

/** Is this tree drawn as only its top (by the data's own flag, or by this map's rule)? */
export const isTop = (r: Round) => !!r.top || TOPS.has(r);
