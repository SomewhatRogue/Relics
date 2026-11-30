/**
 * Worn gear on the jointed figures (docs/design/gear-looks-3d.md): what the flat figures show (armourlook.ts,
 * wornlook.ts, ringlook.ts), read the same way (shared/gearlook.ts), as pieces on the pivots they move with.
 * - Body: heavy, plate pauldrons and a gorget; medium, a mail mantle; light, a leather collar and bracers.
 * - Legs: greaves with a knee cop, mail shins, leather wraps. Feet: sabatons, shod boots, leather boots.
 * - Head: a closed helm, a mail coif round a shadowed face, a leather hood; it replaces the look's own head.
 * - Hands: gauntlets, mail mittens, gloves. A ring: a glint on the off hand.
 * Tier tints them through the weapons' table (weaponlook.ts `tintNum`); turning and hungry plate is veined and the
 * veins glow. Every pivot's pieces fuse into one draw (bake3d.ts). Drawing only.
 */
import * as THREE from 'three';
import type { Hero } from '../../sim/types';
import { feetLook, handsLook, headLook, legsLook, packArmour, packRing, ringLook, wornLook, type ArmourLook, type RingLook } from '../../shared/gearlook';
import { tintNum, glowingVeins, VEIN_GLOW } from '../weaponlook';
import { TIERS } from '../../shared/gear';
import { G } from './mats';
import { K as M } from './pixmat';
import { bake } from './bake3d';
import { lump, spike, tube } from './roundparts';
import type { KnightFig } from './knight3d';

export interface Worn { a: ArmourLook | null; l: ArmourLook | null; h: ArmourLook | null; g: ArmourLook | null; f: ArmourLook | null; r: RingLook | null }
export const wornOf = (h: Hero): Worn => ({ a: wornLook(h), l: legsLook(h), h: headLook(h), g: handsLook(h), f: feetLook(h), r: ringLook(h) });
/** One key for the pool: a change of any piece rebuilds the figure. */
export const wornKey = (w: Worn) => [w.a, w.l, w.h, w.g, w.f].map(packArmour).join('.') + '.' + packRing(w.r);

// The flat overlays' base colours (armourlook.ts), each through the tier's tint, a little darker for the shading.
const PLATE = 0x8a929c, PLATE_L = 0xaab2be, MAIL = 0x6a727c, MAIL_L = 0x9aa4ae, LEATHER = 0x4a3420, LEATHER_L = 0x8b6a3a;
const DIM = 0.8, SLIT = G(0x050407), FACE = G(0x0c0a10), VEIN = G(VEIN_GLOW);
const dimN = (n: number) => (Math.round(((n >> 16) & 255) * DIM) << 16) | (Math.round(((n >> 8) & 255) * DIM) << 8) | Math.round((n & 255) * DIM);

interface Stuff { plate: THREE.Material; plateL: THREE.Material; mail: THREE.Material; mailL: THREE.Material; leather: THREE.Material; leatherL: THREE.Material; veins: boolean }
function stuff(a: ArmourLook): Stuff {
  const t = tintNum({ tier: a.tier }), m = (n: number) => M(dimN(t(n)));
  return { plate: m(PLATE), plateL: m(PLATE_L), mail: m(MAIL), mailL: m(MAIL_L), leather: m(LEATHER), leatherL: m(LEATHER_L), veins: glowingVeins(a.tier) };
}

/** A group on `pivot` for this pivot's pieces, fused once they're all on (`done`). */
function on(pivot: THREE.Object3D, groups: THREE.Group[]): THREE.Group {
  let g = pivot.children.find((c) => c.userData.armour) as THREE.Group | undefined;
  if (!g) ((g = new THREE.Group()), (g.userData.armour = true), pivot.add(g), groups.push(g));
  return g;
}

