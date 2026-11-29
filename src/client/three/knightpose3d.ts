/**
 * Route 1's knight's moves (the engine is rigpose3d.ts). He fights with sword and shield the way the old manuals and
 * today's reconstructions show it (I.33, the German high guard, Viking-age sparring): the shield held forward with its
 * rim out, the sword drawn back high at the right shoulder, blade pointing back; every cut comes from there, around or
 * over the shield, the shield stays forward, and every cut steps: cutting from the right, the right foot goes forward.
 *  - Guard (standing, blocking): that stance; blocking lifts the shield and sinks lower. Running: sword shouldered.
 *  - The combo: 1, a descending diagonal from the shoulder with a passing step of the right foot; 2, a flat snap at
 *    head height round the shield's edge, the right foot shuffling on; 3, the shield punched out on a step of the left
 *    foot to open the way, then an overhead cleave driven in deep.
 *  - The held attack is the Warrior's shield bash: shield drawn in while held (holding it doesn't block), then driven
 *    out on a step, the sword kept low.
 */
import type { Hero } from '../../sim/types';
import type { KnightFig } from './knight3d';
import { P, poseRig, type MoveSet, type Pose } from './rigpose3d';

/** Shield forward rim out, the sword back over the right shoulder, left foot leading. */
const GUARD = P({ rx: -0.9, rz: -0.35, rf: -2.1, hx: -0.75, lx: -1.0, ly: -0.35, lz: 0.1, lf: -0.5, yaw: -0.25, lean: 0.06, crouch: 0.045, legF: 0.22, legB: -0.2, wide: 0.07, turn: 0.6 });
/** The shield bash: drawn in tight while held, then driven out on a step of the left foot; the sword kept low. */
const LOW = { rx: 0.35, ry: 0, rz: -0.2, rf: -0.35, hx: -0.3, hz: 0 };
const BRACE: Pose = { ...GUARD, ...LOW, lx: -0.55, ly: -0.6, lf: -1.6, yaw: 0.25, crouch: 0.14, lean: 0.05, lunge: -0.05, legF: 0.26, legB: -0.26 };

/** The guard up: the shield square in front, braced on the back foot (the block, and the held attack: it blocks). */
const BLOCK: Pose = { ...GUARD, lx: -1.3, ly: -0.25, lf: -0.35, yaw: -0.35, crouch: 0.12, legF: 0.26, legB: -0.24 };

const KNIGHT: MoveSet = {
  guard: GUARD,
  block: BLOCK,
  // Running, the sword shouldered lower and the shield arm loose, so the arms can swing.
  // Jogging, the sword sloped on the shoulder, the shield up in front; sprinting, the sword still sloped back in a
  // bent arm that drives from the shoulder, the shield held in at the chest, pumping a little.
  carry: { rx: -0.55, rz: -0.3, rf: -1.7, hx: -1.15, lx: -0.65, ly: -0.2, lf: -0.85 },
  sprint: { rx: -0.3, rz: -0.2, rf: -1.6, hx: -1.0, lx: -0.6, ly: -0.15, lf: -1.3 }, pump: [0.22, 0.15],
  // (A heavy man in plate: a shorter stride, the hips sinking hard on each landing.)
  gait: { cycle: 2.6, lift: 0.3, bob: 0.085, drop: 0.075, lean: 0.18 },
  // Sprinting, the sword across his back (hilt over the right shoulder), the shield kept on its arm at the chest.
  stow: { R: [-0.14, 1.38, -0.2, 0, 0, 0.55], sprint: { rx: -0.25, rz: -0.1, rf: -1.5, hx: 0, lx: -0.6, ly: -0.15, lz: 0, lf: -1.3 }, pump: [0.7, 0.18] },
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

export const poseKnight = (f: KnightFig, h: Hero, now: number, walked: number) => poseRig(f, h, now, walked, KNIGHT);
