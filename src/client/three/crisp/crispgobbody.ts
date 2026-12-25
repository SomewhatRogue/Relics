/**
 * The crisp goblin in a pose: the bones of crispgob.ts put where a plain pose (pose.ts) has them, elbows and knees
 * solved, the ball of the foot down when the heel lifts; the jaw, the ears and the eyes by the pose's `face`; the cuts
 * it has taken shown; its loincloth and scrap of cloak. A sort's own gear (gobarms.ts) is held by its own sums: gobbow.ts, gobboard.ts.
 */
import * as THREE from 'three';
import { CrispBody } from './body';
import { Cloth, type ClothSpec } from './cloth';
import { FA, GOB_PAINTS, HIPX, SHX, SHY, SN, TH, UA, gobPaint, gobShape } from './crispgob';
import { KITS, type GobSort } from './gobarms';
import { holdBoard } from './gobboard';
import { holdBow, type Bowed } from './gobbow';
import { dyed } from './gobmarks';
import { V, aim, clamp, joint, lerp } from './kit';
import { HIDE, RAG, TAG } from './paint';
import type { KP } from './pose';
import { onGrip } from './twohand';

const S = V(), h = V(), e = V(), t = V(), n = V(), k = V(), pole = V(), fwd = V(), fore = V(), hip = V(), foot = V(), fist = V(), line = V(), hold = V(), far = V(), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), eu = new THREE.Euler();
const RAG_CUT = [0.04, -0.05, 0.05, -0.04], CLOAK_CUT = [-0.08, 0.05, -0.04, 0.08, -0.03, -0.1];
/** The chest over the hips, the neck over the chest. */
const WAIST = 0.04, NECK_Y = 0.37, NECK_Z = 0.05;

export class CrispGoblin extends CrispBody {
  /** An archer's string and arrow (gobways.ts says). */
  readonly bowed: Bowed = { nock: 0, arrow: true, shiver: 9 };
  /** How much its left hand is on what the right one holds. */
  grip = 0;
  constructor(readonly sort: GobSort = '', marks = '') {
    super(gobShape(sort, marks), dyed(GOB_PAINTS, marks), TAG.foe);
    const g = this.g;
    g.hd.add(g.jw, g.erR, g.erL, g.eyR, g.eyL), g.ch.add(g.cu0, g.cu1, g.cu2);
    if (KITS[sort].holds === 'bow') g.bw.add(g.bU, g.bL);
    g.hd.scale.setScalar(1.2);
    for (const [b, s] of Object.entries(KITS[sort].build ?? {})) g[b].scale.set(...s);
    g.jw.position.set(0, -0.012, 0.02);
    for (const [E, Y, s] of [[g.erL, g.eyL, 1], [g.erR, g.eyR, -1]] as const) E.position.set(s * 0.118, 0.072, 0), Y.position.set(s * 0.062, 0.062, 0.198), (Y.rotation.z = s * 0.42);
    // Its rags: a tongue of cloth before and behind, a scrap of cloak. Where each hangs from and what it is kept off are worked
    // out once a pose (`hung`), not for every point at every step: they were most of what thirty goblins cost.
    const rag = (i: number, z: number, s: number, l: number): ClothSpec => this.hang(i, {
      cols: 4, rows: 4, paint: gobPaint(RAG), pleat: 0.01, drag: 0.93, len: (c) => l + RAG_CUT[c], width: () => 0.15,
    }, g.pel, (c, o) => o.set((c / 3 - 0.5) * 0.15, 0.01, z), 0, s, 0.08, 9);
    this.dress([new Cloth(rag(0, 0.085, 1, 0.27)), new Cloth(rag(1, -0.08, -1, 0.24)), new Cloth(this.hang(2, {
      cols: 6, rows: 5, paint: gobPaint(HIDE), pleat: 0.018, drag: 0.95, len: (c) => 0.44 + CLOAK_CUT[c], width: (r) => 0.28 + r * 0.12,
    }, g.ch, (c, o) => { const u = c / 5; o.set(lerp(-0.13, 0.15, u), 0.33 - Math.abs(u - 0.5) * 0.03, -0.075); }, 0.15, -1, 0.15, 0.34))]);
    // (The rags cast no shadow of their own: the body under them does, and thirty more draws into the shadow were dear.)
    this.root.children[this.root.children.length - 1].castShadow = false;
  }