/** Put the worn pieces on a jointed hero (route1figs.ts). */
export function dress(f: KnightFig, w: Worn): KnightFig {
  const gs: THREE.Group[] = [], neck = f.head.parent!, ny = f.head.position.y;
  const arms: [THREE.Object3D, THREE.Object3D, number][] = [[f.aR, f.foreR, -1], [f.aL, f.foreL, 1]];
  if (w.a) {
    const s = stuff(w.a);
    if (w.a.weight === 'heavy') {
      for (const [A, , side] of arms) {
        const g = on(A, gs);
        lump(g, [0.11, 0.08, 0.1], s.plate, side * 0.02, 0.03, 0, 0, side * 0.5, true);
        lump(g, [0.1, 0.03, 0.095], s.plateL, side * 0.03, -0.03, 0, 0, side * 0.5);
        lump(g, [0.018, 0.018, 0.018], M(0xd4a537), side * 0.06, 0.06, 0.06);
        if (s.veins) lump(g, [0.012, 0.03, 0.01], VEIN, side * 0.04, 0.03, 0.09).castShadow = false;
      }
      tube(on(neck, gs), 0.095, 0.12, 0.09, s.plate, 0, ny - 0.02, 0, 0.9);
    } else if (w.a.weight === 'medium') {
      tube(on(neck, gs), 0.2, 0.25, 0.13, s.mail, 0, ny - 0.15, 0, 0.78);
      tube(on(neck, gs), 0.1, 0.13, 0.07, s.mailL, 0, ny - 0.04, 0, 0.9);
    } else {
      tube(on(neck, gs), 0.1, 0.125, 0.06, s.leatherL, 0, ny - 0.03, 0, 0.9);
      for (const [, F] of arms) tube(on(F, gs), 0.074, 0.07, 0.1, s.leather, 0, -0.15, 0);
    }
  }
  if (w.l) {
    const s = stuff(w.l);
    for (const S of f.shins) {
      const g = on(S, gs);
      if (w.l.weight === 'heavy') {
        tube(g, 0.075, 0.058, 0.28, s.plate, 0, -0.19, 0.008);
        lump(g, [0.068, 0.062, 0.06], s.plateL, 0, 0, 0.035);
        if (s.veins) lump(g, [0.01, 0.04, 0.01], VEIN, 0.03, -0.2, 0.07).castShadow = false;
      } else if (w.l.weight === 'medium') tube(g, 0.074, 0.058, 0.26, s.mail, 0, -0.18, 0);
      else for (const y of [-0.12, -0.24]) tube(g, 0.072, 0.07, 0.04, s.leatherL, 0, y, 0);
    }
  }
  if (w.f) {
    const s = stuff(w.f);
    for (const S of f.shins) {
      const g = on(S, gs), mat = w.f.weight === 'heavy' ? s.plate : w.f.weight === 'medium' ? s.leather : s.leatherL;
      lump(g, [0.07, 0.058, 0.165], mat, 0, -0.4, 0.06, 0, 0, true);
      tube(g, 0.07, 0.068, 0.1, mat, 0, -0.34, 0.005);
      if (w.f.weight !== 'light') lump(g, [0.05, 0.03, 0.04], s.plateL, 0, -0.39, 0.19);
    }
  }
  if (w.g) {
    const s = stuff(w.g);
    for (const [, F] of arms) {
      const g = on(F, gs);
      if (w.g.weight === 'heavy') (lump(g, [0.076, 0.07, 0.08], s.plate, 0, -0.28, 0.01), tube(g, 0.075, 0.068, 0.08, s.plateL, 0, -0.21, 0), lump(g, [0.06, 0.012, 0.03], s.plateL, 0, -0.3, 0.075));
      else lump(g, [0.072, 0.066, 0.076], w.g.weight === 'medium' ? s.mail : s.leather, 0, -0.28, 0.01);
    }
  }
  if (w.h) {
    // The worn piece replaces the look's own head: its parts hidden (not its pivots: the Rogue's blowpipe hangs there).
    for (const c of f.head.children) if ((c as THREE.Mesh).isMesh) c.visible = false;
    const s = stuff(w.h), g = on(f.head, gs);
    if (w.h.weight === 'heavy') {
      tube(g, 0.13, 0.135, 0.25, s.plate, 0, 0.12, 0);
      tube(g, 0.125, 0.13, 0.03, s.plateL, 0, 0.25, 0);
      tube(g, 0.012, 0.012, 0.22, s.plateL, 0, 0.12, 0.128);
      lump(g, [0.1, 0.016, 0.02], SLIT, 0, 0.15, 0.125).castShadow = false;
      if (s.veins) lump(g, [0.03, 0.01, 0.01], VEIN, -0.05, 0.2, 0.12).castShadow = false;
    } else if (w.h.weight === 'medium') {
      lump(g, [0.125, 0.145, 0.13], s.mail, 0, 0.1, -0.01);
      tube(g, 0.11, 0.15, 0.1, s.mailL, 0, -0.04, 0);
      lump(g, [0.065, 0.075, 0.04], FACE, 0, 0.08, 0.1).castShadow = false;
    } else {
      lump(g, [0.14, 0.15, 0.14], s.leather, 0, 0.12, -0.02);
      spike(g, 0.06, 0.1, s.leather, 0, 0.27, 0.0, 0.4);
      spike(g, 0.05, 0.18, s.leatherL, 0, 0.1, -0.15, -1.9);
      lump(g, [0.065, 0.08, 0.04], FACE, 0, 0.09, 0.11).castShadow = false;
    }
  }
  if (w.r) lump(on(f.foreL, gs), [0.016, 0.016, 0.016], G(parseInt(TIERS[w.r.tier].col.slice(1), 16)), 0.03, -0.27, 0.05).castShadow = false;
  for (const g of gs) bake(g);
  return f;
}
