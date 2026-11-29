/**
 * One arm reaching for a point (route 1): shoulder and elbow solved so the hand lands on it, the elbow kept down and
 * out. For a second hand on a two-handed haft (the Mage's staff, the Ranger's bows), where the pose engine poses one
 * arm and this puts the other where the weapon is. Arm segments are the rig's: 0.3 shoulder to elbow, 0.3 elbow to hand.
 */
import * as THREE from 'three';

const U = 0.3, F = 0.3, T = new THREE.Vector3(), D = new THREE.Vector3(), X = new THREE.Vector3(), Z = new THREE.Vector3();
const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), R = new THREE.Quaternion(), AX = new THREE.Vector3(1, 0, 0);

/** Put `arm`'s hand (its forearm `fore`, the hand at -0.3 down it) on `at` (world), elbow bending toward `out` (body x sign). */
export function reach(arm: THREE.Object3D, fore: THREE.Object3D, at: THREE.Vector3, out: number): void {
  const body = arm.parent!;
  body.updateMatrixWorld(true);
  body.worldToLocal(T.copy(at)).sub(arm.position);
  const d = Math.min(U + F - 1e-3, Math.max(0.05, T.length()));
  D.copy(T).normalize();
  // The arm's own frame: y back up the arm (it hangs down its -y), z the side the forearm folds to (forward and in),
  // so the elbow sticks out behind and to the side.
  const y = D.clone().negate();
  Z.set(-out * 0.6, -0.3, 1).addScaledVector(y, -new THREE.Vector3(-out * 0.6, -0.3, 1).dot(y)).normalize();
  X.crossVectors(y, Z).normalize();
  M.makeBasis(X, y, Z);
  Q.setFromRotationMatrix(M);
  // Law of cosines: the upper arm tilted back off the line by a1; the forearm folded forward by the elbow's bend.
  const a1 = Math.acos(Math.min(1, (U * U + d * d - F * F) / (2 * U * d)));
  const elbow = Math.acos(Math.max(-1, Math.min(1, (U * U + F * F - d * d) / (2 * U * F))));
  R.setFromAxisAngle(AX, a1);
  arm.quaternion.copy(Q.multiply(R));
  fore.rotation.set(-(Math.PI - elbow), 0, 0);
}
