/**
 * Route 1's knight's moves (the engine is rigpose3d.ts). He fights with sword and shield the way the old manuals and
 * today's reconstructions show it (I.33, the German high guard, Viking-age sparring): the shield held forward with its
 * rim out, the sword drawn back high at the right shoulder, blade pointing back; every cut comes from there, around or
 * over the shield, the shield stays forward, and every cut steps: cutting from the right, the right foot goes forward.
 *  - Guard (standing, blocking): that stance; blocking lifts the shield and sinks lower. Running: sword shouldered.
 *  - The combo: 1, a descending diagonal from the shoulder with a passing step of the right foot; 2, a flat snap at
 *    head height round the shield's edge, the right foot shuffling on; 3, the shield punched out on a step of the left
 *    foot to open the way, then an overhead cleave driven in deep.
 *  - The held attack is the Warrior's shield bash: the guard held up while held (it blocks), then the shield driven
 *    out on a step, the sword kept low.
 * The greatsword: both hands on the long grip, carried high on the right shoulder (the German Vom Tag); two wide
 * sweeps from there, a forehand cut down across and a backhand back; held, raised straight overhead, then brought down.
 * The spear and shield: the spear underhand at the hip, level at the goblin, the shield as the sword's; thrusts from
 * the hip, the third a lunging one on a step; held, drawn back over the shoulder for the chain throw.
 * Sprinting, every kit puts its arms away: the shield onto the back, the blade at the hip or slung on the back.
 */
import type { Hero } from '../../sim/types';
import type { KnightFig } from './knight3d';
import { P, poseRig, type MoveSet, type Pose } from './rigpose3d';
import { reach } from './armik3d';
import * as THREE from 'three';

/** How hard the arms drive with the weapon away (Kyle, 2026-11-30: the slower classes "don't need to PUMP so much"). */
const STOWPUMP: [number, number] = [0.18, 0.18];
/** His run and his jog (knightrun3d.ts Gait): see KNIGHT. */
const GAIT = { cycle: 3.1, lift: 0.2, bob: 0.11, drop: 0.09, lean: 0.15, sway: 0.13 };
const JOG = { cycle: 2.4, lift: 0.15, bob: 0.07, drop: 0.07, sway: 0.11 };

/** Shield forward rim out, the sword back over the right shoulder, left foot leading. */
const GUARD = P({ rx: -0.9, rz: -0.35, rf: -2.1, hx: -0.75, lx: -1.0, ly: -0.35, lz: 0.1, lf: -0.5, yaw: -0.25, lean: 0.06, crouch: 0.045, legF: 0.22, legB: -0.2, wide: 0.07, turn: 0.6 });
/** The shield bash: drawn in tight while held, then driven out on a step of the left foot; the sword kept low. */
const LOW = { rx: 0.35, ry: 0, rz: -0.2, rf: -0.35, hx: -0.3, hz: 0 };
const BRACE: Pose = { ...GUARD, ...LOW, lx: -0.55, ly: -0.6, lf: -1.6, yaw: 0.25, crouch: 0.14, lean: 0.05, lunge: -0.05, legF: 0.26, legB: -0.26 };

/** The shield slung on his back, its face out behind him (rigpose3d.ts stow). */
const SHIELD_BACK = [0, 1.12, -0.17, 0, Math.PI, 0];

/** The guard up: the shield square in front, braced on the back foot (the block, and the held attack: it blocks). */
const BLOCK: Pose = { ...GUARD, lx: -1.3, ly: -0.25, lf: -0.35, yaw: -0.35, crouch: 0.12, legF: 0.26, legB: -0.24 };

