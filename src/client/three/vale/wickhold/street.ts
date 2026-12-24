/** What stands about Wickhold's streets: the stalls and boards, lamp posts, the smith's anvil, washing lines, carts, barrels, graves. Each a maker of its own kind (shared/vale/wickhold/things.ts says where). */
import { Rng } from '../../../../shared/rng';
import type { Thing } from '../../../../shared/vale/things';
import type { Geo, Ramp, V } from '../geo';
import { cart as cartOf } from '../build';
import { IRON, LINEN, ROPE, WATER, WICKER, basket, heap, knob, litter, wheel } from './bits';
import { CHAR, HAY, OLDSTONE, PLANK, STONE, TIMBER } from '../ramps';
import { GILT, LIME, MADDER, RED, SHINGLE, cage, cover, face } from './kit';

const start = (g: Geo, o: Thing, turn = 0): Rng => (g.at(o.x, 0, o.y, o.t ?? turn), new Rng(17 + (o.seed ?? 1) * 31));

/** A lamp post: an oak post on a stone, an iron arm, the cage hung out over the way. */
export function post(g: Geo, o: Thing): void {
  start(g, o);
  g.box(0, -0.1, 0, 0.62, 0.45, 0.62, STONE, 0.04), g.beam([0, 0.3, 0], [0, 4, 0], 0.24, TIMBER, 0.08), g.beam([0, 3.85, 0], [0.75, 3.95, 0.1], 0.13, CHAR, 0.22), g.beam([0, 3.2, 0], [0.45, 3.85, 0.05], 0.09, CHAR, 0.22), g.beam([0.66, 3.9, 0.1], [0.66, 3.66, 0.1], 0.06, CHAR, 0.2), cage(g, 0.66, 3.05, 0.1, 1.05);
}
/** One the assault pulled down: broken off at the knee, its cage in the road. */
export function fallenpost(g: Geo, o: Thing): void {
  const r = start(g, o, 0.3);
  g.box(-1.1, -0.1, 0, 0.6, 0.4, 0.6, STONE, 0.02), g.beam([-1.1, 0.2, 0], [-1.05, 0.95, 0.05], 0.24, TIMBER, 0.06), g.beam([-0.95, 0.75, 0.05], [2, 0.14, 0.5], 0.24, TIMBER, 0.04), g.beam([1.7, 0.2, 0.45], [2.2, 0.12, 1.1], 0.12, CHAR, 0.2);
  for (let i = 0; i < 5; i++) g.tri([2.1 + r.range(-0.4, 0.4), 0.05, 1.2 + r.range(-0.3, 0.3)], [2.3 + r.range(-0.2, 0.3), 0.05, 1.3 + r.range(-0.3, 0.3)], [2.2, 0.08, 1.05], WATER, 0, 0.9, 1);
}

