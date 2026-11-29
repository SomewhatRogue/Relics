/**
 * The Warrior's shield for the smooth puppet (docs/design/smooth-characters.md), as chosen with Master Cole
 * (shared/shieldlook.ts: shape, field, device, trim): its painted face, or its back (planks and straps) seen from
 * behind. `squeeze` narrows it as it turns side-on. Units as rig.ts; drawn round its middle.
 */
import type { ShieldLook } from '../../shared/shieldlook';
import { alpha, metal, part, type Ctx, type Ramp, type Shape } from '../iconvec';
import { GOLD, LEATHER, LW, lines } from './kit';

/** The six fields (shieldart.ts FIELD_COL's colours, in three shades for the smooth look). */
const FIELDS: Ramp[] = [
  { d: '#4a0c10', m: '#a8222a', l: '#ff6a5c' }, { d: '#0e1e44', m: '#2a4e92', l: '#7aa4ee' }, { d: '#0e2e14', m: '#2e6a36', l: '#7ac07e' },
  { d: '#08070a', m: '#24222a', l: '#5a5664' }, { d: '#6a665e', m: '#c8c4ba', l: '#ffffff' }, { d: '#4a3008', m: '#a8822a', l: '#ffd870' },
];
const TRIMS: Record<ShieldLook['trim'], Ramp> = { gold: GOLD, silver: { d: '#5a626c', m: '#b8c0ca', l: '#ffffff' }, iron: { d: '#16141a', m: '#3e3a46', l: '#7a7684' } };
const WOOD: Ramp = { d: '#2a1a0e', m: '#5e4024', l: '#9a7048' };

/** The outline of each shape, round (0, 0), half width `w`. */
function outline(shape: ShieldLook['shape'], w: number): Shape {
  const p = new Path2D(), h = shape === 'kite' ? 26 : 19;
  if (shape === 'round') p.ellipse(0, 0, w, 17, 0, 0, 7);
  else if (shape === 'kite') (p.moveTo(-w, -15), p.quadraticCurveTo(0, -21, w, -15), p.quadraticCurveTo(w * 0.95, 6, 0, h), p.quadraticCurveTo(-w * 0.95, 6, -w, -15));
  else (p.moveTo(-w, -17), p.lineTo(w, -17), p.lineTo(w, -3), p.quadraticCurveTo(w * 0.85, 11, 0, h), p.quadraticCurveTo(-w * 0.85, 11, -w, -3), p.closePath());
  return { path: p, x0: -w, y0: shape === 'round' ? -17 : -21, x1: w, y1: h };
}

/** The device painted on the field, in the trim's colour. */
function device(c: Ctx, l: ShieldLook, w: number, t: Ramp): void {
  const k = w / 15, g = c.createLinearGradient(-w, -18, w, 18);
  g.addColorStop(0, t.l), g.addColorStop(0.45, t.m), g.addColorStop(1, t.d);
  c.fillStyle = g; c.strokeStyle = alpha('#15121b', 0.85); c.lineWidth = 1.2;
  const shape = (pts: number[][]) => { c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x * k, y) : c.moveTo(x * k, y))); c.closePath(); c.fill(); c.stroke(); };
  if (l.device === 'chevron') shape([[-16, 6], [0, -8], [16, 6], [16, 13], [0, -1], [-16, 13]]);
  else if (l.device === 'cross') (shape([[-3, -18], [3, -18], [3, 20], [-3, 20]]), shape([[-16, -6], [16, -6], [16, 0], [-16, 0]]));
  else if (l.device === 'bend') shape([[-16, -18], [-8, -18], [16, 8], [16, 16]]);
  else if (l.device === 'quarters') (c.fillRect(-w, -20, w, 20), c.fillRect(0, 0, w, 22));
  else if (l.device === 'lantern') {
    const glow = c.createRadialGradient(0, -1, 0, 0, -1, 10);
    glow.addColorStop(0, 'rgba(255,214,120,.9)'), glow.addColorStop(1, 'rgba(255,214,120,0)');
    shape([[-5, -9], [5, -9], [6, 7], [-6, 7]]);
    (c.fillStyle = glow), c.beginPath(), c.arc(0, -1, 10, 0, 7), c.fill();
  }
}

/** The shield's face, or its back (`back`), narrowed by `squeeze` (1 square on, toward 0 edge on). */
export function drawShield(c: Ctx, l: ShieldLook, back: boolean, squeeze = 1): void {
  const w = (l.shape === 'round' ? 17 : 15) * Math.max(0.2, squeeze), s = outline(l.shape, w), t = TRIMS[l.trim], f = FIELDS[l.field] ?? FIELDS[0];
  if (back) {
    part(c, s, metal(c, s, WOOD), undefined, { lw: LW, inner: () => {
      lines(c, WOOD, 0.8, [-0.5, 0, 0.5].map((x) => [[x * w, -22], [x * w, 22]]), 1.1);
      for (const y of [-8, 6]) (c.fillStyle = LEATHER.m), c.fillRect(-w, y, w * 2, 4), (c.fillStyle = alpha(LEATHER.d, 0.8)), c.fillRect(-w, y + 3, w * 2, 1);
    } });
  } else {
    part(c, s, metal(c, s, f), f, { lw: LW, inner: () => {
      c.save(); c.scale(Math.max(0.2, squeeze), 1); device(c, l, w / Math.max(0.2, squeeze), t); c.restore();
    } });
  }
  // The trim round the edge, over a dark outline.
  c.save(); c.lineJoin = 'round';
  c.strokeStyle = '#15121b'; c.lineWidth = 6.6; c.stroke(s.path);
  c.strokeStyle = t.d; c.lineWidth = 4.4; c.stroke(s.path);
  c.strokeStyle = t.m; c.lineWidth = 2.8; c.stroke(s.path);
  c.translate(-0.5, -0.5); c.strokeStyle = alpha(t.l, 0.8); c.lineWidth = 1; c.stroke(s.path);
  c.restore();
  if (l.shape === 'round' && !back) {
    const p = new Path2D(); p.arc(0, 0, 4.5, 0, 7);
    part(c, { path: p, x0: -4.5, y0: -4.5, x1: 4.5, y1: 4.5 }, metal(c, { path: p, x0: -4.5, y0: -4.5, x1: 4.5, y1: 4.5 }, t), t, { lw: 1.4 });
  }
}
