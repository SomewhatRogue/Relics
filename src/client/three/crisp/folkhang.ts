/**
 * How a townsperson's cloth hangs (folkkit.ts `share`): eight bones for a skirt, four at the hips that go with the thighs and four at the
 * knee that go with the shins or hang, so it drapes over a lap, opens to a stride and follows a lifted heel; one for a cloak, plumb from the
 * shoulders and clear of the legs; one for a plait. One spring a person makes all of it late: no cloth sums, no second mesh.
 */
import * as THREE from 'three';
import { V, clamp } from './kit';

type Bones = Record<string, THREE.Bone>;
const X = V(1, 0, 0), V0 = V(0, 1, 0), Z = V(0, 0, 1), q = new THREE.Quaternion(), qz = new THREE.Quaternion(), inv = new THREE.Quaternion(), p = V(), k = V(), h = V();
/** Where the skirt turns at the hips, and its ring at the knee: how far out before, behind and at the sides. */
const HIP = 0.03, KNEE = -0.42, RING = { F: [0, 0.19], B: [0, -0.19], R: [-0.2, 0], L: [0.2, 0] } as const;
/** How stiff the spring is and how soon it stills; how far a pace drags the cloth; the most it swings. */
const SPRING = { k: 58, d: 8.5, drag: 0.34, most: 0.5 };

export class Hang {
  /** The swing now, back and forth and side to side, and how fast. */
  private s = [0, 0];
  private v = [0, 0];
  constructor(private g: Bones) {}
  still(): void { this.s = [0, 0], this.v = [0, 0]; }

  /** `ahead`, `aside` how fast he goes (his units a second), `turn` how fast he turns, `t` the clock, `seed` his own. */
  step(dt: number, ahead: number, aside: number, turn: number, t: number, seed: number): void {
    const air = Math.sin(t * 1.3 + seed) * Math.sin(t * 0.47 + seed * 2) * 0.035, to = [-ahead * SPRING.drag + air, -aside * SPRING.drag + clamp(turn * 0.05, -0.2, 0.2) + air * 0.6];
    for (let n = Math.max(1, Math.ceil(dt / 0.034)), h = Math.min(dt, 0.2) / n; n > 0; n--) for (const i of [0, 1]) this.v[i] += ((to[i] - this.s[i]) * SPRING.k - this.v[i] * SPRING.d) * h, (this.s[i] = clamp(this.s[i] + this.v[i] * h, -SPRING.most, SPRING.most));
  }

  /** Once the legs stand: `lie` he is laid out, and nothing hangs. */
  set(lie: boolean): void {
    const g = this.g;
    if (g.uF) this.skirt(lie);
    if (g.ck) this.cloak(lie);
    if (g.tl) this.plait(lie);
  }

