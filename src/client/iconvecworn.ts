/**
 * The worn four as smooth vector icons (iconvec.ts): head (hood, coif and cap, great helm), hands (glove, mail glove,
 * plate gauntlet) and feet (boots, mailed boots, sabatons), light, medium and heavy, in the tier's metalwork
 * (iconvecpal.ts armourPal).
 */
import { alpha, ell, gem, glint, matte, metal, part, poly, rings, rivet, rrect, soft, stitch, svg, trail, tube, type Ctx, type Ramp, type Shape } from './iconvec';
import type { APal } from './iconvecpal';
import { veins } from './iconvecarmour';

const DARK: Ramp = { d: '#1c1008', m: '#4e3018', l: '#7a4e28' };
const mat = (c: Ctx, a: APal, w: string, s: Shape) => (w === 'light' ? matte(c, s, a.leather) : metal(c, s, a.metal));
const rimOf = (a: APal, w: string) => (w === 'light' ? a.leather : a.metal);
const ellPts = (cx: number, cy: number, rx: number, ry: number) => Array.from({ length: 25 }, (_, i) => [cx + Math.cos((i / 24) * 7) * rx, cy + Math.sin((i / 24) * 7) * ry]);
const hole = (c: Ctx, s: Shape) => { const g = c.createRadialGradient(32, 34, 2, 32, 38, 16); g.addColorStop(0, '#2a2234'); g.addColorStop(1, '#07060a'); part(c, s, g, undefined, { lw: 2 }); };

