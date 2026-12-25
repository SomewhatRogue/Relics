/**
 * Dozing on a big map: a goblin farther than SLEEP.wake from every hero holds where it stands and
 * isn't stepped at all (no thinking, moving, colliding, pushing or being looked at by bolts). The room
 * runs each tick on the awake ones only and puts the dozers back, in their places, after. Plain data
 * (`dozing` on the goblin), so a saved or handed-on room keeps it.
 */
import { SLEEP } from '../shared/tuning';
import { wakes } from './longdraw';
import type { Enemy, Hero } from './types';

/** Mark who dozes this tick and return the awake ones (in the room's order). `at`: the room's own distances (an instance's area). `now`: the room's clock, for a Ranger looking down a long draw (sim/longdraw.ts), who wakes them from further off. */
export function awake(all: Enemy[], heroes: Hero[], at: { wake: number; doze: number } = SLEEP, now = Infinity): Enemy[] {
  const out: Enemy[] = [], each = heroes.map((h) => { const q = wakes(h, now, at); return { h, w2: q.wake * q.wake, d2: q.doze * q.doze }; });
  for (const e of all) {
    // A guard driving prisoners never dozes: the line walks only while it's driven (sim/scenes.ts), and a dozing one would read as dead.
    // (THE BRAKESMAN neither: its rail runs further than an area's wake distance: sim/brake.ts.)
    // (Nor a raiding party on the march, nor a camp a horn has called: sim/raids.ts, valecamp.ts.)
    if (e.task?.k === 'escort' || e.brakes || e.raid !== undefined || e.called) {
      e.dozing = false;
      out.push(e);
      continue;
    }
    let far = true;
    for (const { h, w2, d2 } of each) {
      const dx = h.x - e.x, dy = h.y - e.y;
      // Inside `wake` it wakes; past `doze` it dozes; in between it keeps what it was.
      if (dx * dx + dy * dy <= (e.dozing ? w2 : d2)) { far = false; break; }
    }
    e.dozing = far;
    if (!e.dozing) out.push(e);
  }
  return out;
}

/** After the tick: every goblin back in the room's order, with anything new that came in this tick. */
export function merge(all: Enemy[], stepped: Enemy[]): Enemy[] {
  const now = new Set(stepped), had = new Set(all), out: Enemy[] = [];
  for (const e of all) if (e.dozing || now.has(e)) out.push(e);
  for (const e of stepped) if (!had.has(e)) out.push(e);
  return out;
}
