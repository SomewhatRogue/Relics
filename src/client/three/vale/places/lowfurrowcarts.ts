/** Lowfurrow's carts: the harvest wagon left half loaded, the pair dragged across the barn's way in, and a leaf of its doors. */
import { Rng } from '../../../../shared/rng';
import type { Thing } from '../../../../shared/vale/things';
import type { Geo, V } from '../geo';
import { CLOTH, HAY, PLANK, TIMBER } from '../ramps';
import { IRON, ROPE, WICKER, face, litter, sheaf, wheel } from './lowfurrowkit';

/** A wagon's bed, `l` long and `w` across, floor at `y`: planked, its rails leaning out, ladders at both ends if it carries corn. */
function bed(g: Geo, r: Rng, l: number, w: number, y: number, ladders: boolean): void {
  const X = l / 2, Z = w / 2;
  for (let i = 0, n = Math.round(l / 0.5); i < n; i++) g.box(-X + ((i + 0.5) * l) / n, y, 0, l / n - 0.05, 0.14, w, PLANK, r.range(-0.16, 0.04));
  g.beam([-X, y - 0.12, Z - 0.2], [X, y - 0.12, Z - 0.2], 0.24, TIMBER, 0.04);
  for (const s of [-1, 1]) {
    for (const [q, o] of [[0.36, 0.06], [0.78, 0.16]]) g.beam([-X - 0.1, y + q, s * (Z + o)], [X + 0.1, y + q, s * (Z + o)], 0.26, PLANK, r.range(-0.1, 0.06), 0.12);
    for (let i = 0; i <= 5; i++) { const x = -X + (i * l) / 5; g.beam([x, y - 0.1, s * Z], [x, y + 1.02, s * (Z + 0.24)], 0.13, TIMBER, 0.08); }
  }
  if (ladders) for (const s of [-1, 1]) {
    for (const z of [-Z * 0.7, 0, Z * 0.7]) g.beam([s * X, y + 0.1, z], [s * (X + 0.95), y + 2.5, z], 0.15, PLANK, 0.02);
    for (const k of [0.36, 0.68, 0.96]) g.beam([s * (X + 0.95 * k), y + 0.1 + 2.4 * k, -Z * 0.8], [s * (X + 0.95 * k), y + 0.1 + 2.4 * k, Z * 0.8], 0.13, PLANK, 0.06);
  }
}

export function wagon(g: Geo, o: Thing): void {
  const r = new Rng(611), l = 5.2, w = 2.2;
  g.at(o.x, 0, o.y, o.t ?? 0);
  bed(g, r, l, w, 1.25, true);
  for (const z of [w / 2 + 0.22, -w / 2 - 0.22]) wheel(g, -1.7, 1.02, z, 1.02, r), wheel(g, 1.75, 0.82, z, 0.82, r);
  for (const x of [-1.7, 1.75]) g.beam([x, 0.9, -1.3], [x, 0.9, 1.3], 0.22, TIMBER);
  // The shafts on the ground, the harness still on them.
  for (const z of [-0.55, 0.55]) g.limb([[2.7, 1.05, z], [4.2, 0.46, z * 1.05], [6, 0.1, z * 0.9]], [0.12, 0.1, 0.07], PLANK, 5, () => 0.04);
  g.beam([4.4, 0.42, -0.6], [4.4, 0.42, 0.6], 0.1, ROPE), g.limb([[5, 0.12, 0.6], [5.5, 0.08, 1.1], [5.1, 0.07, 1.5], [4.4, 0.08, 1.2]], [0.05, 0.05, 0.05, 0.05], ROPE, 4);
  // Loaded from the tail, butts out, to where they stopped; the last pitched up and never laid.
  for (let row = 0; row < 3; row++) for (let i = 0; i < 6 - row * 1.4; i++) { const x = -2.35 + i * 0.62 + row * 0.1, y = 1.72 + row * 0.62, j = r.range(-0.1, 0.1); sheaf(g, [x + j, y, 1.34 - row * 0.1], [x - j, y + 0.12, -0.5], r, 0.37); }
  for (let i = 0; i < 4; i++) sheaf(g, [-2.5 + i * 0.5, 1.8 + (i % 2) * 0.5, -0.3], [-2.4 + i * 0.5, 1.9 + (i % 2) * 0.5, -1.4], r, 0.36);
  sheaf(g, [1.5, 1.6, 0.7], [0.4, 2.3, 0.2], r, 0.35), sheaf(g, [2.1, 0.34, 2.2], [0.9, 0.36, 2.7], r, 0.36), sheaf(g, [0.1, 0.34, 2.5], [-0.9, 0.36, 2], r, 0.34);
  // The fork still standing in the load.
  g.limb([[0.6, 2.2, 0.9], [1.4, 4.5, 1.3]], [0.06, 0.05], PLANK, 5, () => 0.14);
  litter(g, 0.6, 2, 3.4, 1.5, 70, r), litter(g, -3.4, 0.4, 1.2, 1.4, 30, r);
}

