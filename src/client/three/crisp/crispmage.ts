/**
 * The crisp Mage in a pose: mageshape.ts's bones put where a plain pose (pose.ts) has them, the hat, the beard and the sleeves
 * following late (magesway.ts), the robe hung on him (magerobe.ts). In a pose of his, `wR` is the way the wand or blade points, and
 * for the staff its foot (as today's figure holds it), and `face` is [how much of the left hand is on the staff, how far the
 * light at its end has swelled, how far the blade is turned to show its flat]. Where a spell leaves from is `tip`; `lead` puts today's figure's own mark (`bladeTip`, which the
 * effects read) there.
 */
import * as THREE from 'three';
import type { MageKit } from '../../../shared/spellbook';
import type { Element } from '../../../shared/tuning';
import type { KnightFig } from '../knight3d';
import { CrispBody } from './body';
import { V, aim, clamp, joint, lerp, smooth } from './kit';
import { EDGE, ENDS, SHEATH } from './magearms';
import { MageHat } from './magehang';
import { MageMoves } from './magemoves';
import { MAGE_PAINTS } from './magepaint';
import { Robe } from './magerobe';
import { FA, HIPX, NKY, SHX, SHY, SN, TH, UA, mageShape } from './mageshape';
import { wear, type Ramp } from './paint';
import type { KP } from './pose';
import { onGrip } from './twohand';

/** What he has where, this frame (magemoves.ts says): never mixed. */
export interface MageGear {
  /** What he casts with: in his hand, or put by (belt, back, scabbard); where it was before, and how far it has gone over (0 to 1). */
  at: 'hand' | 'away'; was: 'hand' | 'away'; over: number;
  /** The hat: 0 on his head, 1 on the ground by him. How far the robe is thrown open. How far he is drawn in to a line (a blink). */
  hat: number; flare: number; thin: number;
}
export const newMageGear = (): MageGear => ({ at: 'hand', was: 'hand', over: 1, hat: 0, flare: 0, thin: 0 });

const HAND = 0.03, SOLE = 0.076;
/** As fast as his robe is ever carried through the air (his own units a second): a little over his run. */
const MOST = 4;
const S = V(), h = V(), e = V(), t = V(), n = V(), k = V(), pole = V(), fwd = V(), fore = V(), hip = V(), foot = V(), a = V(), b = V(), fistR = V(), foreR = V();
const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), q2 = new THREE.Quaternion(), eu = new THREE.Euler(), ONE = V(1, 1, 1), X = V(1, 0, 0);
/** Put by: the wand through his belt, the staff across his back, the blade in its scabbard. Which bone, where, and the way its -y goes. */
const BY: Record<MageKit, { bone: 'pel' | 'ch'; at: number[]; way: number[] }> = {
  wand: { bone: 'pel', at: [-0.165, 0.2, 0.05], way: [-0.12, -0.92, -0.36] }, staff: { bone: 'ch', at: [-0.03, 0.12, -0.27], way: [-0.56, -0.83, 0.02] },
  spellblade: { bone: 'pel', at: SHEATH.at, way: [0, -1, 0] },
};

export class CrispMage extends CrispBody {
  readonly gear = newMageGear();
  readonly moves: MageMoves;
  /** Where a spell leaves him, in the figure's space. */
  readonly tip = V();
  readonly robe: Robe;
  readonly hat: MageHat;
  private readonly tints: Partial<Record<Element, THREE.DataTexture>> = {};
  constructor(readonly kit: MageKit = 'wand', private paints: (el: Element) => readonly Ramp[] = () => MAGE_PAINTS, look = 0) {
    super(mageShape(kit, look), paints('fire'));
    (this.moves = new MageMoves(kit, this.gear)), (this.robe = new Robe(this.g)), (this.hat = new MageHat(this.g, look, this.gear));
    this.dress(this.robe.all), Robe.trim(this.cloth!);
  }
  /** The light at the end of it, in the element his spells are in now. */
  light(el: Element): void { this.wear.tPaint.value = this.tints[el] ??= wear(this.paints(el)).tPaint.value; }

