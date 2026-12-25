/**
 * The edge warnings on the screen (edgewarn.ts has the sums): the buttons and bars measured now and then, and each mark a
 * small steel wedge pointing at its foe, ember while it winds up, bigger and flashing as it lands. Drawn at the overlay's pixels.
 */
import type { ArenaRoom } from '../sim/room';
import { warns, type Box, type Edge, type Heat, type Screen, type Warn } from './edgewarn';

/** Fill, its lit edge, its shaded edge. */
const TONES: Record<Heat, [string, string, string]> = { 0: ['#8a94a4', '#d7dde6', '#4a525e'], 1: ['#e87a2a', '#ffc46a', '#8a3414'], 2: ['#ffe08a', '#ffffff', '#e87a2a'] };
const FLASH: [string, string, string] = ['#d8503a', '#ff9a6a', '#7a1a12'], OUTLINE = '#07080a';
/** How long and how half-wide a mark is, in the overlay's pixels. */
const SIZE: Record<Heat, [number, number]> = { 0: [6, 5], 1: [7, 6], 2: [9, 7] };
const HALF = 7, GAP = 4;
const KEEP_OFF = '#touch .tb, #touch .stick, #hud .unit, #hud .buffs, #hud .streak, #hud .sheet, #corner, #banner, #boss, #prompt, #partyhud > *, #tip, #roll, #chatpeek, #caption';
const still = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;

export class EdgeWarns {
  shown: Warn[] = [];
  /** The screen as last measured: the friends' icons (friendmarkdraw.ts) and the goal's marks keep clear of the same things. */
  screen: Screen = { W: 1, H: 1, hx: 0, hy: 0, boxes: [], half: HALF, gap: GAP };
  private boxes: Box[] = [];
  private at = -9;

  /** Where each warning is, all of it. */
  get over(): Box[] { return this.shown.map((w) => [w.x - HALF - 2, w.y - HALF - 2, w.x + HALF + 2, w.y + HALF + 2]); }

  /** `P` where a spot is drawn (the overlay's pixels), `k` CSS pixels to each of them. */
  update(room: ArenaRoom, meId: string, hero: [number, number], P: (x: number, z: number) => [number, number], lerp: (key: string, x: number, y: number) => [number, number], now: number, W: number, H: number, k: number): Warn[] {
    const me = room.heroes.find((h) => h.id === meId);
    if (!me) return (this.shown = []);
    if (now - this.at > 0.5) {
      this.at = now;
      this.boxes = [...document.querySelectorAll<HTMLElement>(KEEP_OFF)].filter((e) => !e.closest('[hidden]')).map((e) => e.getBoundingClientRect()).filter((r) => r.width > 0 && r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth).map((r) => [r.left / k, r.top / k, r.right / k, r.bottom / k]);
    }
    const [hx, hy] = P(...hero), s = (this.screen = { W, H, hx, hy, boxes: this.boxes, half: HALF, gap: GAP });
    return (this.shown = warns(room.enemies, me, room.heroes, room.time, (e) => P(...lerp('e:' + e.id, e.x, e.y)), s));
  }

  draw(g: CanvasRenderingContext2D, now: number): void {
    for (const w of this.shown) wedge(g, Math.round(w.x), Math.round(w.y), w.edge, w.heat, now);
  }
}

/** One wedge about (x, y), its point outward. Lit from the upper left like everything else. */
function wedge(g: CanvasRenderingContext2D, x: number, y: number, edge: Edge, heat: Heat, now: number): void {
  const [len, half] = SIZE[heat], [fill, lit, dark] = heat === 2 && !still && Math.floor(now * 12) % 2 ? FLASH : TONES[heat], back = -Math.floor(len / 2);
  // (a runs from the flat back to the point, b across it.)
  const put = (a: number, b: number, col: string) => {
    const [px, py] = edge === 'right' ? [a, b] : edge === 'left' ? [-a, b] : edge === 'foot' ? [b, a] : [b, -a];
    (g.fillStyle = col), g.fillRect(x + px, y + py, 1, 1);
  };
  const wide = (i: number) => Math.round(half * (1 - i / len)), on = (i: number, b: number) => i >= 0 && i <= len && Math.abs(b) <= wide(i) && !(i < 1 && Math.abs(b) < half - 2);
  for (let i = -1; i <= len + 1; i++) for (let b = -half - 1; b <= half + 1; b++) {
    if (on(i, b)) {
      const up = edge === 'right' || edge === 'left' ? b < 0 : edge === 'top' ? b < 0 : i < 2 || b < 0, rim = !on(i, b - 1) || !on(i, b + 1);
      put(back + i, b, rim ? (up ? lit : dark) : fill);
    } else if (on(i - 1, b) || on(i + 1, b) || on(i, b - 1) || on(i, b + 1)) put(back + i, b, OUTLINE);
  }
}
