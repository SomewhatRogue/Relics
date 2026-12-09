/**
 * The self-play scenarios (docs/selfplay.md): a name and a seed give the job to start, and anything to set up in its
 * first room. The same for the Node tool and the page, so both watch the same fight.
 * - `doorkeepers`, `haulier`, `listener`, `leechman`: the boss's own arena. `hempen`: Hempen's ground in Hangman's Wood,
 *   the rest of the wood gone. Cleared when no boss is left standing.
 * - `job:short|medium|long`: an ordinary board job of that size, room by room. `deep:<floor>`: one floor of the Deep.
 * - `land` (the North Fields outside the gate) or `land:<id>`: a roam land, fought over for the time given (it has no end).
 */
import { barnHunt } from '../../shared/bossjobs';
import { deepFloor } from '../../shared/deep';
import { hangmansWood } from '../../shared/expedjob';
import { SPINE } from '../../shared/hangwood';
import { board, type Job } from '../../shared/jobs';
import { knownLand, landJob } from '../../shared/territory';
import type { ArenaRoom } from '../room';

export interface Scenario {
  name: string;
  job: Job;
  /** How it ends: no boss left standing, the job won room by room, one room's goal done, or only the clock. */
  ends: 'boss' | 'job' | 'room' | 'time';
  /** The first room set up (anything not wanted taken out): where the heroes start, if not the map's own way in. */
  prep?: (room: ArenaRoom) => { x: number; y: number } | void;
}

export const BOSSES = ['doorkeepers', 'haulier', 'hempen', 'listener', 'leechman'] as const;
export const SCENARIOS = [...BOSSES, 'job:short', 'job:medium', 'job:long', 'deep:<floor>', 'land', 'land:<id>'];

/** A Deep run's boss floor whose arena is `arena` (the nearest to the top, on the first seed from `seed` that has one). */
function bossFloor(arena: string, seed: number): Job {
  for (let s = seed; s < seed + 4; s++) for (let n = 5; n <= 100; n += 5) {
    const j = deepFloor(n, 70 + s, `FLOOR ${n}`);
    if (j.arena === arena) return j;
  }
  throw new Error(`no Deep floor has the arena ${arena}`);
}

/** The scenario by name (seed from 1), or an error naming the ones there are. */
export function scenarioOf(name: string, seed = 1): Scenario {
  const [kind, arg = ''] = name.split(':');
  if (kind === 'doorkeepers') return { name, job: barnHunt(seed, true), ends: 'boss' };
  if (kind === 'haulier' || kind === 'listener' || kind === 'leechman') return { name, job: bossFloor(kind, seed), ends: 'boss' };
  if (kind === 'hempen') {
    return {
      name, job: hangmansWood(seed), ends: 'boss',
      prep: (room) => {
        const hm = room.enemies.find((e) => e.boss);
        if (hm) room.enemies = room.enemies.filter((e) => e.pack === hm.pack);
        return { x: SPINE.hempen.x - 1, y: SPINE.hempen.y + 4.5 };
      },
    };
  }
  if (kind === 'job') {
    const size = arg || 'short';
    for (let d = seed; d < seed + 30; d++) {
      const j = board(d).find((x) => !x.deep && !x.instance && !x.exped && !x.quest && (x.size ?? 'medium') === size);
      if (j) return { name, job: j, ends: 'job' };
    }
    throw new Error(`no board job of size ${size} (short, medium or long)`);
  }
  if (kind === 'deep') {
    const n = Math.max(1, Math.round(Number(arg) || 1));
    return { name, job: deepFloor(n, 1000 + seed, `FLOOR ${n}`), ends: n % 5 === 0 ? 'boss' : 'room' };
  }
  if (kind === 'land') {
    const id = arg || 'gatefields';
    if (!knownLand(id)) throw new Error(`no land called ${id}`);
    return { name, job: landJob(id, seed), ends: 'time' };
  }
  throw new Error(`no scenario called ${name}: try ${SCENARIOS.join(', ')}`);
}
