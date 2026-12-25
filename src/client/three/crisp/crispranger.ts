/**
 * The crisp Ranger in a pose: rangershape.ts's bones put where a plain pose (pose.ts) has them. Her bow is really shot: the
 * right hand goes to the nock behind the bow, the string runs from the tips to that hand, the limbs come round as far as the
 * string's own length makes them (bowflex.ts), and the arrow lies from the string over the bow hand. In a pose of hers,
 * `sh` is the way the bow shoots and `face` is [how far it is tipped over, how far the string is drawn behind the grip,
 * how much of the right hand is on the bow, how much of the left is on the winding handles].
 */
import * as THREE from 'three';
import { CrispBody } from './body';
import { brace, drawn, newLimb } from './bowflex';
import { BowLine } from './bowline';
import { BOWS, CRANK, STOCK, SWORD, type BowKind, type BowSpec } from './bowshape';
import { Cloth } from './cloth';
import { V, aim, clamp, joint, lerp, smooth } from './kit';
import type { Ramp } from './paint';
import type { KP } from './pose';
import { RANGER_PAINTS, R, rangerPaint } from './rangerpaint';
import { RangerMoves } from './rangermoves';
import { FA, HIPX, NKY, PLAIT, SHX, SHY, UA, rangerShape } from './rangershape';

/** What she has where, this frame (rangermoves.ts says): never mixed, a string is let go in an instant. */
type Where = 'hand' | 'back' | 'ground' | 'lies';
export interface Gear {
  /** The bow: in her left hand, on her back, or stood on its stirrup, or let go on the ground by her; where it was before, and how far it has gone over (0 to 1). */
  bow: Where; was: Where; over: number;
  /** The short sword drawn; the right hand holding the string; the arrow. */
  sword: boolean; string: boolean; arrow: 'none' | 'string' | 'hand';
  /** The string's shiver after a shot. */
  hum: number;
  /** A crossbow: how far its string is wound back, its bolt on, the handles' turn, the right hand on them (else the trigger). */
  wind: number; bolt: boolean; crank: number; winding: boolean;
}
export const newGear = (): Gear => ({ bow: 'hand', was: 'hand', over: 1, sword: false, string: false, arrow: 'none', hum: 0, wind: 1, bolt: true, crank: 0, winding: false });

const TH = 0.475, SN = 0.445, HAND = 0.03, SOLE = 0.076;
const S = V(), h = V(), e = V(), t = V(), n = V(), k = V(), pole = V(), fwd = V(), fore = V(), hip = V(), foot = V(), a = V(), b = V(), c = V(), xx = V(), yy = V();
const m4 = new THREE.Matrix4(), bowM = new THREE.Matrix4(), armM = new THREE.Matrix4(), q = new THREE.Quaternion(), q2 = new THREE.Quaternion(), eu = new THREE.Euler(), ONE = V(1, 1, 1);
const fistR = V(), fistL = V(), foreR = V(), tipU = V(), tipD = V(), held = V(), X = V(1, 0, 0), Z = V(0, 0, 1), HALF = new THREE.Quaternion().setFromAxisAngle(Z, Math.PI), QUARTER = new THREE.Quaternion().setFromAxisAngle(Z, Math.PI / 2);
const CLOAK_CUT = [0.02, -0.07, 0.05, -0.03, 0.04, -0.05, 0.06, -0.04, 0.03];
/** Slung on her back: where the bow's grip is on the chest, its way up, and the way it shoots. */
const SLUNG: Record<BowKind, [number[], number[], number[]]> = {
  longbow: [[0.1, 0.2, -0.315], [0.42, 0.9, 0.03], [0, 0.06, -1]], shortbow: [[0.05, 0.12, -0.315], [0.5, 0.86, 0.06], [0, 0.06, -1]], crossbow: [[0.07, 0.1, -0.33], [-0.1, 0.1, -1], [0.3, 0.95, 0.06]],
};

