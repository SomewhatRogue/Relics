/** The bows, the crossbow and the censer as smooth vector icons (iconvecweapons.ts has the rest, and the registry). */
import { BLADES, spark } from './iconvecweapons';
import { alpha, bloom, ell, glint, matte, metal, orb, part, poly, rrect, svg, tone, trail, tube, type Ctx } from './iconvec';
import type { WPal } from './iconvecpal';

const STRING = '#efe4c8';
const thread = (c: Ctx, pts: number[][]) => { c.save(); c.lineCap = 'round'; c.lineJoin = 'round'; c.strokeStyle = '#15121b'; c.lineWidth = 2.5; c.stroke(trail(pts)); c.strokeStyle = STRING; c.lineWidth = 0.95; c.stroke(trail(pts)); c.restore(); };

/** A bow standing upright: the limb curves out to the right, the string on the left; an arrow nocked if `arrow`. */
function bow(c: Ctx, p: WPal, o: { tx: number; ty: number; by: number; bx: number; w: number; arrow: boolean }) {
  const { tx, ty, by, bx } = o, k = (by - ty) * 0.2, pull = o.arrow ? 7 : 0, mid = (ty + by) / 2;
  thread(c, [[tx, ty], [tx - pull, mid], [tx, by]]);
  tube(c, new Path2D(`M ${tx} ${ty} C ${bx} ${ty + k} ${bx} ${by - k} ${tx} ${by}`), o.w, p.wood);
  orb(c, tx, ty, 2.2, p.fit); orb(c, tx, by, 2.2, p.fit);
  const gx = tx * 0.25 + bx * 0.75, gr = rrect(gx - 2.7, mid - 7, 5.4, 14, 2); part(c, gr, matte(c, gr, p.grip), p.grip, { inner: () => { c.strokeStyle = alpha(p.grip.l, 0.5); c.lineWidth = 0.9; for (let y = mid - 6; y < mid + 6; y += 3) c.stroke(trail([[gx - 3, y], [gx + 3, y + 1.6]])); } });
  if (o.arrow) {
    const nx = tx - pull, f = (dy: number, col: string) => { const s = poly([[nx + 1, mid], [nx + 5, mid + dy], [nx + 11, mid + dy], [nx + 8, mid]], 0.5); part(c, s, col, undefined, { lw: 1.6 }); };
    tube(c, trail([[nx, mid], [57, mid]]), 1.7, { d: '#8a6a3c', m: '#c8a468', l: '#f0dcb0' });
    f(-3.6, '#e8e4ee'); f(3.6, '#c8483a');
    const hd = poly([[54, mid - 3.4], [62, mid], [54, mid + 3.4]], 0.6); part(c, hd, metal(c, hd, p.steel), p.steel);
    spark(c, p, 60, mid);
  } else spark(c, p, tx + 1, ty + 1);
  glint(c, gx - 1, ty + 12, 1.6);
}
const longbow = (c: Ctx, p: WPal) => bow(c, p, { tx: 20, ty: 3, by: 61, bx: 61, w: 3.8, arrow: true });
const shortbow = (c: Ctx, p: WPal) => bow(c, p, { tx: 27, ty: 9, by: 55, bx: 64, w: 4.6, arrow: false });

