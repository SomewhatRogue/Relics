/** The hat, the beard and the bells of the sleeves, hung on the crisp Mage each frame by how far they lag behind him (magesway.ts); and the hat fallen off, lying by him. */
import * as THREE from 'three';
import { V, aim, clamp, lerp } from './kit';
import { HAT, STRANDS } from './magehat';
import { Sway } from './magesway';

type Bones = Record<string, THREE.Bone>;
const UP = V(0, 1, 0), turn = (x: number, y: number, z: number) => new THREE.Quaternion().setFromEuler(new THREE.Euler(x, y, z));
/** How the hat sits, and how each fold of the cone leans on the one under it: back, and over to his left. */
const SIT = turn(-0.1, 0, 0.02), FOLD1 = turn(-0.16, 0, -0.24), FOLD2 = turn(-0.3, 0, -0.62);
/** Fallen: where it lies, against the figure, and how it is tipped. */
const LIES = V(-1.12, 0.05, 0.36), TIPPED = turn(0.24, 0.9, -0.12);
const a = V(), b = V(), c = V(), d = V(), n = V(), q = new THREE.Quaternion(), q1 = new THREE.Quaternion(), s1 = new THREE.Quaternion();

export class MageHat {
  readonly sway = new Sway();
  constructor(private readonly g: Bones, private readonly look: number, private readonly gear: { hat: number }) {}

  pose(): void {
    const { g, sway } = this, off = clamp(this.gear.hat);
    // The hat on his head, each part tipped by more of the lag than the one under it.
    a.set(0, HAT.y, HAT.z).applyMatrix4(g.hd.matrix), q.copy(g.hd.quaternion).multiply(SIT);
    if (off > 0) {
      // (Off: over in an arc, turning, to lie on its brim.)
      a.lerp(LIES, off), (a.y += Math.sin(Math.PI * off) * 0.3), q.slerp(TIPPED, off);
      if (off < 1) q.multiply(q1.setFromAxisAngle(UP, off * 4 * (1 - off)));
    }
    const k = 1 - off;
    g.ht.position.copy(a), g.ht.quaternion.copy(q).premultiply(sway.tip(0.12 * k, s1));
    g.br.position.copy(a), g.br.quaternion.copy(q).premultiply(sway.tip(0.26 * k, s1)), (g.br.position.y += clamp(sway.o.y, -0.4, 0.4) * 0.03 * k);
    this.fold(g.h1, g.ht, HAT.h1, FOLD1, 0.42 * k), this.fold(g.h2, g.h1, HAT.h2, FOLD2, 0.75 * k);
    this.strands();
  }
  private fold(o: THREE.Bone, on: THREE.Bone, y: number, rest: THREE.Quaternion, k: number): void {
    o.position.set(0, y, 0).applyQuaternion(on.quaternion).add(on.position);
    o.quaternion.copy(on.quaternion).multiply(rest).premultiply(this.sway.tip(k, s1));
  }

  /** The beard down his front, or the long hair down his back, kept off his body. */
  private strands(): void {
    const { g, look, sway } = this, back = look === 2, [l1, l2] = STRANDS[look], ch = g.ch, o = sway.o;
    a.set(0, back ? 0.05 : 0.025, back ? -0.095 : 0.082).applyMatrix4(g.hd.matrix);
    n.set(0, 0, back ? -1 : 1).applyQuaternion(ch.quaternion);
    for (const [bone, l, lag] of [[g.b1, l1, 0.5], [g.b2, l2, 0.9]] as const) {
      b.copy(a).add(d.set(o.x * lag, -1, o.z * lag).normalize().multiplyScalar(l));
      // (Out in front of his chest, or behind the mantle.)
      const at = c.copy(b).sub(ch.position).dot(n), near = back ? 0.2 : 0.175;
      if (at < near) b.addScaledVector(n, near - at);
      if (b.y < 0.05) b.y = 0.05;
      aim(bone, a, b, n), a.lerpVectors(a, b, Math.min(1, l / Math.max(1e-3, a.distanceTo(b))));
    }
  }

  /** The bell of a sleeve, from the elbow at `e` along the forearm `f`: its low side down, swinging; slipped back when the hand is up. */
  sleeve(o: THREE.Bone, e: THREE.Vector3, f: THREE.Vector3): void {
    const s = this.sway.o;
    d.set(s.x * 0.8, -1, s.z * 0.8 - 0.25).normalize();
    aim(o, e, c.copy(e).add(f).addScaledVector(d, 0.1), d);
    o.scale.set(1, lerp(1, 0.6, clamp(f.y * 1.2)), 1);
  }
}
