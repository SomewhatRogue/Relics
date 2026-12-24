/**
 * The great barn at Lowfurrow: stone to a man's chin and boards over it, a porch a loaded cart drives in under, and an acre
 * of thatch gone soft along its back, with a hole in it. Its front wall stands on the thing's own spot. Sizes: BARN.
 */
import { Rng } from '../../../../shared/rng';
import { BARN } from '../../../../shared/vale/places/lowfurrow';
import type { Thing } from '../../../../shared/vale/things';
import type { Geo, Ramp, V } from '../geo';
import { CHAR, HAY, LIT, OLDSTONE, PLANK, STONE, THATCH, TIMBER } from '../ramps';
import { MOSS, NEWER, boards, brow, face, heap, litter, stones, straw, type Sheet } from './lowfurrowkit';

const { w, d, eave: E, ridge: R, porch: Q } = BARN, X = w / 2, MID = -d / 2, OUT = 1.1, FEET = 5.1, HIP = 0.34, BACK = 2.9, FOOT = 2.3;
const dip = (u: number, at: number, by: number) => Math.exp(-(((u - at) / by) ** 2));
/** The ridge has gone where a tie beam went, a third along; the eave follows a little. */
const back = (u: number) => R - 1.7 * dip(u, 0.33, 0.15) - 0.5 * dip(u, 0.74, 0.1) - 0.3 * Math.sin(u * 3.14);
const half = (k: number) => X + 0.9 - (k < HIP ? BACK * (1 - k / HIP) : 0);
/** The front slope, sagging between its rafters. */
const slope: Sheet = (u, k, o = 0) => {
  const h = half(k), v = (u * 2 - 1) * h, q = (v / (X + 0.9) + 1) / 2, r = back(q), low = FEET - 0.35 * dip(q, 0.3, 0.12) + 0.12 * Math.sin(q * 21), bowl = Math.sin(3.14 * k) * (0.7 * dip(q, 0.33, 0.17) + 0.3 * dip(q, 0.72, 0.12));
  return [v, r + (low - r) * k - bowl + o * 0.6, MID + (OUT - MID) * k + o * 0.8];
};
/** How far into the hole a spot of the slope is: over 1 it is thatch. */
const hole = (u: number, k: number) => Math.hypot((u - 0.735) / (0.062 + 0.012 * Math.sin(k * 40)), (k - 0.43) / (0.19 + 0.03 * Math.sin(u * 90)));
const patch = (u: number, k: number) => Math.sin(u * 23 + Math.sin(k * 7) * 1.6) * 0.5 + Math.sin(k * 11 + u * 9 + 1) * 0.5;

