/**
 * The pack's body and legs as smooth vector icons (iconvec.ts), each in light (leather), medium (mail) and heavy
 * (plate). The tier is in the metalwork (iconvecpal.ts armourPal: iron, the tier's colour on forged and pre-war, gold
 * on touched and turning, black iron with red veins on hungry); the stone, studs, strap and crest are the piece's own.
 */
import { alpha, gem, matte, metal, part, poly, rivet, rrect, rings, stitch, trail, tube, ell, glint, type Ctx, type Ramp, type Shape } from './iconvec';
import type { APal } from './iconvecpal';

const DARK_LEATHER: Ramp = { d: '#1c1008', m: '#4e3018', l: '#7a4e28' };
export const mirror = (pts: number[][]) => pts.map(([x, y]) => [64 - x, y]);
/** Red veins on black iron, a faint glow; none on other tiers. */
export function veins(c: Ctx, a: APal, lines: number[][][]) {
  if (!a.vein) return;
  c.save(); c.shadowColor = a.vein; c.shadowBlur = 5; c.strokeStyle = a.vein; c.lineWidth = 0.9; c.lineCap = 'round'; c.lineJoin = 'round';
  lines.forEach((l) => c.stroke(trail(l)));
  c.restore();
}
export function buckle(c: Ctx, a: APal, x: number, y: number, w = 8, h = 9) {
  const b = rrect(x - w / 2, y - h / 2, w, h, 1.6); part(c, b, metal(c, b, a.trim), a.trim, { sh: true });
  const hole = rrect(x - w / 2 + 2.4, y - h / 2 + 2.6, w - 4.8, h - 5.2, 0.8); c.fillStyle = '#1a1008'; c.fill(hole.path);
  if (a.crest) gem(c, x, y, 2.6, a.gem);
}
/** The strap across the chest and the studs, when the piece has them. */
function extras(c: Ctx, a: APal, studs: number[][]) {
  if (a.studs) studs.forEach(([x, y]) => rivet(c, x, y, a.trim, 1.5));
}

const SIL = [[23, 6], [41, 6], [51, 10], [60, 22], [53, 31], [47, 27], [47, 57], [17, 57], [17, 27], [11, 31], [4, 22], [13, 10]];
const NECK = (): Shape => poly([[24, 5], [40, 5], [33, 21], [31, 21]], 1);
function cuffs(c: Ctx, a: APal) { for (const p of [[[59.5, 23.5], [54, 30]], [[4.5, 23.5], [10, 30]]]) tube(c, trail(p), 2.6, a.trim); tube(c, trail([[19, 55.6], [45, 55.6]]), 2.4, a.trim); }

