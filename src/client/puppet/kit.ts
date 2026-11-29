/**
 * The smooth characters pilot's drawing kit (docs/design/smooth-characters.md): the pack icons' way of drawing
 * (iconvec.ts: a clean dark outline, gradient shading lit from the upper left, a bright rim on metal) made into limbs,
 * plates and blades for the puppets. Units as rig.ts: 64 a tile.
 */
import { alpha, matte, metal, part, tube, type Ctx, type Ramp, type Shape } from '../iconvec';
import type { Pt } from './rig';

export const PLATE: Ramp = { d: '#14161d', m: '#353a47', l: '#8f99ad' };
export const GOLD: Ramp = { d: '#6a4210', m: '#d4a537', l: '#ffe49a' };
export const CLOTH: Ramp = { d: '#0d0b10', m: '#221e28', l: '#46404e' };
export const CLOAK: Ramp = { d: '#0c0a10', m: '#201b26', l: '#43394d' };
export const LINING: Ramp = { d: '#5a3a0c', m: '#b8862a', l: '#f0cc70' };
export const STEEL: Ramp = { d: '#55505c', m: '#9aa4ae', l: '#f2f5f8' };
export const LEATHER: Ramp = { d: '#22140a', m: '#58381e', l: '#9a6a40' };
export const SKIN: Ramp = { d: '#7a4a32', m: '#c08868', l: '#f0c4a4' };
/** The outline's width: thinner than the icons' (a figure is smaller on screen than an icon is). */
export const LW = 2.1;

/** A tapered limb from `a` (width `wa`) to `b` (width `wb`), round at both ends. */
export function seg(a: Pt, b: Pt, wa: number, wb: number): Shape {
  const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1, nx = -dy / d, ny = dx / d, an = Math.atan2(ny, nx);
  const p = new Path2D(), ra = wa / 2, rb = wb / 2;
  p.moveTo(a[0] + nx * ra, a[1] + ny * ra);
  p.lineTo(b[0] + nx * rb, b[1] + ny * rb);
  p.arc(b[0], b[1], rb, an, an + Math.PI, true);
  p.lineTo(a[0] - nx * ra, a[1] - ny * ra);
  p.arc(a[0], a[1], ra, an + Math.PI, an, true);
  p.closePath();
  const r = Math.max(ra, rb);
  return { path: p, x0: Math.min(a[0], b[0]) - r, y0: Math.min(a[1], b[1]) - r, x1: Math.max(a[0], b[0]) + r, y1: Math.max(a[1], b[1]) + r };
}

/** A shape filled as metal (a rim of light on its lit edge) or as cloth and leather. */
export function metalPart(c: Ctx, s: Shape, r: Ramp, inner?: () => void): void {
  part(c, s, metal(c, s, r), r, { lw: LW, inner });
}
export function mattePart(c: Ctx, s: Shape, r: Ramp, inner?: () => void): void {
  part(c, s, matte(c, s, r), undefined, { lw: LW, inner });
}

/** A gold rivet a plate is held by. */
export function stud(c: Ctx, x: number, y: number, r = 1.7): void {
  c.fillStyle = GOLD.d; c.beginPath(); c.arc(x + 0.3, y + 0.3, r + 0.5, 0, 7); c.fill();
  c.fillStyle = GOLD.m; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill();
  c.fillStyle = GOLD.l; c.beginPath(); c.arc(x - r * 0.35, y - r * 0.35, r * 0.45, 0, 7); c.fill();
}

/** A gold band along a line (a plate's edge, a cloak's hem). */
export const band = (c: Ctx, pts: Pt[], w = 2.4, r: Ramp = GOLD) => {
  const p = new Path2D();
  pts.forEach(([x, y], i) => (i ? p.lineTo(x, y) : p.moveTo(x, y)));
  tube(c, p, w, r);
};

/** Faint lines inside a shape (folds, plate seams), in a shade of its dark. */
export function lines(c: Ctx, r: Ramp, a: number, ls: Pt[][], w = 0.9): void {
  c.save(); c.strokeStyle = alpha(r.d, a); c.lineWidth = w; c.lineCap = 'round';
  for (const l of ls) { c.beginPath(); l.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.stroke(); }
  c.restore();
}

/**
 * A sword in the hand at `h`, along `d` (a unit vector): the pommel and grip behind the hand, the guard at it, the
 * blade out to its tip `len` away.
 */
export function sword(c: Ctx, h: Pt, d: Pt, len = 58): void {
  const [dx, dy] = d, nx = -dy, ny = dx, at = (k: number, w = 0): Pt => [h[0] + dx * k + nx * w, h[1] + dy * k + ny * w];
  const bl = new Path2D(), pts = [at(6, 3.1), at(len - 9, 2.6), at(len, 0), at(len - 9, -2.6), at(6, -3.1)];
  pts.forEach(([x, y], i) => (i ? bl.lineTo(x, y) : bl.moveTo(x, y)));
  bl.closePath();
  const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
  const blade: Shape = { path: bl, x0: Math.min(...xs), y0: Math.min(...ys), x1: Math.max(...xs), y1: Math.max(...ys) };
  metalPart(c, blade, STEEL, () => {
    c.strokeStyle = alpha(STEEL.d, 0.75); c.lineWidth = 1; c.beginPath(); c.moveTo(...at(8)); c.lineTo(...at(len - 14)); c.stroke();
  });
  const grip = new Path2D(); grip.moveTo(...at(-8)); grip.lineTo(...at(3));
  tube(c, grip, 3.6, LEATHER);
  const guard = new Path2D(); guard.moveTo(...at(4.5, 8.5)); guard.lineTo(...at(4.5, -8.5));
  tube(c, guard, 3.4, GOLD);
  const [px, py] = at(-10);
  const pom = new Path2D(); pom.arc(px, py, 3.2, 0, 7);
  part(c, { path: pom, x0: px - 3.2, y0: py - 3.2, x1: px + 3.2, y1: py + 3.2 }, metal(c, { path: pom, x0: px - 3.2, y0: py - 3.2, x1: px + 3.2, y1: py + 3.2 }, GOLD), GOLD, { lw: 1.6 });
}

/** A gauntleted hand: a small dark-steel fist. */
export function fist(c: Ctx, at: Pt, r = 5.2): void {
  const p = new Path2D(); p.ellipse(at[0], at[1], r, r * 0.92, 0, 0, 7);
  metalPart(c, { path: p, x0: at[0] - r, y0: at[1] - r, x1: at[0] + r, y1: at[1] + r }, PLATE);
}
