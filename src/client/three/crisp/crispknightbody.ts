/**
 * The crisp Warrior in a pose: the bones of crispknight.ts put where a plain pose (pose.ts) has them, elbows and knees
 * solved, the shoulder caps riding the arms; weapons in the hands (the greatsword in both) or put away (the sword at the
 * left hip, the spear and the shield on his back; the greatsword never is: Kyle, 2026-11-29); his cloak, tabard and plume.
 */
import * as THREE from 'three';
import { CrispBody } from './body';
import { Cloth, type ClothSpec } from './cloth';
import { FA, HIPX, KNIGHT_PAINTS, NKY, SHX, SHY, SN, TH, UA, knightShape, paintNo } from './crispknight';
import { ARMS, shieldBack, type KnightArms, type KnightKit } from './knightarms';
import { V, aim, joint, lerp } from './kit';
import { CLOAK, CRIMSON, type Ramp } from './paint';
import type { KP } from './pose';
import { SHIELD_LIES, WEAPON_LIES, letGo } from './letgo';
import { onGrip } from './twohand';

const S = V(), h = V(), e = V(), t = V(), n = V(), k = V(), pole = V(), fwd = V(), fore = V(), hip = V(), foot = V(), xx = V(), yy = V(), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), q2 = new THREE.Quaternion(), eu = new THREE.Euler(), X = V(1, 0, 0);
/** The right fist's middle and the weapon's line from it, and how far past the forearm's end a fist's middle is. */
const fist = V(), along = V(), HAND = 0.03;
/** Points down the left fist past the forearm's end, and how thick it is about them. */
const FIST = [-0.02, 0.05], FIST_ROUND = 0.078;
/** As fast as his cloak is ever carried through the air (his own units a second): the charge pulled it out into a plank. */
const MOST = 5.5;
const CLOAK_CUT = [0, -0.12, 0.05, -0.05, 0.09, -0.09, 0.03, 0.08, -0.07, 0.04, -0.13], TAB_CUT = [0, -0.07, 0.06, -0.03, -0.09];

export class CrispKnight extends CrispBody {
  private readonly arms: KnightArms;
  constructor(readonly kit: KnightKit = 'sword', paints: readonly Ramp[] = KNIGHT_PAINTS) {
    super(knightShape(kit, ARMS[kit].make), paints);
    this.arms = ARMS[kit];
    const g = this.g, off = V(), nrm = V();
    // (Kept `far` behind, or in front of, a bone's middle at height `y`.)
    const clear = (v: THREE.Vector3, b: THREE.Bone, y: number, s: number, far: number, push: number, tall = 9): void => {
      nrm.set(0, 0, s).applyQuaternion(b.quaternion), off.set(0, y, 0).applyQuaternion(b.quaternion).add(b.position);
      const at = (v.x - off.x) * nrm.x + (v.y - off.y) * nrm.y + (v.z - off.z) * nrm.z;
      if (at < far && Math.abs(v.y - off.y) < tall) v.addScaledVector(nrm, (far - at) * push);
    };
    const tab = (z: number, s: number): ClothSpec => ({
      cols: 5, rows: 7, paint: paintNo(CRIMSON), pleat: 0.014, drag: 0.93,
      pin: (i, o) => void o.set((i / 4 - 0.5) * 0.19, 0.075, z).applyMatrix4(g.pel.matrix), len: (i) => 0.62 + TAB_CUT[i], width: () => 0.2,
      out: (v) => {
        clear(v, g.pel, 0, s, 0.17, 0.7);
        for (const { position: kn } of [g.snL, g.snR]) { const dz = (v.z - kn.z) * s; if (Math.abs(v.x - kn.x) < 0.13 && Math.abs(v.y - kn.y) < 0.16 && dz < 0.12 && dz > -0.2) v.z += s * (0.12 - dz) * 0.5; }
      },
    });
    this.dress([
      new Cloth({
        cols: 11, rows: 10, paint: paintNo(CLOAK), pleat: 0.036, drag: 0.93,
        pin: (i, o) => { const u = i / 5 - 1; o.set(u * 0.29, 0.455 - u * u * 0.05, -0.14 + u * u * 0.08).applyMatrix4(g.ch.matrix); }, len: (i) => 1.06 + CLOAK_CUT[i], width: (j) => 0.6 + j * 0.5,
        out: (v) => { clear(v, g.ch, 0.2, -1, 0.2, 0.6, 0.5), clear(v, g.pel, -0.1, -1, 0.23, 0.6, 0.5); },
      }),
      new Cloth(tab(0.145, 1)), new Cloth(tab(-0.15, -1)),
      new Cloth({
        cols: 3, rows: 7, paint: paintNo(CRIMSON), pleat: 0.012, drag: 0.95,
        pin: (i, o) => void o.set((i - 1) * 0.035, 0.3, -0.24).applyMatrix4(g.hd.matrix), len: (i) => 0.4 - Math.abs(i - 1) * 0.08, width: () => 0.07,
        out: (v) => { off.set(0, 0, -0.02).applyQuaternion(g.hd.quaternion).add(g.hd.position); const d = v.distanceTo(off); if (d < 0.2) v.sub(off).multiplyScalar(0.2 / d).add(off); },
      }),
    ]);
  }

