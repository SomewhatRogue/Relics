/**
 * Route 1's Ranger's moves (the engine is rigpose3d.ts). The short sword on a tap, the bow on a hold.
 *  - The guard: light on his feet, the short sword low and forward, the bow down at his left side.
 *  - The cuts: 1, a forehand from high right down across; 2, a rising backhand with a passing step.
 *  - The draw (longbow, shortbow): side-on to the target, the bow arm straight out, the bow upright; the right hand
 *    draws the string back to the jaw as the draw fills (WEAPONS draw), an arrow on it. Let go: the string snaps
 *    straight, the hand flies back past the ear, the arrow gone.
 *  - The crossbow: held low and forward one-handed; on a hold it comes up to the shoulder, the right hand at the
 *    tiller; let go, it kicks. Empty, he winds it, the right hand turning the crank.
 * The second hand and the string are put where the bow is after the engine poses him (armik3d.ts reach).
 */
import * as THREE from 'three';
import type { Hero } from '../../sim/types';
import { WEAPONS } from '../../shared/weapons';
import { P, poseRig, type MoveSet, type Pose } from './rigpose3d';
import { reach } from './armik3d';
import type { RangerFig } from './ranger3d';

const STANCE = { yaw: -0.25, lean: 0.06, crouch: 0.05, legF: 0.2, legB: -0.18, wide: 0.06, turn: 0.5 };
const GUARD = P({ ...STANCE, rx: -0.8, rz: -0.15, rf: -0.9, hx: 0.9, lx: -0.25, lz: 0.12, lf: -0.3 });
/** Side-on, the bow arm straight out at the target (turned back against the body's twist), the bow upright. */
const DRAW = P({ ...STANCE, yaw: -1.1, hips: -0.4, crouch: 0.07, legF: 0.24, legB: -0.24, wide: 0.08, turn: 0.35, lx: -1.5, ly: 1.1, lf: 0, ox: Math.PI / 2, rx: -1.4, rf: -1.6 });
/** The crossbow up at the shoulder, squared to the target. */
const AIM = P({ ...STANCE, yaw: -0.3, lean: 0.03, lx: -1.45, ly: 0.3, lf: -0.3, ox: 0, rx: -1.2, rf: -1.4 });

const cuts = (g: Pose) => [
  { coil: { ...g, rx: -2.1, ry: -0.6, rf: -1.2, hx: 0.3, yaw: -0.5, lunge: -0.04 }, strike: { ...g, rx: -1.15, ry: 0.75, rf: -0.2, hx: 1.2, yaw: 0.35, hips: 0.2, lunge: 0.14, crouch: 0.1 }, width: 0.6 },
  { coil: { ...g, rx: -0.6, ry: 0.9, rf: -0.8, hx: 1.0, yaw: 0.45, crouch: 0.08 }, strike: { ...g, rx: -2.0, ry: -0.7, rf: -0.3, hx: 0.8, yaw: -0.4, hips: -0.2, lunge: 0.2, crouch: 0.07, legB: 0.24, legF: 0.02 }, step: true, width: 0.6 },
];

const BOW: MoveSet = {
  guard: GUARD,
  block: { ...GUARD, rx: -1.4, ry: 0.4, rf: -1.3, hx: 1.2, crouch: 0.1 },
  // Jogging, the sword low and ready, the bow at his side; sprinting, both arms pumping, the sword turned back.
  carry: { rx: -0.35, rz: -0.15, rf: -0.6, hx: 0.9, lx: 0.2, lz: 0.12, lf: -0.3 },
  sprint: { rx: -0.25, rz: -0.1, rf: -1.5, hx: 2.6, lx: -0.25, lz: 0.08, lf: -1.5 }, pump: [0.65, 0.6], gait: { cycle: 2.7, lift: 0.36, lean: 0.21 },
  // Sprinting, the sword sheathed at the left hip and the bow slung across his back.
  stow: { R: [0.16, 0.96, 0.05, 1.05, 0, 0.12], L: [0.02, 1.2, -0.21, 0, 0, -0.45] },
  cuts: cuts(GUARD),
  charge: () => DRAW,
  heavy: { coil: DRAW, strike: { ...DRAW, lean: -0.03, lunge: -0.05, crouch: 0.05 }, trail: false },
};
const XGUARD = { ...GUARD, lx: -0.5, lf: -0.5, ox: -1.3 };
const XBOW: MoveSet = {
  ...BOW, guard: XGUARD, block: { ...XGUARD, rx: -1.4, ry: 0.4, rf: -1.3, hx: 1.2, crouch: 0.1 }, cuts: cuts(XGUARD),
  // Jogging, the crossbow forward at the hip; sprinting, hugged across the chest, the sword arm driving.
  carry: { ...BOW.carry, lx: -0.3, lf: -0.6, ox: -1.2 },
  sprint: { rx: -0.25, rz: -0.1, rf: -1.5, hx: 2.6, lx: -0.7, lz: -0.1, lf: -1.6, ox: -0.2 }, pump: [0.65, 0.12],
  // Sprinting, the sword at the left hip and the crossbow slung on his back.
  stow: { R: [0.16, 0.96, 0.05, 1.05, 0, 0.12], L: [0.0, 1.22, -0.21, 0, 0, 2.6] },
  charge: () => AIM,
  heavy: { coil: AIM, strike: { ...AIM, lx: -1.75, lf: -0.5, lean: -0.05, lunge: -0.06 }, trail: false },
};

