/**
 * Route 1's Mage's moves (the engine is rigpose3d.ts). Upright and narrow-footed, the casting hand always up.
 *  - Spark wand (one cast a tap; held, a bigger burst): the wand drawn back past the shoulder with the other hand
 *    aiming, then flicked out at the target. Held: both hands up over the head, channelling; let go, thrust out.
 *  - Focus staff (a wide two-handed sweep; held, a big spark): the staff upright at his side; the sweep from back
 *    on the right across to the left. Held: the crystal raised high; let go, levelled at the target.
 *  - Spellblade (three cuts, the third a lunge; held, the element's blade spell): the blade low and forward, the
 *    casting hand back. 1, high right down and across; 2, a rising backhand; 3, a lunging thrust. Held: the blade
 *    drawn back low, the hand forward; let go, a driving lunge.
 */
import type { Hero } from '../../sim/types';
import type { KnightFig } from './knight3d';
import { P, poseRig, type MoveSet, type Pose } from './rigpose3d';
import { reach } from './armik3d';
import { castElement } from '../../sim/channel';
import * as THREE from 'three';

const GRIP = new THREE.Vector3();

const STAND = { yaw: -0.15, lean: 0.04, crouch: 0.03, legF: 0.15, legB: -0.13, wide: 0.03, turn: 0.4 };
// (He glides more than he runs, Kyle 2026-11-30: "wizard should almost float": barely a lift or a bob, the hips riding level.)
const GAIT = { lean: 0.08, lift: 0.12, bob: 0.006, drop: 0.012 };
/** His arms as he goes with the wand or staff away: low and loose, a little out from the robe, no pumping. */
const FLOAT = { rx: 0.12, rz: -0.12, rf: -0.45, lx: 0.12, lz: 0.12, lf: -0.45 };
/** His legs swing a little under half as far (rigpose3d.ts MoveSet.reach): the boots peep out at the hem, no further. */
const REACH = 0.3;

// (The wand forward and a little up, its glowing tip high: shoulder, elbow and wrist together near -2, where 0 hangs it
// straight down and -pi holds it straight up. It added to -1.1 before, the tip dipping at the ground, Kyle 2026-11-30:
// "the wizard still holds the wand upside down".)
const WG = P({ ...STAND, rx: -0.6, rz: -0.15, rf: -0.9, hx: -0.5, lx: -0.7, ly: -0.25, lf: -1.2 });
const WAND_HELD: Pose = { ...WG, rx: -2.9, rz: -0.2, rf: -0.4, hx: 0.2, lx: -2.6, lz: 0.2, lf: -0.3, crouch: 0.05, lean: -0.06 };
const WAND: MoveSet = {
  guard: WG, block: { ...WG, rx: -1.3, rf: -1.6, lx: -1.3, lf: -1.6, crouch: 0.06 },
  // Jogging, the wand up at the chest; at full pace he glides, the wand held out ahead, the other hand low (no pumping).
  carry: { rx: -0.3, rf: -0.6, hx: -0.6, lx: -0.4, lf: -0.9 }, gait: GAIT, reach: REACH,
  sprint: { rx: -0.35, rf: -0.6, hx: -0.6, lx: 0.12, lz: 0.12, lf: -0.45 }, pump: [0.1, 0.1],
  // Sprinting, the wand pushed through his belt.
  stow: { R: [-0.15, 0.96, 0.09, 0.35, 0, -0.1], pump: [0.06, 0.06], sprint: FLOAT },
  cuts: [{ coil: { ...WG, rx: -2.4, rz: -0.3, rf: -1.3, hx: -0.4, lx: -1.4, ly: -0.1, lf: 0, yaw: -0.45, lunge: -0.05 }, strike: { ...WG, rx: -1.55, rf: 0, hx: 0.2, lx: -0.8, lf: -1.0, yaw: 0.2, lean: 0.1, lunge: 0.06, legF: 0.22 }, trail: false }],
  charge: (_h: Hero, now: number) => ({ ...WAND_HELD, rz: -0.2 + Math.sin(now * 30) * 0.03 }),
  heavy: { coil: WAND_HELD, strike: { ...WG, rx: -1.5, rf: 0, hx: 0.2, lx: -1.4, ly: -0.15, lf: 0, lean: 0.16, lunge: 0.1, legF: 0.26 }, trail: false },
};

