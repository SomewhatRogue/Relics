/**
 * Route 1's Cleric (`?route1`): the jointed figure (knight3d.ts's joints and leg lengths, so rigpose3d.ts poses him)
 * in the Cleric's first look (herolooks2.ts): a mail coif, a white tabard to the shin with the Lantern on it in gold,
 * mail sleeves, a brown belt; a short grey cloak. Lean, not chunky. His kit: the mace in the right and the censer swung
 * on its chain from the left; or a sword and the censer; or the flail, its spiked ball on a chain. The censer's chain
 * and the flail's are pivots of their own (root.userData.chains), swung by clericpose3d.ts; the censer's coals glow.
 */
import * as THREE from 'three';
import { G } from './mats';
import { K as M } from './pixmat';
import { bake } from './bake3d';
import { blob, collect, middle, pivot, stars } from './rig';
import { lump, slab, spike, tube } from './roundparts';
import { bareHead } from './heads3d';
import type { KnightFig } from './knight3d';

const MAIL = M(0x4a5060), MAIL_D = M(0x30343e), CLOTH = M(0xc8c2b0), CLOTH_D = M(0x8e887a), GOLD = M(0xc8962e), LEATHER = M(0x3e2818);
const SKIN = M(0xb89070), STEEL = M(0xc8ccd4), STEEL_D = M(0x6a707c), BRASS = M(0xa8802e), CLOAK = M(0x3a3a42), WOOD = M(0x3e2a1a);
const EMBER = G(0xffa040), DARK = G(0x0a0810);

const HIP = 0.86, SH = 1.42, NECK = 1.56;

/** A chain of `n` links hanging from `parent`, its pivot returned (swung by the pose); the end at -len. */
function chain(parent: THREE.Object3D, n: number, len: number): THREE.Group {
  const c = pivot(parent, 0, -0.02, 0.02);
  c.rotation.order = 'YXZ';
  for (let i = 1; i <= n; i++) lump(c, [0.014, 0.024, 0.014], STEEL_D, 0, (-len * i) / (n + 1), 0);
  return c;
}

