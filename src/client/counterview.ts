/**
 * The COUNTER stance on the screen (sim/counter.ts): the room holds it in the act 'bash', which no figure has a pose for,
 * so every drawing path looks at the hero as one holding the block (shield up and forward, weight low): the guard
 * poses are the block's own. The jointed figure adds its planted legs on top (three/counterpose3d.ts).
 */
import type { Hero } from '../sim/types';

/** The hero as drawn: in the stance, standing at the block; otherwise as they are. */
export function stanceView(h: Hero): Hero {
  return h.stance && h.act === 'bash' ? { ...h, act: 'idle', blocking: true, moving: false } : h;
}