function roof(g: Geo, r: Rng): void {
  const tone = (u: number, k: number): [Ramp, number] | null => {
    const q = hole(u, k), p = patch(u, k), [x, y] = slope(u, k);
    // (None where the porch runs into it.)
    if (q < 1 || (Math.abs(x) < Q.w / 2 + 0.2 && y < Q.ridge - 0.9 - Math.abs(x) * 0.96)) return null;
    // A mended square of newer straw; moss where the damp sits; black and rotten round the hole.
    if (u > 0.1 + 0.012 * Math.sin(k * 31) && u < 0.225 + 0.016 * Math.sin(k * 43 + 1) && k > 0.3 + 0.03 * Math.sin(u * 140) && k < 0.72 + 0.05 * Math.sin(u * 170)) return [NEWER, 0];
    if (q < 1.35) return [THATCH, -0.26];
    if (p > 0.5 - k * 0.2) return [MOSS, 0];
    return [THATCH, (p < -0.5 ? 0.07 : 0) - (k > 0.9 ? 0.1 : 0)];
  };
  straw(g, slope, w + 1.8, 17, r, tone);
  brow(g, Array.from({ length: 33 }, (_, i) => slope(i / 32, 1, 0.1)).filter((p) => p[0] < -Q.w / 2 - 0.1), r, 0.6, 0.4), brow(g, Array.from({ length: 33 }, (_, i) => slope(i / 32, 1, 0.1)).filter((p) => p[0] > Q.w / 2 + 0.1), r, 0.6, 0.4);
  // Under the hole: the dark, the rafters still up and the laths hanging off them.
  g.quad(slope(0.64, 0.68, -1.6), slope(0.83, 0.68, -1.6), slope(0.83, 0.18, -1.6), slope(0.64, 0.18, -1.6), CHAR, -0.6);
  for (let i = 0; i < 6; i++) { const u = 0.672 + i * 0.026, cut = i === 3 ? 0.42 : 0.68; g.beam(slope(u, 0.2, -0.3), slope(u + 0.002, cut, -0.3), 0.26, TIMBER, 0.16); }
  for (let i = 0; i < 7; i++) { const k = 0.26 + i * 0.058, a = 0.668 + r.range(0, 0.04), b = i % 3 === 1 ? 0.735 : 0.8 - r.range(0, 0.03); g.beam(slope(a, k, -0.12), slope(b, k + (i % 3 === 1 ? 0.05 : 0.004), i % 3 === 1 ? -0.5 : -0.12), 0.11, PLANK, 0.1); }
  // The far slope, for its shadow; then the ridge's own cap, pegged down in crosses.
  const far: Sheet = (u, k) => { const p = slope(1 - u, k); return [p[0], p[1], 2 * MID - p[2]]; };
  for (let i = 0; i < 10; i++) for (let k = 0; k < 3; k++) if (hole(1 - (i + 0.5) / 10, 0.43) > 1.6 || k !== 1) g.quad(far(i / 10, (k + 1) / 3), far((i + 1) / 10, (k + 1) / 3), far((i + 1) / 10, k / 3), far(i / 10, k / 3), THATCH, -0.2);
  for (let i = 0, n = 64; i < n; i++) {
    const a = i / n, b = (i + 1.25) / n, l = 0.085 + r.range(-0.014, 0.014);
    if (b < 1) g.quad(slope(a, l, 0.2), slope(b, l, 0.2), slope(b, -0.012, 0.3), slope(a, -0.012, 0.3), THATCH, 0.02 + r.range(-0.16, 0.1));
    if (i % 2 === 0 && b < 1) g.beam(slope(a, l * 0.9, 0.3), slope(b + 0.008, 0.012, 0.36), 0.07, HAY, -0.1), g.beam(slope(b + 0.008, l * 0.9, 0.3), slope(a, 0.012, 0.36), 0.07, HAY, -0.1);
  }
  // The half hips at the ends, and the gables under them.
  for (const s of [-1, 1]) {
    const u = s < 0 ? 0 : 1, top = slope(u, 0, 0.1), hipF = slope(u, HIP, 0.1), hipB: V = [hipF[0], hipF[1], 2 * MID - hipF[2]];
    const end: Sheet = (q, k, o = 0) => { const a = s > 0 ? hipF : hipB, b = s > 0 ? hipB : hipF, f = [a[0] + (b[0] - a[0]) * q, a[1], a[2] + (b[2] - a[2]) * q]; return [top[0] + (f[0] - top[0]) * k + s * o, top[1] + (f[1] - top[1]) * k + o * 0.4, top[2] + (f[2] - top[2]) * k]; };
    straw(g, end, 7, 6, r, (q, k) => [patch(q + 3, k) > 0.45 ? MOSS : THATCH, 0]);
    const { P } = s > 0 ? face([X, 0], [X, -d]) : face([-X, -d], [-X, 0]), up = (q: number) => Math.min(hipF[1] - 0.2, FEET + (R - FEET) * (1 - Math.abs(q - d / 2) / (d / 2 + OUT)) - 0.25);
    stones(g, P, 0, d, -1.6, FOOT, r, OLDSTONE), boards(g, P, 0, d, FOOT, up, r, () => r.next() < 0.03);
    for (const q of [0.15, d / 2, d - 0.15]) g.beam(P(q, FOOT, 0.1), P(q, up(q), 0.1), 0.42, TIMBER, 0.05);
    g.beam(P(0, FOOT + 0.1, 0.12), P(d, FOOT + 0.1, 0.12), 0.36, TIMBER), g.beam(P(0, E, 0.12), P(d, E, 0.12), 0.36, TIMBER);
    // (The thatch's edge down the verge.)
    for (let i = 0; i < 16; i++) { const k0 = HIP + ((1 - HIP) * i) / 16, k1 = HIP + ((1 - HIP) * (i + 1.2)) / 16, a = slope(u, k0, 0.12), b = slope(u, Math.min(1, k1), 0.12), q: Ramp = THATCH, j = r.range(-0.24, 0); s > 0 ? g.quad([b[0], b[1] - 0.6, b[2] - 0.3], [a[0], a[1] - 0.6, a[2] - 0.3], a, b, q, j) : g.quad([a[0], a[1] - 0.6, a[2] - 0.3], [b[0], b[1] - 0.6, b[2] - 0.3], b, a, q, j); }
  }
}

