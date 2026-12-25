/**
 * The crisp Rogue in a pose: rogueshape.ts's bones put where a plain pose (pose.ts) has them. In a pose of his, `wR` is the way the right
 * blade points and `sh` the way the left one does (or the far end of the blowpipe), and `face` is [how much of the pipe is at his mouth, how far what was in his left hand is let go on the ground].
 * Every blade shows its broad side to the camera, whichever way he is turned, so it takes the light. A short cloak and the two torn ends
 * of his wrap are cloth (cloth.ts).
 */
import * as THREE from 'three';
import type { Swing } from '../../../shared/tuning';
import type { Hero } from '../../../sim/types';
import type { KnightFig } from '../knight3d';
import { CrispBody } from './body';
import { Cloth } from './cloth';
import { V, aim, clamp, lerp, smooth } from './kit';
import type { Ramp } from './paint';
import { KNIFE_LIES, PIPE_LIES, letGo } from './letgo';
import { newPose, type KP } from './pose';
import { BY, EDGES, PIPE, SLUNG, type RogueKit } from './roguearms';
import { ghostOf } from './rogueghost';
import { arm, fistIn, leg, type Side } from './roguelimbs';
import { RogueMoves } from './roguemoves';
import { D, ROGUE_PAINTS, roguePaint } from './roguepaint';
import { NKY, rogueShape } from './rogueshape';
import { RogueTrail } from './roguetrail';

/** What he has where, this frame (roguemoves.ts says): never mixed. */
export interface RogueGear {
  /** His weapons in his hands or put by; where they were before, and how far they have gone over (0 to 1). */
  at: 'hand' | 'away'; was: 'hand' | 'away'; over: number;
  /** The blade in his right hand (a thrown one is gone from it a moment). How far the claws are out. How far he is gone into the dark. */
  right: boolean; claws: number; dark: number;
  /** Today's figure is being read: it does not say which way the left blade points. */
  read: boolean;
}
export const newRogueGear = (): RogueGear => ({ at: 'hand', was: 'hand', over: 1, right: true, claws: 1, dark: 0, read: false });

/** As fast as his cloth is ever carried through the air (his own units a second): a dash would pull it out into ribbons. */
const MOST = 5.5;
const h = V(), t = V(), n = V(), a = V(), b = V(), nrm = V(), off = V(), fore = V(), eye = V(), q = new THREE.Quaternion(), q2 = new THREE.Quaternion();
const RAGS = [0.02, 0.1, -0.04, 0.07, -0.05, 0.12, -0.02, 0.06, -0.03];

export class CrispRogue extends CrispBody {
  readonly gear = newRogueGear();
  readonly moves: RogueMoves;
  readonly rakes: RogueTrail;
  readonly fist = { R: V(), L: V() };
  private readonly fore = { R: V(), L: V() };
  private readonly spare = newPose();
  private readonly ghost = ghostOf(this);
  constructor(readonly kit: RogueKit = 'daggers', paints: readonly Ramp[] = ROGUE_PAINTS, mask = false) {
    super(rogueShape(kit, mask), paints);
    (this.moves = new RogueMoves(kit, this.gear)), (this.rakes = new RogueTrail(this.wear)), this.root.add(this.rakes.mesh);
    const g = this.g;
    // (Kept between `near` and `far` behind a bone's middle: off his back, and under the straps.)
    const lie = (v: THREE.Vector3, o: THREE.Bone, y: number, near: number, far: number, tall: number): void => {
      nrm.set(0, 0, -1).applyQuaternion(o.quaternion), off.set(0, y, 0).applyQuaternion(o.quaternion).add(o.position);
      if (Math.abs(v.y - off.y) > tall) return;
      const at = (v.x - off.x) * nrm.x + (v.y - off.y) * nrm.y + (v.z - off.z) * nrm.z;
      if (at < near) v.addScaledVector(nrm, (near - at) * 0.6);
      else if (at > far) v.addScaledVector(nrm, (far - at) * 0.5);
    };
    const tail = (x: number, long: number, wide: number): Cloth => new Cloth({
      cols: 3, rows: 8, paint: roguePaint(D.WRAP), pleat: 0.012, drag: 0.95,
      pin: (i, o) => void o.set(x + (i - 1) * wide * 0.4, 0.47 - Math.abs(i - 1) * 0.02, -0.12).applyMatrix4(g.ch.matrix),
      len: (i) => long + (i - 1) * 0.05, width: (j) => wide * (1 + j * 0.35), out: (v) => { lie(v, g.ch, 0.2, 0.225, 9, 0.4), lie(v, g.pel, -0.05, 0.215, 9, 0.3); },
    });
    this.dress([new Cloth({
      cols: 9, rows: 7, paint: roguePaint(D.CLOAK), pleat: 0.026, drag: 0.94,
      pin: (i, o) => { const u = i / 4 - 1; o.set(u * 0.2, 0.36 - u * u * 0.03, -0.15 + u * u * 0.07).applyMatrix4(g.ch.matrix); },
      len: (i) => 0.44 + RAGS[i], width: (j) => 0.42 + j * 0.36, out: (v) => { lie(v, g.ch, 0.18, 0.168, 0.32, 0.3), lie(v, g.pel, 0, 0.16, 9, 0.2); },
    }), tail(0.05, 0.66, 0.085), tail(-0.045, 0.5, 0.075)]);
  }

