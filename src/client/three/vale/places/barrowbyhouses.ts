/** Barrowby's houses, each dressed its own way on its own plan (shared/vale/places/barrowbyplans.ts). Every one is shut from the inside but the one they burned. */
import { Rng } from '../../../../shared/rng';
import { BURNT, PLANS } from '../../../../shared/vale/places/barrowbyplans';
import type { Thing } from '../../../../shared/vale/things';
import { courses } from '../build';
import type { Geo, V } from '../geo';
import { CHAR, HAY, OLDSTONE, PLANK, STONE, THATCH, TIMBER } from '../ramps';
import { boards, chimney, door, on, roof, shutters, walls } from './barrowbykit';

const start = (g: Geo, o: Thing, seed: number): Rng => (g.at(o.x, 0, o.y, o.t ?? 0, o.s ?? 1), new Rng(seed));

/** The longhouse: a person's door and a pair of byre doors, two low windows, its smoke let out in the middle. */
export function long(g: Geo, o: Thing): void {
  const r = start(g, o, 1201), b = PLANS.long[0], { F } = walls(g, b, r);
  roof(g, b, r), chimney(g, -1.2, 0.2, 7, 9.7, r, 1.3);
  door(g, F, 6.1, 2.75, r, 3), shutters(g, F, 2.6, 1.55, r, 'nailed'), shutters(g, F, 9.3, 1.55, r, 'bar', 1.1);
  // The byre: two wide leaves, a pole through their staples, a hatch over.
  for (const s of [-1, 1]) { const m = 13.1 + s * 0.82; for (let k = 0; k < 4; k++) g.quad(F(m - 0.78 + k * 0.4, 0.05, 0.14), F(m - 0.42 + k * 0.4, 0.05, 0.14), F(m - 0.42 + k * 0.4, 2.9, 0.14), F(m - 0.78 + k * 0.4, 2.9, 0.14), PLANK, r.range(-0.26, -0.04)); g.beam(F(m - 0.7, 0.4, 0.2), F(m + 0.7, 2.5, 0.2), 0.18, TIMBER, 0.12); }
  g.beam(F(11.3, 3.05, 0.16), F(14.9, 3.05, 0.16), 0.32, TIMBER, 0.12), g.beam(F(11.5, 1.5, 0.32), F(14.7, 1.62, 0.32), 0.24, PLANK, 0.16);
  // A ladder left against the eaves; a hurdle over the byre's foot.
  for (const s of [-0.25, 0.25]) g.beam([-0.6 + s, 0, 4.9], [-0.4 + s, 4.3, 3.9], 0.12, PLANK, 0.1);
  for (let i = 1; i < 8; i++) g.beam([-0.85 + i * 0.025, i * 0.53, 4.92 - i * 0.125], [-0.35 + i * 0.025, i * 0.53, 4.92 - i * 0.125], 0.09, PLANK, 0.14);
}

/** Tall and narrow: a shop below with its counter up, two floors of shut windows leaning over the street. */
export function tall(g: Geo, o: Thing): void {
  const r = start(g, o, 1303), b = PLANS.tall[0], X = b.w / 2, D = b.d / 2, { F, E, W } = walls(g, b, r), U = on([-X, D + b.jut!], [X, D + b.jut!]).P;
  roof(g, b, r), chimney(g, 1.3, -1.6, 9.6, 13.4, r, 1.2);
  door(g, F, 1.5, 2.7, r, 0, 1.5), shutters(g, F, 4.3, 1.1, r, 'nailed', 2.1, 1.5);
  shutters(g, U, 1.9, 4.5, r, 'bar', 1.3, 1.5), shutters(g, U, 4.6, 4.5, r, 'broken', 1.3, 1.5), shutters(g, U, 3.2, 7.7, r, 'bar', 1, 1.3);
  shutters(g, W, 5, 4.5, r, 'bar', 1.1), shutters(g, E, 3, 4.5, r, 'bar', 1.1), shutters(g, E, 3, 1.3, r, 'nailed', 1.1);
  // Its hoist under the gable, the hook still on it.
  g.beam([0, 10.2, D], [0, 10.2, D + 2.1], 0.3, TIMBER, 0.12), g.beam([0, 10.1, D + 1.95], [0.05, 8.9, D + 1.95], 0.07, THATCH, 0.1), g.box(0.05, 8.65, D + 1.95, 0.22, 0.28, 0.12, CHAR, 0.2);
}

