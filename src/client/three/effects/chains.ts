/** What is thrown and comes back (the room's `hooks`): the Warrior's spear on its chain, and the grappling hook. Links on edge and flat by turns, hanging while it flies, taut while it hauls. */
import type { Hook } from '../../../sim/types';
import type { Frame } from './frame';
import { type Kit, clamp } from './kit';
import { ASH, BLADE, BRASS, LEAD, SHADE, type Tones } from './ramps';
import { face, leaf, turned } from './turned';

const SHAFT = [-1.35, 0.022, 0.5, 0.034], HEAD = [0.46, 0.03, 0.6, 0.1, 0.76, 0.065, 1.05, 0], RING = [0.42, 0.052, 0.5, 0.052];
const BAR = [-0.3, 0.03, 0.12, 0.04], CLAW: Tones = [LEAD[1], LEAD[3], LEAD[4]], FLAT: Tones = [LEAD[3]], EDGE: Tones = [LEAD[1]];
/** How long a link is, the most there can be, and how high the thing flies. */
const LINK = 0.17, MOST = 60, UP = 1.05;

export function chains(e: Frame): void {
  for (const h of e.room.hooks ?? []) {
    const o = e.room.heroes.find((q) => q.id === h.owner);
    if (!o) continue;
    const { k } = e, [ox, oz] = e.at('h:' + o.id, o.x, o.y), g = e.floor(h.x, h.y), y = g + UP, l = Math.hypot(h.dx, h.dy) || 1, dx = h.dx / l, dz = h.dy / l, back = h.spear ? 1.3 : 0.3;
    // (From the hand that threw it, his right, to the butt of it.)
    const x0 = ox + dx * 0.35 - dz * 0.36, y0 = e.floor(ox, oz) + 1.65, z0 = oz + dz * 0.35 + dx * 0.36, x1 = h.x - dx * back, z1 = h.y - dz * back;
    links(k, x0, y0, z0, x1, y, z1, h.state === 'fly' ? 0.16 : h.state === 'back' ? 0.24 : 0.02);
    head(k, h, y, dx, dz);
    const w = Math.max(0.045, k.at(h.x, g, h.y) * 1.3);
    k.score(x1, z1, h.x, h.y, g + 0.035, w, w * 0.6, SHADE, 135);
  }
}
function links(k: Kit, x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, sag: number): void {
  const len = Math.hypot(x1 - x0, y1 - y0, z1 - z0), n = Math.max(2, Math.min(MOST, Math.round(len / LINK))), drop = Math.min(0.75, len * sag);
  let px = x0, py = y0, pz = z0;
  for (let i = 1; i <= n; i++) {
    const q = i / n, x = x0 + (x1 - x0) * q, y = y0 + (y1 - y0) * q - 4 * drop * q * (1 - q), z = z0 + (z1 - z0) * q;
    k.stroke(px, py, pz, x, y, z, i & 1 ? 0.034 : 0.016, i & 1 ? FLAT : EDGE, i & 1 ? 0.8 : 0.5);
    (px = x), (py = y), (pz = z);
  }
}
function head(k: Kit, h: Hook, y: number, dx: number, dz: number): void {
  face(dx, 0, dz, clamp(h.travelled, 0, 9) * 0.9);
  if (h.spear) {
    const x = h.x - dx * 0.8, z = h.y - dz * 0.8;
    turned(k, x, y, z, SHAFT, 5, ASH, 1, 0.8), turned(k, x, y, z, HEAD, 4, BLADE, 0.35, 1.2), turned(k, x, y, z, RING, 5, BRASS, 1, 1.1);
    // (The red rag bound under the head of his, knightarms.ts.)
    return leaf(k, x, y, z, 0.3, 0.46, 0.13, 1, 0.3, 0xa8241e, 0.08), leaf(k, x, y, z, 0.3, 0.46, 0.13, -1, 0.3, 0x7d1a17, 0.08);
  }
  turned(k, h.x, y, h.y, BAR, 4, LEAD, 1, 1);
  // Four claws, turned back.
  for (let i = 0; i < 4; i++) { const a = i * 1.571 + 0.785; leaf(k, h.x, y, h.y, 0.14, -0.14, 0.17, Math.cos(a), Math.sin(a), CLAW[i % 3], 0.02); }
}
