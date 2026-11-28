/**
 * Smooth vector pack icons (Kyle, 2026-11-28: the 24 pixel icons were "not high res, not clean and smooth", next to
 * Riteborn's painted ones). The pack only; the world stays pixel art. Everything is drawn on a 64 unit box with the
 * canvas 2D API and rendered at 128 px: shapes with a clean dark outline, gradients for the shading (light from the
 * upper left), a thin bright rim on the lit edge and a dark one on the far edge, a glint. Weapons are drawn lying along
 * x (hilt left, tip right) and turned 45 degrees by `render`; everything else upright.
 */
export type Ctx = CanvasRenderingContext2D;
export interface Ramp { d: string; m: string; l: string }
export interface Shape { path: Path2D; x0: number; y0: number; x1: number; y1: number }

export const OUT = '#15121b', SIZE = 128;
const rgb = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
export const mix = (a: string, b: string, k: number) => '#' + rgb(a).map((v, i) => Math.round(v + (rgb(b)[i] - v) * k).toString(16).padStart(2, '0')).join('');
export const alpha = (h: string, a: number) => `rgba(${rgb(h).join(',')},${a})`;
/** A dark, middle, light ramp around one colour. */
export const tone = (m: string): Ramp => ({ d: mix(m, '#0a0810', 0.5), m, l: mix(m, '#ffffff', 0.5) });

// ---- light ----
let LX = -0.7071, LY = -0.7071;
/** Which way the light comes from (towards the lamp), in the current drawing space. */
export const lightDir = () => [LX, LY];

// ---- shapes ----
const boxOf = (path: Path2D, pts: number[][]): Shape => ({ path, x0: Math.min(...pts.map((p) => p[0])), y0: Math.min(...pts.map((p) => p[1])), x1: Math.max(...pts.map((p) => p[0])), y1: Math.max(...pts.map((p) => p[1])) });
/** A polygon, its corners rounded by `r` (keep r under half the shortest edge). */
export function poly(pts: number[][], r = 0): Shape {
  const p = new Path2D(), n = pts.length, mid = (a: number[], b: number[]) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  if (!r) { pts.forEach(([x, y], i) => (i ? p.lineTo(x, y) : p.moveTo(x, y))); } else {
    const m0 = mid(pts[n - 1], pts[0]);
    p.moveTo(m0[0], m0[1]);
    for (let i = 0; i < n; i++) { const m = mid(pts[i], pts[(i + 1) % n]); p.arcTo(pts[i][0], pts[i][1], m[0], m[1], r); }
  }
  p.closePath();
  return boxOf(p, pts);
}
/** A smooth closed curve through the points (Catmull-Rom). */
export function soft(pts: number[][]): Shape {
  const p = new Path2D(), n = pts.length;
  p.moveTo(pts[0][0], pts[0][1]);
  for (let i = 0; i < n; i++) {
    const a = pts[(i + n - 1) % n], b = pts[i], c = pts[(i + 1) % n], d = pts[(i + 2) % n];
    p.bezierCurveTo(b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6, c[0] - (d[0] - b[0]) / 6, c[1] - (d[1] - b[1]) / 6, c[0], c[1]);
  }
  p.closePath();
  return boxOf(p, pts);
}
/** A shape from SVG path data, with its box given. */
export const svg = (d: string, x0: number, y0: number, x1: number, y1: number): Shape => ({ path: new Path2D(d), x0, y0, x1, y1 });
export const rrect = (x: number, y: number, w: number, h: number, r = 1.5) => poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], r);
export function ell(cx: number, cy: number, rx: number, ry: number): Shape {
  const p = new Path2D();
  p.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
  return { path: p, x0: cx - rx, y0: cy - ry, x1: cx + rx, y1: cy + ry };
}
/** An open path through points (for tubes, lines). */
export const trail = (pts: number[][]): Path2D => { const p = new Path2D(); pts.forEach(([x, y], i) => (i ? p.lineTo(x, y) : p.moveTo(x, y))); return p; };

// ---- fills ----
function grad(c: Ctx, s: Shape, stops: [number, string][]): CanvasGradient {
  const cx = (s.x0 + s.x1) / 2, cy = (s.y0 + s.y1) / 2, h = Math.abs(LX) * (s.x1 - s.x0) / 2 + Math.abs(LY) * (s.y1 - s.y0) / 2 || 1;
  const g = c.createLinearGradient(cx + LX * h, cy + LY * h, cx - LX * h, cy - LY * h);
  stops.forEach(([o, col]) => g.addColorStop(o, col));
  return g;
}
/** Polished metal: bright on the lit side, a band of mid, dark, a little bounce light at the far edge. */
export const metal = (c: Ctx, s: Shape, r: Ramp) => grad(c, s, [[0, r.l], [0.28, mix(r.l, r.m, 0.6)], [0.55, r.m], [0.85, r.d], [1, mix(r.d, r.m, 0.4)]]);
/** Leather, cloth, wood: a softer fall from light to dark. */
export const matte = (c: Ctx, s: Shape, r: Ramp) => grad(c, s, [[0, mix(r.m, r.l, 0.55)], [0.4, r.m], [1, r.d]]);

