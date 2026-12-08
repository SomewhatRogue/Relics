/**
 * Route 1's townsfolk (`?route1`): Wickhold's people (and Hew in the wood, and the dead on the Greyhollow field) on the
 * jointed body the heroes wear (knight3d.ts: hips, knees, elbows), in the colours of their pixel sprites (npcs.ts
 * LOOKS): a trade's coat with its trim at the waist and collar, an apron, hair or a cap, a beard, Vell's tall hat, a
 * guard's helm. Lean like the heroes, a little shorter, a child smaller still. Posed by work3d.ts poseNpc as the box
 * figures were (digging, carrying, walking a round), then poseVillager gives them hips that don't lean with the body
 * and knees that bend on the stride. Paint only.
 */
import * as THREE from 'three';
import { LOOKS, type Look } from '../npcs';
import { G } from './mats';
import { K } from './pixmat';
import { bake } from './bake3d';
import { blob, collect, middle, pivot, stars } from './rig';
import { lump, slab, spike, tube } from './roundparts';
import type { NpcFig } from './npcs3d';
import type { Npc } from '../../shared/arena';
import { poseNpc } from './work3d';
import { walkLegs } from './rigpose3d';
import { poseTrade } from './trade3d';

/** A sprite colour, a little darker: the pixel shading lifts lit faces about a third. */
const C = (h: string, k = 0.82) => {
  const n = parseInt(h.slice(1), 16);
  return K((Math.round(((n >> 16) & 255) * k) << 16) | (Math.round(((n >> 8) & 255) * k) << 8) | Math.round((n & 255) * k));
};
const colOf = (p: (string | number)[]) => String(p[p.length - 1]);
// (Brown hose, a little lighter than the cobbles, so the legs read.)
const HOSE = K(0x4e3e30), BOOT = K(0x34241a), EYES = G(0x0c0a10), STEEL = K(0x7a7e8a);

export interface VillagerFig extends NpcFig { pelvis: THREE.Group; shins: THREE.Group[] }

