/**
 * What the gleaners let fall (docs/lore/story-bible.md, "The Lowfurrow line"): the reapers' line, each one's sickle where they
 * were stooping, hats and baskets behind them, their noon bread; then the way they were walked, roped, through standing
 * corn. Nothing here can be counted into a number of people (the lore's rule), and nothing says which way it ends.
 */
import { Rng } from '../../../../shared/rng';
import { ROPED } from '../../../../shared/vale/places/lowfurrowground';
import type { Thing } from '../../../../shared/vale/things';
import type { Geo, Ramp, V } from '../geo';
import { CLOTH, DAUB, HAY, PETAL, PLANK, TIMBER } from '../ramps';
import { IRON, LINEN, ROPE, RYE, WICKER, knob, litter, sheaf } from './lowfurrowkit';

const SCUFF: Ramp = [0x211a14, 0x2b231b, 0x342a21, 0x40352a, 0x4f4234], BLUE: Ramp = [0x1c2430, 0x2d3a4a, 0x455666, 0x637686, 0x8a9ba6], CRUST: Ramp = [0x33231a, 0x543a28, 0x7a573a, 0x9c7650, 0xbd9a70];

/** A sickle: a turned grip and a hooked blade. `up`: its point in the ground and its grip in the air; else lying. */
function sickle(g: Geo, x: number, z: number, t: number, up: boolean, s = 1): void {
  const c = Math.cos(t), n = Math.sin(t), P = (a: number, b: number): V => (up ? [x + (a * c + b * 0.16) * s, 0.36 * s + b * s, z - a * n * s] : [x + (a * c + b * n) * s, 0.08 + 0.04 * a, z - (b * c - a * n) * s]);
  const N = 9, from = 0.75, to = 5.05, R = (i: number) => 0.4 + 0.05 * Math.sin((i / N) * 3.14), w = (i: number) => 0.13 * Math.sin(0.5 + (i / N) * 2.5) + 0.015, on = (i: number, q: number): V => { const a = from + ((to - from) * i) / N; return P(Math.cos(a) * q, Math.sin(a) * q); };
  for (let i = 0; i < N; i++) g.quad(on(i, R(i) - w(i)), on(i, R(i)), on(i + 1, R(i + 1)), on(i + 1, R(i + 1) - w(i + 1)), IRON, 0, i > 6 ? 0.55 : i > 3 ? 0.8 : 0.96);
  g.limb([P(0.27, 0.24), P(0.34, 0.42), P(0.42, 0.62), P(0.52, 0.98)], [0.04, 0.07, 0.06, 0.08], PLANK, 6, () => 0.12);
}
/** A straw hat, brim up or down. */
function hat(g: Geo, x: number, z: number, t: number, r: Rng): void {
  const lift = 0.3, q = (a: number, R: number, y: number): V => [x + Math.cos(a) * R, y + Math.cos(a - t) * R * lift + 0.16, z + Math.sin(a) * R * 0.92];
  for (let i = 0; i < 12; i++) { const a = (i / 12) * 6.283, b = ((i + 1) / 12) * 6.283; g.quad(q(b, 0.54, 0), q(a, 0.54, 0), q(a, 0.26, 0.06), q(b, 0.26, 0.06), RYE, r.range(-0.1, 0.12), 0.76), g.quad(q(b, 0.26, 0.06), q(a, 0.26, 0.06), q(a, 0.18, 0.3), q(b, 0.18, 0.3), RYE, r.range(-0.1, 0.06)), g.tri(q(b, 0.18, 0.3), q(a, 0.18, 0.3), q(0, 0, 0.34), RYE, 0.08), g.quad(q(b, 0.275, 0.07), q(a, 0.275, 0.07), q(a, 0.25, 0.14), q(b, 0.25, 0.14), PETAL, -0.2); }
}
/** A linen bonnet, its strings trailing. */
function bonnet(g: Geo, x: number, z: number, t: number, r: Rng): void {
  knob(g, x, 0.2, z, 0.34, 0.27, 0.3, LINEN, r, 0.1, 0.08, 4, 8);
  const c = Math.cos(t), n = Math.sin(t);
  for (let i = 0; i < 5; i++) { const a = t - 0.9 + i * 0.45, b = a + 0.45; g.quad([x + Math.cos(a) * 0.55, 0.12, z + Math.sin(a) * 0.5], [x + Math.cos(a) * 0.28, 0.36, z + Math.sin(a) * 0.26], [x + Math.cos(b) * 0.28, 0.36, z + Math.sin(b) * 0.26], [x + Math.cos(b) * 0.55, 0.12, z + Math.sin(b) * 0.5], LINEN, 0, 0.8), g.quad([x + Math.cos(b) * 0.55, 0.12, z + Math.sin(b) * 0.5], [x + Math.cos(b) * 0.28, 0.36, z + Math.sin(b) * 0.26], [x + Math.cos(a) * 0.28, 0.36, z + Math.sin(a) * 0.26], [x + Math.cos(a) * 0.55, 0.12, z + Math.sin(a) * 0.5], LINEN, 0, 0.6); }
  for (const s of [-1, 1]) g.limb([[x - c * 0.2, 0.1, z - n * 0.2], [x - c * 0.6 + s * 0.12, 0.05, z - n * 0.5 + 0.1], [x - c * 0.8 + s * 0.3, 0.05, z - n * 0.8 + 0.3]], [0.035, 0.035, 0.02], LINEN, 4);
}
/** A gleaning basket: upright, or over on its side with the ears run out of it. */
export function basket(g: Geo, x: number, z: number, t: number, over: boolean, r: Rng, s = 1): void {
  const c = Math.cos(t), n = Math.sin(t), pts: V[] = over ? [[x, 0.36 * s, z], [x + c * 0.36 * s, 0.42 * s, z + n * 0.36 * s], [x + c * 0.72 * s, 0.46 * s, z + n * 0.72 * s]] : [[x, 0, z], [x, 0.36 * s, z], [x, 0.66 * s, z]];
  // (The mouth is the last ring's own cap, dark; a rolled rim round it.)
  g.limb(pts, [0.32 * s, 0.42 * s, 0.46 * s], WICKER, 10, (k, i) => (i > 2 ? -0.75 : (k + i) % 2 ? 0.06 : -0.14));
  const rim = pts[2], q = (a: number): V => (over ? [rim[0] - n * Math.cos(a) * 0.48 * s, rim[1] + Math.sin(a) * 0.48 * s, rim[2] + c * Math.cos(a) * 0.48 * s] : [rim[0] + Math.cos(a) * 0.48 * s, rim[1], rim[2] + Math.sin(a) * 0.48 * s]);
  for (let i = 0; i < 10; i++) g.beam(q(i * 0.6283), q((i + 1) * 0.6283), 0.1, WICKER, 0.1);
  if (!over) { for (let i = 0; i < 5; i++) { const a = (i / 5) * 3.14, b = ((i + 1) / 5) * 3.14; g.beam([x + Math.cos(a) * 0.45 * s, (0.6 + Math.sin(a) * 0.6) * s, z], [x + Math.cos(b) * 0.45 * s, (0.6 + Math.sin(b) * 0.6) * s, z], 0.07, WICKER, 0.1); } litter(g, x, z, 0.3, 0.3, 10, r, RYE, 0.66 * s); }
  else litter(g, x + c * 1.2, z + n * 1.2, 0.7, 0.5, 26, r, RYE, 0.06);
}

