/**
 * The poisoner's darts left (sim/darts.ts), always over his head with the blowpipe kit (Kyle, 2026-11-29: "it's not
 * clear how many darts you have at any given time"): five pips, a bright one for each dart in, a dark one for each
 * gone, each with a dark rim so it reads on any floor; the next one back fills in as it comes. Drawn in both views,
 * where the crossbow's load is (xbowmark.ts).
 */
import { DARTS, WEAPONS } from '../shared/tuning';
import type { Hero } from '../sim/types';
import type { Ctx } from './draw';
import { ROUTE1 } from './three/route1';

export function drawDarts(c: Ctx, h: Hero, x: number, y: number, t: number): void {
  if (!WEAPONS[h.weapon].heavy.venom || h.act === 'down') return;
  // (Over the 1.5x hero's head, as the crossbow's ring: heroscale.ts; route 1's jointed hero stands lower.)
  const left = h.darts ?? DARTS.most, g = c.glow, top = Math.round(y - (ROUTE1 ? 34 : 38)), n = DARTS.most, x0 = Math.round(x) - (n * 4 - 1) / 2;
  g.fillStyle = '#0c0e0a';
  g.fillRect(x0 - 1, top - 1, n * 4 + 1, 4);
  const back = h.dartAt === undefined ? 0 : 1 - Math.max(0, h.dartAt - t) / DARTS.back;
  for (let i = 0; i < n; i++) {
    const px = Math.round(x0 + i * 4);
    if (i < left) (g.fillStyle = '#a8ec7a'), g.fillRect(px, top, 3, 2);
    else if (i === left) {
      // The next dart back: dim, its lower pixel lit once it is half way, both near the end.
      g.fillStyle = '#3e4a3a';
      g.fillRect(px, top, 3, 2);
      g.fillStyle = '#6a9a52';
      if (back > 0.5) g.fillRect(px, top + 1, 3, 1);
      if (back > 0.85) g.fillRect(px, top, 3, 1);
    } else (g.fillStyle = '#2e382a'), g.fillRect(px, top, 3, 2);
  }
}
