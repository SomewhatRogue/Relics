/**
 * What Wickhold is built of: walls of dressed stone, timber and daub, limewash gone grey; steep slate and split shingle; glazed
 * windows, some lit; planked doors under a lamp and a sign. True sizes (shared/vale/scale.ts). Spots are local to whatever `g.at` set.
 */
import type { Rng } from '../../../../shared/rng';
import { SIZE } from '../../../../shared/vale/scale';
import type { Geo, Ramp, V } from '../geo';
import { face, stones as laid, type Face } from '../places/lowfurrowkit';
import { CHAR, DAUB, LIT, OLDSTONE, PLANK, STONE, THATCH, TIMBER } from '../ramps';

export const LIME: Ramp = [0x27251f, 0x46433a, 0x6b6759, 0x908b78, 0xb3ad95];
export const MADDER: Ramp = [0x241512, 0x40271f, 0x5e3a2d, 0x7a5040, 0x966c55];
export const SLATE: Ramp = [0x14171c, 0x232830, 0x363d47, 0x4f5761, 0x737b7c];
export const SHINGLE: Ramp = [0x17130f, 0x2a231c, 0x41372c, 0x5d5040, 0x7d6e58];
export const MOSS: Ramp = [0x171d12, 0x28321b, 0x3b4725, 0x546030, 0x70763c];
export const LEAD: Ramp = [0x191c20, 0x2b3035, 0x434a50, 0x616a6e, 0x8c9594];
export const GILT: Ramp = [0x4a3212, 0x7a551c, 0xa87c2c, 0xd2a544, 0xf0d078];
export const RED: Ramp = [0x2c0f0e, 0x521a17, 0x7d2620, 0xa53a2c, 0xc65a40];
/** The paler stone corners and arches are dressed in. */
export const STONEWORK: Ramp = STONE;
export const DARK: Ramp = [CHAR[0], CHAR[0], CHAR[0], CHAR[0], CHAR[1]];
export const shade = (q: Ramp): Ramp => [q[0], q[0], q[0], q[1], q[1]];
/** How far a wall is turned from the light, 0 to 1: one facing east, on whatever way its house is turned. */
export function away(g: Geo, P: Face): number { const a = P(0, 0), b = P(0, 0, 1), c = Math.cos(g.turned), s = Math.sin(g.turned); return Math.max(0, (b[0] - a[0]) * c + (b[2] - a[2]) * s); }
const mixed = (a: number, b: number, k: number): number => [16, 8, 0].reduce((v, q) => v | (Math.round(((a >> q) & 255) * (1 - k) + ((b >> q) & 255) * k) << q), 0);
/** A paint for a wall in shade: brought up from black, so it is read as a wall and not a hole. */
export const inShade = (q: Ramp, k = 1): Ramp => (k < 0.3 ? q : [mixed(q[0], q[1], 0.75 * k), mixed(q[1], q[2], 0.45 * k), mixed(q[2], q[3], 0.12 * k), q[3], q[4]]);
/** Stone in courses, as Lowfurrow's builder lays it, a wall in shade a tone up. */
export const stones: typeof laid = (g, P, u0, u1, y0, y1, r, ramp = STONE, big, skip) => laid(g, P, u0, u1, y0, y1, r, inShade(ramp, away(g, P)), big, skip);
export const PAINT: Record<string, Ramp> = { timber: DAUB, lime: LIME, madder: MADDER, stone: OLDSTONE, plank: PLANK };

