/**
 * Route 1's Rogue (`?route1`): the same jointed figure as the knight (knight3d.ts: hips, knees, elbows, wrists, the
 * same leg lengths, so rigpose3d.ts poses him unchanged) dressed as the Rogue's "shade" look (herolooks.ts): a deep
 * charcoal hood with nothing in it but two faint eyes, a plum wrap over the mouth, violet-black leathers, crossed
 * straps and gold buckles, wrapped shins, a short capelet and a long ragged cloak. Slimmer than the knight and a
 * little smaller. In his hands what his kit carries: two daggers (the left in a reverse grip), or the chain sickle
 * (the sickle in the right, the chain's coil in the left; the whirl and the throw are drawn by sicklespin.ts and
 * sickledraw.ts).
 */
import * as THREE from 'three';
import { G } from './mats';
import { K as M } from './pixmat';
import { bake } from './bake3d';
import { blob, collect, middle, pivot, stars } from './rig';
import { lump, slab, spike, tube } from './roundparts';
import type { KnightFig } from './knight3d';

// (Darker than the flat sprite's palette: the pixel shading lifts lit faces a third, which made the charcoal a pale slab
// and the plum hot pink.)
const HOOD = M(0x1e1c26), HOOD_D = M(0x14121a), LEATHER = M(0x1a1820), LEATHER_D = M(0x111016), WRAP = M(0x3a1c3a);
const STRAP = M(0x3a2a22), GOLD = M(0xc8962e), BAND = M(0x4a4652), STEEL = M(0xd4d8e0), STEEL_D = M(0x7a808c), GRIP = M(0x2a1c14);
const VOID = G(0x060508), EYE = G(0xc8b8ec);

const HIP = 0.86, SH = 1.4, NECK = 1.54;