  /** The chest's place and turn in a pose, into `m4`. */
  private chest(p: KP): THREE.Matrix4 {
    q.setFromEuler(eu.set(p.pr[0], p.pr[1], p.pr[2], 'YXZ'));
    t.set(0, 0.1, 0).applyQuaternion(q).add(n.fromArray(p.pel));
    return m4.compose(t, q.setFromEuler(eu.set(p.ch[0], p.ch[1], p.ch[2], 'YXZ')), k.set(1, 1, 1));
  }
  /** One arm: the shoulder into S, the elbow into e, the hand (as far as it reaches) into h, the forearm's line into fore. The right first: the left may hold on to what is in it. */
  private arm(p: KP, chest: THREE.Matrix4, R: boolean): void {
    const grip = R ? undefined : this.arms.grip;
    S.set((R ? -1 : 1) * SHX, SHY, -0.005).applyMatrix4(chest);
    h.fromArray(R ? p.hR : p.hL);
    // (On the grip: the hand's middle is a little past where the forearm ends, so twice round finds it.)
    if (grip) {
      onGrip(fist, along, h, S, UA + FA + 0.02, grip[0], grip[1], k);
      pole.fromArray(p.eL), fore.copy(k).sub(S).normalize();
      for (let i = 0; i < 3; i++) h.copy(k).addScaledVector(fore, -HAND), joint(S, h, UA, FA, pole, e), fore.copy(h).sub(e).normalize();
      // (Let go of it: down, or with a friend's hand in his.)
      if (p.face[2] > 0) h.lerp(k.fromArray(p.hL), Math.min(1, p.face[2]));
    }
    pole.fromArray(R ? p.eR : p.eL);
    joint(S, h, UA, FA, pole, e);
    fore.copy(h).sub(e).normalize();
    if (R) fist.copy(h).addScaledVector(fore, HAND), along.fromArray(p.wR).normalize();
  }
  blade(p: KP, base: THREE.Vector3, tip: THREE.Vector3): void {
    this.arm(p, this.chest(p), true);
    base.copy(fist).addScaledVector(along, this.arms.base), tip.copy(fist).addScaledVector(along, this.arms.tip);
  }

