/**
 * The chain the Cleric's censer or his flail's ball hangs on: points on a string that never stretches, a heavy thing at the end. It keeps its
 * place in the world while he moves, so it hangs, lags behind the hand and wraps round him because of what he does. A blow can throw
 * the thing outward (`fling`: a direction, its length how hard), and the links follow it in a curve. Drawing only.
 */
import * as THREE from 'three';
import type { Hung } from './clericarms';
import { V, aim, clamp } from './kit';

const GRAVITY = 23, STEP = 1 / 120, ROUNDS = 8, FASTEST = 34, FREE = 8, PULL = 62;
const going = V(), d = V(), t = V(), q = V(), at = V(), front = V(), inv = new THREE.Matrix4();
type Bones = Record<string, THREE.Bone>;

export class Chain {
  /** The hand's end first, the middle of the thing on it last. */
  readonly p: THREE.Vector3[] = [];
  private v: THREE.Vector3[] = [];
  private was: THREE.Vector3[] = [];
  private from = V();
  private on = false;
  readonly long: number;
  constructor(readonly s: Hung) {
    for (let i = 0; i <= s.links + 1; i++) this.p.push(V()), this.v.push(V()), this.was.push(V());
    this.long = s.links * s.link + s.drop;
  }
  private len = (i: number): number => (i > this.s.links ? this.s.drop : this.s.link);
  /** Hung straight down from `pin`, still. */
  reset(pin: THREE.Vector3): void {
    let y = 0;
    this.p.forEach((p, i) => { y -= i ? this.len(i) : 0; p.copy(pin), (p.y += y), this.v[i].set(0, 0, 0); });
    this.from.copy(pin), (this.on = true);
  }
  /** He is not where he was, by more than a step (another place, a while off the screen). */
  lose(): void { this.on = false; }
  /** He has moved by (dx, dy, dz) and turned by `a`, in his own space: the points stay where they were in the world. */
  carry(dx: number, dy: number, dz: number, a: number): void {
    const c = Math.cos(a), s = Math.sin(a);
    for (const p of [...this.p, this.from]) { const x = p.x - dx, z = p.z - dz; p.set(x * c - z * s, p.y - dy, x * s + z * c); }
    for (const v of this.v) v.set(v.x * c - v.z * s, v.y, v.x * s + v.z * c);
  }
  /** On by `dt`, its end now held at `pin`; `fling` what throws the thing at the end; `g` his bones, which it does not pass through; `floor` the ground. */
  step(dt: number, pin: THREE.Vector3, fling: THREE.Vector3, g: Bones, floor: number): void {
    if (!this.on || dt > 0.25) return this.reset(pin);
    if (!(dt > 0)) return;
    const { p, v, was, s } = this, n = Math.min(12, Math.max(1, Math.ceil(dt / STEP - 1e-6))), h = dt / n, last = p.length - 1, hard = Math.min(1, fling.length()), most = FREE + (FASTEST - FREE) * Math.min(1, hard * 2.5);
    // (The air drags at it; and it settles under the hand that carries it, not under where the hand was.)
    going.copy(pin).sub(this.from).divideScalar(dt).multiplyScalar(1 - Math.exp(-h * 3));
    for (let k = 1; k <= n; k++) {
      p[0].lerpVectors(this.from, pin, k / n);
      for (let i = 1; i <= last; i++) {
        v[i].y -= GRAVITY * h;
        was[i].copy(p[i]), p[i].addScaledVector(v[i], h);
      }
      // (Thrown: the end is drawn toward where the blow throws it, and gets there late.)
      if (hard > 0.02) p[last].lerp(t.copy(p[0]).addScaledVector(fling, this.long / Math.max(1e-3, fling.length())), 1 - Math.exp(-h * PULL * hard));
      for (let it = 0; it < ROUNDS; it++) {
        for (let i = 1; i <= last; i++) {
          const l = this.len(i), a = p[i - 1], b = p[i], r = d.copy(b).sub(a).length() || 1e-4, wa = i === 1 ? 0 : 1, wb = i >= last - 1 ? 1 / s.heavy : 1, off = (r - l) / r / (wa + wb);
          a.addScaledVector(d, off * wa), b.addScaledVector(d, -off * wb);
        }
        for (let i = 1; i <= last; i++) this.clear(p[i], i === last ? s.round : 0.02, g, floor);
      }
      // (And never a gap between two links, however hard it is swung.)
      for (let i = 1; i <= last; i++) p[i].addScaledVector(d.copy(p[i]).sub(p[i - 1]), this.len(i) / (d.length() || 1e-4) - 1);
      const drag = Math.exp(-h * 4.2);
      for (let i = 1; i <= last; i++) v[i].copy(p[i]).sub(was[i]).divideScalar(h).multiplyScalar(drag).add(going).clampLength(0, most);
    }
    this.from.copy(pin);
  }
  /** `v` pushed out of him: his trunk, his head, the skirts of his vestment, the floor. */
  private clear(v: THREE.Vector3, r: number, g: Bones, floor: number): void {
    inv.copy(g.ch.matrix).invert(), q.copy(v).applyMatrix4(inv);
    if (q.y > -0.12 && q.y < 0.5) {
      const wide = (q.y > 0.4 ? 0.15 : 0.22) + r, l = Math.hypot(q.x, q.z * 1.2);
      if (l < wide) { const k = l > 1e-3 ? wide / l : 1; if (l > 1e-3) (q.x *= k), (q.z *= k); else q.z = -wide; v.copy(q).applyMatrix4(g.ch.matrix); }
    }
    at.set(0, 0.13, 0).applyMatrix4(g.hd.matrix);
    const l = d.copy(v).sub(at).length(), k = 0.15 + r;
    if (l < k && l > 1e-3) v.copy(at).addScaledVector(d, k / l);
    inv.copy(g.pel.matrix).invert(), q.copy(v).applyMatrix4(inv);
    if (q.y < 0.1 && q.y > -0.6) {
      const wide = 0.18 + 0.08 * clamp((0.1 - q.y) / 0.6) + r, m = Math.hypot(q.x, q.z);
      if (m < wide && m > 1e-3) (q.x *= wide / m), (q.z *= wide / m), v.copy(q).applyMatrix4(g.pel.matrix);
    }
    if (v.y < floor + r) v.y = floor + r;
  }

  /** Each link's bone laid along it, a quarter turned from the last by its shape; the thing at the end hung in line. */
  lay(g: Bones): void {
    const { p, s } = this;
    front.set(0.3, 0.1, 1).normalize();
    for (let i = 0; i < s.links; i++) aim(g['l' + (i + 1)], p[i], p[i + 1], i % 2 ? t.crossVectors(front, d.copy(p[i + 1]).sub(p[i])) : front), g['l' + (i + 1)].updateMatrix();
    aim(g.bo, p[s.links], p[s.links + 1], front), g.bo.position.copy(p[s.links + 1]), g.bo.updateMatrix();
  }
}
