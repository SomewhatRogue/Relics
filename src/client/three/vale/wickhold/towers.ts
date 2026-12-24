/**
 * What the Gate Road passes: the mage's old tower, round, leaning a little, a light in its cap no fire makes; the barred keep, square
 * and shut; the granary on its stone feet, once the fields are farmed. First buildings; the landmark slice makes them splendid.
 */
import { Rng } from '../../../../shared/rng';
import type { Thing } from '../../../../shared/vale/things';
import type { Geo, Ramp, V } from '../geo';
import { IRON, boards } from '../places/lowfurrowkit';
import { CHAR, OLDSTONE, PLANK, STONE, TIMBER } from '../ramps';
import { DARK, GILT, SLATE, cover, door, face, gable, lamp, patch, quoins, roof, sign, spot, stones, window } from './kit';
import { buttress } from './masonry';
import { merlons } from './rampart';

/** Witch light: the only cold bright thing in town. */
export const WITCH: Ramp = [0x2a3f78, 0x4a6ab4, 0x7a9ade, 0xaac4f4, 0xe0ecff];
export function magetower(g: Geo, t: Thing): void {
  const r = new Rng(863), { w, d } = t.more as { w: number; d: number }, C = -d / 2, H = 17, n = 12, lean = 0.028, rad = (y: number) => (w / 2 - 0.05) * (y > 14.2 ? 1.16 : 1 - y * 0.012), on = (a: number, y: number, o = 0): V => [Math.cos(a) * (rad(y) + o) + y * lean, y, C + Math.sin(a) * (rad(y) + o)];
  g.at(t.x, 0, t.y);
  for (let i = 0; i < n; i++) {
    const a = (i / n) * 6.2832, b = ((i + 1) / n) * 6.2832, m = (a + b) / 2;
    if (Math.sin(m) < -0.3) continue;
    for (let y = -0.5; y < H; y += 2.1) { const y1 = Math.min(H, y + 2.1), p = on(b, y), q = on(a, y), f = face([p[0], p[2]], [q[0], q[2]]); stones(g, f.P, 0, f.L, y, y1, r, y > 14 ? STONE : OLDSTONE, 1); }
    // The jettied top on its corbels; the cap, slate, bent at the tip.
    g.quad(on(b, 14, -0.1), on(a, 14, -0.1), on(a, 14.7), on(b, 14.7), STONE, -0.1);
    const eave = (k: number): V => { const p = on(k, H - 0.3, 0.7); return p; }, mid = (k: number): V => [Math.cos(k) * 1.6 + H * lean + 0.2, H + 4.4, C + Math.sin(k) * 1.6], tip: V = [H * lean + 1.3, H + 8.6, C + 0.2];
    cover(g, mid(b), mid(a), eave(a), eave(b), r, { ramp: SLATE, moss: 0.24 }), cover(g, tip, tip, mid(a), mid(b), r, { ramp: SLATE, row: 0.9 });
  }
  g.beam([H * lean + 1.3, H + 8.4, C + 0.2], [H * lean + 1.5, H + 9.8, C + 0.2], 0.12, CHAR, 0.2), g.limb([[H * lean + 1.5, H + 9.6, C + 0.2], [H * lean + 1.5, H + 9.9, C + 0.2], [H * lean + 1.5, H + 10.2, C + 0.2]], [0.05, 0.28, 0.05], GILT, 6);
  // Its windows: slits up the stair, then three tall ones round the top, lit blue.
  const pane = (a: number, y: number, wd: number, h: number, ramp: Ramp) => { const s = wd / 2 / rad(y), q = (k: number, yy: number, o: number) => on(a + k, yy, o); g.quad(q(s, y, 0.16), q(-s, y, 0.16), q(-s, y + h, 0.16), q(s, y + h, 0.16), ramp, 0, 0.8); for (const [p, e] of [[q(s * 1.35, y - 0.1, 0.2), q(s * 1.35, y + h + 0.1, 0.2)], [q(-s * 1.35, y - 0.1, 0.2), q(-s * 1.35, y + h + 0.1, 0.2)], [q(s * 1.6, y - 0.12, 0.24), q(-s * 1.6, y - 0.12, 0.24)], [q(s * 1.5, y + h + 0.1, 0.22), q(-s * 1.5, y + h + 0.1, 0.22)]]) g.beam(p, e, 0.2, STONE, 0.1); };
  pane(1.9, 5, 0.5, 1.4, DARK), pane(1.25, 8.4, 0.5, 1.4, WITCH), pane(2, 11.2, 0.5, 1.4, DARK);
  for (const a of [0.7, 1.57, 2.45]) pane(a, 14.9, 1, 1.6, WITCH);
  // The door in a stone porch, two steps; a chain of brass moons over it.
  const f = face([-1.6, 0.05], [1.6, 0.05]);
  stones(g, f.P, 0, 3.2, -0.4, 4, r, STONE, 0.8), g.quad([-1.8, 4, 0.2], [1.8, 4, 0.2], [1.5, 4.7, -0.7], [-1.5, 4.7, -0.7], STONE, 0.08), door(g, f.P, 1.6, r, 1.7, 2.8, { trim: OLDSTONE });
  for (let i = 0; i < 5; i++) g.limb([[-0.9 + i * 0.45, 3.35 + Math.abs(i - 2) * 0.1, 0.24], [-0.9 + i * 0.45, 3.35 + Math.abs(i - 2) * 0.1, 0.3]], [0.13 + (i === 2 ? 0.08 : 0), 0.13 + (i === 2 ? 0.08 : 0)], GILT, 8);
  sign(g, f.P, 3.4, 3.2, (q) => { for (let i = 0; i < 5; i++) { const a = 1.5708 + (i / 5) * 6.2832, b = a + 0.62, c = a - 0.62; g.tri(q(0, 0), q(Math.cos(c) * 0.22, Math.sin(c) * 0.22), q(Math.cos(a) * 0.55, Math.sin(a) * 0.55), GILT, 0, 0.8), g.tri(q(0, 0), q(Math.cos(a) * 0.55, Math.sin(a) * 0.55), q(Math.cos(b) * 0.22, Math.sin(b) * 0.22), GILT, 0, 0.95); } }, 1.2);
}