/** The alehouse: its wing to the street, its sign on a bracket, a bench out, and one shutter that lets a thread of light through. */
export function ale(g: Geo, o: Thing): void {
  const r = start(g, o, 1409), [m, w] = PLANS.ale, { F } = walls(g, m, r), side = walls(g, w, r);
  roof(g, m, r), roof(g, w, r), chimney(g, 4.6, -0.6, 9.4, 13.4, r, 1.6), chimney(g, -5.6, -1.6, 9.6, 12.6, r, 1.1);
  const f = (x: number) => x - (m.x - m.w / 2), D = m.z + m.d / 2;
  door(g, F, f(0.6), 2.75, r, 2, 2), shutters(g, F, f(3.6), 1.5, r, 'bar', 1.5, 1.4), shutters(g, F, f(0.7), 4.3, r, 'bar', 1.1), shutters(g, F, f(3.3), 4.3, r, 'bar', 1.1);
  shutters(g, side.F, 2.5, 1.5, r, 'nailed', 2, 1.5), shutters(g, side.F, 2.5, 4.05, r, 'bar', 1.2, 1.2), shutters(g, side.E, 2.2, 1.6, r, 'bar', 1.1);
  // Its sign out from the wing's side, facing the green: a bell, for the one they were proud of.
  const Z = D + 1.5;
  g.beam([-1.1, 4.55, Z], [1.5, 4.55, Z], 0.17, CHAR, 0.2), g.beam([-1.1, 3.8, Z], [0, 4.5, Z], 0.11, CHAR, 0.2);
  for (let k = 0; k < 3; k++) g.quad([-0.35, 2.95 + k * 0.45, Z + 0.06], [1.25, 2.95 + k * 0.45, Z + 0.06], [1.25, 3.37 + k * 0.45, Z + 0.06], [-0.35, 3.37 + k * 0.45, Z + 0.06], TIMBER, r.range(-0.12, 0.04));
  for (const [y, h, a, c] of [[3.12, 0.16, 0.5, 0.42], [3.28, 0.5, 0.36, 0.24], [3.78, 0.22, 0.24, 0.08]]) g.quad([0.45 - a, y, Z + 0.09], [0.45 + a, y, Z + 0.09], [0.45 + c, y + h, Z + 0.09], [0.45 - c, y + h, Z + 0.09], HAY, -0.02);
  g.box(4.3, 0.75, D + 0.8, 2.6, 0.14, 0.6, PLANK, 0.04);
  for (const x of [3.3, 5.3]) g.box(x, 0, D + 0.8, 0.2, 0.75, 0.5, TIMBER, 0.05);
}

/** The stone cottage: thick walls, one window, its lean-to stacked with hurdles. */
export function lean(g: Geo, o: Thing): void {
  const r = start(g, o, 1511), [m, s] = PLANS.lean, { F } = walls(g, m, r), side = walls(g, s, r);
  roof(g, m, r), roof(g, s, r), chimney(g, -4.6, 0, 6.6, 9.4, r, 1.5, OLDSTONE);
  door(g, F, 5.4, 2.7, r, 3), shutters(g, F, 2.2, 1.4, r, 'bar', 1.1, 1.2);
  boards(g, [side.F(0.9, 0)[0], s.z + s.d / 2 + 0.1], [side.F(2.5, 0)[0], s.z + s.d / 2 + 0.1], 0.1, 2.1, r, TIMBER);
}

/** One room and a lean-to, a man's height at the eaves. */
export function low(g: Geo, o: Thing): void {
  const r = start(g, o, 1607), [m, s] = PLANS.low, { F } = walls(g, m, r);
  walls(g, s, r), roof(g, m, r), roof(g, s, r), chimney(g, 4, 0.1, 6, 8.6, r, 1.2);
  door(g, F, 2.4, 2.6, r, 2, 1.6), shutters(g, F, 5.2, 1.25, r, 'nailed', 1.2, 1.15);
}

/** The L: an old stone end gable on, a newer half beside it, the door in the crook. */
export function ell(g: Geo, o: Thing): void {
  const r = start(g, o, 1709), [m, w] = PLANS.ell, { F } = walls(g, m, r), side = walls(g, w, r);
  roof(g, m, r), roof(g, w, r), chimney(g, 4.6, -0.9, 6.8, 9.9, r, 1.3), chimney(g, -3.3, -2.6, 8, 10.8, r, 1.2, OLDSTONE);
  door(g, F, 2.6, 2.75, r, 3), shutters(g, F, 5.4, 1.6, r, 'bar', 1.2), shutters(g, side.F, 2.6, 1.6, r, 'nailed', 1.4, 1.4), shutters(g, side.F, 2.6, 5, r, 'bar', 0.9, 1.1);
}

