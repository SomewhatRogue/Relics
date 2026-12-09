/**
 * An old watchtower's stump the tile way (docs/design/tile-redraw.md, "Making a new asset"; a find on the land,
 * shared/finds.ts `rise`): square, grey stone in coursed blocks, its top broken off in a jagged line, a timber stair
 * climbing its face from the right to a dark door high up, moss at its foot. Four shades of stone, lit from the upper
 * left, a dark outline, no noise. Cosmetic only: the block is the room's.
 */
import type { Block } from '../shared/arena';
import type { Cut } from './three/propcards';
import { KX } from './tilekit';
import { Grid } from './tiletrees';

const COLS = ['#0c0d10', '#2c2e33', '#44474e', '#5e626a', '#767a82', '#22242a', '#3a2a1a', '#6a4c2c', '#3b4a2a', '#07080a'];
const OUT = 0, DARK = 1, MID = 2, LIGHT = 3, TOP = 4, MORTAR = 5, WOOD_D = 6, WOOD = 7, MOSS = 8, HOLE = 9;

export function watchCut(b: Block): Cut {
  const W = Math.max(28, Math.round(b.w * KX)), F = 44, D = Math.round(b.h * 8), M = 5;
  const G = new Grid(W + M * 2, F + D + 10), base = G.h - 3, x0 = M, x1 = M + W - 1, face = base - F;
  // The broken top: a jagged line, highest at the back left.
  const brk = (x: number) => Math.round(5 * Math.abs(Math.sin(x * 0.55)) + ((x - x0) / W) * 6);
  // The top face (the stump's broken floor), seen from above.
  for (let x = x0; x <= x1; x++) for (let y = face - D + brk(x); y < face; y++) G.set(x, y, y < face - D + brk(x) + 2 ? LIGHT : TOP);
  // The front face in courses of stone: lit at the left, shaded at the right, a mortar line every 6 rows, joints staggered.
  for (let x = x0; x <= x1; x++) for (let y = face; y <= base; y++) {
    const t = (x - x0) / W, row = Math.floor((y - face) / 6), course = (y - face) % 6 === 5;
    const joint = (x - x0 + (row % 2 ? 5 : 0)) % 10 === 0;
    G.set(x, y, course || joint ? MORTAR : t < 0.2 ? LIGHT : t > 0.8 ? DARK : MID);
  }
  // A door high on the face, dark, the stair reaching it.
  const dx = x0 + Math.round(W * 0.28), dy = face + 6;
  for (let x = dx; x < dx + 6; x++) for (let y = dy; y < dy + 9; y++) if (!(y === dy && (x === dx || x === dx + 5))) G.set(x, y, HOLE);
  // The stair: timber treads climbing from the ground at the right up to the door's sill.
  const steps = 7, sx = x1 - 2, sy = base - 1;
  for (let i = 0; i < steps; i++) {
    const tx = Math.round(sx - ((sx - (dx + 6)) * i) / (steps - 1)), ty = Math.round(sy - ((sy - (dy + 9)) * i) / (steps - 1));
    for (let x = tx - 4; x <= tx; x++) G.set(x, ty, WOOD), G.set(x, ty + 1, WOOD_D);
    G.set(tx, ty + 2, WOOD_D), G.set(tx, ty + 3, WOOD_D);
  }
  // Moss at the foot, heavier on the shaded side, and a few fallen stones before it.
  for (let x = x0; x <= x1; x++) {
    const h = ((x * 7) % 5 === 0 ? 3 : 1) + ((x - x0) / W > 0.6 ? 1 : 0);
    for (let y = base - h + 1; y <= base; y++) G.set(x, y, MOSS);
  }
  for (const [ox, w] of [[-4, 3], [W + 1, 2]] as const) for (let x = x0 + ox; x < x0 + ox + w; x++) G.set(x, base, MID), G.set(x, base - 1, LIGHT);
  G.outline(OUT);
  return G.cut(COLS, Math.round(M + W / 2), base);
}
