/**
 * Wickhold's church at the head of the Kirk Steps: the tower stands forward over the street with the door in its foot, the nave
 * behind it, a spire. Its bell went into the melt with all the others: the openings are empty and the sky shows through. Its front
 * stands on the thing's own spot. A first building of its own shape; the landmark slice makes it splendid.
 */
import { Rng } from '../../../../shared/rng';
import type { Thing } from '../../../../shared/vale/things';
import type { Geo, V } from '../geo';
import { CHAR, LIT, OLDSTONE, PLANK, STONE, TIMBER } from '../ramps';
import { GILT, LEAD, SLATE, cage, cover, face, quoins, roof, stones } from './kit';
import { buttress, leads, pierced, type Hole } from './masonry';

/** Half the tower's width, its stages, the spire's point; the nave's half length, its front, depth, eave and ridge. */
const T = 3.5, BELFRY = 9.8, TOP = 19, POINT = 34, NAVE = 11.7, NZ = -2.9, ND = 9.8, EAVE = 7.6, RIDGE = 14.6;

export function church(g: Geo, t: Thing): void {
  const r = new Rng(811), worn = !!t.more?.worn;
  g.at(t.x, 0, t.y);
  tower(g, r), spire(g, r), nave(g, r, worn);
}

function tower(g: Geo, r: Rng): void {
  const f = face([-T, 0], [T, 0]), back = face([T, -T * 2], [-T, -T * 2]), w = face([-T, -T * 2], [-T, 0]), e = face([T, 0], [T, -T * 2]), L = T * 2;
  const door: Hole = { u: T, w: 2.5, y: 0, h: 4, arch: 1.5, deep: 0.9 }, over: Hole = { u: T, w: 1.7, y: 5.4, h: 3.3, arch: 1, fill: LIT, deep: 0.5 };
  const bells = (k: number): Hole[] => [-1, 1].map((s) => ({ u: T + s * 1.45, w: 1.5, y: BELFRY + 1.2, h: 5.6, arch: 1.1, through: true, deep: k }));
  pierced(g, f.P, L, -0.5, BELFRY, r, OLDSTONE, 1.05, [door, over]), leads(g, f.P, over, 3, 4);
  pierced(g, f.P, L, BELFRY, TOP, r, OLDSTONE, 1.05, bells(0.9)), pierced(g, w.P, L, BELFRY, TOP, r, OLDSTONE, 1.05, bells(0.9)), pierced(g, e.P, L, BELFRY, TOP, r, OLDSTONE, 1.05, bells(0.9)), pierced(g, back.P, L, BELFRY, TOP, r, OLDSTONE, 1.4, bells(0.4));
  // (The back of each opening's wall as it is seen from inside the empty belfry, and the beam the bell hung from.)
  for (const s of [-1, 1]) g.quad([s * (T - 0.9), BELFRY, -T * 2 + 0.9], [s * (T - 0.9), BELFRY, -0.9], [s * (T - 0.9), TOP, -0.9], [s * (T - 0.9), TOP, -T * 2 + 0.9], CHAR, 0.12);
  g.quad([-T, BELFRY + 0.6, 0], [T, BELFRY + 0.6, 0], [T, BELFRY + 0.6, -L], [-T, BELFRY + 0.6, -L], TIMBER, -0.1), g.beam([-T, BELFRY + 5.6, -T], [T, BELFRY + 5.6, -T], 0.5, TIMBER, 0.06);
  stones(g, w.P, 0, L, -0.5, BELFRY, r, OLDSTONE, 1.2), stones(g, e.P, 0, L, -0.5, BELFRY, r, OLDSTONE, 1.2);
  for (const q of [f, w, e]) { for (const y of [4.9, BELFRY, TOP - 0.5]) g.quad(q.P(-0.12, y, 0.2), q.P(L + 0.12, y, 0.2), q.P(L + 0.12, y + 0.36, 0.2), q.P(-0.12, y + 0.36, 0.2), STONE, 0.08), g.quad(q.P(-0.12, y + 0.36, 0.2), q.P(L + 0.12, y + 0.36, 0.2), q.P(L + 0.12, y + 0.5, 0), q.P(-0.12, y + 0.5, 0), STONE, 0.1); }
  for (const u of [0.45, L - 0.45]) buttress(g, f.P, u, 0.95, 1.1, -0.5, BELFRY + 2.4, r, STONE);
  for (const q of [w, e]) buttress(g, q.P, q === w ? L - 0.5 : 0.5, 0.95, 0.9, -0.5, BELFRY + 2, r, STONE);
  quoins(g, f.P, 0, 1, BELFRY + 3, TOP, r), quoins(g, f.P, L, -1, BELFRY + 3, TOP, r);
  // The parapet, pierced, a pinnacle at each corner.
  for (const q of [f, w, e]) for (let i = 0; i < 5; i++) { const a = 0.25 + (i / 5) * (L - 0.5); stones(g, (u, y, o = 0) => q.P(a + u, y, o + 0.1), 0, 0.9, TOP, TOP + 1.15, r, STONE, 0.7), g.quad(q.P(a - 0.05, TOP + 1.15, 0.16), q.P(a + 0.95, TOP + 1.15, 0.16), q.P(a + 0.95, TOP + 1.15, -0.4), q.P(a - 0.05, TOP + 1.15, -0.4), OLDSTONE, 0.1); }
  for (const x of [-T, T]) for (const z of [0, -L]) g.limb([[x, TOP - 0.4, z], [x, TOP + 1.7, z], [x, TOP + 3.4, z]], [0.42, 0.34, 0.03], STONE, 4, () => 0, 0.78);
  // The door: two leaves under the arch, great straps; a lamp each side; three steps worn hollow.
  for (let i = 0; i < 6; i++) g.quad(f.P(T - 1.2 + i * 0.4 + 0.02, 0, -0.55), f.P(T - 1.2 + (i + 1) * 0.4 - 0.02, 0, -0.55), f.P(T - 1.2 + (i + 1) * 0.4 - 0.02, 3.4, -0.55), f.P(T - 1.2 + i * 0.4 + 0.02, 3.4, -0.55), PLANK, r.range(-0.14, 0.02));
  for (const y of [0.7, 2.5]) g.beam(f.P(T - 1.15, y, -0.5), f.P(T + 1.15, y, -0.5), 0.16, CHAR, 0.2);
  for (const s of [-1, 1]) { const q = f.P(T + s * 2.05, 2.8, 0.7); g.beam([q[0], 3.45, 0], [q[0], 3.45, q[2]], 0.1, CHAR, 0.2), cage(g, ...q, 1.2); }
  for (let i = 0; i < 2; i++) g.box(0, -0.3, 0.35 + (1 - i) * 0.4, 3.6 - i * 0.3, 0.42 + i * 0.16, 0.5, STONE, 0.04);
}

