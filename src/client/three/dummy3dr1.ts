/**
 * The practice dummies jointed (route1.ts): a post on a crossed foot, a sacking body bound with rope, a crossbar of
 * arms with straw at the ends, a sack head; the swinging one with a red band, painted eyes and a padded arm that
 * swings (posed by foepose3d.ts as the box dummy was). Under a blow it rocks and squats a little, as the card did.
 */
import * as THREE from 'three';
import type { Enemy } from '../../sim/types';
import { K as M } from './pixmat';
import { bake } from './bake3d';
import { blob, collect, middle, pivot, stars } from './rig';
import { lump, slab, spike, tube } from './roundparts';
import type { FoeFig } from './goblins3d';
import { poseFoe } from './foepose3d';

const POST = M(0x5a3e24), POST_D = M(0x3a281a), SACK = M(0x9a8050), SACK_D = M(0x6e5a36), ROPE = M(0x7a5e34);
const STRAW = M(0xb8984e), HEAD = M(0xa88c56), BAND = M(0x8a2a20), PAD = M(0x3a2a1a), PAINT = M(0x141218);
const HALF = Math.PI / 2;

export function makeDummyR1(e: Enemy): FoeFig {
  const root = new THREE.Group(), [mid, body] = middle(root, 0);
  blob(root, 0.3);
  // The foot: two crossed planks, and the post.
  for (const r of [0.6, -0.6]) slab(body, [[-0.24, -0.04], [0.24, -0.04], [0.24, 0.04], [-0.24, 0.04]], 0.07, POST_D, 0, 0.035, 0, 0).rotation.set(HALF, 0, r);
  tube(body, 0.045, 0.055, 0.82, POST, 0, 0.41, 0);
  // The body: a bound sack on the post.
  const tor = pivot(body, 0, 0.72, 0);
  lump(tor, [0.22, 0.27, 0.18], SACK, 0, 0.02, 0);
  lump(tor, [0.2, 0.1, 0.16], SACK_D, 0, -0.17, 0);
  for (const y of [-0.08, 0.14]) tube(tor, 0.225, 0.225, 0.035, e.kind === 'swingDummy' && y > 0 ? BAND : ROPE, 0, y, 0, 0.82);
  // The crossbar, straw out of each end.
  tube(tor, 0.035, 0.035, 0.78, POST, 0, 0.22, 0, 1, 0, HALF);
  for (const s of [1, -1]) for (const [dy, rz] of [[0.02, 0.3], [-0.02, -0.2], [0.04, 0.9]] as const) spike(tor, 0.03, 0.12, STRAW, s * 0.42, 0.22 + dy, 0, 0, -s * (HALF + rz), 4);
  // The head: a sack tied at the neck, straw out of the top.
  const head = pivot(tor, 0, 0.36, 0);
  lump(head, [0.14, 0.14, 0.13], HEAD, 0, 0.04, 0);
  tube(head, 0.06, 0.07, 0.06, ROPE, 0, -0.09, 0);
  for (const [x, z, rx, rz] of [[0, 0, 0, 0], [0.05, 0.02, 0.3, -0.5], [-0.05, -0.02, -0.3, 0.5], [0.02, -0.05, -0.5, -0.2]] as const) spike(head, 0.03, 0.11, STRAW, x, 0.16, z, rx, rz, 4);
  if (e.kind === 'swingDummy') for (const s of [1, -1]) lump(head, [0.022, 0.022, 0.015], PAINT, s * 0.05, 0.06, 0.125);
  // Arms: the swinging one's padded club from the right shoulder.
  const aR = pivot(tor, -0.3, 0.2, 0), aL = pivot(tor, 0.3, 0.2, 0);
  aR.rotation.order = 'YXZ';
  if (e.kind === 'swingDummy') {
    tube(aR, 0.04, 0.04, 0.6, POST, 0, 0, 0.3, 1, HALF);
    lump(aR, [0.08, 0.08, 0.12], PAD, 0, 0, 0.62);
  }
  bake(root);
  const st = stars(root, 1.3);
  root.scale.setScalar(1.25);
  return { ...collect({ root, mid, body, legs: [aL, aL], aR, aL, head, stars: st }), wpn: aR, off: aL, tor, big: false };
}

/** Posed as the box dummy was (foepose3d.ts), then rocked and squashed for a moment under a blow. */
export function poseDummyR1(f: FoeFig, e: Enemy, t: number, now: number, walked: number): boolean {
  if (!poseFoe(f, e, t, now, walked)) return false;
  const k = t - e.hitAt;
  if (k >= 0 && k < 0.3) {
    const left = 1 - k / 0.3;
    f.tor.rotation.z = Math.sin(now * 60) * 0.12 * left;
    f.tor.scale.set(1 + 0.08 * left, 1 - 0.1 * left, 1 + 0.08 * left);
  } else f.tor.scale.set(1, 1, 1);
  return true;
}
