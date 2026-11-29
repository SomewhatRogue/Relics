/**
 * The Warrior as a smooth puppet (docs/design/smooth-characters.md, slice 1): dark plate with gold studs on the
 * pauldrons, the sash of his look (red, brown or gold), a cloak lined in gold, the sword and the shield he chose. Each
 * part is drawn on the rig's joints (rig.ts) in the order the facing needs, so the pose code moves him. Units as
 * rig.ts; the feet at (0, 0). Only draws.
 */
import type { ShieldLook } from '../../shared/shieldlook';
import { ell, poly, soft, type Ctx, type Ramp } from '../iconvec';
import { CLOAK, CLOTH, GOLD, LEATHER, LINING, PLATE, SKIN, band, fist, lines, mattePart, metalPart, seg, stud, sword } from './kit';
import type { Limb, Pt, Rig } from './rig';
import { drawShield } from './shield';

export interface WarriorLook { look: number; shield: ShieldLook }

const SASH: Ramp[] = [{ d: '#3a0a0e', m: '#8e1c22', l: '#d0504a' }, LEATHER, LINING];
const HAIR: Ramp[] = [CLOTH, { d: '#1a100a', m: '#3a2416', l: '#6a4a30' }, { d: '#8a8478', m: '#d8d2c6', l: '#ffffff' }];
const BLADE = 68;

const add = (p: Pt, x: number, y: number): Pt => [p[0] + x, p[1] + y];

function leg(c: Ctx, l: Limb, side: boolean): void {
  mattePart(c, seg(l.a, l.b, 14, 11), CLOTH);
  metalPart(c, seg(l.b, l.c, 11, 9.5), PLATE);
  // The boot: a toe forward side-on, a rounded block end on.
  const [x, y] = l.c;
  metalPart(c, side ? poly([[x - 6, y - 4], [x + 4, y - 4], [x + 13, y + 1], [x + 13, y + 6], [x - 6, y + 6]], 2.5) : poly([[x - 7, y - 4], [x + 7, y - 4], [x + 8, y + 6], [x - 8, y + 6]], 3), PLATE);
  metalPart(c, ell(l.b[0], l.b[1], 6.2, 5.4), PLATE, () => stud(c, l.b[0], l.b[1], 1.3));
}

function arm(c: Ctx, l: Limb): void {
  metalPart(c, seg(l.a, l.b, 11, 10), PLATE);
  metalPart(c, seg(l.b, l.c, 10, 9), PLATE);
  metalPart(c, ell(l.b[0], l.b[1], 5.6, 5), PLATE);
}

function pauldron(c: Ctx, at: Pt, flip: number, side = false): void {
  const [x, y] = at, w = side ? 13 : 12;
  metalPart(c, soft([[x - w, y + 4], [x - w * 0.7, y - 6], [x + w * 0.2, y - 9], [x + w, y - 3], [x + w, y + 6], [x, y + 9]].map(([px, py]) => [x + (px - x) * flip, py])), PLATE, () => {
    lines(c, PLATE, 0.8, [[[x - w, y + 1], [x + w, y + 3]]]);
  });
  band(c, [[x - w * flip, y + 5], [x, y + 8.5], [x + w * flip, y + 5.5]], 2.2);
  stud(c, x - 4 * flip, y - 2), stud(c, x + 4 * flip, y - 1);
}