/** A slope of slabs laid in rows. A, B its ridge left and right as you face it; C, D its eave right and left. `gone`: where they are off. */
export interface Cover { ramp: Ramp; row?: number; wide?: number; moss?: number; gone?: (u: number, k: number) => boolean; /** Open to the sky there, not to a loft. */ open?: boolean }
export function cover(g: Geo, A: V, B: V, C: V, D: V, r: Rng, c: Cover): void {
  const m = (p: V, q: V, k: number): V => [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k, p[2] + (q[2] - p[2]) * k], len = (p: V, q: V) => Math.hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2]);
  const e: V = [C[0] - D[0], C[1] - D[1], C[2] - D[2]], a = m(D, C, 0.5), b = m(A, B, 0.5), s: V = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], n: V = [e[1] * s[2] - e[2] * s[1], e[2] * s[0] - e[0] * s[2], e[0] * s[1] - e[1] * s[0]], l = Math.hypot(...n) || 1;
  const at = (u: number, k: number, o = 0): V => { const p = m(m(A, B, u), m(D, C, u), k); return [p[0] + (n[0] / l) * o, p[1] + (n[1] / l) * o, p[2] + (n[2] / l) * o]; };
  if (!c.gone) g.quad(at(0, 1), at(1, 1), at(1, 0), at(0, 0), shade(c.ramp));
  // (With a hole in it: the sheet under it in pieces, and the dark of the loft seen through where they are off.)
  else for (let i = 0; i < 18; i++) for (let j = 0; j < 9; j++) {
    const cell = (q: number, ramp: Ramp) => g.quad(at(i / 18, (j + 1) / 9, q), at((i + 1) / 18, (j + 1) / 9, q), at((i + 1) / 18, j / 9, q), at(i / 18, j / 9, q), ramp);
    if (!c.gone((i + 0.5) / 18, (j + 0.5) / 9)) cell(0, shade(c.ramp));
    if (!c.open && [0, 1, 2].some((p) => [0, 1, 2].some((q) => c.gone!((i + p / 2) / 18, (j + q / 2) / 9)))) cell(-0.9, DARK);
  }
  const rows = Math.max(2, Math.round(len(a, b) / (c.row ?? 0.74))), top = len(A, B), low = len(D, C), f = r.range(0, 9);
  for (let i = 0; i < rows; i++) {
    const k0 = i / rows, k1 = (i + 0.97) / rows, L = top + (low - top) * k1, w = L / Math.max(1, Math.round(L / (c.wide ?? 0.7)));
    for (let q = -w * (0.25 + 0.5 * (i % 2)); q < L - 0.08; q += w) {
      const u0 = Math.max(0, q / L), u1 = Math.min(1, (q + w * 0.95) / L), z = k1 + r.range(-0.014, 0.016);
      if (u1 - u0 < 0.12 / L || c.gone?.((u0 + u1) / 2, k0)) continue;
      const mossy = c.moss && Math.sin(((u0 + f) * low) / 2.3) + Math.sin(i * 0.9 + u0 * 5 + f) + r.range(-0.4, 0.4) > 2 - c.moss * 2.4;
      g.quad(at(u0, z, 0.1), at(u1, z, 0.1), at(u1, k0, 0.03), at(u0, k0, 0.03), mossy ? MOSS : c.ramp, r.next() < 0.12 ? r.range(-0.24, -0.14) : r.range(-0.07, 0.07));
    }
  }
}
export const TILE = { slate: { ramp: SLATE, moss: 0.16 }, shingle: { ramp: SHINGLE, row: 0.66, wide: 0.5, moss: 0.34 }, lead: { ramp: LEAD, row: 2.2, wide: 0.9 } } as const;

/** A box of a building: its middle, its plan, from what height, its eave and ridge. */
export interface Mass { x: number; z: number; w: number; d: number; foot?: number; eave: number; ridge: number; along: 'x' | 'z'; roof: keyof typeof TILE | 'thatch'; out?: number; gone?: Cover['gone']; open?: boolean; /** Its gables stand up past the roof, coped in stone. */ coped?: boolean }

