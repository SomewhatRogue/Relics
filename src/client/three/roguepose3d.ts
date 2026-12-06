/**
 * Route 1's Rogue's moves (the engine is rigpose3d.ts): fast, low and in close, the opposite of the knight's guard.
 *  - Daggers (shared/weapons.ts: three quick double cuts, then a thrust finisher; held, one thrown): a low crouch with
 *    the body bladed, both knives forward low, the left in a reverse grip. 1, the right forehand slash; 2, the left
 *    backhand, reverse grip, the other way; 3, the right rising slash from low; 4, both knives driven in on a deep
 *    lunge. Held: the right hand cocked back over the shoulder, the left pointing the way; let go, the throw whips out.
 *  - Chain sickle (shared/kits.ts: quick cuts, the third a wide one; held, the chain whirls round, then flies): the
 *    sickle low in the right, the chain's coil at the chest in the left. 1, a forehand hook; 2, the backhand back;
 *    3, the whole body whipped round behind a wide cut. Held: the right arm up, the wrist circling (the whirl itself is
 *    sicklespin.ts's, so the sickle in the fist is hidden meanwhile); let go, the arm flings it out.
 *  - Short sword and blowpipe (shared/kits.ts: three cuts; held, a poisoned dart): the sword low in the right, the
 *    pipe held down along the left forearm. Cuts: a forehand, a backhand, a rising cut. Held: the pipe to the mouth
 *    under the wrap and both hands on it, squared up, the sword held down behind; let go, the dart puffs out.
 * Running: lower and leaning more than the knight, knives back, a quicker stride; the arms tight to the body, not flung
 * out ahead (Kyle, 2026-12-06: "the rogue's arms pump too much").
 */
import type { Hero } from '../../sim/types';
import type { KnightFig } from './knight3d';
import { P, poseRig, type MoveSet, type Pose } from './rigpose3d';
import { spinAngle } from '../sicklespin';
import { reach } from './armik3d';
import * as THREE from 'three';

const STANCE = { yaw: -0.4, lean: 0.16, crouch: 0.1, legF: 0.28, legB: -0.26, wide: 0.05, turn: 0.45 };
const GAIT = { cycle: 2.7, down: 0.26, lift: 0.4, bob: 0.035, lean: 0.24, drop: 0.06 };

/** Daggers: both forward low, the right point-forward, the left reverse grip along the forearm. */
const DG = P({ ...STANCE, rx: -0.85, rz: -0.15, rf: -0.9, hx: 0.9, lx: -0.75, ly: -0.2, lf: -1.3, ox: 0.2 });
const THROW_HELD: Pose = { ...DG, rx: -2.5, rz: -0.3, rf: -1.4, hx: -0.4, lx: -1.5, ly: -0.1, lf: 0, yaw: -0.65, crouch: 0.12, lunge: -0.06 };
const DAGGERS: MoveSet = {
  guard: DG,
  block: { ...DG, rx: -1.3, rf: -1.6, lx: -1.3, lf: -1.6, crouch: 0.14, lean: 0.1 },
  // Jogging, both blades low and a little back; sprinting, a sprinter's arms (elbows near square, hip to chin) with
  // both blades turned back along the forearms.
  carry: { rx: 0.35, rz: -0.15, rf: -0.4, hx: 0.6, lx: 0.35, lz: 0.15, lf: -0.4, ox: 0 },
  sprint: { rx: -0.12, rz: -0.1, rf: -1.5, hx: 2.7, lx: -0.12, lz: 0.1, lf: -1.5, ox: 0 }, pump: [0.4, 0.4],
  // Sprinting, a dagger sheathed at each hip.
  stow: { R: [-0.16, 0.96, 0.03, 0.9, 0, -0.15], L: [0.16, 0.96, 0.03, 4.04, 0, 0.15] },
  gait: GAIT,
  cuts: [
    { coil: { ...DG, rx: -1.25, ry: -1.0, rf: -0.7, hx: 0.6, yaw: -0.6, lunge: -0.05 }, strike: { ...DG, rx: -1.35, ry: 0.75, rf: -0.2, hx: 0.9, yaw: 0.4, hips: 0.2, lunge: 0.16, crouch: 0.12, legB: 0.24, legF: 0.05 }, width: 0.7 },
    { coil: { ...DG, lx: -1.2, ly: 0.9, lf: -0.6, yaw: 0.35, lunge: 0.05 }, strike: { ...DG, lx: -1.35, ly: -0.85, lf: -0.2, yaw: -0.55, hips: -0.2, lunge: 0.2, crouch: 0.12, legF: 0.36, legB: -0.1 }, hand: 'L', width: 0.7 },
    { coil: { ...DG, rx: 0.25, ry: -0.2, rf: -0.4, hx: 0.3, yaw: -0.45, crouch: 0.18, lunge: -0.04 }, strike: { ...DG, rx: -2.2, ry: 0.3, rf: -0.3, hx: 0.2, yaw: 0.3, lean: 0.02, lunge: 0.2, crouch: 0.08, legB: 0.26, legF: 0.08 }, width: 0.7 },
    {
      coil: { ...DG, rx: 0.3, rf: -1.6, hx: 1.2, lx: 0.3, lf: -1.6, ox: 1.6, crouch: 0.2, lean: 0.22, lunge: -0.1, yaw: -0.1 },
      strike: { ...DG, rx: -1.5, ry: 0.1, rf: 0, hx: 1.5, lx: -1.45, ly: -0.1, lf: 0, ox: 3.0, lean: 0.36, lunge: 0.45, crouch: 0.18, yaw: 0, legF: 0.58, legB: -0.3 },
      step: true, width: 0.6,
    },
  ],
  charge: () => THROW_HELD,
  heavy: { coil: THROW_HELD, strike: { ...THROW_HELD, rx: -1.25, rf: 0, hx: 0.4, yaw: 0.45, lean: 0.22, lunge: 0.12, lx: -0.6, lf: -0.8 }, trail: false },
};