const bodyLight = (c: Ctx, a: APal) => {
  const body = poly(SIL, 3);
  part(c, body, matte(c, body, a.leather), a.leather, { inner: () => {
    if (a.strap) { c.fillStyle = matte(c, body, DARK_LEATHER); c.beginPath(); c.moveTo(20, 6); c.lineTo(27, 6); c.lineTo(48, 56); c.lineTo(41, 56); c.fill(); stitch(c, [[22, 8], [43, 55]], '#c8a070'); }
    stitch(c, [[21, 27], [21, 40]]); stitch(c, [[43, 27], [43, 40]]);
    c.fillStyle = 'rgba(0,0,0,.18)'; c.fillRect(40, 20, 12, 40);
  } });
  const nk = NECK(); part(c, nk, '#1a0f08', undefined, { lw: 2 });
  c.strokeStyle = '#d9c096'; c.lineWidth = 0.9; c.lineCap = 'round';
  for (let y = 8; y < 19; y += 4) { c.stroke(trail([[29, y], [35, y + 2.4]])); c.stroke(trail([[35, y], [29, y + 2.4]])); }
  const belt = rrect(16, 41, 32, 6, 1.5); part(c, belt, matte(c, belt, DARK_LEATHER), DARK_LEATHER, { sh: true });
  cuffs(c, a); buckle(c, a, 32, 44);
  extras(c, a, [[21, 12], [43, 12], [20, 34], [44, 34]]);
  veins(c, a, [[[22, 28], [26, 34], [24, 39]], [[42, 25], [38, 31], [41, 37]], [[30, 49], [33, 53]]]);
  glint(c, 17, 13, 1.7);
};
const bodyMedium = (c: Ctx, a: APal) => {
  const body = poly(SIL, 3);
  part(c, body, metal(c, body, a.metal), a.metal, { inner: () => { rings(c, body, a.metal); c.fillStyle = 'rgba(0,0,0,.16)'; c.fillRect(41, 20, 12, 40); } });
  const nk = NECK(); part(c, nk, '#10101a', undefined, { lw: 2 });
  tube(c, new Path2D('M 23,5.5 Q 32,19 41,5.5'), 3, a.trim);
  for (const pts of [[[15, 11], [23, 7], [24, 14], [16, 18]], mirror([[15, 11], [23, 7], [24, 14], [16, 18]])]) { const s = poly(pts, 1.5); part(c, s, matte(c, s, DARK_LEATHER), DARK_LEATHER, { sh: true }); }
  const belt = rrect(16, 41, 32, 6, 1.5); part(c, belt, matte(c, belt, DARK_LEATHER), DARK_LEATHER, { sh: true });
  cuffs(c, a); buckle(c, a, 32, 44);
  if (a.strap) { const s = poly([[22, 14], [27, 14], [44, 40], [39, 40]], 0.8); part(c, s, matte(c, s, DARK_LEATHER), DARK_LEATHER, { lw: 2 }); }
  extras(c, a, [[19, 13], [45, 13], [20, 35], [44, 35]]);
  veins(c, a, [[[22, 28], [26, 34], [24, 39]], [[42, 25], [38, 31], [41, 37]], [[30, 50], [33, 54]]]);
  glint(c, 17, 13, 1.7);
};
const bodyHeavy = (c: Ctx, a: APal) => {
  for (const pts of [[[6, 28], [17, 28], [16, 44], [7, 44]], mirror([[6, 28], [17, 28], [16, 44], [7, 44]])]) { const s = poly(pts, 2); part(c, s, metal(c, s, a.metal), a.metal, { sh: true }); tube(c, trail([[pts[3][0] + 0.5, 43], [pts[2][0] - 0.5, 43]]), 2.2, a.trim); }
  const torso = poly([[21, 8], [43, 8], [48, 16], [47, 40], [43, 57], [21, 57], [17, 40], [16, 16]], 4);
  part(c, torso, metal(c, torso, a.metal), a.metal, { sh: true, inner: () => {
    const g = c.createLinearGradient(27, 0, 37, 0); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.5, 'rgba(255,255,255,.32)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(27, 8, 10, 50);
    c.lineWidth = 1; for (const y of [45, 50.5]) { c.strokeStyle = alpha(a.metal.d, 0.85); c.stroke(trail([[16, y], [48, y]])); c.strokeStyle = alpha(a.metal.l, 0.6); c.stroke(trail([[16, y + 1.1], [48, y + 1.1]])); }
    c.strokeStyle = alpha(a.metal.d, 0.6); c.stroke(trail([[32, 14], [32, 44]]));
  } });
  tube(c, trail([[22, 56], [42, 56]]), 2.4, a.trim);
  if (a.crest) gem(c, 32, 27, 4, a.gem); else { const em = poly([[32, 21], [37, 28], [32, 35], [27, 28]], 1); part(c, em, metal(c, em, a.trim), a.trim, { lw: 1.8 }); }
  const gorget = rrect(24, 3, 16, 7, 2.6); part(c, gorget, metal(c, gorget, a.metal), a.metal, { sh: true });
  for (const pts of [[[2, 19], [7, 10], [18, 9], [23, 17], [20, 27], [6, 27]], mirror([[2, 19], [7, 10], [18, 9], [23, 17], [20, 27], [6, 27]])]) {
    const s = poly(pts, 4); part(c, s, metal(c, s, a.metal), a.metal, { sh: true, inner: () => { c.strokeStyle = alpha(a.metal.d, 0.7); c.lineWidth = 0.9; c.stroke(trail([[pts[0][0], 21.5], [pts[4][0] + (pts[0][0] < 30 ? 1 : -1), 21.5]])); } });
    tube(c, trail([[pts[5][0], 26.4], [pts[4][0], 26.4]]), 2, a.trim); rivet(c, pts[0][0] + (pts[0][0] < 30 ? 6 : -6), 15, a.trim, 1.3);
  }
  extras(c, a, [[20, 38], [44, 38]]);
  veins(c, a, [[[24, 16], [27, 24], [24, 33]], [[40, 14], [38, 22], [41, 30]], [[10, 17], [14, 22]]]);
  glint(c, 12, 14, 1.8);
};
export const BODY: Record<string, (c: Ctx, a: APal) => void> = { light: bodyLight, medium: bodyMedium, heavy: bodyHeavy };