/** Its roof: eaves over the walls, verges boarded or coped, the ridge capped. The far slope is one dark sheet. */
export function roof(g: Geo, b: Mass, r: Rng): void {
  const W = b.w / 2, D = b.d / 2, { x, z, eave: E, ridge: R } = b, fat = b.roof === 'thatch', out = b.out ?? (fat ? 0.85 : 0.6), y = E - (fat ? 0.55 : 0.42), side = b.coped ? -0.1 : 0.5, cap = fat ? THATCH : b.roof === 'shingle' ? SHINGLE : STONE;
  const lay = (A: V, B: V, C: V, Q: V, gone?: Cover['gone']) => cover(g, A, B, C, Q, r, fat ? { ramp: THATCH, row: 0.8, wide: 0.42, moss: 0.4, gone, open: b.open } : { ...TILE[b.roof as keyof typeof TILE], gone, open: b.open });
  if (b.along === 'x') {
    const X = W + side, sag = 0.14;
    lay([x - X, R, z], [x + X, R - sag, z], [x + X, y, z + D + out], [x - X, y, z + D + out], b.gone);
    g.quad([x + X, y, z - D - out], [x - X, y, z - D - out], [x - X, R, z], [x + X, R - sag, z], shade(TIMBER));
    if (!b.gone) for (let i = 0, n = Math.max(3, Math.round(X * 1.3)); i < n; i++) { const q = x - X + (i / n) * X * 2; g.beam([q, R + 0.06, z + 0.05], [q + (X * 2) / n - 0.06, R + 0.05, z + 0.05], fat ? 0.5 : 0.32, cap, r.range(-0.2, 0)); }
    g.quad([x - X, y, z + D + out], [x + X, y, z + D + out], [x + X, y - 0.02, z + D], [x - X, y - 0.02, z + D], DARK), g.beam([x - X, y - 0.02, z + D + out], [x + X, y - 0.02, z + D + out], fat ? 0.42 : 0.2, fat ? THATCH : TIMBER, -0.12);
    if (!b.coped) for (const s of [-1, 1]) g.beam([x + s * X, y - 0.05, z + D + out], [x + s * X, R - 0.08, z + 0.05], 0.28, TIMBER, 0.06);
  } else {
    const F = z + D + (b.coped ? -0.1 : 0.6), N = z - D - 0.2, X = W + out;
    lay([x, R, N], [x, R, F], [x - X, y, F], [x - X, y, N], b.gone), lay([x, R, F], [x, R, N], [x + X, y, N], [x + X, y, F], b.gone);
    if (!b.coped) g.quad([x, R - 0.12, z + D], [x, R - 0.12, F], [x - X, y - 0.12, F], [x - X, y - 0.12, z + D], DARK), g.quad([x, R - 0.12, F], [x, R - 0.12, z + D], [x + X, y - 0.12, z + D], [x + X, y - 0.12, F], DARK);
    if (!b.coped) for (const s of [-1, 1]) g.beam([x + s * X, y - 0.08, F], [x, R + 0.02, F], fat ? 0.5 : 0.34, fat ? THATCH : PLANK, 0.02);
    if (!b.gone) for (let i = 0, n = Math.max(3, Math.round((F - N) * 0.7)); i < n; i++) g.beam([x, R + 0.06, N + (i / n) * (F - N)], [x, R + 0.06, N + ((i + 0.94) / n) * (F - N)], fat ? 0.45 : 0.3, cap, r.range(-0.2, 0));
  }
  if (b.coped) for (const s of [-1, 1]) for (const q of [-1, 1]) {
    // (Stone copings up both slopes of each gable, stepped, a ball at the head.)
    if (b.along === 'x') g.beam([x + s * W, y - 0.1, z + q * (D + 0.3)], [x + s * W, R + 0.35, z], 0.5, STONE, 0.08); else if (s > 0) g.beam([x + q * (W + 0.3), y - 0.1, z + D], [x, R + 0.35, z + D], 0.5, STONE, 0.08);
  }
}

