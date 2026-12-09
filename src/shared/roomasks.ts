/**
 * What each room of a job is asked to show (docs/design/teeth.md slice 3: "every room from the second asks
 * something, never chaff alone"; Kyle, 2026-12-08: "more interesting enemies or attack patterns"). The six meaty
 * sorts (shared/meaty.ts, meaty2.ts) come round in the job's own order, one a room from the second, and on a long
 * job two, so a long job's second, third and fourth rooms ask for all six between them (a room lays what its
 * budget and its fights allow: about four of the six turn up) and no two rooms running ask for the same.
 * Only a sort that is common by the job's day is asked for: one still bleeding in is shared/debut.ts's to place, in
 * its own scene and then one room a job, so new ones are met one at a time. A Deep floor asks for none (its band
 * lays it out). Pure: the composer (shared/encounter.ts) gives the asked sort the room's first fight that can be it.
 */
import { jobDay, stageOf, weightIn } from './debut.js';
import { TEMPLATES, type Template } from './encounters.js';
import type { Job } from './jobs.js';
import { Rng } from './rng.js';

/** The six, by their template. */
export const MEATY_ASKS = ['plank', 'swing', 'fork', 'keg', 'pounce', 'gorge'];
/** `on`: switch the asking off (no sort asked for, no empty room given a fight, chaff left alone): the pins' switch-off check. */
export const ASKS = { on: true, from: 1, second: { rooms: 5, from: 1 } };

const common = (t: Template, job: Job, index: number) => weightIn(t, job, index) > 0 && (!t.debut || stageOf(t.debut, jobDay(job)) === 'common');

/** The templates room `index` of `job` asks for, first wanted first. */
export function asksFor(job: Job, index: number): string[] {
  if (!ASKS.on || index < ASKS.from || job.floor) return [];
  const order = new Rng(job.seed * 211 + 9).shuffle([...MEATY_ASKS]).filter((id) => common(TEMPLATES.find((t) => t.id === id)!, job, index));
  if (!order.length) return [];
  const first = order[(index - 1) % order.length], more = job.rooms >= ASKS.second.rooms && index >= ASKS.second.from ? order[(index - 1 + Math.ceil(order.length / 2)) % order.length] : first;
  return more === first ? [first] : [first, more];
}

/** A template that is more than chaff: it has a backer, a meaty one or a heavy in it. */
export const asksSomething = (t: Template) => (t.centre?.length ?? 0) + (t.support?.length ?? 0) > 0;
