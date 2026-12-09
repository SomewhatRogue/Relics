/**
 * The Haulier's ore cart the tile way (docs/design/tile-redraw.md, "Making a new asset"): an iron-banded wooden tub on
 * four iron wheels, heaped with dark ore flecked with copper rust. Seen from the side (rolling across the screen) or
 * from its end (rolling up or down it). Three to five shades a material, lit from the upper left, a dark outline, no
 * noise. Cosmetic only: the cart is the room's (sim/haulcarts.ts).
 */
import type { Cut } from './three/propcards';
import { Grid } from './tiletrees';

const COLS = ['#0b0a0c', '#22212a', '#3a3844', '#5a5866', '#7c7886', '#2a1c12', '#47321f', '#664a2c', '#17151b', '#2e2c34', '#4a4852', '#6a6874', '#6a3c22', '#a4643a'];
const OUT = 0, IRON_D = 1, IRON = 2, IRON_L = 3, RIVET = 4, WOOD_D = 5, WOOD = 6, WOOD_L = 7, PIT = 8, ORE_D = 9, ORE = 10, ORE_L = 11, RUST = 12, RUST_L = 13;

/** A heap of ore over the tub's mouth from x0 to x1, its rim at row `rim`, rising `up` rows in the middle. */
function heap(G: Grid, x0: number, x1: number, rim: number, up: number): void {
  const mid = (x0 + x1) / 2, half = (x1 - x0) / 2;
  for (let x = x0; x <= x1; x++) {
    const k = 1 - ((x - mid) / half) ** 2, top = rim - Math.round(up * Math.max(0, k)) - ((x * 5) % 3 === 0 ? 1 : 0);
    for (let y = top; y <= rim; y++) G.set(x, y, PIT);
  }
  // Lumps: each lit on its upper left, dark on its lower right, a rust fleck now and then.
  const lumps = [[0.12, 1], [0.3, 2], [0.5, 3], [0.7, 2], [0.88, 1], [0.22, 0], [0.42, 1], [0.62, 1], [0.8, 0]];
  lumps.forEach(([u, lift], i) => {
    const cx = Math.round(x0 + u * (x1 - x0)), cy = rim - lift - 1, r = i % 3 === 1 ? 2 : 1;
    for (let dy = -r; dy <= r; dy++) for (let dx = -r - 1; dx <= r; dx++) {
      if (Math.abs(dx + 0.5) + Math.abs(dy) > r + 1) continue;
      const lit = dx + dy < -r ? ORE_L : dx + dy > 0 ? ORE_D : ORE;
      G.set(cx + dx, cy + dy, i % 4 === 2 && dx === 0 && dy === 0 ? RUST_L : i % 4 === 2 && dx + dy > 0 ? RUST : lit);
    }
  });
}

/** An iron wheel of radius r at (cx, cy): the rim lit on its upper left, four spokes, the hub. */
function wheel(G: Grid, cx: number, cy: number, r: number): void {
  for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) {
    const d = Math.hypot(x, y);
    if (d > r + 0.3) continue;
    G.set(cx + x, cy + y, d > r - 1.2 ? (x + y < -1 ? IRON_L : x + y > 1 ? IRON_D : IRON) : PIT);
  }
  for (let i = -r + 1; i < r; i++) G.set(cx + i, cy, IRON_D), G.set(cx, cy + i, IRON_D);
  G.set(cx, cy, RIVET), G.set(cx - 1, cy - 1, IRON_L);
}

/** Side on: the tub wider at its mouth, three boards a face, iron bands at its ends and middle, two wheels showing. */
export function oreCartSide(): Cut {
  const W = 30, H = 25, G = new Grid(W, H), rim = 8, foot = 17;
  heap(G, 3, 26, rim - 1, 5);
  // The mouth's far lip, then the tub's front face, sloping in toward its foot.
  for (let x = 3; x <= 26; x++) G.set(x, rim - 1, x < 12 ? IRON_L : IRON);
  for (let y = rim; y <= foot; y++) {
    const inset = Math.floor((y - rim) / 4), l = 2 + inset, r = 27 - inset, row = Math.floor((y - rim) / 3), seam = (y - rim) % 3 === 2;
    for (let x = l; x <= r; x++) G.set(x, y, seam ? WOOD_D : row === 0 ? (x < 14 ? WOOD_L : WOOD) : x - l < 2 ? WOOD : x > r - 2 ? WOOD_D : row === 1 ? WOOD : WOOD_D);
    for (const bx of [l, l + 1, 14, 15, r - 1, r]) G.set(bx, y, bx === l || bx === 14 ? IRON_L : bx === r ? IRON_D : IRON);
  }
  for (let x = 2; x <= 27; x++) G.set(x, rim, x < 14 ? IRON_L : IRON);
  for (const [x, y] of [[3, rim + 2], [3, foot - 2], [14, rim + 2], [14, foot - 2], [25, rim + 2], [25, foot - 2]]) G.set(x, y, RIVET);
  // The underframe and the axles, then the near wheels.
  for (let x = 5; x <= 24; x++) G.set(x, foot + 1, IRON_D);
  wheel(G, 8, foot + 3, 4), wheel(G, 21, foot + 3, 4);
  G.outline(OUT);
  return G.cut(COLS, 15, H - 1);
}

/** End on: the tub's end, the wheels seen edge on at its feet, the heap over it. */
export function oreCartEnd(): Cut {
  const W = 22, H = 25, G = new Grid(W, H), rim = 8, foot = 18;
  heap(G, 3, 18, rim - 1, 5);
  for (let x = 3; x <= 18; x++) G.set(x, rim - 1, x < 9 ? IRON_L : IRON);
  for (let y = rim; y <= foot; y++) {
    const inset = Math.floor((y - rim) / 4), l = 2 + inset, r = 19 - inset, seam = (y - rim) % 3 === 2;
    for (let x = l; x <= r; x++) G.set(x, y, seam ? WOOD_D : y < rim + 3 ? (x < 10 ? WOOD_L : WOOD) : x > r - 2 ? WOOD_D : WOOD);
    for (const bx of [l, r]) G.set(bx, y, bx === l ? IRON_L : IRON_D);
    G.set(10, y, IRON), G.set(11, y, IRON_D);
  }
  for (let x = 2; x <= 19; x++) G.set(x, rim, x < 10 ? IRON_L : IRON);
  G.set(10, rim + 2, RIVET), G.set(10, foot - 2, RIVET);
  // The wheels, edge on: a tall dark tyre under each side, lit on its left.
  for (const wx of [3, 17]) for (let y = foot - 2; y <= foot + 6; y++) {
    const cap = y === foot - 2 || y === foot + 6;
    G.set(wx, y, cap ? IRON_D : IRON_L), G.set(wx + 1, y, cap ? IRON_D : IRON), G.set(wx + 2, y, IRON_D);
  }
  for (let x = 6; x <= 16; x++) G.set(x, foot + 2, IRON_D);
  G.outline(OUT);
  return G.cut(COLS, 11, H - 1);
}
