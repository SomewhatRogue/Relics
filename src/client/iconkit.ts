/**
 * The pack icons' 24 by 24 helpers (Kyle, 2026-11-28: "SUPER simplistic" next to Riteborn's): a Grid to paint on
 * (every helper goes through one `px`, so a weapon's tier tint, weaponlook.ts, still recolours it by role), shaded
 * shapes, the tier's metalwork and the seeded variety. Light from the upper left, three to five shades a material,
 * the dark outline put round the whole by `drawIcon`. Same family as chestart.ts.
 */
import { TIERS } from '../shared/gear';
import type { Item, Tier } from '../shared/loot';

export type Px = (x: number, y: number, c: string) => void;
/** A painter on the 24 grid. `o` is the tier's metalwork and the item's small variety (armour; weapons ignore it). */
export type Paint24 = (g: Grid, o: Look) => void;

export interface Grid {
  px: Px;
  line(x0: number, y0: number, x1: number, y1: number, c: string): void;
  rect(x: number, y: number, w: number, h: number, c: string): void;
  /** ASCII rows: each character a colour in `pal`, '.' nothing; top left at (x0, y0). */
  spr(x0: number, y0: number, rows: string[], pal: Record<string, string>): void;
  /** Rows of [x0, x1] spans from y0, coloured by `col(x, y, x0, x1)` (null leaves it). */
  rows(y0: number, spans: number[][], col: (x: number, y: number, x0: number, x1: number) => string | null): void;
  /** A shaded ball, lit from the upper left, `ramp` dark to light. */
  disc(cx: number, cy: number, r: number, ramp: string[]): void;
  /** A bar along the "/" diagonal: `a` runs lower left (0) to upper right (23), `q` across it (negative is the lit side). */
  bar(a0: number, a1: number, q0: number, q1: number, col: (a: number, q: number) => string | null): void;
}

export function gridOf(px: Px): Grid {
  const g: Grid = {
    px,
    line(x0, y0, x1, y1, c) {
      const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
      for (let i = 0; i <= n; i++) px(Math.round(x0 + ((x1 - x0) * i) / n), Math.round(y0 + ((y1 - y0) * i) / n), c);
    },
    rect(x, y, w, h, c) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c); },
    spr(x0, y0, rows, pal) { rows.forEach((r, j) => [...r].forEach((ch, i) => { if (ch !== '.' && ch !== ' ' && pal[ch]) px(x0 + i, y0 + j, pal[ch]); })); },
    rows(y0, spans, col) {
      spans.forEach((s, j) => { for (let k = 0; k < s.length; k += 2) for (let x = s[k]; x <= s[k + 1]; x++) { const c = col(x, y0 + j, s[k], s[k + 1]); if (c) px(x, y0 + j, c); } });
    },
    disc(cx, cy, r, ramp) {
      for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
        const dx = x - cx, dy = y - cy;
        if (dx * dx + dy * dy > r * r + 0.3) continue;
        const t = Math.max(0, Math.min(0.999, 0.5 - (dx + dy) / (r * 2.6)));
        px(x, y, ramp[Math.floor(t * ramp.length)]);
      }
    },
    bar(a0, a1, q0, q1, col) {
      for (let y = 0; y < 24; y++) for (let x = 0; x < 24; x++) {
        const a = (x - y + 23) / 2, q = x + y - 23;
        if (a < a0 || a > a1 || q < q0 || q > q1) continue;
        const c = col(a, q);
        if (c) px(x, y, c);
      }
    },
  };
  return g;
}

/** Shade an array of colours by a 0 (dark) to 1 (light) value. */
export const shade = (ramp: string[], t: number) => ramp[Math.max(0, Math.min(ramp.length - 1, Math.floor(t * ramp.length)))];
/** Left to right across a span: the lit edge, the body, the shade (ramp is dark to light, 4 shades). */
export const across = (ramp: string[]) => (x: number, _y: number, x0: number, x1: number) => {
  const f = x1 === x0 ? 0.3 : (x - x0) / (x1 - x0);
  return f < 0.14 ? ramp[3] : f < 0.5 ? ramp[2] : f < 0.84 ? ramp[1] : ramp[0];
};