/** Eight sides of slate, broached at the corners, a gilt vane at the point. */
function spire(g: Geo, r: Rng): void {
  const R = T * 0.98, C = -T, on = (i: number, y: number): V => { const a = (i / 8) * 6.2832 + 0.3927, q = (R / 0.924) * (1 - (y - TOP) / (POINT - TOP)); return [Math.cos(a) * q, y, C + Math.sin(a) * q]; };
  for (let i = 0; i < 8; i++) { if (i > 4 && i < 7) continue; for (const [y0, y1] of [[TOP + 0.2, TOP + 7], [TOP + 7, POINT - 0.3]]) cover(g, on(i + 1, y1), on(i, y1), on(i, y0), on(i + 1, y0), r, { ramp: SLATE, row: 0.9, wide: 0.8, moss: 0.1 }); g.beam(on(i, TOP + 0.2), on(i, POINT - 0.4), 0.16, LEAD, 0.12); }
  // A dormer on its face, louvred.
  g.quad([-0.5, TOP + 3.2, C + R * 0.79], [0.5, TOP + 3.2, C + R * 0.79], [0.5, TOP + 4.5, C + R * 0.74], [-0.5, TOP + 4.5, C + R * 0.74], CHAR, 0), g.beam([-0.7, TOP + 4.4, C + R * 0.86], [0, TOP + 5.3, C + R * 0.76], 0.18, LEAD, 0.1), g.beam([0.7, TOP + 4.4, C + R * 0.86], [0, TOP + 5.3, C + R * 0.76], 0.18, LEAD, 0.1);
  g.beam([0, POINT - 0.4, C], [0, POINT + 1.6, C], 0.14, CHAR, 0.2), g.quad([-0.9, POINT + 0.9, C], [0.7, POINT + 0.9, C], [0.7, POINT + 1.35, C], [-0.9, POINT + 1.2, C], GILT, 0, 0.8);
}

