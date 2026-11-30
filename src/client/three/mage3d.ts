/**
 * Route 1's Mage (`?route1`): the jointed figure (knight3d.ts's joints and leg lengths, so rigpose3d.ts poses him) in
 * the Mage's first look (herolooks2.ts): a violet robe and a tall pointed hat with a wide brim and a gold band, a long
 * grey beard. Tall and thin (skinny by default, not blobs: Kyle). The robe splits down the front so it moves with each
 * leg; the sleeves bell at the wrist. In his hand his kit: the spark wand (a thin black wand, its tip glowing), the
 * focus staff (taller than he is, a glowing crystal in a forked head), or the spellblade (a slim sword, a glowing line
 * down its fuller). Spells themselves are drawn by the game as ever.
 */
import * as THREE from 'three';
import { G } from './mats';
import { K as M } from './pixmat';
import { bake } from './bake3d';
import { blob, collect, middle, pivot, stars } from './rig';
import { lump, slab, spike, tube } from './roundparts';
import type { KnightFig } from './knight3d';

const ROBE = M(0x2e2248), ROBE_D = M(0x1c1530), GOLD = M(0xc8962e), BEARD = M(0xd4d0c8), SKIN = M(0xb89070), BOOT = M(0x221810);
const WOOD = M(0x3e2a1a), STEEL = M(0xd4d8e0), INK = M(0x14121a);
const GLOW = G(0xb48cff), DARK = G(0x0a0810);

const HIP = 0.86, SH = 1.42, NECK = 1.56;

