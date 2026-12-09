/**
 * The land's finds in the fight (shared/finds.ts; docs/design/teeth.md item 5). Each of the map's has a record on the
 * room, sent to the party with the rest of it (client/snap.ts `finds`), so one player's choice settles it for all:
 *   cart: open till its looters are dead with a hero by it; then `saved`, the carter's cache set down and his word said.
 *   camp: open while its stash is shut; the stash opened by anyone, the sleepers are up (`robbed`). Kept clear of,
 *     they sleep on (the room's own sight: a sleeper notices at half the usual distance).
 *   rise: open till a hero has stood at the stair's foot `FIND.climb` seconds; then `seen`, the shelter named and the
 *     land's map shows the shelters and the finds to everyone (client/landmapui.ts).
 * Each says its line once when a hero first comes near (`met`).
 */
import { dirOf, FIND, type Find } from '../shared/finds';
import { afoot } from './afoot';
import { newChest } from './chests';
import { isDead } from './damage';
import type { ArenaRoom } from './room';
import type { FightEvent, Hero } from './types';

export interface FindState { id: string; state: 'open' | 'saved' | 'robbed' | 'seen'; met?: boolean; t?: number }

export const newFinds = (finds: Find[] | undefined): FindState[] => (finds ?? []).map((f) => ({ id: f.id, state: 'open' }));

const up = (h: Hero) => h.act !== 'down' && !h.out && h.id !== 'squire' && afoot(h, undefined);
const near = (room: ArenaRoom, p: { x: number; y: number }, r: number) => room.heroes.some((h) => up(h) && Math.hypot(h.x - p.x, h.y - p.y) <= r);
/** Every one of a pack dead (both lists: on a map where the far ones doze, ones in reach are only among the awake). */
const packDead = (room: ArenaRoom, pk: number) => ![room.allEnemies, room.enemies].some((l) => l.some((e) => e.pack === pk && !isDead(e)));

/** Once a tick. */
export function stepFinds(room: ArenaRoom, dt: number, ev: FightEvent[]): void {
  for (const s of room.finds) {
    const f = room.map.finds?.find((x) => x.id === s.id);
    if (!f) continue;
    if (!s.met && near(room, f, FIND.near)) (s.met = true), ev.push({ k: 'find', x: f.x, y: f.y, id: f.id, what: 'near' });
    if (s.state !== 'open') continue;
    if (f.kind === 'cart') stepCart(room, f, s, ev);
    else if (f.kind === 'camp') stepCamp(room, f, s, ev);
    else stepRise(room, f, s, dt, ev);
  }
}

function stepCart(room: ArenaRoom, f: Find, s: FindState, ev: FightEvent[]): void {
  if (f.pack === undefined || !packDead(room, f.pack) || !near(room, f, FIND.near)) return;
  s.state = 'saved';
  if (f.cache) room.chests.push(newChest(f.cache.x, f.cache.y));
  // His word about another find on the map, if there is one.
  const other = room.map.finds?.find((o) => o.id !== f.id && room.finds.find((x) => x.id === o.id)?.state === 'open');
  const at = f.carter ?? f;
  ev.push({ k: 'find', x: at.x, y: at.y, id: f.id, what: 'saved', ...(other ? { tip: other.kind, dir: dirOf(f, other) } : {}) });
}

function stepCamp(room: ArenaRoom, f: Find, s: FindState, ev: FightEvent[]): void {
  const st = f.stash, c = st && room.chests.find((x) => Math.hypot(x.x - st.x, x.y - st.y) < 0.3);
  if (!c || c.state === 'shut') return;
  s.state = 'robbed';
  for (const l of [room.allEnemies, room.enemies]) for (const e of l) if (e.pack === f.pack && !isDead(e)) Object.assign(e, { alert: true, feeding: false });
  ev.push({ k: 'find', x: f.x, y: f.y, id: f.id, what: 'robbed' });
}

function stepRise(room: ArenaRoom, f: Find, s: FindState, dt: number, ev: FightEvent[]): void {
  const top = f.top ?? f;
  s.t = near(room, top, FIND.top) ? (s.t ?? 0) + dt : 0;
  if (s.t < FIND.climb) return;
  s.state = 'seen';
  s.t = 0;
  // The next shelter: the nearest one further on (north), else the nearest.
  const st = [...(room.map.stations ?? [])].sort((a, b) => Math.hypot(a.x - f.x, a.y - f.y) - Math.hypot(b.x - f.x, b.y - f.y));
  const to = st.find((x) => x.y < f.y) ?? st[0];
  ev.push({ k: 'find', x: top.x, y: top.y, id: f.id, what: 'seen', ...(to ? { to: to.name, dir: dirOf(f, to) } : {}) });
}

/** Has a tower on this map been climbed (the land's map shows the shelters and the finds)? */
export const landSeen = (room: { finds?: FindState[] }) => !!room.finds?.some((s) => s.state === 'seen');
