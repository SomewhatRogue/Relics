/**
 * Wickhold's plain houses (shared/vale/wickhold/houses.ts), each dressed from its own numbers: stone below or timber all the way,
 * an upper floor leaning out, its end or its side to the street. Rescue Row's cottages, and the burnt plots they go up on. Only
 * what the camera can see is made: it never turns, so nothing has a back.
 */
import { Rng } from '../../../../shared/rng';
import type { House } from '../../../../shared/vale/wickhold/houses';
import type { Thing } from '../../../../shared/vale/things';
import type { Geo, V } from '../geo';
import { heap, knob } from '../places/lowfurrowkit';
import { CHAR, OLDSTONE, PLANK, STONE, TIMBER } from '../ramps';
import { PAINT, RED, chimney, door, face, gable, lamp, leaves, quoins, roof, shade, stones, timbered, window, type Face, type Mass, type Pane } from './kit';

const FLOOR = 3.5;
/** A wall of the house from `u0` to `u1`: what it is made of at the ground, and over it. */
function side(g: Geo, r: Rng, P: Face, L: number, o: House, E: number, lift: number, low = true): void {
  const paint = PAINT[o.wall], bays = Math.max(2, Math.round(L / 1.9));
  if (o.wall === 'stone') return void stones(g, P, 0, L, 0, E, r, OLDSTONE, 0.95);
  if (low) o.wall === 'lime' || o.wall === 'madder' ? stones(g, P, 0, L, -0.6, FLOOR, r, STONE, 0.9) : (stones(g, P, 0, L, -0.6, 0.8, r, STONE, 0.8), timbered(g, P, 0, L, 0.8, FLOOR, r, paint, bays, lift, false));
  timbered(g, P, 0, L, FLOOR, E, r, paint, bays, lift);
}

export function house(g: Geo, t: Thing): void {
  const o = t.more as unknown as House & { w: number; d: number }, r = new Rng(700 + (t.seed ?? 1) * 37), W = o.w / 2, D = o.d / 2, jut = o.jut ?? 0, E = o.eave, R = o.ridge, F = D - jut;
  g.at(t.x, 0, t.y, t.t ?? 0);
  if (o.hurt) return burnt(g, o, r);
  // (Its foot keeps to its plot: what leans out leans over the plot's own edge.)
  const front = face([-W, F], [W, F]), over = face([-W, D], [W, D]), west = face([-W, -D], [-W, F]), east = face([W, F], [W, -D]), sideOn = o.turn !== 0;
  if (o.wall === 'stone') side(g, r, front.P, o.w, o, E, 0), quoins(g, front.P, 0, 1, 0, E, r), quoins(g, front.P, o.w, -1, 0, E, r);
  else { o.wall === 'timber' ? (stones(g, front.P, 0, o.w, -0.6, 0.8, r, STONE, 0.8), timbered(g, front.P, 0, o.w, 0.8, FLOOR, r, PAINT.timber, Math.round(o.w / 1.6), 0, false)) : o.wall === 'plank' ? stones(g, front.P, 0, o.w, -0.6, FLOOR, r, OLDSTONE, 0.9) : (stones(g, front.P, 0, o.w, -0.6, FLOOR, r, STONE, 0.9), quoins(g, front.P, 0, 1, 0, FLOOR, r, OLDSTONE), quoins(g, front.P, o.w, -1, 0, FLOOR, r, OLDSTONE)); timbered(g, over.P, 0, o.w, FLOOR, E, r, PAINT[o.wall], Math.round(o.w / 1.6)); }
  // The two sides: the one toward the camera in full, the other only if it is square to the street too.
  if (o.turn >= 0) side(g, r, west.P, west.L, o, E, 0.02);
  if (o.turn <= 0) side(g, r, east.P, east.L, o, E, 0.12);
  if (jut) for (const s of [-1, 1]) if (!sideOn || s === -o.turn) g.quad([s * W, FLOOR, F], [s * W, FLOOR, D], [s * W, E, D], [s * W, E, F], PAINT[o.wall], 0, 0.5), g.quad([s * W, FLOOR, D], [s * W, FLOOR, F], [s * W, E, F], [s * W, E, D], PAINT[o.wall], 0, 0.6);
  // Joists under what leans out, and the back for its shadow.
  if (jut) { g.quad([-W, FLOOR, F], [W, FLOOR, F], [W, FLOOR, D], [-W, FLOOR, D], CHAR, -0.4), g.beam([-W - 0.05, FLOOR, D], [W + 0.05, FLOOR, D], 0.36, TIMBER, 0.1); for (let i = 0; i <= 5; i++) g.box(-W + 0.15 + (i / 5) * (o.w - 0.3), FLOOR - 0.42, F + jut * 0.55, 0.24, 0.28, jut * 0.9, TIMBER, 0.04); }
  g.quad([W, 0, -D], [-W, 0, -D], [-W, E, -D], [W, E, -D], shade(TIMBER));
  const m: Mass = { x: 0, z: 0, w: o.w, d: o.d, eave: E, ridge: R, along: o.gable ? 'z' : 'x', roof: o.roof };
  roof(g, m, r);
  if (o.gable) gable(g, over.P, o.w, E, R - 0.1, r, o.wall === 'stone' ? OLDSTONE : PAINT[o.wall], o.wall === 'stone' ? 0 : 3);
  else for (const s of [-1, 1]) if (!sideOn || s === -o.turn) { const q = s < 0 ? face([-W, -D], [-W, D]) : face([W, D], [W, -D]); gable(g, q.P, o.d, E, R - 0.1, r, o.wall === 'stone' ? OLDSTONE : PLANK, 2, s > 0 ? 0.12 : 0); }
  // Its door to one side, a window by it, two or three over, one more under a gable.
  const flip = r.next() < 0.5, du = flip ? o.w - 1.7 : 1.7, how = (k: number): Pane => (o.lit && k % 3 === 0 ? 'lit' : r.next() < 0.3 ? 'shut' : 'dark');
  door(g, front.P, du, r, 1.6), window(g, front.P, flip ? (o.w - 2.6) / 2 : (o.w + 2.6) / 2, 1.3, 1.5, 1.35, r, how(o.lit ? 0 : 1));
  const n = o.w > 6 ? 3 : 2, y = FLOOR + 0.85, h = Math.min(1.6, E - y - 0.5);
  for (let i = 0; i < n; i++) { const u = ((i + 0.5) / n) * o.w; if (h > 0.8) window(g, over.P, u, y, 1.15, h, r, how(i + (t.seed ?? 0))), (i + (t.seed ?? 0)) % 2 === 0 && leaves(g, over.P, u, y, 1.15, h, r, (t.seed ?? 0) % 5 === 0 ? RED : PLANK); }
  if (o.gable && R - E > 3.4) window(g, over.P, o.w / 2, E + 0.7, 0.9, 1.1, r, how(t.seed ?? 0));
  // A window in the side the camera sees.
  if (sideOn || r.next() < 0.6) { const q = o.turn === 1 || (!sideOn && r.next() < 0.5) ? west : east; window(g, q.P, q.L * 0.5, y, 1.1, Math.max(0.9, h), r, how(1 + (t.seed ?? 0))); }
  if (o.lit) lamp(g, front.P, du + (flip ? -1.5 : 1.5), 2.5, 0.6);
  chimney(g, o.gable ? (flip ? 1 : -1) * (W - 1) : (flip ? -1 : 1) * (W - 1.2), o.gable ? -D * 0.35 : -0.4, o.gable ? E : R - 2.4, R + r.range(1, 1.9), r, 1.25, o.wall === 'stone' ? OLDSTONE : STONE, 1 + (t.seed ?? 0) % 2);
}