/** Chain sickle: the sickle low in the right, the coil at the chest in the left. */
const SK = P({ ...STANCE, rx: -0.65, rz: -0.2, rf: -0.6, hx: 0.3, lx: -0.85, ly: -0.3, lf: -1.25 });
const SICKLE: MoveSet = {
  guard: SK,
  block: { ...SK, rx: -1.2, rf: -1.4, lx: -1.25, lf: -1.4, crouch: 0.14 },
  // Jogging, the sickle low, the coil held at the chest; sprinting, both arms pumping, the sickle turned back.
  carry: { rx: 0.3, rz: -0.15, rf: -0.4, hx: 0.3, lx: -0.5, lf: -1.4 },
  sprint: { rx: -0.12, rz: -0.1, rf: -1.5, hx: 2.6, lx: -0.12, lf: -1.5 }, pump: [0.38, 0.38],
  // Sprinting, the sickle tucked in his belt at the right hip, the chain's coil still in the left fist.
  stow: { R: [-0.16, 0.96, 0.05, 0.6, 0, -0.2] },
  gait: GAIT,
  cuts: [
    { coil: { ...SK, rx: -1.35, ry: -1.25, rf: -0.6, hz: 0.6, yaw: -0.6, lunge: -0.05 }, strike: { ...SK, rx: -1.4, ry: 0.85, rf: -0.25, hz: 1.2, yaw: 0.5, hips: 0.2, lunge: 0.15, crouch: 0.12, legB: 0.22, legF: 0.06 }, width: 0.8 },
    { coil: { ...SK, rx: -1.4, ry: 1.0, rf: -1.0, hz: 1.0, yaw: 0.6, lunge: 0.05 }, strike: { ...SK, rx: -1.35, ry: -1.0, rf: -0.25, hz: 0.4, yaw: -0.6, hips: -0.2, lunge: 0.12, crouch: 0.12, legF: 0.34, legB: -0.12 }, width: 0.8 },
    {
      coil: { ...SK, rx: -1.3, ry: -1.35, rf: -0.5, hz: 0.8, yaw: -1.0, hips: -0.3, crouch: 0.17, lunge: -0.06 },
      strike: { ...SK, rx: -1.45, ry: 0.95, rf: -0.15, hz: 1.3, yaw: 1.3, hips: 0.5, lean: 0.22, lunge: 0.22, crouch: 0.14, legB: 0.3, legF: 0 },
      width: 0.9,
    },
  ],
  // Whirling: the arm up and out on the weapon side, the wrist circling with the chain.
  charge: (h: Hero) => {
    const a = spinAngle(h);
    return { ...SK, rx: -1.7, rz: -0.35 + 0.25 * Math.sin(a), rf: -0.5 + 0.2 * Math.cos(a), hx: 0, lx: -0.7, lf: -1.4, crouch: 0.12, lean: 0.06, yaw: -0.2 };
  },
  heavy: { coil: { ...SK, rx: -1.7, rf: -0.6, yaw: -0.3, crouch: 0.12 }, strike: { ...SK, rx: -1.45, ry: 0.2, rf: 0, hx: 0.3, yaw: 0.35, lean: 0.2, lunge: 0.1 }, trail: false },
};

