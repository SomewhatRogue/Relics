/**
 * Route 1's Cleric's moves (the engine is rigpose3d.ts): a fighting priest, planted and heavy-handed.
 *  - Mace and censer (two blows, then a slam that heals; held, a holy smite thrown): the mace up at the shoulder, the
 *    censer low in front. 1, a smash down from the shoulder with a step; 2, a backhand; 3, an overhead slam, sunk low.
 *    Held: the mace raised high; let go, levelled at the goblin like a pointing finger.
 *  - Sword and censer (two cuts, then a wide sweep with the coals; held, a whirl all round): the knight's cuts with
 *    the censer for a shield; held, the censer swung up overhead; let go, a whole turn round.
 *  - Flail (two wide sweeps; held, spun up while he walks; let go, a long sweep): the ball hangs; it flies straight
 *    out on its chain through a sweep; held, it whirls round over his head.
 * The censer and the flail's ball hang on chains with a spring in them: they swing behind the hand and settle.
 */
import * as THREE from 'three';
import type { Hero } from '../../sim/types';
import type { KnightFig } from './knight3d';
import { P, poseRig, type MoveSet, type Pose } from './rigpose3d';

/** How hard the arms drive with the weapon away (Kyle, 2026-11-30: the slower classes "don't need to PUMP so much"). */
const STOWPUMP: [number, number] = [0.3, 0.3];

const STAND = { yaw: -0.25, lean: 0.06, crouch: 0.05, legF: 0.22, legB: -0.2, wide: 0.07, turn: 0.55 };

const MG = P({ ...STAND, rx: -1.0, rz: -0.3, rf: -1.7, hx: -0.5, lx: -0.6, ly: -0.2, lf: -0.4 });
const MACE_HELD: Pose = { ...MG, rx: -2.9, rz: -0.2, rf: -0.3, hx: 0.1, lx: -1.2, lf: -0.3, crouch: 0.08 };
const MACE: MoveSet = {
  guard: MG, block: { ...MG, rx: -1.4, ry: 0.4, rf: -1.3, hx: 1.2, lx: -1.0, lf: -0.6, crouch: 0.1 },
  // Jogging, the mace up at the shoulder; sprinting, the mace pumping in a tight fist, the censer swinging wide.
  carry: { rx: -0.6, rf: -1.6, hx: -0.8, lx: -0.4, lf: -0.5 },
  sprint: { rx: -0.3, rf: -1.6, hx: -0.9, lx: -0.25, lf: -1.5 }, pump: [0.3, 0.35], gait: { cycle: 2.6, lift: 0.3, bob: 0.085, drop: 0.075, lean: 0.18 },
  // Sprinting, the mace hung at his belt, the censer swinging from the pumping hand.
  stow: { R: [-0.17, 0.98, 0.04, 0.25, 0, -0.1], pump: STOWPUMP },
  cuts: [
    { coil: { ...MG, rx: -2.6, rz: -0.4, rf: -1.1, hx: -1.0, yaw: -0.7, lean: -0.08, lunge: -0.1, crouch: 0.08 }, strike: { ...MG, rx: -1.2, ry: 0.4, rf: -0.1, hx: 0.1, yaw: 0.45, hips: 0.3, lean: 0.22, lunge: 0.22, crouch: 0.14, legF: -0.06, legB: 0.36 } },
    { coil: { ...MG, rx: -1.6, ry: 1.0, rf: -1.0, hx: 0.2, yaw: 0.5, crouch: 0.1 }, strike: { ...MG, rx: -1.3, ry: -0.8, rf: -0.2, hx: 0.1, yaw: -0.5, hips: -0.2, lean: 0.14, lunge: 0.16, crouch: 0.12, legF: 0.34, legB: -0.08 } },
    { coil: { ...MG, rx: -3.0, rz: -0.1, rf: -0.8, hx: -0.6, lx: -2.4, lf: -0.4, yaw: -0.2, lean: -0.1, crouch: 0.06, lunge: -0.06 }, strike: { ...MG, rx: -0.8, rf: -0.1, hx: 0.2, lx: -0.9, lf: -0.6, yaw: 0.1, lean: 0.36, lunge: 0.3, crouch: 0.24, legF: 0.45, legB: -0.28 }, step: true },
  ],
  charge: (_h: Hero, now: number) => ({ ...MACE_HELD, rz: -0.2 + Math.sin(now * 26) * 0.03 }),
  heavy: { coil: MACE_HELD, strike: { ...MG, rx: -1.55, rf: 0, hx: 0, lx: -0.8, lf: -0.6, lean: 0.14, lunge: 0.06 }, trail: false },
};