const AWNING: Record<string, [Ramp, Ramp]> = { TAILOR: [RED, LIME], PAWN: [[0x1c2a20, 0x2c4231, 0x42604a, 0x5f8063, 0x86a583], LIME], TRADER: [[0x3a2a0e, 0x5f4516, 0x8c6822, 0xb38a36, 0xd6b05a], MADDER] };
/** A market stall, or one of the town's boards, by its name. */
export function stall(g: Geo, o: Thing): void {
  const label = o.more?.label as string;
  if (!AWNING[label]) return board(g, o, o.more?.look === 9 ? 'BESTS' : label);
  const r = start(g, o), w = o.more!.w!, d = o.more!.d!, W = w / 2, D = d / 2, [a, b] = AWNING[label];
  // Posts, a counter with its goods, an awning of striped canvas sagging between.
  for (const x of [-W + 0.12, W - 0.12]) g.beam([x, 0, D - 0.15], [x, 2.75, D - 0.15], 0.17, TIMBER, 0.08), g.beam([x, 0, -D + 0.1], [x, 3.5, -D + 0.1], 0.17, TIMBER, 0.04);
  for (let i = 0; i < 6; i++) g.quad([-W + 0.1 + (i / 6) * (w - 0.2), 0.05, D - 0.2], [-W + 0.08 + ((i + 0.95) / 6) * (w - 0.2), 0.05, D - 0.2], [-W + 0.08 + ((i + 0.95) / 6) * (w - 0.2), 1.12, D - 0.2], [-W + 0.1 + (i / 6) * (w - 0.2), 1.12, D - 0.2], PLANK, r.range(-0.16, 0.04));
  g.quad([-W, 1.14, D - 0.05], [W, 1.14, D - 0.05], [W, 1.24, D - 1.2], [-W, 1.24, D - 1.2], PLANK, 0.02), g.quad([-W, 1.02, D - 0.05], [W, 1.02, D - 0.05], [W, 1.14, D - 0.05], [-W, 1.14, D - 0.05], TIMBER, 0.14);
  const n = 9;
  for (let i = 0; i < n; i++) { const x0 = -W - 0.2 + (i / n) * (w + 0.4), x1 = -W - 0.2 + ((i + 1) / n) * (w + 0.4), s = (x: number) => 0.18 * (1 - (x / (W + 0.2)) ** 2), q = i % 2 ? a : b; for (let k = 0; k < 3; k++) { const f = (j: number, x: number): V => [x, 3.55 - j * 0.3 - s(x) * Math.sin((j / 3) * 3.14) * 1.4, -D + (j / 3) * (d + 0.75)]; g.quad(f(k + 1, x0), f(k + 1, x1), f(k, x1), f(k, x0), q, r.range(-0.04, 0.04)); } g.quad([x0, 2.35, D + 0.76], [x1, 2.35, D + 0.76], [x1, 2.66, D + 0.75], [x0, 2.66, D + 0.75], q, -0.1), g.tri([x0, 2.35, D + 0.76], [(x0 + x1) / 2, 2.1, D + 0.76], [x1, 2.35, D + 0.76], q, -0.12); }
  // What is for sale: bolts of cloth; other people's silver; seed, glass and oil.
  if (label === 'TAILOR') for (let i = 0; i < 7; i++) g.limb([[-W + 0.4 + i * 0.52, 1.36, D - 0.95], [-W + 0.4 + i * 0.52, 1.36, D - 0.2]], [0.2, 0.2], [RED, LINEN, MADDER, AWNING.PAWN[0], LIME, AWNING.TRADER[0], RED][i], 7, (k) => (k % 2) * 0.06);
  else if (label === 'PAWN') { for (let i = 0; i < 9; i++) { const x = -W + 0.4 + i * 0.42, h = r.range(0.2, 0.5); g.limb([[x, 1.2, D - 0.5 + r.range(-0.2, 0.2)], [x, 1.2 + h * 0.6, D - 0.5], [x, 1.2 + h, D - 0.5]], [0.1, 0.17, 0.07], i % 3 ? IRON : GILT, 6); } g.beam([W - 0.5, 1.9, -D + 0.2], [W - 0.5, 3, -D + 0.2], 0.1, IRON, 0.1), g.quad([-1.2, 1.7, -D + 0.25], [-0.2, 1.7, -D + 0.25], [-0.2, 3, -D + 0.25], [-1.2, 3, -D + 0.25], GILT, -0.16); }
  else for (let i = 0; i < 5; i++) knob(g, -W + 0.5 + i * 0.8, 1.42, D - 0.55, 0.33, 0.28, 0.3, i % 2 ? WICKER : LINEN, r, 0.1, 0, 4, 7);
  basket(g, -W + 0.5, D + 0.45, 0.42, false, r), knob(g, W - 0.5, 0.34, D + 0.4, 0.42, 0.42, 0.36, LINEN, r, 0.12, -0.06);
}
/** The job board, the works' board, the board of bests: two posts, planks, paper nailed on, a little roof. */
function board(g: Geo, o: Thing, label: string): void {
  const r = start(g, o), w = o.more!.w!, W = w / 2, H = label === 'BESTS' ? 2.7 : 3.2, lo = 0.95;
  for (const x of [-W + 0.1, W - 0.1]) g.beam([x, -0.1, 0], [x, H + 0.25, 0], 0.22, TIMBER, 0.08), g.box(x, -0.1, 0, 0.5, 0.35, 0.5, STONE, 0.02);
  const n = Math.round((H - lo) / 0.4);
  for (let i = 0; i < n; i++) g.box(0, lo + (i * (H - lo)) / n, 0.02, w - 0.1, (H - lo) / n - 0.03, 0.12, label === 'BESTS' ? TIMBER : PLANK, r.range(-0.12, 0.02));
  for (let i = 0; i < Math.round(w * 3.4); i++) { const x = r.range(-W + 0.35, W - 0.6), y = r.range(lo + 0.15, H - 0.75), a = r.range(0.26, 0.42), h = r.range(0.32, 0.55), t = r.range(-0.05, 0.05), q = label === 'BESTS' ? GILT : LINEN; g.quad([x, y + t, 0.12], [x + a, y, 0.12], [x + a, y + h, 0.12], [x, y + h + t, 0.12], q, r.range(-0.2, 0.06), 0.72); if (label !== 'BESTS' && r.next() < 0.4) knob(g, x + a / 2, y + h - 0.04, 0.16, 0.05, 0.05, 0.04, RED, r, 0, 0, 3, 5); }
  cover(g, [-W - 0.25, H + 0.75, -0.1], [W + 0.25, H + 0.75, -0.1], [W + 0.35, H + 0.2, 0.75], [-W - 0.35, H + 0.2, 0.75], r, { ramp: SHINGLE, row: 0.4, wide: 0.42, moss: 0.3 });
  if (label === 'PUBLIC WORKS') { for (let i = 0; i < 5; i++) g.box(W + 0.7, i * 0.17, 0.1, 0.9, 0.14, 1.9, PLANK, r.range(-0.1, 0.1)); g.beam([-W - 0.4, 0, 0.3], [-W - 0.1, 2, 0], 0.1, PLANK, 0.1), g.quad([-W - 0.66, -0.02, 0.45], [-W - 0.2, -0.02, 0.4], [-W - 0.24, 0.5, 0.3], [-W - 0.6, 0.5, 0.35], IRON, 0); }
}