const LEG = [[14, 9], [32, 9], [31, 34], [30, 59], [16, 59], [16, 34]];
function legs(c: Ctx, a: APal, kind: 'light' | 'medium' | 'heavy') {
  const mat = (s: Shape) => (kind === 'light' ? matte(c, s, a.leather) : metal(c, s, a.metal)), rim = kind === 'light' ? a.leather : a.metal;
  for (const pts of [LEG, mirror(LEG)]) {
    const s = poly(pts, 2.6), left = pts[0][0] < 30;
    part(c, s, mat(s), rim, { sh: true, inner: () => {
      if (kind === 'medium') rings(c, s, a.metal);
      if (kind === 'light') stitch(c, [[left ? 19 : 45, 14], [left ? 19.5 : 44.5, 56]]);
      if (kind === 'heavy') { c.strokeStyle = alpha(a.metal.d, 0.75); c.lineWidth = 0.9; c.stroke(trail([[14, 21], [32, 21]])); c.stroke(trail([[14, 21], [32, 21]])); const g = c.createLinearGradient(0, 0, 8, 0); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.5, 'rgba(255,255,255,.3)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(left ? 19 : 37, 42, 8, 15); }
    } });
    const cx = left ? 23 : 41;
    if (kind === 'heavy') { const k = ell(cx, 34, 7.2, 6); part(c, k, metal(c, k, a.metal), a.metal, { sh: true }); rivet(c, cx, 34, a.trim, 1.5); }
    if (kind === 'medium') { const k = poly([[cx - 6, 30], [cx + 6, 30], [cx + 5, 38], [cx - 5, 38]], 3); part(c, k, matte(c, k, DARK_LEATHER), DARK_LEATHER, { sh: true }); }
    tube(c, trail([[left ? 17.6 : 31.5, 57.6], [left ? 29.2 : 46.4, 57.6]]), 2.4, a.trim);
  }
  const belt = rrect(12, 4, 40, 8, 2); part(c, belt, matte(c, belt, DARK_LEATHER), DARK_LEATHER, { sh: true });
  buckle(c, a, 32, 8, 10, 10);
  if (a.studs) for (const x of [18, 25, 39, 46]) rivet(c, x, 8, a.trim, 1.3);
  veins(c, a, [[[20, 18], [23, 26], [20, 31]], [[44, 40], [41, 46], [44, 52]]]);
  glint(c, 19, 18, 1.6);
}
export const LEGS: Record<string, (c: Ctx, a: APal) => void> = { light: (c, a) => legs(c, a, 'light'), medium: (c, a) => legs(c, a, 'medium'), heavy: (c, a) => legs(c, a, 'heavy') };
