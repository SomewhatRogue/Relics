/**
 * What a body walks through (Kyle, 2026-12-09: "Most things should be walkable unless we're trying to force a funnel
 * or a path"). Three sorts of round thing:
 * - air and ground cover, never in the way: reeds (they look like tall grass), smoke, moths, crows, a dog, a grate;
 * - small things you'd step past or through: bushes and scrub, stumps, small stones and rocks, stooks, peat, sacks,
 *   pots, a chopping block. Walked through, unless the map used them as a wall (`wall`, below);
 * - everything else stands: trees, big rocks, wells, posts, statues, barrels, carts and the rest.
 *
 * A small thing is a wall where it closes a gap: something that stands (or another small thing) close on one side
 * and another close on the far side, too close for a hero to pass between. That keeps a hedge line, a ring of scrub
 * round a camp and the bushes that fill a wood's edge between its trees; a lone bush, a clump in a field, the end of
 * a row are walked through. Worked out from the map alone, the same on every screen (`markWalls`).
 */
import type { Area, Circle, GameMap, Round } from './arena.js';

const AIR = new Set<string>(['reed', 'smoke', 'moths', 'crows', 'dog', 'grate']);
const SMALL = new Set<string>(['bush', 'stump', 'stone', 'peat', 'sacks', 'pots', 'chopblock']);
/** Kinds small only below a size (a boulder or a hay bale still stands). */
const SMALL_UNDER: Record<string, number> = { rock: 0.45, hay: 0.45 };
/** Closer than this, edge to edge, and a hero (0.32 round) can't get between two things. */
const GAP = 0.7;
/** Two neighbours this far apart round a small thing (degrees) put it in a line, not at a line's end or in a clump. */
const SPREAD = 100;

export const isAir = (c: Round) => AIR.has(c.kind);
export const isSmall = (c: Round) => SMALL.has(c.kind) || (c.kind in SMALL_UNDER && c.r < SMALL_UNDER[c.kind]);

const marked = new WeakMap<GameMap, string>();
const cosSpread = Math.cos((SPREAD * Math.PI) / 180);

/** Set `wall` on each small thing that closes a gap (once a map, again if its rounds or blocks change). */
export function markWalls(m: GameMap): void {
  const sig = `${m.rounds.length}.${m.blocks.length}.${m.blocks.reduce((n, b) => n + (b.ruined ? 1 : 0), 0)}`;
  if (marked.get(m) === sig) return;
  marked.set(m, sig);
  const small = m.rounds.filter(isSmall);
  if (!small.length) return;
  // Bucket every round that could be a neighbour (not air, not walked-over stumps) by 2-tile cells.
  const C = 2, cells = new Map<number, Round[]>(), key = (i: number, j: number) => i * 4096 + j;
  for (const c of m.rounds) if (!c.low && !isAir(c)) {
    const k = key(Math.floor(c.x / C), Math.floor(c.y / C));
    (cells.get(k) ?? cells.set(k, []).get(k)!).push(c);
  }
  const boxes: Area[] = [...m.blocks.filter((b) => !b.ruined && !b.soft && !b.deck), ...(m.water ?? []).filter((w) => w.deep)];
  const discs: Circle[] = m.braziers;
  for (const s of small) {
    const dirs: [number, number][] = [];
    const i0 = Math.floor((s.x - s.r - 3) / C), i1 = Math.floor((s.x + s.r + 3) / C), j0 = Math.floor((s.y - s.r - 3) / C), j1 = Math.floor((s.y + s.r + 3) / C);
    for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) for (const o of cells.get(key(i, j)) ?? []) if (o !== s) near(s, o, dirs);
    for (const o of discs) near(s, o, dirs);
    for (const b of boxes) {
      const nx = Math.max(b.x, Math.min(b.x + b.w, s.x)), ny = Math.max(b.y, Math.min(b.y + b.h, s.y)), d = Math.hypot(nx - s.x, ny - s.y);
      if (d > 0 && d - s.r < GAP) dirs.push([(nx - s.x) / d, (ny - s.y) / d]);
    }
    // The map's edge closes a gap too (a wood's bushes run out to it).
    if (s.x - s.r < GAP) dirs.push([-1, 0]);
    if (m.w - s.x - s.r < GAP) dirs.push([1, 0]);
    if (s.y - s.r < GAP) dirs.push([0, -1]);
    if (m.h - s.y - s.r < GAP) dirs.push([0, 1]);
    s.wall = spread(dirs) || undefined;
  }
}

function near(s: Circle, o: Circle, dirs: [number, number][]): void {
  const d = Math.hypot(o.x - s.x, o.y - s.y);
  if (d > 0 && d - s.r - o.r < GAP) dirs.push([(o.x - s.x) / d, (o.y - s.y) / d]);
}

/** Any two of the directions far enough apart. */
function spread(dirs: [number, number][]): boolean {
  for (let a = 0; a < dirs.length; a++) for (let b = a + 1; b < dirs.length; b++) if (dirs[a][0] * dirs[b][0] + dirs[a][1] * dirs[b][1] < cosSpread) return true;
  return false;
}