/** The reapers' line along the standing corn: what each had cut lying as they laid it, and what was in their hands. */
export function line(g: Geo, o: Thing): void {
  const r = new Rng(211 + (o.seed ?? 1) * 17), n = 4, W = (o.seed ?? 1) === 1;
  g.at(0, 0, 0);
  for (let i = 0; i < n; i++) {
    const k = (i + 0.5) / n, x = o.x + (o.x2! - o.x) * k + r.range(-0.2, 0.2), z = o.y + (o.y2! - o.y) * k + r.range(0, 0.5);
    // The swathe behind them, laid side by side, ears one way.
    for (let q = 0; q < 34; q++) { const y = z + 0.4 + r.next() * 3.4, a = x - 0.55 + r.range(-0.12, 0.12), v = r.range(0.36, 0.84); g.quad([a, 0.05, y + 0.07], [a + 1.05, 0.07, y + 0.05 + r.range(-0.1, 0.1)], [a + 1.05, 0.14, y - 0.07], [a, 0.1, y - 0.06], HAY, 0, v, 1), g.tri([a + 0.95, 0.1, y + 0.12], [a + 1.4, 0.12, y], [a + 0.95, 0.18, y - 0.12], RYE, 0, v + 0.1, 1); }
    sickle(g, x + r.range(-0.2, 0.2), z + 0.05, r.range(-0.5, 0.5) + (i % 2 ? 0.2 : 0), i !== 2, 1.12);
    // (Two together at one: never as many as were walked off, for anyone who counts.)
    if (W && i === 1) sickle(g, x + 0.75, z + 0.42, 1.5, true, 1.05);
    if (i % 2 === (W ? 0 : 1)) sheaf(g, [x - 0.9, 0.3, z + 1], [x + 0.2, 0.34, z + 1.3], r, 0.34);
  }
  const at = (k: number, d: number): [number, number] => [o.x + (o.x2! - o.x) * k, o.y + d];
  if (W) hat(g, ...at(0.86, 1.6), 0.9, r), bonnet(g, ...at(0.42, 2.5), 0.4, r), basket(g, ...at(0.16, 3.4), 0.5, false, r, 1.05), basket(g, ...at(1.02, 3), 2.6, true, r, 1.05);
  else bonnet(g, ...at(0.06, 1.8), 2.4, r), hat(g, ...at(0.52, 2.6), 2.2, r), basket(g, ...at(0.3, 3.6), 0.6, true, r, 1.05), hat(g, ...at(0.96, 1.4), 0.4, r);
}

