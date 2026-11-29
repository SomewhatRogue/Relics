/**
 * Route 1 of the look: the spiders, the brood mother and the nest as jointed low-poly figures, after the goblins
 * (gob3d.ts). A small head-thorax and a fat bristled abdomen, eight thin angular legs (each a hip pivot at the body and
 * a knee pivot, an upper and a lower segment), a cluster of small glowing eyes, fangs. The brood mother is the same
 * body about twice as big with a pale mark on her back. The nest is a squat webbed mound with egg sacs and no legs.
 * The hips and knees are kept in root.userData.spiderLegs for spiderpose3dr1.ts; `tor` is the abdomen's pivot.
 */
import * as THREE from 'three';
import { G } from './mats';
import { K as M } from './pixmat';
import { bake } from './bake3d';
import { blob, collect, middle, pivot, stars } from './rig';
import type { FoeFig } from './goblins3d';
import type { Enemy } from '../../sim/types';
import { lump, spike, tube } from './roundparts';

const LEG = M(0x1c181e), LEG_J = M(0x2e2832), FANG = M(0xd8d0b0), VOID = G(0x050404), EYE = G(0xff3a2a);
const WEB = M(0x5a5662), WEB_L = M(0x77737f), EGG = M(0xd8d0bc), EGG_D = M(0xa89e86), MARK = M(0xb8a888), MARK_D = M(0x8a2a1a);

/** One leg's hip and knee, as spiderpose3dr1.ts reads them off root.userData.spiderLegs. */
export interface SpiderLeg { hip: THREE.Group; knee: THREE.Group; fwd: number; side: number }

/** The leg's own bend: the upper segment up and out, the lower down and out to the floor. */
const UP = 1.0, DOWN = 2.5, UPPER = 0.3, LOWER = 0.45;

