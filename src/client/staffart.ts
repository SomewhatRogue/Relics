/**
 * A staff's or a wand's head on the anvil (staff, wand, censer; docs/design/forge-on-the-beat.md), drawn by
 * code the tile way like swordart.ts. The ferrule is drawn out into a banded sleeve, the cage bent open at
 * its end, the cage's claws turned in one by one, then the stone set in them: the stone keeps its own
 * colours while the iron glows.
 */
import { dot } from './pastimecanvas';
import type { BladeShape, Shades } from './swordart';

const SHORT = 22, LONG = 52, CLAWS = 6, RX = 6;
/** The collar's shades, plain steel: outline, shadow, body, light. A staff's head holds no stone (story bible: the
 *  Mage's focus is wood or steel, nothing set in it, nothing shard-stuff; the lore keeper, 2026-12-08). */
const GEM = ['#16181c', '#4a5058', '#7a828c', '#c8ced6'];
const sleeve = (s: BladeShape) => Math.round(SHORT + (LONG - SHORT) * s.draw);
/** The cage's middle and half-height as bent so far. */
const cage = (x: number, s: BladeShape) => ({ cx: x + sleeve(s) + RX, ry: 1 + Math.round(s.shape * 3) * 2 });
const clawAt = (cx: number, ry: number, k: number) => {
  const a = Math.PI * (0.25 + (k / (CLAWS - 1)) * 1.5);
  return { px: cx + Math.round(Math.cos(a + Math.PI) * RX), py: Math.round(Math.sin(a + Math.PI) * ry) };
};

export function drawStaffHead(g: CanvasRenderingContext2D, x: number, y: number, s: BladeShape, [ol, sh, bd, hi]: Shades): void {
  const len = sleeve(s), bent = Math.round(s.shape * 3), claws = Math.round(s.edge * CLAWS), stone = Math.round(s.point * 3);
  for (let c = 0; c < len; c++) {
    const cx = x + c, band = c % 7 === 6;
    dot(g, cx, y - 3, 1, 1, ol), dot(g, cx, y + 3, 1, 1, ol);
    dot(g, cx, y - 2, 1, 1, band ? ol : hi), dot(g, cx, y - 1, 1, 3, band ? sh : bd), dot(g, cx, y + 2, 1, 1, sh);
  }
  dot(g, x - 1, y - 2, 1, 5, ol);
  const { cx, ry } = cage(x, s);
  if (bent) {
    // The cage: bars sprung from the sleeve's end and bent round to meet again past it.
    for (let i = 0; i <= 24; i++) {
      const a = (i / 24) * Math.PI * 2, px = cx + Math.round(Math.cos(a) * RX), py = y + Math.round(Math.sin(a) * ry);
      dot(g, px - 1, py - 1, 3, 3, ol);
    }
    for (let i = 0; i <= 24; i++) {
      const a = (i / 24) * Math.PI * 2, px = cx + Math.round(Math.cos(a) * RX), py = y + Math.round(Math.sin(a) * ry);
      dot(g, px, py, 1, 1, Math.sin(a) < 0 ? (Math.cos(a) < 0.3 ? hi : bd) : sh);
    }
    dot(g, cx - 1, y - ry - 2, 3, 1, ol);
  } else dot(g, x + len, y - 3, 1, 7, ol);
  for (let k = 0; k < claws; k++) {
    const { px, py } = clawAt(cx, ry, k), ix = px + Math.sign(cx - px), iy = y + py - Math.sign(py);
    dot(g, ix, iy, 1, 1, hi), dot(g, ix + Math.sign(cx - px), iy, 1, 1, ol);
  }
  if (stone && bent) {
    const r = Math.min(stone, Math.max(1, ry - 1));
    for (let j = -r; j <= r; j++) {
      const w = Math.round(Math.sqrt(r * r - j * j + 0.5));
      dot(g, cx - w - 1, y + j, 2 * w + 3, 1, GEM[0]), dot(g, cx - w, y + j, 2 * w + 1, 1, j < 0 ? GEM[2] : GEM[1]);
    }
    dot(g, cx - r, y - r - 1, 2 * r + 1, 1, GEM[0]), dot(g, cx - r, y + r + 1, 2 * r + 1, 1, GEM[0]);
    dot(g, cx - Math.max(0, r - 1), y - Math.max(0, r - 1), 1, 1, GEM[3]);
  }
}

export function staffBlowX(x: number, s: BladeShape, kind: string, i: number, n: number): number {
  const len = sleeve(s), k = n > 1 ? i / (n - 1) : 0.5, { cx, ry } = cage(x, s);
  if (kind === 'shape') return cx + (i % 2 ? -RX : RX);
  if (kind === 'edge') return clawAt(cx, ry, i % CLAWS).px;
  if (kind === 'point') return cx;
  if (kind === 'quench') return x + Math.round(len / 2);
  return x + 3 + Math.round(k * (len - 6));
}