/** The cuirass from shoulders to hips, the sash down it (facing you), the belt and the plates over the thighs. */
function torso(c: Ctx, r: Rig, k: WarriorLook): void {
  const C = r.chest, H = r.hip, side = r.face === 'side', w = side ? 13 : 18;
  for (const s of side ? [1] : [-1, 1]) metalPart(c, poly([[H[0] + s * (side ? -4 : 3), H[1] - 4], [H[0] + s * (side ? 12 : 16), H[1] - 4], [H[0] + s * (side ? 13 : 17), H[1] + 12], [H[0] + s * (side ? -3 : 4), H[1] + 13]].map(([x, y]) => [x, y]), 2), PLATE);
  const body = poly([[C[0] - w, C[1] - 3], [C[0] + w + (side ? 3 : 0), C[1] - 3], [C[0] + w + (side ? 5 : 2), C[1] + 14], [H[0] + w - 4, H[1] - 6], [H[0] + w - 6, H[1] + 2], [H[0] - w + 6 - (side ? 2 : 0), H[1] + 2], [H[0] - w + 4 - (side ? 2 : 0), H[1] - 6], [C[0] - w - 2, C[1] + 14]], 4);
  metalPart(c, body, PLATE, () => {
    if (r.face === 'front') {
      const s = SASH[k.look] ?? SASH[0], g = c.createLinearGradient(C[0] - 5, 0, C[0] + 5, 0);
      g.addColorStop(0, s.l), g.addColorStop(0.4, s.m), g.addColorStop(1, s.d);
      (c.fillStyle = g), c.fillRect(C[0] - 4.5, C[1] + 4, 9, H[1] - C[1]);
    }
    lines(c, PLATE, 0.7, side ? [[[C[0] + 4, C[1] + 2], [H[0] + 6, H[1] - 8]]] : [[[C[0] - 12, C[1] + 18], [C[0] - 6, C[1] + 24]], [[C[0] + 12, C[1] + 18], [C[0] + 6, C[1] + 24]]]);
  });
  mattePart(c, poly([[H[0] - w + 2, H[1] - 9], [H[0] + w - 2 + (side ? 2 : 0), H[1] - 9], [H[0] + w - 3 + (side ? 2 : 0), H[1] - 3], [H[0] - w + 3, H[1] - 3]], 1.5), LEATHER);
  if (r.face !== 'back') metalPart(c, poly([[H[0] + (side ? 5 : -3.5), H[1] - 10], [H[0] + (side ? 12 : 3.5), H[1] - 10], [H[0] + (side ? 12 : 3.5), H[1] - 2], [H[0] + (side ? 5 : -3.5), H[1] - 2]], 1.2), GOLD);
  metalPart(c, poly([[C[0] - 8, C[1] - 9], [C[0] + 8 + (side ? 3 : 0), C[1] - 9], [C[0] + 9 + (side ? 3 : 0), C[1] - 1], [C[0] - 9, C[1] - 1]], 3), PLATE);
}

/** The head: a closed helm (look 0) or bare with hair and beard (looks 1 and 2). */
function head(c: Ctx, r: Rig, k: WarriorLook): void {
  const [x, y] = r.head, f = r.face;
  if (k.look === 0) {
    const pts: number[][] = f === 'side' ? [[-11, -9], [-6, -17], [6, -16], [12, -7], [13, 8], [5, 13], [-11, 12]] : [[-12, -9], [-7, -17], [7, -17], [12, -9], [12, 9], [7, 13], [-7, 13], [-12, 9]];
    metalPart(c, soft(pts.map(([px, py]) => [x + px, y + py])), PLATE, () => {
      if (f === 'back') return void lines(c, PLATE, 0.8, [[[x - 11, y + 4], [x + 11, y + 4]]]);
      const sx = f === 'side' ? x + 3 : x - 9, sw = f === 'side' ? 11 : 18;
      (c.fillStyle = '#07060a'), c.fillRect(sx, y - 3, sw, 3.4);
      (c.fillStyle = 'rgba(255,255,255,.18)'), c.fillRect(sx, y + 0.4, sw, 0.8);
      for (let i = 0; i < 3; i++) (c.fillStyle = '#07060a'), c.fillRect((f === 'side' ? x + 7 : x + 3) + i * 2.6, y + 4, 1.3, 1.3);
    });
    // The gold band over the crown, front to back.
    band(c, f === 'side' ? [[x - 9, y - 12], [x, y - 17], [x + 10, y - 10]] : [[x, y - 17], [x, y - (f === 'front' ? 4 : -10)]], 2.4);
    return;
  }
  const hair = HAIR[k.look] ?? HAIR[1];
  mattePart(c, ell(x + (f === 'side' ? 1 : 0), y, 10.5, 12), f === 'back' ? hair : SKIN, () => {
    if (f === 'back') return;
    (c.fillStyle = hair.m), c.beginPath(), c.ellipse(x + (f === 'side' ? -2 : 0), y - 9, 12, 6, 0, 0, 7), c.fill();
    if (f === 'side') (c.fillStyle = hair.m), c.fillRect(x - 11, y - 9, 7, 14);
    (c.fillStyle = '#1a1014');
    for (const ex of f === 'side' ? [x + 6] : [x - 4, x + 4]) c.fillRect(ex - 1, y - 2, 2.2, 2.6);
  });
  mattePart(c, soft(f === 'side' ? [[x - 2, y + 3], [x + 10, y + 2], [x + 9, y + 12], [x + 2, y + 14]] : [[x - 9, y + 2], [x + 9, y + 2], [x + 6, y + 13], [x, y + 16], [x - 6, y + 13]]), hair);
}