  pose(p: KP, _stowed = false, _bare = false): void {
    const g = this.g;
    g.pel.position.fromArray(p.pel), g.pel.rotation.set(p.pr[0], p.pr[1], p.pr[2], 'YXZ'), g.pel.updateMatrix();
    g.ch.position.set(0, 0.1, 0).applyMatrix4(g.pel.matrix), g.ch.rotation.set(p.ch[0], p.ch[1], p.ch[2], 'YXZ'), g.ch.updateMatrix();
    g.hd.position.set(0, NKY, 0.01).applyMatrix4(g.ch.matrix), g.hd.rotation.set(p.hd[0], p.hd[1], p.hd[2], 'YXZ'), g.hd.updateMatrix();
    this.leg(p, 'R'), this.leg(p, 'L');
    this.arm(p, 'R', h.fromArray(p.hR)), this.hold(p);
    h.fromArray(p.hL);
    // The left hand on the staff: on its line, on the foot's side of the right.
    if (p.face[0] > 0 && this.kit === 'staff' && this.gear.at === 'hand') {
      S.set(SHX, SHY, -0.005).applyMatrix4(g.ch.matrix), n.fromArray(p.wR).normalize().negate();
      onGrip(fistR, n, h, S, (UA + FA) * 0.97, -0.55, 0.62, t), k.copy(t).sub(S).normalize(), t.addScaledVector(k, -HAND), h.lerp(t, p.face[0]);
    }
    this.arm(p, 'L', h);
    this.hat.pose();
    for (const x of Object.values(g)) x.updateMatrix();
    (this.robe.flare = this.gear.flare), this.robe.set();
  }

  private leg(p: KP, s: 'R' | 'L'): void {
    const g = this.g, x = s === 'R' ? -1 : 1, f = s === 'R' ? p.fR : p.fL, F = g['ft' + s], lying = Math.abs(p.pr[2]) > 0.8;
    hip.set(x * HIPX, 0, 0).applyMatrix4(g.pel.matrix);
    foot.set(f[0], f[1] + SOLE + (f[3] > 0 ? Math.sin(f[3]) * 0.12 : 0), f[2]);
    // Knees bend the way the hips face, the feet turning them out; lying down, the way he lies.
    lying ? q.copy(g.pel.quaternion) : q.setFromEuler(eu.set(p.pr[0], 0, 0));
    const w = lying ? 0 : f[4];
    fwd.set(Math.sin(w), 0, Math.cos(w)).applyQuaternion(q);
    joint(hip, foot, TH, SN, t.set(Math.sin(w) + x * 0.1, 0.1, Math.cos(w)).applyQuaternion(q), k);
    aim(g['th' + s], hip, k, fwd), aim(g['sn' + s], k, foot, fwd);
    F.position.copy(foot);
    if (lying) F.quaternion.copy(g['sn' + s].quaternion).multiply(q2.setFromAxisAngle(X, 0.5));
    else F.rotation.set(f[3], f[4], 0, 'YXZ');
  }
  /** One arm to `to` (the forearm's end; pulled in if it is out of reach), and the bell of its sleeve hung from it. */
  private arm(p: KP, s: 'R' | 'L', to: THREE.Vector3): void {
    const g = this.g, R = s === 'R';
    S.set((R ? -1 : 1) * SHX, SHY, -0.005).applyMatrix4(g.ch.matrix);
    pole.fromArray(R ? p.eR : p.eL);
    joint(S, to, UA, FA, pole, e);
    fore.copy(to).sub(e).normalize();
    // (Both turned by the crook of the elbow, which never lies along either of them.)
    t.copy(S).add(to).multiplyScalar(0.5).sub(e);
    if (t.lengthSq() < 1e-4) t.copy(pole).negate();
    aim(g['ua' + s], S, e, t), aim(g['fa' + s], e, to, t);
    if (R) fistR.copy(to).addScaledVector(fore, HAND), foreR.copy(fore);
    this.hat.sleeve(g['cf' + s], e, fore);
  }

