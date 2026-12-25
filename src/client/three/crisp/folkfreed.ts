/** The freed (sim/survivors.ts) as crisp townsfolk: what survivor3d.ts says of today's figure, said to crispfolk.ts. Each is dressed by their own number, so a party frees the same people. Drawing only. */
import type { Npc } from '../../../shared/arena';
import { SURVIVOR } from '../../../shared/tuning';
import type { Survivor } from '../../../sim/types';
import { survivorLook } from '../survivor3d';
import type { CrispFolks } from './crispfolk';
import { clamp, smooth } from './kit';

/** Which way each last walked (the room keeps only left or right). */
const faces = new WeakMap<Survivor, { x: number; y: number; fx: number; fy: number }>();
const THANKS = 1.2;
export function freed(folk: CrispFolks, s: Survivor, x: number, y: number, up: number, t: number, now: number): void {
  let f = faces.get(s);
  if (!f) faces.set(s, (f = { x, y, fx: s.fx < 0 ? -1 : 1, fy: 0.3 }));
  const dx = x - f.x, dy = y - f.y, d = Math.hypot(dx, dy);
  if (d > 0.02) (f.fx = dx / d), (f.fy = dy / d);
  (f.x = x), (f.y = y);
  // (Brought home: they walk off toward the way in and are gone.)
  if (s.home >= 0 && t - s.home >= SURVIVOR.walkOff * 0.6) return;
  const n: Npc = { x, y, name: '', talk: '', look: survivorLook(s) }, since = t - s.at;
  folk.person('s' + s.id, n, { x, y, fx: f.fx, fy: f.fy, still: !s.moving || !!s.dead }, up, now, 7000 + s.id, {
    led: !!s.led, thanks: s.stay ? 0 : smooth(clamp(Math.min(since / 0.2, (THANKS - since) / 0.25))), fallen: s.dead ? Math.max(0.01, clamp((t - s.deadAt) / 0.35)) : 0,
  }, t - s.hitAt < 0.12);
}