const W = new THREE.Vector3(), V = new THREE.Vector3(), Z = new THREE.Vector3(0, 0, 1), Q = new THREE.Quaternion();

/** The string's three points, in the bow's own space: the two nocks and the draw point between. */
function string(f: RangerFig, draw: THREE.Vector3): void {
  const pos = f.string.geometry.getAttribute('position') as THREE.BufferAttribute;
  pos.setXYZ(0, f.nockTop.position.x, f.nockTop.position.y, f.nockTop.position.z);
  pos.setXYZ(1, draw.x, draw.y, draw.z);
  pos.setXYZ(2, f.nockBottom.position.x, f.nockBottom.position.y, f.nockBottom.position.z);
  pos.needsUpdate = true;
}

export function poseRanger(fig: RangerFig, h: Hero, now: number, walked: number): void {
  const f = fig, xbow = f.bow === 'crossbow', shooting = h.act === 'charge' || (h.act === 'attack' && h.heavy);
  poseRig(f, h, now, walked, xbow ? XBOW : BOW);
  f.held.visible &&= !shooting && !(xbow && h.xbowEmpty);
  f.arrow.visible = false;
  if (f.bolt) f.bolt.visible = !h.xbowEmpty && !(h.act === 'attack' && h.heavy);
  const n = f.nockTop.position, rest = V.set(0, 0, (n.z + f.nockBottom.position.z) / 2);
  f.root.updateMatrixWorld(true);
  const bow = f.string.parent!;
  if (xbow) {
    string(f, rest.set(0, h.xbowEmpty ? -0.4 : -0.14, 0.02));
    // Aiming or loosing, the right hand on the tiller behind his left; empty, it turns the crank.
    if (shooting) reach(f.aR, f.foreR, bow.localToWorld(W.set(0, 0.12, 0.02)), -1);
    else if (h.xbowEmpty && h.act === 'idle') reach(f.aR, f.foreR, bow.localToWorld(W.set(0.07 * Math.cos(now * 9), 0.1, 0.07 * Math.sin(now * 9))), -1);
    return;
  }
  if (!shooting) return void string(f, rest);
  // How far drawn: the hold's time over the kit's draw; let go, the string snaps back and the hand flies on past the ear.
  const full = WEAPONS[h.weapon].draw ?? 1, k = h.act === 'charge' ? Math.min(1, h.actT / full) : 0;
  const nock = W.set(0, 0, rest.z - 0.12 - 0.5 * k);
  string(f, nock);
  const at = bow.localToWorld(nock.clone());
  if (h.act === 'charge') {
    reach(f.aR, f.foreR, at, -1);
    // The arrow on the string, its point past the bow hand.
    f.arrow.visible = true;
    f.root.worldToLocal(f.arrow.position.copy(at));
    const tip = f.root.worldToLocal(bow.localToWorld(V.set(0, 0, 0.4)));
    Q.setFromUnitVectors(Z, tip.sub(f.arrow.position).normalize());
    f.arrow.quaternion.copy(Q);
  } else reach(f.aR, f.foreR, bow.localToWorld(W.set(-0.15, 0.05, rest.z - 0.95)), -1);
}