const KNIGHT: MoveSet = {
  guard: GUARD,
  block: BLOCK,
  // Running, the sword shouldered lower and the shield arm loose, so the arms can swing.
  // Jogging, the sword sloped on the shoulder, the shield up in front; sprinting, the sword still sloped back in a
  // bent arm that drives from the shoulder, the shield held in at the chest, pumping a little.
  carry: { rx: -0.55, rz: -0.3, rf: -1.7, hx: -1.15, lx: -0.65, ly: -0.2, lf: -0.85 },
  sprint: { rx: -0.3, rz: -0.2, rf: -1.6, hx: -1.0, lx: -0.6, ly: -0.15, lf: -1.3 }, pump: [0.16, 0.1],
  // (A heavy man in plate, as fast as anyone but firm with it, Kyle 2026-11-30: "heavier and slower basically but still
  // dynamic, just firm": fewer, longer steps for the same ground, the feet kept low, the hips sinking hard on each
  // landing and the weight rolling from foot to foot; the arms drive less.)
  gait: GAIT,
  jog: JOG,
  // Sprinting, the sword sheathed at the left hip and the shield slung on his back, both arms free.
  stow: { R: [0.17, 0.95, 0.06, 1.05, 0, 0.12], L: SHIELD_BACK, pump: STOWPUMP },
  shield: true,
  cuts: [
    {
      coil: { ...GUARD, rx: -2.6, rz: -0.45, rf: -1.0, hx: -1.25, yaw: -0.75, hips: -0.15, lean: -0.12, lunge: -0.12, crouch: 0.1 },
      strike: { ...GUARD, rx: -1.1, ry: 0.5, rz: 0.1, rf: -0.15, hx: 0, lx: -1.2, ly: -0.1, yaw: 0.45, hips: 0.3, lean: 0.2, lunge: 0.22, crouch: 0.15, legF: -0.08, legB: 0.38 },
    },
    {
      coil: { ...GUARD, rx: -1.5, ry: -1.55, rz: 0, rf: -0.9, hx: -0.2, hz: 1.2, yaw: -0.8, hips: -0.15, lean: -0.05, lunge: -0.08, crouch: 0.1 },
      strike: { ...GUARD, rx: -1.5, ry: 0.6, rz: 0, rf: -0.1, hx: 0, hz: 1.4, yaw: 0.5, hips: 0.25, lean: 0.14, lunge: 0.16, crouch: 0.12, legF: -0.02, legB: 0.42 },
    },
    {
      coil: { ...GUARD, lx: -1.45, ly: -0.1, lf: 0, rx: -2.9, rz: -0.15, rf: -0.9, hx: -0.6, yaw: -0.6, hips: -0.2, lean: 0.15, lunge: 0.12, crouch: 0.1, legF: 0.42, legB: 0.02 },
      strike: { ...GUARD, rx: -1.0, ry: 0.15, rz: 0, rf: -0.1, hx: 0.1, lx: -0.9, ly: -0.45, lf: -0.7, yaw: 0.2, hips: 0.1, lean: 0.26, lunge: 0.3, crouch: 0.23, legF: 0.52, legB: -0.26 },
      step: true, width: 0.5,
    },
  ],
  // Held, the guard stays up (it blocks: shared/weapons.ts holdGuard), sunk a little lower; let go, the shield is
  // driven straight out on a step of the left foot, the sword kept low and back.
  charge: (_h: Hero, now: number) => ({ ...BLOCK, crouch: 0.15, lz: Math.sin(now * 40) * 0.015 }),
  heavy: { coil: { ...BLOCK, ...LOW, crouch: 0.16, lunge: -0.05 }, strike: { ...BRACE, lx: -1.5, ly: -0.15, lf: -0.05, yaw: -0.6, hips: -0.3, lean: 0.35, lunge: 0.4, legF: 0.55, legB: -0.15 }, step: true, trail: false },
};

/**
 * The greatsword, cut the longsword's way (Meyer's square; Liechtenauer's Zornhau): every blow a full arc. Arm angles
 * for each key fitted so the blade points where the manuals put it (tools: /tmp solve, by hand position and blade line).
 *  - At rest the blade on the shoulder (REST); each cut winds up from Vom Tag (Zornhut): both hands by the right
 *    shoulder, the blade hanging back behind him.
 *  - 1, Zornhau: from behind the shoulder up over the head, down through the goblin on the diagonal, and on to finish
 *    low on the left (Wechsel), past the left foot, on a passing step of the right foot.
 *  - 2, Unterhau from the left: from there back up across the body, rising, to finish high on the right (Ochs), on a
 *    step of the left foot; the recovery carries it back over the shoulder to Vom Tag.
 *  - Held, the sword raised straight overhead; let go, the Scheitelhau: straight down the middle to Alber, point low.
 */
const arms = (rx: number, ry: number, rz: number, rf: number, hx: number) => ({ rx, ry, rz, rf, hx, hz: 0 });
const ZORNHUT = arms(-1.42, 0.29, 0, -2.6, -1.33), OVERHEAD = arms(-2.7, 0.53, 0.1, 0, -0.71), IMPACT = arms(-1.27, 0.32, 0.23, -0.41, 0.42);
const WECHSEL = arms(-0.48, 0, 0.73, 0, 1.0), RISE = arms(-0.75, -0.21, 0.74, -0.35, -0.87), OCHS = arms(-1.8, 0.06, 0, -1.24, 1.12);
const RAISED = arms(-3.0, 0.03, 0.41, 0, -1.5), DOWN_MID = arms(-2.37, 0.68, -0.05, 0, -0.53), ALBER = arms(-0.9, 0.47, 0, 0, 0.03);
const GG = P({ ...ZORNHUT, yaw: -0.45, lean: 0.06, crouch: 0.07, legF: 0.26, legB: -0.24, wide: 0.09, turn: 0.6 });
const OVER: Pose = { ...GG, ...RAISED, yaw: -0.15, crouch: 0.1, lean: -0.08, lunge: -0.05 };
/** At rest (Kyle, 2026-11-29: "carried at rest against the shoulder please not the back"): the hand at the chest, the
 *  flat of the blade on the right shoulder, the point up and back. Walking and running too; never slung on the back. */