/** The way they were walked: two grooves and the scuff of feet between, corn pressed out to the sides, and what was dropped on it. */
export function trail(g: Geo): void {
  const r = new Rng(307);
  g.at(0, 0, 0);
  for (let i = 1; i < ROPED.length; i++) {
    const a = ROPED[i - 1], b = ROPED[i], L = Math.hypot(b.x - a.x, b.y - a.y), dx = (b.x - a.x) / L, dy = (b.y - a.y) / L, n = Math.round(L / 0.42);
    for (let q = 0; q < n; q++) {
      const t = (q / n) * L, x = a.x + dx * t, z = a.y + dy * t;
      // (Each groove runs on from the last piece of it, wandering a little.)
      for (const s of [-0.3, 0.26]) { const on = (k: number, w: number): V => { const e = s + Math.sin((i * 9 + k) * 1.3) * 0.12 + w; return [a.x + dx * k - dy * e, 0.03, a.y + dy * k + dx * e]; }, u = t + L / n; g.quad(on(t, -0.05), on(u, -0.05), on(u, 0.05), on(t, 0.05), SCUFF, 0, 0.6, 1), g.quad(on(t, 0.05), on(u, 0.05), on(u, -0.05), on(t, -0.05), SCUFF, 0, 0.6, 1); }
      for (const s of [-1, 1]) if (i > 1) for (let k = 0; k < 2; k++) { const e = r.range(0.75, 1.15), u = x - dy * s * e, v = z + dx * s * e, l = r.range(0.7, 1.3); g.tri([u - 0.07, 0, v + 0.04], [u + 0.08, 0, v + 0.04], [u - dy * s * l * 0.4 + dx * l * 0.8, r.range(0.2, 0.6), v + dx * s * l * 0.4 + dy * l * 0.8], k ? HAY : RYE, 0, r.range(0.36, 0.8), 1), g.tri([u + 0.08, 0, v + 0.05], [u - 0.07, 0, v + 0.05], [u - dy * s * l * 0.4 + dx * l * 0.8, r.range(0.2, 0.6), v + dx * s * l * 0.4 + dy * l * 0.8 + 0.01], HAY, 0, r.range(0.3, 0.6), 1); }
    }
  }
  bonnet(g, 105.6, 677.3, 1.4, r), sickle(g, 92.2, 660.2, 0.4, false), basket(g, 102.2, 670.8, 0.7, true, r), hat(g, 96.6, 663.4, 1.6, r), bonnet(g, 88.6, 658.9, 0.3, r);
  // A rope's end, trodden in; a shoe.
  coils(g, 108.4, 682.6, 0.42, 2, r), g.limb([[108.8, 0.07, 682.5], [109.9, 0.06, 683.2], [111, 0.06, 682.7], [111.8, 0.06, 683.2]], [0.06, 0.06, 0.06, 0.05], ROPE, 5), knob(g, 99.8, 0.12, 666.4, 0.3, 0.14, 0.15, TIMBER, r, 0.1, 0.2);
}
function coils(g: Geo, x: number, z: number, R: number, n: number, r: Rng): void {
  for (let i = 0; i < n; i++) { const q = R * (1 - i * 0.12) + r.range(-0.03, 0.03), pts = Array.from({ length: 13 }, (_, k): V => [x + Math.cos((k / 12) * 6.283) * q, 0.07 + i * 0.1, z + Math.sin((k / 12) * 6.283) * q * 0.94]); g.limb(pts, pts.map(() => 0.06), ROPE, 5, (k) => (k % 2 ? 0.08 : -0.08)); }
}