/** Short sword and blowpipe: the sword low and forward, the pipe down along the left forearm. */
const PG = P({ ...STANCE, rx: -0.85, rz: -0.15, rf: -0.9, hx: 0.9, lx: -0.3, lz: 0.12, lf: -0.7, ox: 0 });
const BLOW: Pose = { ...PG, yaw: -0.1, crouch: 0.12, lean: 0.06, rx: 0.2, rz: -0.2, rf: -0.4, hx: 0.6 };
const POISON: MoveSet = {
  guard: PG, block: { ...PG, rx: -1.3, ry: 0.4, rf: -1.3, hx: 1.2, crouch: 0.14 },
  carry: { rx: 0.35, rz: -0.15, rf: -0.4, hx: 0.6, lx: 0.2, lz: 0.12, lf: -0.5 },
  sprint: { rx: -0.12, rz: -0.1, rf: -1.5, hx: 2.6, lx: -0.12, lz: 0.1, lf: -1.5 }, pump: [0.38, 0.38],
  // Sprinting, the sword sheathed at the left hip, the pipe pushed through the belt at the right.
  stow: { R: [0.16, 0.96, 0.05, 1.05, 0, 0.12], L: [-0.16, 0.98, 0.06, 0.4, 0, -0.1] },
  gait: GAIT,
  cuts: [
    { coil: { ...PG, rx: -2.0, ry: -0.7, rf: -1.1, hx: 0.4, yaw: -0.55, lunge: -0.04 }, strike: { ...PG, rx: -1.2, ry: 0.8, rf: -0.2, hx: 1.2, yaw: 0.4, hips: 0.2, lunge: 0.16, crouch: 0.12 }, width: 0.6 },
    { coil: { ...PG, rx: -0.7, ry: 0.9, rf: -0.8, hx: 1.0, yaw: 0.45, crouch: 0.1 }, strike: { ...PG, rx: -1.9, ry: -0.75, rf: -0.3, hx: 0.8, yaw: -0.45, hips: -0.2, lunge: 0.18, crouch: 0.1 }, width: 0.6 },
    { coil: { ...PG, rx: 0.3, ry: -0.2, rf: -0.4, hx: 0.3, yaw: -0.45, crouch: 0.18, lunge: -0.04 }, strike: { ...PG, rx: -2.3, ry: 0.3, rf: -0.3, hx: 0.2, yaw: 0.35, lean: 0.04, lunge: 0.22, crouch: 0.08, legB: 0.26, legF: 0.06 }, step: true, width: 0.6 },
  ],
  charge: () => BLOW,
  heavy: { coil: BLOW, strike: { ...BLOW, lean: 0.12, lunge: 0.04 }, trail: false },
};

const MOUTH = new THREE.Vector3();
export function poseRogue(f: KnightFig, h: Hero, now: number, walked: number): void {
  const sickle = h.weapon === 'rapier', poison = h.weapon === 'poisoner';
  poseRig(f, h, now, walked, sickle ? SICKLE : poison ? POISON : DAGGERS);
  // The blowpipe at the mouth while he aims and blows: the one in the hand hidden, the left hand on the pipe.
  const pipe = f.root.userData.pipe as THREE.Object3D | undefined;
  if (pipe) {
    const blowing = h.act === 'charge' || (h.act === 'attack' && h.heavy);
    pipe.visible = blowing;
    if (blowing) {
      f.off.visible = false;
      f.root.updateMatrixWorld(true);
      reach(f.aL, f.foreL, pipe.localToWorld(MOUTH.set(0, -0.02, 0.3)), 1);
    }
  }
  // (The whirl draws its own sickle at the chain's end: none in the fist meanwhile.)
  if (sickle && h.act === 'charge') f.held.visible = false;
}