/** The way in, blocked: a wagon broadside, a cart thrown over on top of it, and whatever was to hand rammed between. */
export function block(g: Geo, o: Thing): void {
  const r = new Rng(733);
  g.at(o.x, 0, o.y, 0.05);
  bed(g, r, 5.4, 1.9, 1.15, false);
  wheel(g, -1.75, 1, 1.18, 1, r), wheel(g, 1.65, 0.96, 1.18, 0.96, r, 0.4);
  // The upturned cart: its floor to the sky, its wheels in the air, one shaft snapped.
  g.at(o.x + 0.3, 2.15, o.y - 0.15, -0.09);
  for (let i = 0; i < 8; i++) g.box(-1.9 + i * 0.54, 0.62, 0, 0.5, 0.15, 1.8, PLANK, r.range(-0.16, 0.06));
  for (const y of [0.1, 0.42]) g.beam([-2.2, y, 0.98], [2.2, y + 0.04, 0.98], 0.28, PLANK, r.range(-0.12, 0.04), 0.14);
  for (const x of [-2.1, -0.7, 0.7, 2.1]) g.beam([x, -0.1, 1.04], [x, 0.75, 1], 0.14, TIMBER, 0.1);
  g.beam([0, 0.98, -1.1], [0, 0.98, 1.2], 0.22, TIMBER), wheel(g, 0, 1, 1.06, 1, r, 0.2), wheel(g, 0.05, 1, -1.05, 0.98, r, 0.2);
  g.limb([[2.2, 0.55, 0.6], [3.4, 1.15, 0.8]], [0.12, 0.09], PLANK, 5), g.limb([[2.2, 0.55, -0.6], [4, 1.5, -0.4]], [0.12, 0.07], PLANK, 5);
  g.at(o.x, 0, o.y, 0);
  // Under and between: a harrow on edge, sacks, sheaves, a hurdle, a barrel; stakes cut sharp and set outward.
  for (let i = 0; i < 4; i++) g.beam([-0.9 + i * 0.52, 0.05, 1.32], [-0.6 + i * 0.52, 1.75, 1.1], 0.15, TIMBER, 0.08);
  for (let i = 0; i < 4; i++) { const y = 0.25 + i * 0.42; g.beam([-1 + i * 0.07, y, 1.36 - i * 0.05], [1.05 + i * 0.07, y, 1.36 - i * 0.05], 0.13, PLANK, 0.08); for (let k = 0; k < 4; k++) g.tri([-0.8 + k * 0.52, y - 0.05, 1.42], [-0.72 + k * 0.52, y - 0.05, 1.42], [-0.74 + k * 0.52, y - 0.14, 1.78], IRON, 0.1); }
  for (const [x, y, z, s] of [[-2.7, 0.36, 1.5, 0.52], [-2.05, 0.3, 1.8, 0.44], [-2.4, 0.95, 1.35, 0.44], [2.5, 0.36, 1.55, 0.5]]) g.lump(x, y, z, s, s * 0.78, s * 0.7, CLOTH, r, 0.12, 0.06), g.lump(x + 0.1, y + s * 0.8, z, 0.12, 0.16, 0.1, CLOTH, r, 0.1);
  sheaf(g, [1.2, 1.75, 1.15], [2.5, 1.95, 1.05], r, 0.34), sheaf(g, [-0.6, 1.75, 1.2], [-1.9, 1.85, 1.1], r, 0.34);
  g.limb([[2.95, 0, 1.2], [2.95, 0.55, 1.2], [2.95, 1.15, 1.2]], [0.4, 0.5, 0.4], PLANK, 9, (k) => (k % 3) * 0.08 - 0.1);
  for (const [x, l, q] of [[-3.3, 2.7, -0.5], [-1.3, 2.4, 0.2], [0.5, 2.9, -0.25], [1.9, 2.5, 0.4], [3.6, 2.6, 0.45]]) { const a: V = [x, 0, 1.2], b: V = [x + q, l * 0.62, 1.4 + l * 0.6]; g.limb([a, [a[0] + (b[0] - a[0]) * 0.86, b[1] * 0.86, 1.2 + (b[2] - 1.2) * 0.86], b], [0.13, 0.11, 0.02], PLANK, 5, () => 0.08); }
  litter(g, 0, 2.6, 4, 1, 60, r, HAY, 0.08);
}

/** One of the barn's doors, off its hinges and on its side against the wall. */
export function leaf(g: Geo, o: Thing): void {
  const r = new Rng(787), L = 6.4, H = 2.8, { P } = face([-L / 2, 0.5], [L / 2, 0.5]), lean = (u: number, y: number, q = 0): V => { const p = P(u, y, q); return [p[0], p[1], p[2] + 0.55 - y * 0.3]; };
  g.at(o.x, 0, o.y, 0.03);
  for (let i = 0; i < 6; i++) g.quad(lean(r.range(0, 0.12), (i * H) / 6 + 0.02), lean(L - r.range(0, 0.2), (i * H) / 6 + 0.02), lean(L - r.range(0, 0.2), ((i + 1) * H) / 6 - 0.02), lean(r.range(0, 0.12), ((i + 1) * H) / 6 - 0.02), PLANK, r.range(-0.16, 0.06));
  for (const u of [0.7, L / 2, L - 0.7]) g.beam(lean(u, 0.05, 0.08), lean(u, H - 0.05, 0.08), 0.32, TIMBER, 0.12);
  g.beam(lean(0.8, 0.2, 0.1), lean(L / 2 - 0.1, H - 0.2, 0.1), 0.26, TIMBER, 0.08), g.beam(lean(L / 2 + 0.1, 0.2, 0.1), lean(L - 0.8, H - 0.2, 0.1), 0.26, TIMBER, 0.08);
  for (const u of [0.7, L - 0.7]) g.beam(lean(u, 1.1, 0.24), lean(u, H + 0.35, 0.2), 0.12, IRON, -0.05);
  g.quad(lean(0, H), lean(L, H), [L / 2, H, 0.05], [-L / 2, H, 0.05], PLANK, -0.1);
  g.limb([[-3.7, 0, 0.9], [-3.6, 0.5, 0.9]], [0.42, 0.5], WICKER, 9, (k, i) => ((k + i) % 2 ? 0.1 : -0.12));
}
