/**
 * Leading a shot (docs/design/aiming.md, rule 5): how fast each foe near you is going, watched from where it stands from
 * one tick of the room to the next (so it is the same on a friend's screen), and where it will be when the shot gets
 * there, never more than LEAD.most seconds on. Pure sums and one small memory.
 */
import type { Way } from './aimreach';

/** `most`: seconds ahead at the very most. `ease`: how quickly the watched pace follows (s). `beat`: a tick of the room, gone by before a press is acted on (s). `still`: slower than this is standing. `jump`: a leap of this many tiles in a tick is not walking. */
export const LEAD = { most: 1 / 3, ease: 0.07, beat: 1 / 30, still: 0.5, jump: 1.2 };

interface Seen { x: number; y: number; vx: number; vy: number; t: number }
type Body = { id: number; x: number; y: number };

export class Paces {
  private seen = new Map<number, Seen>();
  private at = -1;

  /** Once a tick of the room at most (`now`, its clock). */
  watch(foes: readonly Body[], now: number): void {
    if (now === this.at) return;
    if (now < this.at) this.seen.clear();
    this.at = now;
    for (const e of foes) {
      const s = this.seen.get(e.id);
      if (!s) { this.seen.set(e.id, { x: e.x, y: e.y, vx: 0, vy: 0, t: now }); continue; }
      const dt = now - s.t, dx = e.x - s.x, dy = e.y - s.y, k = 1 - Math.exp(-dt / LEAD.ease);
      if (dt > 0.5 || Math.hypot(dx, dy) > LEAD.jump) (s.vx = s.vy = 0);
      else (s.vx += (dx / dt - s.vx) * k), (s.vy += (dy / dt - s.vy) * k);
      (s.x = e.x), (s.y = e.y), (s.t = now);
    }
    if (this.seen.size > foes.length * 2 + 20) for (const [id, s] of this.seen) if (now - s.t > 1) this.seen.delete(id);
  }

  /** Tiles a second, east and south; standing still, or not seen lately, nothing. */
  of(id: number): [number, number] {
    const s = this.seen.get(id);
    return s && this.at - s.t < 0.2 && Math.hypot(s.vx, s.vy) > LEAD.still ? [s.vx, s.vy] : [0, 0];
  }
}

/** Where to aim, in tiles from your hero, at a foe (dx, dy) off going (vx, vy): itself for a blade, ahead of it for a shot. */
export function led(dx: number, dy: number, vx: number, vy: number, w: Pick<Way, 'speed' | 'wait' | 'shot'>): [number, number] {
  if (!w.shot || (!vx && !vy)) return [dx, dy];
  let t = 0;
  // (Three goes at it settle to a hundredth of a second: the further ahead, the longer the flight.)
  for (let i = 0; i < 3; i++) t = Math.min(LEAD.most, LEAD.beat + w.wait + (w.speed ? Math.max(0, Math.hypot(dx + vx * t, dy + vy * t) - 0.5) / w.speed : 0));
  return [dx + vx * t, dy + vy * t];
}