/** One the assault burnt: its walls to the first floor, black posts, the ribs of the roof, the sky in it. */
function burnt(g: Geo, o: House & { w: number; d: number }, r: Rng): void {
  const W = o.w / 2, D = o.d / 2, E = o.eave - 0.4;
  for (const [a, b] of [[[-W, D], [W, D]], [[-W, -D], [-W, D]], [[W, D], [W, -D]]] as const) {
    const q = face(a, b), n = Math.round(q.L / 1.3);
    for (let i = 0; i < n; i++) { const h = r.range(1.6, FLOOR + 0.3); stones(g, q.P, (i / n) * q.L, ((i + 1) / n) * q.L, -0.6, h, r, i % 3 ? STONE : OLDSTONE, 0.9), g.quad(q.P((i / n) * q.L, h), q.P(((i + 1) / n) * q.L, h), q.P(((i + 1) / n) * q.L, h, -0.7), q.P((i / n) * q.L, h, -0.7), CHAR, 0.1); }
    for (let i = 0; i <= 3; i++) { const u = 0.15 + (i / 3) * (q.L - 0.3), h = i === 2 ? r.range(3.6, 4.6) : E; g.beam(q.P(u, 1.4, -0.2), q.P(u + r.range(-0.1, 0.1), h, -0.2), 0.32, CHAR, r.range(0, 0.16)); }
  }
  g.beam([-W, E, D - 0.2], [W * 0.5, E - 0.05, D - 0.2], 0.34, CHAR, 0.14), g.beam([-W + 0.2, E, D], [-W + 0.2, E, -D], 0.34, CHAR, 0.12);
  for (const [x, l] of [[-W + 0.2, 1], [-W + 1.7, 1], [-W + 3.2, 0.7], [W - 1.6, 0.4]]) for (const s of [1, -1]) g.beam([x, E - 0.1, s * D], [x, E + (o.ridge - E) * l, s * D * (1 - l)], 0.26, CHAR, 0.12);
  g.beam([-W - 0.2, o.ridge, 0], [-W + 2.2, o.ridge - 0.1, 0], 0.3, CHAR, 0.14), g.beam([-0.4, 4.2, -0.4], [W - 0.6, 0.4, 1], 0.34, CHAR, 0.16);
  g.quad([-W, 0.02, D], [W, 0.02, D], [W, 0.02, -D], [-W, 0.02, -D], CHAR, -0.3), heap(g, 0.6, 0.4, 1.6, 0.8, r, CHAR, 6);
  chimney(g, W - 1.1, -D * 0.4, 0, o.ridge - 0.6, r, 1.5, STONE, 0);
}