/** Timber and daub from y0 to y1 between u0 and u1: posts, rails, a brace at each end. `lift`: a side turned from the light brought up from black. */
export function timbered(g: Geo, P: Face, u0: number, u1: number, y0: number, y1: number, r: Rng, paint: Ramp, bays: number, lift = 0, brace = true): void {
  const at = (i: number) => u0 + ((u1 - u0) * i) / bays, q = away(g, P);
  (lift += 0.1 * q), (paint = inShade(paint, q));
  for (let i = 0; i < bays; i++) for (let k = 0; k < 2; k++) { const a = y0 + ((y1 - y0) * k) / 2, b = y0 + ((y1 - y0) * (k + 1)) / 2; g.quad(P(at(i), a), P(at(i + 1), a), P(at(i + 1), b), P(at(i), b), paint, lift + r.range(-0.05, 0.05) - (k ? 0.06 : 0.1)); }
  for (let i = 0; i <= bays; i++) g.beam(P(at(i), y0, 0.05), P(at(i) + r.range(-0.04, 0.04), y1, 0.05), 0.28, TIMBER, r.range(-0.02, 0.1));
  for (const y of [y0 + 0.08, y1 - 0.1]) g.beam(P(u0, y, 0.07), P(u1, y, 0.07), 0.32, TIMBER, 0.05);
  if (brace && bays > 1) g.beam(P(u0 + 0.12, y0 + 0.2, 0.08), P(at(1), y1 - 0.3, 0.08), 0.22, TIMBER, 0.05), g.beam(P(u1 - 0.12, y0 + 0.2, 0.08), P(at(bays - 1), y1 - 0.3, 0.08), 0.22, TIMBER, 0.05);
}
/** The three-cornered top of an end wall. */
export function gable(g: Geo, P: Face, L: number, E: number, R: number, r: Rng, ramp: Ramp, studs = 3, lift = 0): void {
  const y = (u: number) => E + (R - E) * (1 - Math.abs(u - L / 2) / (L / 2)), n = Math.max(6, Math.round(L / 0.8)), q = away(g, P);
  (lift += 0.1 * q), (ramp = inShade(ramp, q));
  for (let i = 0; i < n; i++) { const a = (i / n) * L, b = ((i + 1) / n) * L; g.quad(P(a, E), P(b, E), P(b, y(b)), P(a, y(a)), ramp, lift + r.range(-0.06, 0.03) - 0.03); }
  for (let i = 1; i <= studs; i++) { const u = (i / (studs + 1)) * L; g.beam(P(u, E, 0.05), P(u, y(u) - 0.1, 0.05), 0.25, TIMBER, 0.05); }
  if (studs) g.beam(P(L * 0.25, E + (R - E) * 0.5, 0.07), P(L * 0.75, E + (R - E) * 0.5, 0.07), 0.25, TIMBER, 0.06);
}
/** Squared stones up a corner of a front. */
export function quoins(g: Geo, P: Face, u: number, dir: 1 | -1, y0: number, y1: number, r: Rng, ramp: Ramp = STONE, s = 1): void {
  for (let y = y0, i = 0; y < y1 - 0.2; y += 0.66 * s, i++) { const w = (i % 2 ? 1.05 : 0.62) * s, a = Math.min(u, u + dir * w), b = Math.max(u, u + dir * w); g.quad(P(a, y + 0.03, 0.13), P(b, y + 0.03, 0.13), P(b, y + 0.62 * s, 0.13), P(a, y + 0.62 * s, 0.13), ramp, r.range(-0.04, 0.12)); }
}

