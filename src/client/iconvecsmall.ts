/** The pack's small vector icons (iconvec.ts): a pendant, a ring, a relic, the skill mark and the potion flasks. */
import { alpha, bloom, ell, gem, glint, matte, metal, orb, part, poly, rivet, rrect, svg, tone, trail, tube, type Ctx, type Ramp } from './iconvec';
import type { APal } from './iconvecpal';
import { veins } from './iconvecarmour';

const CORD: Ramp = { d: '#2a1a0c', m: '#6a4220', l: '#a8743c' };
const GOLD: Ramp = { d: '#7a4e10', m: '#e8b040', l: '#fff0b8' };

export const neck = (c: Ctx, a: APal) => {
  const chain = new Path2D('M 10,2 C 10,32 24,40 32,40 C 40,40 54,32 54,2');
  tube(c, chain, a.strap ? 2.6 : 2.2, a.strap ? CORD : a.trim);
  if (!a.strap) { c.save(); c.setLineDash([1.3, 1.5]); c.strokeStyle = alpha(a.trim.d, 0.8); c.lineWidth = 2.2; c.stroke(chain); c.restore(); }
  if (a.studs) for (const [x, y] of [[13, 15], [51, 15], [20, 30], [44, 30]]) rivet(c, x, y, a.trim, 1.4);
  const loop = new Path2D(); loop.ellipse(32, 36, 3.2, 3.8, 0, 0, 7); tube(c, loop, 1.6, a.trim);
  const bz = poly(Array.from({ length: 6 }, (_, i) => [32 + Math.cos((i * Math.PI) / 3 + Math.PI / 6) * 14.5, 46 + Math.sin((i * Math.PI) / 3 + Math.PI / 6) * 14.5]), 2.2);
  part(c, bz, metal(c, bz, a.trim), a.trim, { sh: true });
  const inner = ell(32, 46, 9.6, 9.6); part(c, inner, '#15101a', undefined, { lw: 1.6 });
  gem(c, 32, 46, 8.6, a.gem);
  for (let i = 0; i < 6; i++) rivet(c, 32 + Math.cos((i * Math.PI) / 3 + Math.PI / 6) * 12.4, 46 + Math.sin((i * Math.PI) / 3 + Math.PI / 6) * 12.4, a.trim, 1);
  veins(c, a, [[[22, 56], [26, 59]], [[40, 34], [43, 38]]]);
};
export const ring = (c: Ctx, a: APal) => {
  const band = new Path2D(); band.arc(32, 41, 15.5, 0, Math.PI * 2);
  tube(c, band, 8.4, a.trim);
  if (a.studs) for (const t of [2.2, 3.4, 5.6, 0.9]) rivet(c, 32 + Math.cos(t) * 15.5, 41 + Math.sin(t) * 15.5, a.trim, 1.3);
  const set = poly([[21, 21], [43, 21], [39, 31], [25, 31]], 2); part(c, set, metal(c, set, a.trim), a.trim, { sh: true });
  for (const x of [22, 42]) orb(c, x, 20.5, 2.2, a.trim);
  gem(c, 32, 18.5, 9, a.gem);
  veins(c, a, [[[17, 46], [19, 52]], [[46, 52], [49, 46]]]);
  glint(c, 18, 34, 1.5);
};
export const relic = (c: Ctx) => {
  bloom(c, 32, 34, 30, '#ffd870', 0.55);
  const faces: [number[][], string][] = [[[[32, 3], [18, 23], [32, 26]], GOLD.l], [[[32, 3], [46, 23], [32, 26]], '#f0c452'], [[[18, 23], [32, 26], [32, 61]], '#c8902a'], [[[46, 23], [32, 26], [32, 61]], GOLD.d]];
  const whole = poly([[32, 3], [46, 23], [32, 61], [18, 23]], 2);
  part(c, whole, GOLD.m, undefined, { inner: () => { faces.forEach(([pts, col]) => { c.fillStyle = col; c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.fill(); }); c.strokeStyle = alpha('#5a3a0a', 0.55); c.lineWidth = 0.8; c.stroke(trail([[18, 23], [32, 26], [46, 23]])); c.stroke(trail([[32, 3], [32, 61]])); c.strokeStyle = alpha('#ffffff', 0.5); c.stroke(trail([[32, 5], [20, 22]])); } });
  glint(c, 27, 15, 3.2); glint(c, 50, 10, 1.6); glint(c, 13, 40, 1.3); glint(c, 49, 46, 1.2);
};
export const skill = (c: Ctx) => {
  bloom(c, 32, 32, 30, '#7ac0ff', 0.55);
  const k: Ramp = { d: '#2a4a9a', m: '#5aa0f0', l: '#eaf8ff' }, star = svg('M 32,3 Q 35,29 61,32 Q 35,35 32,61 Q 29,35 3,32 Q 29,29 32,3 Z', 3, 3, 61, 61);
  part(c, star, metal(c, star, k), k, { inner: () => { c.strokeStyle = alpha('#ffffff', 0.55); c.lineWidth = 0.9; c.stroke(trail([[32, 5], [32, 59]])); c.stroke(trail([[5, 32], [59, 32]])); c.strokeStyle = alpha(k.d, 0.5); c.stroke(trail([[34, 34], [58, 34]])); c.stroke(trail([[34, 34], [34, 58]])); } });
  const core = ell(32, 32, 5, 5); part(c, core, '#ffffff', undefined, { lw: 1.2 });
  glint(c, 32, 32, 4.5, '#cfeaff'); glint(c, 50, 14, 1.8, '#cfeaff'); glint(c, 14, 50, 1.6, '#cfeaff'); glint(c, 14, 15, 1.2, '#cfeaff');
};
/** A potion flask: cork, glass neck, round body about two thirds full of its colour, a bright streak down the left. */
export const flask = (col: string) => (c: Ctx) => {
  const k = tone(col), body = svg('M 25,15 L 25,24 C 12,30 9,42 12,50 C 16,60 48,60 52,50 C 55,42 52,30 39,24 L 39,15 Z', 9, 15, 55, 60);
  const glass = c.createLinearGradient(10, 20, 54, 60); glass.addColorStop(0, '#dff0fa'); glass.addColorStop(1, '#8aa0b4');
  part(c, body, glass, undefined, { sh: true, inner: () => {
    const lq = c.createLinearGradient(14, 34, 50, 60); lq.addColorStop(0, k.l); lq.addColorStop(0.35, k.m); lq.addColorStop(1, k.d);
    c.fillStyle = lq; c.fillRect(8, 36, 48, 26);
    c.fillStyle = alpha(k.l, 0.9); c.beginPath(); c.ellipse(32, 36, 19, 3, 0, 0, 7); c.fill();
    c.fillStyle = alpha('#ffffff', 0.35); for (const [x, y, r] of [[38, 46, 1.9], [30, 52, 1.4], [43, 53, 1.1]]) { c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); }
    c.strokeStyle = alpha('#000000', 0.22); c.lineWidth = 4; c.stroke(body.path);
  } });
  const lip = rrect(22.5, 13, 19, 4.4, 1.8); part(c, lip, metal(c, lip, { d: '#6a7a8a', m: '#b8c8d6', l: '#f4faff' }), undefined, { lw: 2.2 });
  const cork = rrect(26, 3, 12, 11, 2.6); part(c, cork, matte(c, cork, { d: '#5a3818', m: '#a8743c', l: '#d8a468' }), { d: '#5a3818', m: '#a8743c', l: '#d8a468' }, { inner: () => { c.strokeStyle = 'rgba(60,30,10,.5)'; c.lineWidth = 0.7; c.stroke(trail([[28, 6], [36, 7.5]])); c.stroke(trail([[28, 10], [35, 11]])); } });
  c.save(); c.lineCap = 'round'; c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = 2.2; c.stroke(new Path2D('M 17,34 Q 13,42 16,50')); c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = 1.4; c.stroke(trail([[28, 18], [28, 23]])); c.restore();
  glint(c, 19, 31, 1.8);
};