function nave(g: Geo, r: Rng, worn: boolean): void {
  const wide = NAVE - T;
  for (const s of [-1, 1]) {
    const f = s < 0 ? face([-NAVE, NZ], [-T, NZ]) : face([T, NZ], [NAVE, NZ]), wins: Hole[] = [0, 1].map((i) => ({ u: wide * (0.27 + i * 0.46), w: 1.7, y: 2, h: 4.4, arch: 1.4, fill: worn && s > 0 && i === 1 ? undefined : LIT, deep: 0.5 }));
    pierced(g, f.P, wide, -0.5, EAVE, r, OLDSTONE, 1.05, wins);
    for (const h of wins) if (h.fill) leads(g, f.P, h, 3, 5); else for (let i = 0; i < 4; i++) g.beam(f.P(h.u - 1.1, 2.6 + i * 1, 0.2), f.P(h.u + 1.1, 2.4 + i * 1.05, 0.2), 0.34, PLANK, r.range(-0.05, 0.12), 0.2);
    for (const u of [0.02, 0.5, 0.98]) buttress(g, f.P, Math.max(0.5, Math.min(wide - 0.5, u * wide)), 0.85, 0.95, -0.5, EAVE - 0.8, r, STONE);
    const e = s < 0 ? face([-NAVE, NZ - ND], [-NAVE, NZ]) : face([NAVE, NZ], [NAVE, NZ - ND]), big: Hole = { u: ND / 2, w: 3, y: 2.6, h: 6.6, arch: 2.4, fill: LIT, deep: 0.5 };
    pierced(g, e.P, ND, -0.5, EAVE, r, OLDSTONE, 1.2, []), gableEnd(g, e, r), void big;
  }
  roof(g, { x: 0, z: NZ - ND / 2, w: NAVE * 2, d: ND, eave: EAVE + 0.4, ridge: RIDGE, along: 'x', roof: 'slate', coped: true, gone: worn ? (u, k) => Math.hypot((u - 0.8) / 0.06, (k - 0.45) / 0.2) < 1 + 0.2 * Math.sin(u * 90) : undefined }, r);
  if (worn) for (let i = 0; i < 6; i++) g.beam([NAVE * 0.48 + i * 0.5, RIDGE - 1, NZ - ND / 2 + 0.6], [NAVE * 0.48 + i * 0.5, EAVE + 1, NZ - 0.2], 0.22, TIMBER, 0.1);
}
function gableEnd(g: Geo, e: { P: (u: number, y: number, o?: number) => V; L: number }, r: Rng): void {
  const n = 9, y = (u: number) => EAVE + (RIDGE - EAVE) * (1 - Math.abs(u - ND / 2) / (ND / 2));
  for (let i = 0; i < n; i++) { const a = (i / n) * ND, b = ((i + 1) / n) * ND; stones(g, e.P, a, b, EAVE, Math.max(EAVE + 0.3, Math.min(y(a), y(b))), r, OLDSTONE, 1.2); }
}