/** The grain loft on its stone feet: a flight of steps, its door open and black, what they have thrown down from it. */
export function loft(g: Geo, o: Thing): void {
  const r = start(g, o, 1801), b = { ...PLANS.loft[0], foot: 0 }, X = b.w / 2, D = b.d / 2, up = 1.5;
  for (const x of [-X + 0.6, 0, X - 0.6]) for (const z of [D - 0.6, -D + 0.6]) g.limb([[x, -0.1, z], [x, 1, z], [x, 1.02, z], [x, 1.3, z], [x, 1.32, z]], [0.42, 0.28, 0.72, 0.6, 0.1], OLDSTONE, 8, (k) => (k % 3) * 0.06 - 0.06);
  g.box(0, 1.3, 0, b.w + 0.2, 0.36, b.d + 0.2, TIMBER, 0.05), g.quad([-X, 1.3, D - 0.1], [X, 1.3, D - 0.1], [X, 0.02, -D], [-X, 0.02, -D], CHAR, -0.5);
  const F = boards(g, [-X, D], [X, D], up, b.eave, r), W = boards(g, [-X, -D], [-X, D], up, b.eave, r), E = boards(g, [X, D], [X, -D], up, b.eave, r);
  for (const [P, L] of [[F, b.w], [W, b.d], [E, b.d]] as const) { for (const u of [0, L]) g.beam(P(u, up, 0.08), P(u, b.eave, 0.08), 0.36, TIMBER, 0.08); g.beam(P(0, 3.6, 0.08), P(L, 3.6, 0.08), 0.24, TIMBER, 0.08); }
  const y = (u: number) => b.eave + (b.ridge - b.eave) * (1 - Math.abs(u) / X) - 0.1;
  for (let i = 0; i < 14; i++) { const u0 = -X + (i / 14) * b.w, u1 = -X + ((i + 1) / 14) * b.w; g.quad([u0, b.eave, D + 0.04], [u1, b.eave, D + 0.04], [u1, y(u1), D + 0.04], [u0, y(u0), D + 0.04], PLANK, r.range(-0.24, 0.02)); }
  roof(g, b, r);
  g.quad(F(2.4, up, 0.1), F(4.2, up, 0.1), F(4.2, 4.3, 0.1), F(2.4, 4.3, 0.1), CHAR, -0.5);
  for (const u of [2.35, 4.25]) g.beam(F(u, up, 0.14), F(u, 4.4, 0.14), 0.24, TIMBER, 0.12);
  g.beam(F(2.1, 4.45, 0.14), F(4.5, 4.45, 0.14), 0.28, TIMBER, 0.12), g.quad(F(4.4, up + 0.1, 0.2), F(5.7, up + 0.05, 0.7), F(5.7, 4.1, 0.7), F(4.4, 4.2, 0.2), PLANK, -0.04);
  for (let i = 0; i < 4; i++) g.box(0, 0, D + 1.7 - i * 0.42, 2, 0.36 * (i + 1), 0.44, OLDSTONE, r.range(-0.06, 0.06));
}