export function makeSpiderR1(e: Enemy): FoeFig {
  const brood = e.kind === 'brood', nest = e.kind === 'nest';
  const root = new THREE.Group(), [mid, body] = middle(root, 0.2);
  blob(root, nest ? 0.6 : 0.42);
  const tor = pivot(body, 0, 0.22, -0.1), head = pivot(body, 0, 0.22, 0.2), legs: THREE.Group[] = [];
  const spiderLegs: SpiderLeg[] = [];
  if (nest) {
    // A squat mound of grey web, ridged, with pale egg sacs in it and a few strands up over them.
    tube(tor, 0.5, 0.62, 0.22, WEB, 0, -0.1, 0.1);
    tube(tor, 0.32, 0.46, 0.16, WEB_L, 0.04, 0.06, 0.08);
    lump(tor, [0.3, 0.12, 0.28], WEB, 0.0, 0.16, 0.08, 0, 0, true);
    for (let i = 0; i < 6; i++) {
      const a = i * 1.15, r = 0.12 + (i % 3) * 0.09, big = i % 2 ? 0.1 : 0.13;
      lump(tor, [big, big * 1.2, big], i % 2 ? EGG : EGG_D, Math.cos(a) * r, 0.2 + (i % 3) * 0.02, 0.08 + Math.sin(a) * r);
    }
    for (const [x, z, h] of [[-0.3, 0.1, 0.34], [0.25, -0.12, 0.3], [0.05, 0.3, 0.26]] as const) spike(tor, 0.025, h, WEB_L, x, 0.1 + h / 2, z, 0, 0, 4);
  } else {
    const SH = brood ? M(0x2a1e26) : M(0x26222a), SH_L = brood ? M(0x3a2a34) : M(0x363040);
    // The head-thorax: a small plated shield, the head low and forward of it.
    lump(body, [0.13, 0.09, 0.15], SH, 0, 0.22, 0.04);
    lump(head, [0.09, 0.075, 0.09], SH_L, 0, -0.01, 0.02);
    // The fat abdomen, swung on the thorax's back, bristled with short spikes.
    lump(tor, [0.2, 0.17, 0.27], SH, 0, 0.02, -0.14);
    lump(tor, [0.14, 0.1, 0.18], SH_L, 0, 0.1, -0.12);
    for (const [x, y, z] of [[-0.15, 0.08, -0.1], [0.15, 0.08, -0.1], [-0.12, 0.12, -0.24], [0.12, 0.12, -0.24], [0, 0.17, -0.2], [-0.1, 0.0, -0.36], [0.1, 0.0, -0.36]] as const)
      spike(tor, 0.012, 0.09, LEG_J, x, y, z, 0.5, x * 3, 4);
    if (brood) {
      // The pale mark on her back: a long diamond with a red mid-line.
      lump(tor, [0.1, 0.03, 0.17], MARK, 0, 0.19, -0.15);
      lump(tor, [0.035, 0.032, 0.1], MARK_D, 0, 0.215, -0.15);
    }
    // The eyes: two big front ones, a ring of small ones over them, all glowing.
    for (const [x, y, z, r] of [[-0.035, 0.0, 0.1, 0.022], [0.035, 0.0, 0.1, 0.022], [-0.06, 0.03, 0.08, 0.014], [0.06, 0.03, 0.08, 0.014], [-0.02, 0.045, 0.085, 0.012], [0.02, 0.045, 0.085, 0.012], [-0.075, 0.0, 0.065, 0.011], [0.075, 0.0, 0.065, 0.011]] as const) {
      lump(head, [r * 1.3, r * 1.3, r], VOID, x, y, z - 0.005).castShadow = false;
      lump(head, [r, r, r * 0.7], EYE, x, y, z + 0.012).castShadow = false;
    }
    // Fangs: two hooked spikes down and in from the jaw.
    for (const s of [1, -1]) {
      tube(head, 0.02, 0.014, 0.05, LEG_J, s * 0.035, -0.055, 0.08, 1, 0.5);
      spike(head, 0.014, 0.08, FANG, s * 0.03, -0.1, 0.1, Math.PI - 0.3, s * 0.15, 4);
    }
    // Eight legs: four a side, the front pair reaching forward, the back pair trailing.
    const FWD = [0.75, 0.25, -0.2, -0.7];
    for (let i = 0; i < 8; i++) {
      const s = i < 4 ? 1 : -1, j = i % 4, fwd = FWD[j];
      const hip = pivot(body, s * 0.08, 0.22, 0.1 - j * 0.06);
      hip.rotation.order = 'YXZ';
      hip.rotation.y = s * (Math.PI / 2 - fwd);
      const dU = [0, Math.cos(UP), Math.sin(UP)], dL = [0, Math.cos(DOWN), Math.sin(DOWN)];
      tube(hip, 0.024, 0.018, UPPER, LEG, 0, dU[1] * UPPER / 2, dU[2] * UPPER / 2, 1, UP);
      const knee = pivot(hip, 0, dU[1] * UPPER, dU[2] * UPPER);
      lump(knee, [0.03, 0.03, 0.03], LEG_J, 0, 0, 0);
      tube(knee, 0.018, 0.008, LOWER, LEG, 0, dL[1] * LOWER / 2, dL[2] * LOWER / 2, 1, DOWN);
      spiderLegs.push({ hip, knee, fwd, side: s });
      legs.push(hip);
    }
  }
  const aR = pivot(body, 0, 0, 0), aL = pivot(body, 0, 0, 0), wpn = pivot(body, 0, 0, 0), off = pivot(body, 0, 0, 0);
  root.userData.spiderLegs = spiderLegs;
  const scale = brood ? 2.2 : nest ? 1.2 : 1;
  root.userData.baseScale = scale;
  bake(root);
  const st = stars(root, nest ? 0.5 : 0.6);
  root.scale.setScalar(scale);
  return { ...collect({ root, mid, body, legs: legs.length ? legs : [aR, aL], aR, aL, head, stars: st }), wpn, off, tor, big: brood };
}
