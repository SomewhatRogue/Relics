/**
 * What on the Mage follows late: the hat over his head, his beard, his sleeves. One soft spring, pulled by how his head goes
 * through the world: leaning back as he sets off, over and back again as he stops or turns. `o` is which way, and how far
 * (radians, about), a light thing is left behind, in the figure's own space.
 */
import * as THREE from 'three';
import { V } from './kit';

const STEP = 1 / 60, STIFF = 95, SOFT = 9.5, PULL = 11, MOST = 0.85, FAST = 7;
const v = V(), p = V();
export class Sway {
  readonly o = V();
  private v = V();
  private at = V();
  private on = false;
  private left = 0;
  /** Its owner's head is at (x, y, z), in his own units, and he faces `a`. */
  step(x: number, y: number, z: number, a: number, dt: number): void {
    p.set(x, y, z);
    if (!this.on || dt > 0.25) return this.rest(), void (this.at.copy(p), (this.on = true));
    if (!(dt > 0)) return;
    v.copy(p).sub(this.at).divideScalar(dt).clampLength(0, FAST), this.at.copy(p);
    const c = Math.cos(a), s = Math.sin(a);
    v.set(v.x * c - v.z * s, v.y, v.x * s + v.z * c);
    for (this.left += dt; this.left > STEP / 2; this.left -= STEP) {
      this.v.addScaledVector(this.o, -STIFF * STEP).addScaledVector(v, -PULL * STEP).multiplyScalar(1 - SOFT * STEP);
      this.o.addScaledVector(this.v, STEP).clampLength(0, MOST);
    }
  }
  rest(): void { this.o.set(0, 0, 0), this.v.set(0, 0, 0), (this.left = 0); }
  /** A thing standing up on him tipped by `k` of it, into `q`. */
  tip(k: number, q: THREE.Quaternion): THREE.Quaternion {
    const l = Math.hypot(this.o.x, this.o.z);
    return l < 1e-4 ? q.identity() : q.setFromAxisAngle(v.set(this.o.z / l, 0, -this.o.x / l), l * k);
  }
}
