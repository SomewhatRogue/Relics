/** Stone with holes in it: arched windows and doorways cut in a wall, each a true recess (or right through, with the sky in it), its edge dressed. */
import type { Rng } from '../../../../shared/rng';
import type { Geo, Ramp } from '../geo';
import { DARK, STONEWORK, away, face, inShade, shade, stones, type Face } from './kit';

/** A hole: its middle, width, foot and whole height; `arch`: how much of the height is the pointed or round head. `fill`: what is seen in it. `through`: nothing. */
export interface Hole { u: number; w: number; y: number; h: number; arch?: number; fill?: Ramp; through?: boolean; deep?: number; round?: boolean }
const headAt = (h: Hole, u: number): number => { const k = Math.min(1, Math.abs(u - h.u) / (h.w / 2)), a = h.arch ?? 0; return h.y + h.h - a * (1 - (h.round ? Math.sqrt(1 - k * k) : Math.sqrt(1 - k ** 1.6))); };

export function pierced(g: Geo, P: Face, L: number, y0: number, y1: number, r: Rng, ramp: Ramp, size: number, holes: readonly Hole[], trim: Ramp = STONEWORK): void {
  const cuts = new Set<number>([0, L]);
  ramp = inShade(ramp, away(g, P));
  for (const h of holes) for (let i = 0; i <= 8; i++) cuts.add(h.u - h.w / 2 + (i / 8) * h.w);
  const us = [...cuts].filter((u) => u >= 0 && u <= L).sort((a, b) => a - b), at = (u: number) => holes.filter((h) => Math.abs(u - h.u) < h.w / 2).sort((p, q) => p.y - q.y), back = shade(ramp);
  for (let i = 1; i < us.length; i++) {
    const a = us[i - 1], b = us[i], m = (a + b) / 2;
    if (b - a < 1e-3) continue;
    let ya = y0, yb = y0;
    for (const h of at(m)) { if (h.y > ya) g.quad(P(a, ya), P(b, yb), P(b, h.y), P(a, h.y), back); (ya = headAt(h, a)), (yb = headAt(h, b)); }
    if (ya < y1) g.quad(P(a, ya), P(b, yb), P(b, y1), P(a, y1), back);
  }
  stones(g, P, 0, L, y0, y1, r, ramp, size, (u, y) => holes.some((h) => Math.abs(u - h.u) < h.w / 2 + size * 0.3 && y > h.y - size * 0.1 && y < headAt(h, Math.max(h.u - h.w / 2, Math.min(h.u + h.w / 2, u))) + size * 0.24));
  for (const h of holes) {
    const l = h.u - h.w / 2, q = h.u + h.w / 2, d = -(h.deep ?? 0.6), w = Math.min(0.5, 0.2 + h.w * 0.1), m = Math.max(5, Math.round(h.w / 0.34));
    if (!h.through) for (let i = 0; i < m; i++) { const a = l + (i / m) * h.w, b = l + ((i + 1) / m) * h.w; g.quad(P(a, h.y, d), P(b, h.y, d), P(b, headAt(h, b), d), P(a, headAt(h, a), d), h.fill ?? DARK); }
    g.quad(P(l, h.y, 0), P(l, h.y, d), P(l, headAt(h, l), d), P(l, headAt(h, l), 0), trim, -0.12), g.quad(P(q, h.y, d), P(q, h.y, 0), P(q, headAt(h, q), 0), P(q, headAt(h, q), d), trim, 0), g.quad(P(l, h.y, 0), P(q, h.y, 0), P(q, h.y, d), P(l, h.y, d), trim, 0.02);
    for (const s of [-1, 1]) { const e = s < 0 ? l : q, top = headAt(h, e); for (let y = h.y; y < top - 0.1; y += 0.66) { const y2 = Math.min(top, y + 0.61), k = w * r.range(0.85, 1.35); g.quad(P(s < 0 ? e - k : e, y, 0.12), P(s < 0 ? e : e + k, y, 0.12), P(s < 0 ? e : e + k, y2, 0.12), P(s < 0 ? e - k : e, y2, 0.12), trim, r.range(-0.02, 0.12)); } }
    for (let i = 0; i < m; i++) {
      const a = l + (i / m) * h.w, b = l + ((i + 0.94) / m) * h.w, f = 1 + (2 * w) / h.w, o = (u: number): [number, number] => [h.u + (u - h.u) * f, headAt(h, u) + w];
      g.quad(P(a, headAt(h, a), 0.12), P(b, headAt(h, b), 0.12), P(...o(b), 0.12), P(...o(a), 0.12), trim, r.range(-0.02, 0.14)), g.quad(P(b, headAt(h, b), 0), P(a, headAt(h, a), 0), P(a, headAt(h, a), d), P(b, headAt(h, b), d), trim, -0.24);
    }
  }
}
/** Leading over a lit window: uprights and bars as thin dark strips just before the glass. */
export function leads(g: Geo, P: Face, h: Hole, nx: number, ny: number): void {
  const d = -(h.deep ?? 0.6) + 0.06, l = h.u - h.w / 2;
  for (let i = 1; i < nx; i++) { const u = l + (i / nx) * h.w; g.quad(P(u - 0.05, h.y, d), P(u + 0.05, h.y, d), P(u + 0.05, headAt(h, u), d), P(u - 0.05, headAt(h, u), d), DARK, 0.2); }
  for (let i = 1; i < ny; i++) { const y = h.y + (i / ny) * h.h; let k = h.w / 2; while (k > 0.05 && headAt(h, h.u + k) < y) k -= 0.05; g.quad(P(h.u - k, y - 0.05, d), P(h.u + k, y - 0.05, d), P(h.u + k, y + 0.05, d), P(h.u - k, y + 0.05, d), DARK, 0.2); }
}
/** A stepped buttress against a wall at `u`: `w` wide, `o` out at the foot, up to `y`. */
export function buttress(g: Geo, P: Face, u: number, w: number, o: number, y0: number, y: number, r: Rng, ramp: Ramp = STONEWORK): void {
  const l = w / 2, mid = y0 + (y - y0) * 0.56;
  for (const [a, b, q] of [[y0, mid, o], [mid, y, o * 0.6]] as const) {
    stones(g, (s, h, k = 0) => P(u - l + s, h, q + k), 0, w, a, b, r, ramp, 0.8);
    g.quad(P(u - l, a, 0), P(u - l, a, q), P(u - l, b, q), P(u - l, b, 0), ramp, -0.05), g.quad(P(u + l, a, q), P(u + l, a, 0), P(u + l, b, 0), P(u + l, b, q), ramp, -0.05);
    g.quad(P(u - l, b, q), P(u + l, b, q), P(u + l, b + 0.55, q * (b === y ? 0 : 0.6)), P(u - l, b + 0.55, q * (b === y ? 0 : 0.6)), ramp, 0.12);
  }
}
export { face };