export function makeVillager(look: string): VillagerFig {
  const child = look === 'child', l: Look = LOOKS[look] ?? (child ? { body: '#6a7a4a', trim: '#5a6a3a', skin: '#c79c78', hair: [['r', 3, 0, 4, 1, '#8a5a2a']] } : LOOKS.villager);
  const coat = C(l.body, 0.9), trim = C(l.trim, 0.9), skin = C(l.skin, 1.0);
  const top = l.hair.find((p) => (p[2] as number) <= 2) ?? l.hair[0], beard = l.hair.find((p) => (p[2] as number) >= 5), tall = l.hair.find((p) => (p[2] as number) < 0);
  const hair = C(colOf(top));
  const root = new THREE.Group(), [mid, body] = middle(root, 0.62);
  blob(root, 0.26);
  // Legs in hose and boots, hung from the hips, a knee each.
  const pelvis = pivot(root, 0, 0.62, 0);
  const legs = [pivot(pelvis, 0.08, 0.24, 0), pivot(pelvis, -0.08, 0.24, 0)], shins: THREE.Group[] = [];
  for (const L of legs) {
    tube(L, 0.075, 0.064, 0.42, HOSE, 0, -0.21, 0);
    const S = pivot(L, 0, -0.42, 0);
    tube(S, 0.064, 0.056, 0.3, HOSE, 0, -0.16, 0);
    tube(S, 0.062, 0.062, 0.12, BOOT, 0, -0.34, 0.005);
    lump(S, [0.065, 0.05, 0.13], BOOT, 0, -0.41, 0.04, 0, 0, true);
    shins.push(S);
  }
  // The coat to the thigh, the trim at waist and collar, an apron if the trade wears one.
  // (An ordinary build, not the Rogue's starved one; the coat stops above the knee so the legs show.)
  tube(body, 0.16, 0.19, 0.16, coat, 0, 0.84, 0, 0.8);
  tube(body, 0.165, 0.165, 0.05, trim, 0, 0.94, 0, 0.82);
  tube(body, 0.2, 0.16, 0.46, coat, 0, 1.17, 0, 0.74);
  tube(body, 0.12, 0.14, 0.06, trim, 0, 1.41, 0, 0.9);
  if (l.apron) slab(body, [[-0.1, 0.3], [0.1, 0.3], [0.12, -0.3], [-0.12, -0.3]], 0.016, C(l.apron), 0, 0.98, 0.11);
  // The coat's skirt to just above the knee, hung from the hips so it swings with the stride; shins and boots below.
  tube(pelvis, 0.17, 0.22, 0.4, coat, 0, 0.1, 0, 0.82);
  // The cloak pivot the route 1 figures share (a short one, nearly hidden; streams back as they walk).
  const cape = pivot(body, 0, 1.38, -0.11);
  slab(cape, [[-0.12, 0], [0.12, 0], [0.13, -0.42], [-0.13, -0.42]], 0.014, coat, 0, 0, -0.02);
  // The head: the face, dark eyes, hair over the top and back, a beard, a helm or Vell's hat.
  const head = pivot(body, 0, 1.52, 0);
  lump(head, [0.12, 0.135, 0.115], skin, 0, 0.1, 0);
  // (A face that reads at the pixel size they're seen at, Kyle 2026-11-30: "villagers don't really seem to have faces":
  //  the old eyes were under a pixel across. Eyes, a brow over them, a nose, a mouth.)
  for (const s of [1, -1]) lump(head, [0.028, 0.026, 0.014], EYES, s * 0.046, 0.115, 0.104).castShadow = false;
  lump(head, [0.085, 0.014, 0.02], hair, 0, 0.152, 0.1).castShadow = false;
  lump(head, [0.02, 0.032, 0.024], skin, 0, 0.085, 0.112);
  lump(head, [0.03, 0.009, 0.012], EYES, 0, 0.045, 0.1).castShadow = false;
  lump(head, [0.13, 0.08, 0.125], hair, 0, 0.18, -0.01, 0, 0, true);
  lump(head, [0.12, 0.1, 0.06], hair, 0, 0.12, -0.08);
  if (beard) spike(head, 0.075, 0.2, C(colOf(beard)), 0, -0.02, 0.06, Math.PI + 0.2, 0, 5);
  if (look === 'guard' || look === 'soldier') (lump(head, [0.12, 0.1, 0.12], STEEL, 0, 0.17, 0, 0, 0, true), tube(head, 0.012, 0.012, 0.12, STEEL, 0, 0.12, 0.11));
  if (tall) {
    const hat = C(colOf(tall));
    tube(head, 0.22, 0.22, 0.02, hat, 0, 0.21, 0);
    spike(head, 0.1, 0.4, hat, 0.02, 0.42, -0.03, -0.25, 0, 6);
  }
  // Arms in the coat's sleeves, bare hands; a hand to hold a tool, a shoulder to carry on.
  const arm = (x: number): [THREE.Group, THREE.Group] => {
    const A = pivot(body, x, 1.36, 0);
    A.rotation.order = 'YXZ';
    tube(A, 0.062, 0.056, 0.28, coat, 0, -0.15, 0);
    const F = pivot(A, 0, -0.3, 0);
    tube(F, 0.056, 0.05, 0.22, coat, 0, -0.11, 0);
    lump(F, [0.05, 0.055, 0.05], skin, 0, -0.26, 0.01);
    return [A, F];
  };
  const [aR] = arm(-0.25), [aL] = arm(0.25);
  const tool = pivot(aR, 0, -0.58, 0.02), shoulder = pivot(body, 0, 1.36, 0);
  // (A touch under the heroes, who were made a fifth smaller 2026-11-29: Kyle, "villagers in town are too tall now".)
  root.scale.setScalar(child ? 0.66 : 1.06);
  bake(root);
  const st = stars(root, 2.1);
  return { ...collect({ root, mid, body, legs, aR, aL, head, stars: st }), tool, shoulder, child, pelvis, shins, cape } as VillagerFig;
}

/** Posed as the box figures were (work3d.ts), then hips that don't lean with the body and knees that bend on the stride. */
/** Two steps, in the model's units: knightrun3d.ts's walk. */
const WALK_CYCLE = 1.2;