export function keep(g: Geo, t: Thing): void {
  const r = new Rng(877), { w, d } = t.more as { w: number; d: number }, W = w / 2, H = 15, f = face([-W, 0], [W, 0]);
  g.at(t.x, 0, t.y);
  for (const q of [f, face([-W, -d], [-W, 0]), face([W, 0], [W, -d])]) { stones(g, q.P, 0, q.L, -0.5, H, r, OLDSTONE, 1.35), merlons(g, (u, y, o = 0) => q.P(u, y, o + 0.25), 0, q.L, H, r), g.quad(q.P(0, H - 0.4, 0.3), q.P(q.L, H - 0.4, 0.3), q.P(q.L, H, 0.3), q.P(0, H, 0.3), STONE, 0.06); for (const u of [0.8, q.L - 0.8]) buttress(g, q.P, u, 1.5, 0.75, -0.5, H - 2.5, r, STONE); for (const [u, y] of [[q.L * 0.32, 5], [q.L * 0.68, 5], [q.L * 0.5, 9.4], [q.L * 0.26, 11.6], [q.L * 0.74, 11.6]]) window(g, q.P, u, y, 0.45, 1.8, r, 'dark', STONE, 0); }
  // The turret at its back corner; the door, iron, barred across and across again.
  const c = face([W - 3, -1.2], [W + 0.1, -1.2]); stones(g, c.P, 0, c.L, H, H + 5, r, OLDSTONE, 1.1), merlons(g, c.P, 0, c.L, H + 5, r), window(g, c.P, 1.5, H + 2, 0.5, 1.6, r, 'dark', STONE, 0);
  const e = face([W - 3, -4], [W - 3, -1.2]); stones(g, e.P, 0, e.L, H, H + 5, r, OLDSTONE, 1.1);
  g.box(0, -0.4, 0.35, 4.4, 4.7, 0.7, STONE, 0), quoins(g, (u, y, o = 0) => f.P(W - 2.2 + u, y, o + 0.7), 0, 1, 0, 4.2, r, OLDSTONE), quoins(g, (u, y, o = 0) => f.P(W - 2.2 + u, y, o + 0.7), 4.4, -1, 0, 4.2, r, OLDSTONE);
  door(g, (u, y, o = 0) => f.P(u, y, o + 0.68), W, r, 2.3, 3.2, { ramp: IRON, trim: OLDSTONE, step: 0.6 });
  for (const y of [1, 2.2]) g.beam([-1.6, y, 1.05], [1.6, y, 1.05], 0.3, TIMBER, 0.12);
}

export function granary(g: Geo, t: Thing): void {
  const r = new Rng(881), { w, d } = t.more as { w: number; d: number }, W = w / 2, U = 1.3, E = 5, R = 9.4, f = face([-W, 0], [W, 0]);
  g.at(t.x, 0, t.y);
  for (const x of [-W + 0.5, 0, W - 0.5]) for (const z of [-0.4, -d + 0.5]) g.limb([[x, -0.3, z], [x, 0.9, z], [x, 0.92, z], [x, U, z]], [0.38, 0.24, 0.62, 0.5], OLDSTONE, 7, (k) => (k % 3) * 0.06 - 0.05);
  g.quad([-W, 0.02, -0.3], [W, 0.02, -0.3], [W, U, -0.3], [-W, U, -0.3], CHAR, -0.4), g.beam([-W - 0.1, U + 0.1, 0], [W + 0.1, U + 0.1, 0], 0.36, TIMBER, 0.08);
  for (const q of [f, face([-W, -d], [-W, 0]), face([W, 0], [W, -d])]) boards(g, q.P, 0, q.L, U + 0.2, () => E, r), g.beam(q.P(0, 3.2, 0.12), q.P(q.L, 3.2, 0.12), 0.24, TIMBER, 0.08);
  gable(g, f.P, w, E, R, r, PLANK, 1), roof(g, { x: 0, z: -d / 2, w, d, eave: E, ridge: R, along: 'z', roof: 'thatch' }, r);
  door(g, (u, y, o = 0) => f.P(u, y + U + 0.1, o + 0.08), W, r, 1.6, 2.5, { step: 0 });
  for (let i = 0; i < 4; i++) g.box(0, 0, 1.1 - i * 0.3, 2, 0.34 * (i + 1), 0.34, OLDSTONE, r.range(-0.05, 0.06));
  lamp(g, f.P, W - 1.35, 3, 0.6);
  sign(g, f.P, w - 0.6, 3, (q) => { for (let i = 0; i < 4; i++) for (const s of [-1, 1]) g.beam(q(0, -0.1 + i * 0.16), q(s * 0.2, 0.04 + i * 0.16), 0.12, GILT, 0.1); g.beam(q(0, -0.55), q(0, 0.6), 0.09, GILT, 0); }, 1.2);
  void patch, void spot;
}
