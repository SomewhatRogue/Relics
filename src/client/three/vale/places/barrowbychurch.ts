/** Barrowby's church: a squat stone tower under a tall shingled cap, the nave off its right hand, its one door nailed up from the outside. The bell hangs by itself (`bell`), and so does the rope that holds it (`rope`), for the day somebody cuts it. */
import { Rng } from '../../../../shared/rng';
import { CHURCH } from '../../../../shared/vale/places/barrowbyplans';
import type { Thing } from '../../../../shared/vale/things';
import { courses } from '../build';
import type { Geo, Ramp, V } from '../geo';
import { CHAR, OLDSTONE, PLANK, STONE, TIMBER } from '../ramps';
import { cover, HEMP, LINEN, nailed, pierced, quoins, SHINGLE, SLATE, type Hole } from './barrowbykit';

const BRONZE: Ramp = [0x1a1610, 0x3a2f1c, 0x66522c, 0x987d40, 0xd6b468];
const DIM: Ramp = [CHAR[0], CHAR[0], CHAR[0], CHAR[0], CHAR[1]];
/** The bell's opening: its foot and head on the tower's face. */
export const LOUVRE = { y: 11.6, h: 5, w: 4.4 };
/** How the bell hangs, from its crown to its lip: hauled over toward the rope. */
const CROWN: V = [-0.35, 16, 2.3], HANG: V = [0.42, -0.86, 0.3];

/** A buttress: a pier against the wall, stepped in once and sloped off. */
function pier(g: Geo, x: number, z: number, w: number, d: number, h: number, r: Rng): void {
  const l = w / 2;
  for (const [y0, y1, o] of [[0, h * 0.58, d], [h * 0.58, h, d * 0.62]]) {
    courses(g, [x - l, z + o], [x + l, z + o], y0, y1, r, STONE, 0.8), courses(g, [x - l, z], [x - l, z + o], y0, y1, r, STONE, 0.8), courses(g, [x + l, z + o], [x + l, z], y0, y1, r, STONE, 0.8);
    const back = y1 === h ? 0 : d * 0.62;
    g.quad([x - l - 0.06, y1, z + o + 0.1], [x + l + 0.06, y1, z + o + 0.1], [x + l + 0.06, y1 + (o - back) * 1.3, z + back], [x - l - 0.06, y1 + (o - back) * 1.3, z + back], STONE, -0.2);
    for (const s of [-1, 1]) { const p: V = [x + s * l, y1, z + o], q: V = [x + s * l, y1, z + back], t: V = [x + s * l, y1 + (o - back) * 1.3, z + back]; s > 0 ? g.tri(p, q, t, STONE) : g.tri(q, p, t, STONE); }
  }
}