/** Sword and censer: the knight's guard with the censer forward in place of the shield. */
const SC = P({ ...STAND, rx: -0.9, rz: -0.35, rf: -2.1, hx: -0.75, lx: -0.8, ly: -0.3, lf: -0.5 });
const SWORD: MoveSet = {
  guard: SC, block: { ...SC, rx: -1.4, ry: 0.5, rf: -1.2, hx: 1.2, crouch: 0.1 },
  // Jogging, the sword on the shoulder; sprinting, still sloped back in a driving arm, the censer arm pumping.
  carry: { rx: -0.55, rz: -0.3, rf: -1.7, hx: -1.15, lx: -0.5, lf: -0.6 },
  sprint: { rx: -0.3, rz: -0.2, rf: -1.6, hx: -1.0, lx: -0.25, lf: -1.5 }, pump: [0.2, 0.35], gait: { cycle: 2.6, lift: 0.3, bob: 0.085, drop: 0.075, lean: 0.18 },
  // Sprinting, the sword across his back, the censer swinging from the pumping hand.
  stow: { R: [-0.14, 1.38, -0.2, 0, 0, 0.55], pump: STOWPUMP },
  cuts: [
    { coil: { ...SC, rx: -2.6, rz: -0.45, rf: -1.0, hx: -1.25, yaw: -0.75, lean: -0.1, lunge: -0.1 }, strike: { ...SC, rx: -1.1, ry: 0.5, rf: -0.15, hx: 0, yaw: 0.45, hips: 0.3, lean: 0.2, lunge: 0.22, crouch: 0.14, legF: -0.06, legB: 0.36 } },
    { coil: { ...SC, rx: -1.5, ry: -1.5, rf: -0.9, hx: -0.2, hz: 1.2, yaw: -0.8, lunge: -0.06 }, strike: { ...SC, rx: -1.5, ry: 0.6, rf: -0.1, hx: 0, hz: 1.4, yaw: 0.5, hips: 0.25, lean: 0.14, lunge: 0.16, crouch: 0.12, legF: -0.02, legB: 0.4 } },
    // The wide sweep: the censer flung round with the sword, the whole body turning.
    { coil: { ...SC, rx: -1.4, ry: -1.4, rf: -0.6, hx: 0.6, lx: -1.4, ly: 0.8, lf: -0.2, yaw: -1.0, hips: -0.3, crouch: 0.14 }, strike: { ...SC, rx: -1.4, ry: 1.0, rf: -0.2, hx: 0.8, lx: -1.2, ly: -0.6, lf: -0.2, yaw: 1.1, hips: 0.4, lean: 0.18, lunge: 0.2, crouch: 0.14 }, width: 0.6 },
  ],
  charge: (_h: Hero, now: number) => ({ ...SC, lx: -2.8, lz: 0.3 * Math.sin(now * 9), lf: -0.2, rx: 0.3, rf: -0.4, hx: 0.6, crouch: 0.1 }),
  // Let go: a whole turn round, sword and censer out.
  heavy: { coil: { ...SC, rx: -1.4, ry: -1.0, rf: -0.2, hx: 0.6, lx: -1.4, ly: 1.0, lf: -0.1, yaw: -0.6, crouch: 0.16 }, strike: { ...SC, rx: -1.4, ry: -1.0, rf: -0.2, hx: 0.6, lx: -1.4, ly: 1.0, lf: -0.1, yaw: -0.6 + Math.PI * 2, crouch: 0.16 }, width: 0.5 },
};