export const STEEL = ['#3a4050', '#6a7280', '#9aa4ae', '#e0e6ee'];
export const LEATHER = ['#3a2412', '#5e3c1e', '#8a5a30', '#b07e48'];
export const CLOTH = ['#3a3f2a', '#586038', '#7a8450', '#a0aa6c'];
const IRON = ['#25232b', '#45434e', '#6a6876', '#9a98a6'];
const GOLD = ['#5a3a10', '#9a6a1e', '#d4a537', '#ffe08a'];
const BLACK = ['#0e0c10', '#1e1a22', '#33303a', '#585260'];
export const GEMS: string[][] = [['#6a1420', '#b82e3c', '#f0707a'], ['#143a6a', '#2e6cc0', '#80b8ff'], ['#14502a', '#2ea85a', '#80f0a8'], ['#7a4a0a', '#d8962a', '#ffd870'], ['#4a1a6a', '#8a46c8', '#d0a0ff'], ['#0e5a60', '#2eb4b8', '#90f4f0']];

/** What a piece of metalwork is made of, by tier and what the piece's own variety is. */
export interface Look {
  tier: Tier;
  /** The body metal (mail, plate, caps), dark to light; black iron on a hungry piece. */
  metal: string[];
  /** The trim (rims, buckles, rivets): iron, gold on touched and turning, black on hungry. */
  trim: string[];
  /** The tier's own colour on the trim (forged and pre-war), else null. */
  accent: string | null;
  /** Hungry's red veins, else null. */
  vein: string | null;
  /** The seeded details. */
  gem: string[];
  studs: boolean;
  crest: boolean;
  strap: boolean;
}

export function lookOf(tier: Tier, seed = 0): Look {
  const hungry = tier === 'hungry', gold = tier === 'touched' || tier === 'turning', col = TIERS[tier].col;
  return {
    tier, metal: hungry ? BLACK : STEEL, trim: hungry ? BLACK : gold ? GOLD : IRON,
    accent: tier === 'forged' || tier === 'tolmouth' ? col : null, vein: hungry ? '#e0302a' : null,
    gem: GEMS[(seed & 7) % GEMS.length], studs: !!(seed & 8), crest: !!(seed & 16), strap: !!(seed & 32),
  };
}

/** A small number from an item's modifiers (ids and values): the same piece is always drawn the same, two differ. 0 means none. */
export function seedOf(it: Pick<Item, 'mods'>): number {
  const s = (it.mods ?? []).map((m) => m.id + ':' + m.v).join(',');
  if (!s) return 0;
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return ((h >>> 0) % 63) + 1;
}

const made = new Map<string, string>();
/**
 * Paint to a data URL: a 24 grid with a dark outline ring round whatever was painted (so 26 wide). `k` is the
 * size of one painted pixel: 2 puts a 12 grid painter (the named art) onto the 24 grid, nearest neighbour.
 * `wrap` can change the pixel function (the weapon tint).
 */
export function drawIcon(key: string, paint: Paint24, look: Look, k = 1, wrap?: (px: Px) => Px): string {
  if (made.has(key)) return made.get(key)!;
  if (typeof document === 'undefined') return '';
  const N = 24 + 2, c = document.createElement('canvas');
  c.width = c.height = N;
  const ctx = c.getContext('2d');
  if (!ctx) return '';
  const raw: Px = (x, y, col) => { if (x >= 0 && y >= 0 && x * k < 24 && y * k < 24) { ctx.fillStyle = col; ctx.fillRect(x * k + 1, y * k + 1, k, k); } };
  paint(gridOf(wrap ? wrap(raw) : raw), look);
  const d = ctx.getImageData(0, 0, N, N).data, solid = (x: number, y: number) => x >= 0 && y >= 0 && x < N && y < N && d[(y * N + x) * 4 + 3] > 0;
  ctx.fillStyle = '#14121a';
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (!solid(x, y) && (solid(x - 1, y) || solid(x + 1, y) || solid(x, y - 1) || solid(x, y + 1))) ctx.fillRect(x, y, 1, 1);
  const url = c.toDataURL();
  made.set(key, url);
  return url;
}