/** The long front either side of the porch: stone, boards, slits to let the corn breathe. */
function front(g: Geo, r: Rng): void {
  for (const [a, b] of [[-X, -Q.w / 2], [Q.w / 2, X]] as const) {
    const { P, L } = face([a, 0], [b, 0]), slit = (u: number) => Math.abs((u % 3.5) - 1.75) < 0.17;
    stones(g, P, 0, L, -1.6, FOOT, r, OLDSTONE, 0.86, undefined), boards(g, P, 0, L, FOOT, () => E, r, (u) => a > 0 && u > 6.9 && u < 8.2);
    for (let u = 1.75; u < L; u += 3.5) if (slit(u)) g.quad(P(u - 0.2, 3.3, 0.14), P(u + 0.2, 3.3, 0.14), P(u + 0.2, 4.9, 0.14), P(u - 0.2, 4.9, 0.14), CHAR, -0.5), g.beam(P(u - 0.3, 3.2, 0.2), P(u + 0.3, 3.2, 0.2), 0.16, TIMBER, 0.14);
    // Stone buttresses, stepped, a post over each and a brace to the plate.
    for (let u = 0; u <= L + 0.1; u += L / 3) {
      const q = Math.max(0.45, Math.min(L - 0.45, u)), x = a + q;
      g.box(x, -1.6, 0.42, 0.9, 3.2, 0.9, OLDSTONE, -0.04), stones(g, face([x - 0.45, 0.88], [x + 0.45, 0.88]).P, 0, 0.9, -1.2, 1.55, r, OLDSTONE, 0.66);
      g.quad([x - 0.45, 1.6, 0.87], [x + 0.45, 1.6, 0.87], [x + 0.45, 2.2, 0], [x - 0.45, 2.2, 0], OLDSTONE, 0.02);
      g.beam(P(q, FOOT - 0.1, 0.14), P(q, E, 0.14), 0.4, TIMBER, r.range(0, 0.1));
      if (q < L - 1) g.beam(P(q + 0.1, E - 1.7, 0.12), P(q + 1.5, E - 0.1, 0.12), 0.24, TIMBER, 0.06);
    }
    g.beam(P(0, FOOT + 0.1, 0.13), P(L, FOOT + 0.1, 0.13), 0.34, TIMBER, 0.04), g.beam(P(0, E - 0.5, 0.13), P(L, E - 0.5, 0.13), 0.34, TIMBER, -0.08);
  }
}

