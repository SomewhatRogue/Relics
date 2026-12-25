/** What someone at a stop of their round turns to: the anvil, the block, the tub, the line, wherever this town has stood it (their path alone only says which way they walked in). Paint only. */
import type { GameMap, Npc, Round } from '../../../shared/arena';
import { stopAt } from '../../folkwork';

/** By trade, what stands at each stop (none: they face as they came). */
const THINGS: Partial<Record<NonNullable<Npc['work']>, (Round['kind'] | null)[]>> = { smith: ['anvil', null], chop: ['chopblock', 'woodpile'], wash: [null, 'washtub', 'clothesline'] };
const NEAR = 3;

export function faced<T extends { x: number; y: number; fx: number; fy: number; still?: boolean }>(map: Pick<GameMap, 'rounds'>, n: Npc, at: T): T {
  const kind = at.still && n.work ? THINGS[n.work]?.[stopAt(n, at.x)] : null;
  if (!kind) return at;
  let best: Round | null = null, d = NEAR;
  for (const r of map.rounds) if (r.kind === kind) { const q = Math.hypot(r.x - at.x, r.y - at.y); if (q < d) (d = q), (best = r); }
  if (!best) return at;
  // (A line is strung east from its post: they stand square to it.)
  return kind === 'clothesline' ? { ...at, fx: 0, fy: Math.sign(best.y - at.y) || -1 } : { ...at, fx: (best.x - at.x) / d, fy: (best.y - at.y) / d };
}
