/**
 * The end card of the forge on the beat (docs/design/forge-on-the-beat.md): the finished piece drawn cold,
 * a mark under each part where it was struck in the mark's colour, and each part's name with how it came
 * out (clean, fair or cold; shared/forgebeat.ts partMark). Shown before the upgrade card (anvilmode.ts).
 */
import { partMark, type ForgeState } from '../shared/forgebeat';
import { ANVILW, BEATW } from './pastimewords';
import { dot } from './pastimecanvas';
import { STEEL } from './swordart';
import { drawPiece, pieceX, shapeOf } from './forgeart';
import { MARK_COL } from './beatview';

const W = 100, H = 34, X = 8, Y = 15;
const WORD = { clean: ANVILW.clean, fair: ANVILW.fair, cold: ANVILW.cold };

/** The picture as a data URL (blank where there is no canvas, as in tests). */
function picture(s: ForgeState): string {
  const c = typeof document === 'undefined' ? null : document.createElement('canvas'), g = c?.getContext('2d');
  if (!c || !g) return '';
  c.width = W, c.height = H;
  dot(g, 0, 0, W, H, '#14121a');
  const shape = shapeOf(s);
  drawPiece(s.family, g, X, Y, shape, STEEL);
  s.parts.forEach((_, i) => {
    if (i === s.quench) return;
    const x = pieceX(s, X, shape, i, 0, 1);
    dot(g, x - 2 + (i % 2), H - 4 - (i % 2) * 3, 3, 3, MARK_COL[partMark(s, i)]);
  });
  return c.toDataURL();
}

export function forgeCard(s: ForgeState): string {
  const src = picture(s), rows = s.parts.map((id, i) => {
    const m = partMark(s, i);
    return `<span style="white-space:nowrap">${BEATW.parts[id]} <b style="color:${MARK_COL[m]}">${WORD[m]}</b></span>`;
  });
  return (src ? `<p><img src="${src}" alt="" style="width:100%;image-rendering:pixelated;border-radius:4px"></p>` : '') + `<p class="dim">${rows.join(' · ')}</p>`;
}