/** `look`: 0 violet with a long grey beard, 1 the ember (a short black beard), 2 frost (no beard, long white hair). */
export function makeMage(weapon: string, look = 0): KnightFig {
  const root = new THREE.Group(), [mid, body] = middle(root, 0.62);
  blob(root, 0.26);
  // Legs hidden in the robe (Kyle: no legs on the Mage); only the soft boots show under the hem as he steps.
  const pelvis = pivot(root, 0, 0.62, 0);
  const legs = [pivot(pelvis, 0.08, HIP - 0.62, 0), pivot(pelvis, -0.08, HIP - 0.62, 0)], shins: THREE.Group[] = [];
  for (const [i, L] of legs.entries()) {
    void i;
    const S = pivot(L, 0, -0.42, 0);
    lump(S, [0.05, 0.045, 0.12], BOOT, 0, -0.4, 0.04, 0, 0, true);
    shins.push(S);
  }
  // The robe: a full skirt from the belt to the ankles, hung from the hips so it sways with the stride, not the lean.
  tube(pelvis, 0.15, 0.27, 0.8, ROBE, 0, -0.1, 0, 0.86);
  tube(pelvis, 0.271, 0.28, 0.04, ROBE_D, 0, -0.5, 0, 0.86);
  // Its back falling to the ankles, a gold-buckled belt, a slim body, a high collar and a short mantle.
  slab(pelvis, [[-0.17, 0.3], [0.17, 0.3], [0.21, -0.5], [0.08, -0.56], [-0.06, -0.5], [-0.21, -0.55]], 0.018, ROBE, 0, 0, -0.1);
  tube(body, 0.13, 0.17, 0.2, ROBE, 0, HIP - 0.02, 0, 0.8);
  tube(body, 0.135, 0.135, 0.045, GOLD, 0, HIP + 0.1, 0, 0.82);
  // (An ordinary build: not the Rogue's starved one, not the Warrior's.)
  tube(body, 0.18, 0.145, 0.5, ROBE, 0, 1.17, 0, 0.74);
  slab(body, [[-0.03, 0.22], [0.03, 0.22], [0.03, -0.25], [-0.03, -0.25]], 0.018, ROBE_D, 0, 1.17, 0.1);
  tube(body, 0.2, 0.22, 0.1, ROBE_D, 0, SH - 0.02, 0, 0.8);
  tube(body, 0.08, 0.1, 0.1, ROBE_D, 0, NECK - 0.06, 0, 0.9);
  // A long cloak down the back from the mantle; streams back as he moves.
  const cape = pivot(body, 0, SH, -0.12);
  for (const [x, len, rz] of [[-0.08, 1.02, 0.04], [0.08, 0.98, -0.04]] as const) slab(cape, [[-0.08, 0], [0.08, 0], [0.1, -len], [0.02, -len + 0.06], [-0.1, -len + 0.02]], 0.016, ROBE_D, x, 0, -0.02).rotation.z = rz;
  // The head: a lean face shadowed under the brim, a long grey beard to the belt, the tall hat with its gold band.
  const head = pivot(body, 0, NECK, 0);
  lump(head, [0.085, 0.1, 0.09], SKIN, 0, 0.1, 0.02);
  lump(head, [0.07, 0.02, 0.02], DARK, 0, 0.12, 0.1).castShadow = false;
  if (look !== 2) (spike(head, 0.11, look === 1 ? 0.28 : 0.52, BEARD, 0, look === 1 ? -0.09 : -0.21, 0.1, Math.PI + 0.12, 0, 5), lump(head, [0.07, 0.025, 0.03], BEARD, 0, 0.05, 0.1));
  // Frost: long white hair from under the brim, down the back.
  else for (const x of [-0.06, 0, 0.06]) spike(head, 0.05, 0.42, BEARD, x, 0.0, -0.08, Math.PI + 0.2, 0, 4);
  tube(head, 0.3, 0.3, 0.025, ROBE_D, 0, 0.2, 0, 1);
  tube(head, 0.115, 0.12, 0.05, GOLD, 0, 0.24, 0);
  spike(head, 0.12, 0.38, ROBE, 0, 0.45, -0.02, -0.12, 0, 6);
  spike(head, 0.05, 0.2, ROBE, 0, 0.7, -0.1, -0.7, 0, 5);
  // Arms: thin, in sleeves that bell at the wrist; long hands.
  const arm = (x: number): [THREE.Group, THREE.Group] => {
    const A = pivot(body, x, SH - 0.04, 0);
    A.rotation.order = 'YXZ';
    tube(A, 0.056, 0.054, 0.28, ROBE, 0, -0.15, 0);
    const F = pivot(A, 0, -0.3, 0);
    tube(F, 0.045, 0.075, 0.22, ROBE, 0, -0.11, 0);
    lump(F, [0.035, 0.05, 0.035], SKIN, 0, -0.27, 0.01);
    return [A, F];
  };
  const [aR, foreR] = arm(-0.25), [aL, foreL] = arm(0.25);
  const held = pivot(foreR, 0, -0.3, 0.02), off = pivot(foreL, 0, -0.3, 0.02);
  let bladeBase: THREE.Object3D, bladeTip: THREE.Object3D;
  if (weapon === 'staff') {
    // Taller than he is: a dark shaft, a forked head round a glowing crystal (above the fist), a gold ferrule.
    tube(held, 0.022, 0.022, 1.6, WOOD, 0, -0.1, 0);
    for (const s of [1, -1]) spike(held, 0.02, 0.18, WOOD, s * 0.05, 0.78, 0, 0, s * 0.35, 4);
    lump(held, [0.045, 0.07, 0.045], GLOW, 0, 0.8, 0).castShadow = false;
    tube(held, 0.028, 0.028, 0.05, GOLD, 0, 0.66, 0);
    bladeBase = pivot(held, 0, 0.3, 0);
    bladeTip = pivot(held, 0, 0.86, 0);
  } else if (weapon === 'spellblade') {
    // A slim sword, a gold guard, a glowing line down its fuller.
    tube(held, 0.018, 0.018, 0.13, WOOD, 0, 0.05, 0);
    slab(held, [[-0.13, 0.02], [0.13, 0.02], [0.1, -0.03], [-0.1, -0.03]], 0.04, GOLD, 0, -0.03, 0);
    slab(held, [[-0.04, -0.05], [0.04, -0.05], [0.032, -0.88], [0, -1.0], [-0.032, -0.88]], 0.024, STEEL, 0, 0, 0);
    slab(held, [[-0.008, -0.08], [0.008, -0.08], [0.008, -0.82], [-0.008, -0.82]], 0.03, GLOW, 0, 0, 0).castShadow = false;
    bladeBase = pivot(held, 0, -0.08, 0);
    bladeTip = pivot(held, 0, -0.98, 0);
  } else {
    // The spark wand: thin and black, a gold ring, its tip glowing.
    tube(held, 0.014, 0.01, 0.38, INK, 0, -0.14, 0);
    tube(held, 0.018, 0.018, 0.03, GOLD, 0, 0.0, 0);
    lump(held, [0.025, 0.025, 0.025], GLOW, 0, -0.34, 0).castShadow = false;
    bladeBase = pivot(held, 0, -0.05, 0);
    bladeTip = pivot(held, 0, -0.34, 0);
  }
  const smear = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshBasicMaterial({ color: 0xa896d8, side: THREE.DoubleSide }));
  smear.visible = false;
  smear.frustumCulled = false;
  smear.userData.keep = true;
  root.add(smear);
  root.scale.setScalar(1.12); // (A fifth smaller: see knight3d.ts.)
  bake(root);
  const st = stars(root, 2.4);
  return { ...collect({ root, mid, body, legs, aR, aL, head, stars: st }), cls: 'MAGE', held, off, tip: null, cape, smear, foreR, foreL, bladeBase, bladeTip, pelvis, shins };
}
