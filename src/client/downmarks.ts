/** What is shown over a hero who is down, in every view: the seconds left, the ring filling as a friend gets them up, and a Cleric's light going into one who is out (raisemark.ts). Drawing only. */
import { PARTY } from '../shared/tuning';
import type { Hero } from '../sim/types';
import { ring, type Ctx } from './draw';
import { hs } from './heroscale';
import { drawText } from './pixfont';
import { drawRaise } from './raisemark';

/** Over `h`, lying at (x, y) on screen; `t` the room's time. `top`: where the count goes; `wide`: the ring's half breadth. */
export function downMarks(c: Ctx, h: Hero, x: number, y: number, t: number, top = y - hs(18), wide = hs(8)): void {
  // Out, and a Cleric raising them: the light going in.
  drawRaise(c, h, x, y, t);
  // Alone: up in a moment. In a party: the seconds left to be picked up, and how far along it is.
  if (h.out || h.lying) return;
  // In a party: gold while your own get-up is still to come, red once it's spent (then it's out).
  const left = h.bleeding ? PARTY.bleed - h.actT : h.actDur - h.actT;
  // (Out in the land there is no count: down till lifted, or till you get yourself up, sim/landrules.ts.)
  if (Number.isFinite(left)) drawText(c.glow, String(Math.max(0, Math.ceil(left))), Math.round(x - 1), Math.round(top), h.bleeding && !h.selfUp ? '#ffd27a' : '#ff6a5a');
  if (!h.pickT) return;
  if (wide <= hs(8)) return ring(c, x, y, wide, '#f0e0b0', h.pickT / PARTY.pickUp, '#3a3428');
  // (Round a figure that size `ring`'s forty dots stand apart: as many as it takes, two deep.)
  const n = Math.round(wide * 7), share = h.pickT / PARTY.pickUp;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 - Math.PI / 2;
    c.glow.fillStyle = i / n < share ? '#f0e0b0' : '#3a3428';
    c.glow.fillRect(Math.round(x + Math.cos(a) * wide), Math.round(y + Math.sin(a) * wide * 0.34), 1, 2);
  }
}