export function bench(g: Geo, o: Thing): void {
  start(g, o);
  const W = o.more!.w! / 2;
  g.box(0, 0.62, 0, W * 2, 0.14, 0.56, PLANK, 0.06); for (const x of [-W + 0.22, W - 0.22]) g.box(x, 0, 0, 0.24, 0.62, 0.5, STONE, 0);
}
/** A cart, by what became of it: whole, burnt (1), or with the dead on it under a sheet (3). */
export function cart(g: Geo, o: Thing): void {
  const look = o.more?.look as number | undefined, r = new Rng(o.seed ?? 3);
  if (look !== 1) { cartOf(g, { ...o, t: 0.12, s: 0.86 }); if (look === 3) { for (let i = 0; i < 3; i++) g.limb([[-1.5, 1.42 + i * 0.05, -0.5 + i * 0.45], [0.2, 1.5, -0.5 + i * 0.45], [1.3, 1.38, -0.5 + i * 0.45]], [0.24, 0.32, 0.16], LINEN, 7, (k) => (k % 3) * 0.06 - 0.1); } else for (let i = 0; i < 4; i++) g.box(-0.9 + i * 0.5, 1.25 + i * 0.12, 0, 2.6 - i * 0.3, 0.12, 0.3, PLANK, r.range(-0.1, 0.1)); return; }
  start(g, o, 0.2);
  for (let i = 0; i < 5; i++) if (i !== 2) g.box(-1.4 + i * 0.66, 0.55 + i * 0.09, 0, 0.6, 0.12, 1.7, CHAR, r.range(0, 0.2));
  g.beam([-1.8, 0.5, 0.85], [1.9, 1, 0.85], 0.2, CHAR, 0.16), g.beam([1.8, 0.9, 0.4], [3.8, 0.1, 0.6], 0.16, CHAR, 0.14), wheel(g, -1.2, 0.72, 1.05, 0.75, r, 0.5), heap(g, 0.9, 0.9, 1.1, 0.4, r, CHAR, 4);
  for (let i = 0; i < 4; i++) g.beam([r.range(-1.6, 1.6), 0.08, r.range(0.8, 1.7)], [r.range(-1.6, 1.6), 0.14, r.range(0.8, 1.7)], 0.16, CHAR, 0.12);
}
export function rubble(g: Geo, o: Thing): void {
  const r = start(g, o), w = o.more!.w!, d = o.more!.d!;
  heap(g, 0, 0, w * 0.55, d * 0.6, r, OLDSTONE, 0);
  for (let i = 0; i < 12; i++) { const s = r.range(0.15, 0.4); knob(g, r.range(-w / 2, w / 2), s * 0.5 + r.range(0, d * 0.4), r.range(-d / 2, d / 2 + 0.2), s, s * 0.7, s * 0.8, i % 3 ? OLDSTONE : STONE, r, 0.22, 0, 3, 6); }
}
export function gallows(g: Geo, o: Thing): void {
  const r = start(g, o);
  for (let i = 0; i < 5; i++) g.box(-0.9 + i * 0.45, 0.62, 0, 0.42, 0.13, 1.5, PLANK, r.range(-0.14, 0.04));
  for (const x of [-1, 1]) for (const z of [-0.6, 0.6]) g.beam([x, 0, z], [x, 0.62, z], 0.2, TIMBER, 0.06);
  g.beam([-0.8, 0.7, -0.4], [-0.8, 4.8, -0.4], 0.32, TIMBER, 0.08), g.beam([-1, 4.7, -0.4], [1.3, 4.7, -0.4], 0.28, TIMBER, 0.1), g.beam([-0.8, 3.7, -0.4], [0.1, 4.6, -0.4], 0.2, TIMBER, 0.04);
  g.beam([0.9, 4.6, -0.4], [0.9, 3.4, -0.4], 0.08, ROPE, 0.06); for (let i = 0; i < 8; i++) { const a = (i / 8) * 6.283, b = ((i + 1) / 8) * 6.283; g.beam([0.9 + Math.sin(a) * 0.2, 3.1 + Math.cos(a) * 0.3, -0.4], [0.9 + Math.sin(b) * 0.2, 3.1 + Math.cos(b) * 0.3, -0.4], 0.08, ROPE, 0.06); }
}
export function hurdle(g: Geo, o: Thing): void {
  const r = start(g, o), W = o.more!.w! / 2;
  for (let i = 0; i <= 4; i++) g.beam([-W + (i / 4) * W * 2, -0.1, 0], [-W + (i / 4) * W * 2 + r.range(-0.08, 0.08), 1.7, 0], 0.13, TIMBER, 0.08);
  for (let k = 0; k < 9; k++) for (let i = 0; i < 4; i++) { const u = -W + (i / 4) * W * 2, s = (i + k) % 2 ? 0.1 : -0.1; g.beam([u, 0.2 + k * 0.16, s], [u + W / 2, 0.2 + k * 0.16, -s], 0.13, WICKER, r.range(-0.2, 0)); }
}
export function rack(g: Geo, o: Thing): void {
  start(g, o);
  const W = o.more!.w! / 2;
  for (const x of [-W, W]) g.beam([x, 0, 0.2], [x, 1.7, 0], 0.16, TIMBER, 0.08);
  for (const y of [0.6, 1.5]) g.beam([-W, y, 0.1], [W, y, 0.1], 0.14, TIMBER, 0.06);
  for (let i = 0; i < 6; i++) { const x = -W + 0.25 + i * ((W * 2 - 0.5) / 5); g.beam([x, 0.1, 0.35], [x, i % 2 ? 2.7 : 2, 0.02], 0.08, i % 2 ? PLANK : IRON, 0.08); if (i % 2) g.limb([[x, 2.65, 0.03], [x, 2.85, 0.02], [x, 3.15, 0]], [0.05, 0.12, 0.01], IRON, 4); }
}
export function fence(g: Geo, o: Thing): void {
  const r = start(g, o), w = o.more!.w!, d = o.more!.d!, along = w > d, L = Math.max(w, d), n = Math.max(1, Math.round(L / 1.5)), broken = o.more?.look === 1, at = (k: number, y: number): V => (along ? [-L / 2 + (k * L) / n, y, 0] : [0, y, -L / 2 + (k * L) / n]);
  for (let i = 0; i <= n; i++) g.beam(at(i, -0.1), at(i, broken && i % 2 ? 0.6 : 1.15), 0.15, PLANK, r.range(-0.08, 0.08));
  for (let i = 0; i < n; i++) for (const y of [0.45, 0.95]) if (!broken || r.next() < 0.5) g.beam(at(i, y), at(i + 1, broken ? y * 0.6 : y), 0.12, PLANK, r.range(-0.08, 0.08));
}