function tower(g: Geo, r: Rng): void {
  const T = CHURCH.half, H = CHURCH.stone, mouth: Hole = { u: T, w: LOUVRE.w, y: LOUVRE.y, h: LOUVRE.h, arch: 1.9, deep: 4.4 };
  const P = pierced(g, [-T, T], [T, T], 0, H, r, OLDSTONE, 0.92, [{ u: T, w: 2.7, y: 0, h: 4.3, arch: 1.5, deep: 0.6 }, { u: T, w: 0.6, y: 7.4, h: 2, arch: 0.4 }, mouth]);
  pierced(g, [-T, -T], [-T, T], 0, H, r, OLDSTONE, 0.92, [{ ...mouth, deep: 0.8 }]), pierced(g, [T, T], [T, -T], 0, H, r, OLDSTONE, 0.92, [{ ...mouth, deep: 0.8 }]);
  for (const s of [-1, 1] as const) quoins(g, s * T, T, s, 9.6, H, r, STONE, 1.15), pier(g, s * (T - 0.75), T, 1.6, 1.25, 9, r);
  // Bands round it, the foot spread, the corbels under the eaves.
  for (const [y, h, o] of [[6.4, 0.34, 0.2], [10.9, 0.38, 0.26], [H - 0.35, 0.5, 0.4]]) g.box(0, y, 0, T * 2 + o * 2, h, T * 2 + o * 2, STONE, 0.02);
  for (let i = 0; i < 9; i++) g.box(-T + 0.4 + i * 0.9, H - 0.95, T + 0.2, 0.36, 0.6, 0.5, STONE, r.range(-0.16, 0.04));
  // The slats that were in the bell's opening: two left, one hanging.
  g.beam(P(T - 2.1, LOUVRE.y + 0.25, -0.2), P(T + 2.1, LOUVRE.y + 0.2, -0.2), 0.3, PLANK, -0.08), g.beam(P(T - 2.1, LOUVRE.y + 0.9, -0.3), P(T - 0.7, LOUVRE.y + 0.05, -0.1), 0.24, PLANK, 0.02);
  // The door, and what they nailed over it: this one was shut from out here.
  for (let k = 0; k < 6; k++) { const u = T - 1.32 + k * 0.45, m = Math.abs(u + 0.2 - T); g.quad(P(u, 0.12, -0.4), P(u + 0.41, 0.12, -0.4), P(u + 0.41, 4.15 - m * 0.75, -0.4), P(u, 4.15 - m * 0.75, -0.4), PLANK, r.range(-0.26, -0.1)); }
  for (const y of [0.9, 2.9]) g.beam(P(T - 1.2, y, -0.34), P(T + 1.2, y, -0.34), 0.15, CHAR, 0.16);
  nailed(g, P, T, 0.7, 3.7, 2.9, 4, r, 0.3), g.beam(P(T - 1.7, 0.1, 1.5), P(T - 0.3, 2.9, 0.4), 0.34, TIMBER, 0.12), g.beam(P(T + 1.9, 0.1, 1.4), P(T + 0.6, 2.4, 0.4), 0.3, TIMBER, 0.12);
  g.box(-0.95, 0, T + 0.7, 1.7, 0.2, 1.3, OLDSTONE, -0.14), g.box(0.85, 0, T + 0.75, 1.8, 0.24, 1.4, OLDSTONE, -0.2);
  // The cap: a skirt that flares, then steep to a point, shingles gone from its shoulder.
  const w0 = T + 0.75, w1 = T - 0.7, y0 = H, y1 = H + 1.9, top = 26.6, c = { ramp: SHINGLE, row: 0.72, wide: 0.55, moss: 0.3 }, tip = 0.12;
  const turn = (x: number, y: number, z: number, k: number): V => (k === 0 ? [x, y, z] : k === 1 ? [z, y, -x] : [-z, y, x]);
  for (const k of [0, 1, 2]) {
    cover(g, turn(-w1, y1, w1, k), turn(w1, y1, w1, k), turn(w0, y0, w0, k), turn(-w0, y0, w0, k), r, c);
    cover(g, turn(-tip, top, tip, k), turn(tip, top, tip, k), turn(w1, y1, w1, k), turn(-w1, y1, w1, k), r, { ...c, gone: k ? undefined : (u, q) => Math.hypot((u - 0.68) * 5, (q - 0.66) * 4.5) < 0.62 + Math.sin(u * 40) * 0.12 });
    g.quad(turn(w0, y0 - 0.04, w0, k), turn(-w0, y0 - 0.04, w0, k), turn(-T, y0 - 0.04, T, k), turn(T, y0 - 0.04, T, k), DIM);
    for (const s of [-1, 1]) g.beam(turn(s * w1, y1, w1, k), turn(s * tip, top, tip, k), 0.26, SHINGLE, 0.08);
  }
  for (let i = 0; i < 4; i++) g.beam([0.55 + i * 0.36, y1 + 1.4, w1 - 0.6], [0.42 + i * 0.25, y1 + 3.4, w1 - 1.55], 0.13, TIMBER, 0.14);
  // The weathercock, bent.
  g.limb([[0, top - 0.3, 0], [0.05, top + 1, 0], [0.35, top + 2.1, 0]], [0.12, 0.09, 0.05], CHAR, 5, () => 0.15), g.quad([-0.5, top + 1.5, 0.1], [0.7, top + 1.2, 0.1], [1.1, top + 1.9, 0.1], [-0.2, top + 1.85, 0.1], CHAR, 0.3), g.tri([-0.5, top + 1.5, 0.1], [-0.2, top + 1.85, 0.1], [-0.8, top + 2.3, 0.1], CHAR, 0.3), g.tri([0.7, top + 1.6, 0.1], [1.1, top + 1.9, 0.1], [1, top + 2.4, 0.1], CHAR, 0.3);
}

