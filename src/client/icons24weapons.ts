/**
 * The pack's weapon pictures on the 24 grid (blades, spear, bows, crossbow, wands, staves). Every colour is one of
 * weaponlook.ts's role colours (steel, gold fittings, grip, wood), so a tier's tint still recolours the metal;
 * a blade's mid face (#c4cad4) is what an element's colour replaces. Hilt low left, tip up right.
 */
import { gridOf, type Grid, type Paint24 } from './iconkit';

export const P = { W: '#eef2f5', w: '#dfe6ec', s: '#c4cad4', m: '#9aa4ae', d: '#6a7280', D: '#5a5560', Y: '#f0cf6a', y: '#d9b13a', o: '#8a6a22', b: '#8b6a3a', n: '#8a5a30', N: '#6b4a2b', B: '#5a3d22', g: '#4a3420', G: '#2a2420', k: '#3a2a1a' };

/** A blade along the diagonal, `h` either side of its ridge, lit left, tapering over its last `taper`. */
export const blade = (g: Grid, a0: number, a1: number, h: number, taper: number, pal?: string[]): void => {
  const p = pal ?? (h >= 2 ? [P.W, P.s, P.m, P.d, P.D] : [P.W, P.s, P.d]);
  g.bar(a0, a1, -h, h, (a, q) => {
    const hc = a > a1 - taper ? Math.round((h * (a1 - a)) / taper) : h;
    if (Math.abs(q) > hc) return null;
    const i = q + hc, last = 2 * hc;
    if (hc === 0 || i === 0) return p[0];
    if (i === last) return p[p.length - 1];
    return p[Math.min(p.length - 2, Math.max(1, Math.round(1 + ((i - 1) * (p.length - 3)) / Math.max(1, last - 2))))];
  });
};
/** A round grip or haft: lit and shaded sides, a wrap every other step. */
export const haft = (g: Grid, a0: number, a1: number, lit: string, shade: string, wrap?: string): void =>
  g.bar(a0, a1, -1, 0, (a, q) => (q === 0 ? shade : wrap && Math.floor(a) % 2 === 0 ? wrap : lit));
/** A crossguard: a short bar across the blade, gold lit on the upper side. */
export const guard = (g: Grid, a: number, w: number, c: [string, string, string] = [P.Y, P.y, P.o]): void =>
  g.bar(a, a + 1, -w, w, (aa, q) => (Math.abs(q) === w ? c[2] : aa < a + 1 ? (q < 0 ? c[0] : c[1]) : q < 0 ? c[1] : c[2]));
const pommel = (g: Grid, a: number): void => g.bar(a, a + 1, -1, 1, (_a, q) => (q < 0 ? P.Y : q === 0 ? P.y : P.o));
/** The same picture mirrored left to right (the second of a crossed pair). */
export const flip = (g: Grid): Grid => gridOf((x, y, c) => g.px(23 - x, y, c));

const dagger = (g: Grid, small = false): void => {
  const a0 = small ? 3 : 2;
  blade(g, a0 + 7, 21, 1, 4); guard(g, a0 + 5, 2); haft(g, a0 + 1, a0 + 4, P.g, P.G, P.k); pommel(g, a0 - 1);
};

const swordArt: Paint24 = (g) => { blade(g, 9, 22, 2, 5); g.bar(10, 18, 0, 0, () => P.d); guard(g, 7, 5); haft(g, 2, 6, P.g, P.G, P.n); pommel(g, 0); g.px(14, 8, P.W); };
const greatArt: Paint24 = (g) => { blade(g, 8, 22, 3, 8, [P.W, P.s, P.m, P.m, P.d, P.D, P.D]); g.bar(9, 18, 0, 0, () => P.D); guard(g, 6, 6, [P.w, P.m, P.d]); g.bar(6, 7, -6, -5, (_a, q) => (q === -6 ? P.Y : P.y)); g.bar(6, 7, 5, 6, (_a, q) => (q === 6 ? P.o : P.y)); haft(g, 1, 5, P.g, P.G, P.n); pommel(g, 0); };

