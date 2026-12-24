/**
 * What the crisp Rogue fights with: two daggers (broad leaves of steel on gold), the claws (a plated gauntlet and three hooked
 * blades that slide out over the knuckles) and the short sword with the blowpipe. Each blade hangs from its fist, -y the point,
 * its broad side along x, so crisprogue.ts can turn that side to be seen. Hilts are bones apart from their blades: sheathed, only the hilt shows.
 */
import * as THREE from 'three';
import { V, blob, cut, loft, type Part } from './kit';
import { BLADE, GOLD, IRON } from './paint';
import { D } from './roguepaint';

export type RogueKit = 'daggers' | 'rapier' | 'poisoner';
/** The edge that cuts, along the blade from the fist (for its trail). */
export const EDGES: Record<RogueKit, { base: number; tip: number }> = { daggers: { base: 0.1, tip: 0.56 }, rapier: { base: 0.16, tip: 0.44 }, poisoner: { base: 0.12, tip: 0.7 } };
/** Each claw: how far across the knuckles it stands, and how far it leans out. */
export const PRONGS: readonly [x: number, lean: number][] = [[-0.076, -0.2], [0, 0], [0.076, 0.2]];
/** The blowpipe from its mouthpiece to its end, and where the left hand has it, carried and blown. */
export const PIPE = { long: 0.86, carried: 0.2, blown: 0.43 };
type N3 = [number, number, number];
/** Put by, on the hips: [the hilt's place, the way its point goes]. The daggers cross at the small of the back, a hilt out at either side. */
export const BY: Record<'R' | 'L' | 'S', [N3, N3]> = { R: [[-0.17, 0.075, -0.135], [0.86, -0.46, -0.08]], L: [[0.17, 0.06, -0.15], [-0.86, -0.46, -0.08]], S: [[0.17, 0.06, 0.03], [0.16, -0.62, -0.78]] };
/** The pipe across his back: its mouthpiece at the left hip, its end over the right shoulder. */
export const SLUNG: [N3, N3] = [[0.2, -0.08, -0.235], [-0.6, 0.8, 0.02]];

function dagger(h: Part, b: Part): void {
  loft(h, D.STRAP, [[0.07, 0.018, 0.018], [0.0, 0.022, 0.022], [-0.05, 0.018, 0.018]], { seg: 6 });
  blob(h, GOLD, [0.027, 0.027, 0.027], [0, 0.085, 0], [0, 0, 0], undefined, false, 6, 5);
  cut(h, GOLD, [[-0.085, -0.045], [-0.05, -0.06], [0.05, -0.06], [0.085, -0.045], [0.07, -0.085], [-0.07, -0.085]], 0.03, [0, 0, 0], [0, 0, 0], 0.004);
  // (Two halves, a ridge between them: one always takes the light the other does not.)
  for (const s of [1, -1]) loft(b, BLADE, [[-0.08, 0.026, 0.012, s * 0.02], [-0.2, 0.03, 0.013, s * 0.022], [-0.38, 0.024, 0.01, s * 0.017], [-0.56, 0.003, 0.003, 0]], { seg: 4, flat: true });
}

function sword(h: Part, b: Part): void {
  loft(h, D.STRAP, [[0.08, 0.018, 0.018], [0.0, 0.022, 0.022], [-0.05, 0.018, 0.018]], { seg: 6 });
  blob(h, GOLD, [0.03, 0.03, 0.03], [0, 0.1, 0], [0, 0, 0], undefined, false, 6, 5);
  cut(h, GOLD, [[-0.1, -0.05], [0.1, -0.05], [0.08, -0.085], [-0.08, -0.085]], 0.034, [0, 0, 0], [0, 0, 0], 0.004);
  for (const s of [1, -1]) loft(b, BLADE, [[-0.08, 0.022, 0.012, s * 0.017], [-0.3, 0.03, 0.013, s * 0.022], [-0.5, 0.036, 0.012, s * 0.026], [-0.72, 0.003, 0.003, 0]], { seg: 4, flat: true });
}