export class CrispRanger extends CrispBody {
  readonly gear = newGear();
  readonly moves: RangerMoves;
  private readonly bow: BowSpec;
  private readonly limb = newLimb();
  readonly line: BowLine;
  private plait: Cloth | null = null;
  constructor(readonly kind: BowKind = 'longbow', paints: readonly Ramp[] = RANGER_PAINTS, beard = false) {
    super(rangerShape(kind, beard), paints);
    (this.bow = BOWS[kind]), (this.line = new BowLine(this.wear)), (this.moves = new RangerMoves(kind, this.gear));
    this.root.add(this.line.line);
    const g = this.g, off = V(), nrm = V();
    // (Kept between `near` and `far` behind a bone's middle: off her back, and under the quiver's strap.)
    const lie = (v: THREE.Vector3, o: THREE.Bone, y: number, near: number, far: number, tall: number): void => {
      nrm.set(0, 0, -1).applyQuaternion(o.quaternion), off.set(0, y, 0).applyQuaternion(o.quaternion).add(o.position);
      if (Math.abs(v.y - off.y) > tall) return;
      const at = (v.x - off.x) * nrm.x + (v.y - off.y) * nrm.y + (v.z - off.z) * nrm.z;
      if (at < near) v.addScaledVector(nrm, (near - at) * 0.6);
      else if (at > far) v.addScaledVector(nrm, (far - at) * 0.8);
    };
    const all = [new Cloth({
      cols: 9, rows: 10, paint: rangerPaint(R.CLOAK), pleat: 0.03, drag: 0.93,
      pin: (i, o) => { const u = i / 4 - 1; o.set(u * 0.205, 0.335 - u * u * 0.03, -0.155 + u * u * 0.075).applyMatrix4(g.ch.matrix); },
      // (Two tails, shorter between them: her legs show as she runs.)
      len: (i) => 0.7 + 0.24 * Math.abs(i / 4 - 1) ** 0.8 + CLOAK_CUT[i], width: (j) => 0.42 + j * 0.24,
      out: (v) => { lie(v, g.ch, 0.2, 0.135, 0.18, 0.26), lie(v, g.pel, -0.08, 0.175, 9, 0.3); },
    })];
    // A long plait out from under the hood, down her back at the left: a bare string here, its lobes ride on it (blow).
    if (!beard) all.push((this.plait = new Cloth({
      cols: 2, rows: PLAIT + 1, paint: rangerPaint(R.HAIR), pleat: 0, drag: 0.93,
      pin: (i, o) => void o.set(0.08 + i * 0.002, 0.03, -0.05).applyMatrix4(g.hd.matrix), len: () => 0.5, width: () => 0.002,
      out: (v) => lie(v, g.ch, 0.2, 0.225, 9, 0.36),
    })));
    this.dress(all);
  }

  pose(p: KP, _stowed = false, _bare = false): void {
    const g = this.g, o = this.gear, [cant, pull, hold, both] = p.face, xbow = this.kind === 'crossbow';
    g.pel.position.fromArray(p.pel), g.pel.rotation.set(p.pr[0], p.pr[1], p.pr[2], 'YXZ'), g.pel.updateMatrix();
    g.ch.position.set(0, 0.1, 0).applyMatrix4(g.pel.matrix), g.ch.rotation.set(p.ch[0], p.ch[1], p.ch[2], 'YXZ'), g.ch.updateMatrix();
    g.hd.position.set(0, NKY, 0.012).applyMatrix4(g.ch.matrix), g.hd.rotation.set(p.hd[0], p.hd[1], p.hd[2], 'YXZ');
    this.leg(p, 'R'), this.leg(p, 'L');
    // The bow hand, then the bow, then the right hand to wherever on it the pose has it.
    if (both < 1) this.arm(p, 'L', h.fromArray(p.hL));
    this.place(p, cant);
    if (both > 0) this.arm(p, 'L', h.fromArray(p.hL).lerp(this.handle(1, t), both));
    h.fromArray(p.hR);
    if (hold > 0) {
      const at = !xbow ? t.set(0, this.bow.over, -pull) : o.winding ? null : t.set(0, 0.015, STOCK.trigger);
      at ? at.applyMatrix4(bowM) : this.handle(-1, t);
      // (To the hand's middle, which is a little past where the forearm ends.)
      S.set(-SHX, SHY, -0.005).applyMatrix4(g.ch.matrix), k.copy(t).sub(S).normalize(), pole.fromArray(p.eR);
      for (let i = 0; i < 3; i++) n.copy(t).addScaledVector(k, -HAND), joint(S, n, UA, FA, pole, e), k.copy(n).sub(e).normalize();
      h.lerp(n, hold);
    }
    this.arm(p, 'R', h);
    this.string(o, xbow, hold > 0.8);
    this.sword(p, o.sword);
    // (Sheathed, there is no blade to see.)
    g.bl.position.copy(g.sw.position), g.bl.quaternion.copy(g.sw.quaternion), g.bl.scale.setScalar(o.sword ? 1 : 0.001);
    for (const x of Object.values(g)) x.updateMatrix();
  }