  pose(p: KP, _stowed = false, _bare = false): void {
    const g = this.g, o = this.gear, r = this.root.rotation.y;
    // (The way to the camera, in his own space.)
    eye.set(-0.93 * Math.sin(r), 0.36, 0.93 * Math.cos(r));
    g.pel.position.fromArray(p.pel), g.pel.rotation.set(p.pr[0], p.pr[1], p.pr[2], 'YXZ'), g.pel.updateMatrix();
    g.ch.position.set(0, 0.1, 0).applyMatrix4(g.pel.matrix), g.ch.rotation.set(p.ch[0], p.ch[1], p.ch[2], 'YXZ'), g.ch.updateMatrix();
    g.hd.position.set(0, NKY, 0.014).applyMatrix4(g.ch.matrix), g.hd.rotation.set(p.hd[0], p.hd[1], p.hd[2], 'YXZ'), g.hd.updateMatrix();
    leg(g, p, 'R'), leg(g, p, 'L');
    arm(g, p, 'R', h.fromArray(p.hR), this.fist.R, this.fore.R), this.wield(p, 'R');
    if (this.kit === 'poisoner') this.pipe(p);
    else arm(g, p, 'L', h.fromArray(p.hL), this.fist.L, this.fore.L), this.wield(p, 'L');
    for (const x of Object.values(g)) x.updateMatrix();
  }

  /** The way a blade points in this pose. (The claws are fast to the knuckles: they go half the way the arm does.) */
  private way(p: KP, s: Side, f: THREE.Vector3, out: THREE.Vector3): THREE.Vector3 {
    if (s === 'L' && this.gear.read) return out.copy(f).multiplyScalar(this.kit === 'rapier' ? 1 : -1);
    out.fromArray(s === 'R' ? p.wR : p.sh).normalize();
    return this.kit === 'rapier' ? out.multiplyScalar(0.62).addScaledVector(f, 0.38).normalize() : out;
  }

  /** The hilt in his fist, or on his hip, or on its way between; the blade with it. */
  private wield(p: KP, s: Side, by = this.kit === 'poisoner' ? BY.S : BY[s]): void {
    const o = this.gear, g = this.g, w = s === 'R' ? g.hr : g.hl, edge = s === 'R' ? g.br : g.bl, claws = this.kit === 'rapier', u = claws ? 1 : smooth(clamp(o.over));
    const at = (where: RogueGear['at']): void => {
      if (where === 'hand' || claws) return aim(w, this.fist[s], t.copy(this.fist[s]).add(this.way(p, s, this.fore[s], n)), eye);
      a.fromArray(by[0]).applyMatrix4(g.pel.matrix), n.fromArray(by[1]).normalize().applyQuaternion(g.pel.quaternion);
      aim(w, a, t.copy(a).add(n), eye);
    };
    if (u < 1 && o.was !== o.at) at(o.was), b.copy(w.position), q2.copy(w.quaternion), at(o.at), w.position.lerpVectors(b, a.copy(w.position), u), w.quaternion.slerpQuaternions(q2, q.copy(w.quaternion), u);
    else at(o.at);
    if (s === 'L' && !claws && !o.read) letGo(w, KNIFE_LIES, p.face[1]);
    edge.position.copy(w.position), edge.quaternion.copy(w.quaternion);
    const out = claws ? Math.max(0.001, o.claws) : o.at === 'away' && u > 0.6 ? 0.001 : 1, gone = s === 'R' && !o.right;
    w.scale.setScalar(gone ? 0.001 : 1), gone ? edge.scale.setScalar(0.001) : claws && out > 0.03 ? edge.scale.set(1, out, 1) : edge.scale.setScalar(out);
  }

