/** More weapon pictures on the 24 grid: the spellblade, mace, flail and censer (icons24weapons.ts has the rest). */
import type { Grid, Paint24 } from './iconkit';
import { P, blade, guard, haft } from './icons24weapons';

const STEEL_BALL = [P.D, P.d, P.m, P.w];
const spikes = (g: Grid, pts: number[][]): void => pts.forEach(([x, y], i) => g.px(x, y, i % 2 ? P.m : P.W));

const spellbladeArt: Paint24 = (g) => {
  blade(g, 9, 22, 1, 4, [P.W, '#b57aff', '#6a3ac0']);
  g.bar(11, 19, 0, 0, (a) => (Math.floor(a) % 3 === 0 ? '#e8d0ff' : null));
  guard(g, 7, 4, [P.s, P.m, P.d]);
  g.bar(7, 8, -4, -3, (_a, q) => (q === -4 ? P.Y : P.y)); g.bar(7, 8, 3, 4, (_a, q) => (q === 4 ? P.o : P.y));
  haft(g, 2, 6, P.n, P.N, P.b);
  g.disc(1.5, 21.5, 1.8, ['#4a2a8a', '#8a46c8', '#d0a0ff']);
  for (const [x, y] of [[20, 5], [13, 6], [22, 9], [17, 2]]) g.px(x, y, '#e8d0ff');
  g.px(23, 0, '#ffffff'); g.px(22, 1, '#ffffff');
};
const maceArt: Paint24 = (g) => {
  g.bar(1, 13, -1, 0, (a, q) => (q === 0 ? P.N : Math.floor(a) % 4 === 0 ? P.B : P.n));
  g.bar(0, 1, -1, 1, (_a, q) => (q < 0 ? P.Y : P.o));
  g.bar(12, 14, -2, 1, (_a, q) => (q < 0 ? P.Y : q === 0 ? P.y : P.o));
  spikes(g, [[17, 1], [17, 0], [21, 6], [22, 6], [13, 6], [12, 6], [17, 11], [17, 12], [21, 2], [22, 1], [13, 2], [12, 1], [21, 10], [22, 11]]);
  g.disc(17, 6, 4.2, STEEL_BALL);
  g.line(14, 6, 20, 6, P.d); g.line(17, 3, 17, 9, P.d); g.px(15, 4, P.W); g.px(16, 3, P.w);
};
const flailArt: Paint24 = (g) => {
  g.bar(0, 11, -1, 0, (a, q) => (q === 0 ? P.G : Math.floor(a) % 2 === 0 ? P.n : P.g));
  g.bar(11, 12, -2, 1, (_a, q) => (q < 0 ? P.Y : P.o));
  [[11, 10, P.m], [12, 9, P.d], [13, 9, P.m], [14, 8, P.d], [15, 7, P.m], [16, 7, P.d]].forEach(([x, y, c]) => g.px(x as number, y as number, c as string));
  spikes(g, [[19, 1], [19, 0], [23, 6], [22, 6], [14, 6], [15, 5], [19, 12], [19, 11], [23, 2], [22, 2], [15, 2], [14, 1], [23, 10], [22, 10]]);
  g.disc(19, 6, 4, STEEL_BALL);
  g.px(17, 4, P.W); g.px(18, 3, P.w); g.line(16, 6, 22, 6, P.d); g.line(19, 3, 19, 9, P.d);
};
const censerArt: Paint24 = (g) => {
  g.rect(10, 0, 4, 2, P.y); g.rect(11, 0, 2, 1, P.Y); g.px(11, 1, P.o), g.px(12, 1, P.o);
  g.line(11, 2, 5, 8, P.d); g.line(12, 2, 18, 8, P.D); g.line(11, 2, 11, 8, P.m); g.line(12, 2, 12, 8, P.d);
  g.rows(7, [[4, 19], [3, 20], [3, 20], [3, 20], [3, 20], [4, 19], [4, 19], [5, 18], [6, 17], [8, 15]], (x, y, x0, x1) => {
    const f = (x - x0) / (x1 - x0), hole = y >= 10 && y <= 13 && (x - 5) % 3 === 0 && x > 5 && x < 18 && (y === 11 || y === 12);
    if (hole) return x < 11 ? '#ffd27a' : '#ff9a3c';
    return y === 7 ? P.Y : f < 0.18 ? P.Y : f < 0.5 ? P.y : f < 0.82 ? P.o : '#6a4a14';
  });
  g.rect(4, 14, 16, 1, P.o); g.line(4, 14, 8, 14, P.y);
  g.rect(9, 17, 6, 2, P.o); g.px(9, 17, P.y);
  g.px(16, 5, '#c4cad4'); g.px(17, 3, '#9aa4ae'); g.px(19, 2, '#c4cad4'); g.px(20, 0, '#9aa4ae');
  g.px(6, 5, '#9aa4ae'); g.px(5, 3, '#c4cad4'); g.px(3, 2, '#9aa4ae');
};
export const WEAPONS_B: Record<string, Paint24> = { spellblade: spellbladeArt, mace: maceArt, flail: flailArt, censer: censerArt };
