/**
 * The claws, drawn in the flat view (docs/design/leap-counter-claws.md; the rules in sim/claws.ts, the weapon id
 * still `rapier`): a short curved blade over the knuckles of each hand, the main hand's at the pose and the off
 * hand's across the body. Light from the upper left: the blade's back is the bright edge, its inside the dark one.
 */
import type { Hero } from '../sim/types';
import type { Ctx } from './draw';
import { HS } from './heroscale';
import type { Pose } from './held';

const STEEL = '#e6ecf0', EDGE = '#9aa3ad', WRAP = '#2a2420';

const px = (g: CanvasRenderingContext2D, x: number, y: number, col: string) => {
  g.fillStyle = col;
  g.fillRect(Math.round(x), Math.round(y), 1, 1);
};

/** One claw at the fist (x, y), pointing along `a`, curving to the side `bend` (+1 or -1). `flash`: a cut landing. */
function claw(c: Ctx, x: number, y: number, a: number, bend: number, flash: boolean): void {
  const dx = Math.cos(a), dy = Math.sin(a), nx = -dy * bend, ny = dx * bend;
  px(c.lit, x, y, WRAP);
  const pts: [number, number][] = [[0, 1.5], [0.4, 2.5], [0.9, 3.4], [1.5, 4.1]];
  for (const [o, f] of pts) {
    const sx = x + (nx * o + dx * f) * HS, sy = y + (ny * o + dy * f) * HS;
    px(c.lit, sx, sy, STEEL);
    px(c.lit, sx - nx * HS * 0.8, sy - ny * HS * 0.8, EDGE);
    if (flash) px(c.glow, sx, sy, '#ffffff');
  }
  px(c.glow, x + (nx * 0.9 + dx * 3.4) * HS, y + (ny * 0.9 + dy * 3.4) * HS, '#dfe8f2');
}

/** The claws on the hands: the main hand at (ox, oy) along the pose, the other across the body. `out`: a cut landing. */
export function drawClaws(c: Ctx, h: Hero, px0: number, py0: number, ox: number, oy: number, p: Pose, out: boolean): void {
  const side = h.fx >= -0.2 ? 1 : -1, a = p.a;
  // Springing: both claws forward, low.
  const lunge = h.act === 'roll' && !!h.pounce;
  claw(c, ox, oy, lunge ? Math.atan2(h.fy, h.fx) : a, side, out);
  const alt = lunge ? Math.atan2(h.fy, h.fx) : a + (h.act === 'attack' ? -0.9 : -0.5) * side;
  claw(c, px0 - side * 5 * HS, py0 + 2 * HS, alt, -side, out && h.combo % 2 === 1);
}
