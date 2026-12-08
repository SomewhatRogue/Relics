/**
 * The Warrior's LEAP (numbers: shared/skillkit.ts LEAP; its id is still 'horn', so saves carry over). After its
 * windup the Warrior goes up and comes down on the spot the press aimed at (sim/leapspot.ts decides where; the
 * room always does). Untouchable in the air (sim/combat.ts asks `airborne`). Allies see where it will land from the
 * moment of takeoff (`h.leap`, drawn as a ring), and on the landing everything in the ring takes the stamp's blow
 * (sim/stamp.ts `slam`): small goblins flat, big ones staggered, crates and barrels burst. The hero is in the act
 * 'bash' while it lasts, so nothing else runs; `h.leap.air` is how high the figure is drawn.
 */
import { WARRIOR_LEAP } from '../shared/tuning';
import type { Augment } from '../shared/tuning';
import type { World } from './elements';
import { leapReach, leapStun } from './knacks';
import { leapSpot } from './leapspot';
import { slam } from './stamp';
import type { Hero, Intent } from './types';

/** Takeoff: pick the spot, turn to it, go up. */
export function startLeap(h: Hero, w: World, aim: Intent | undefined): void {
  const to = leapSpot(h, w.enemies, aim, leapReach(h)), dx = to.x - h.x, dy = to.y - h.y, d = Math.hypot(dx, dy) || 1;
  Object.assign(h, { act: 'bash', actT: 0, rollDx: dx / d, rollDy: dy / d, fx: dx / d, fy: dy / d, kvx: 0, kvy: 0, leap: { x0: h.x, y0: h.y, x1: to.x, y1: to.y, air: 0 } });
  w.ev.push({ k: 'leapup', x: h.x, y: h.y });
}

/** One tick in the air (the hero's act clock has already moved on). */
export function stepLeap(h: Hero, w: World, el: Augment): void {
  const l = h.leap;
  if (!l) return void Object.assign(h, { act: 'idle', actT: 0 });
  const k = Math.min(1, h.actT / WARRIOR_LEAP.air);
  (h.x = l.x0 + (l.x1 - l.x0) * k), (h.y = l.y0 + (l.y1 - l.y0) * k), (l.air = Math.sin(Math.PI * k));
  if (k < 1) return;
  (h.x = l.x1), (h.y = l.y1), (h.leap = undefined);
  Object.assign(h, { act: 'idle', actT: 0 });
  w.ev.push({ k: 'leapdown', x: h.x, y: h.y });
  slam(h, w, el, { x: h.x, y: h.y, radius: WARRIOR_LEAP.radius, dmg: WARRIOR_LEAP.dmg, knock: WARRIOR_LEAP.knock, stun: leapStun(h), stagger: WARRIOR_LEAP.stagger, propDmg: WARRIOR_LEAP.propDmg });
}

/** In the air: nothing can touch them. */
export const airborne = (h: Hero) => !!h.leap;