/** Fill, rim light on the lit edge and shade on the far one, then the dark outline. `sh` casts a soft shadow onto what is under. */
export function part(c: Ctx, s: Shape, fill: string | CanvasGradient, rim?: Ramp, o: { sh?: boolean; lw?: number; inner?: () => void } = {}) {
  const sh = o.sh, lw = o.lw ?? 2.5;
  c.save();
  if (sh) { c.shadowColor = 'rgba(0,0,0,.5)'; c.shadowBlur = 7; c.shadowOffsetX = -LX * 2; c.shadowOffsetY = -LY * 2; }
  c.fillStyle = fill; c.fill(s.path);
  c.restore();
  if (rim) {
    c.save(); c.clip(s.path); c.lineWidth = 5.4; c.lineJoin = 'round';
    c.strokeStyle = grad(c, s, [[0.5, alpha(rim.d, 0)], [1, alpha(rim.d, 0.7)]]); c.stroke(s.path);
    c.strokeStyle = grad(c, s, [[0, alpha(rim.l, 0.95)], [0.42, alpha(rim.l, 0)]]); c.stroke(s.path);
    c.restore();
  }
  if (o.inner) { c.save(); c.clip(s.path); o.inner(); c.restore(); }
  c.lineWidth = lw; c.lineJoin = 'round'; c.lineCap = 'round'; c.strokeStyle = OUT; c.stroke(s.path);
}
/** A rod or curve with width `w`: outline, body, a highlight toward the light and a shade away from it. */
export function tube(c: Ctx, path: Path2D, w: number, r: Ramp) {
  c.save(); c.lineCap = 'round'; c.lineJoin = 'round';
  c.strokeStyle = OUT; c.lineWidth = w + 2.5; c.stroke(path);
  c.strokeStyle = r.m; c.lineWidth = w; c.stroke(path);
  c.translate(-LX * w * 0.3, -LY * w * 0.3); c.strokeStyle = alpha(r.d, 0.65); c.lineWidth = w * 0.3; c.stroke(path);
  c.translate(LX * w * 0.52, LY * w * 0.52); c.strokeStyle = r.l; c.lineWidth = w * 0.36; c.stroke(path);
  c.restore();
}
export function orb(c: Ctx, x: number, y: number, r: number, k: Ramp, sh = false) {
  const g = c.createRadialGradient(x + LX * r * 0.5, y + LY * r * 0.5, r * 0.08, x, y, r * 1.05);
  g.addColorStop(0, k.l); g.addColorStop(0.5, k.m); g.addColorStop(1, k.d);
  part(c, ell(x, y, r, r), g, undefined, { sh });
}
/** A glint: a soft white bloom and a four point star. */
export function glint(c: Ctx, x: number, y: number, r: number, col = '#ffffff') {
  c.save();
  const g = c.createRadialGradient(x, y, 0, x, y, r * 1.7);
  g.addColorStop(0, alpha(col, 0.85)); g.addColorStop(1, alpha(col, 0));
  c.fillStyle = g; c.beginPath(); c.arc(x, y, r * 1.7, 0, 7); c.fill();
  c.fillStyle = '#ffffff'; c.beginPath(); c.moveTo(x, y - r);
  c.quadraticCurveTo(x + r * 0.14, y - r * 0.14, x + r, y); c.quadraticCurveTo(x + r * 0.14, y + r * 0.14, x, y + r);
  c.quadraticCurveTo(x - r * 0.14, y + r * 0.14, x - r, y); c.quadraticCurveTo(x - r * 0.14, y - r * 0.14, x, y - r);
  c.fill(); c.restore();
}
/** A faceted gem: six sides, a lighter table, facet lines, a glint. */
export function gem(c: Ctx, x: number, y: number, r: number, k: Ramp) {
  const hex = (rr: number) => Array.from({ length: 6 }, (_, i) => [x + Math.cos((i * Math.PI) / 3 + Math.PI / 6) * rr, y + Math.sin((i * Math.PI) / 3 + Math.PI / 6) * rr]);
  const o = poly(hex(r), 1), t = hex(r * 0.52), tab = poly(t);
  part(c, o, metal(c, o, k), k);
  c.save(); c.clip(o.path); c.lineWidth = 0.6; c.strokeStyle = alpha(k.d, 0.7);
  hex(r).forEach((p, i) => { c.beginPath(); c.moveTo(t[i][0], t[i][1]); c.lineTo(p[0], p[1]); c.stroke(); });
  c.fillStyle = grad(c, tab, [[0, alpha(k.l, 0.95)], [1, alpha(k.m, 0.8)]]); c.fill(tab.path); c.stroke(tab.path);
  c.restore();
  glint(c, x + LX * r * 0.35, y + LY * r * 0.35, r * 0.4);
}
/** Fine mail rings over a shape, subtle: a dark ring and a bright upper-left arc each. */
export function rings(c: Ctx, s: Shape, k: Ramp) {
  c.save(); c.clip(s.path); c.lineWidth = 0.6;
  for (let y = s.y0, j = 0; y < s.y1 + 3; y += 3, j++) for (let x = s.x0 - 2 + (j % 2) * 1.7; x < s.x1 + 2; x += 3.4) {
    c.strokeStyle = alpha(k.d, 0.5); c.beginPath(); c.arc(x, y, 1.45, 0, 7); c.stroke();
    c.strokeStyle = alpha(k.l, 0.55); c.beginPath(); c.arc(x, y, 1.45, Math.PI * 0.95, Math.PI * 1.55); c.stroke();
  }
  c.restore();
}
/** A dashed stitch line. */
export function stitch(c: Ctx, pts: number[][], col = '#d9c096') {
  c.save(); c.setLineDash([1.7, 1.5]); c.lineWidth = 0.85; c.lineCap = 'butt'; c.strokeStyle = alpha(col, 0.85); c.stroke(trail(pts)); c.restore();
}
/** A rivet: a small round head with a dot of light. */
export function rivet(c: Ctx, x: number, y: number, k: Ramp, r = 1.5) {
  c.fillStyle = k.d; c.beginPath(); c.arc(x + 0.25, y + 0.25, r + 0.5, 0, 7); c.fill();
  c.fillStyle = k.m; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill();
  c.fillStyle = k.l; c.beginPath(); c.arc(x + LX * r * 0.4, y + LY * r * 0.4, r * 0.42, 0, 7); c.fill();
}
/** A soft glow (spell colours, embers). */
export function bloom(c: Ctx, x: number, y: number, r: number, col: string, a = 0.7) {
  const g = c.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, alpha(col, a)); g.addColorStop(1, alpha(col, 0));
  c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill();
}

