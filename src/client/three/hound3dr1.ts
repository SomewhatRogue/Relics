/**
 * The Ranger's hound as a jointed low-poly figure, in the breed, coat and white its Ranger chose with Maeve
 * (shared/houndlook.ts), after the card's four builds (client/houndshapes.ts): the wolfhound big and rough, long in the
 * leg, bearded and browed, rose ears, a long low tail hooked at the end; the lurcher lean and tucked up, an arched
 * loin, a long narrow head, a whip of a tail; the hill hound solid and low, long drop ears, a tail carried up like a
 * sabre, tan points; the collie smallest and scruffy, a white ruff, semi-pricked ears, a full tail low with a sweep up.
 * Brindle in stripes and merle in patches; a blaze down the face and chest, white socks. The coat's colours are the
 * card's (client/houndcoats.ts), taken down for the pixel shading, whose lit side would wash a pale coat white.
 * Posed by houndpose3dr1.ts through the pivots on root.userData: fore, hind, tail, ears, knees, stick, and `build`.
 * Legs: front left, front right, back left, back right. Figure.aR is the tail, Figure.aL the rear spine pivot.
 */
import * as THREE from 'three';
import type { BreedId, HoundLook } from '../../shared/houndlook';
import { PATTERN, hasBlaze, hasSocks, palOf, type Pal } from '../houndcoats';
import { K as M } from './pixmat';
import { G } from './mats';
import { bake } from './bake3d';
import { blob, collect, middle, pivot, stars, type Figure } from './rig';
import { lump, spike, tube } from './roundparts';

const HALF = Math.PI / 2;
const VOID = G(0x050404), WOOD = M(0x5a3e22);

/** A breed's build: leg and body length, chest and waist, the head, the ears, the tail, its size; as houndshapes.ts. */
export interface Build {
  leg: number; body: number; chest: number; waist: number; muzzle: number; narrow: number; size: number;
  ear: 'rose' | 'drop' | 'semi'; tail: { len: number; thick: number; rest: number; hook: number; bush: boolean };
  rough: boolean; ruff: boolean; arch: boolean; points: boolean;
}
const BUILDS: Record<BreedId, Build> = {
  wolfhound: { leg: 1, body: 1, chest: 1, waist: 0.8, muzzle: 1, narrow: 1, size: 1, ear: 'rose', tail: { len: 0.36, thick: 1, rest: 0.55, hook: -1.1, bush: false }, rough: true, ruff: false, arch: false, points: false },
  lurcher: { leg: 1, body: 0.92, chest: 1, waist: 0.6, muzzle: 1.25, narrow: 0.8, size: 0.97, ear: 'rose', tail: { len: 0.42, thick: 0.75, rest: 0.75, hook: -0.7, bush: false }, rough: false, ruff: false, arch: true, points: false },
  hillhound: { leg: 0.74, body: 0.92, chest: 1, waist: 1, muzzle: 0.85, narrow: 1, size: 0.95, ear: 'drop', tail: { len: 0.3, thick: 1, rest: -0.9, hook: 0.3, bush: false }, rough: false, ruff: false, arch: false, points: true },
  collie: { leg: 0.74, body: 0.84, chest: 0.88, waist: 0.95, muzzle: 0.85, narrow: 0.95, size: 0.88, ear: 'semi', tail: { len: 0.34, thick: 1.5, rest: 0.45, hook: -0.9, bush: true }, rough: false, ruff: true, arch: false, points: false },
};
export const buildOf = (b: BreedId) => BUILDS[b] ?? BUILDS.wolfhound;

const DIM = 0.62, WHITE_DIM = 0.78;
const dim = (s: string, k = DIM) => {
  const n = parseInt(s.slice(1), 16), c = (sh: number) => Math.round(((n >> sh) & 255) * k) << sh;
  return c(16) | c(8) | c(0);
};

/** The front leg's two segments at a full leg: hip to knee, knee to paw. */
const UPPER = 0.23, LOWER = 0.2;

export function makeHoundR1(look?: HoundLook): Figure {
  const breed = look?.breed ?? 'wolfhound', pat = PATTERN[breed]?.[look?.coat ?? 0];
  return buildHound(breed, buildOf(breed), palOf(breed, look?.coat ?? 0), pat, hasBlaze(look?.mark ?? 'none'), hasSocks(look?.mark ?? 'none'));
}

/** What a caller may add to the hound's pivots before it is fused (the wolf's eyes and pale belly: wolf3d.ts). */
export type HoundDress = (p: { root: THREE.Group; fore: THREE.Group; hind: THREE.Group; head: THREE.Group; tail: THREE.Group }) => void;

