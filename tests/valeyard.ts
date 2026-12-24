/** Open ground on a map of the valley, for the spear runner's, the horn blower's and the shield line's tests: a hero, these goblins, and what is in the way. */
import { ARENA, type GameMap, type Round } from '../src/shared/arena';
import { cast } from '../src/shared/encounter';
import type { Role } from '../src/shared/encounters';
import type { Foe } from '../src/shared/terrain';
import type { Vale } from '../src/shared/vale/things';
import { drawUp } from '../src/shared/vale/foes';
import { ArenaRoom } from '../src/sim/room';
import type { Relief } from '../src/shared/vale/relief';

export const OPEN_VALE = (rounds: Round[] = [], hills: Relief['hills'] = []): GameMap => {
  const vale: Vale = { things: [], roads: [], fields: [], skirt: 8, relief: { roll: 0, hills, flats: [] } };
  return { ...ARENA, name: 'OPEN', w: 100, h: 120, rounds, blocks: [], braziers: [], torches: [], npcs: [], hero: { x: 50, y: 100 }, exit: null, ledges: undefined, vale };
};
export const foe = (role: Role, x: number, y: number, pack = 1, more: Partial<Foe> = {}): Foe => Object.assign(cast({ kind: 'scrapper', x, y, pack }, role), more);

/** A room of it with these goblins (at rest unless they say) and heroes; big, so the far ones doze as they do in the valley. */
export function openField(foes: Foe[], heroes: [string, number, number][] = [['me', 50, 60]], o: { rounds?: Round[]; hills?: Relief['hills']; seed?: number } = {}) {
  const packs = new Map<number, Foe[]>();
  for (const f of foes) (packs.get(f.pack!) ?? packs.set(f.pack!, []).get(f.pack!)!).push(f);
  for (const fs of packs.values()) if (fs.some((f) => f.role === 'rank')) drawUp(fs, { x: fs[0].x, y: fs[0].y });
  const room = new ArenaRoom(o.seed ?? 5, { map: OPEN_VALE(o.rounds, o.hills), foes, sleep: true });
  room.sleepAt = { wake: 36, doze: 42 };
  room.pace = { index: 2 };
  const hs = heroes.map(([id, x, y]) => Object.assign(room.join(id), { x, y, fx: 0, fy: -1, safeT: 0 }));
  return { room, h: hs[0], hs };
}