/** The porch: two stone piers, a beam a tree went into, boards over it, its own thatch running back into the roof. */
function porch(g: Geo, r: Rng): void {
  const W = Q.w / 2, z = Q.d, G = Q.gap / 2, top = Q.high, o = 0.95, low = Q.eave - 0.8, line = (x: number) => Q.ridge - 0.35 + (low - Q.ridge) * (Math.abs(x) / (W + o));
  const deep = (y: number) => MID + ((R - y) / (R - FEET)) * (OUT - MID) - 0.3;
  for (const s of [-1, 1]) {
    const a = s < 0 ? -W : G, b = s < 0 ? -G : W;
    stones(g, face([a, z], [b, z]).P, 0, b - a, -1, top, r, STONE, 0.94), stones(g, s > 0 ? face([W, z], [W, 0]).P : face([-W, 0], [-W, z]).P, 0, z, -1, Q.eave - 0.4, r, STONE, 0.94);
    // The pier's inner face, and the pale worn corner the wheels have caught.
    stones(g, s < 0 ? face([-G, z], [-G, -2.5]).P : face([G, -2.5], [G, z]).P, 0, z + 2.5, 0, top + 0.4, r, STONE, 0.94);
    for (let y = 0; y < top - 0.3; y += 0.72) { const l = (Math.round(y / 0.72) % 2 ? 0.75 : 0.45); g.box(s * (G + l / 2), y, z + 0.02, l, 0.66, 0.24, OLDSTONE, r.range(-0.1, 0.12)); }
    g.limb([[s * (G + 0.35), 0, z + 0.3], [s * (G + 0.28), 0.95, z + 0.2]], [0.36, 0.22], OLDSTONE, 6);
    const side: Sheet = (u, k, q = 0) => { const y = Q.ridge + (low - Q.ridge) * k, zb = deep(y), zf = z + 1 - 0.1 * Math.sin(k * 3), t = s > 0 ? u : 1 - u; return [s * (W + o) * k + s * q * 0.6, y + q * 0.7 - 0.12 * Math.sin(3.14 * k), zf + (zb - zf) * t]; };
    straw(g, side, 7, 9, r, (u, k) => [patch(u + s, k) > 0.5 ? MOSS : THATCH, 0]);
    // The straw's cut edge over the gable, and the board under it.
    const F = s > 0 ? 0 : 1, V0 = (k: number, q: number): V => side(F, k, q);
    for (let i = 0; i < 18; i++) { const p = V0(i / 18, 0.12), q = V0((i + 1.15) / 18, 0.12), j = r.range(-0.2, 0.06), pts: V[] = [[p[0], p[1] - 0.62, p[2] - 0.12], [q[0], q[1] - 0.62, q[2] - 0.12], q, p]; s > 0 ? g.quad(pts[0], pts[1], pts[2], pts[3], THATCH, j, 0.44) : g.quad(pts[1], pts[0], pts[3], pts[2], THATCH, j, 0.44); }
    g.beam([0, line(0) - 0.25, z + 0.34], [s * (W + 0.7), line(W + 0.7) - 0.25, z + 0.34], 0.36, TIMBER, 0.12);
  }
  // The great beam, bowed; boards over it with an owl's hole; the dark inside with its own beams, and a fire somewhere behind.
  g.limb([[-W - 0.2, top + 0.3, z + 0.12], [0, top + 0.14, z + 0.16], [W + 0.2, top + 0.34, z + 0.12]], [0.42, 0.4, 0.42], TIMBER, 4, (k) => (k % 2 ? 0.1 : 0), Math.PI / 4);
  const { P } = face([-W, z], [W, z]);
  boards(g, P, 0, Q.w, top + 0.3, (u) => Math.max(top + 0.5, line(u - W) - 0.1), r, (u) => u > 5.9 && u < 6.4, 0.5);
  g.beam(P(1.9, top + 0.5, 0.16), P(W - 0.5, 9.4, 0.16), 0.26, TIMBER, 0.1), g.beam(P(Q.w - 1.9, top + 0.5, 0.16), P(W + 0.5, 9.4, 0.16), 0.26, TIMBER, 0.1), g.beam(P(W, 9.9, 0.14), P(W, 11, 0.14), 0.3, TIMBER, 0.06);
  for (let i = 0; i < 9; i++) { const a = (i / 9) * 6.283, b = ((i + 1) / 9) * 6.283; g.tri([0, 9.2, z + 0.2], [Math.cos(a) * 0.44, 9.2 + Math.sin(a) * 0.48, z + 0.2], [Math.cos(b) * 0.44, 9.2 + Math.sin(b) * 0.48, z + 0.2], CHAR, -0.5); }
  g.quad([-G, 0, -2.4], [G, 0, -2.4], [G, top + 0.4, -2.4], [-G, top + 0.4, -2.4], CHAR, -0.6), g.quad([-G, 0.03, z], [G, 0.03, z], [G, 0.03, -2.4], [-G, 0.03, -2.4], TIMBER, -0.5);
  g.beam([1.6, 0, -2.2], [1.65, top, -2.2], 0.44, CHAR, 0.12), g.beam([1.6, 4, -2.15], [-0.4, top, -2.15], 0.3, CHAR, 0.12);
  // Two pair of eyes over the carts.
  for (const [x, y] of [[-0.7, 4.3], [1.9, 3.7]]) for (const s of [-0.13, 0.13]) g.quad([x + s - 0.07, y, -1.2], [x + s + 0.07, y + 0.02, -1.2], [x + s + 0.07, y + 0.11, -1.2], [x + s - 0.07, y + 0.1, -1.2], LIT);
}

export function barn(g: Geo, o: Thing): void {
  const r = new Rng(1201);
  g.at(o.x, 0, o.y);
  roof(g, r), front(g, r), porch(g, r);
  // What has come down through the hole and off the eave.
  heap(g, 7.4, 1.7, 1.7, 0.8, r, THATCH, 110), litter(g, 8.2, 2, 3.2, 1.6, 90, r, HAY), litter(g, -9, 1.6, 4, 0.9, 40, r, THATCH), litter(g, 0, Q.d + 2.6, 4.6, 2, 120, r, HAY, 0.07);
}