/** `look`: 0 the mail coif, 1 the friar (tonsured, his cowl down), 2 a red cap over cropped hair. */
export function makeCleric(weapon: string, look = 0): KnightFig {
  const root = new THREE.Group(), [mid, body] = middle(root, 0.62);
  blob(root, 0.28);
  // Mail legs, leather boots; the tabard's front split so it moves with each leg.
  const pelvis = pivot(root, 0, 0.62, 0);
  const legs = [pivot(pelvis, 0.085, HIP - 0.62, 0), pivot(pelvis, -0.085, HIP - 0.62, 0)], shins: THREE.Group[] = [];
  // A mail skirt to the knee over the thighs (long bare thighs read as stilts); the tabard hangs past it.
  tube(pelvis, 0.15, 0.21, 0.46, MAIL, 0, 0.08, 0, 0.82);
  for (const [i, L] of legs.entries()) {
    const s = i ? -1 : 1;
    tube(L, 0.055, 0.046, 0.42, MAIL, 0, -0.21, 0);
    // (To just below the knee: longer, a stride swung it out like a board.)
    slab(L, [[-0.01 * s, 0.05], [0.09 * s, 0.05], [0.1 * s, -0.46], [0.04 * s, -0.5], [-0.01 * s, -0.46]], 0.016, CLOTH, 0, 0, 0.065);
    const S = pivot(L, 0, -0.42, 0);
    tube(S, 0.046, 0.042, 0.3, MAIL_D, 0, -0.16, 0);
    lump(S, [0.055, 0.05, 0.13], LEATHER, 0, -0.4, 0.04, 0, 0, true);
    shins.push(S);
  }
  // The tabard's back to the shin; a mail skirt; the belt.
  slab(pelvis, [[-0.16, 0.3], [0.16, 0.3], [0.17, -0.42], [0, -0.47], [-0.17, -0.42]], 0.016, CLOTH_D, 0, 0, -0.1);
  tube(body, 0.14, 0.17, 0.16, MAIL, 0, HIP - 0.03, 0, 0.8);
  tube(body, 0.145, 0.145, 0.05, LEATHER, 0, HIP + 0.08, 0, 0.82);
  lump(body, [0.03, 0.03, 0.02], GOLD, 0, HIP + 0.08, 0.12);
  // Mail shirt, the tabard over it front and back, the Lantern in gold on the chest.
  tube(body, 0.16, 0.125, 0.5, MAIL, 0, 1.17, 0, 0.74);
  slab(body, [[-0.1, 0.24], [0.1, 0.24], [0.11, -0.26], [-0.11, -0.26]], 0.016, CLOTH, 0, 1.17, 0.1);
  slab(body, [[-0.1, 0.24], [0.1, 0.24], [0.11, -0.26], [-0.11, -0.26]], 0.016, CLOTH_D, 0, 1.17, -0.1);
  slab(body, [[-0.035, 0.05], [0.035, 0.05], [0.045, -0.07], [-0.045, -0.07]], 0.02, GOLD, 0, 1.22, 0.115);
  lump(body, [0.022, 0.018, 0.015], GOLD, 0, 1.3, 0.115);
  tube(body, 0.19, 0.2, 0.08, MAIL_D, 0, SH - 0.01, 0, 0.8);
  // A short grey cloak; streams back as he moves.
  const cape = pivot(body, 0, SH, -0.12);
  for (const [x, len, rz] of [[-0.08, 0.86, 0.04], [0.08, 0.82, -0.04]] as const) slab(cape, [[-0.09, 0], [0.09, 0], [0.11, -len], [0.02, -len + 0.06], [-0.11, -len + 0.03]], 0.016, CLOAK, x, 0, -0.02).rotation.z = rz;
  // The head: a mail coif round an open face, eyes in shadow.
  const head = pivot(body, 0, NECK, 0);
  // (The cowl and the cap are the tabard's cloth, so the look's colour swap makes them the habit's brown, the cap's red.)
  if (look === 1) (bareHead(head, { skin: 0xb08868, hair: 0x4a3424, cut: 'tonsure' }), lump(head, [0.16, 0.09, 0.11], CLOTH, 0, -0.05, -0.08));
  else if (look === 2) bareHead(head, { skin: 0xb08868, hair: 0x4a3020, cut: 'crop', cap: CLOTH });
  else {
    lump(head, [0.12, 0.14, 0.125], MAIL, 0, 0.1, -0.01);
    tube(head, 0.11, 0.15, 0.1, MAIL_D, 0, -0.04, 0);
    lump(head, [0.07, 0.08, 0.04], SKIN, 0, 0.08, 0.095);
    lump(head, [0.055, 0.014, 0.02], DARK, 0, 0.11, 0.13).castShadow = false;
  }
  // Arms: mail sleeves, leather gauntlets.
  const arm = (x: number): [THREE.Group, THREE.Group] => {
    const A = pivot(body, x, SH - 0.04, 0);
    A.rotation.order = 'YXZ';
    tube(A, 0.05, 0.046, 0.28, MAIL, 0, -0.15, 0);
    const F = pivot(A, 0, -0.3, 0);
    tube(F, 0.046, 0.05, 0.22, MAIL_D, 0, -0.12, 0);
    lump(F, [0.055, 0.05, 0.055], LEATHER, 0, -0.27, 0.01);
    return [A, F];
  };
  const [aR, foreR] = arm(-0.24), [aL, foreL] = arm(0.24);
  const held = pivot(foreR, 0, -0.3, 0.02), off = pivot(foreL, 0, -0.3, 0.02), chains: THREE.Group[] = [];
  let bladeBase: THREE.Object3D, bladeTip: THREE.Object3D;
  if (weapon === 'flail') {
    // The flail: a short haft, its chain, a spiked iron ball.
    tube(held, 0.02, 0.022, 0.34, WOOD, 0, -0.08, 0);
    const c = chain(held, 4, 0.36);
    c.position.y = -0.26;
    lump(c, [0.075, 0.075, 0.075], STEEL_D, 0, -0.42, 0);
    for (const [a, b] of [[0, 0], [Math.PI / 2, 0], [Math.PI, 0], [-Math.PI / 2, 0], [0, Math.PI / 2], [0, -Math.PI / 2]]) spike(c, 0.022, 0.08, STEEL, Math.sin(a) * 0.07, -0.42 + Math.cos(a) * Math.cos(b) * 0.07, Math.sin(b) * 0.07, a, b, 4);
    chains.push(c);
    bladeBase = pivot(c, 0, -0.1, 0);
    bladeTip = pivot(c, 0, -0.45, 0);
  } else if (weapon === 'censer') {
    // An arming sword.
    tube(held, 0.018, 0.018, 0.13, LEATHER, 0, 0.05, 0);
    slab(held, [[-0.14, 0.02], [0.14, 0.02], [0.11, -0.03], [-0.11, -0.03]], 0.045, GOLD, 0, -0.03, 0);
    slab(held, [[-0.045, -0.05], [0.045, -0.05], [0.036, -0.82], [0, -0.94], [-0.036, -0.82]], 0.026, STEEL, 0, 0, 0);
    bladeBase = pivot(held, 0, -0.1, 0);
    bladeTip = pivot(held, 0, -0.92, 0);
  } else {
    // The mace: a haft and a flanged head.
    tube(held, 0.02, 0.022, 0.5, WOOD, 0, -0.14, 0);
    lump(held, [0.065, 0.075, 0.065], STEEL_D, 0, -0.44, 0);
    for (let i = 0; i < 6; i++) slab(held, [[0, 0.06], [0.06, 0.03], [0.06, -0.05], [0, -0.07]], 0.02, STEEL, Math.cos(i) * 0.03, -0.44, Math.sin(i) * 0.03).rotation.y = (i * Math.PI) / 3;
    bladeBase = pivot(held, 0, -0.3, 0);
    bladeTip = pivot(held, 0, -0.5, 0);
  }
  if (weapon !== 'flail') {
    // The censer in the left, swung on its chain: a brass bowl, a pierced lid, a point, the coals glowing inside.
    const c = chain(off, 3, 0.28);
    lump(c, [0.06, 0.05, 0.06], BRASS, 0, -0.34, 0);
    lump(c, [0.05, 0.04, 0.05], BRASS, 0, -0.29, 0, 0, 0, true);
    spike(c, 0.02, 0.06, BRASS, 0, -0.24, 0);
    lump(c, [0.03, 0.02, 0.03], EMBER, 0, -0.31, 0.04).castShadow = false;
    chains.push(c);
  }
  root.userData.chains = chains;
  const smear = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshBasicMaterial({ color: 0xd8c890, side: THREE.DoubleSide }));
  smear.visible = false;
  smear.frustumCulled = false;
  smear.userData.keep = true;
  root.add(smear);
  root.scale.setScalar(1.14); // (A fifth smaller: see knight3d.ts.)
  bake(root);
  const st = stars(root, 2.2);
  return { ...collect({ root, mid, body, legs, aR, aL, head, stars: st }), cls: 'HEALER', held, off, tip: null, cape, smear, foreR, foreL, bladeBase, bladeTip, pelvis, shins };
}