  private hung: { bone: THREE.Bone; at: THREE.Vector3[]; pins: THREE.Vector3[]; off: THREE.Vector3; way: THREE.Vector3; y: number; s: number }[] = [];
  /** A cloth hung from `bone` at `at` (in the bone's space), kept `far` off its middle at height `y`, behind it or in front (`s`), where nearer it than `near`. */
  private hang(i: number, c: Omit<ClothSpec, 'pin' | 'out'>, bone: THREE.Bone, at: (i: number, o: THREE.Vector3) => void, y: number, s: number, far: number, near: number): ClothSpec {
    const all = Array.from({ length: c.cols }, (_, k) => { const o = V(); return at(k, o), o; }), h = (this.hung[i] = { bone, at: all, pins: all.map(() => V()), off: V(), way: V(), y, s }), { off, way, pins } = h, n2 = near * near;
    return {
      ...c, pin: (k, o) => void o.copy(pins[k]),
      out: (v) => {
        const x = v.x - off.x, u = v.y - off.y, z = v.z - off.z, d = x * way.x + u * way.y + z * way.z;
        if (d < far && x * x + u * u + z * z < n2) v.addScaledVector(way, (far - d) * 0.6);
      },
    };
  }
  /** Where they hang from, now its bones stand. */
  private rehang(): void {
    for (const h of this.hung) {
      h.at.forEach((a, k) => h.pins[k].copy(a).applyMatrix4(h.bone.matrix));
      h.way.set(0, 0, h.s).applyQuaternion(h.bone.quaternion), h.off.set(0, h.y, 0).applyQuaternion(h.bone.quaternion).add(h.bone.position);
    }
  }

  /** So many cuts on it (0 to 3). */
  cuts(many: number): void {
    const { cu0, cu1, cu2 } = this.g;
    cu0.scale.setScalar(many > 0 ? 1 : 0), cu1.scale.setScalar(many > 1 ? 1 : 0), cu2.scale.setScalar(many > 2 ? 1 : 0);
  }

  /** The chest's place and turn in a pose, into `m4`. */
  private chest(p: KP): THREE.Matrix4 {
    t.set(0, WAIST, 0).applyQuaternion(q.setFromEuler(eu.set(p.pr[0], p.pr[1], p.pr[2], 'YXZ'))).add(n.fromArray(p.pel));
    return m4.compose(t, q.setFromEuler(eu.set(p.ch[0], p.ch[1], p.ch[2], 'YXZ')), this.g.ch.scale);
  }
  /** One arm: the shoulder into S, the elbow into e, the hand (as far as it reaches) into h, the forearm's line into fore. */
  private arm(p: KP, chest: THREE.Matrix4, R: boolean, grip?: [number, number]): void {
    S.set((R ? -1 : 1) * SHX, SHY, 0).applyMatrix4(chest);
    h.fromArray(R ? p.hR : p.hL), pole.fromArray(R ? p.eR : p.eL);
    // (The left on the haft, from what the right was just left holding: `fist`, `line`.)
    if (grip) onGrip(fist, line, h, S, UA + FA - 0.03, grip[0], grip[1], far), h.lerp(far.addScaledVector(t.copy(far).sub(S).normalize(), -0.03), this.grip);
    joint(S, h, UA, FA, pole, e);
    fore.copy(h).sub(e).normalize();
  }
  blade(p: KP, base: THREE.Vector3, tip: THREE.Vector3): void {
    this.arm(p, this.chest(p), true);
    h.addScaledVector(fore, 0.03), n.fromArray(p.wR).normalize();
    const [a, b] = KITS[this.sort].edge;
    base.copy(h).addScaledVector(n, a), tip.copy(h).addScaledVector(n, b);
  }