/** One talon: from the knuckle out along its lean, bending over more and more to the point, `s` the side it hooks to. */
function talon(b: Part, x: number, lean: number, s: number, long: number): void {
  const n = 6, one: [number, number][] = [], two: [number, number][] = [];
  let px = x, py = -0.05, a = lean;
  for (let i = 0; i <= n; i++) {
    const k = i / n, w = 0.0225 * (1 - k) ** 0.6;
    one.push([px + Math.cos(a) * w, py + Math.sin(a) * w]), two.push([px - Math.cos(a) * w, py - Math.sin(a) * w]);
    a = lean + s * (0.12 * k + 1.0 * k * k), (px += (Math.sin(a) * long) / n), (py -= (Math.cos(a) * long) / n);
  }
  cut(b, BLADE, [...two, ...one.slice(0, -1).reverse()], 0.012, [0, 0, 0], [0, 0, 0], 0.004);
}
/** `s` 1 the right fist, -1 the left: the plate over the knuckles stays when the blades are in. The talons hook the way the hand cuts. */
function claws(h: Part, b: Part, s: number): void {
  cut(h, D.JERKIN, [[-0.08, 0.03], [0.08, 0.03], [0.1, -0.055], [-0.1, -0.055]], 0.055, [0, 0, 0], [0, 0, 0], 0.008);
  PRONGS.forEach(([x, lean], i) => {
    blob(h, GOLD, [0.022, 0.02, 0.036], [x, -0.038, 0], [0, 0, 0], undefined, false, 5, 4);
    talon(b, x, lean, s, i === 1 ? 0.46 : 0.41);
  });
}

/** The gauntlet up the forearm that the claws come out of: three plates, each over the last. */
export function gauntlet(a: Part): void {
  for (const [y, r] of [[-0.09, 0.061], [-0.145, 0.057], [-0.2, 0.055]]) loft(a, IRON, [[y + 0.035, r * 0.82, r * 0.88], [y + 0.02, r, r * 1.04], [y - 0.03, r * 0.94, r]], { seg: 8, flat: true });
  loft(a, GOLD, [[-0.232, 0.05, 0.053], [-0.25, 0.05, 0.053]], { seg: 8 });
}

function pipe(p: Part): void {
  // (Its mouthpiece at the bone, its end up +y: bound cane, a gold ring at the mouth and a flared one at the end.)
  loft(p, D.CANE, [[0, 0.02, 0.02], [0.05, 0.017, 0.017], [0.8, 0.02, 0.02], [PIPE.long, 0.028, 0.028]], { seg: 6 });
  for (const y of [0.04, 0.6, 0.8]) loft(p, GOLD, [[y - 0.018, 0.028, 0.028], [y + 0.018, 0.028, 0.028]], { seg: 6 });
  loft(p, D.WRAP, [[0.26, 0.026, 0.026], [0.42, 0.026, 0.026]], { seg: 6 });
}

/** A sheath on the hips, where `BY` has it: dark leather, a gold throat and tip. */
function sheath(p: Part, [at, way]: [N3, N3], long: number): void {
  const e = new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, -1, 0), V(...way).normalize())), o = { seg: 6, at, rot: [e.x, e.y, e.z] as N3 };
  loft(p, D.JERKIN, [[-0.08, 0.036, 0.026], [-long, 0.026, 0.02]], o), loft(p, D.STRAP, [[-0.16, 0.041, 0.031], [-0.2, 0.04, 0.03]], o);
  loft(p, GOLD, [[-0.075, 0.034, 0.026], [-0.105, 0.042, 0.032]], o), loft(p, GOLD, [[-long + 0.03, 0.032, 0.025], [-long - 0.03, 0.012, 0.012]], o);
}

export function makeRogueArms(g: Record<string, Part>, kit: RogueKit): void {
  if (kit === 'daggers') dagger(g.hr, g.br), dagger(g.hl, g.bl), sheath(g.pel, BY.R, 0.36), sheath(g.pel, BY.L, 0.36);
  else if (kit === 'rapier') claws(g.hr, g.br, 1), claws(g.hl, g.bl, -1);
  else sword(g.hr, g.br), pipe(g.pp), sheath(g.pel, BY.S, 0.58);
}