/**
 * A different flick for each spell (Kyle, 2026-11-29): fire, the wand cocked back over the shoulder and flung down at
 * the goblin; frost, drawn low to the hip and jabbed straight out, the off hand's palm pushing with it; storm, whipped
 * across the body and snapped out sidearm, the wrist cracking it like a lash.
 */
const WANDS: Record<string, MoveSet> = {
  fire: WAND,
  frost: { ...WAND, cuts: [{
    coil: { ...WG, rx: 0.35, rz: -0.25, rf: -1.25, hx: 0.9, lx: -0.5, lf: -1.4, yaw: -0.45, crouch: 0.08, lunge: -0.05 },
    strike: { ...WG, rx: -1.25, rz: -0.1, rf: -0.05, hx: 0.1, lx: -1.3, ly: -0.1, lf: -0.1, yaw: 0.25, lean: 0.12, lunge: 0.08, crouch: 0.06, legF: 0.24 }, trail: false,
  }] },
  storm: { ...WAND, cuts: [{
    coil: { ...WG, rx: -1.3, ry: 1.15, rf: -1.4, hx: 0.3, lx: -0.6, lf: -1.0, yaw: 0.45, lunge: -0.03 },
    strike: { ...WG, rx: -1.4, ry: -0.95, rf: -0.1, hx: 0.1, hz: -0.4, lx: -0.9, lf: -1.2, yaw: -0.4, hips: -0.15, lean: 0.08, lunge: 0.05 }, trail: false,
  }] },
};

/** The staff upright at his right side: the forearm forward, the staff turned up through the fist. */
const SG = P({ ...STAND, rx: -0.3, rz: -0.12, rf: -1.2, hx: 1.5, lx: -0.6, ly: -0.3, lf: -1.1 });
const STAFF_HELD: Pose = { ...SG, rx: -2.8, rz: -0.15, rf: -0.3, hx: 0.3, lx: -1.3, lf: -0.2, crouch: 0.05, lean: -0.05 };
const STAFF: MoveSet = {
  guard: SG, block: { ...SG, rx: -1.2, rf: -1.0, hx: 2.6, lx: -1.2, lf: -1.0, crouch: 0.06 },
  // Jogging, the staff upright before him in both hands; sprinting, carried slanted across the body in both hands.
  carry: { rx: -0.2, rf: -1.3, hx: 1.6 }, gait: GAIT, reach: REACH,
  sprint: { rx: -0.6, rz: -0.1, rf: -1.2, hx: 1.2 }, pump: [0.15, 0],
  // Sprinting, the staff slung across his back, the crystal over the left shoulder.
  stow: { R: [0, 1.15, -0.2, 0, 0, -0.5], pump: [0.06, 0.06], sprint: FLOAT },
  cuts: [{
    coil: { ...SG, rx: -0.9, ry: -1.2, rf: -0.6, hx: 1.2, lx: -1.2, ly: -0.8, lf: -0.6, yaw: -0.7, hips: -0.2, crouch: 0.08, lunge: -0.06 },
    strike: { ...SG, rx: -1.3, ry: 0.9, rf: -0.4, hx: 1.3, lx: -1.0, ly: 0.4, lf: -0.7, yaw: 0.6, hips: 0.25, lean: 0.12, crouch: 0.1, lunge: 0.1, legB: 0.1 },
    width: 0.8,
  }],
  charge: (_h: Hero, now: number) => ({ ...STAFF_HELD, rz: -0.15 + Math.sin(now * 28) * 0.03 }),
  heavy: { coil: STAFF_HELD, strike: { ...SG, rx: -1.5, rf: 0, hx: 3.0, lx: -1.3, lf: -0.2, lean: 0.14, lunge: 0.08 }, trail: false },
};

