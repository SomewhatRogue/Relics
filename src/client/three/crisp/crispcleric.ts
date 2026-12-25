/**
 * The crisp Cleric in a pose: clericshape.ts's bones put where a plain pose (pose.ts) has them, the vestment's skirts hung on him
 * (clericskirt.ts), the censer or the flail's ball let hang on its chain (clericchain.ts). In a pose of his, `wR` is the way the mace's
 * head, the sword's point or the flail's haft goes from his fist, `sh` is which way what is on the chain is thrown, its length how hard
 * (nought: it hangs), and `face` is [the light in the mace's head, how high the coals burn, the light he holds: in the censer, or in his bare
 * left palm]. Where light
 * leaves him is `tip`; `lead` puts today's figure's own mark (`bladeTip`, which the effects read) there.
 */
import * as THREE from 'three';
import type { KnightFig } from '../knight3d';
import { CrispBody } from './body';
import { Chain } from './clericchain';
import { MACE_HEAD, REACH, SCABBARD, hungOf, type ClericKit } from './clericarms';
import { ClericMoves } from './clericmoves';
import { CLERIC_PAINTS } from './clericpaint';
import { FA, HIPX, NKY, SHX, SHY, SN, TH, UA, clericShape } from './clericshape';
import { Skirts } from './clericskirt';
import { Streak } from './clericstreak';
import { V, aim, clamp, joint, lerp, smooth } from './kit';
import type { Ramp } from './paint';
import type { KP } from './pose';

/** What he has where, this frame (clericmoves.ts says): never mixed. */
export interface ClericGear {
  /** What is in his right hand: there, or put by (his belt, the scabbard); where it was before, and how far it has gone over (0 to 1). */
  at: 'hand' | 'away'; was: 'hand' | 'away'; over: number;
  /** The pose is today's figure's: `sh` and `face` say nothing of his. */
  read: boolean;
  /** How far the vestment is thrown open; how far it is gathered in under him (a roll). */
  flare: number; tuck: number;
  /** A streak behind what he swings, from this moment on (the room's clock), and which: the weapon in his right hand, or the thing on the chain. */
  streak: number; end: 'right' | 'chain'; broad: number;
  /** Light leaves by his left hand (the censer, his palm), not by what is in his right. */
  left: boolean;
}
export const newClericGear = (): ClericGear => ({ at: 'hand', was: 'hand', over: 1, read: false, flare: 0, tuck: 0, streak: NaN, end: 'right', broad: 0, left: false });

const HAND = 0.03, SOLE = 0.076, NONE = 0.001;
/** As fast as his vestment is ever carried through the air (his own units a second): a little over his run. */
const MOST = 5;
const S = V(), h = V(), e = V(), t = V(), n = V(), k = V(), pole = V(), fwd = V(), fore = V(), hip = V(), foot = V(), a = V(), b = V(), fistR = V(), fistL = V(), foreR = V(), pin = V(), fling = V();
const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), q2 = new THREE.Quaternion(), eu = new THREE.Euler(), ONE = V(1, 1, 1), X = V(1, 0, 0);
/** Put by at his hips: where, and the way its -y goes. (The flail's haft is thrust up through the belt, its ball let hang.) */
const BY: Record<ClericKit, { at: number[]; way: number[] }> = { mace: { at: [-0.225, 0.16, 0.02], way: [-0.16, -0.98, -0.1] }, censer: { at: SCABBARD.at, way: [0, -1, 0] }, flail: { at: [-0.215, 0.05, 0.02], way: [-0.24, 0.9, 0.36] } };

export class CrispCleric extends CrispBody {
  readonly gear = newClericGear();
  readonly moves: ClericMoves;
  /** Where light leaves him, in the figure's space. */
  readonly tip = V();
  readonly chain: Chain;
  readonly skirts: Skirts;
  private readonly streak = new Streak();
  private readonly was = { x: 0, y: 0, z: 0, a: 0 };
  constructor(readonly kit: ClericKit = 'mace', paints: readonly Ramp[] = CLERIC_PAINTS, look = 0) {
    super(clericShape(kit, look), paints);
    (this.moves = new ClericMoves(kit, this.gear)), (this.chain = new Chain(hungOf(kit))), (this.skirts = new Skirts(this.g));
    this.dress(this.skirts.all), Skirts.trim(this.cloth!);
  }