  pose(p: KP): void {
    const g = this.g, f = p.face;
    g.pel.position.fromArray(p.pel), g.pel.rotation.set(p.pr[0], p.pr[1], p.pr[2], 'YXZ'), g.pel.updateMatrix();
    g.ch.position.set(0, WAIST, 0).applyMatrix4(g.pel.matrix), g.ch.rotation.set(p.ch[0], p.ch[1], p.ch[2], 'YXZ'), g.ch.updateMatrix();
    g.hd.position.set(0, NECK_Y, NECK_Z).applyMatrix4(g.ch.matrix), g.hd.rotation.set(p.hd[0], p.hd[1], p.hd[2], 'YXZ');
    g.jw.rotation.x = f[0];
    g.erL.rotation.set(0, 0.45 - f[1] * 0.5, 0.12 + f[2]), g.erR.rotation.set(0, -0.45 + f[1] * 0.5, -0.12 - f[2]);
    g.eyR.scale.set(f[3], f[4], 1), g.eyL.scale.set(f[3], f[4], 1);
    this.leg(p, 'R'), this.leg(p, 'L'), this.rehang();
    fwd.set(0, 0, 1);
    this.arm(p, g.ch.matrix, true);
    aim(g.uaR, S, e, fwd), aim(g.faR, e, h, t.copy(pole).negate());
    // The knife hand turned to the knife, the knife a little down the palm.
    n.fromArray(p.wR).normalize();
    aim(g.haR, h, t.copy(h).add(fore), n);
    h.addScaledVector(fore, 0.03);
    aim(g.kn, h, t.copy(h).add(n), k.set(0, 0, 1).addScaledVector(fore, 0.5));
    fist.copy(h), line.copy(n);
    const { holds, grip } = KITS[this.sort];
    this.arm(p, g.ch.matrix, false, grip);
    aim(g.uaL, S, e, fwd), aim(g.faL, e, h, t.copy(pole).negate());
    // Both on one haft; or the free one open, its claws reaching on ahead.
    if (grip && this.grip > 0.5) return aim(g.haL, h, t.copy(h).add(fore), line);
    if (!holds) return k.set(0, -0.2, 1).lerp(fore, 0.6).add(h), aim(g.haL, h, k, t.set(0, -1, 0.4));
    // Or shut on what it carries (`sh`: the way a bow stands, the way a board faces).
    n.fromArray(p.sh).normalize(), aim(g.haL, h, t.copy(h).add(fore), n), hold.copy(h).addScaledVector(fore, 0.03);
    holds === 'bow' ? holdBow(g, hold, fist, n, fore, line, this.bowed) : holdBoard(g, hold, n, p.ch[2] * 0.6);
  }
  private leg(p: KP, s: 'R' | 'L'): void {
    const g = this.g, x = s === 'R' ? -1 : 1, f = s === 'R' ? p.fR : p.fL, F = g['ft' + s];
    hip.set(x * HIPX, 0, 0).applyMatrix4(g.pel.matrix);
    F.rotation.set(f[3], f[4], 0, 'YXZ');
    foot.set(f[0], f[1] + 0.045 + Math.max(0, Math.sin(f[3])) * 0.09, f[2]);
    // (Knees bend the way the feet point; laid out flat, they go over with it.)
    const lean = Math.sign(p.pr[0]) * clamp(Math.abs(p.pr[0]) - 0.7, 0, 9);
    q.setFromEuler(eu.set(lean, 0, 0)), fwd.set(Math.sin(f[4]), 0.05, Math.cos(f[4])).applyQuaternion(q);
    joint(hip, foot, TH, SN, t.set(Math.sin(f[4]) + x * 0.5, 0.15, Math.cos(f[4])).applyQuaternion(q), k);
    F.position.copy(foot);
    aim(g['th' + s], hip, k, fwd), aim(g['sn' + s], k, foot, fwd);
  }
}
