/** The crisp hound in a pose (houndkeys.ts): houndshape.ts's bones put where the pose has them, each leg solved from its paw up, the loins and the neck laid between what they join, the tail in a curve. */
import * as THREE from 'three';
import type { HoundLook } from '../../../shared/houndlook';
import { buildOf, type Build } from '../hound3dr1';
import { CrispBody } from './body';
import type { HP } from './houndkeys';
import { houndPaints } from './houndpaint';
import { L, houndShape } from './houndshape';
import { V, aim, joint, lerp } from './kit';
import { TAG } from './paint';

const mid = V(), a = V(), b = V(), c = V(), d = V(), pole = V(), fwd = V(), front = V();
const trunk = new THREE.Quaternion(), eu = new THREE.Euler();
const turn = (q: THREE.Quaternion, x: number, y: number, z: number): THREE.Quaternion => q.setFromEuler(eu.set(x, y, z, 'YXZ'));
/** The ribs' and the haunch's middles from the back's; the withers' joint; how high the back stands on a full leg. */
const RIBS = 0.17, HAUNCH = -0.23, HIGH = 0.6;

export class CrispHound extends CrispBody {
  readonly build: Build;
  constructor(look?: HoundLook) {
    super(houndShape(look), houndPaints(look), TAG.foe);
    this.build = buildOf(look?.breed ?? 'wolfhound');
  }
  /** (A hero's pose says nothing to a hound.) */
  pose(): void {}
  blade(): void {}

  /** Put it in pose `p`; `stick`: one across its jaws. */
  set(p: HP, stick = false): void {
    const g = this.g, o = this.build, k = o.leg, long = o.body;
    // (A short leg stands it lower; lying down, no lower than it lies.)
    mid.set(p.at[2], p.at[0] - (1 - k) * 0.5 * Math.min(1, Math.max(0, (p.at[0] - 0.2) / (HIGH - 0.2))), p.at[1]);
    turn(trunk, p.turn[0], p.turn[1], p.turn[2]);
    turn(g.ch.quaternion, p.turn[0] + p.bend[0] * 0.7, p.turn[1] + p.bend[1], p.turn[2] + p.bend[2] * 0.5);
    turn(g.pel.quaternion, p.turn[0] - p.bend[0], p.turn[1] - p.bend[1], p.turn[2] - p.bend[2] * 0.5);
    g.ch.position.set(0, 0, RIBS * long).applyQuaternion(trunk).add(mid), g.pel.position.set(0, 0, HAUNCH * long).applyQuaternion(trunk).add(mid);
    // (Humped, the middle stands over both ends: they are let down from it.)
    (g.ch.position.y -= Math.max(0, p.bend[0]) * 0.05), (g.pel.position.y -= Math.max(0, p.bend[0]) * 0.09);
    g.ch.updateMatrix(), g.pel.updateMatrix();
    // The loins, from the back of the ribs to the front of the haunch, belly side down.
    a.set(0, 0.012, -0.13).applyMatrix4(g.ch.matrix), b.set(0, 0.004, 0.03).applyMatrix4(g.pel.matrix), front.set(0, -1, 0).applyQuaternion(trunk);
    aim(g.lo, a, b, front), g.lo.scale.set(1, a.distanceTo(b) / 0.24, 1);

    // Neck and head.
    a.set(0, 0.055, 0.17).applyMatrix4(g.ch.matrix);
    const up = p.neck[0], way = p.neck[1] + p.turn[1] + p.bend[1];
    b.set(Math.cos(up) * Math.sin(way), Math.sin(up), Math.cos(up) * Math.cos(way)).multiplyScalar(L.neck);
    // (Rolled over, its neck goes over with it.)
    if (Math.abs(p.turn[2]) > 1) b.y = Math.min(b.y, 0.02);
    b.add(a);
    front.set(0, -1, 0).applyQuaternion(trunk), aim(g.nk, a, b, Math.abs(Math.sin(up)) > 0.9 ? front.set(0, 0, 1) : front);
    g.hd.position.copy(b).add(c.set(0, 0.018, 0.03).applyQuaternion(turn(g.hd.quaternion, p.head[0], p.head[1] + p.turn[1] + p.bend[1], p.head[2])));
    g.hd.updateMatrix();
    const open = p.jaw[0] * 0.62;
    g.jw.position.set(0, -0.034, 0.045).applyMatrix4(g.hd.matrix), g.jw.quaternion.copy(g.hd.quaternion).multiply(turn(q, open, 0, 0));
    for (const [e, x] of [[g.eR, -1], [g.eL, 1]] as const) e.position.set(x * 0.044 * o.narrow, 0.04, -0.018).applyMatrix4(g.hd.matrix), e.quaternion.copy(g.hd.quaternion).multiply(turn(q, o.ear === 'drop' ? p.jaw[1] * 0.35 : -p.jaw[1] * 0.45, 0, o.ear === 'drop' ? x * p.jaw[1] * 0.3 : 0));
    g.st.position.set(0, -0.034, 0.05 + 0.1 * o.muzzle).applyMatrix4(g.hd.matrix), g.st.quaternion.copy(g.hd.quaternion), g.st.scale.setScalar(stick ? 1 : 0.001);

    this.fore('L', p.fl, 1), this.fore('R', p.fr, -1), this.hind('L', p.hl, 1), this.hind('R', p.hr, -1);

    // The tail, each length of it bent on from the last.
    a.set(0, 0.03, -0.19).applyMatrix4(g.pel.matrix);
    const back = Math.PI + p.turn[1] - p.bend[1], l = L.tail * (o.tail.len / 0.36);
    let t = p.tail[0] - p.turn[0] * 0.5, sw = p.tail[2] * 0.6;
    for (const n of ['t1', 't2', 't3'] as const) {
      b.set(Math.sin(t) * Math.sin(back - sw), -Math.cos(t), Math.sin(t) * Math.cos(back - sw)).multiplyScalar(l).add(a);
      if (b.y < 0.03) b.y = 0.03;
      aim(g[n], a, b, c.set(0, 1, 0.01)), a.copy(b), (t += p.tail[1]), (sw += p.tail[2] * 0.5);
    }
    for (const x of Object.values(g)) x.updateMatrix();
  }

