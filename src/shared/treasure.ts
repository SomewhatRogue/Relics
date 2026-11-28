/** The treasure at the end of a job won (TREASURE in loot.ts): rolled for one player alone. */
/** What the board says a job's treasure is. */
export const treasureWord = (job: Job) => (job.rooms >= 5 ? 'two pieces of treasure, better than most' : job.rooms >= 3 ? 'one piece of treasure, maybe two' : 'one piece of treasure');
import { dropLevel, raise, rollTier } from './gear';
import { rollAny } from './hungry';
import type { Job } from './jobs';
import { TREASURE } from './loot';
import { Rng } from './rng';
import type { Slot } from './mods';
import type { HeroClass, Item } from './tuning';

/** `party`: players on the job; two or more find one piece more, three or more a cut above. */
/** `lv`: the party's average level (shared/lootlevel.ts): a little better, and each piece at that item level. */
export function treasure(job: Job, cls: HeroClass, who: string, runs: number, party = 1, more = 0, lv = 1): Item[] {
  let seed = job.seed * 31 + runs * 7;
  for (const c of who) seed = (seed * 33 + c.charCodeAt(0)) >>> 0;
  // An expedition counts as long, and pays a piece more for each side job done (`more`).
  const rng = new Rng(seed || 1), long = job.rooms >= 5 || !!job.exped, worse = job.place.ruin >= 3 || !!job.deep || long;
  // A short job: one piece. Medium: maybe two. Long: two, a cut above.
  const n = (long ? 2 : 1 + (job.rooms >= 3 && rng.next() < TREASURE.second ? 1 : 0)) + (party >= 2 ? 1 : 0) + more, out: Item[] = [];
  for (let i = 0; i < n; i++) {
    let r = rng.next(), slot: Slot = 'weapon';
    for (const [s, p] of TREASURE.slots) if ((r -= p) < 0) { slot = s; break; }
    const it = rollAny(rng, cls, rollTier(rng, worse ? 'named' : 'butcher', (worse ? 1 : 0) + (party >= 3 ? 1 : 0), lv), slot, undefined, job.boss);
    // At the party's level, one more from a hard place, a deep dive or a long job (shared/itemlevel.ts).
    out.push(raise(it, dropLevel(lv, worse ? 1 : 0)));
  }
  return out;
}