/** Flail: the haft low and forward, the ball hanging. */
const FG = P({ ...STAND, rx: -0.6, rz: -0.25, rf: -0.6, hx: 0.5, lx: -0.6, ly: -0.25, lf: -0.8 });
const FLAIL_HELD: Pose = { ...FG, rx: -2.9, rz: -0.25, rf: -0.15, hx: 0, lx: -0.7, lf: -0.9, crouch: 0.07 };
const FLAIL: MoveSet = {
  guard: FG, block: { ...FG, rx: -1.3, rf: -1.2, lx: -1.3, lf: -1.2, crouch: 0.1 },
  // Jogging, the haft low, the ball swinging; sprinting, the haft in a pumping fist, the ball swinging after it.
  carry: { rx: -0.3, rf: -0.5, hx: 0.5, lx: -0.4, lf: -0.6 },
  sprint: { rx: -0.3, rf: -1.5, hx: 1.0, lx: -0.25, lf: -1.5 }, pump: [0.3, 0.35], gait: { cycle: 2.6, lift: 0.3, bob: 0.085, drop: 0.075, lean: 0.18 },
  // Sprinting, the flail hung at his belt.
  stow: { R: [-0.17, 0.98, 0.04, 0.25, 0, -0.1], pump: STOWPUMP },
  cuts: [
    { coil: { ...FG, rx: -1.6, ry: -1.3, rf: -0.4, hx: 0.2, yaw: -0.8, hips: -0.25, crouch: 0.1, lunge: -0.06 }, strike: { ...FG, rx: -1.45, ry: 1.0, rf: -0.1, hx: 0.1, yaw: 0.7, hips: 0.35, lean: 0.15, lunge: 0.2, crouch: 0.14, legB: 0.3, legF: 0 }, width: 0.7 },
    { coil: { ...FG, rx: -2.6, ry: 0.8, rf: -0.5, hx: 0.2, yaw: 0.6, crouch: 0.08 }, strike: { ...FG, rx: -1.0, ry: -0.6, rf: -0.1, hx: 0.1, yaw: -0.6, hips: -0.3, lean: 0.25, lunge: 0.24, crouch: 0.16, legF: 0.4, legB: -0.2 }, width: 0.7 },
  ],
  charge: () => FLAIL_HELD,
  heavy: { coil: { ...FLAIL_HELD }, strike: { ...FG, rx: -1.45, ry: 1.2, rf: -0.1, hx: 0.1, yaw: 0.9, hips: 0.4, lean: 0.15, crouch: 0.14, legB: 0.25 }, width: 0.7 },
};

const SETS: Record<string, MoveSet> = { mace: MACE, censer: SWORD, flail: FLAIL };

/** A chain's swing: it hangs straight down (against whatever the arm above it does), on a spring, so it lags and settles. */
function hang(c: THREE.Group, armX: number, now: number): void {
  const u = c.userData as { a?: number; v?: number; t?: number }, dt = Math.min(0.05, u.t === undefined ? 0 : now - u.t);
  const target = -armX, a = u.a ?? target, v = u.v ?? 0, acc = (target - a) * 70 - v * 7;
  u.v = v + acc * dt;
  u.a = a + u.v * dt;
  u.t = now;
  c.rotation.set(u.a, 0, 0);
}

export function poseCleric(f: KnightFig, h: Hero, now: number, walked: number): void {
  poseRig(f, h, now, walked, SETS[h.weapon] ?? MACE);
  const chains = (f.root.userData.chains ?? []) as THREE.Group[];
  if (h.weapon === 'flail') {
    const c = chains[0];
    if (!c) return;
    const armX = f.aR.rotation.x + f.foreR.rotation.x + f.held.rotation.x;
    // Held, whirled round over his head; in a sweep, flung straight out along the haft; else hanging.
    if (h.act === 'charge') (c.rotation.set(Math.PI / 2, now * 14, 0), (c.userData.a = undefined));
    else if (h.act === 'attack') (c.rotation.set(0, 0, 0), (c.userData.a = 0), (c.userData.v = 0), (c.userData.t = now));
    // Standing, the ball kept moving in a slow circle (a flail is kept swinging, never let hang dead).
    else if (h.act === 'idle' && !h.moving) {
      hang(c, armX, now);
      c.rotation.x += Math.sin(now * 3.4) * 0.45;
      c.rotation.z = Math.cos(now * 3.4) * 0.45;
      f.held.rotation.z += Math.sin(now * 3.4) * 0.08;
    } else hang(c, armX, now);
    return;
  }
  const c = chains[0];
  if (c) hang(c, f.aL.rotation.x + f.foreL.rotation.x + f.off.rotation.x, now);
}
