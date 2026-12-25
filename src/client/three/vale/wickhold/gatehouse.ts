/**
 * The north gatehouse, from inside: two square towers and a room over the way, its great leaves thrown back, the portcullis up, the
 * valley's light through the arch. It held when the wall did not. A first building of its own shape; the landmark slice makes it splendid.
 */
import { Rng } from '../../../../shared/rng';
import { GATE } from '../../../../shared/vale/wickhold/plan';
import type { Thing } from '../../../../shared/vale/things';
import type { Geo, V } from '../geo';
import { CHAR, OLDSTONE, PLANK, STONE, TIMBER } from '../ramps';
import { DARK, RED, cage, cover, face, quoins, stones, window } from './kit';
import { merlons } from './rampart';

/** Its arch: half as wide as the way through, how high to its spring and its crown. */
const HALF = GATE.w / 2, SPRING = 3.7, CROWN = 6, TALL = 13.5, ROOM = 10.4;
const arch = (x: number) => SPRING + (CROWN - SPRING) * Math.sqrt(Math.max(0, 1 - (x / HALF) ** 2));

export function gatehouse(g: Geo, t: Thing): void {
  const r = new Rng(907), { w, d } = t.more as { w: number; d: number }, W = w / 2;
  g.at(t.x, 0, t.y);
  // The two towers.
  for (const s of [-1, 1]) {
    const a = s < 0 ? -W : HALF, b = s < 0 ? -HALF : W, f = face([a, 0.35], [b, 0.35]), L = b - a;
    stones(g, f.P, 0, L, -0.4, TALL, r, OLDSTONE, 1.05), quoins(g, f.P, 0, 1, 0, TALL, r, STONE, 1.2), quoins(g, f.P, L, -1, 0, TALL, r, STONE, 1.2);
    for (const [p, q] of [[[a, -d], [a, 0.35]], [[b, 0.35], [b, -d]]] as const) { const e = face(p, q); stones(g, e.P, 0, e.L, -0.4, TALL, r, OLDSTONE, 1.2); }
    merlons(g, (u, y, o = 0) => f.P(u, y, o + 0.22), 0, L, TALL, r, 0.7), g.quad(f.P(-0.1, TALL - 0.35, 0.28), f.P(L + 0.1, TALL - 0.35, 0.28), f.P(L + 0.1, TALL, 0.28), f.P(-0.1, TALL, 0.28), STONE, 0.05);
    window(g, f.P, L / 2, 5.2, 0.5, 1.7, r, 'dark', STONE, 0), window(g, f.P, L / 2, 9.4, 0.9, 1.4, r, s < 0 ? 'lit' : 'dark', STONE);
    // The guards' stair door, and a lamp by the way.
    if (s > 0) g.quad(f.P(0.9, 0, 0.12), f.P(2.2, 0, 0.12), f.P(2.2, 2.6, 0.12), f.P(0.9, 2.6, 0.12), PLANK, -0.14), g.beam(f.P(0.8, 2.7, 0.18), f.P(2.3, 2.7, 0.18), 0.3, STONE, 0.1);
    const q = f.P(s < 0 ? L - 0.5 : 0.5, 3.1, 0.75); g.beam([q[0], q[1] + 0.6, 0.3], [q[0], q[1] + 0.6, q[2]], 0.1, CHAR, 0.2), cage(g, q[0], q[1], q[2], 1.2);
  }
  // The room over the way, its arch in dressed stone, a row of windows, a little roof.
  const f = face([-HALF, 0], [HALF, 0]), n = 14;
  for (let i = 0; i < n; i++) {
    const x0 = -HALF + (i / n) * GATE.w, x1 = -HALF + ((i + 1) / n) * GATE.w, y0 = arch(x0), y1 = arch(x1), m = (x0 + x1) / 2, up = Math.max(y0, y1);
    g.quad([x0, y0, 0], [x1, y1, 0], [x1, up + 0.02, 0], [x0, up + 0.02, 0], OLDSTONE, -0.1), stones(g, f.P, x0 + HALF, x1 + HALF, up, ROOM, r, OLDSTONE, 1);
    // (The ring of the arch, and its underside running back into the dark.)
    const o = (x: number, k: number): V => { const y = arch(x), l = Math.hypot(x, y - SPRING + 0.6) || 1; return [x + (x / l) * k, y + ((y - SPRING + 0.6) / l) * k, 0.16]; };
    g.quad(o(x0, 0), o(x1, 0), o(x1, 0.62), o(x0, 0.62), STONE, r.range(-0.04, 0.12)), g.quad([x0, y0, 0], [x0, y0, -d], [x1, y1, -d], [x1, y1, 0], STONE, m < 0 ? -0.2 : -0.05);
  }
  for (let i = 0; i < 3; i++) window(g, f.P, 0.95 + i * 1.55, 7.6, 0.8, 1.5, r, i === 1 ? 'dark' : 'lit', STONE);
  cover(g, [-HALF, ROOM + 2.6, -2], [HALF, ROOM + 2.6, -2], [HALF, ROOM - 0.1, 0.5], [-HALF, ROOM - 0.1, 0.5], r, { ramp: [0x14171c, 0x232830, 0x363d47, 0x4f5761, 0x737b7c], moss: 0.2 });
  // The leaves thrown back against the way's sides, banded; the portcullis's teeth under the crown.
  for (const s of [-1, 1]) { const e = s < 0 ? face([-HALF + 0.15, 0.1], [-HALF + 0.15, -d + 0.6]) : face([HALF - 0.15, -d + 0.6], [HALF - 0.15, 0.1]); for (let i = 0; i < 6; i++) g.quad(e.P((i / 6) * e.L, 0.05, 0.05), e.P(((i + 0.94) / 6) * e.L, 0.05, 0.05), e.P(((i + 0.94) / 6) * e.L, SPRING, 0.05), e.P((i / 6) * e.L, SPRING, 0.05), PLANK, r.range(-0.12, 0.06)); for (const y of [0.8, 2.8]) g.beam(e.P(0, y, 0.12), e.P(e.L, y, 0.12), 0.2, CHAR, 0.2); }
  for (let i = 0; i < 8; i++) { const x = -HALF + 0.35 + i * 0.62; g.beam([x, arch(x) + 0.2, -0.9], [x, SPRING + 0.75, -0.9], 0.18, CHAR, 0.14); }
  g.beam([-HALF, SPRING + 1.05, -0.9], [HALF, SPRING + 1.05, -0.9], 0.16, CHAR, 0.14);
  // The town's banner down the front of the room, scorched at its foot.
  g.quad([-0.62, 6.35, 0.3], [0.62, 6.35, 0.3], [0.62, 7.4, 0.24], [-0.62, 7.4, 0.24], RED, -0.05), void DARK, void TIMBER;
}