function body(g: Geo, r: Rng): void {
  const { nave: n, chancel: c } = CHURCH, lance = (u: number, y: number, h: number): Hole => ({ u, w: 1.25, y, h, arch: 0.9, deep: 0.5 });
  const wins = [2.6, 6.4, 10.3], P = pierced(g, [n.x0, n.z1], [n.x1, n.z1], 0, n.eave, r, OLDSTONE, 0.85, wins.map((u) => lance(u, 2, 3.4)));
  wins.forEach((u, i) => (i === 1 ? (g.beam(P(u - 0.5, 2.3, -0.2), P(u + 0.3, 4.6, -0.2), 0.12, STONE), g.beam(P(u + 0.1, 2.2, -0.2), P(u + 0.1, 3.4, -0.2), 0.12, STONE)) : nailed(g, P, u, 2.2, 5, 1.5, 3, r, 0.18)));
  for (const x of [4.5, 8.4, 12.4]) pier(g, n.x0 + x, n.z1, 0.9, 1, 5, r);
  const Q = pierced(g, [c.x0, c.z1], [c.x1, c.z1], 0, c.eave, r, OLDSTONE, 0.8, [lance(2.6, 1.7, 2.6)]);
  g.beam(Q(2.6, 1.8, -0.2), Q(2.6, 4, -0.2), 0.12, STONE);
  quoins(g, c.x1, c.z1, 1, 0, c.eave, r), quoins(g, n.x1, n.z1, 1, 0, n.eave, r);
  // East ends: walls up to their gables, coped, a stone cross on the nave's.
  for (const [q, E, R] of [[n, n.eave, n.ridge], [c, c.eave, c.ridge]] as const) {
    const L = q.z1 - q.z0, m = (q.z0 + q.z1) / 2;
    for (let i = 0; i < 12; i++) { const a = q.z1 - (i / 12) * L, b = q.z1 - ((i + 1) / 12) * L, y = (z: number) => R + 0.25 - ((R - E) * Math.abs(z - m)) / (L / 2); g.quad([q.x1, 0, a], [q.x1, 0, b], [q.x1, y(b), b], [q.x1, y(a), a], OLDSTONE, r.range(-0.12, 0.02)); }
    g.beam([q.x1 - 0.1, E + 0.1, q.z1 + 0.5], [q.x1 - 0.1, R + 0.35, m], 0.55, STONE, 0.1);
  }
  g.beam([n.x1 - 0.1, n.ridge + 0.3, 0.15], [n.x1 - 0.1, n.ridge + 2, 0.15], 0.26, STONE, 0.12), g.beam([n.x1 - 0.75, n.ridge + 1.35, 0.15], [n.x1 + 0.55, n.ridge + 1.35, 0.15], 0.24, STONE, 0.12);
  // Slate over both, fallen in over the middle window.
  const roof = (q: { x0: number; x1: number; z0: number; z1: number; eave: number; ridge: number }, gone?: (u: number, k: number) => boolean) => {
    const m = (q.z0 + q.z1) / 2, y = q.eave - 0.4;
    cover(g, [q.x0, q.ridge, m], [q.x1 - 0.3, q.ridge, m], [q.x1 - 0.3, y, q.z1 + 0.6], [q.x0, y, q.z1 + 0.6], r, { ramp: SLATE, row: 0.74, wide: 0.66, moss: 0.24, gone });
    g.quad([q.x1, y, q.z0 - 0.5], [q.x0, y, q.z0 - 0.5], [q.x0, q.ridge, m], [q.x1, q.ridge, m], DIM);
    for (let k = 0, w = (q.x1 - q.x0 - 0.3) / 14; k < 14; k++) if (!gone?.((k + 0.5) / 14, 0)) g.beam([q.x0 + k * w, q.ridge + 0.08, m + 0.05], [q.x0 + (k + 0.94) * w, q.ridge + 0.08, m + 0.05], 0.36, STONE, r.range(-0.2, -0.02));
  };
  const hole = (u: number, k: number) => k < 0.62 && Math.abs(u - 0.56 + Math.sin(k * 9) * 0.03) < 0.15 * (1 - k * 0.9) + Math.sin(k * 31) * 0.012;
  roof(n, hole), roof(c);
  const m = (n.z0 + n.z1) / 2, W = n.x1 - n.x0 - 0.3;
  for (let i = 0; i < 6; i++) { const x = n.x0 + W * (0.43 + i * 0.052), k = i === 2 ? 0.3 : i === 4 ? 0.52 : 0, at = (q: number): V => [x, n.ridge + (n.eave - 0.4 - n.ridge) * q, m + (n.z1 + 0.6 - m) * q + 0.12]; g.beam(at(k), at(0.66), 0.2, TIMBER, 0.12); }
}

