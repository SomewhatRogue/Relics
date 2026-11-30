/**
 * Fishing over the town in 2.5D (three/fishing3d.ts draws the hero, the rod, the line, the float and the fish in the
 * world): this is only what goes over it, in the painted view's own pixels and words (fishview.ts): the cast meter
 * up the right while you aim (its top, marked gold, lands the cast true on the aim: fishwater.ts) and the line's tension across the top while you play
 * a fish (slack, the safe green, SNAP), read against the rod's breaking point. Clear everywhere else.
 */
import { FISH } from '../shared/fishtune';
import type { FishState } from '../shared/fishing';
import { RODS } from '../shared/rods';
import { drawText, textWidth } from './pixfont';
import { FISHW } from './pastimewords';
import { dot } from './pastimecanvas';

/** Screen pixels to each of the overlay's. */
const K = 3;

export class FishView3D {
  readonly out = document.createElement('canvas');
  private g = this.out.getContext('2d')!;

  constructor() {
    this.out.className = 'watch-canvas';
    this.out.style.pointerEvents = 'none';
  }

  resize(): void {
    const dpr = Math.min(devicePixelRatio || 1, 3), k = Math.max(1, Math.round(K * dpr));
    this.out.width = Math.ceil((innerWidth * dpr) / k);
    this.out.height = Math.ceil((innerHeight * dpr) / k);
    this.out.style.width = (this.out.width * k) / dpr + 'px';
    this.out.style.height = (this.out.height * k) / dpr + 'px';
  }

  render(s: FishState, now: number): void {
    const g = this.g, W = this.out.width, H = this.out.height;
    g.clearRect(0, 0, W, H);
    if (s.phase === 'aim') {
      const x = W - 14, y0 = Math.round(H * 0.7), h = Math.round(H * 0.4), m = s.meter;
      dot(g, x - 1, y0 - h - 1, 5, h + 2, '#15171b');
      dot(g, x, y0 - Math.round(m * h), 3, Math.round(m * h), m > 0.8 ? '#ffd27a' : '#e8e0d0');
      // (Aimed at the pond, the meter is how true it lands, not how far: the top of the swing, gold, lands it on the mark.)
      dot(g, x - 2, y0 - h - 1, 1, Math.round(h * 0.2) + 1, '#ffd27a');
    }
    if (s.phase === 'reel') {
      const x0 = 14, w = W - 28, y = 30;
      dot(g, x0 - 1, y - 1, w + 2, 7, '#15171b');
      dot(g, x0, y, Math.round(w * FISH.loose), 5, '#3a4a62');
      dot(g, x0 + Math.round(w * FISH.loose), y, Math.round(w * (0.8 - FISH.loose)), 5, '#2a5a32');
      dot(g, x0 + Math.round(w * 0.8), y, w - Math.round(w * 0.8), 5, '#7a2a24');
      const k = s.tension / (FISH.snap + RODS[s.rod ?? 'plain'].strong), at = x0 + Math.round(Math.min(1, k) * (w - 1)), hot = k > 0.8 && Math.floor(now * 8) % 2;
      dot(g, at - 1, y - 2, 3, 9, hot ? '#ff6a5a' : '#ffffff');
      drawText(g, FISHW.slack, x0, y + 8, '#9ab0c8');
      drawText(g, FISHW.snap, x0 + w - textWidth(FISHW.snap) - 1, y + 8, '#ff8a6a');
    }
  }
}