  /** A foreleg: the shoulder to the paw, the elbow back. */
  private fore(s: 'R' | 'L', f: number[], x: number): void {
    const g = this.g, k = this.build.leg;
    a.set(x * 0.07, -0.05, 0.125).applyMatrix4(g.ch.matrix), this.paw(g['F' + s + 3], f, b);
    joint(a, b, L.arm * k, L.fore * k, pole.set(x * 0.25, 0.05, -1).applyQuaternion(trunk), c);
    fwd.set(0, 0.15, 1).applyQuaternion(trunk);
    aim(g['F' + s + 1], a, c, fwd), aim(g['F' + s + 2], c, b, fwd), g['F' + s + 3].position.copy(b);
  }
  /** A hind leg: the hip to the hock, the stifle forward; the hock down to the paw. */
  private hind(s: 'R' | 'L', f: number[], x: number): void {
    const g = this.g, k = this.build.leg;
    a.set(x * 0.058, -0.012, -0.045).applyMatrix4(g.pel.matrix), this.paw(g['H' + s + 4], f, b);
    // (The hock stands up and back from the paw, further over as the heel lifts; folded under it, it lies along the ground.)
    const low = Math.max(0, 1 - a.y / 0.34), lean = lerp(0.28 + f[3] * 0.8, 1.45, low * (1 - Math.min(1, f[1] * 6)));
    d.set(0, Math.cos(lean), -Math.sin(lean)).multiplyScalar(L.hock * k);
    if (Math.abs(trunk.z) > 0.7) d.set(0, -0.06, -0.13);
    d.add(b);
    joint(a, d, L.thigh * k, L.shin * k, pole.set(x * lerp(0.15, 0.9, low), lerp(0.35, -0.1, low), 1).applyQuaternion(trunk), c);
    fwd.set(0, 0.2, 1).applyQuaternion(trunk);
    aim(g['H' + s + 1], a, c, fwd), aim(g['H' + s + 2], c, d, fwd), aim(g['H' + s + 3], d, b, fwd), g['H' + s + 4].position.copy(b);
  }
  /** The paw's own turn, and its joint into `out`. */
  private paw(o: THREE.Bone, f: number[], out: THREE.Vector3): void {
    turn(o.quaternion, f[3], 0, 0);
    out.set(f[0], f[1] + L.paw + Math.max(0, Math.sin(Math.min(1.5, f[3]))) * 0.045, f[2]);
  }
}
const q = new THREE.Quaternion();