const headLight = (c: Ctx, a: APal) => {
  const hood = soft([[32, 4], [45, 13], [50, 30], [48, 50], [40, 58], [24, 58], [16, 50], [14, 30], [19, 13]]);
  part(c, hood, matte(c, hood, a.cloth), a.cloth, { sh: true, inner: () => { c.strokeStyle = alpha(a.cloth.d, 0.6); c.lineWidth = 1; c.stroke(trail([[25, 14], [20, 30], [20, 46]])); c.stroke(trail([[40, 14], [44, 30], [44, 46]])); } });
  const op = ell(32, 36, 9.5, 13); hole(c, op);
  stitch(c, ellPts(32, 36, 11.4, 15), '#c8d0a0');
  c.fillStyle = '#e8f0ff'; for (const x of [28.4, 35.6]) { c.beginPath(); c.ellipse(x, 34, 1.1, 1.5, 0, 0, 7); c.fill(); }
  tube(c, trail([[24, 57], [40, 57]]), 2.2, a.trim);
  if (a.crest) gem(c, 32, 56.5, 3, a.gem);
  if (a.studs) for (const x of [26, 38]) rivet(c, x, 57, a.trim, 1.2);
  veins(c, a, [[[22, 20], [24, 28]], [[42, 22], [40, 30]]]);
  glint(c, 24, 12, 1.7);
};
const headMedium = (c: Ctx, a: APal) => {
  const coif = soft([[32, 6], [47, 14], [53, 34], [49, 54], [32, 59], [15, 54], [11, 34], [17, 14]]);
  part(c, coif, metal(c, coif, a.metal), a.metal, { sh: true, inner: () => rings(c, coif, a.metal) });
  hole(c, ell(32, 40, 9, 12.5));
  const dome = svg('M 13,30 C 12,5 52,5 51,30 Z', 12, 8, 52, 30);
  part(c, dome, metal(c, dome, a.metal), a.metal, { sh: true, inner: () => { const g = c.createLinearGradient(26, 0, 38, 0); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.5, 'rgba(255,255,255,.28)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(26, 8, 12, 24); } });
  const band = rrect(11, 27, 42, 6, 2.5); part(c, band, metal(c, band, a.trim), a.trim, { sh: true });
  const nose = rrect(29.8, 31, 4.4, 17, 1.8); part(c, nose, metal(c, nose, a.metal), a.metal, { sh: true });
  if (a.crest) gem(c, 32, 30, 3.1, a.gem);
  if (a.studs) for (const x of [17, 47]) rivet(c, x, 30, a.metal, 1.3);
  if (a.strap) { tube(c, trail([[13, 33], [18, 54]]), 1.8, DARK); tube(c, trail([[51, 33], [46, 54]]), 1.8, DARK); }
  veins(c, a, [[[20, 14], [22, 22]], [[44, 16], [42, 24]]]);
  glint(c, 21, 15, 1.8);
};
const headHeavy = (c: Ctx, a: APal) => {
  if (a.crest) { const pl = svg('M 18,10 C 14,-4 50,-4 46,10 Z', 14, 0, 50, 10), g = c.createLinearGradient(18, 0, 46, 10); g.addColorStop(0, '#e8707a'); g.addColorStop(1, '#8a1e2c'); part(c, pl, g, undefined, { lw: 2.2 }); }
  const h = poly([[17, 8], [47, 8], [51, 14], [51, 50], [45, 60], [19, 60], [13, 50], [13, 14]], 4);
  part(c, h, metal(c, h, a.metal), a.metal, { sh: true, inner: () => {
    const g = c.createLinearGradient(26, 0, 38, 0); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.5, 'rgba(255,255,255,.3)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(26, 8, 12, 52);
    c.strokeStyle = alpha(a.metal.d, 0.7); c.lineWidth = 0.9; c.stroke(trail([[32, 32], [32, 60]])); c.fillStyle = '#07060a';
    for (const [x, y] of [[40, 38], [44, 38], [40, 43], [44, 43], [40, 48], [44, 48]]) { c.beginPath(); c.arc(x, y, 1, 0, 7); c.fill(); }
  } });
  tube(c, trail([[15, 13.5], [49, 13.5]]), 2.4, a.trim); tube(c, trail([[18, 55.5], [46, 55.5]]), 2.4, a.trim);
  const vs = rrect(16, 25, 32, 5, 2); part(c, vs, '#07060a', undefined, { lw: 2 });
  if (a.studs) for (const x of [18, 46]) rivet(c, x, 20, a.trim, 1.3);
  veins(c, a, [[[20, 14], [22, 22]], [[42, 52], [45, 46]]]);
  glint(c, 21, 17, 1.9);
};
export const HEAD: Record<string, (c: Ctx, a: APal) => void> = { light: headLight, medium: headMedium, heavy: headHeavy };

function glove(c: Ctx, a: APal, w: 'light' | 'medium' | 'heavy') {
  const rim = rimOf(a, w);
  [[21, 9], [28.5, 5], [36, 6.5], [43.5, 11]].forEach(([x, top]) => {
    const f = rrect(x, top, 7.4, 33 - top, 3.5);
    part(c, f, mat(c, a, w, f), rim, { inner: () => { if (w === 'medium') rings(c, f, a.metal); if (w === 'heavy') { c.strokeStyle = alpha(a.metal.d, 0.8); c.lineWidth = 0.9; for (const y of [top + 8, top + 15]) c.stroke(trail([[x, y], [x + 8, y]])); } } });
  });
  const palm = rrect(20.5, 27, 31, 22, 6);
  part(c, palm, mat(c, a, w, palm), rim, { sh: true, inner: () => { if (w === 'medium') rings(c, palm, a.metal); if (w === 'light') stitch(c, [[26, 30], [26, 44]]); } });
  const th = poly([[11, 31], [21, 37], [22, 47], [12, 43]], 3.4);
  part(c, th, mat(c, a, w, th), rim, { sh: true, inner: () => { if (w === 'medium') rings(c, th, a.metal); } });
  if (w === 'heavy') { const bp = rrect(25, 31, 22, 10, 3); part(c, bp, metal(c, bp, a.trim), a.trim, { sh: true }); if (a.crest) gem(c, 36, 36, 2.6, a.gem); } else if (a.crest) gem(c, 36, 38, 3, a.gem);
  const cuff = poly([[17, 47], [53, 47], [55, 61], [15, 61]], 2.6);
  part(c, cuff, w === 'heavy' ? metal(c, cuff, a.metal) : matte(c, cuff, DARK), w === 'heavy' ? a.metal : DARK, { sh: true });
  tube(c, trail([[17, 48.4], [53, 48.4]]), 2.3, a.trim); tube(c, trail([[15.8, 59.6], [54.2, 59.6]]), 2.3, a.trim);
  if (a.studs) for (const x of [24, 32, 40, 47]) rivet(c, x, 54, a.trim, 1.3);
  veins(c, a, [[[24, 14], [26, 22]], [[44, 18], [42, 26]]]);
  glint(c, 25, 11, 1.7);
}
export const HANDS: Record<string, (c: Ctx, a: APal) => void> = { light: (c, a) => glove(c, a, 'light'), medium: (c, a) => glove(c, a, 'medium'), heavy: (c, a) => glove(c, a, 'heavy') };

function boot(c: Ctx, a: APal, w: 'light' | 'medium' | 'heavy') {
  const b = poly([[22, 5], [44, 5], [45, 36], [53, 43], [55, 56], [8, 56], [7, 49], [13, 42], [22, 38]], 3), shaft = w === 'light' ? a.leather : a.metal;
  part(c, b, w === 'light' ? matte(c, b, a.leather) : metal(c, b, a.metal), shaft, { sh: true, inner: () => {
    if (w === 'medium') rings(c, b, a.metal);
    if (w === 'light') { stitch(c, [[24, 16], [24, 36]]); c.fillStyle = 'rgba(0,0,0,.16)'; c.fillRect(38, 5, 8, 52); }
    if (w === 'heavy') { c.lineWidth = 1; for (const y of [18, 25, 32]) { c.strokeStyle = alpha(a.metal.d, 0.8); c.stroke(trail([[20, y], [46, y]])); c.strokeStyle = alpha(a.metal.l, 0.55); c.stroke(trail([[20, y + 1.1], [46, y + 1.1]])); } for (const x of [18, 25, 33]) { c.strokeStyle = alpha(a.metal.d, 0.8); c.stroke(trail([[x, 42], [x + 4, 56]])); } }
  } });
  if (w === 'light') { const cf = rrect(20.5, 4, 26, 9, 3); part(c, cf, matte(c, cf, a.leather), a.leather, { sh: true }); stitch(c, [[23, 8.5], [44, 8.5]]); c.strokeStyle = '#d9c096'; c.lineWidth = 0.9; for (let y = 16; y < 32; y += 4.5) { c.stroke(trail([[25, y], [31, y + 2.6]])); c.stroke(trail([[31, y], [25, y + 2.6]])); } }
  if (w === 'medium') { const tc = poly([[8, 56], [7, 49], [13, 42], [25, 41], [25, 56]], 3); part(c, tc, metal(c, tc, a.metal), a.metal, { sh: true }); tube(c, trail([[24.6, 43], [24.6, 55]]), 2, a.trim); }
  const strap = rrect(21, 29, 25, 5.4, 1.5); part(c, strap, matte(c, strap, DARK), DARK, { sh: true });
  const bk = rrect(38, 28, 6, 7.4, 1.4); part(c, bk, metal(c, bk, a.trim), a.trim, { lw: 2 });
  if (a.crest) gem(c, 30, 31.7, 2.3, a.gem);
  tube(c, trail([[23.5, 6.2], [43.5, 6.2]]), 2.2, a.trim);
  const sole = poly([[6, 53], [56, 53], [57, 60], [7, 60]], 2.8); part(c, sole, matte(c, sole, DARK), DARK, { sh: true });
  if (a.studs) for (const x of [12, 22, 32, 42, 51]) rivet(c, x, 56.6, a.trim, 1.1);
  veins(c, a, [[[27, 18], [30, 26]], [[14, 48], [20, 52]]]);
  glint(c, 27, 12, 1.7);
}
export const FEET: Record<string, (c: Ctx, a: APal) => void> = { light: (c, a) => boot(c, a, 'light'), medium: (c, a) => boot(c, a, 'medium'), heavy: (c, a) => boot(c, a, 'heavy') };
