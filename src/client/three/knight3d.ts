/**
 * Route 1 of the character look (`?route1`): the Warrior with the sword and shield as a low-poly model drawn by the 2.5D
 * view itself, so his pixels are the world's pixels, lit by its lights and outlined by its post pass.
 * The proportions are the Old Gods roster knight's (the-old-gods docs/roster/heroes_tiles.jpg): about six and a half
 * heads tall, long legs, a narrow waist, thin limbs in layered plate, a small great helm with a red plume, a red scarf,
 * a ragged red-and-gold tabard, a long blade and a tall kite shield. Blackened steel, crimson and gold.
 * On the box figures' pivots (rig.ts) so heropose3d.ts and knightpose3d.ts pose him as they pose them.
 */
import * as THREE from 'three';
import { G } from './mats';
import { K as M } from './pixmat';
import { bake } from './bake3d';
import { blob, collect, middle, pivot, stars } from './rig';
import type { HeroFig } from './heroes3d';
import { lump, slab, spike, tube } from './roundparts';
import { bareHead } from './heads3d';

/** The cape's own cloth and lining (a step off DARK and CRIM_D: the tailor's dye swaps these alone, looks3d.ts). */
export const CAPE_HEX = 0x121017, CAPE_L_HEX = 0x6a1219;
const CAPE = M(CAPE_HEX), CAPE_L = M(CAPE_L_HEX);
const PLATE = M(0x2a2a34), EDGE = M(0x5a5d70), DARK = M(0x121016), CRIMSON = M(0xa81c22), CRIM_D = M(0x6a1218);
const GOLD = M(0xe0ae3e), LEATHER = M(0x3e2a1c), WOOD = M(0x5a3e22), STEEL = M(0xd4d8e0), STEEL_D = M(0x7a808c), MAIL = M(0x3a3c46), SLIT = G(0x050407);

export interface KnightFig extends HeroFig {
  /** The cloak, hung from the back of the neck: it streams back as he moves. */
  cape: THREE.Group;
  /** A blow's trail behind the blade (knightpose3d.ts writes it from the blade's last few positions). */
  smear: THREE.Mesh;
  /** The forearms, bent at the elbow (the box figures' arms are one piece). */
  foreR: THREE.Group;
  foreL: THREE.Group;
  /** Points on the blade, near the guard and at the tip, for the trail. */
  bladeBase: THREE.Object3D;
  bladeTip: THREE.Object3D;
  /** The legs hang from the hips, not the torso, so a lean or a twist doesn't swing them; knees bend below. */
  pelvis: THREE.Group;
  shins: THREE.Group[];
  /** A blade in the off hand too (the Rogue's second dagger): its points, for its trail. */
  offBase?: THREE.Object3D;
  offTip?: THREE.Object3D;
}

/** Hip, shoulder and neck heights (the model is about 1.95 tall). */
const HIP = 0.86, SH = 1.42, NECK = 1.56;

