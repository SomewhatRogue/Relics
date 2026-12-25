/**
 * What the crisp Cleric fights with: the flanged mace with a light in its head, the arming sword and its scabbard, the flail (a short
 * haft here, its ball and links apart), and the censer. Each weapon hangs from the right fist, its -y the end that matters. The
 * censer and the ball hang on a real chain (clericchain.ts): a bone a link (`l1`...), the thing at the end its own (`bo`), its chain up its +y.
 * `gl` is the light in the mace, `ce` the coals, `pa` the light in his left palm: bones of their own, so they can swell.
 */
import * as THREE from 'three';
import { blob, cut, loft, thorn, type Part } from './kit';
import { C } from './clericpaint';
import { BLACK, BLADE, GOLD, IRON, LEATHER, TRIM } from './paint';

export type ClericKit = 'mace' | 'censer' | 'flail';
const { WOOD, BRASS, COAL, LIGHT, HEART, BOOT } = C;
/** Along the weapon from the fist: where its trail runs, where light leaves by, and the flail's staple. */
export const REACH: Record<ClericKit, { base: number; tip: number }> = { mace: { base: 0.3, tip: 0.6 }, censer: { base: 0.24, tip: 0.98 }, flail: { base: 0.12, tip: 0.33 } };
export const MACE_HEAD = 0.48;
/** The chain by what hangs on it: how many links, how long each, how far under the last the middle of the thing is, how big round it is. */
export interface Hung { links: number; link: number; drop: number; round: number; heavy: number }
export const CENSER_HUNG: Hung = { links: 6, link: 0.056, drop: 0.1, round: 0.08, heavy: 5 }, BALL_HUNG: Hung = { links: 6, link: 0.058, drop: 0.1, round: 0.12, heavy: 9 };
export const LINKS = 6;

const side: [number, number, number] = [0, Math.PI / 2, 0];

/** A point of light from the middle of `p` toward (x, y, z). */
function ray(p: Part, r: typeof LIGHT, x: number, y: number, z: number, l: number, w: number): void {
  const e = new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(x, y, z).normalize()));
  thorn(p, r, w, l, [0, 0, 0], [e.x, e.y, e.z], 0, 4);
}

function mace(w: Part, g: Part): void {
  loft(w, IRON, [[0.2, 0.02, 0.02], [0.02, 0.023, 0.023], [-0.36, 0.021, 0.021]], { seg: 7 });
  loft(w, LEATHER, [[0.14, 0.026, 0.026], [-0.09, 0.028, 0.028]], { seg: 7 });
  blob(w, GOLD, [0.034, 0.034, 0.034], [0, 0.21, 0], [0, 0, 0], undefined, false, 8, 6);
  loft(w, GOLD, [[-0.335, 0.03, 0.03], [-0.35, 0.044, 0.044], [-0.375, 0.044, 0.044], [-0.385, 0.034, 0.034]], { seg: 9 });
  loft(w, IRON, [[-0.37, 0.034, 0.034], [-0.42, 0.05, 0.05], [-MACE_HEAD, 0.056, 0.056], [-0.54, 0.05, 0.05], [-0.585, 0.028, 0.028]], { seg: 9 });
  // Six flanges, cut in at the ends; a spike over them.
  for (let i = 0; i < 6; i++) cut(w, TRIM, [[0.03, 0.105], [0.072, 0.092], [0.116, 0.03], [0.116, -0.03], [0.072, -0.092], [0.03, -0.105]], 0.024, [0, -MACE_HEAD, 0], [0, (i * Math.PI) / 3 + 0.2, 0], 0.004);
  thorn(w, GOLD, 0.03, 0.09, [0, -0.575, 0], [Math.PI, 0, 0], 0, 6);
  // The light between them.
  blob(g, LIGHT, [0.07, 0.075, 0.07], [0, 0, 0], [0, 0.3, 0], undefined, true, 7, 5), blob(g, HEART, [0.052, 0.058, 0.052], [0, 0, 0], [0, 0.3, 0], (v) => v.multiplyScalar(1 + 0.42 * Math.max(0, Math.cos(Math.atan2(v.z, v.x) * 3)) ** 3), true, 9, 5);
  // (At the full it breaks out between the flanges.)
  for (let i = 0; i < 6; i++) { const a = (i * Math.PI) / 3 + 0.2 + Math.PI / 6; ray(g, LIGHT, Math.cos(a), i % 2 ? 0.5 : -0.5, -Math.sin(a), 0.205, 0.05); }
}