const BG = P({ ...STAND, yaw: -0.3, crouch: 0.06, legF: 0.22, legB: -0.2, wide: 0.06, turn: 0.55, rx: -0.9, rz: -0.15, rf: -0.9, hx: 0.6, lx: -0.5, lz: 0.25, lf: -1.2 });
const BLADE_HELD: Pose = { ...BG, rx: 0.3, rf: -0.5, hx: 0.3, lx: -1.5, lf: 0, yaw: -0.5, crouch: 0.12, lunge: -0.06 };
const BLADE: MoveSet = {
  guard: BG, block: { ...BG, rx: -1.4, ry: 0.5, rf: -1.2, hx: 1.2, crouch: 0.1 },
  // Jogging, the blade low at his side; sprinting, both arms pumping, the blade turned back along the forearm.
  carry: { rx: 0.3, rf: -0.4, hx: 0.6, lx: -0.5, lf: -0.9 }, gait: GAIT,
  sprint: { rx: -0.25, rz: -0.12, rf: -1.5, hx: 2.6, lx: -0.25, lf: -1.5 }, pump: [0.12, 0.12],
  // Sprinting, the blade sheathed at the left hip.
  stow: { R: [0.16, 0.96, 0.05, 1.05, 0, 0.12], pump: [0.06, 0.06], sprint: FLOAT },
  cuts: [
    { coil: { ...BG, rx: -2.6, rz: -0.4, rf: -1.0, hx: -1.2, yaw: -0.7, lean: -0.08, lunge: -0.1 }, strike: { ...BG, rx: -1.1, ry: 0.5, rz: 0.1, rf: -0.15, hx: 0, yaw: 0.45, hips: 0.3, lean: 0.2, lunge: 0.2, crouch: 0.12, legF: -0.06, legB: 0.36 }, width: 0.45 },
    { coil: { ...BG, rx: 0.1, ry: 0.6, rf: -0.5, hx: 0.4, yaw: 0.4, crouch: 0.12 }, strike: { ...BG, rx: -2.2, ry: -0.4, rf: -0.3, hx: 0.2, yaw: -0.4, lunge: 0.16, legF: 0.3, legB: -0.1 }, width: 0.45 },
    { coil: { ...BG, rx: 0.2, rf: -1.6, hx: 1.6, yaw: -0.3, crouch: 0.16, lunge: -0.1 }, strike: { ...BG, rx: -1.5, rf: 0, hx: 1.57, yaw: 0, lean: 0.32, lunge: 0.42, crouch: 0.18, legF: 0.55, legB: -0.3 }, step: true, width: 0.4 },
  ],
  charge: () => BLADE_HELD,
  heavy: { coil: BLADE_HELD, strike: { ...BG, rx: -1.5, rf: 0, hx: 1.57, lx: -0.4, lf: -1.4, lean: 0.35, lunge: 0.45, crouch: 0.15, legF: 0.55, legB: -0.3 }, step: true, width: 0.4 },
};

export function poseMage(f: KnightFig, h: Hero, now: number, walked: number): void {
  poseRig(f, h, now, walked, h.weapon === 'staff' ? STAFF : h.weapon === 'spellblade' ? BLADE : WANDS[castElement(h)] ?? WAND);
  // The staff in both hands (as a quarterstaff is held: one hand low, the other up the shaft): the left hand on the
  // shaft above the right fist, wherever the right arm takes it, in the guard, the sweep and the raised crystal.
  if (h.weapon === 'staff') {
    f.root.updateMatrixWorld(true);
    reach(f.aL, f.foreL, f.held.localToWorld(GRIP.set(0, 0.3, 0)), 1);
  }
}