  pose(p: KP, stowed = false, bare = false): void {
    const g = this.g;
    g.pel.position.fromArray(p.pel), g.pel.rotation.set(p.pr[0], p.pr[1], p.pr[2], 'YXZ'), g.pel.updateMatrix();
    g.ch.position.set(0, 0.1, 0).applyMatrix4(g.pel.matrix), g.ch.rotation.set(p.ch[0], p.ch[1], p.ch[2], 'YXZ'), g.ch.updateMatrix();
    g.hd.position.set(0, NKY, 0.015).applyMatrix4(g.ch.matrix), g.hd.rotation.set(p.hd[0], p.hd[1], p.hd[2], 'YXZ');
    for (const s of ['R', 'L'] as const) this.leg(p, s), this.side(p, s);
    g.sw.scale.setScalar(bare && !stowed ? 0.001 : 1);
    if (stowed) {
      // The sword sheathed at the left hip, the point down behind; the spear slung up across his back; the shield over the cloak.
      if (this.kit === 'spear') h.set(0.2, 0.0, -0.19).applyMatrix4(g.ch.matrix), t.set(-0.42, 0.9, 0.02).applyQuaternion(g.ch.quaternion).add(h), n.set(1, 0, 0).applyQuaternion(g.ch.quaternion);
      // (The greatsword goes there only while a goblin is over his head: borne.ts.)
      else if (this.kit === 'greatsword') h.set(-0.24, 0.5, -0.2).applyMatrix4(g.ch.matrix), t.set(0.42, -0.9, 0).applyQuaternion(g.ch.quaternion).add(h), n.set(1, 0, 0).applyQuaternion(g.ch.quaternion);
      else h.set(0.215, 0.12, 0.06).applyMatrix4(g.pel.matrix), t.set(0.12, -0.7, -0.7).applyQuaternion(g.pel.quaternion).add(h), n.set(1, 0, 0).applyQuaternion(g.pel.quaternion);
      aim(g.sw, h, t, n);
      g.sh.position.set(0, 0.2, -0.2).applyMatrix4(g.ch.matrix), g.sh.quaternion.copy(g.ch.quaternion).multiply(q.set(0, 1, 0, 0));
    }
    // (Fallen, they lie on the ground by him: knighthurt.ts.)
    else if (p.face[0] > 0 || p.face[1] > 0) letGo(g.sw, WEAPON_LIES[this.kit], p.face[0]), letGo(g.sh, SHIELD_LIES, p.face[1]);
    for (const o of Object.values(g)) o.updateMatrix();
  }
  blow(...o: Parameters<CrispBody['blow']>): void {
    const [x, y, z, , , dt] = o, s = this.root.scale.x, l = this.last, d = Math.hypot(x - l.x, y - l.y, z - l.z), most = MOST * s * dt;
    if (d > most && d < 1.5) (l.x = lerp(x, l.x, most / d)), (l.y = lerp(y, l.y, most / d)), (l.z = lerp(z, l.z, most / d));
    o[6] = Math.min(o[6], MOST);
    super.blow(...o);
  }
  private leg(p: KP, s: 'R' | 'L'): void {
    const g = this.g, x = s === 'R' ? -1 : 1, f = s === 'R' ? p.fR : p.fL, F = g['ft' + s], lying = Math.abs(p.pr[2]) > 0.8, w = lying ? 0 : f[4];
    hip.set(x * HIPX, 0, 0).applyMatrix4(g.pel.matrix);
    F.rotation.set(f[3], f[4], 0, 'YXZ');
    // (The foot turns about its ball when the heel lifts.)
    foot.set(f[0], f[1] + 0.09 + (f[3] > 0 ? Math.sin(f[3]) * 0.12 : 0), f[2]);
    // Knees bend the way the hips face, the feet turning them out; head over heels, or lying down, they go over with him.
    lying ? q.copy(g.pel.quaternion) : q.setFromEuler(eu.set(p.pr[0], 0, 0));
    fwd.set(Math.sin(w), 0, Math.cos(w)).applyQuaternion(q);
    joint(hip, foot, TH, SN, t.set(Math.sin(w) + x * 0.12, 0.1, Math.cos(w)).applyQuaternion(q), k);
    F.position.copy(foot);
    aim(g['th' + s], hip, k, fwd), aim(g['sn' + s], k, foot, fwd);
    if (lying) F.quaternion.copy(g['sn' + s].quaternion).multiply(q2.setFromAxisAngle(X, 0.5));
  }
  private side(p: KP, s: 'R' | 'L'): void {
    const g = this.g, x = s === 'R' ? -1 : 1;
    this.arm(p, g.ch.matrix, s === 'R');
    fwd.set(0, 0, 1).applyQuaternion(g.ch.quaternion);
    aim(g['ua' + s], S, e, fwd), aim(g['fa' + s], e, h, t.copy(pole).negate());
    // The shoulder cap rides the arm part way.
    n.copy(e).sub(S).normalize().lerp(t.set(x * 0.62, -0.8, 0).applyQuaternion(g.ch.quaternion), 0.55).normalize();
    k.set(x, 0.25, 0).applyQuaternion(g.ch.quaternion).multiplyScalar(0.035).add(S);
    aim(g['pa' + s], k, t.copy(S).add(n), fwd);
    if (s === 'R') {
      aim(g.sw, fist, t.copy(fist).add(along), fore);
    } else if (this.arms.shield) {
      n.fromArray(p.sh).normalize();
      yy.set(0, 1, 0).addScaledVector(n, -n.y).normalize(), xx.crossVectors(yy, n);
      g.sh.position.copy(h).lerp(e, 0.3);
      // (Out past his fist, however he holds it: a knuckle came through the face of it like a dent.)
      let clear = 0.05;
      for (const far of FIST) t.copy(h).addScaledVector(fore, far).sub(g.sh.position), (clear = Math.max(clear, t.dot(n) + FIST_ROUND - shieldBack(t.dot(xx), t.dot(yy))));
      g.sh.position.addScaledVector(n, clear);
      g.sh.quaternion.setFromRotationMatrix(m4.makeBasis(xx, yy, n));
    }
  }
}