export function poseVillager(f: VillagerFig, n: Npc, fx: number, fy: number, x: number, now: number, walked: number): void {
  poseLimbs(f, n, fx, fy, x, now, walked);
  // A trade at its work (trade3d.ts) faces what it works at; anyone else standing about looks about.
  const faced = !n.pose && poseTrade(f, n, fx, fy, x, now, !!n.path || !!n.walking);
  if (!faced && !n.path && !n.walking && !n.pose && n.work !== 'bury' && n.work !== 'dig') f.root.rotation.y = lookAbout(now, n.x * 7 + n.y * 3);
  if (n.look === 'guard' && !n.pose) guardSpear(f, now, n.x);
}

/**
 * Where someone standing about faces: a heading held a while, then a quick turn to another (Kyle, 2026-11-30: "weird
 * colors and shadows on characters who are just standing around in town ... it makes them look busy"). work3d.ts swivelled
 * them on a slow wave, so the pixel shading's bands crawled over their coats the whole time.
 */
function lookAbout(now: number, seed: number): number {
  const fr = (v: number) => v - Math.floor(v), at = (i: number) => fr(Math.sin(i * 12.9898 + seed * 78.233) * 43758.5453) - 0.5, t = now / 6 + (seed % 1) * 6, i = Math.floor(t), k = Math.min(1, (t - i) * 6 / 0.6);
  return at(i - 1) + (at(i) - at(i - 1)) * k * k * (3 - 2 * k);
}

/**
 * A guard's spear in his right hand, upright, the arm steady as he walks (Kyle, 2026-11-30: "guards walking around
 * aren't holding their weapons correctly"): work3d.ts hung it off the body for the box figures, so the jointed arm swung
 * away from it. Moved into the hand once, then the arm held a little forward and the spear kept straight up.
 */
/** How far up the haft the guard holds his spear. */
const GRIP = 0.8;

function guardSpear(f: VillagerFig, now: number, seed: number): void {
  const spear = (f.root.userData.kit as { spear?: THREE.Group } | undefined)?.spear;
  if (!spear) return;
  if (spear.parent !== f.tool) f.tool.add(spear);
  f.aR.rotation.set(-0.42 + Math.sin(now * 1.3 + seed) * 0.03, 0, -0.08);
  spear.rotation.set(-f.aR.rotation.x, 0, -f.aR.rotation.z);
  // Gripped 0.8 up the haft: its foot hung straight down the haft from the hand, not down the arm (Kyle, 2026-12-07:
  // "guards walking around town with their weapons not in their hands"; down the forward-reaching arm, the upright
  // haft stood a step out in front of the fist).
  spear.position.set(0, -GRIP, 0).applyEuler(spear.rotation).z += 0.03;
}

function poseLimbs(f: VillagerFig, n: Npc, fx: number, fy: number, x: number, now: number, walked: number): void {
  poseNpc(f, n, fx, fy, x, now, walked);
  // Ground speed from the distance walked, eased; walking, the feet are planted by distance (rigpose3d.ts walkLegs),
  // not swung on a clock, so they never skate whatever pace the townsfolk keep.
  const u = f.root.userData as { w?: number; t?: number; v?: number }, scale = f.root.scale.x;
  const dt = u.t === undefined ? 0 : now - u.t, dw = u.w === undefined ? 0 : walked - u.w;
  if (dt > 0 && dt < 0.25) u.v = (u.v ?? 0) * 0.8 + (dw / dt / scale) * 0.2;
  Object.assign(u, { w: walked, t: now });
  if ((u.v ?? 0) > 0.08 && !n.kneel && !n.sneak && !n.pose) {
    walkLegs(f, walked / scale, u.v ?? 0);
    // The arms on the same cycle as the feet (each against its opposite leg), in place of work3d's own swing.
    if (n.path || n.walking) {
      const old = Math.sin(walked * 4.5) * 0.35, swing = Math.cos((2 * Math.PI * walked) / scale / WALK_CYCLE) * 0.3;
      f.aR.rotation.x += -old - swing;
      f.aL.rotation.x += old + swing;
    }
    return;
  }
  f.pelvis.position.copy(f.mid.position);
  f.pelvis.rotation.set(f.mid.rotation.x * 0.3, f.mid.rotation.y, f.mid.rotation.z);
  for (const [i, s] of f.shins.entries()) s.rotation.set(0.12 + Math.max(0, -f.legs[i].rotation.x) * 0.9, 0, 0);
}