  pose(p: KP, _stowed = false, _bare = false): void {
    const g = this.g, read = this.gear.read;
    g.pel.position.fromArray(p.pel), g.pel.rotation.set(p.pr[0], p.pr[1], p.pr[2], 'YXZ'), g.pel.updateMatrix();
    g.ch.position.set(0, 0.1, 0).applyMatrix4(g.pel.matrix), g.ch.rotation.set(p.ch[0], p.ch[1], p.ch[2], 'YXZ'), g.ch.updateMatrix();
    g.hd.position.set(0, NKY, 0.01).applyMatrix4(g.ch.matrix), g.hd.rotation.set(p.hd[0], p.hd[1], p.hd[2], 'YXZ'), g.hd.updateMatrix();
    this.leg(p, 'R'), this.leg(p, 'L'), this.arm(p, 'R'), this.arm(p, 'L'), this.hold(p);
    const [light, coal, palm] = read ? [0, 0.4, 0] : p.face, flail = this.kit === 'flail';
    // The light in the mace's head; the coals; the light in his palm.
    g.gl.position.set(0, -MACE_HEAD, 0).applyMatrix4(g.sw.matrix), g.gl.quaternion.copy(g.sw.quaternion), g.gl.scale.setScalar(this.kit === 'mace' && light > 0.02 ? 0.55 + 0.75 * light : NONE);
    g.pa.position.copy(fistL).addScaledVector(k.copy(fistL).sub(g.faL.position).normalize(), 0.075), g.pa.quaternion.copy(g.faL.quaternion), g.pa.scale.setScalar(palm > 0.02 ? 0.35 + palm * (flail ? 1 : 1.25) : NONE);
    this.coal = 0.95 + 0.2 * clamp(coal);
    for (const x of Object.values(g)) x.updateMatrix();
    flail ? pin.set(0, -REACH.flail.tip, 0).applyMatrix4(g.sw.matrix) : pin.copy(fistL);
    read ? fling.set(0, 0, 0) : fling.fromArray(p.sh);
    (this.skirts.flare = this.gear.flare), (this.skirts.tuck = this.gear.tuck), this.skirts.set();
  }
  private coal = 1;

  private leg(p: KP, s: 'R' | 'L'): void {
    const g = this.g, x = s === 'R' ? -1 : 1, f = s === 'R' ? p.fR : p.fL, F = g['ft' + s], lying = Math.abs(p.pr[2]) > 0.8;
    hip.set(x * HIPX, 0, 0).applyMatrix4(g.pel.matrix);
    foot.set(f[0], f[1] + SOLE + (f[3] > 0 ? Math.sin(f[3]) * 0.12 : 0), f[2]);
    // Knees bend the way the hips face, the feet turning them out; lying down, the way he lies.
    lying ? q.copy(g.pel.quaternion) : q.setFromEuler(eu.set(p.pr[0], 0, 0));
    const w = lying ? 0 : f[4];
    fwd.set(Math.sin(w), 0, Math.cos(w)).applyQuaternion(q);
    joint(hip, foot, TH, SN, t.set(Math.sin(w) + x * 0.12, 0.1, Math.cos(w)).applyQuaternion(q), k);
    aim(g['th' + s], hip, k, fwd), aim(g['sn' + s], k, foot, fwd);
    F.position.copy(foot);
    if (lying) F.quaternion.copy(g['sn' + s].quaternion).multiply(q2.setFromAxisAngle(X, 0.5));
    else F.rotation.set(f[3], f[4], 0, 'YXZ');
  }
  /** One arm to its hand (the forearm's end; pulled in if it is out of reach). */
  private arm(p: KP, s: 'R' | 'L'): void {
    const g = this.g, R = s === 'R';
    S.set((R ? -1 : 1) * SHX, SHY, -0.005).applyMatrix4(g.ch.matrix), h.fromArray(R ? p.hR : p.hL), pole.fromArray(R ? p.eR : p.eL);
    joint(S, h, UA, FA, pole, e);
    fore.copy(h).sub(e).normalize();
    // (Both turned by the crook of the elbow, which never lies along either of them.)
    t.copy(S).add(h).multiplyScalar(0.5).sub(e);
    if (t.lengthSq() < 1e-4) t.copy(pole).negate();
    aim(g['ua' + s], S, e, t), aim(g['fa' + s], e, h, t);
    (R ? fistR : fistL).copy(h).addScaledVector(fore, HAND);
    if (R) foreR.copy(fore);
  }

  /** The mace, sword or flail in his right hand, put by, or on its way between. */
  private hold(p: KP): void {
    const o = this.gear, w = this.g.sw, pel = this.g.pel, u = smooth(clamp(o.over)), by = BY[this.kit], blade = this.kit === 'censer';
    const at = (where: ClericGear['at']): void => {
      if (where === 'hand') return n.fromArray(p.wR).normalize(), aim(w, fistR, t.copy(fistR).add(n), foreR);
      const turn = eu.set(SCABBARD.rot[0], SCABBARD.rot[1], SCABBARD.rot[2], 'XYZ');
      n.fromArray(by.way).normalize(), k.set(0, 0, 1);
      if (blade) n.applyEuler(turn), k.applyEuler(turn);
      a.fromArray(by.at).applyMatrix4(pel.matrix), n.applyQuaternion(pel.quaternion);
      aim(w, a, t.copy(a).add(n), k.applyQuaternion(pel.quaternion));
    };
    if (u < 1 && o.was !== o.at) at(o.was), b.copy(w.position), q2.copy(w.quaternion), at(o.at), w.position.lerpVectors(b, a.copy(w.position), u), w.quaternion.slerpQuaternions(q2, q.copy(w.quaternion), u);
    else at(o.at);
    w.updateMatrix();
    // (Sheathed, there is no blade to see.)
    const c = this.g.bl;
    c.position.copy(w.position), c.quaternion.copy(w.quaternion), c.scale.setScalar(o.at === 'away' && u >= 1 ? NONE : 1);
  }

