/**
 * The Warrior's COUNTER stance (numbers: shared/skillkit.ts COUNTER; its id is still 'stamp', so saves carry over).
 * After its windup the shield is planted (the act 'bash', so nothing else runs and the hero keeps its facing). For
 * COUNTER.hold s the first blow that would land from the front half is caught in sim/combat.ts hitHero, beside the
 * block: any melee blow (a striped one too) and an arrow or bolt. Caught: no damage, no shove; the goblin that threw
 * it, if a melee one is near, takes a long stagger and a shove, and the hero answers at once with a full-force blow of
 * its kit (a heavy at full power, counted as a counter, so HARD COUNTER adds to it as it does after a block).
 * Catch nothing and the hero is stuck COUNTER.open s more, then free.
 */
import { COUNTER } from '../shared/tuning';
import { shove } from './bodies';
import { isDead } from './damage';
import type { World } from './elements';
import { guardFrom } from './rushguard';
import { relicStun } from './stuns';
import type { Enemy, EnemyAttack, FightEvent, Hero } from './types';

/** The shield goes down: held where it stands, facing as it was. */
export function startCounter(h: Hero, w: World): void {
  Object.assign(h, { act: 'bash', actT: 0, kvx: 0, kvy: 0, blocking: false, stance: { caught: false } });
  w.ev.push({ k: 'counterup', x: h.x, y: h.y });
}

/** One tick of the stance (the hero's act clock has already moved on): over once the hold and the open beat are spent. */
export function stepCounter(h: Hero): void {
  h.kvx = h.kvy = 0;
  if (h.actT >= COUNTER.hold + COUNTER.open) Object.assign(h, { act: 'idle', actT: 0, stance: undefined });
}

/** Is the shield up and still empty? */
const holding = (h: Hero) => !!h.stance && !h.stance.caught && h.act === 'bash' && h.actT < COUNTER.hold;

/** A blow meets the stance: true if it was caught (nothing reaches the hero). */
export function counterCatch(e: Enemy, a: EnemyAttack, h: Hero, now: number, ev: FightEvent[]): boolean {
  if (!holding(h)) return false;
  const [gx, gy] = guardFrom(e, a, h), l = Math.hypot(gx, gy) || 1;
  if ((h.fx * gx + h.fy * gy) / l < Math.cos(((COUNTER.arc / 2) * Math.PI) / 180) - 1e-9) return false;
  h.stance!.caught = true;
  ev.push({ k: 'countercatch', x: h.x, y: h.y });
  h.hitstop = Math.max(h.hitstop, 0.12);
  // The one who threw it, if a melee goblin is near: staggered, shoved, and hit back.
  const dx = e.x - h.x, dy = e.y - h.y, d = Math.hypot(dx, dy) || 1;
  const near = !isDead(e) && a.kind !== 'shot' && a.kind !== 'hex' && a.kind !== 'spit' && d <= COUNTER.reach + e.radius;
  if (!near) {
    Object.assign(h, { act: 'idle', actT: 0, stance: undefined });
    return true;
  }
  if (!e.boss) relicStun(e, now, COUNTER.stagger, ev);
  shove(e, dx / d, dy / d, COUNTER.knock, e.weight);
  answer(h, dx / d, dy / d, ev);
  return true;
}

/** The answer: the kit's held blow at full power, begun at once on the goblin (as the hero's swing starts, sim/hero.ts). */
function answer(h: Hero, ux: number, uy: number, ev: FightEvent[]): void {
  Object.assign(h, { fx: ux, fy: uy, stance: undefined, act: 'attack', actT: 0, heavy: true, perfect: false, power: 1, combo: 0, hitIds: [], hitAllies: [], snagged: false, attackQueuedAt: -9, counter: true, counterUntil: -9 });
  ev.push({ k: 'counteranswer', x: h.x, y: h.y }, { k: 'swing', x: h.x, y: h.y, src: h.weapon, heavy: true });
}