/** A cottage on Rescue Row, put back up by whoever lives in it: patched, one room over one, a pot of something by the door. */
export function home(g: Geo, t: Thing): void {
  const { w, d } = t.more as { w: number; d: number }, r = new Rng(1500 + (t.seed ?? 0) * 13), W = w / 2, i = ((t.seed ?? 0) >> 1) + ((t.seed ?? 0) % 2) * 3, E = 4.6 + (i % 3) * 0.25, R = 8 + ((i * 5) % 3) * 0.35, paint = [PAINT.lime, PAINT.timber, PAINT.madder, PAINT.timber][i % 4];
  g.at(t.x, 0, t.y);
  const f = face([-W, 0], [W, 0]);
  stones(g, f.P, 0, w, -0.4, 1, r, OLDSTONE, 0.7), timbered(g, f.P, 0, w, 1, E, r, paint, 2, 0, false), g.beam(f.P(0, 3.1, 0.08), f.P(w, 3.1, 0.08), 0.26, TIMBER, 0.06);
  for (const s of [-1, 1]) { const q = s < 0 ? face([-W, -d], [-W, 0]) : face([W, 0], [W, -d]); stones(g, q.P, 0, d, -0.4, E, r, OLDSTONE, 1), gable(g, q.P, d, E, R, r, PLANK, 0, s > 0 ? 0.1 : 0); }
  roof(g, { x: 0, z: -d / 2, w, d, eave: E, ridge: R, along: 'x', roof: i % 3 === 1 ? 'thatch' : 'shingle', out: 0.5 }, r);
  // (New boards over the old, where the roof was mended.)
  const up = (k: number, x: number): V => [x, E - 0.42 + (R - E + 0.42) * k + 0.14, 0.5 - (d / 2 + 0.5) * k + 0.1];
  for (let q = 0; q < 1 + (i % 3); q++) { const x = r.range(-W + 0.2, W - 1.4), k = 0.12 + r.range(0, 0.55); for (let b = 0; b < 3; b++) g.quad(up(k, x + b * 0.4), up(k, x + b * 0.4 + 0.36), up(k + 0.24, x + b * 0.4 + 0.36), up(k + 0.24, x + b * 0.4), PLANK, r.range(-0.12, 0.08)); }
  door(g, f.P, W, r, 1.5, 2.6, { step: 0.6, ramp: i % 2 ? PLANK : RED }), window(g, f.P, w * 0.5, 3.3, 1, 1, r, i % 2 ? 'dark' : 'lit');
  window(g, f.P, 0.62, 1.35, 0.7, 0.9, r, i % 3 === 0 ? 'dark' : 'lit', TIMBER, 0);
  chimney(g, W - 0.7, -d * 0.6, E, R + 1.2, r, 1, OLDSTONE);
}
/** Where one will be: a ring of old footings, black posts, a rope round it. Walked over. */
export function plot(g: Geo, t: Thing): void {
  const { w, d } = t.more as { w: number; d: number }, r = new Rng(1600 + (t.seed ?? 0) * 17), W = w / 2 - 0.2;
  g.at(t.x, 0, t.y);
  g.quad([-W, 0.03, -0.3], [W, 0.03, -0.3], [W, 0.03, -d + 0.4], [-W, 0.03, -d + 0.4], CHAR, 0.06);
  const edge = (x0: number, z0: number, x1: number, z1: number) => { const n = Math.round(Math.hypot(x1 - x0, z1 - z0) / 0.62); for (let i = 0; i < n; i++) if (r.next() < 0.8) knob(g, x0 + ((x1 - x0) * i) / n, 0.12, z0 + ((z1 - z0) * i) / n, 0.33, 0.24, 0.27, OLDSTONE, r, 0.2, 0, 3, 6); };
  edge(-W, -0.3, W, -0.3), edge(-W, -d + 0.4, W, -d + 0.4), edge(-W, -d + 0.4, -W, -0.3);
  for (const [x, z] of [[-W, -0.4], [W, -d + 0.5], [-W, -d + 0.5]]) { const h = r.range(0.8, 2.2), q: V = [x + r.range(-0.2, 0.2), h, z]; g.beam([x, 0, z], q, 0.28, CHAR, 0.14); }
  g.beam([-0.8, 0.16, -1.6], [1.2, 0.3, -2.9], 0.3, CHAR, 0.14);
}