/** The tower, the nave, the chancel. */
export function church(g: Geo, o: Thing): void {
  g.at(o.x, 0, o.y);
  tower(g, new Rng(5011)), body(g, new Rng(733));
}

/** The bell, dragged over on its beam and held there; and the man they tied in it, so it would never swing back and strike. */
export function bell(g: Geo, o: Thing): void {
  const at = (k: number, x = 0): V => [CROWN[0] + HANG[0] * k + x, CROWN[1] + HANG[1] * k, CROWN[2] + HANG[2] * k];
  g.at(o.x, 0, o.y);
  g.beam([-2.6, 16.1, 2.2], [2.6, 16.1, 2.2], 0.42, TIMBER, 0.14), g.box(-0.35, 15.8, 2.2, 1.1, 0.5, 0.6, CHAR, 0.2);
  g.limb([at(0), at(0.25), at(0.7), at(1.5), at(2.05), at(2.3)], [0.25, 0.66, 0.84, 0.98, 1.26, 1.4], BRONZE, 14, (k, i) => (i === 6 ? -0.5 : i === 5 ? 0.08 : (k % 3) * 0.03 - 0.04));
  g.limb([at(1.92), at(2.02)], [1.24, 1.32], HEMP, 12, (k) => (k % 2) * 0.1);
  for (const [x, l, b] of [[-0.3, 1.15, 0.12], [0.18, 1.35, -0.1]]) { const p = at(2.25, x), q: V = [p[0] + b, p[1] - l, p[2] + 0.12]; g.limb([p, [p[0] + b * 0.7, p[1] - l * 0.5, p[2] + 0.14], q], [0.2, 0.17, 0.13], LINEN, 6, () => -0.16), g.box(q[0] + 0.04, q[1] - 0.3, q[2] + 0.1, 0.28, 0.34, 0.46, CHAR, 0.24); }
}

/** The rope, out of the tower and down over the wall to the capstan, dead straight: somebody is still tightening it. */
export function rope(g: Geo, o: Thing): void {
  const a: V = [o.x + CROWN[0] + HANG[0] * 2.05 + 0.4, CROWN[1] + HANG[1] * 2.05, o.y - CHURCH.half + CROWN[2] + HANG[2] * 2.05 + 1.1], b: V = [o.x2! - 0.4, 1.25, o.y2! - 0.45], n = 56;
  g.at(0, 0, 0);
  for (let i = 0; i < n; i++) { const p = (k: number): V => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k - Math.sin(k * Math.PI) * 0.25, a[2] + (b[2] - a[2]) * k]; g.beam(p(i / n), p((i + 1.02) / n), 0.17, HEMP, i % 2 ? 0.04 : -0.12); }
}