const crossbow = (c: Ctx, p: WPal) => {
  const st = poly([[-33, -3.6], [-24, -4.8], [17, -2.9], [17, 2.9], [-24, 4.8], [-33, 3.6]], 1.6);
  part(c, st, matte(c, st, p.wood), p.wood, { inner: () => { c.strokeStyle = alpha(p.wood.d, 0.55); c.lineWidth = 0.6; c.stroke(trail([[-30, 1], [14, 0.8]])); c.strokeStyle = alpha('#000000', 0.5); c.lineWidth = 1.3; c.stroke(trail([[-14, -0.6], [16, -0.6]])); } });
  tube(c, new Path2D('M -16,3 Q -12,10.5 -5,3.4'), 1.7, p.fit);
  const tr = poly([[-10, 3], [-7.4, 3], [-8, 7]], 0.5); part(c, tr, metal(c, tr, p.steel), p.steel, { lw: 1.6 });
  tube(c, new Path2D('M 14,-27 Q 30,0 14,27'), 4.8, p.wood);
  for (const y of [-27, 27]) orb(c, 14, y, 2.4, p.fit);
  const bd = rrect(12.2, -4.2, 5, 8.4, 1.6); part(c, bd, metal(c, bd, p.fit), p.fit, { sh: true });
  const stir = new Path2D(); stir.ellipse(20, 0, 2.3, 3.2, 0, 0, 7); tube(c, stir, 1.3, p.steel);
  const g = [[14, -27], [-8, 0], [14, 27]]; c.save(); c.lineCap = 'round'; c.lineJoin = 'round'; c.strokeStyle = '#15121b'; c.lineWidth = 2.3; c.stroke(trail(g)); c.strokeStyle = STRING; c.lineWidth = 0.9; c.stroke(trail(g)); c.restore();
  tube(c, trail([[-8, 0], [29, 0]]), 1.8, { d: '#8a6a3c', m: '#c8a468', l: '#f0dcb0' });
  const hd = poly([[27, -3.4], [37, 0], [27, 3.4]], 0.6); part(c, hd, metal(c, hd, p.steel), p.steel);
  const fl = poly([[-7, 0], [-3, -3.2], [3, -3.2], [0, 0]], 0.5); part(c, fl, '#c8483a', undefined, { lw: 1.5 });
  glint(c, 4, -3.2, 1.7); spark(c, p, 35);
};

const censer = (c: Ctx, p: WPal) => {
  for (const dx of [-12, 12, 0]) tube(c, trail([[32, 7], [32 + dx, 27]]), 1.4, p.steel);
  const ring = new Path2D(); ring.ellipse(32, 6, 4.4, 3.4, 0, 0, 7); tube(c, ring, 1.8, p.fit);
  const bowl = svg('M 14,33 L 50,33 C 50,52 40,58 32,58 C 24,58 14,52 14,33 Z', 14, 33, 50, 58);
  part(c, bowl, metal(c, bowl, p.fit), p.fit);
  const lid = svg('M 15,34 C 14,17 50,17 49,34 Z', 14, 18, 50, 34);
  part(c, lid, metal(c, lid, p.fit), p.fit, { sh: true, inner: () => { for (const [x, y] of [[24, 29], [32, 25.5], [40, 29]]) { bloom(c, x, y, 7, '#ff9a3c', 0.8); const h = ell(x, y, 2.5, 1.6); c.fillStyle = '#ffc068'; c.fill(h.path); c.lineWidth = 0.8; c.strokeStyle = 'rgba(30,10,0,.8)'; c.stroke(h.path); } } });
  const bd = rrect(12, 32, 40, 4.6, 2); part(c, bd, metal(c, bd, tone('#8a6a30')), p.fit, { sh: true });
  const ft = rrect(23, 55, 18, 4.2, 1.8); part(c, ft, metal(c, ft, p.fit), p.fit);
  rivetRow(c, p);
  glint(c, 21, 40, 2.2); spark(c, p, 32, 12);
};
const rivetRow = (c: Ctx, p: WPal) => { for (const x of [20, 32, 44]) { c.fillStyle = p.fit.l; c.beginPath(); c.arc(x, 34.3, 0.9, 0, 7); c.fill(); } };

/** Every weapon kit: its drawing and whether it lies along x (turned 45 degrees) or stands upright. */
export const WEAPON_ART: Record<string, { rot: boolean; draw: (c: Ctx, p: WPal) => void }> = {
  ...Object.fromEntries(Object.entries(BLADES).map(([k, draw]) => [k, { rot: true, draw }])),
  crossbow: { rot: true, draw: crossbow }, longbow: { rot: false, draw: longbow }, shortbow: { rot: false, draw: shortbow }, censer: { rot: false, draw: censer },
};
