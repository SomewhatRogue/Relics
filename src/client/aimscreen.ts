/**
 * Choosing a foe by finger or mouse, on the picture as it is drawn (docs/design/aiming.md, rules 2 and 3): each foe as an
 * upright bar from its feet to its head in CSS pixels. A tap takes the bar nearest it within a finger's width, so one far
 * off and small is as easy as one close; a flick goes to the next bar that way. Pure.
 */
export interface Bar { id: number; /** Across the middle, the head and the feet, and half its width (CSS pixels). */ x: number; top: number; foot: number; half: number; /** Tiles from your hero. */ d: number }

/** Half of 44 pixels: how far off a body a finger may land. A mouse is finer. */
export const FINGER = 22, POINTER = 8;
/** A flick: this far across (pixels) within this long (ms), and this much more across than up or down. */
export const FLICK = { far: 34, within: 240, level: 1.7 };

/** How far a point is from a body (0 on it). */
export function gap(b: Bar, x: number, y: number): number {
  return Math.hypot(Math.max(0, Math.abs(x - b.x) - b.half), Math.max(0, b.top - y, y - b.foot));
}

/** A thumb lands this much lower than it means to (CSS pixels). */
const LOW = 4;
/** The foe under a finger, or none: of those it is near enough to, the one whose middle is nearest. `was`: where they stood a moment ago too, when the finger set out for one of them. */
export function tapped(bars: readonly Bar[], x: number, y: number, reach = FINGER, was: readonly Bar[] = []): number | null {
  let best: Bar | null = null, bs = Infinity;
  for (const b of [...bars, ...was]) {
    if (gap(b, x, y) > reach) continue;
    const s = Math.hypot(x - b.x, (y - LOW - (b.top + b.foot) / 2) * 0.8) + b.d * 0.02;
    if (s < bs) (bs = s), (best = b);
  }
  return best?.id ?? null;
}

/** Whether a finger's move so far is a flick: 1 to the right, -1 to the left, 0 not (yet). */
export const flicked = (dx: number, dy: number, ms: number): -1 | 0 | 1 =>
  ms <= FLICK.within && Math.abs(dx) >= FLICK.far && Math.abs(dx) >= Math.abs(dy) * FLICK.level ? (dx > 0 ? 1 : -1) : 0;

/** The next foe over from `from`, that way across the picture: the least far across, one much nearer or further off counting as further. None that way: null. */
export function nextOver(bars: readonly Bar[], from: number, way: -1 | 1): number | null {
  const at = bars.find((b) => b.id === from);
  let best: Bar | null = null, bs = Infinity;
  if (at) for (const b of bars) {
    const over = (b.x - at.x) * way;
    if (b === at || over <= 0) continue;
    const s = over + Math.abs(b.d - at.d) * 6 + b.d * 2;
    if (s < bs) (bs = s), (best = b);
  }
  return best?.id ?? null;
}

/** All of them in turn from left to right, round again at the end (a laptop's key). The same one back: there is no other. */
export function inTurn(bars: readonly Bar[], from: number, way: -1 | 1 = 1): number | null {
  const row = [...bars].sort((a, b) => a.x - b.x || a.id - b.id), i = row.findIndex((b) => b.id === from);
  return row.length ? row[(i < 0 ? 0 : i + way + row.length) % row.length].id : null;
}
