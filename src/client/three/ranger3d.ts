/**
 * Route 1's Ranger (`?route1`): the same jointed figure as the others (knight3d.ts: hips, knees, elbows, wrists, the
 * same leg lengths, so rigpose3d.ts poses him unchanged) dressed as the Ranger's first look (herolooks.ts): a green
 * hood and cloak, an auburn fringe and a face under it, a brown leather tunic to the knee over dark leggings, a
 * bracer, a quiver of grey goose feathers on his back. Lean, an archer's build. In the right hand the short sword
 * every Ranger cuts with; in the left his kit's bow: the tall longbow, the short recurved shortbow, or the crossbow
 * (its bolt on it when loaded). The bowstring and the nocked arrow are posed each frame (rangerpose3d.ts).
 */
import * as THREE from 'three';
import { G } from './mats';
import { K as M } from './pixmat';
import { bake } from './bake3d';
import { blob, collect, middle, pivot, stars } from './rig';
import { lump, slab, spike, tube } from './roundparts';
import type { KnightFig } from './knight3d';

const HOOD = M(0x1a3428), HOOD_D = M(0x10221c), TUNIC = M(0x3a2a1e), TUNIC_D = M(0x281c14), LEG = M(0x2a2c26), BOOT = M(0x1a1614);
const SKIN = M(0xd8a888), HAIR = M(0x8a3e1e), BELT = M(0x241a12), GOLD = M(0xc8962e), WOOD = M(0x5a3e22), WOOD_D = M(0x3a2818);
const STEEL = M(0xd4d8e0), FEATHER = M(0xc8c4b4), IRON = M(0x4a4e58);
const EYES = G(0x0c0a10);

const HIP = 0.86, SH = 1.42, NECK = 1.56;

/** The Ranger's extra parts: the bow's string ends and the nock, and the arrow on the string. */
export interface RangerFig extends KnightFig {
  bow: string; string: THREE.Line; nockTop: THREE.Object3D; nockBottom: THREE.Object3D; arrow: THREE.Object3D; bolt?: THREE.Object3D;
}