/** `look`: 0 the knight, 1 the sellsword (bare-headed, cropped black hair, a beard), 2 blackiron (long pale hair, a scar). */
export function makeKnight(weapon = 'sword', look = 0): KnightFig {
  const great = weapon === 'greatsword', spear = weapon === 'spear';
  const root = new THREE.Group(), [mid, body] = middle(root, 0.62);
  blob(root, 0.32);
  // Legs: long and thin; mail thighs, a cop at the knee, plate greaves, pointed sabatons. Hung from the hips (a pivot
  // like `mid`, so it can copy it), with a knee each.
  const pelvis = pivot(root, 0, 0.62, 0);
  const legs = [pivot(pelvis, 0.09, HIP - 0.62, 0), pivot(pelvis, -0.09, HIP - 0.62, 0)], shins: THREE.Group[] = [];
  // A mail skirt to the knee over the thighs (long bare thighs read as stilts); greaves and sabatons below it.
  tube(pelvis, 0.16, 0.22, 0.46, MAIL, 0, 0.08, 0, 0.82);
  tube(pelvis, 0.221, 0.225, 0.035, EDGE, 0, -0.15, 0, 0.82);
  for (const L of legs) {
    tube(L, 0.082, 0.064, 0.4, MAIL, 0, -0.2, 0);
    tube(L, 0.084, 0.07, 0.12, PLATE, 0, -0.16, 0.012);
    const S = pivot(L, 0, -0.42, 0);
    lump(S, [0.062, 0.06, 0.06], EDGE, 0, 0, 0.03);
    tube(S, 0.068, 0.05, 0.34, PLATE, 0, -0.2, 0);
    lump(S, [0.062, 0.05, 0.15], PLATE, 0, -0.4, 0.06, 0, 0, true);
    shins.push(S);
  }
  // Faulds over the hips, a leather belt with a gold buckle, the ragged tabard front and back.
  tube(body, 0.15, 0.2, 0.18, PLATE, 0, HIP - 0.02, 0, 0.78);
  tube(body, 0.152, 0.152, 0.05, LEATHER, 0, HIP + 0.08, 0, 0.8);
  lump(body, [0.04, 0.035, 0.025], GOLD, 0, HIP + 0.08, 0.125);
  const rag: [number, number][] = [[-0.09, 0], [0.09, 0], [0.1, -0.44], [0.06, -0.5], [0.035, -0.42], [0, -0.53], [-0.03, -0.43], [-0.065, -0.49], [-0.1, -0.42]];
  slab(body, rag, 0.02, CRIMSON, 0, HIP + 0.05, 0.13);
  slab(body, [[-0.025, -0.06], [0.025, -0.06], [0.025, -0.38], [-0.025, -0.38]], 0.022, GOLD, 0, HIP + 0.05, 0.135);
  slab(body, rag, 0.02, CRIM_D, 0, HIP + 0.05, -0.13);
  // The torso: a narrow waist rising to a ridged breastplate.
  // (Lean but muscular: a broad chest down to a narrow waist.)
  tube(body, 0.25, 0.14, 0.5, PLATE, 0, 1.17, 0, 0.72);
  tube(body, 0.022, 0.03, 0.4, EDGE, 0, 1.18, 0.13);
  // The red scarf at the throat, its tail hanging at the chest.
  tube(body, 0.12, 0.15, 0.09, CRIMSON, 0, NECK - 0.07, 0, 0.9);
  slab(body, [[-0.04, 0], [0.04, 0], [0.05, -0.2], [0.01, -0.24], [-0.03, -0.19]], 0.02, CRIMSON, 0.05, NECK - 0.09, 0.12).rotation.z = 0.18;
  // Layered pauldrons: a cap and two lames, gold edged.
  for (const s of [1, -1]) {
    lump(body, [0.13, 0.1, 0.13], PLATE, s * 0.25, SH, 0, 0, -s * 0.4, true);
    tube(body, 0.13, 0.145, 0.04, EDGE, s * 0.27, SH - 0.05, 0, 1, 0, -s * 0.45);
    tube(body, 0.12, 0.135, 0.04, PLATE, s * 0.28, SH - 0.1, 0, 1, 0, -s * 0.5);
    tube(body, 0.125, 0.125, 0.015, GOLD, s * 0.28, SH - 0.12, 0, 1, 0, -s * 0.5);
  }
  // The cloak: two narrow strips close to the back (black, crimson lining), ragged at the hem; streams back as he moves.
  const cape = pivot(body, 0, SH + 0.02, -0.13);
  const strip = (x: number, w: number, len: number, rz: number) => {
    const pts: [number, number][] = [[-w, 0], [w, 0], [w * 1.2, -len], [w * 0.3, -len + 0.08], [-w * 0.4, -len - 0.05], [-w * 1.2, -len + 0.05]];
    slab(cape, pts, 0.016, CAPE, x, 0, -0.02).rotation.z = rz;
    slab(cape, pts.map(([a, b]) => [a * 0.88, b * 0.96] as [number, number]), 0.016, CAPE_L, x, 0, -0.004).rotation.z = rz;
  };
  strip(-0.07, 0.075, 1.05, 0.04), strip(0.07, 0.075, 1.0, -0.04);
  // The great helm: a small flat-topped barrel, a black eye slit and breaths, a gold cross band, the red plume.
  const head = pivot(body, 0, NECK, 0);
  if (look === 1) bareHead(head, { skin: 0xa87a58, hair: 0x2a201c, cut: 'crop', beard: 'full' });
  else if (look === 2) bareHead(head, { skin: 0xc8a088, hair: 0xb8b098, cut: 'long', scar: true });
  else {
    tube(head, 0.125, 0.13, 0.24, PLATE, 0, 0.12, 0);
    tube(head, 0.12, 0.125, 0.03, EDGE, 0, 0.245, 0);
    lump(head, [0.1, 0.016, 0.02], SLIT, 0, 0.15, 0.12).castShadow = false;
    for (const x of [-0.04, 0.04]) lump(head, [0.008, 0.008, 0.01], SLIT, x, 0.06, 0.125).castShadow = false;
    tube(head, 0.016, 0.016, 0.22, GOLD, 0, 0.12, 0.12);
    spike(head, 0.04, 0.22, CRIMSON, 0, 0.36, -0.03, -0.35);
    spike(head, 0.035, 0.22, CRIMSON, 0, 0.33, -0.1, -0.9);
    spike(head, 0.03, 0.2, CRIM_D, 0, 0.29, -0.16, -1.35);
  }
  // Arms: thin plate with a cop at the elbow and big dark gauntlets; the sword in the right, the shield on the left.
  const arm = (x: number): [THREE.Group, THREE.Group] => {
    const A = pivot(body, x, SH - 0.04, 0);
    A.rotation.order = 'YXZ';
    tube(A, 0.07, 0.062, 0.28, PLATE, 0, -0.15, 0);
    const F = pivot(A, 0, -0.3, 0);
    lump(F, [0.07, 0.065, 0.07], EDGE, 0, 0, -0.01);
    tube(F, 0.06, 0.066, 0.24, PLATE, 0, -0.13, 0);
    lump(F, [0.068, 0.06, 0.07], DARK, 0, -0.28, 0.01);
    return [A, F];
  };
  const [aR, foreR] = arm(-0.3), [aL, foreL] = arm(0.3);
  const held = pivot(foreR, 0, -0.3, 0.02), off = pivot(foreL, 0, -0.18, 0.07);
  let bladeBase: THREE.Object3D, bladeTip: THREE.Object3D;
  if (great) {
    // The greatsword: a long two-handed grip wrapped in leather, a wide straight cross, a broad blade near his height.
    tube(held, 0.022, 0.022, 0.34, LEATHER, 0, 0.13, 0);
    lump(held, [0.04, 0.04, 0.04], GOLD, 0, 0.32, 0);
    slab(held, [[-0.26, 0.03], [0.26, 0.03], [0.26, -0.03], [-0.26, -0.03]], 0.06, GOLD, 0, -0.04, 0);
    slab(held, [[-0.06, -0.06], [0.06, -0.06], [0.05, -1.45], [0, -1.6], [-0.05, -1.45]], 0.032, STEEL, 0, 0, 0);
    slab(held, [[-0.012, -0.07], [0.012, -0.07], [0.012, -1.3], [-0.012, -1.3]], 0.036, STEEL_D, 0, 0, 0);
    bladeBase = pivot(held, 0, -0.1, 0);
    bladeTip = pivot(held, 0, -1.58, 0);
  } else if (spear) {
    // The spear: a long ash shaft through the fist, a leaf blade at its head, an iron butt-spike.
    tube(held, 0.02, 0.02, 2.1, WOOD, 0, -0.45, 0);
    slab(held, [[-0.05, 0], [0.05, 0], [0.035, -0.22], [0, -0.32], [-0.035, -0.22]], 0.024, STEEL, 0, -1.5, 0);
    tube(held, 0.026, 0.02, 0.06, GOLD, 0, -1.48, 0);
    spike(held, 0.022, 0.08, STEEL_D, 0, 0.62, 0, 0);
    bladeBase = pivot(held, 0, -1.2, 0);
    bladeTip = pivot(held, 0, -1.8, 0);
  } else {
    bladeBase = pivot(held, 0, -0.08, 0);
    bladeTip = pivot(held, 0, -1.28, 0);
    // The longsword: leather grip, gold pommel and swept guard, a long narrow blade with a fuller.
    tube(held, 0.02, 0.02, 0.16, LEATHER, 0, 0.07, 0);
    lump(held, [0.03, 0.03, 0.03], GOLD, 0, 0.17, 0);
    slab(held, [[-0.17, 0.05], [-0.13, 0.02], [0.13, 0.02], [0.17, 0.05], [0.15, -0.02], [-0.15, -0.02]], 0.05, GOLD, 0, -0.03, 0);
    slab(held, [[-0.04, -0.05], [0.04, -0.05], [0.032, -1.16], [0, -1.3], [-0.032, -1.16]], 0.026, STEEL, 0, 0, 0);
    slab(held, [[-0.009, -0.06], [0.009, -0.06], [0.009, -1.06], [-0.009, -1.06]], 0.03, STEEL_D, 0, 0, 0);
  }
  // The kite shield (not with the greatsword: both hands on that): tall and narrow, crimson, a gold rim and cross.
  if (!great) {
    const kite: [number, number][] = [[-0.18, 0.32], [0.18, 0.32], [0.19, 0.07], [0.125, -0.27], [0, -0.52], [-0.125, -0.27], [-0.19, 0.07]];
    slab(off, kite.map(([a, b]) => [a * 1.12, b * 1.06 + 0.005] as [number, number]), 0.04, GOLD, 0, 0, 0.09);
    slab(off, kite, 0.05, CRIMSON, 0, 0, 0.11);
    slab(off, [[-0.025, 0.28], [0.025, 0.28], [0.025, -0.38], [-0.025, -0.38]], 0.02, GOLD, 0, 0, 0.14);
    slab(off, [[-0.15, 0.1], [0.15, 0.1], [0.15, 0.05], [-0.15, 0.05]], 0.02, GOLD, 0, 0, 0.14);
  }
  // The trail: a ribbon behind the blade, drawn bright and unlit, in the root's own space; hidden but in a cut.
  const smear = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshBasicMaterial({ color: 0x8e9fb8, side: THREE.DoubleSide }));
  smear.visible = false;
  smear.frustumCulled = false;
  smear.userData.keep = true;
  root.add(smear);
  // A slight forward set to the shoulders: a fighter's stance, not a statue's.
  body.rotation.x = 0.05;
  // Bigger than the box figures (Kyle, 2026-11-28: "just make the character bigger"), so the detail reads at world pixels.
  root.scale.setScalar(1.16); // (A fifth smaller, Kyle 2026-11-29: at the old size a full run covered only two of his heights a second.)
  bake(root);
  const st = stars(root, 2.15);
  return { ...collect({ root, mid, body, legs, aR, aL, head, stars: st }), cls: 'WARRIOR', held, off, tip: null, cape, smear, foreR, foreL, bladeBase, bladeTip, pelvis, shins };
}