/** The jointed hound body for any build and palette (a wolf passes its own: wolf3d.ts); `dress` adds to it before it is fused. */
export function buildHound(breed: BreedId, b: Build, pal: Pal, pat: 'brindle' | 'merle' | undefined, blaze: boolean, socks: boolean, dress?: HoundDress): Figure {
  const FUR = M(dim(pal.B)), FUR_D = M(dim(pal.D)), FUR_L = M(dim(pal.L)), PT = M(dim(pal.P, breed === 'collie' ? WHITE_DIM : DIM)), ROUGH = M(dim(pal.R)), STRIPE = M(dim(pal.S));
  const NOSE = M(dim(pal.N, 1)), WHITE = M(dim(pal.W, WHITE_DIM));
  // The spine's height follows the leg; everything above it is the same dog.
  const up = (UPPER + LOWER) * b.leg, back = up + 0.07, L = b.body;
  const root = new THREE.Group(), [mid, body] = middle(root, back - 0.04);
  blob(root, 0.3);
  // Two halves of the spine, so a gallop can flex: the deep chest, the waist and haunch.
  const fore = pivot(body, 0, back, 0.12 * L), hind = pivot(body, 0, back, -0.16 * L);
  tube(fore, 0.1 * b.chest, 0.13 * b.chest, 0.34 * L, FUR, 0, -0.02, 0.02, 1, HALF);
  lump(fore, [0.1, 0.14 * b.chest, 0.13], breed === 'collie' || breed === 'hillhound' ? PT : FUR_L, 0, -0.06, 0.06);
  tube(hind, 0.1 * b.waist + 0.02, 0.08 * b.waist + 0.02, 0.3 * L, FUR, 0, 0.0, -0.04, 1, HALF);
  lump(hind, [0.1, 0.1, 0.12], FUR_D, 0, 0.01, -0.12 * L);
  if (b.arch) hind.rotation.x = -0.12;
  // The back's ridge: a wiry broken line on the rough coat, a dark saddle on the rest.
  for (const z of [0.12, 0.02]) spike(fore, 0.03, b.rough ? 0.08 : 0.05, b.rough ? ROUGH : FUR_D, 0, 0.12, z * L, b.rough ? -0.3 : 0, 0, 4);
  for (const z of [0, -0.1]) spike(hind, 0.03, b.rough ? 0.08 : 0.05, b.rough ? ROUGH : FUR_D, 0, 0.09, z * L, b.rough ? -0.3 : 0, 0, 4);
  // Brindle in dark stripes round the body; merle in dark patches.
  if (pat === 'brindle') for (const [p, z] of [[fore, 0.1], [fore, -0.02], [hind, 0.04], [hind, -0.08]] as const) tube(p, 0.122, 0.122, 0.025, STRIPE, 0, 0.0, z * L, 0.95, HALF);
  if (pat === 'merle') for (const [p, x, y, z] of [[fore, 0.08, 0.05, 0.06], [fore, -0.07, 0.08, -0.04], [hind, 0.07, 0.04, -0.06], [hind, -0.06, 0.06, 0.02]] as const) lump(p, [0.05, 0.04, 0.06], STRIPE, x, y, z * L);
  // Four legs: hip pivot, knee pivot. Front legs straight; the back legs thigh forward, shin back (the hock).
  const legs: THREE.Group[] = [], knees: THREE.Group[] = [];
  const u = UPPER * b.leg, lo = LOWER * b.leg, paw = socks ? WHITE : breed === 'hillhound' ? PT : FUR_D;
  for (const [par, x, rear] of [[fore, 0.075, false], [fore, -0.075, false], [hind, 0.075, true], [hind, -0.075, true]] as const) {
    const hip = pivot(par, x, -0.03, rear ? -0.1 * L : 0.06 * L);
    const knee = pivot(hip, 0, rear ? -0.2 * b.leg : -u, rear ? 0.07 * b.leg : 0);
    if (rear) {
      lump(hip, [0.06, 0.1, 0.07], FUR, 0, -0.07, 0.01);
      tube(hip, 0.04, 0.03, 0.21 * b.leg, FUR, 0, -0.1 * b.leg, 0.035, 1, -0.35);
      tube(knee, 0.03, 0.022, 0.21 * b.leg, FUR_D, 0, -0.1 * b.leg, -0.045, 1, 0.45);
      lump(knee, [0.034, 0.03, 0.04], paw, 0, -0.2 * b.leg, -0.08);
    } else {
      tube(hip, 0.04, 0.03, u, FUR, 0, -u / 2, 0);
      tube(knee, 0.028, 0.022, lo, FUR_D, 0, -lo / 2, 0);
      lump(knee, [0.034, 0.03, 0.045], paw, 0, -lo, 0.02);
    }
    // A collie's feathering down the back of the legs.
    if (b.ruff) spike(hip, 0.03, 0.1, FUR_L, 0, -u * 0.6, -0.03, 2.6, 0, 4);
    legs.push(hip), knees.push(knee);
  }
  // Neck, then the head up and forward on its own pivot.
  tube(fore, 0.06, 0.09, 0.22, FUR, 0, 0.12, 0.13 * L, 1, 0.8);
  // A ruff (the collie's white collar), or the wolfhound's rough mane, round the neck.
  if (b.ruff || b.rough) for (const [x, y, z, rx, rz] of [[0.08, 0.04, 0.1, 0.5, -0.9], [-0.08, 0.04, 0.1, 0.5, 0.9], [0, 0.0, 0.14, 1.9, 0], [0, 0.12, 0.05, -0.9, 0], [0.06, 0.1, 0.14, 0.4, -0.7], [-0.06, 0.1, 0.14, 0.4, 0.7]] as const) spike(fore, b.ruff ? 0.055 : 0.04, b.ruff ? 0.14 : 0.1, b.ruff ? PT : ROUGH, x, y, z * L, rx, rz, 4);
  if (blaze) lump(fore, [0.06, 0.1, 0.05], WHITE, 0, 0.0, 0.2 * L);
  const head = pivot(fore, 0, 0.26, 0.24 * L);
  const n = b.narrow, mz = b.muzzle;
  lump(head, [0.065 * n, 0.06, 0.08], FUR, 0, 0, 0);
  tube(head, 0.025 * n, 0.045 * n, 0.2 * mz, breed === 'hillhound' ? PT : FUR_L, 0, -0.02, 0.03 + 0.1 * mz, 1, HALF + 0.12);
  lump(head, [0.03, 0.025, 0.03], NOSE, 0, -0.03, 0.035 + 0.2 * mz);
  if (blaze) (tube(head, 0.012, 0.016, 0.2 * mz, WHITE, 0, 0.012, 0.03 + 0.1 * mz, 1, HALF + 0.12), lump(head, [0.03, 0.04, 0.02], WHITE, 0, 0.03, 0.06));
  for (const s of [1, -1]) {
    lump(head, [0.016, 0.016, 0.016], VOID, s * 0.05 * n, 0.03, 0.06).castShadow = false;
    // Brows: the wolfhound's wiry, the hill hound's tan spots.
    if (b.rough) spike(head, 0.02, 0.06, ROUGH, s * 0.045, 0.06, 0.07, 1.2, -s * 0.3, 4);
    if (b.points) lump(head, [0.015, 0.012, 0.012], PT, s * 0.045, 0.055, 0.065);
  }
  // The wolfhound's beard under the muzzle.
  if (b.rough) for (const x of [-0.02, 0.02]) spike(head, 0.022, 0.08, ROUGH, x, -0.06, 0.03 + 0.18 * mz, Math.PI - 0.3, 0, 4);
  // Ears, each on a pivot: rose folded back, drop hanging, semi up with the tip tipped over.
  const ears: THREE.Group[] = [];
  for (const s of [1, -1]) {
    const e = pivot(head, s * 0.045 * n, 0.05, -0.03);
    if (b.ear === 'rose') spike(e, 0.03, 0.1, FUR_D, 0, 0.03, -0.03, -1.1, -s * 0.3, 4);
    else if (b.ear === 'drop') lump(e, [0.025, 0.09, 0.05], FUR_D, s * 0.03, -0.07, 0.0, 0, s * 0.15);
    else (spike(e, 0.032, 0.09, FUR_D, 0, 0.045, 0, -0.15, 0, 4), spike(e, 0.02, 0.05, FUR_D, 0, 0.1, 0.02, 1.2, 0, 4));
    ears.push(e);
  }
  // A stick carried across the jaws at fetch (hidden till then).
  const stick = tube(head, 0.012, 0.012, 0.3, WOOD, 0, -0.04, 0.03 + 0.12 * mz, 1, 0, HALF);
  stick.visible = false;
  stick.userData.keep = true;
  // The tail on a pivot: a whip, a hooked rope, a sabre, or a full brush; carried as the breed carries it.
  const tail = pivot(hind, 0, 0.04, -0.22 * L), t = b.tail;
  tube(tail, 0.012 * t.thick, 0.03 * t.thick, t.len, FUR_D, 0, 0, -t.len / 2, 1, -HALF);
  spike(tail, 0.03 * t.thick, 0.1, t.bush ? PT : FUR_L, 0, Math.sin(t.hook) * 0.03, -t.len, -HALF + t.hook, 0, 4);
  if (t.bush) for (const z of [0.12, 0.22]) lump(tail, [0.05, 0.05, 0.07], FUR, 0, 0, -z);
  Object.assign(root.userData, { fore, hind, tail, ears, knees, stick, build: b });
  dress?.({ root, fore, hind, head, tail });
  bake(root);
  const st = stars(root, 0.6 + up);
  root.scale.setScalar(1.36 * b.size); // (A fifth smaller with the heroes, 2026-11-29; a collie smaller still.)
  return collect({ root, mid, body, legs, aR: tail, aL: hind, head, stars: st });
}