// ---- rendering ----
const made = new Map<string, string>();
/**
 * Draw one icon to a data URL (cached by key). `rot` lays the 64 box's diagonal along x (weapons: hilt left, tip
 * right, then turned up 45 degrees); `mark` puts a small gold mark in the lower right (a named piece). The finished
 * art gets a soft drop shadow so it sits off the tile.
 */
export function render(key: string, rot: boolean, draw: (c: Ctx) => void, mark = false): string {
  const hit = made.get(key);
  if (hit !== undefined) return hit;
  if (typeof document === 'undefined') return '';
  const art = document.createElement('canvas'), out = document.createElement('canvas');
  art.width = art.height = out.width = out.height = SIZE;
  const c = art.getContext('2d'), o = out.getContext('2d');
  if (!c || !o) return '';
  c.scale(SIZE / 64, SIZE / 64);
  if (rot) { c.translate(32, 32); c.rotate(-Math.PI / 4); LX = 0; LY = -1; } else { LX = -0.7071; LY = -0.7071; }
  draw(c);
  c.setTransform(SIZE / 64, 0, 0, SIZE / 64, 0, 0); LX = LY = -0.7071;
  if (mark) goldMark(c, 54, 54);
  o.shadowColor = 'rgba(0,0,0,.55)'; o.shadowBlur = 7; o.shadowOffsetY = 3;
  o.drawImage(art, 0, 0);
  const url = out.toDataURL();
  made.set(key, url);
  return url;
}
/** The small gold mark on a named piece: a four point gold star in a dark disc. */
function goldMark(c: Ctx, x: number, y: number) {
  const g = ['#7a4e10', '#e0aa3a', '#fff0b0'] as const;
  orb(c, x, y, 7, { d: '#2a1e0c', m: '#3e2c12', l: '#5a4220' });
  c.beginPath(); c.moveTo(x, y - 5.2); c.quadraticCurveTo(x + 0.9, y - 0.9, x + 5.2, y); c.quadraticCurveTo(x + 0.9, y + 0.9, x, y + 5.2);
  c.quadraticCurveTo(x - 0.9, y + 0.9, x - 5.2, y); c.quadraticCurveTo(x - 0.9, y - 0.9, x, y - 5.2);
  const f = c.createLinearGradient(x - 4, y - 4, x + 4, y + 4);
  f.addColorStop(0, g[2]); f.addColorStop(0.5, g[1]); f.addColorStop(1, g[0]);
  c.fillStyle = f; c.fill(); c.lineWidth = 0.7; c.strokeStyle = OUT; c.stroke();
}