/** A glazed window in its frame: `how` it stands. A lit one is bright; a boarded one is nailed over. */
export type Pane = 'lit' | 'dark' | 'shut' | 'boarded';
export function window(g: Geo, P: Face, u: number, y: number, w: number, h: number, r: Rng, how: Pane, trim: Ramp = TIMBER, bars = 1): void {
  const l = w / 2, glass: Ramp = how === 'lit' ? LIT : DARK;
  g.quad(P(u - l, y, 0.06), P(u + l, y, 0.06), P(u + l, y + h, 0.06), P(u - l, y + h, 0.06), glass);
  if (how === 'lit' || how === 'dark') { for (let i = 1; i <= bars; i++) { const x = u - l + (w * i) / (bars + 1); g.quad(P(x - 0.05, y, 0.1), P(x + 0.05, y, 0.1), P(x + 0.05, y + h, 0.1), P(x - 0.05, y + h, 0.1), TIMBER, -0.1); } for (const q of h > 1.7 ? [0.36, 0.7] : [0.55]) g.quad(P(u - l, y + h * q - 0.05, 0.1), P(u + l, y + h * q - 0.05, 0.1), P(u + l, y + h * q + 0.05, 0.1), P(u - l, y + h * q + 0.05, 0.1), TIMBER, -0.1); if (how === 'dark') g.quad(P(u - l * 0.7, y + h * 0.62, 0.075), P(u - l * 0.1, y + h * 0.62, 0.075), P(u + l * 0.2, y + h * 0.95, 0.075), P(u - l * 0.4, y + h * 0.95, 0.075), SLATE, -0.1); }
  if (how === 'shut') for (let i = 0; i < 4; i++) g.quad(P(u - l + (i * w) / 4 + 0.02, y, 0.12), P(u - l + ((i + 1) * w) / 4 - 0.02, y, 0.12), P(u - l + ((i + 1) * w) / 4 - 0.02, y + h, 0.12), P(u - l + (i * w) / 4 + 0.02, y + h, 0.12), PLANK, r.range(-0.18, 0));
  if (how === 'boarded') for (let i = 0; i < 3; i++) { const q = y + ((i + 0.5) / 3) * h, t = r.range(-0.22, 0.22); g.beam(P(u - l - 0.25, q - t, 0.2), P(u + l + 0.25, q + t, 0.22), 0.3, PLANK, r.range(-0.04, 0.12), 0.2); }
  for (const s of [-1, 1]) g.quad(P(u + s * l - 0.1 - (s < 0 ? 0.08 : 0), y - 0.06, 0.14), P(u + s * l + 0.1 + (s > 0 ? 0.08 : 0), y - 0.06, 0.14), P(u + s * l + 0.1 + (s > 0 ? 0.08 : 0), y + h + 0.06, 0.14), P(u + s * l - 0.1 - (s < 0 ? 0.08 : 0), y + h + 0.06, 0.14), trim, 0.06);
  g.beam(P(u - l - 0.25, y - 0.1, 0.18), P(u + l + 0.25, y - 0.1, 0.18), 0.22, trim, 0.1), g.beam(P(u - l - 0.18, y + h + 0.08, 0.14), P(u + l + 0.18, y + h + 0.08, 0.14), 0.2, trim, 0.08);
}
/** Shutters thrown back either side of a window. */
export function leaves(g: Geo, P: Face, u: number, y: number, w: number, h: number, r: Rng, ramp: Ramp = PLANK): void {
  for (const s of [-1, 1]) { const a = u + s * (w / 2 + 0.16), b = a + s * w * 0.42; g.quad(P(Math.min(a, b), y, 0.12), P(Math.max(a, b), y, 0.12), P(Math.max(a, b), y + h, 0.12), P(Math.min(a, b), y + h, 0.12), ramp, r.range(-0.14, 0)); }
}

/** A planked door in its frame, iron straps, a worn step. `w` wide, `h` high. `open`: black inside. */
export function door(g: Geo, P: Face, u: number, r: Rng, w = 1.8, h: number = SIZE.door, more: { trim?: Ramp; open?: boolean; ramp?: Ramp; step?: number } = {}): void {
  const n = Math.max(3, Math.round(w / 0.45)), l = w / 2, trim = more.trim ?? TIMBER;
  g.quad(P(u - l, 0, 0.05), P(u + l, 0, 0.05), P(u + l, h, 0.05), P(u - l, h, 0.05), DARK);
  if (!more.open) { for (let i = 0; i < n; i++) g.quad(P(u - l + (i * w) / n + 0.02, 0.08, 0.1), P(u - l + ((i + 1) * w) / n - 0.02, 0.08, 0.1), P(u - l + ((i + 1) * w) / n - 0.02, h, 0.1), P(u - l + (i * w) / n + 0.02, h, 0.1), more.ramp ?? PLANK, r.range(-0.2, -0.04)); for (const y of [0.6, h - 0.7]) g.beam(P(u - l + 0.08, y, 0.14), P(u + l - 0.2, y, 0.14), 0.12, CHAR, 0.2); }
  for (const s of [-1, 1]) g.beam(P(u + s * (l + 0.12), 0, 0.12), P(u + s * (l + 0.12), h + 0.1, 0.12), 0.3, trim, 0.06);
  g.beam(P(u - l - 0.35, h + 0.15, 0.15), P(u + l + 0.35, h + 0.15, 0.15), 0.34, trim, 0.1);
  const s = more.step ?? 0.8; if (s) for (const [a, y] of [[l + 0.4, 0.16]] as const) g.quad(P(u - a, y, 0), P(u - a, y, s), P(u + a, y, s), P(u + a, y, 0), OLDSTONE, 0, 0.7), g.quad(P(u - a, 0, s), P(u + a, 0, s), P(u + a, y, s), P(u - a, y, s), OLDSTONE, -0.08);
}