  private skirt(lie: boolean): void {
    const g = this.g, pel = g.pel, leg = (s: 'R' | 'L') => {
      inv.copy(pel.quaternion).invert();
      h.copy(g['th' + s].position), k.copy(g['sn' + s].position), p.copy(k).sub(h).applyQuaternion(inv);
      const pitch = Math.atan2(p.z, Math.max(0.05, -p.y)), roll = Math.atan2(p.x, Math.max(0.2, -p.y));
      p.copy(g['ft' + s].position).sub(k);
      return { pitch, roll, shin: Math.atan2(p.z, Math.max(0.12, -p.y)) };
    }, R = leg('R'), L = leg('L'), far = Math.max(R.pitch, L.pitch), near = Math.min(R.pitch, L.pitch), [sz, sx] = lie ? [0, 0] : this.s;
    // (The cloth stands off the legs a little: they take up the slack before they move it.)
    const up = { F: [Math.max(0, far - 0.16), (R.roll + L.roll) / 2], B: [near > 0.12 ? near - 0.12 : Math.min(0, near + 0.14), (R.roll + L.roll) / 2], R: [R.pitch * 0.8, Math.min(0, R.roll + 0.06)], L: [L.pitch * 0.8, Math.max(0, L.roll - 0.06)] };
    const low = { F: Math.max(R.shin, L.shin, 0) * 0.9, B: clamp(Math.min(R.shin, L.shin) + 0.12, -0.75, 0), R: R.shin * 0.55, L: L.shin * 0.55 };
    for (const d of ['F', 'B', 'R', 'L'] as const) {
      const u = g['u' + d], l = g['l' + d], [x, z] = RING[d], [pitch, roll] = up[d];
      q.setFromAxisAngle(X, -pitch - sz * 0.35).premultiply(qz.setFromAxisAngle(Z, roll + sx * 0.35));
      this.turn(u, pel.position, pel.quaternion, q, p.set(0, HIP, 0));
      // From the knee: the way the shin goes, or straight down, whatever the hips are doing.
      k.set(x, KNEE, z).applyQuaternion(u.quaternion).add(u.position);
      if (lie) l.quaternion.copy(u.quaternion);
      else l.quaternion.setFromAxisAngle(X, -low[d] - sz).premultiply(qz.setFromAxisAngle(Z, sx + (d === 'R' || d === 'L' ? up[d][1] * 0.5 : 0))).multiply(q.setFromAxisAngle(V0, this.yaw(pel)));
      l.position.copy(k).sub(p.set(x, KNEE, z).applyQuaternion(l.quaternion));
    }
  }
  private yaw(o: THREE.Bone): number { return p.set(0, 0, 1).applyQuaternion(o.quaternion), Math.atan2(p.x, p.z); }
  /** `b` made to carry what is sculpted in the space of a bone at `at` turned `by`, turned a further `more` about the point `o` of it. */
  private turn(b: THREE.Bone, at: THREE.Vector3, by: THREE.Quaternion, more: THREE.Quaternion, o: THREE.Vector3): void {
    b.quaternion.copy(by).multiply(more), b.position.copy(o).applyQuaternion(more).negate().add(o).applyQuaternion(by).add(at);
  }

  private cloak(lie: boolean): void {
    const { ck, ch, pel, snR, snL, ftR, ftL } = this.g, o = h.set(0, 0.36, -0.06);
    if (lie) return void (ck.position.copy(ch.position), ck.quaternion.copy(ch.quaternion));
    const from = k.copy(o).applyQuaternion(ch.quaternion).add(ch.position), yaw = this.yaw(ch), fx = Math.sin(yaw), fz = Math.cos(yaw);
    // Plumb, but never through what is behind him: his seat, a knee, a heel.
    let out = 0.04;
    for (const [b, r] of [[pel, 0.17], [snR, 0.08], [snL, 0.08], [ftR, 0.1], [ftL, 0.1]] as const) { const d = p.copy(b.position).sub(from), back = -(d.x * fx + d.z * fz); if (d.y < -0.15) out = Math.max(out, Math.atan2(back + r - 0.13, -d.y)); }
    ck.quaternion.setFromAxisAngle(V0, yaw).multiply(q.setFromAxisAngle(X, Math.min(1.1, out + Math.max(-0.02, -this.s[0] * 0.5)))).multiply(qz.setFromAxisAngle(Z, this.s[1] * 0.7));
    ck.position.copy(from).sub(p.copy(o).applyQuaternion(ck.quaternion));
  }

  private plait(lie: boolean): void {
    const { tl, hd, ch } = this.g, yaw = this.yaw(hd), d = this.yaw(ch);
    tl.position.set(0, 0.06, -0.125).applyQuaternion(hd.quaternion).add(hd.position);
    if (lie) return void tl.quaternion.copy(hd.quaternion);
    // (It lies on her back: leant forward, it hangs down past her.)
    tl.quaternion.setFromAxisAngle(V0, (yaw + d) / 2).multiply(q.setFromAxisAngle(X, 0.16 + Math.max(0, -this.s[0]) * 0.9 + Math.abs(this.v[0]) * 0.02)).multiply(qz.setFromAxisAngle(Z, this.s[1] * 1.5));
  }
}
