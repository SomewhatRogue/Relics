/**
 * The Cleric's light: a knot of it thrown off the mace, up over the spot, where it hangs a breath and then comes down as a
 * shaft that opens on the ground as wide as the room judges it. Straight lines only, and all of them fall; its motes rise.
 */
import type { Bolt } from '../../../sim/types';
import type { Frame } from './frame';
import { type Kit, clamp, roll } from './kit';
import type { Strike } from './news';
import { AT, lob, type Arc } from './path';
import { HOLY, HOLY_LOW, type Tones } from './ramps';

const TAIL: Tones = [HOLY[1], HOLY[3]], MOTE: Tones = [HOLY[1], HOLY[3]], RAY = 0xeab43e;
/** How high it hangs, and the share of its flight it takes to get there. */
const OVER = 6, THERE = 0.6;
const A: Arc = { x0: 0, y0: 0, z0: 0, x1: 0, y1: 0, z1: 0, up: 1.2 };

/** Where it will land: a ring of dashes as wide as it reaches, closing on the moment. Ours are pale and thin; a foe's warning is red and solid. */
export function mark(k: Kit, x: number, z: number, g: number, r: number, q: number, col: number): void {
  const n = Math.max(10, Math.round(r * 9)), y = g + 0.04, w = Math.max(0.025, k.at(x, y, z) * 0.7), turn = q * 0.5;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * 6.283 + turn, b = a + 3.4 / n;
    k.score(x + Math.cos(a) * r, z + Math.sin(a) * r, x + Math.cos(b) * r, z + Math.sin(b) * r, y, w, w, col, 190);
  }
  const s = r * (1 - 0.8 * clamp(q));
  for (let i = 0; i < 4; i++) {
    const a = i * 1.571 + 0.785, c = Math.cos(a), d = Math.sin(a);
    k.score(x + c * s, z + d * s, x + c * s * 0.72, z + d * s * 0.72, y, w * 1.5, w * 0.4, col, 220);
  }
}

/** On its way: thrown, hanging, and the first thread of the shaft down to the ground. `q`: how much of its time has gone. */
export function thrown(e: Frame, b: Bolt, q: number, fx: number, fy: number, fz: number): void {
  const k = e.k, g = e.floor(b.tx, b.ty), u = clamp(q / THERE), { P, W } = k;
  mark(k, b.tx, b.ty, g, b.burst, q, HOLY[2]);
  (A.x0 = fx), (A.y0 = fy), (A.z0 = fz), (A.x1 = b.tx), (A.y1 = g + OVER), (A.z1 = b.ty);
  // Its line behind it, up from the mace.
  if (u < 1) {
    for (let i = 0; i < 6; i++) {
      lob(A, Math.max(0, u - (i / 5) * 0.4));
      (P[i * 3] = AT.x), (P[i * 3 + 1] = AT.y), (P[i * 3 + 2] = AT.z), (W[i] = i === 5 ? 0 : Math.max(0.06, k.at(AT.x, AT.y, AT.z) * 1.2) * (1 - i / 6));
    }
    k.ribbon(6, TAIL, 0.5);
  }
  lob(A, u);
  const big = 0.24 + 0.2 * clamp((q - THERE) / (1 - THERE)), x = AT.x, y = AT.y, z = AT.z;
  k.star(x, y, z, big * (e.step & 1 ? 1.25 : 1), 4, 0.24, Math.PI / 4, HOLY);
  if (q > THERE) for (let i = 0; i < 3; i++) {
    const o = (i - 1) * b.burst * 0.32, on = clamp((q - THERE) / (1 - THERE) + (i === 1 ? 0.25 : 0));
    k.stroke(x + o * 0.3, y, z, x + o, y + (g + 0.05 - y) * on, z, 0.03, TAIL, 0.6, 0.6);
  }
}

/** Straight down from out of the sky to the ground, `top` half wide up there and `foot` down here. */
function shaft(k: Kit, x: number, g: number, z: number, top: number, foot: number, high: number, tones: Tones): void {
  const { P, W } = k;
  // (From the ground up, so its heart runs all the way down and gives out first at the top.)
  for (let i = 0; i < 4; i++) (P[i * 3] = x), (P[i * 3 + 1] = g + (high * i) / 3), (P[i * 3 + 2] = z), (W[i] = foot + ((top - foot) * i) / 3);
  k.ribbon(4, tones);
}
const BRIGHT: Tones = [HOLY[1], HOLY[2], HOLY[3]];
const WIDE = [0.22, 0.5, 0.36, 0.16, 0.06], GONE = 1.5;
export function smite(k: Kit, s: Strike, age: number, step: number): boolean {
  const st = Math.floor(age * 12), r = s.r, { x, z, g } = s, big = s.weak ? 1 : 1.25;
  if (st < 5) shaft(k, x, g, z, r * WIDE[st] * 0.3, r * WIDE[st], (st < 3 ? 13 : 9) * big, st < 3 ? BRIGHT : HOLY_LOW);
  // Thinner ones about it, all from the one place up there, each let go at its own moment.
  if (st > 0 && st < 6) for (let i = 0; i < 6; i++) {
    const o = (i - 2.5) * 0.42 * r, on = st - (i % 3);
    if (on > 0 && on < 4) k.stroke(x + o, g + 0.05, z + (i & 1 ? 0.3 : -0.3) * r, x + o * 0.22, g + 11, z, [0.09, 0.06, 0.03][on - 1] * r, on < 2 ? BRIGHT : TAIL, 0.6, 0.35);
  }
  // It opens on the ground: thin rays out to its edge, each its own length, going from the middle.
  const n = 14, y = g + 0.035, out = clamp((st + 1) / 2), go = clamp((age - 0.3) * 2);
  if (go < 1) for (let i = 0; i < n; i++) {
    const a = (i / n) * 6.283 + roll(s.seed, i) * 0.25, c = Math.cos(a), d = Math.sin(a), e = r * out * (i & 1 ? 0.72 : 1);
    k.score(x + c * e * go, z + d * e * go, x + c * e, z + d * e, y, 0.07 * (1 - go) + 0.02, 0.012, st < 2 ? HOLY[3] : RAY, 235);
  }
  if (st < 2) k.patch(x, y - 0.004, z, r * 0.62 * out, 14, 0.18, s.seed, HOLY[2], 150);
  // Motes, up out of the ground it touched, straight and slow.
  for (let i = 0, m = s.weak ? 9 : 16; i < m; i++) {
    const t0 = roll(s.seed, i + 40) * 0.5, t = age - 0.12 - t0;
    if (t < 0 || t > 0.9) continue;
    const a = i * 2.4, d = r * Math.sqrt((i + 0.5) / m), h = 0.1 + t * (1.4 + roll(s.seed, i + 60)), mx = x + Math.cos(a) * d, mz = z + Math.sin(a) * d, l = 0.11 * (t > 0.7 ? 0.6 : 1);
    k.stroke(mx, g + h, mz, mx, g + h + l + (step + i & 1) * 0.05, mz, 0.022, MOTE, 0.6, 0.4);
  }
  return age < GONE;
}