/** A stone chimney: a stack from y0 up, its cap, its pots. */
export function chimney(g: Geo, x: number, z: number, y0: number, y1: number, r: Rng, w = 1.3, ramp: Ramp = STONE, pots = 1): void {
  const l = w / 2, f = z + 0.5, n = z - 0.5;
  for (const [a, b] of [[[x - l, f], [x + l, f]], [[x - l, n], [x - l, f]], [[x + l, f], [x + l, n]]] as const) { const q = face(a, b); stones(g, q.P, 0, q.L, y0, y1, r, ramp, 0.72); }
  g.box(x, y1, z, w + 0.3, 0.22, 1.3, OLDSTONE);
  for (let i = 0; i < pots; i++) g.limb([[x + (i - (pots - 1) / 2) * 0.55, y1 + 0.2, z], [x + (i - (pots - 1) / 2) * 0.55, y1 + 0.85, z]], [0.2, 0.16], MADDER, 6, () => 0.05);
}

/** A lamp on an iron arm: its cage and its flame's glass (always painted lit; the light itself is lamps.ts's). */
export function lamp(g: Geo, P: Face, u: number, y: number, out = 0.8): void {
  g.beam(P(u, y + 0.62, 0), P(u, y + 0.62, out), 0.09, CHAR, 0.2), g.beam(P(u, y + 0.15, 0), P(u, y + 0.58, out * 0.7), 0.07, CHAR, 0.2);
  const [cx, cy, cz] = P(u, y, out);
  cage(g, cx, cy, cz, 1);
}
export function cage(g: Geo, x: number, y: number, z: number, s = 1): void {
  g.limb([[x, y, z], [x, y + 0.42 * s, z]], [0.15 * s, 0.19 * s], LIT, 4, () => 0, 0.78);
  g.limb([[x, y - 0.07 * s, z], [x, y, z]], [0.2 * s, 0.2 * s], CHAR, 4, () => 0.2, 0.78), g.limb([[x, y + 0.42 * s, z], [x, y + 0.62 * s, z]], [0.27 * s, 0.05 * s], CHAR, 4, () => 0.24, 0.78);
}
/** A board hung out over a door on an iron arm, turned to the street, what the house is drawn on it in flat shapes. */
export function sign(g: Geo, P: Face, u: number, y: number, draw: (q: (x: number, y: number) => V, g: Geo) => void, out = 1.5, ramp: Ramp = TIMBER): void {
  g.beam(P(u, y + 1.75, 0), P(u, y + 1.75, out + 0.7), 0.13, CHAR, 0.2), g.beam(P(u, y + 1.1, 0), P(u, y + 1.7, out * 0.6), 0.09, CHAR, 0.2);
  // (It hangs square to the street, so it is seen from the street: the camera looks north, and so does its face, back to front the same.)
  const [cx, , cz] = P(u, y, out), at = (x: number, q: number): V => [cx + x, y + q, cz];
  for (const s of [-0.5, 0.5]) g.beam([cx + s, y + 1.4, cz], [cx + s, y + 1.75, cz], 0.05, CHAR, 0.2);
  g.box(cx, y, cz - 0.05, 1.5, 1.4, 0.14, ramp, 0.02), g.quad(at(-0.64, 0.1), at(0.64, 0.1), at(0.64, 1.3), at(-0.64, 1.3), shade(PLANK), 0.1);
  // (Each shape a little before the last: on one plane they fought, and a red cross came out as stripes.)
  let n = 0;
  draw((a, b) => [cx + a, y + 0.7 + b, cz + 0.06 + Math.floor(n++ / 4) * 0.03], g);
}
/** Flat shapes for signs: a box of colour, and a many-sided spot. */
export const patch = (g: Geo, q: (x: number, y: number) => V, x0: number, y0: number, x1: number, y1: number, ramp: Ramp, v = 0.8): void => g.quad(q(x0, y0), q(x1, y0), q(x1, y1), q(x0, y1), ramp, 0, v);
export const spot = (g: Geo, q: (x: number, y: number) => V, x: number, y: number, rad: number, ramp: Ramp, v = 0.8, n = 8): void => { for (let i = 0; i < n; i++) { const a = (i / n) * 6.2832, b = ((i + 1) / n) * 6.2832; g.tri(q(x, y), q(x + Math.cos(a) * rad, y + Math.sin(a) * rad), q(x + Math.cos(b) * rad, y + Math.sin(b) * rad), ramp, 0, v); } };
export { face, type Face };