/** The one they burned: the stone foot, the chimney with its hearth, black posts, the ribs of one end of the roof. */
export function burnt(g: Geo, o: Thing): void {
  const r = start(g, o, 1901), W = BURNT.w / 2, D = BURNT.d / 2, [a, b] = BURNT.door, [c, d] = BURNT.back, E = 3.9, R = 8.3;
  const foot = (p: [number, number], q: [number, number]) => { const n = Math.max(1, Math.round(Math.hypot(q[0] - p[0], q[1] - p[1]) / 1.4)), at = (k: number): [number, number] => [p[0] + ((q[0] - p[0]) * k) / n, p[1] + ((q[1] - p[1]) * k) / n]; for (let i = 0; i < n; i++) { const h = r.range(0.7, 1.35), u = at(i), v = at(i + 1); courses(g, u, v, 0, h, r, r.next() < 0.5 ? STONE : OLDSTONE, 0.62); const A: V = [u[0], h, u[1]], B: V = [v[0], h, v[1]], nx = (v[1] - u[1]) / 1.4, nz = -(v[0] - u[0]) / 1.4; g.quad(A, B, [B[0] + nx * 0.7, h, B[2] + nz * 0.7], [A[0] + nx * 0.7, h, A[2] + nz * 0.7], CHAR, 0.12); } };
  foot([-W, D], [a, D]), foot([b, D], [W, D]), foot([-W, -D], [-W, D]), foot([W, D], [W, -D]), foot([-W, -D + 0.6], [c, -D + 0.6]), foot([d, -D + 0.6], [W, -D + 0.6]), foot([W - 0.6, -D], [W - 0.6, D]);
  // (What is left of its walls comes to a man's belt: it hides nobody, so it is never thinned.)
  g.whole(0, 0);
  const top = (x: number, z: number, y: number, l = 0) => g.limb([[x, 0.2, z], [x, 0.8, z], [x, 0.9, z], [x + l * 0.5, y * 0.6, z], [x + l, y, z]], [0.21, 0.21, 0.21, 0.19, y < E ? 0.12 : 0.17], CHAR, 5, (k) => (k % 2) * 0.16);
  const frame = g.count;
  // Posts: the west end whole, the east end down to stumps.
  for (const z of [D - 0.2, -D + 0.2]) for (const [x, y] of [[-W + 0.2, E], [-W + 2.3, E], [-W + 4.5, z > 0 ? E : 3.1], [a, z > 0 ? 3.3 : 2.2]]) top(x, z, y * r.range(0.96, 1.04), y < E ? r.range(-0.2, 0.2) : 0);
  for (const z of [D - 0.2, -D + 0.2]) g.beam([-W, E, z], [-W + 4.7, E - 0.05, z], 0.34, CHAR, 0.14);
  for (const [x, l, q] of [[-W + 0.2, 1, 1], [-W + 1.6, 1, 1], [-W + 3, 1, 0.72], [-W + 4.4, 0.6, 0.35]]) { const m = (s: number, k: number): V => [x, E + (R - E) * k, s * (D - 0.1) * (1 - k)]; g.beam(m(1, -0.08), m(1, l), 0.26, CHAR, 0.16), g.beam(m(-1, -0.08), m(-1, q), 0.26, CHAR, 0.1); }
  g.beam([-W - 0.3, R, 0], [-W + 3.3, R - 0.1, 0], 0.3, CHAR, 0.16), g.beam([-W + 0.2, 5.9, 1.4], [-W + 0.2, 5.9, -1.4], 0.22, CHAR, 0.14);
  // A few laths still on the ribs, a beam fallen from the ridge, what was under it.
  for (const [k, l] of [[0.16, 3.2], [0.36, 2.6], [0.55, 3], [0.76, 1.8]]) g.beam([-W - 0.1, E + (R - E) * k + 0.14, (D - 0.1) * (1 - k) + 0.1], [-W + l, E + (R - E) * k + r.range(-0.12, 0.14), (D - 0.1) * (1 - k) + 0.1], 0.13, CHAR, 0.2);
  g.beam([-1.6, 4, -0.6], [2.2, 0.3, 1.2], 0.36, CHAR, 0.18);
  // (All that stands up black at this end is one thing to the lens: from the far side its beams crossed the whole picture.)
  g.whole(frame, 5.4, 0.85, -2.6, 0, true);
  for (const z of [D - 0.2, -D + 0.2]) for (const [x, y] of [[b, 2.3], [W - 0.3, 1.9]]) top(x, z, y * r.range(0.96, 1.04), r.range(-0.2, 0.2));
  g.beam([0.4, 0.25, -1.8], [3.4, 0.5, -0.2], 0.3, CHAR, 0.12), g.beam([-3.2, 0.2, 0.6], [-1, 0.24, 1.8], 0.26, CHAR, 0.1);
  for (let i = 0; i < 12; i++) g.lump(r.range(-W + 0.8, W - 2), 0.05, r.range(-D + 0.8, D - 0.6), r.range(0.25, 0.6), r.range(0.1, 0.24), r.range(0.2, 0.4), CHAR, r, 0.25, r.range(0, 0.16), 3, 6);
  // The chimney stands, its hearth open to the room, a pot still on its hook.
  const x = W - 1.1;
  courses(g, [x - 1.2, 1], [x + 1, 1], 2, 3.4, r, STONE, 0.6), courses(g, [x - 1.2, 1], [x - 0.8, 1], 0, 2, r, STONE, 0.6), courses(g, [x + 0.6, 1], [x + 1, 1], 0, 2, r, STONE, 0.6), g.quad([x - 1, 0, 0.7], [x + 0.8, 0, 0.7], [x + 0.8, 2.1, 0.7], [x - 1, 2.1, 0.7], CHAR, -0.5);
  courses(g, [x - 1.2, -1], [x - 1.2, 1], 0, 3.4, r, STONE, 0.6), courses(g, [x + 1, 1], [x + 1, -1], 0, 3.4, r, STONE, 0.6), g.quad([x - 1.2, 3.4, 1], [x + 1, 3.4, 1], [x + 0.7, 4.3, 0.6], [x - 0.7, 4.3, 0.6], STONE), g.quad([x - 1.2, 3.4, -1], [x - 1.2, 3.4, 1], [x - 0.7, 4.3, 0.6], [x - 0.7, 4.3, -0.5], STONE);
  chimney(g, x, 0.05, 4.2, 9.4, r, 1.4), g.beam([x, 2, 0.8], [x, 1.3, 0.8], 0.06, CHAR, 0.2), g.lump(x, 1.05, 0.85, 0.3, 0.26, 0.3, CHAR, r, 0.05, 0.2, 4, 7);
}