  /** The wand, staff or blade in his right hand, put by, or on its way between. */
  private hold(p: KP): void {
    const o = this.gear, w = this.g.sw, u = smooth(clamp(o.over)), by = BY[this.kit];
    const at = (where: MageGear['at']): void => {
      if (where === 'hand') return n.fromArray(p.wR).normalize(), aim(w, fistR, t.copy(fistR).add(n), this.kit === 'staff' ? k.set(0, 0.4, 1) : k.copy(foreR).lerp(X, p.face[2]));
      const c = this.g[by.bone];
      n.fromArray(by.way).normalize();
      if (this.kit === 'spellblade') n.applyEuler(eu.set(SHEATH.rot[0], SHEATH.rot[1], SHEATH.rot[2], 'XYZ'));
      a.fromArray(by.at).applyMatrix4(c.matrix), n.applyQuaternion(c.quaternion);
      // (Its flat to his hip, as the scabbard's.)
      aim(w, a, t.copy(a).add(n), k.set(0, 0, 1).applyEuler(eu.set(SHEATH.rot[0], SHEATH.rot[1], SHEATH.rot[2], 'XYZ')).applyQuaternion(c.quaternion));
    };
    if (u < 1 && o.was !== o.at) at(o.was), b.copy(w.position), q2.copy(w.quaternion), at(o.at), w.position.lerpVectors(b, a.copy(w.position), u), w.quaternion.slerpQuaternions(q2, q.copy(w.quaternion), u);
    else at(o.at);
    w.updateMatrix();
    const l = this.g.gl, c = this.g.bl, ends = ENDS[this.kit], big = 1 + 0.9 * p.face[1] * (this.kit === 'staff' ? 0.75 : 1);
    l.position.set(0, ends.light, 0).applyMatrix4(w.matrix), l.quaternion.copy(w.quaternion), l.scale.setScalar(big);
    // (Sheathed, there is no blade to see.)
    c.position.copy(w.position), c.quaternion.copy(w.quaternion), c.scale.setScalar(o.at === 'away' && u >= 1 ? 0.001 : 1);
    this.tip.set(0, ends.tip, 0).applyMatrix4(w.matrix);
  }

  blade(p: KP, base: THREE.Vector3, tip: THREE.Vector3): void {
    q.setFromEuler(eu.set(p.pr[0], p.pr[1], p.pr[2], 'YXZ')), t.set(0, 0.1, 0).applyQuaternion(q).add(n.fromArray(p.pel));
    m4.compose(t, q.setFromEuler(eu.set(p.ch[0], p.ch[1], p.ch[2], 'YXZ')), ONE);
    S.set(-SHX, SHY, -0.005).applyMatrix4(m4), h.fromArray(p.hR), joint(S, h, UA, FA, pole.fromArray(p.eR), e);
    a.copy(h).addScaledVector(fore.copy(h).sub(e).normalize(), HAND), n.fromArray(p.wR).normalize();
    const staff = this.kit === 'staff', lo = staff ? -0.4 : EDGE.base, hi = staff ? -0.95 : EDGE.tip;
    base.copy(a).addScaledVector(n, lo), tip.copy(a).addScaledVector(n, hi);
  }

  blow(...o: Parameters<CrispBody['blow']>): void {
    const [x, y, z, turn, , dt] = o;
    // (Blinking, he is not dragged through the air between: his robe goes with him. Nor is it blown out like a bell by a dash.)
    const s = this.root.scale.x, l = this.last, d = Math.hypot(x - l.x, y - l.y, z - l.z), most = this.gear.thin > 0 ? 0 : MOST * s * dt;
    if (d > most && d < 1.5) (l.x = lerp(x, l.x, most / d)), (l.y = lerp(y, l.y, most / d)), (l.z = lerp(z, l.z, most / d));
    o[6] = this.gear.thin > 0 ? 0 : Math.min(o[6], MOST);
    super.blow(...o);
    const c = Math.cos(turn), i = Math.sin(turn), at = this.g.hd.position, k0 = this.gear.thin;
    this.hat.sway.step(x / s + at.x * c + at.z * i, y / s + at.y, z / s - at.x * i + at.z * c, turn, dt);
    // (Blinking out, he is drawn in to a line; the next frame's `stand` sets his size again.)
    if (k0 > 0) this.root.scale.set(lerp(s, s * 0.16, k0), lerp(s, s * 1.22, k0), lerp(s, s * 0.16, k0));
  }

  /** The mark the spells leave from, on today's figure (`bladeTip`: effects/ and wandtrail3d.ts ask where it is in the world), put at the end of what is drawn. */
  lead(f: Pick<KnightFig, 'bladeTip'>): void {
    const o = f.bladeTip;
    if (!o) return;
    if (o.parent) o.removeFromParent();
    this.root.updateMatrix(), o.position.copy(this.tip).applyMatrix4(this.root.matrix);
  }
}