/** The cloak: hanging behind facing you, trailing behind side-on, over the back walking away. Lined in gold. */
function cloak(c: Ctx, r: Rig): void {
  const C = r.chest, s = r.sway;
  if (r.face === 'side') {
    const pts: Pt[] = [[C[0] - 2, C[1] - 4], [C[0] - 10, C[1] + 2], [-19 + s * 6, -42], [-23 + s * 9, -22], [-8 + s * 4, -25], [C[0] - 2, C[1] + 34]];
    mattePart(c, soft(pts), LINING);
    mattePart(c, soft([pts[0], pts[1], [pts[2][0] + 1, pts[2][1]], [pts[3][0] + 3, pts[3][1] - 3], [pts[4][0] - 1, pts[4][1] - 4], pts[5]]), CLOAK, () => lines(c, CLOAK, 0.9, [[[C[0] - 6, C[1] + 6], [-16 + s * 6, -30]]]));
    return;
  }
  const wide = r.face === 'back' ? 1 : 0.9, hem = -22 + Math.abs(s) * 2;
  const pts: Pt[] = [[C[0] - 18, C[1] - 4], [C[0] + 18, C[1] - 4], [25 * wide + s * 2, -44], [28 * wide + s * 3, hem], [0, hem + 2], [-28 * wide + s * 3, hem], [-25 * wide + s * 2, -44]];
  mattePart(c, poly(pts, 5), CLOAK, () => {
    if (r.face !== 'back') return;
    lines(c, CLOAK, 0.9, [[[C[0] - 8, C[1] + 6], [-12 + s, hem]], [[C[0] + 6, C[1] + 8], [10 + s, hem]], [[C[0], C[1] + 14], [1 + s, hem]]], 1.2);
  });
  band(c, [pts[5], pts[4], pts[3]], 2.6, LINING);
  if (r.face === 'back') band(c, [add(pts[0], 2, 4), add(pts[1], -2, 4)], 2.4);
}

function shield(c: Ctx, r: Rig, k: WarriorLook): void {
  const [x, y] = r.shield.c;
  c.save();
  if (r.face === 'side') (c.translate(x + 4, y - 4), drawShield(c, k.shield, false, 0.45));
  else (c.translate(x + (r.face === 'front' ? 3 : -3), y - 6), drawShield(c, k.shield, r.face === 'back'));
  c.restore();
}

const blade = (c: Ctx, r: Rig) => sword(c, r.sword.c, r.blade, BLADE);

/** The Warrior on his rig. */
export function drawWarrior(c: Ctx, r: Rig, k: WarriorLook): void {
  const side = r.face === 'side';
  if (r.face === 'front') {
    cloak(c, r);
    r.legs.forEach((l) => leg(c, l, false));
    torso(c, r, k);
    arm(c, r.shield), fist(c, r.shield.c);
    shield(c, r, k);
    arm(c, r.sword);
    blade(c, r), fist(c, r.sword.c);
    pauldron(c, add(r.chest, -21, 3), 1), pauldron(c, add(r.chest, 21, 3), -1);
    head(c, r, k);
  } else if (r.face === 'back') {
    // Walking away the sword is in front of him: the blade over his shoulder and the arm reaching round, behind.
    blade(c, r);
    arm(c, r.sword), fist(c, r.sword.c);
    r.legs.forEach((l) => leg(c, l, false));
    torso(c, r, k);
    arm(c, r.shield), fist(c, r.shield.c);
    cloak(c, r);
    shield(c, r, k);
    pauldron(c, add(r.chest, -21, 3), 1), pauldron(c, add(r.chest, 21, 3), -1);
    head(c, r, k);
  } else {
    cloak(c, r);
    arm(c, r.shield), fist(c, r.shield.c);
    leg(c, r.legs[0], side);
    leg(c, r.legs[1], side);
    torso(c, r, k);
    shield(c, r, k);
    head(c, r, k);
    pauldron(c, add(r.chest, 1, 3), 1, true);
    // (Shouldered, the blade lies back past the helm's back, clear of the face.)
    arm(c, r.sword);
    blade(c, r), fist(c, r.sword.c);
  }
}
