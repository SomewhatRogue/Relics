/**
 * Route 1 of the character look: the hero's hound as a jointed low-poly wolfhound (after gob3d.ts): lean, a deep chest
 * and a tucked waist, a long muzzle with a dark nose, ears up, a shaggy ruff, a tail on a pivot, four legs each a hip
 * pivot with a knee pivot (the back legs bend the dog's way: thigh forward, shin back at the hock). Posed by
 * houndpose3dr1.ts. The pivots it poses are on root.userData: fore, hind, tail, ears, knees (legs order: front left,
 * front right, back left, back right; Figure.aR is the tail, Figure.aL the rear spine pivot).
 */
import * as THREE from 'three';
import { K as M } from './pixmat';
import { G } from './mats';
import { bake } from './bake3d';
import { blob, collect, middle, pivot, stars, type Figure } from './rig';
import { lump, spike, tube } from './roundparts';

const FUR = M(0x7a6a52), FUR_D = M(0x4a3e2e), FUR_L = M(0x9a8a6c), NOSE = M(0x15110f), VOID = G(0x050404);
const HALF = Math.PI / 2;

export function makeHoundR1(): Figure {
  const root = new THREE.Group(), [mid, body] = middle(root, 0.46);
  blob(root, 0.3);
  // Two halves of the spine, so a gallop can flex: the deep chest, the tucked waist and haunch.
  const fore = pivot(body, 0, 0.5, 0.12), hind = pivot(body, 0, 0.5, -0.16);
  tube(fore, 0.1, 0.13, 0.34, FUR, 0, -0.02, 0.02, 1, HALF);
  lump(fore, [0.1, 0.14, 0.13], FUR, 0, -0.04, 0.0);
  tube(hind, 0.1, 0.08, 0.3, FUR, 0, 0.0, -0.04, 1, HALF);
  lump(hind, [0.1, 0.1, 0.12], FUR_D, 0, 0.01, -0.12);
  // The spine's ridge of darker hair.
  for (const z of [0.12, 0.02]) spike(fore, 0.03, 0.06, FUR_D, 0, 0.12, z, 0, 0, 4);
  for (const z of [0, -0.1]) spike(hind, 0.03, 0.06, FUR_D, 0, 0.09, z, 0, 0, 4);
  // Four legs: hip pivot, knee pivot. Front legs straight; the back legs thigh forward, shin back (the hock).
  const legs: THREE.Group[] = [], knees: THREE.Group[] = [];
  for (const [par, x, back] of [[fore, 0.075, false], [fore, -0.075, false], [hind, 0.075, true], [hind, -0.075, true]] as const) {
    const hip = pivot(par, x, -0.03, back ? -0.1 : 0.06);
    const knee = pivot(hip, 0, back ? -0.2 : -0.22, back ? 0.07 : 0);
    if (back) {
      lump(hip, [0.06, 0.1, 0.07], FUR, 0, -0.07, 0.01);
      tube(hip, 0.04, 0.03, 0.21, FUR, 0, -0.1, 0.035, 1, -0.35);
      tube(knee, 0.03, 0.022, 0.21, FUR_D, 0, -0.1, -0.045, 1, 0.45);
      lump(knee, [0.03, 0.03, 0.03], FUR_D, 0, -0.2, -0.09);
      spike(knee, 0.03, 0.08, FUR_D, 0, -0.2, -0.04, HALF, 0, 4);
    } else {
      tube(hip, 0.04, 0.03, 0.23, FUR, 0, -0.11, 0);
      tube(knee, 0.028, 0.022, 0.2, FUR_D, 0, -0.1, 0);
      spike(knee, 0.03, 0.08, FUR_D, 0, -0.2, 0.03, HALF, 0, 4);
    }
    legs.push(hip), knees.push(knee);
  }
  // Neck and ruff, then the head up and forward on its own pivot.
  tube(fore, 0.06, 0.09, 0.22, FUR, 0, 0.12, 0.13, 1, 0.8);
  for (const [x, y, z, rx, rz] of [[0.08, 0.04, 0.1, 0.5, -0.9], [-0.08, 0.04, 0.1, 0.5, 0.9], [0, 0.0, 0.14, 1.9, 0], [0, 0.12, 0.05, -0.9, 0], [0.06, 0.1, 0.14, 0.4, -0.7], [-0.06, 0.1, 0.14, 0.4, 0.7]] as const) spike(fore, 0.045, 0.12, FUR_L, x, y, z, rx, rz, 4);
  const head = pivot(fore, 0, 0.26, 0.24);
  lump(head, [0.065, 0.06, 0.08], FUR, 0, 0, 0);
  tube(head, 0.025, 0.045, 0.2, FUR_L, 0, -0.02, 0.13, 1, HALF + 0.12);
  lump(head, [0.03, 0.025, 0.03], NOSE, 0, -0.03, 0.235);
  spike(head, 0.03, 0.08, FUR_D, 0, 0.01, 0.13, HALF, 0, 4);
  for (const s of [1, -1]) lump(head, [0.016, 0.016, 0.016], VOID, s * 0.05, 0.03, 0.06).castShadow = false;
  // Ears up and a little back, each on a pivot.
  const ears: THREE.Group[] = [];
  for (const s of [1, -1]) {
    const e = pivot(head, s * 0.045, 0.05, -0.03);
    spike(e, 0.032, 0.14, FUR_D, 0, 0.07, 0, -0.15, 0, 4);
    ears.push(e);
  }
  // A tail on a pivot, thin and a little shaggy, carried up and out.
  const tail = pivot(hind, 0, 0.04, -0.22);
  tube(tail, 0.012, 0.03, 0.34, FUR_D, 0, 0.03, -0.15, 1, -1.2);
  spike(tail, 0.03, 0.12, FUR_L, 0, 0.0, -0.3, -1.2 - HALF, 0, 4);
  Object.assign(root.userData, { fore, hind, tail, ears, knees });
  bake(root);
  const st = stars(root, 1.0);
  root.scale.setScalar(1.36); // (A fifth smaller with the heroes, 2026-11-29.)
  return collect({ root, mid, body, legs, aR: tail, aL: hind, head, stars: st });
}
