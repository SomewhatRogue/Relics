/** What a crisp hero lets go of as he goes down: where the Warrior's weapon and shield, the Rogue's left blade and his pipe lie by him, and how they get there from his hands. */
import * as THREE from 'three';
import { V, aim, clamp } from './kit';
import type { KnightKit } from './knightarms';

interface Lies { at: THREE.Vector3; q: THREE.Quaternion }
const o = new THREE.Object3D(), Q = new THREE.Quaternion(), TOP = V(0, 1, 0);
/** Lying flat: the grip at `at`, its point toward `way`. `face`: its broad side is the way it faces (the Rogue's), not across it (the Warrior's). */
function flat(at: [number, number, number], way: [number, number], face = false): Lies {
  const a = V(...at), d = V(way[0], 0, way[1]).normalize();
  aim(o, a, a.clone().add(d), face ? TOP : V(-d.z, 0, d.x));
  return { at: a, q: o.quaternion.clone() };
}
/** (On the side of his back, the length of him: seen from behind, the blade lies in front of him.) */
export const WEAPON_LIES: Record<KnightKit, Lies> = { sword: flat([-0.62, 0.06, -0.5], [0.96, -0.2]), greatsword: flat([-0.8, 0.06, -0.5], [0.98, -0.16]), spear: flat([-0.5, 0.06, -0.52], [0.98, -0.12]) };
export const KNIFE_LIES = flat([-0.3, 0.035, -0.46], [0.94, -0.3], true), PIPE_LIES = flat([-0.5, 0.04, -0.44], [0.96, -0.2], true);
/** Fallen on its back past him, propped on its rim: the field shows over him from either side. */
export const SHIELD_LIES: Lies = (() => {
  const n = V(0.1, 0.86, -0.5).normalize(), y = V(-0.9, 0.1, 0.1).addScaledVector(n, 0.9 * n.x - 0.1 * n.y - 0.1 * n.z).normalize(), x = V().crossVectors(y, n);
  return { at: V(0.18, 0.2, 0.5), q: new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, n)) };
})();

/** `b`, in his hand this frame, `k` of the way to where it lies: up a little and over as it goes. */
export function letGo(b: THREE.Bone, to: Lies, k: number): void {
  const u = clamp(k);
  if (u <= 0) return;
  b.position.lerp(to.at, u), b.quaternion.slerp(to.q, u);
  if (u < 1) b.position.addScaledVector(TOP, Math.sin(Math.PI * u) * 0.28), b.quaternion.multiply(Q.setFromAxisAngle(o.up, 2.2 * u * (1 - u)));
}