/** `look`: 0 the shade, 1 the cutpurse, 2 night (a pale bone mask in the hood). */
export function makeRogue(weapon: string, look = 0): KnightFig {
  const root = new THREE.Group(), [mid, body] = middle(root, 0.62);
  blob(root, 0.28);
  // Legs: violet-black leather, the shins wrapped in bands, soft boots; hung from the hips with a knee each.
  const pelvis = pivot(root, 0, 0.62, 0);
  const legs = [pivot(pelvis, 0.085, HIP - 0.62, 0), pivot(pelvis, -0.085, HIP - 0.62, 0)], shins: THREE.Group[] = [];
  for (const L of legs) {
    tube(L, 0.062, 0.05, 0.42, LEATHER, 0, -0.21, 0);
    const S = pivot(L, 0, -0.42, 0);
    tube(S, 0.05, 0.042, 0.34, LEATHER_D, 0, -0.18, 0);
    for (const y of [-0.08, -0.16, -0.24]) tube(S, 0.054, 0.054, 0.03, BAND, 0, y, 0);
    lump(S, [0.055, 0.045, 0.13], LEATHER_D, 0, -0.4, 0.05, 0, 0, true);
    shins.push(S);
  }
  // Hips: a belt with a gold buckle and a sheath each side, cloth flaps front and back, a plum sash.
  tube(body, 0.135, 0.15, 0.06, STRAP, 0, HIP + 0.06, 0, 0.8);
  lump(body, [0.032, 0.03, 0.02], GOLD, 0, HIP + 0.06, 0.115);
  tube(body, 0.14, 0.14, 0.05, WRAP, 0, HIP + 0.12, 0, 0.82);
  const flap: [number, number][] = [[-0.08, 0], [0.08, 0], [0.09, -0.3], [0.04, -0.36], [0, -0.3], [-0.05, -0.37], [-0.09, -0.3]];
  slab(body, flap, 0.016, HOOD_D, 0, HIP + 0.04, 0.11);
  slab(body, flap, 0.016, HOOD_D, 0, HIP + 0.04, -0.11);
  for (const s of [1, -1]) tube(body, 0.025, 0.02, 0.22, STRAP, s * 0.15, HIP - 0.04, 0.02, 1, 0.2 * s, -0.15 * s);
  // The torso: slim leather jerkin, straps crossed over it with a buckle where they meet.
  tube(body, 0.165, 0.125, 0.48, LEATHER, 0, 1.16, 0, 0.72);
  for (const s of [1, -1]) slab(body, [[-0.02, 0.24], [0.02, 0.24], [0.02, -0.24], [-0.02, -0.24]], 0.02, STRAP, 0, 1.16, 0.115).rotation.z = 0.55 * s;
  lump(body, [0.026, 0.026, 0.02], GOLD, 0, 1.18, 0.13);
  // A short capelet over the shoulders.
  tube(body, 0.2, 0.25, 0.16, HOOD, 0, SH - 0.02, -0.01, 0.75);
  // The cloak: three long narrow strips, ragged; streams back as he moves.
  const cape = pivot(body, 0, SH + 0.02, -0.12);
  const strip = (x: number, w: number, len: number, rz: number) => {
    const pts: [number, number][] = [[-w, 0], [w, 0], [w * 1.2, -len], [w * 0.2, -len + 0.1], [-w * 0.5, -len - 0.06], [-w * 1.2, -len + 0.06]];
    slab(cape, pts, 0.016, HOOD, x, 0, -0.02).rotation.z = rz;
  };
  strip(-0.09, 0.07, 1.1, 0.05), strip(0, 0.07, 1.18, 0), strip(0.09, 0.07, 1.05, -0.05);
  // The head: a deep hood, pulled forward to a peak, its point falling behind; nothing inside but dark and two eyes;
  // the plum wrap over the mouth and round the neck.
  const head = pivot(body, 0, NECK, 0);
  tube(head, 0.13, 0.15, 0.1, WRAP, 0, -0.02, 0.01);
  lump(head, [0.15, 0.17, 0.16], HOOD, 0, 0.12, -0.01);
  lump(head, [0.1, 0.1, 0.03], VOID, 0, 0.11, 0.135).castShadow = false;
  spike(head, 0.07, 0.12, HOOD, 0, 0.27, 0.06, 0.6);
  spike(head, 0.05, 0.2, HOOD_D, 0, 0.12, -0.17, -1.9);
  for (const x of [-0.045, 0.045]) lump(head, [0.024, 0.014, 0.012], EYE, x, 0.12, 0.155).castShadow = false;
  // Night: a bone mask over the face in the hood's dark, the eyes dark holes in it.
  if (look === 2) {
    lump(head, [0.085, 0.1, 0.035], M(0xc8c0ac), 0, 0.1, 0.15);
    for (const x of [-0.038, 0.038]) lump(head, [0.02, 0.014, 0.01], VOID, x, 0.12, 0.183).castShadow = false;
  }
  // Arms: leather sleeves, a pale bracer, dark gloves; elbows and wrists.
  const arm = (x: number): [THREE.Group, THREE.Group] => {
    const A = pivot(body, x, SH - 0.04, 0);
    A.rotation.order = 'YXZ';
    tube(A, 0.048, 0.043, 0.28, LEATHER, 0, -0.15, 0);
    const F = pivot(A, 0, -0.3, 0);
    tube(F, 0.042, 0.05, 0.2, BAND, 0, -0.13, 0);
    lump(F, [0.05, 0.05, 0.055], LEATHER_D, 0, -0.27, 0.01);
    return [A, F];
  };
  const [aR, foreR] = arm(-0.23), [aL, foreL] = arm(0.23);
  const held = pivot(foreR, 0, -0.3, 0.02), off = pivot(foreL, 0, -0.3, 0.02);
  let bladeBase: THREE.Object3D, bladeTip: THREE.Object3D, offBase: THREE.Object3D | undefined, offTip: THREE.Object3D | undefined;
  if (weapon === 'poisoner') {
    // The short sword (a broad leaf of a blade) in the right; a blowpipe of dark cane in the left, and the same pipe
    // put to the mouth under the wrap while he aims (shown then, rogue pose: the hand's one hidden).
    tube(held, 0.018, 0.018, 0.11, GRIP, 0, 0.0, 0);
    slab(held, [[-0.06, 0.01], [0.06, 0.01], [0.05, -0.02], [-0.05, -0.02]], 0.03, GOLD, 0, -0.06, 0);
    slab(held, [[-0.03, 0], [0.034, -0.1], [0.026, -0.4], [0, -0.48], [-0.026, -0.38]], 0.018, STEEL, 0, -0.08, 0);
    bladeBase = pivot(held, 0, -0.12, 0);
    bladeTip = pivot(held, 0, -0.54, 0);
    tube(off, 0.016, 0.016, 0.62, GRIP, 0, -0.12, 0);
    for (const y of [0.15, -0.38]) tube(off, 0.02, 0.02, 0.03, GOLD, 0, y, 0);
    const pipe = pivot(head, 0, 0.06, 0.14);
    tube(pipe, 0.016, 0.016, 0.62, GRIP, 0, 0, 0.31, 1, Math.PI / 2);
    for (const z of [0.05, 0.56]) tube(pipe, 0.02, 0.02, 0.03, GOLD, 0, 0, z, 1, Math.PI / 2);
    pipe.visible = false;
    root.userData.pipe = pipe;
  } else if (weapon === 'rapier') {
    // The chain sickle: a short haft, a hooked blade; the chain's coil in the left fist.
    tube(held, 0.02, 0.02, 0.3, GRIP, 0, -0.08, 0);
    slab(held, [[0, 0], [0.05, -0.02], [0.2, -0.06], [0.3, -0.02], [0.33, 0.06], [0.28, 0.02], [0.2, -0.01], [0.06, 0.03]], 0.02, STEEL, -0.02, -0.24, 0).rotation.z = -0.2;
    lump(held, [0.025, 0.025, 0.025], GOLD, 0, 0.08, 0);
    bladeBase = pivot(held, 0.05, -0.26, 0);
    bladeTip = pivot(held, 0.32, -0.25, 0);
    const coil = new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.016, 4, 10), STEEL_D);
    coil.rotation.x = Math.PI / 2;
    off.add(coil);
    for (let i = 1; i <= 3; i++) lump(off, [0.014, 0.022, 0.014], STEEL_D, 0.03, -0.04 - i * 0.04, 0.02);
  } else {
    // Two daggers: the right point down past the fist; the left in a reverse grip, its blade along the forearm.
    tube(held, 0.018, 0.018, 0.1, GRIP, 0, 0.0, 0);
    slab(held, [[-0.06, 0.01], [0.06, 0.01], [0.05, -0.02], [-0.05, -0.02]], 0.03, GOLD, 0, -0.06, 0);
    slab(held, [[-0.025, 0], [0.025, 0], [0.018, -0.36], [0, -0.44], [-0.018, -0.36]], 0.018, STEEL, 0, -0.08, 0);
    bladeBase = pivot(held, 0, -0.12, 0);
    bladeTip = pivot(held, 0, -0.5, 0);
    tube(off, 0.018, 0.018, 0.1, GRIP, 0, 0.0, 0);
    slab(off, [[-0.06, -0.01], [0.06, -0.01], [0.05, 0.02], [-0.05, 0.02]], 0.03, GOLD, 0, 0.06, 0);
    slab(off, [[-0.025, 0], [0.025, 0], [0.018, 0.34], [0, 0.42], [-0.018, 0.34]], 0.018, STEEL, 0, 0.08, 0);
    offBase = pivot(off, 0, 0.12, 0);
    offTip = pivot(off, 0, 0.48, 0);
  }
  // The trail: a ribbon behind the blade, drawn unlit, in the root's own space; hidden but in a cut.
  const smear = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshBasicMaterial({ color: 0x9a8eb8, side: THREE.DoubleSide }));
  smear.visible = false;
  smear.frustumCulled = false;
  smear.userData.keep = true;
  root.add(smear);
  root.scale.setScalar(1.08); // (A fifth smaller, Kyle 2026-11-29: at the old size a full run covered only two of his heights a second.)
  bake(root);
  const st = stars(root, 2.1);
  return { ...collect({ root, mid, body, legs, aR, aL, head, stars: st }), cls: 'ROGUE', held, off, tip: null, cape, smear, foreR, foreL, bladeBase, bladeTip, offBase, offTip, pelvis, shins };
}