export function target(g: Geo, o: Thing): void {
  const r = start(g, o), Y = 1.55, on = (a: number, q: number, z: number): V => [Math.cos(a) * q, Y + Math.sin(a) * q, z];
  for (const s of [-1, 1]) g.beam([s * 0.9, 0, 0.25], [s * 0.35, 2.7, -0.1], 0.15, TIMBER, 0.08);
  g.beam([0, 0, -0.9], [0, 2.4, -0.1], 0.14, TIMBER, 0);
  for (const [q0, q1, ramp, v] of [[0.72, 0.95, HAY, 0.6], [0.48, 0.72, LINEN, 0.8], [0.24, 0.48, RED, 0.66], [0, 0.24, GILT, 0.85]] as const) for (let i = 0; i < 12; i++) { const a = (i / 12) * 6.283, b = ((i + 1) / 12) * 6.283; g.quad(on(a, q1, 0.12), on(b, q1, 0.12), on(b, q0, 0.14), on(a, q0, 0.14), ramp, r.range(-0.05, 0.05), v); }
  for (const [x, y] of [[0.2, 0.3], [-0.35, 0.1], [0.1, -0.2]]) g.beam([x, Y + y, 0.12], [x + 0.06, Y + y + 0.05, 0.95], 0.06, PLANK, 0.14);
}
export function anvil(g: Geo, o: Thing): void {
  const r = start(g, o);
  g.limb([[0, 0, 0], [0, 0.72, 0]], [0.42, 0.38], TIMBER, 9, (k) => (k % 3) * 0.07), g.box(0, 0.72, 0, 0.42, 0.22, 0.32, IRON, -0.1), g.box(0.02, 0.94, 0, 0.86, 0.24, 0.36, IRON, 0.02), g.limb([[-0.4, 1.06, 0], [-0.85, 1.12, 0]], [0.13, 0.02], IRON, 5);
  g.limb([[1.05, 0, 0.35], [1.05, 0.72, 0.35]], [0.44, 0.48], PLANK, 9, (k) => (k % 2) * 0.1 - 0.05), g.limb([[1.05, 0.62, 0.35], [1.05, 0.64, 0.35]], [0.42, 0.42], WATER, 9, () => 0.1), void r;
}
export function sacks(g: Geo, o: Thing): void { const r = start(g, o); for (const [x, y, z, s] of [[-0.4, 0.34, 0.1, 0.44], [0.42, 0.32, 0, 0.42], [0, 0.86, -0.02, 0.4], [0.05, 0.28, 0.6, 0.36]]) knob(g, x, y, z, s, s * 0.86, s * 0.8, WICKER, r, 0.1, -0.04), g.limb([[x, y + s * 0.8, z], [x + 0.05, y + s * 1.12, z]], [0.07, 0.13], ROPE, 5); }
export function chopblock(g: Geo, o: Thing): void { const r = start(g, o); g.limb([[0, 0, 0], [0, 0.8, 0]], [0.46, 0.42], TIMBER, 9, (k) => (k % 3) * 0.08), g.beam([0.05, 0.85, 0.1], [0.75, 1.65, 0.2], 0.08, PLANK, 0.1), g.quad([-0.1, 0.78, 0.22], [0.22, 0.98, 0.22], [0.12, 1.12, 0.2], [-0.2, 0.9, 0.2], IRON, 0.1); for (let i = 0; i < 9; i++) { const a = r.range(0, 6.28), q = r.range(0.6, 1.3); g.beam([Math.cos(a) * q, 0.1, Math.sin(a) * q], [Math.cos(a) * q + r.range(-0.35, 0.35), 0.12, Math.sin(a) * q + 0.25], 0.18, i % 2 ? PLANK : HAY, r.range(-0.2, 0.06)); } }
export function woodpile(g: Geo, o: Thing): void { const r = start(g, o); for (let k = 0; k < 6; k++) for (let i = 0; i < 9 - k * 0.4; i++) g.limb([[-1.7 + i * 0.4 + (k % 2) * 0.2, 0.2 + k * 0.32, -0.4], [-1.7 + i * 0.4 + (k % 2) * 0.2, 0.2 + k * 0.32, 0.45]], [0.19, 0.19], i % 3 ? PLANK : TIMBER, 5, () => r.range(-0.1, 0.1)); for (const x of [-1.95, 1.9]) g.beam([x, 0, 0.1], [x, 2.3, 0.1], 0.16, TIMBER, 0.08); }
const tub = (g: Geo, x: number, z: number, R: number, h: number): void => { g.limb([[x, 0.02, z], [x, h, z]], [R * 0.9, R], PLANK, 10, (k) => (k % 2) * 0.12 - 0.08); for (const y of [h * 0.25, h * 0.75]) g.limb([[x, y, z], [x, y + 0.07, z]], [R * 1.02, R * 1.03], IRON, 10, () => -0.05); };
export function washtub(g: Geo, o: Thing): void { const r = start(g, o); tub(g, 0, 0, 0.72, 0.85), g.limb([[0, 0.76, 0], [0, 0.78, 0]], [0.66, 0.66], WATER, 10, () => 0.3), knob(g, 0.25, 0.86, 0.1, 0.32, 0.16, 0.25, LINEN, r, 0.2), basket(g, 1.25, 0.2, 0.4, false, r); }
/** A line of washing between two posts, whatever the wind is doing left out of it. */
export function clothesline(g: Geo, o: Thing): void {
  const r = start(g, o), L = 3.6;
  for (const x of [0, L]) g.beam([x, 0, 0], [x, 2.5, 0], 0.15, PLANK, 0.06);
  const y = (k: number) => 2.4 - 0.3 * Math.sin(k * 3.14); for (let i = 0; i < 6; i++) g.beam([(i / 6) * L, y(i / 6), 0], [((i + 1) / 6) * L, y((i + 1) / 6), 0], 0.05, ROPE, 0.1);
  for (let x = 0.25, i = 0; x < L - 0.6; i++) { const w = r.range(0.45, 0.85), h = r.range(0.6, 1.15), t = y((x + w / 2) / L), q = [LINEN, LIME, MADDER, LINEN, RED][(i + (o.seed ?? 0)) % 5]; g.quad([x, t - h, 0.05], [x + w, t - h * 0.94, 0.09], [x + w, t, 0], [x, t, 0], q, r.range(-0.08, 0.04), 0.66), g.quad([x + w, t - h * 0.94, 0.09], [x, t - h, 0.05], [x, t, 0], [x + w, t, 0], q, -0.1, 0.4); x += w + 0.14; }
}
export function coop(g: Geo, o: Thing): void { const r = start(g, o); for (const x of [-0.8, 0.8]) for (const z of [-0.45, 0.45]) g.beam([x, 0, z], [x, 0.5, z], 0.13, TIMBER, 0.05); for (let i = 0; i < 7; i++) g.quad([-0.9 + i * 0.26, 0.45, 0.5], [-0.66 + i * 0.26, 0.45, 0.5], [-0.66 + i * 0.26, 1.35, 0.5], [-0.9 + i * 0.26, 1.35, 0.5], i === 3 ? CHAR : PLANK, r.range(-0.18, 0.04)); g.box(0, 0.4, 0, 1.8, 0.12, 1, PLANK, 0), cover(g, [-1.05, 2, 0], [1.05, 2, 0], [1.05, 1.25, 0.75], [-1.05, 1.25, 0.75], r, { ramp: SHINGLE, row: 0.36, wide: 0.4 }), g.beam([0, 0.45, 0.55], [0.1, 0.02, 1.5], 0.3, PLANK, 0.06, 0.1); }
export function handcart(g: Geo, o: Thing): void { const r = start(g, o, -0.35); g.box(0, 0.62, 0, 1.7, 0.12, 1, PLANK, 0); for (const z of [-0.5, 0.5]) g.box(0, 0.74, z, 1.7, 0.4, 0.1, PLANK, r.range(-0.12, 0)), g.beam([0.8, 0.7, z], [2.1, 0.95, z * 0.8], 0.11, PLANK, 0.08); wheel(g, -0.15, 0.56, 0.68, 0.56, r); g.beam([0.7, 0, 0], [0.7, 0.62, 0], 0.12, TIMBER, 0.05); }
const barrel = (g: Geo, x: number, z: number, s = 1): void => { g.limb([[x, 0, z], [x, 0.32 * s, z], [x, 0.7 * s, z], [x, 1.1 * s, z]], [0.36 * s, 0.45 * s, 0.45 * s, 0.36 * s], PLANK, 10, (k, i) => (k % 2) * 0.1 - 0.08 - (i === 1 ? 0.06 : 0)); for (const y of [0.2, 0.84]) g.limb([[x, y * s, z], [x, (y + 0.08) * s, z]], [0.44 * s, 0.45 * s], IRON, 10, () => -0.08); };
export function barrels(g: Geo, o: Thing): void { start(g, o); barrel(g, -0.42, 0), barrel(g, 0.5, 0.12, 0.95), barrel(g, 0.02, 0.75, 0.82); }
const crate = (g: Geo, x: number, y: number, z: number, s: number, r: Rng): void => { g.box(x, y, z, s, s, s, PLANK, r.range(-0.1, 0)); for (const q of [-1, 1]) g.box(x + (q * s) / 2 - q * 0.05, y, z + s / 2, 0.12, s, 0.06, TIMBER, 0.1), g.box(x, y + (q > 0 ? s - 0.12 : 0), z + s / 2, s, 0.12, 0.07, TIMBER, 0.1); };
export function crates(g: Geo, o: Thing): void { const r = start(g, o); crate(g, -0.45, 0, 0, 0.95, r), crate(g, 0.5, 0, 0.1, 0.85, r), crate(g, 0.35, 0.86, 0.05, 0.7, r), crate(g, 0.1, 0, 0.85, 0.6, r); }
export function pots(g: Geo, o: Thing): void { const r = start(g, o); for (const [x, z, s] of [[-0.24, 0, 1], [0.26, 0.12, 0.8]]) { g.limb([[x, 0, z], [x, 0.42 * s, z], [x, 0.5 * s, z]], [0.17 * s, 0.26 * s, 0.24 * s], MADDER, 7, (k) => (k % 2) * 0.08); for (let i = 0; i < 12; i++) { const a = r.range(0, 6.28), l = r.range(0.1, 0.34) * s, h = r.range(0.62, 1) * s; g.tri([x - 0.03, 0.48 * s, z], [x + 0.03, 0.48 * s, z], [x + Math.cos(a) * l, h, z + Math.sin(a) * l], [0x1c2716, 0x2c3b1e, 0x414f27, 0x5c6832, 0x828545], 0, 0.6, 1); if (i % 2) knob(g, x + Math.cos(a) * l, h, z + Math.sin(a) * l, 0.07, 0.06, 0.07, i % 4 === 1 ? RED : LINEN, r, 0, 0.1, 3, 5); } } }
/** A grave: a slab or a cross, leaning its own way. */
export function stone(g: Geo, o: Thing): void {
  const s = o.seed ?? 1, r = start(g, { ...o, t: ((s % 7) - 3) * 0.05 }), l = ((s % 5) - 2) * 0.05, h = 1.1 + (s % 4) * 0.16;
  if (s % 3 === 0) g.beam([0, -0.1, 0], [l, h + 0.4, 0], 0.24, STONE, 0.04), g.beam([-0.42 + l, h, 0.02], [0.42 + l, h, 0.02], 0.22, STONE, 0.06);
  else { const f = face([-0.42, 0.12], [0.42, 0.12]), P = (u: number, y: number, q = 0): V => { const p = f.P(u, y, q); return [p[0] + l * y, y, p[2] - 0.06 * y]; }; g.quad(P(0, -0.1), P(0.84, -0.1), P(0.84, h * 0.8), P(0, h * 0.8), OLDSTONE, r.range(-0.1, 0.1)), g.tri(P(0, h * 0.8), P(0.84, h * 0.8), P(0.42, h), OLDSTONE, 0.04), g.quad(P(0.84, -0.1), P(0.84, -0.1, -0.24), P(0.84, h * 0.8, -0.24), P(0.84, h * 0.8), OLDSTONE, -0.1), g.quad(P(0, h * 0.8), P(0.42, h), P(0.42, h, -0.24), P(0, h * 0.8, -0.24), STONE, 0.1), g.quad(P(0.42, h), P(0.84, h * 0.8), P(0.84, h * 0.8, -0.24), P(0.42, h, -0.24), STONE, 0.06); for (let i = 0; i < 3; i++) g.quad(P(0.18, h * (0.35 + i * 0.13), 0.02), P(0.18 + r.range(0.3, 0.5), h * (0.35 + i * 0.13), 0.02), P(0.18 + r.range(0.3, 0.5), h * (0.38 + i * 0.13), 0.02), P(0.18, h * (0.38 + i * 0.13), 0.02), CHAR, 0.1); }
  litter(g, 0, 0.9, 0.5, 0.7, 5, r, HAY);
}
export function statue(g: Geo, o: Thing): void { const r = start(g, o); g.box(0, 0, 0, 1.5, 1.1, 1.3, OLDSTONE, 0.02), g.box(0, 1.1, 0, 1.2, 0.2, 1, STONE, 0.06), g.limb([[0, 1.3, 0], [0.05, 2.3, 0], [0.02, 3, 0]], [0.44, 0.34, 0.4], STONE, 7, (k) => (k % 2) * 0.06), knob(g, 1.1, 0.24, 0.8, 0.28, 0.25, 0.25, STONE, r, 0.16), g.limb([[0.36, 2.9, 0.1], [0.7, 2.3, 0.35]], [0.14, 0.1], STONE, 5); }
export function reed(g: Geo, o: Thing): void { const r = start(g, o); for (let i = 0; i < 16; i++) { const x = r.range(-0.5, 0.5), z = r.range(-0.3, 0.3), h = r.range(1, 2), l = r.range(-0.25, 0.25); g.tri([x - 0.05, 0, z], [x + 0.05, 0, z], [x + l, h, z], [0x1c2716, 0x2c3b1e, 0x414f27, 0x5c6832, 0x828545], 0, r.range(0.4, 0.85), 1); if (i % 5 === 0) g.beam([x + l * 0.8, h * 0.84, z], [x + l, h * 1.08, z], 0.12, TIMBER, 0.05); } }
export function brazier(g: Geo, o: Thing): void { const r = start(g, o); for (let i = 0; i < 3; i++) { const a = i * 2.094 + 0.5; g.beam([Math.cos(a) * 0.45, 0, Math.sin(a) * 0.45], [Math.cos(a) * 0.3, 0.95, Math.sin(a) * 0.3], 0.1, CHAR, 0.22); } g.limb([[0, 0.8, 0], [0, 1, 0], [0, 1.3, 0]], [0.2, 0.4, 0.5], CHAR, 9, (k) => 0.12 + (k % 2) * 0.1); for (let i = 0; i < 7; i++) knob(g, r.range(-0.26, 0.26), 1.28, r.range(-0.26, 0.26), 0.13, 0.1, 0.12, i % 2 ? CHAR : [0x8a2a12, 0xc24a1c, 0xe87a2c, 0xffb050, 0xffd890], r, 0.2, 0.1, 3, 5); }
/** The sewer grate, in the mouth of a drain under the square; the ladder down shows once it is open. */
export function grate(g: Geo, o: Thing): void { start(g, o); for (let i = 0; i < 10; i++) { const a = (i / 10) * 6.283, b = ((i + 1) / 10) * 6.283; g.quad([Math.cos(b) * 1.2, 0.06, Math.sin(b) * 0.9], [Math.cos(a) * 1.2, 0.06, Math.sin(a) * 0.9], [Math.cos(a) * 0.85, 0.12, Math.sin(a) * 0.62], [Math.cos(b) * 0.85, 0.12, Math.sin(b) * 0.62], STONE, 0.05, 0.6), g.tri([0, 0.05, 0], [Math.cos(b) * 0.86, 0.05, Math.sin(b) * 0.63], [Math.cos(a) * 0.86, 0.05, Math.sin(a) * 0.63], CHAR, -0.5); } for (let i = -3; i <= 3; i++) g.beam([i * 0.22, 0.13, -0.6 * Math.sqrt(1 - (i / 4) ** 2)], [i * 0.22, 0.13, 0.6 * Math.sqrt(1 - (i / 4) ** 2)], 0.09, IRON, 0.05); const z = -1.62; for (let i = 0; i < 10; i++) { const a = Math.PI * (i / 10), b = Math.PI * ((i + 1) / 10), p = (k: number, q: number): V => [Math.cos(k) * q, 0.9 + Math.sin(k) * q, z]; g.tri([0, 0.9, z], p(a, 1.3), p(b, 1.3), CHAR, -0.5), g.quad(p(a, 1.3), p(a, 1.75), p(b, 1.75), p(b, 1.3), STONE, 0.06, 0.6); } g.quad([-1.3, 0, z], [1.3, 0, z], [1.3, 0.9, z], [-1.3, 0.9, z], CHAR, -0.5); for (let i = -3; i <= 3; i++) g.beam([i * 0.36, 0, z + 0.1], [i * 0.36, 0.9 + Math.sqrt(Math.max(0, 1.69 - (i * 0.36) ** 2)), z + 0.1], 0.1, IRON, -0.05); }
