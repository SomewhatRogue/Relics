/** The pack's small pictures on the 24 grid: a pendant, a ring, a relic, the skill mark and the potion flasks. */
import type { Look, Paint24 } from './iconkit';

const mixc = (a: string, b: string, k: number) => '#' + [1, 3, 5].map((i) => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - k) + parseInt(b.slice(i, i + 2), 16) * k).toString(16).padStart(2, '0')).join('');

const neck: Paint24 = (g, o) => {
  const t = o.trim, cord = o.strap;
  for (let i = 0; i <= 8; i++) {
    const a = [2 + i, 1 + i], b = [21 - i, 1 + i], c = (i % 2 ? t[1] : t[3]);
    g.px(a[0], a[1], cord ? '#6a4020' : c); g.px(a[0] + 1, a[1], cord ? '#4a2c14' : t[0]); g.px(b[0], b[1], cord ? '#4a2c14' : t[2]); g.px(b[0] - 1, b[1], cord ? '#6a4020' : t[0]);
  }
  if (o.studs) for (const [x, y] of [[5, 4], [18, 4], [8, 7], [15, 7]]) g.px(x, y, t[3]);
  g.rows(9, [[11, 12], [10, 13], [9, 14], [8, 15], [7, 16], [7, 16], [7, 16], [7, 16], [8, 15], [8, 15], [9, 14], [10, 13], [11, 12]], (x, y, x0, x1) => (x - x0 <= 0 || y < 12 && x - x0 <= 1 ? t[3] : x1 - x <= 0 || y > 17 ? t[0] : t[1]));
  g.rect(9, 13, 6, 5, t[0]); g.disc(11.6, 15, 2.5, [o.gem[0], o.gem[1], o.gem[2], '#ffffff']); g.rect(11, 14, 1, 1, '#ffffff');
  g.rect(11, 20, 2, 1, t[2]); g.px(11, 20, t[3]); g.px(12, 21, t[0]);
  if (o.accent) { g.px(11, 9, o.accent); g.px(12, 9, o.accent); g.px(7, 13, o.accent); g.px(16, 13, o.accent); }
  if (o.vein) { g.px(8, 17, o.vein); g.px(15, 18, o.vein); g.px(12, 11, o.vein); }
};
const ring: Paint24 = (g, o) => {
  const t = o.trim, cx = 11.5, cy = 14;
  for (let y = 0; y < 24; y++) for (let x = 0; x < 24; x++) {
    const dx = x - cx, dy = y - cy, d = Math.hypot(dx, dy);
    if (d > 8.2 || d < 5) continue;
    const lit = -(dx + dy) / Math.max(d, 1);
    g.px(x, y, d > 7.4 ? (lit > 0.3 ? t[3] : lit > -0.3 ? t[2] : t[0]) : d < 5.8 ? (lit > 0 ? t[0] : t[1]) : lit > 0.4 ? t[3] : lit > -0.4 ? t[2] : t[1]);
  }
  g.rows(2, [[9, 14], [7, 16], [7, 16], [7, 16], [8, 15], [9, 14]], (x, y, x0, x1) => (y === 2 || x === x0 ? t[3] : x === x1 || y === 7 ? t[0] : t[1]));
  g.disc(11.5, 5.3, 2.6, [o.gem[0], o.gem[1], o.gem[2], '#ffffff']); g.px(10, 4, '#ffffff');
  if (o.accent) { g.px(7, 3, o.accent); g.px(16, 3, o.accent); }
  if (o.studs) { g.px(3, 12, t[3]); g.px(20, 16, t[0]); }
  if (o.vein) { g.px(5, 18, o.vein); g.px(17, 20, o.vein); }
};
const relic: Paint24 = (g) => {
  g.rows(1, Array.from({ length: 22 }, (_, i) => { const h = Math.max(1, Math.min(i + 1, Math.round((22 - i) * 0.7))); return [12 - h, 11 + h] as [number, number]; }), (x, y, x0, x1) => {
    const f = (x - x0) / Math.max(1, x1 - x0), top = y < 9;
    if (x === x0 || x === x1) return top ? '#a8761a' : '#8a5a12';
    if (Math.abs(f - 0.5) < 0.1) return top ? '#fff0c0' : '#e8b848';
    return f < 0.5 ? (top ? '#ffd27a' : '#e0a838') : top ? '#d9a13a' : '#b57a20';
  });
  g.px(9, 5, '#fff6e0'); g.px(10, 4, '#ffffff'); g.px(20, 3, '#fff0c0'); g.px(3, 14, '#ffe8a0'); g.px(21, 2, '#ffffff');
};
const skill: Paint24 = (g) => {
  const c = ['#2a4a7a', '#5a8ac8', '#9fd0ff', '#e8f6ff'];
  for (let y = 0; y < 24; y++) for (let x = 0; x < 24; x++) {
    const dx = x - 11.5, dy = y - 11.5, e = Math.abs(dx) * Math.abs(dy);
    if (Math.abs(dx) + Math.abs(dy) > 12 || e > 7.5 + (Math.abs(dx) + Math.abs(dy) < 4 ? 8 : 0)) continue;
    g.px(x, y, dx + dy < -6 ? c[3] : dx < 0 && dy < 0 ? c[2] : dx > 0 && dy > 0 ? c[0] : c[1]);
  }
  g.line(11, 2, 11, 21, c[3]); g.line(2, 11, 21, 11, c[2]); g.px(12, 12, c[0]); g.rect(10, 10, 3, 3, '#ffffff');
};
export const SMALL_ART: Record<string, Paint24> = { neck, ring, relic, skill };

/** A potion flask: cork, glass neck, a round body half full of its colour, a glint down the left. */
export const flask = (col: string): Paint24 => (g, _o: Look) => {
  const hi = mixc(col, '#ffffff', 0.45), lo = mixc(col, '#000000', 0.45), glass = '#7a8a9a', glassD = '#3e4856';
  g.rect(10, 1, 4, 3, '#8a5a30'); g.line(10, 1, 13, 1, '#b07e48'); g.line(10, 3, 13, 3, '#5e3c1e'); g.px(13, 2, '#5e3c1e');
  g.rows(4, [[10, 13], [10, 13], [10, 13], [10, 13], [9, 14], [7, 16], [6, 17], [5, 18], [5, 18], [4, 19], [4, 19], [4, 19], [4, 19], [4, 19], [4, 19], [5, 18], [5, 18], [6, 17], [8, 15]], (x, y, x0, x1) => {
    if (y < 8) return x === x0 ? '#c8d4e0' : x === x1 ? glassD : glass;
    if (y < 11) return x === x0 ? '#c8d4e0' : x === x1 ? glassD : '#4a5666';
    if (y === 11) return hi;
    return x === x0 ? hi : x - x0 === 1 ? col : x1 - x <= 1 ? lo : x1 - x <= 3 ? mixc(col, lo, 0.4) : col;
  });
  g.line(10, 4, 13, 4, '#c8d4e0'); g.line(8, 22, 15, 22, '#3e4856');
  g.px(6, 13, '#ffffff'); g.px(6, 14, '#ffffffcc'); g.px(7, 12, '#ffffffcc'); g.px(10, 16, hi); g.px(13, 18, hi); g.px(12, 14, hi);
};