/** The scabbard on the hips: its mouth, and how it slants down behind him. */
export const SCABBARD: { at: [number, number, number]; rot: [number, number, number] } = { at: [0.215, 0.06, 0.06], rot: [0.66, 0, 0.26] };
function sword(w: Part, b: Part, pel: Part): void {
  loft(w, LEATHER, [[0.1, 0.02, 0.022], [0.02, 0.024, 0.026], [-0.05, 0.02, 0.022]], { seg: 7 });
  loft(w, GOLD, [[0.155, 0.018, 0.018], [0.14, 0.036, 0.03], [0.11, 0.036, 0.03], [0.095, 0.02, 0.02]], { seg: 8 });
  cut(w, GOLD, [[-0.15, -0.045], [0.15, -0.045], [0.16, -0.06], [0.15, -0.085], [0.03, -0.09], [-0.03, -0.09], [-0.15, -0.085], [-0.16, -0.06]], 0.038, [0, 0, 0], side, 0.005);
  for (const s of [1, -1]) cut(b, BLADE, [[0, -0.09], [0.052 * s, -0.09], [0.045 * s, -0.78], [0, -0.99]], 0.014, [0, 0, 0], side, 0.004);
  cut(b, IRON, [[-0.01, -0.1], [0.01, -0.1], [0.006, -0.66], [-0.006, -0.66]], 0.034, [0, 0, 0], side);
  loft(pel, BOOT, [[0, 0.024, 0.058], [-0.78, 0.018, 0.04]], { seg: 6, ...SCABBARD });
  for (const [y, l] of [[0.012, 0.06], [-0.72, 0.1]]) loft(pel, GOLD, [[y, 0.03, y < -0.5 ? 0.048 : 0.064], [y - l, y < -0.5 ? 0.008 : 0.028, y < -0.5 ? 0.014 : 0.06]], { seg: 6, ...SCABBARD });
}

function flail(w: Part, b: Part): void {
  loft(w, WOOD, [[0.2, 0.023, 0.023], [0, 0.026, 0.026], [-0.28, 0.023, 0.023]], { seg: 7 });
  loft(w, LEATHER, [[0.15, 0.03, 0.03], [-0.1, 0.031, 0.031]], { seg: 7 });
  for (const y of [0.21, -0.255]) loft(w, y > 0 ? GOLD : IRON, [[y, 0.022, 0.022], [y - 0.012, 0.034, 0.034], [y - 0.05, 0.034, 0.034], [y - 0.06, 0.024, 0.024]], { seg: 8 });
  loft(w, IRON, [[-0.3, 0.014, 0.014], [-REACH.flail.tip, 0.022, 0.022], [-0.345, 0.014, 0.014]], { seg: 6 });
  // The ball: iron, a band about it, spikes every way.
  blob(b, IRON, [0.094, 0.094, 0.094], [0, 0, 0], [0, 0.2, 0], undefined, true, 9, 7);
  loft(b, GOLD, [[0.018, 0.092, 0.092], [0.012, 0.1, 0.1], [-0.012, 0.1, 0.1], [-0.018, 0.092, 0.092]], { seg: 10 });
  loft(b, IRON, [[0.12, 0.014, 0.014], [0.09, 0.026, 0.026], [0.07, 0.03, 0.03]], { seg: 6 });
  const spike = (x: number, y: number, z: number): void => {
    const e = new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(x, y, z).normalize())), l = Math.hypot(x, y, z);
    thorn(b, TRIM, 0.027, 0.075, [(x / l) * 0.085, (y / l) * 0.085, (z / l) * 0.085], [e.x, e.y, e.z], 0, 5);
  };
  for (let i = 0; i < 5; i++) { const a = (i / 5) * Math.PI * 2; spike(Math.sin(a), 0.62, Math.cos(a)), spike(Math.sin(a + 0.63), -0.55, Math.cos(a + 0.63)); }
  spike(0, -1, 0);
}