/** By the yard's way in: rope brought ready made up, more of it than was wanted. A cut coil, and loops tied to fit a neck. */
export function coil(g: Geo, o: Thing): void {
  const r = new Rng(331);
  g.at(o.x, 0, o.y);
  coils(g, 0, 0, 0.72, 4, r), coils(g, 1.9, 0.7, 0.34, 1, r), coils(g, 2.9, 1.2, 0.33, 1, r);
  g.limb([[0.7, 0.07, 0.1], [1.2, 0.07, 0.6], [1.56, 0.07, 0.7]], [0.06, 0.06, 0.06], ROPE, 5), g.limb([[2.24, 0.07, 0.8], [2.4, 0.07, 1.2], [2.57, 0.07, 1.2]], [0.06, 0.06, 0.06], ROPE, 5), g.limb([[3.2, 0.07, 1.3], [3.7, 0.07, 1.1], [4, 0.08, 1.4]], [0.06, 0.06, 0.07], ROPE, 5);
  for (const [x, z] of [[1.9, 1], [2.9, 1.5]]) knob(g, x, 0.1, z, 0.11, 0.1, 0.1, ROPE, r, 0.1);
}

/** Noon bread under a stook: a blue cloth, a loaf cut into, a jug, one cup over. */
export function noon(g: Geo, o: Thing): void {
  const r = new Rng(353);
  g.at(o.x, 0, o.y, 0.3);
  for (let i = 0; i < 5; i++) for (let k = 0; k < 4; k++) { const f = (a: number, b: number): V => [a * 0.36 - 0.9, 0.05 + 0.05 * Math.sin(a * 2.1 + b) + 0.02, b * 0.34 - 0.7]; g.quad(f(i, k + 1), f(i + 1, k + 1), f(i + 1, k), f(i, k), i === 0 || i === 4 || k === 0 || k === 3 ? LINEN : BLUE, 0, 0.62 + r.range(-0.1, 0.12), 1); }
  knob(g, -0.2, 0.22, -0.1, 0.34, 0.2, 0.24, CRUST, r, 0.08, 0.05), g.quad([0.12, 0.08, 0.1], [0.34, 0.08, -0.02], [0.34, 0.34, -0.06], [0.12, 0.36, 0.06], LINEN, 0.02), knob(g, 0.5, 0.13, 0.22, 0.14, 0.07, 0.12, CRUST, r, 0.1, 0.1);
  g.limb([[0.55, 0.05, -0.4], [0.55, 0.3, -0.4], [0.55, 0.55, -0.4], [0.55, 0.68, -0.4]], [0.16, 0.26, 0.17, 0.13], DAUB, 9, (k) => (k % 3) * 0.05 - 0.12), g.limb([[-0.7, 0.14, 0.3], [-0.45, 0.15, 0.42]], [0.09, 0.12], DAUB, 7);
  sheaf(g, [-1.5, 0, -1], [-0.9, 1.9, -1.3], r, 0.4), sheaf(g, [0.1, 0, -1.2], [-0.5, 2, -1.4], r, 0.42), sheaf(g, [-0.8, 0, -0.9], [-0.7, 2, -1.4], r, 0.4);
}