/** `look`: 0 the green hood, 1 the trapper (a fur edge to the hood, a black beard), 2 the hill warden. */
export function makeRanger(weapon: string, look = 0): RangerFig {
  const root = new THREE.Group(), [mid, body] = middle(root, 0.62);
  blob(root, 0.28);
  // Legs: dark leggings, soft boots to mid-shin; the tunic's skirt covers the thighs.
  const pelvis = pivot(root, 0, 0.62, 0);
  const legs = [pivot(pelvis, 0.085, HIP - 0.62, 0), pivot(pelvis, -0.085, HIP - 0.62, 0)], shins: THREE.Group[] = [];
  for (const L of legs) {
    tube(L, 0.064, 0.054, 0.42, LEG, 0, -0.21, 0);
    const S = pivot(L, 0, -0.42, 0);
    tube(S, 0.054, 0.046, 0.18, LEG, 0, -0.1, 0);
    tube(S, 0.056, 0.054, 0.2, BOOT, 0, -0.3, 0.005);
    lump(S, [0.058, 0.048, 0.13], BOOT, 0, -0.41, 0.04, 0, 0, true);
    shins.push(S);
  }
  // The tunic's skirt to the knee, split at the sides, hung from the hips; the belt, a pouch.
  tube(pelvis, 0.15, 0.2, 0.42, TUNIC, 0, 0.1, 0, 0.82);
  tube(body, 0.145, 0.15, 0.05, BELT, 0, HIP + 0.06, 0, 0.82);
  lump(body, [0.028, 0.026, 0.02], GOLD, 0, HIP + 0.06, 0.12);
  lump(body, [0.05, 0.06, 0.04], TUNIC_D, 0.13, HIP + 0.0, 0.06);
  // The torso: lean, a leather tunic laced at the chest, a strap across for the quiver.
  tube(body, 0.18, 0.135, 0.5, TUNIC, 0, 1.16, 0, 0.74);
  slab(body, [[-0.015, 0.2], [0.015, 0.2], [0.015, -0.12], [-0.015, -0.12]], 0.02, TUNIC_D, 0, 1.22, 0.13);
  slab(body, [[-0.02, 0.28], [0.02, 0.28], [0.02, -0.28], [-0.02, -0.28]], 0.02, BELT, 0, 1.17, 0.13).rotation.z = 0.6;
  // The quiver on his back, the feathers showing over the right shoulder.
  const quiver = pivot(body, -0.06, 1.22, -0.15);
  quiver.rotation.z = -0.35;
  tube(quiver, 0.055, 0.05, 0.46, TUNIC_D, 0, 0, 0);
  for (const [x, z] of [[-0.02, 0.01], [0.02, -0.01], [0, 0.02]] as const) (tube(quiver, 0.006, 0.006, 0.16, WOOD, x, 0.3, z), spike(quiver, 0.02, 0.07, FEATHER, x, 0.36, z, 0, 0, 3));
  // A green capelet, the cloak behind (it streams back as he runs).
  tube(body, 0.21, 0.26, 0.16, HOOD, 0, SH - 0.02, -0.01, 0.75);
  const cape = pivot(body, 0, SH + 0.02, -0.13);
  slab(cape, [[-0.17, 0], [0.17, 0], [0.21, -0.95], [0.08, -1.02], [-0.04, -0.94], [-0.21, -1.0]], 0.016, HOOD_D, 0, 0, -0.02);
  // The head: a face (light skin, dark eyes), an auburn fringe, the green hood over it, its point down the back.
  const head = pivot(body, 0, NECK, 0);
  lump(head, [0.105, 0.125, 0.105], SKIN, 0, 0.1, 0.01);
  for (const x of [-0.04, 0.04]) lump(head, [0.018, 0.016, 0.01], EYES, x, 0.11, 0.11).castShadow = false;
  lump(head, [0.1, 0.035, 0.05], HAIR, 0, 0.17, 0.07);
  lump(head, [0.15, 0.16, 0.15], HOOD, 0, 0.13, -0.035);
  spike(head, 0.06, 0.1, HOOD, 0, 0.28, 0.03, 0.5);
  spike(head, 0.05, 0.2, HOOD_D, 0, 0.12, -0.17, -1.9);
  // The trapper: the hood's fur edge round the face, a black beard.
  if (look === 1) (tube(head, 0.13, 0.13, 0.05, M(0x6a5c48), 0, 0.12, 0.07, 1, Math.PI / 2), spike(head, 0.07, 0.17, M(0x1a1416), 0, 0.02, 0.08, Math.PI + 0.3, 0, 5));
  // Arms: green sleeves, a leather bracer on the bow arm, gloves.
  const arm = (x: number, bracer: boolean): [THREE.Group, THREE.Group] => {
    const A = pivot(body, x, SH - 0.04, 0);
    A.rotation.order = 'YXZ';
    tube(A, 0.052, 0.046, 0.28, HOOD, 0, -0.15, 0);
    const F = pivot(A, 0, -0.3, 0);
    tube(F, 0.046, bracer ? 0.056 : 0.044, 0.2, bracer ? TUNIC_D : HOOD, 0, -0.12, 0);
    lump(F, [0.048, 0.05, 0.052], TUNIC_D, 0, -0.27, 0.01);
    return [A, F];
  };
  const [aR, foreR] = arm(-0.24, false), [aL, foreL] = arm(0.24, true);
  const held = pivot(foreR, 0, -0.3, 0.02), off = pivot(foreL, 0, -0.3, 0.02);
  // The short sword: a leather grip, a small brass guard, a broad short blade.
  tube(held, 0.018, 0.018, 0.12, BELT, 0, 0.0, 0);
  slab(held, [[-0.07, 0.012], [0.07, 0.012], [0.06, -0.012], [-0.06, -0.012]], 0.03, GOLD, 0, -0.07, 0);
  slab(held, [[-0.032, 0], [0.032, 0], [0.026, -0.42], [0, -0.5], [-0.026, -0.42]], 0.018, STEEL, 0, -0.08, 0);
  const bladeBase = pivot(held, 0, -0.14, 0), bladeTip = pivot(held, 0, -0.56, 0);
  // The bow in the left fist, its limbs along the forearm's line (posed upright), the string behind it toward him.
  const bow = pivot(off, 0, 0, 0.02);
  const nockTop = new THREE.Object3D(), nockBottom = new THREE.Object3D();
  let bolt: THREE.Object3D | undefined;
  if (weapon === 'crossbow') {
    // The stock forward of the fist, the steel prod across its front, a stirrup; a bolt laid on when loaded.
    tube(bow, 0.03, 0.035, 0.62, WOOD_D, 0, -0.18, 0.0);
    tube(bow, 0.02, 0.02, 0.56, IRON, 0, -0.42, 0, 1, 0, Math.PI / 2);
    tube(bow, 0.03, 0.03, 0.1, IRON, 0, -0.52, 0, 1, Math.PI / 2);
    nockTop.position.set(0.28, -0.42, 0), nockBottom.position.set(-0.28, -0.42, 0);
    bolt = new THREE.Group();
    tube(bolt, 0.01, 0.01, 0.4, WOOD, 0, -0.3, 0.035);
    spike(bolt, 0.02, 0.06, STEEL, 0, -0.53, 0.035, Math.PI);
    bow.add(bolt);
  } else {
    // A longbow taller than his shoulder, or a short recurve: each limb in three bent pieces, a wrapped grip.
    const long = weapon === 'longbow', L = long ? 0.74 : 0.46, seg = L / 3;
    for (const s of [1, -1]) {
      let y = s * 0.06, z = 0;
      for (let i = 0; i < 3; i++) {
        const bend = (long ? [0.05, 0.12, 0.22] : [0.18, 0.05, -0.35])[i];
        const ny = y + s * seg * Math.cos(bend), nz = z - seg * Math.sin(bend);
        tube(bow, 0.022 - i * 0.004, 0.018 - i * 0.004, seg, WOOD, 0, (y + ny) / 2, (z + nz) / 2, 1, s * -bend);
        y = ny;
        z = nz;
      }
      (s > 0 ? nockTop : nockBottom).position.set(0, y, z);
    }
    tube(bow, 0.028, 0.028, 0.14, BELT, 0, 0, 0);
  }
  bow.add(nockTop, nockBottom);
  // The string: a line through both nocks and the draw point between them (rangerpose3d.ts moves its middle).
  const sg = new THREE.BufferGeometry();
  sg.setAttribute('position', new THREE.BufferAttribute(new Float32Array(9), 3));
  const string = new THREE.Line(sg, new THREE.LineBasicMaterial({ color: 0xd8d0bc }));
  string.frustumCulled = false;
  string.userData.keep = true;
  bow.add(string);
  // The nocked arrow (shown while drawing), laid along +z from its nock: oriented each frame.
  const arrow = new THREE.Group();
  tube(arrow, 0.01, 0.01, 0.7, WOOD, 0, 0, 0.35, 1, Math.PI / 2);
  spike(arrow, 0.022, 0.07, STEEL, 0, 0, 0.72, Math.PI / 2);
  for (const r of [0, 2.1, 4.2]) slab(arrow, [[0, 0], [0.03, -0.02], [0.03, -0.1], [0, -0.08]], 0.006, FEATHER, Math.cos(r) * 0.005, Math.sin(r) * 0.005, 0.12, Math.PI / 2).rotation.z = r;
  arrow.visible = false;
  root.add(arrow);
  arrow.userData.keep = true;
  for (const c of arrow.children) c.userData.keep = true;
  // The trail: a ribbon behind the short sword, drawn unlit; hidden but in a cut.
  const smear = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshBasicMaterial({ color: 0xb8c8b0, side: THREE.DoubleSide }));
  smear.visible = false;
  smear.frustumCulled = false;
  smear.userData.keep = true;
  root.add(smear);
  root.scale.setScalar(1.1); // (A fifth smaller: see knight3d.ts.)
  bake(root);
  const st = stars(root, 2.1);
  return {
    ...collect({ root, mid, body, legs, aR, aL, head, stars: st }), cls: 'RANGER', held, off, tip: null, cape, smear, foreR, foreL,
    bladeBase, bladeTip, pelvis, shins, bow: weapon, string, nockTop, nockBottom, arrow, bolt,
  } as RangerFig;
}