  /** The blowpipe: in his left hand, at his mouth with that hand along it, or across his back. */
  private pipe(p: KP): void {
    const g = this.g, o = this.gear, up = p.face[0], P = g.pp, u = smooth(clamp(o.over));
    n.fromArray(p.sh).normalize();
    b.set(0, 0.066, 0.145).applyMatrix4(g.hd.matrix);
    h.fromArray(p.hL);
    if (up > 0) h.lerp(t.copy(b).addScaledVector(n, PIPE.blown), up);
    arm(g, p, 'L', h, this.fist.L, this.fore.L);
    const at = (where: RogueGear['at']): void => {
      if (where === 'away') a.fromArray(SLUNG[0]).applyMatrix4(g.ch.matrix), n.fromArray(SLUNG[1]).normalize().applyQuaternion(g.ch.quaternion);
      else (this.gear.read ? n.copy(this.fore.L).negate() : n.fromArray(p.sh)).normalize(), a.copy(this.fist.L).addScaledVector(n, -PIPE.carried);
      // (On its way up it still runs from its mouthpiece through his fist.)
      if (where === 'hand' && up > 0) a.lerp(b.set(0, 0.066, 0.145).applyMatrix4(g.hd.matrix), up), n.copy(this.fist.L).sub(a).normalize();
      aim(P, a, t.copy(a).sub(n), eye);
    };
    at(o.at);
    if (u < 1 && o.was !== o.at) h.copy(P.position), q2.copy(P.quaternion), at(o.was), P.position.lerp(h, u), P.quaternion.slerp(q2, u);
    if (!o.read) letGo(P, PIPE_LIES, p.face[1]);
  }

  /** Where the right blade's two ends are in this pose. */
  blade(p: KP, base: THREE.Vector3, tip: THREE.Vector3): void { this.ends(p, 'R', base, tip); }
  private ends(p: KP, s: Side, base: THREE.Vector3, tip: THREE.Vector3): void {
    fistIn(p, s, a, fore), this.way(p, s, fore, n);
    const E = EDGES[this.kit];
    base.copy(a).addScaledVector(n, E.base), tip.copy(a).addScaledVector(n, E.tip);
  }

  /** What the cut under way leaves in the air, by the same keys that pose it; nothing when he is not cutting. */
  arc(h: Hero, s: Swing): void {
    const cut = this.moves.trails(h), was = this.moves.from, end = s.windup + s.active, last = Math.min(h.actT, end);
    this.rakes.mesh.visible = false;
    if (!cut || h.actT <= s.windup + 0.01 || h.actT > end + cut.hang) return;
    const from = Math.max(s.windup, h.actT - cut.long), p = this.spare;
    if (last - from < 0.012) return;
    const at = (r: number, k: number, base: THREE.Vector3, tip: THREE.Vector3): void => {
      this.moves.swing(p, { ...h, actT: from + (last - from) * k } as Hero, s, was), this.ends(p, cut.hands[r], base, tip);
      // (A thrust runs along itself: its streak is given a leaf's breadth about the point's own path.)
      if (cut.thrust) base.copy(tip), (tip.y += 0.03 + 0.06 * Math.sin(Math.PI * k ** 0.7)), (base.y -= 0.05 + 0.12 * Math.sin(Math.PI * k ** 0.7));
    };
    this.kit === 'rapier' ? this.rakes.marks(cut.hands.length, (r, k, tip) => at(r, k, b, tip), eye) : this.rakes.draw(cut.hands.length, at);
  }

  blow(...o: Parameters<CrispBody['blow']>): void {
    const [x, y, z, , , dt] = o, s = this.root.scale.x, l = this.last, d = Math.hypot(x - l.x, y - l.y, z - l.z), most = MOST * s * dt;
    if (d > most && d < 1.5) (l.x = lerp(x, l.x, most / d)), (l.y = lerp(y, l.y, most / d)), (l.z = lerp(z, l.z, most / d));
    o[6] = Math.min(o[6], MOST);
    super.blow(...o);
    // (Gone into the dark he is drawn down into his own shadow; the next frame's `stand` sets his size again.)
    const k = this.gear.dark;
    if (k > 0) this.root.scale.set(s * (1 + 0.25 * k), s * (1 - 0.8 * k), s * (1 + 0.25 * k));
  }

  /** The figure of today's lends its afterimages to this one (dashfx3d.ts draws them along his dash). */
  lend(f: Pick<KnightFig, 'root'>): void { f.root.userData.ghost = this.ghost; }
  dispose(): void { super.dispose(), this.ghost.mat.dispose(); }
}