  blade(p: KP, base: THREE.Vector3, tip: THREE.Vector3): void {
    q.setFromEuler(eu.set(p.pr[0], p.pr[1], p.pr[2], 'YXZ')), t.set(0, 0.1, 0).applyQuaternion(q).add(n.fromArray(p.pel));
    m4.compose(t, q.setFromEuler(eu.set(p.ch[0], p.ch[1], p.ch[2], 'YXZ')), ONE);
    S.set(-SHX, SHY, -0.005).applyMatrix4(m4), h.fromArray(p.hR), joint(S, h, UA, FA, pole.fromArray(p.eR), e);
    a.copy(h).addScaledVector(fore.copy(h).sub(e).normalize(), HAND), n.fromArray(p.wR).normalize();
    base.copy(a).addScaledVector(n, REACH[this.kit].base), tip.copy(a).addScaledVector(n, REACH[this.kit].tip);
  }

  blow(...o: Parameters<CrispBody['blow']>): void {
    const [x, y, z, turn, now, dt] = o, s = this.root.scale.x, l = this.last, w = this.was, c = this.chain, g = this.g;
    // The chain keeps its place in the world while he goes (a leap across the map, and it hangs afresh). It is stepped every
    // frame, the cloth not (body.ts), so it has its own word on where he was.
    const dx = (x - w.x) / s, dy = (y - w.y) / s, dz = (z - w.z) / s, c0 = Math.cos(w.a), s0 = Math.sin(w.a);
    if (!l.on || dt > 0.25 || Math.hypot(dx, dy, dz) > 1.5) c.lose();
    else c.carry(dx * c0 - dz * s0, dy, dx * s0 + dz * c0, Math.atan2(Math.sin(turn - w.a), Math.cos(turn - w.a)));
    Object.assign(w, { x, y, z, a: turn });
    c.step(dt, pin, fling, g, o[9] ?? 0), c.lay(g);
    g.ce.position.copy(g.bo.position), g.ce.quaternion.copy(g.bo.quaternion), g.ce.scale.setScalar(this.kit === 'flail' ? NONE : this.coal), g.ce.updateMatrix();
    if (this.kit !== 'flail') g.pa.position.copy(g.bo.position), g.pa.quaternion.copy(g.bo.quaternion), g.pa.updateMatrix();
    // (Nor is his vestment blown out like a bell by a roll.)
    const d = Math.hypot(x - l.x, y - l.y, z - l.z), most = MOST * s * dt;
    if (d > most && d < 1.5) (l.x = lerp(x, l.x, most / d)), (l.y = lerp(y, l.y, most / d)), (l.z = lerp(z, l.z, most / d));
    o[6] = Math.min(o[6], MOST);
    super.blow(...o);
    this.mark(), this.trailed(now);
  }
  /** Where light leaves him. */
  private mark(): void {
    const g = this.g, end = endOf(this.chain);
    if (this.gear.left) this.kit === 'flail' ? this.tip.copy(g.pa.position) : this.tip.copy(end);
    else if (this.kit === 'flail') this.tip.copy(end);
    else this.tip.set(0, this.kit === 'mace' ? -REACH.mace.tip : -REACH.censer.tip, 0).applyMatrix4(g.sw.matrix);
  }
  /** The streak behind what he swings, by where it has really been. */
  private trailed(now: number): void {
    const o = this.gear, r = REACH[this.kit], w = this.g.sw.matrix, p = this.chain.p, end = endOf(this.chain);
    this.root.updateMatrix();
    if (o.end === 'right') a.set(0, -r.base, 0).applyMatrix4(w), b.set(0, -r.tip, 0).applyMatrix4(w);
    else a.copy(p[3]), b.copy(end).addScaledVector(t.copy(end).sub(p[p.length - 2]).normalize(), this.chain.s.round);
    this.streak.see(o.end, now, a, b, this.root.matrix);
    if (now >= o.streak) this.streak.draw(this.trail, now, o.streak, this.root.matrix, o.broad);
  }

  /** The mark light leaves from, on today's figure (`bladeTip`: the effects ask where it is in the world), put where it leaves what is drawn. */
  lead(f: Pick<KnightFig, 'bladeTip'>): void {
    const o = f.bladeTip;
    if (!o) return;
    if (o.parent) o.removeFromParent();
    this.root.updateMatrix(), o.position.copy(this.tip).applyMatrix4(this.root.matrix);
  }
}
const endOf = (c: Chain): THREE.Vector3 => c.p[c.p.length - 1];
