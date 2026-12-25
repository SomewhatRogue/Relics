/** Storm: broken, forked lines, straight between their corners. There, gone, there again, never twice the same. */
import { type Kit, clamp, roll } from './kit';
import type { Path, Strike } from './news';
import { AT, along } from './path';
import { CHAR, SCORCH, STORM, STORM_LOW, STORM_THIN, type Tones } from './ramps';

const FLASH: Tones = [0xf2c22e, 0xffffff], GOING: Tones = [STORM[0], 0x9a78d8, 0xf2e2a0];
/** Which twelfths of a second a strike shows in: 2 full, 1 going, 0 dark. */
const SHOWS = [2, 2, 0, 1, 0, 0, 1];

/** Lightning from one spot to another: corners thrown to one side and the other, a fork off some of them. `amp`: how wide it swings. */
export function fork(k: Kit, x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, w: number, amp: number, seed: number, tones: Tones, kids = 0.5): void {
  const dx = x1 - x0, dy = y1 - y0, dz = z1 - z0, len = Math.hypot(dx, dy, dz) || 1;
  k.at((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
  // (As many corners as it has length on the screen: one going straight away would else be all corners.)
  const flat = Math.sqrt(Math.max(0, 1 - ((dx * k.ex + dy * k.ey + dz * k.ez) / len) ** 2)), n = Math.max(3, Math.min(13, Math.round((len * flat) / (0.14 + amp * 0.9))));
  let sx = dy * k.ez - dz * k.ey, sy = dz * k.ex - dx * k.ez, sz = dx * k.ey - dy * k.ex;
  const l = Math.hypot(sx, sy, sz) || 1;
  (sx /= l), (sy /= l), (sz /= l);
  let px = x0, py = y0, pz = z0;
  const thin2 = tones.length > 2 ? STORM_THIN : tones;
  for (let i = 1; i <= n; i++) {
    // (Uneven strides, now and then a step back on itself: the hard Z of a drawn bolt.)
    const q = i < n ? clamp((i + (i & 1 ? 0.35 : -0.35) + (roll(seed, i) - 0.5) * 0.5) / n) : 1, o = i < n ? (i & 1 ? 1 : -1) * amp * (0.3 + 0.9 * roll(seed, i + 20)) : 0;
    const x = x0 + dx * q + sx * o, y = y0 + dy * q + sy * o, z = z0 + dz * q + sz * o, t = w * (1 - 0.4 * (i / n));
    // Each stroke is a wedge, wide where it starts and nearly a point where it stops, so every corner is a break.
    k.stroke(px, py, pz, x, y, z, t, tones, 0.5, 0.3);
    if (i < n && roll(seed, i + 40) < kids) {
      // A branch, thrown on out the way the corner points, to a point; now and then a twig off its elbow.
      const b = Math.min(len * 0.36, 0.85) * (0.5 + roll(seed, i + 60)), u = Math.sign(o), ex = x + (dx / len) * b * 0.8 + sx * u * b * 0.5, ey = y + (dy / len) * b * 0.8 + sy * u * b * 0.5, ez = z + (dz / len) * b * 0.8 + sz * u * b * 0.5;
      const hx = (x + ex) / 2 + sx * u * b * 0.16, hy = (y + ey) / 2 + sy * u * b * 0.16, hz = (z + ez) / 2 + sz * u * b * 0.16;
      k.stroke(x, y, z, hx, hy, hz, t * 0.55, thin2, 0.5, 0.6), k.stroke(hx, hy, hz, ex, ey, ez, t * 0.4, thin2, 0.5, 0);
      if (roll(seed, i + 80) < 0.5) k.stroke(hx, hy, hz, hx + (dx / len) * b * 0.35 - sx * u * b * 0.25, hy + (dy / len) * b * 0.35 - sy * u * b * 0.25, hz + (dz / len) * b * 0.35 - sz * u * b * 0.25, t * 0.3, thin2, 0.5, 0);
    }
    (px = x), (py = y), (pz = z);
  }
}

export function fly(k: Kit, p: Path, burst: number, step: number): void {
  const m = burst ? 1.2 + burst * 0.4 : 1, seed = p.seed + step * 3, n = step % 3;
  along(p, p.flew);
  const x = AT.x, y = AT.y, z = AT.z;
  // (The head is always there to follow; the line behind it comes and goes.)
  k.star(x, y, z, (0.24 + 0.07 * (step & 1)) * m, 4, 0.26, seed, STORM);
  if (n === 2) {
    along(p, p.flew - 1.1);
    const mx = AT.x, my = AT.y, mz = AT.z;
    along(p, p.flew - 2.1);
    return fork(k, mx, my, mz, AT.x, AT.y, AT.z, 0.035 * m, 0.2 * m, seed, STORM_LOW, 0);
  }
  along(p, p.flew - (n ? 1.8 : 2.8));
  fork(k, x, y, z, AT.x, AT.y, AT.z, 0.055 * m, 0.24 * m, seed, STORM, 0.4);
  if (n === 0) for (const u of SIDES) k.stroke(x, y, z, x - p.dx * 0.3 - p.dz * u * 0.42, y + 0.32 * u * (roll(seed, 5) - 0.3), z - p.dz * 0.3 + p.dx * u * 0.42, 0.03 * m, STORM_THIN, 0.5, 0);
}
const SIDES = [-1, 1];

/** In the hand: short forks snapping off the tip and back on to it, more of them as it gathers. */
export function hand(k: Kit, x: number, y: number, z: number, grow: number, full: boolean, step: number, seed: number): void {
  const n = 1 + Math.floor(grow * 3.99), s = seed + step * 3;
  k.star(x, y, z, 0.09 + 0.07 * grow, 4, 0.3, s, STORM);
  if (step % 3 === 2 && !full) return;
  for (let i = 0; i < n; i++) {
    const a = roll(s, i) * 6.28, r = (0.26 + 0.42 * grow) * (0.7 + 0.5 * roll(s, i + 5));
    fork(k, x, y, z, x + Math.cos(a) * r, y + Math.sin(a) * r * 0.9 + 0.08, z + (roll(s, i + 9) - 0.5) * 0.3, 0.026 + 0.012 * grow, 0.14, s + i, STORM, 0.35);
  }
}

/**
 * The wand's stream (sim/stream.ts): from its tip to the goblin it holds, or only a crackle ahead with nothing in reach.
 * `built`: 0 to 1, thicker and more forked; `flare`: as a tap feeds it. A new line each step, one step in three gone thin.
 */
export function stream(k: Kit, x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, held: boolean, built: number, flare: number, step: number, seed: number): void {
  const s = seed + step * 5, low = step % 3 === 2 && !flare, w = (low ? 0.036 : 0.056 + 0.034 * built) * (1 + 0.4 * flare), len = Math.hypot(x1 - x0, y1 - y0, z1 - z0), amp = Math.min(0.4, 0.13 + len * 0.065);
  k.star(x0, y0, z0, 0.16 + 0.06 * built, 4, 0.3, s, STORM);
  if (!held && low) return;
  fork(k, x0, y0, z0, x1, y1, z1, w, amp, s, low ? GOING : STORM, 0.35 + 0.45 * built);
  // (A second strand wound about the first from the start, or one line alone is a wire.)
  if (!low) fork(k, x0, y0, z0, x1, y1, z1, w * 0.55, amp * 1.6, s + 2, built > 0.5 ? STORM : GOING, 0.3);
  if (!held || low) return;
  k.star(x1, y1, z1 + 0.25, 0.26 + 0.14 * built, 5, 0.25, s, FLASH);
  for (let i = 0; i < 2 + built * 2; i++) {
    const a = roll(s, i) * 6.28, r = 0.45 + 0.35 * roll(s, i + 4);
    fork(k, x1, y1, z1 + 0.2, x1 + Math.cos(a) * r, y1 + Math.sin(a) * r, z1 + 0.25, 0.04, 0.14, s + i, STORM, 0.35);
  }
}

export function strike(k: Kit, s: Strike, age: number, step: number): boolean {
  const st = Math.floor(age * 12), show = SHOWS[st] ?? 0, tones = show === 2 ? STORM : STORM_LOW, seed = s.seed + st * 7, m = s.weak ? 0.6 : 1;
  if (s.kind === 'jump') {
    if (show) fork(k, s.x + s.ox, s.y + s.oy, s.z + s.oz, s.x2, s.g2 + 1, s.z2, show === 2 ? 0.075 : 0.04, 0.34, seed, tones, 0.55);
  }
  const x = s.x2, z = s.z2, y = s.kind === 'jump' ? s.g2 + 1 : s.y, big = s.kind === 'burst', r = big ? s.r : 0.95 * m, g = s.g2;
  if (st === 0) k.star(x, big ? g + 0.7 : y, z, big ? r * 0.7 : 0.6 * m, 6, 0.24, s.seed, FLASH);
  if (show) {
    const n = big ? 5 + Math.round(r * 2) : show === 2 ? 5 : 3;
    for (let i = 0; i < n; i++) {
      // Out from it every way, more to the sides than up; a held one runs along the ground to its edge.
      const a = (i / n) * 6.28 + roll(seed, i) * 1.2, q = r * (0.45 + 1.15 * roll(seed, i + 9) ** 2) * (show === 2 ? 1 : 0.75);
      if (big) fork(k, x, g + 0.7, z, x + Math.cos(a) * r, g + 0.06, z + Math.sin(a) * r, 0.06, 0.3, seed + i, tones, 0.5);
      else fork(k, x, y, z, x + Math.cos(a) * q, Math.max(g + 0.05, y + Math.sin(a) * q * 0.85), z + 0.15, show === 2 ? 0.05 * m : 0.03, 0.2, seed + i, tones, 0.5);
    }
  }
  if (s.weak) return age < 0.4;
  burnt(k, s, x, z, g, age, big ? r : 0.8, step);
  return age < 2.8;
}

/** A burnt fork on the ground, its cracks alight a moment more, then only black. */
function burnt(k: Kit, s: Strike, x: number, z: number, g: number, age: number, r: number, step: number): void {
  const arms = r > 1 ? 7 : 5, go = clamp((age - 1.9) * 1.4), a8 = 225, live = age < 0.9 && roll(s.seed, step) < 0.6 - age * 0.4;
  k.patch(x, g + 0.03, z, r * 0.3 * (1 - go), 8, 0.4, s.seed, SCORCH, a8);
  for (let i = 0; i < arms; i++) {
    let a = (i / arms) * 6.28 + roll(s.seed, i) * 0.7, px = x, pz = z;
    for (let j = 0; j < 4; j++) {
      if (j / 4 >= 1 - go) break;
      a += (j & 1 ? 1 : -1) * (0.35 + 0.5 * roll(s.seed, i * 9 + j));
      const l = r * (0.36 - 0.05 * j) * (0.75 + 0.5 * roll(s.seed, i * 7 + j + 30)), qx = px + Math.cos(a) * l, qz = pz + Math.sin(a) * l, w = 0.075 * (1 - j * 0.2);
      k.score(px, pz, qx, qz, g + 0.034, w, w * 0.8, j < 3 ? SCORCH : CHAR, a8);
      if (live) k.score(px, pz, qx, qz, g + 0.04, w * 0.45, w * 0.35, age < 0.4 ? 0xffe890 : 0xc87a2a, 255);
      if (roll(s.seed, i * 5 + j + 60) < 0.5) k.score(qx, qz, qx + Math.cos(a - 0.9) * l * 0.7, qz + Math.sin(a - 0.9) * l * 0.7, g + 0.034, w * 0.7, 0.01, CHAR, a8);
      (px = qx), (pz = qz);
    }
  }
}