/** The censer: a brass bowl of coals under a pierced lid, a point on it, three short stays to the ring. */
function censer(b: Part, c: Part): void {
  loft(b, BRASS, [[0.0, 0.074, 0.074], [-0.012, 0.082, 0.082], [-0.035, 0.074, 0.074], [-0.066, 0.042, 0.042], [-0.076, 0.022, 0.022], [-0.086, 0.036, 0.036], [-0.096, 0.036, 0.036]], { seg: 10 });
  loft(b, BRASS, [[0.108, 0.008, 0.008], [0.085, 0.022, 0.022], [0.075, 0.04, 0.04], [0.05, 0.066, 0.066], [0.036, 0.07, 0.07], [0.032, 0.05, 0.05]], { seg: 10 });
  for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2; loft(b, BRASS, [[0.04, 0.011, 0.011], [-0.01, 0.011, 0.011]], { seg: 4, at: [Math.sin(a) * 0.066, 0, Math.cos(a) * 0.066] }); }
  loft(b, BLACK, [[0.035, 0.03, 0.03], [-0.004, 0.03, 0.03]], { seg: 6 });
  loft(c, COAL, [[0.036, 0.05, 0.05], [0.02, 0.06, 0.06], [-0.004, 0.06, 0.06]], { seg: 9 });
}

/** A held light: a hard bright heart and points every way, long and short, so it is a star from any side and never a disc. */
function star(p: Part): void {
  for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2; ray(p, LIGHT, Math.sin(a), 0, Math.cos(a), 0.12, 0.034), ray(p, COAL, Math.sin(a + 0.52), 0.8, Math.cos(a + 0.52), 0.088, 0.034), ray(p, COAL, Math.sin(a + 0.52), -0.8, Math.cos(a + 0.52), 0.088, 0.034); }
  ray(p, LIGHT, 0, 1, 0, 0.16, 0.036), ray(p, LIGHT, 0, -1, 0, 0.16, 0.036), blob(p, HEART, [0.046, 0.05, 0.046], [0, 0, 0], [0, 0, 0], undefined, true, 7, 5);
}

function links(g: Record<string, Part>, h: Hung): void {
  for (let i = 0; i < h.links; i++) {
    const p = g['l' + (i + 1)], l = h.link, w = 0.021, t = 0.0085;
    // (Each an open ring, long along the chain, turned a quarter from the last.)
    for (const s of [1, -1]) loft(p, i % 2 ? TRIM : IRON, [[0.006, t, t, s * w * 0.55], [-l * 0.25, t, t, s * w], [-l * 0.8, t, t, s * w], [-l - 0.006, t, t, s * w * 0.55]], { seg: 4 });
    for (const y of [0, -l]) loft(p, i % 2 ? TRIM : IRON, [[w * 0.8, t, t], [-w * 0.8, t, t]], { seg: 4, at: [0, y, 0], rot: [0, 0, Math.PI / 2] });
  }
}

export const hungOf = (kit: ClericKit): Hung => (kit === 'flail' ? BALL_HUNG : CENSER_HUNG);
export function makeClericArms(g: Record<string, Part>, kit: ClericKit): void {
  links(g, hungOf(kit));
  if (kit === 'flail') flail(g.sw, g.bo);
  else censer(g.bo, g.ce);
  if (kit === 'mace') mace(g.sw, g.gl);
  if (kit === 'censer') sword(g.sw, g.bl, g.pel);
  star(g.pa);
}