const SHOULDER = arms(0.41, 0.04, 0.34, -1.79, -2.52);
const REST = P({ ...SHOULDER, yaw: -0.2, lean: 0.03, crouch: 0.03, legF: 0.12, legB: -0.1, wide: 0.06, turn: 0.3 });
const GREAT: MoveSet = {
  guard: REST, block: { ...GG, rx: -1.4, ry: 0.5, rf: -1.4, hx: 1.3, crouch: 0.12 },
  gait: { ...GAIT, bob: 0.12, drop: 0.1, sway: 0.14 },
  jog: { ...JOG, sway: 0.12 },
  carry: { ...SHOULDER },
  sprint: { ...SHOULDER }, pump: [0.05, 0.4],
  cuts: [
    {
      coil: { ...GG, yaw: -0.8, hips: -0.35, lean: -0.06, lunge: -0.08, crouch: 0.1 },
      via: [{ ...GG, ...OVERHEAD, yaw: -0.35, hips: -0.1, lean: 0.02, crouch: 0.08 }, { ...GG, ...IMPACT, yaw: 0.35, hips: 0.3, lean: 0.2, lunge: 0.22, crouch: 0.16 }],
      strike: { ...GG, ...WECHSEL, yaw: 0.85, hips: 0.5, lean: 0.26, lunge: 0.3, crouch: 0.22, legF: -0.05, legB: 0.36 },
      step: true, width: 0.7,
    },
    {
      coil: { ...GG, ...WECHSEL, yaw: 0.95, hips: 0.5, lean: 0.2, crouch: 0.2, legF: -0.05, legB: 0.36 },
      via: [{ ...GG, ...RISE, yaw: 0.25, hips: 0.1, lean: 0.14, lunge: 0.18, crouch: 0.16 }],
      strike: { ...GG, ...OCHS, yaw: -0.5, hips: -0.4, lean: 0.1, lunge: 0.26, crouch: 0.1, legF: 0.45, legB: -0.2 },
      step: true, width: 0.7,
    },
  ],
  charge: (_h: Hero, now: number) => ({ ...OVER, rz: RAISED.rz + Math.sin(now * 30) * 0.02 }),
  heavy: {
    coil: OVER,
    via: [{ ...OVER, ...DOWN_MID, lean: 0.06, lunge: 0.1, crouch: 0.12 }],
    strike: { ...GG, ...ALBER, yaw: 0, lean: 0.36, lunge: 0.42, crouch: 0.28, legF: 0.5, legB: -0.3 },
    step: true, width: 0.7,
  },
};

/** The spear underhand at the hip, level at the goblin, the shield up as the sword's. */
const SG = P({ ...GUARD, rx: -0.15, rz: -0.15, rf: -1.45, hx: 0.1, yaw: -0.3, crouch: 0.06, legF: 0.24, legB: -0.22 });
const SPEAR_BACK: Pose = { ...SG, rx: -2.6, rz: -0.25, rf: -1.2, hx: -0.5, yaw: -0.55, lunge: -0.06, crouch: 0.08 };
const thrust = (deep: number) => ({
  coil: { ...SG, rx: 0.35, rf: -1.65, hx: 0.1, yaw: -0.5, hips: -0.15, lunge: -0.08 },
  strike: { ...SG, rx: -1.45, rf: -0.05, hx: 0.05, yaw: 0.25, hips: 0.2, lean: 0.16 + deep * 0.1, lunge: 0.24 + deep * 0.2, crouch: 0.12, ...(deep ? { legF: 0.5, legB: -0.2 } : {}) },
  step: !!deep, width: 0.3,
});
const SPEAR: MoveSet = {
  ...KNIGHT, guard: SG, block: { ...BLOCK, rx: -0.15, rz: -0.15, rf: -1.45, hx: 0.05 },
  carry: { rx: -0.5, rz: -0.3, rf: -1.7, hx: -1.1, lx: -0.65, ly: -0.2, lf: -0.85 },
  sprint: { rx: -0.5, rz: -0.3, rf: -1.7, hx: -1.1, lx: -0.85, ly: -0.1, lz: 0.12, lf: -1.5 },
  // Sprinting, the spear slung across his back over the shield.
  stow: { R: [-0.1, 1.25, -0.24, 0, 0, 0.5], L: SHIELD_BACK, pump: STOWPUMP },
  cuts: [thrust(0), thrust(0), thrust(1)],
  charge: (_h: Hero, now: number) => ({ ...SPEAR_BACK, rz: -0.25 + Math.sin(now * 30) * 0.02 }),
  heavy: { coil: SPEAR_BACK, strike: { ...SG, rx: -1.3, rf: 0, hx: 0, lean: 0.26, lunge: 0.2, yaw: 0.3 }, trail: false },
};

const GRIP = new THREE.Vector3();
export function poseKnight(f: KnightFig, h: Hero, now: number, walked: number): void {
  poseRig(f, h, now, walked, h.weapon === 'greatsword' ? GREAT : h.weapon === 'spear' ? SPEAR : KNIGHT);
  // (The spear out on its chain is drawn by the chain itself: none in the fist meanwhile.)
  if (h.chainOut) f.held.visible = false;
  // Both hands on the greatsword: the left on the grip under the pommel, wherever the right takes it.
  if (h.weapon === 'greatsword' && f.held.visible) {
    f.root.updateMatrixWorld(true);
    reach(f.aL, f.foreL, f.held.localToWorld(GRIP.set(0, 0.2, 0)), 1);
  }
}