/** A scarecrow in the standing corn: somebody's old coat, a sack for a head, a gleaner's hat. */
export function scare(g: Geo, o: Thing): void {
  const r = new Rng(379);
  g.at(o.x, 0, o.y, 0.12);
  g.limb([[0, -0.2, -0.1], [0.06, 2.9, -0.1]], [0.09, 0.08], PLANK, 5), g.limb([[-1.35, 2.2, 0], [1.4, 2.42, 0]], [0.06, 0.06], PLANK, 5);
  // The coat: a body of cloth pinched at a rope belt, its skirts in rags; sleeves hung on the arms, straw at the cuffs.
  g.limb([[0, 0.95, 0], [0.02, 1.55, 0], [0.04, 2.1, 0], [0.06, 2.5, 0]], [0.52, 0.34, 0.44, 0.2], CLOTH, 9, (k, i) => ((k * 5 + i) % 3) * 0.08 - 0.1);
  for (let i = 0; i < 9; i++) { const a = (i / 9) * 6.283, b = a + 0.6, y = r.range(0.35, 0.75); g.tri([Math.cos(b) * 0.52, 1, Math.sin(b) * 0.52], [Math.cos(a) * 0.52, 1, Math.sin(a) * 0.52], [Math.cos(a + 0.3) * 0.6, y, Math.sin(a + 0.3) * 0.6], CLOTH, r.range(-0.2, 0.04)); }
  for (const s of [-1, 1]) { const y = 2.32 + s * 0.1; g.limb([[s * 0.2, y, 0], [s * 0.7, y - 0.06, 0.02], [s * 1.08, y - 0.02, 0.02]], [0.2, 0.18, 0.24], CLOTH, 7, (k) => (k % 3) * 0.07 - 0.1), g.quad([s * 0.95 - 0.16, y - 0.62, 0.1], [s * 0.95 + 0.14, y - 0.5, 0.1], [s * 0.95 + 0.16, y - 0.1, 0.16], [s * 0.95 - 0.16, y - 0.1, 0.16], CLOTH, -0.16); for (let i = 0; i < 6; i++) g.beam([s * 1.05, y - 0.02, 0.02], [s * r.range(1.35, 1.6), y + r.range(-0.24, 0.16), r.range(-0.1, 0.16)], 0.045, HAY, r.range(-0.1, 0.1)); }
  g.limb([[0.02, 1.5, 0], [0.02, 1.6, 0]], [0.37, 0.37], ROPE, 9), knob(g, 0.07, 2.78, 0.02, 0.27, 0.32, 0.26, LINEN, r, 0.08, -0.18), g.limb([[0.06, 2.5, 0], [0.06, 2.56, 0]], [0.16, 0.16], ROPE, 7);
  for (const x of [-0.03, 0.17]) g.quad([x - 0.035, 2.77, 0.31], [x + 0.035, 2.77, 0.31], [x + 0.035, 2.86, 0.3], [x - 0.035, 2.86, 0.3], TIMBER, -0.4);
  g.limb([[0.07, 2.92, 0], [0.07, 2.98, 0]], [0.62, 0.56], RYE, 11, (k) => (k % 2 ? 0.02 : -0.1)), g.limb([[0.07, 2.98, 0], [0.09, 3.3, 0]], [0.28, 0.2], RYE, 9, (k) => (k % 2 ? 0 : -0.1)), g.limb([[0.07, 2.99, 0], [0.07, 3.08, 0]], [0.3, 0.29], PETAL, 9, () => -0.3);
}