  private leg(p: KP, s: 'R' | 'L'): void {
    const g = this.g, x = s === 'R' ? -1 : 1, f = s === 'R' ? p.fR : p.fL, F = g['ft' + s], lying = Math.abs(p.pr[2]) > 0.8;
    hip.set(x * HIPX, 0, 0).applyMatrix4(g.pel.matrix);
    foot.set(f[0], f[1] + SOLE + (f[3] > 0 ? Math.sin(f[3]) * 0.12 : 0), f[2]);
    // Knees bend the way the hips face, the feet turning them out; lying down, the way she lies.
    lying ? q.copy(g.pel.quaternion) : q.setFromEuler(eu.set(p.pr[0], 0, 0));
    const w = lying ? 0 : f[4];
    fwd.set(Math.sin(w), 0, Math.cos(w)).applyQuaternion(q);
    joint(hip, foot, TH, SN, t.set(Math.sin(w) + x * 0.1, 0.1, Math.cos(w)).applyQuaternion(q), k);
    aim(g['th' + s], hip, k, fwd), aim(g['sn' + s], k, foot, fwd);
    F.position.copy(foot);
    if (lying) F.quaternion.copy(g['sn' + s].quaternion).multiply(q2.setFromAxisAngle(X, 0.5));
    else F.rotation.set(f[3], f[4], 0, 'YXZ');
  }
  /** One arm to `to` (the forearm's end; pulled in if it is out of reach). */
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
    (R ? fistR : fistL).copy(to).addScaledVector(fore, HAND);
    if (R) foreR.copy(fore);
  }

  /** The bow where one of its places has it, into (a, q). */
  private at(where: Gear['bow'], p: KP, cant: number): void {
    if (where === 'back') {
      const [o, u, z] = SLUNG[this.kind], c = this.g.ch;
      a.fromArray(o).applyMatrix4(c.matrix), n.fromArray(z).normalize(), yy.fromArray(u).addScaledVector(n, -yy.dot(n)).normalize(), xx.crossVectors(yy, n);
      q.setFromRotationMatrix(m4.makeBasis(xx, yy, n)).premultiply(c.quaternion);
      return;
    }
    if (where === 'ground') a.set(-0.02, 0.44, 0.36), n.set(0, -1, 0.08).normalize(), cant = 0;
    else if (where === 'lies') a.set(0.02, 0.05, 0.56), n.set(0.3, 0, 0.95).normalize(), (cant = this.kind === 'crossbow' ? 0 : 1.5);
    else a.copy(fistL), n.fromArray(p.sh).normalize();
    yy.set(0, 1, 0).addScaledVector(n, -n.y);
    if (yy.lengthSq() < 1e-4) yy.set(0, 0, 1);
    yy.normalize().applyAxisAngle(n, cant), xx.crossVectors(yy, n);
    q.setFromRotationMatrix(m4.makeBasis(xx, yy, n));
  }
  private place(p: KP, cant: number): void {
    const o = this.gear, w = this.g.bw;
    this.at(o.bow, p, cant), w.position.copy(a), w.quaternion.copy(q);
    if (o.over < 1 && o.was !== o.bow) {
      const u = smooth(clamp(o.over));
      this.at(o.was, p, cant), w.position.lerpVectors(a, w.position, u), w.quaternion.slerpQuaternions(q, q2.copy(w.quaternion), u);
    }
    bowM.compose(w.position, w.quaternion, ONE);
  }
  /** A winding handle (`s` -1 the right, 1 the left), where it has turned to. */
  private handle(s: number, out: THREE.Vector3): THREE.Vector3 {
    const c = this.gear.crank;
    return out.set(s * CRANK.x, STOCK.up - 0.02 - s * Math.cos(c) * CRANK.r, STOCK.crank - s * Math.sin(c) * CRANK.r).applyMatrix4(bowM);
  }

  /** The limbs bent by the string, the string to the hand or at rest, the arrow on it. */
  private string(o: Gear, xbow: boolean, on: boolean): void {
    // (Crossing over from another pose, her hand not there yet, the string waits for it.)
    const g = this.g, l = this.bow, w = g.bw, rest = brace(l), pulled = o.string && on && !xbow;
    let d = rest;
    if (xbow) d = lerp(rest, STOCK.prod - STOCK.nut, o.wind);
    else if (pulled) held.copy(fistR), d = -b.copy(held).sub(w.position).applyQuaternion(q.copy(w.quaternion).invert()).z;
    drawn(this.limb, l, d);
    armM.copy(bowM);
    if (xbow) armM.multiply(m4.compose(t.set(0, STOCK.up - 0.02, STOCK.prod), QUARTER, ONE));
    armM.decompose(a, q, c);
    for (let i = 0; i < 3; i++) {
      const u = g['u' + (i + 1)], v = g['d' + (i + 1)], { y, z, a: lean } = this.limb;
      q2.setFromAxisAngle(X, -lean[i]);
      u.position.set(0, y[i], z[i]).applyMatrix4(armM), u.quaternion.copy(q).multiply(q2);
      v.position.set(0, -y[i], z[i]).applyMatrix4(armM), v.quaternion.copy(q).multiply(HALF).multiply(q2);
    }
    tipU.set(0, this.limb.tipY, this.limb.tipZ).applyMatrix4(armM), tipD.set(0, -this.limb.tipY, this.limb.tipZ).applyMatrix4(armM);
    if (!pulled) held.set(0, 0, -d + o.hum).applyMatrix4(armM);
    this.line.set(tipU, held, tipD);
    // The arrow: from the string over the bow hand; the bolt in its groove; one in the hand on its way there.
    g.ar.scale.setScalar((xbow ? o.bolt : o.arrow === 'hand' || (o.arrow === 'string' && pulled)) ? 1 : 0.001);
    if (xbow) g.ar.position.set(0, STOCK.up + 0.022, STOCK.nut + 0.015).applyMatrix4(bowM), g.ar.quaternion.copy(w.quaternion);
    else if (o.arrow === 'hand') g.ar.quaternion.setFromUnitVectors(Z, t.set(0.25, -0.85, 0.45).normalize()), g.ar.position.copy(fistR).addScaledVector(t, -0.12);
    else g.ar.position.copy(held), g.ar.quaternion.copy(w.quaternion), t.set(0, l.over, 0).applyMatrix4(bowM).sub(held).normalize(), n.set(0, 0, 1).applyQuaternion(w.quaternion), g.ar.quaternion.premultiply(q2.setFromUnitVectors(n, t));
    g.cr.quaternion.copy(w.quaternion).multiply(q2.setFromAxisAngle(X, o.crank)), g.cr.position.set(0, STOCK.up - 0.02, STOCK.crank).applyMatrix4(bowM);
    g.cr.scale.setScalar(xbow ? 1 : 0.001);
  }

  /** The short sword in her right hand, or in its sheath at the left hip. */
  private sword(p: KP, out: boolean): void {
    const g = this.g;
    if (out) return aim(g.sw, fistR, t.copy(fistR).add(n.fromArray(p.wR).normalize()), foreR);
    a.set(0.12, -0.578, -0.807).normalize(), b.set(0.155, 0.05, 0.02).addScaledVector(a, -0.075).applyMatrix4(g.pel.matrix);
    aim(g.sw, b, t.copy(b).add(a.applyQuaternion(g.pel.quaternion)), n.set(1, 0, 0).applyQuaternion(g.pel.quaternion));
  }
  blade(p: KP, base: THREE.Vector3, tip: THREE.Vector3): void {
    q.setFromEuler(eu.set(p.pr[0], p.pr[1], p.pr[2], 'YXZ')), t.set(0, 0.1, 0).applyQuaternion(q).add(n.fromArray(p.pel));
    m4.compose(t, q.setFromEuler(eu.set(p.ch[0], p.ch[1], p.ch[2], 'YXZ')), ONE);
    S.set(-SHX, SHY, -0.005).applyMatrix4(m4), h.fromArray(p.hR), joint(S, h, UA, FA, pole.fromArray(p.eR), e);
    a.copy(h).addScaledVector(fore.copy(h).sub(e).normalize(), HAND), n.fromArray(p.wR).normalize();
    base.copy(a).addScaledVector(n, SWORD.base), tip.copy(a).addScaledVector(n, SWORD.tip);
  }
  blow(...o: Parameters<CrispBody['blow']>): void {
    super.blow(...o);
    if (!this.plait) return;
    const { p } = this.plait;
    // (Each lobe's breadth across her back, whichever way the plait flies.)
    n.set(0, 0, -1).applyQuaternion(this.g.ch.quaternion);
    for (let i = 0; i < PLAIT; i++) aim(this.g['p' + (i + 1)], p[i * 2], p[i * 2 + 2], n), this.g['p' + (i + 1)].updateMatrix();
  }
  dispose(): void { super.dispose(), this.line.dispose(); }
}