const crescent = (g: Grid, cx: number, cy: number, r1: number): void => {
  for (let y = 0; y < 24; y++) for (let x = 0; x < 24; x++) {
    const dx = x - cx, dy = y - cy, d = Math.hypot(dx, dy), ang = (Math.atan2(dy, dx) * 180) / Math.PI;
    const a = ang > 100 ? ang - 360 : ang, t = 1 - Math.abs(a + 85) / 105;
    if (a < -190 || a > 25 || t <= 0) continue;
    const thick = 1 + (r1 > 6 ? 3.2 : 2.6) * t;
    if (d > r1 + 0.4 || d < r1 - thick) continue;
    g.px(x, y, d > r1 - 1 ? P.W : d > r1 - 2 ? (dx + dy < 0 ? P.s : P.m) : d > r1 - 3 ? P.d : P.D);
  }
};
const rapierArt: Paint24 = (g) => {
  g.bar(7, 15, -1, 0, (a, q) => (q === 0 ? P.N : Math.floor(a) % 3 === 0 ? P.b : P.n));
  crescent(g, 15.5, 10, 7.5);
  g.bar(14, 16, -2, 1, (_a, q) => (q < 0 ? P.Y : P.o));
  [[6, 17, P.m], [5, 18, P.d], [5, 19, P.m], [4, 20, P.d], [3, 20, P.m], [3, 21, P.d]].forEach(([x, y, c]) => g.px(x as number, y as number, c as string));
  g.disc(2.5, 21.5, 2.2, [P.D, P.d, P.m, P.s]);
};
const spearArt: Paint24 = (g) => {
  g.bar(0, 18, -1, 0, (a, q) => (q === 0 ? P.N : Math.floor(a) % 5 === 0 ? P.b : P.n));
  g.bar(15, 16, -2, 1, (_a, q) => (q < 0 ? P.Y : q === 0 ? P.y : P.o));
  g.bar(17, 23, -2, 2, (a, q) => { const hc = a < 20 ? 2 : Math.round((2 * (23 - a)) / 3); if (Math.abs(q) > hc) return null; return hc === 0 || q === -hc ? P.W : q === hc ? P.D : q < 0 ? P.s : q === 0 ? P.m : P.d; });
  g.px(22, 1, P.W);
};
const daggersArt: Paint24 = (g) => { dagger(g, true); dagger(flip(g)); };
const bowArt = (len: number, belly: number, string: boolean): Paint24 => (g) => {
  const y0 = 11.5 - len, y1 = 11.5 + len;
  for (let y = Math.ceil(y0); y <= Math.floor(y1); y++) {
    const t = (y - 11.5) / len, x = Math.round(5 + belly * (1 - t * t));
    const grip = Math.abs(t) < 0.17, tip = Math.abs(t) > 0.9;
    g.px(x, y, grip ? P.g : tip ? P.Y : P.b); g.px(x + 1, y, grip ? P.G : tip ? P.y : P.n); g.px(x + 2, y, grip ? P.G : P.N);
    if (Math.abs(t) > 0.35 && Math.abs(t) < 0.55) g.px(x + 1, y, P.B);
  }
  g.line(5 + 0, Math.ceil(y0), 5, Math.floor(y1), P.s);
  if (string) { g.line(5, 11, 12, 11, P.W); g.line(12, 11, 21, 11, P.m); g.px(22, 11, P.W); g.line(20, 10, 21, 9, P.m); g.line(20, 12, 21, 13, P.m); g.line(14, 10, 14, 12, P.n); g.px(15, 11, P.W); }
};
const crossArt: Paint24 = (g) => {
  g.bar(0, 15, -1, 1, (a, q) => (q < 0 ? P.b : q === 0 ? (a > 9 ? P.B : P.n) : P.N));
  g.bar(0, 2, -2, 2, (_a, q) => (q < 0 ? P.n : P.N));
  g.bar(12, 23, -10, 10, (a, q) => { const c = 15 + (q * q) / 55, d = a - c; if (d < -1.1 || d > 1.1) return null; return d < -0.3 ? (q < 0 ? P.m : P.D) : d < 0.6 ? (q < 0 ? P.s : P.d) : q < 0 ? P.W : P.m; });
  g.bar(13, 15, -2, 2, (a, q) => (q < 0 ? P.Y : q === 0 ? P.y : P.o));
  g.line(12, 1, 10, 13, P.W); g.line(22, 11, 10, 13, P.m);
  g.bar(14, 20, 0, 0, () => P.w); g.bar(19, 23, -1, 1, (a, q) => (Math.abs(q) <= (a < 22 ? 1 : 0) ? (q < 0 ? P.W : q === 0 ? P.s : P.d) : null));
  g.bar(6, 7, 2, 2, () => P.Y);
};
const poisonArt: Paint24 = (g) => {
  const f = flip(g);
  f.bar(2, 20, -1, 0, (a, q) => (q === 0 ? P.N : Math.floor(a) % 6 === 0 ? P.D : Math.floor(a) % 3 === 0 ? P.d : P.n));
  f.bar(2, 4, -2, 1, (_a, q) => (q < 0 ? P.m : P.D)); f.bar(18, 20, -2, 1, (_a, q) => (q < 0 ? P.m : P.D));
  const drop = ['#c8f06a', '#9be040', '#6ab82a', '#3a7a18'];
  g.px(1, 1, drop[0]); g.px(0, 1, drop[1]); g.px(1, 0, drop[1]); g.px(0, 0, drop[2]); f.px(22, 3, drop[1]); f.px(22, 4, drop[2]); f.px(23, 5, drop[3]); f.px(23, 6, drop[1]);
  blade(g, 8, 21, 1, 4, [P.W, P.s, P.d]); g.bar(10, 16, 1, 1, (a) => (Math.floor(a) % 2 ? '#6ab82a' : null));
  guard(g, 6, 3); haft(g, 1, 5, P.g, P.G, P.n); pommel(g, -1 + 1);
};
const wandArt: Paint24 = (g) => {
  g.bar(1, 16, -1, 0, (a, q) => (q === 0 ? P.N : Math.floor(a) % 4 === 1 ? P.Y : P.n));
  g.bar(0, 1, -1, 1, (_a, q) => (q < 0 ? P.Y : P.o)); g.bar(16, 17, -1, 1, (_a, q) => (q < 0 ? P.Y : q === 0 ? P.y : P.o));
  const c = ['#2a6a90', '#4ab8e0', '#9fe8ff', '#e0fbff'];
  g.bar(17, 22, -2, 2, (a, q) => { const hc = a < 19 ? 1 + Math.round(a - 17) * 0.5 : Math.round((2 * (22.5 - a)) / 3.5); if (Math.abs(q) > Math.max(0, hc)) return null; return q < 0 ? c[3 - (q === -hc ? 0 : 1)] : q === 0 ? c[2] : c[q === hc ? 0 : 1]; });
  for (const [x, y] of [[20, 4], [22, 8], [14, 3], [23, 3], [17, 7]]) g.px(x, y, '#dff6ff');
  g.px(21, 3, '#ffffff'); g.px(14, 2, '#9fe8ff'); g.px(23, 7, '#9fe8ff');
};
const staffArt: Paint24 = (g) => {
  g.bar(0, 16, -1, 1, (a, q) => (q === -1 ? P.b : q === 0 ? P.n : Math.floor(a) % 7 === 4 ? P.B : P.N));
  g.bar(7, 8, -1, 1, (_a, q) => (q < 0 ? P.Y : P.o)); g.bar(0, 1, -1, 1, (_a, q) => (q < 0 ? P.m : P.D));
  g.bar(15, 17, -2, 2, (_a, q) => (q < 0 ? P.Y : q === 0 ? P.y : P.o));
  for (const [x, y] of [[13, 4], [14, 3], [15, 2], [20, 9], [21, 8], [22, 7]]) g.px(x, y, P.y);
  for (const [x, y] of [[12, 5], [13, 3], [17, 1], [21, 4], [22, 6], [19, 8]]) g.px(x, y, P.o);
  g.disc(17.5, 5.5, 3.6, ['#4a2a8a', '#6a3ac0', '#9a5ae8', '#d8b8ff']);
  g.px(16, 4, '#ffffff'); g.px(15, 5, '#e8d0ff'); g.px(17, 3, '#e8d0ff'); g.px(21, 1, '#d8b8ff'); g.px(22, 2, '#ffffff');
};
export const WEAPONS_A: Record<string, Paint24> = { sword: swordArt, greatsword: greatArt, rapier: rapierArt, spear: spearArt, daggers: daggersArt, longbow: bowArt(11, 10, true), shortbow: bowArt(8, 9, true), crossbow: crossArt, poisoner: poisonArt, wand: wandArt, staff: staffArt };
