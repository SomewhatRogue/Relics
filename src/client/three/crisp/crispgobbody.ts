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
import { endsShape, type End } from './gobgore';
import { holdOdd, newOdd } from './gobheld';
import { dyed } from './gobmarks';
import { V, aim, clamp, joint, lerp } from './kit';
import { HIDE, RAG, TAG } from './paint';
import type { KP } from './pose';
import { onGrip } from './twohand';

const S = V(), h = V(), e = V(), t = V(), n = V(), k = V(), pole = V(), fwd = V(), fore = V(), hip = V(), foot = V(), fist = V(), line = V(), hold = V(), far = V(), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), eu = new THREE.Euler();
const RAG_CUT = [0.04, -0.05, 0.05, -0.04], CLOAK_CUT = [-0.08, 0.05, -0.04, 0.08, -0.03, -0.1];
/** Sorts under a dark load or dark plate: how much more of the lighter tones each takes far off (`dark`). */
const DARK: Partial<Record<GobSort, number>> = { stoker: 2, looter: 1.8, thief: 1.8, banner: 2.2, ironhide: 2.2, torch: 1.6, heavy: 1.4, oiler: 1.5 };
/** The chest over the hips, the neck over the chest. */
const WAIST = 0.04, NECK_Y = 0.37, NECK_Z = 0.05;

export class CrispGoblin extends CrispBody {
  /** An archer's string and arrow (gobways.ts says). */
  readonly bowed: Bowed = { nock: 0, arrow: true, shiver: 9 };
  /** Its horn, its flame, its flag, what it throws (gobheld.ts). */
  readonly odd = newOdd();
  /** Come apart: its rags lie over what is left of it and no more. */
  limp = false;
  /** How much its left hand is on what the right one holds. */
  grip = 0;
  constructor(readonly sort: GobSort = '', marks = '') {
    super(gobShape(sort, marks), dyed(GOB_PAINTS, marks, sort), TAG.gob);
    this.dark = marks.includes('oiled') ? 3.2 : DARK[sort] ?? (/ember|gorging|plated/.test(marks) ? 1.8 : 1);
    const g = this.g;
    g.hd.add(g.jw, g.erR, g.erL, g.eyR, g.eyL), g.ch.add(g.cu0, g.cu1, g.cu2);
    if (KITS[sort].holds === 'bow') g.bw.add(g.bU, g.bL);
    this.whole();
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

  /** All of it as big as it is alive, no raw ends showing: before it is first worn, and again after a death (crispfallen.ts). */
  whole(): void {
    const g = this.g;
    (this.limp = this.thrown = false), (this.away = this.wear.uFar.value = 0), Object.assign(this.odd, newOdd());
    for (const b of Object.values(g)) b.scale.setScalar(1);
    g.hd.scale.setScalar(1.2);
    for (const [b, s] of Object.entries(KITS[this.sort].build ?? {})) g[b].scale.set(...s);
    if (this.raw) this.root.remove(this.raw), (this.raw = null);
  }
  /** What shows where it has come apart (gobgore.ts): a skin of its own on the same bones, only ever on the dead. */
  private raw: THREE.SkinnedMesh | null = null;
  open(ends: readonly End[]): void {
    if (this.raw || !ends.length) return;
    const own = this.root.children.find((o): o is THREE.SkinnedMesh => (o as THREE.SkinnedMesh).isSkinnedMesh)!, m = (this.raw = new THREE.SkinnedMesh(endsShape(ends).geo, own.material));
    m.bind(own.skeleton, own.bindMatrix), (m.frustumCulled = false), m.layers.mask = own.layers.mask, this.root.add(m);
  }

  private away = 0;
  /** How much more of its light tones it needs far off than a plain one: a goblin black with oil, burnt, or under a dark load. */
  private readonly dark: number;
  /** Far off (0 to 1, crispgobs.ts): lighter in its paint, its eyes wider, and the pale thing it carries stouter, or at twenty tiles it is a hair. */
  far(k: number): void {
    k = Math.round(k * 8) / 8;
    if (k === this.away) return;
    (this.away = k), (this.wear.uFar.value = k * this.dark);
    if (!this.thrown) this.stout();
  }
  private stout(): void {
    const { kn, bU, bL } = this.g, w = 1 + (KITS[this.sort].stout ?? 0.5) * this.away;
    for (const b of [kn, bU, bL]) b?.scale.set(w, 1 + 0.06 * this.away, w);
  }

  private hung: { bone: THREE.Bone; at: THREE.Vector3[]; pins: THREE.Vector3[]; off: THREE.Vector3; way: THREE.Vector3; y: number; s: number }[] = [];
  /** A cloth hung from `bone` at `at` (in the bone's space), kept `far` off its middle at height `y`, behind it or in front (`s`), where nearer it than `near`. */
  private hang(i: number, c: Omit<ClothSpec, 'pin' | 'out'>, bone: THREE.Bone, at: (i: number, o: THREE.Vector3) => void, y: number, s: number, far: number, near: number): ClothSpec {
    const all = Array.from({ length: c.cols }, (_, k) => { const o = V(); return at(k, o), o; }), h = (this.hung[i] = { bone, at: all, pins: all.map(() => V()), off: V(), way: V(), y, s }), { off, way, pins } = h, n2 = near * near;
    return {
      ...c, pin: (k, o) => void o.copy(pins[k]),
      out: (v) => {
        const x = v.x - off.x, u = v.y - off.y, z = v.z - off.z, d = x * way.x + u * way.y + z * way.z;
        if (d < far && x * x + u * u + z * z < (this.limp ? 0.02 : n2)) v.addScaledVector(way, (far - d) * 0.6);
      },
    };
  }
  /** Where they hang from, now its bones stand. */
  rehang(): void {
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

  /** `top`: what the chest and all above it do, where that is another thing (cut in two: crispfallen.ts). */
  pose(p: KP, top?: KP | boolean): void {
    const g = this.g, under = p;
    if (typeof top === 'object') p = top;
    const f = p.face;
    g.pel.position.fromArray(under.pel), g.pel.rotation.set(under.pr[0], under.pr[1], under.pr[2], 'YXZ'), g.pel.updateMatrix();
    under === p ? g.ch.position.set(0, WAIST, 0).applyMatrix4(g.pel.matrix) : (this.chest(p), g.ch.position.copy(t)), g.ch.rotation.set(p.ch[0], p.ch[1], p.ch[2], 'YXZ'), g.ch.updateMatrix();
    if (g.sk) g.sk.position.copy(g.ch.position), g.sk.quaternion.copy(g.ch.quaternion);
    g.hd.position.set(0, NECK_Y, NECK_Z).applyMatrix4(g.ch.matrix), g.hd.rotation.set(p.hd[0], p.hd[1], p.hd[2], 'YXZ');
    g.jw.rotation.x = f[0];
    g.erL.rotation.set(0, 0.45 - f[1] * 0.5, 0.12 + f[2]), g.erR.rotation.set(0, -0.45 + f[1] * 0.5, -0.12 - f[2]);
    const wide = 1 + 0.55 * this.away;
    g.eyR.scale.set(f[3] * wide, f[4] * wide, 1), g.eyL.scale.set(f[3] * wide, f[4] * wide, 1);
    this.leg(under, 'R'), this.leg(under, 'L'), this.rehang();
    fwd.set(0, 0, 1);
    this.arm(p, g.ch.matrix, true);
    aim(g.uaR, S, e, fwd), aim(g.faR, e, h, t.copy(pole).negate());
    // The knife hand turned to the knife, the knife a little down the palm.
    n.fromArray(p.wR).normalize();
    aim(g.haR, h, t.copy(h).add(fore), n);
    h.addScaledVector(fore, 0.03);
    aim(g.kn, h, t.copy(h).add(n), k.set(0, 0, 1).addScaledVector(fore, 0.5));
    fist.copy(h), line.copy(n);
    this.lefty(p);
    const kit = KITS[this.sort], gone = kit.throws === 'kn' && this.odd.empty;
    if (gone !== this.thrown) (this.thrown = gone), gone ? g.kn.scale.setScalar(0) : this.stout();
    if (kit.bones && kit.holds !== 'bow' && kit.holds !== 'board') holdOdd(g, kit, hold, n, fore, p.ch[1], this.odd);
  }
  private thrown = false;
  /** The left arm, and what is in the hand at the end of it. */
  private lefty(p: KP): void {
    const g = this.g, { holds, grip } = KITS[this.sort];
    this.arm(p, g.ch.matrix, false, grip);
    aim(g.uaL, S, e, fwd), aim(g.faL, e, h, t.copy(pole).negate());
    // Both on one haft; or the free one open, its claws reaching on ahead.
    if (grip && this.grip > 0.5) return aim(g.haL, h, t.copy(h).add(fore), line);
    if (!holds) return k.set(0, -0.2, 1).lerp(fore, 0.6).add(h), aim(g.haL, h, k, t.set(0, -1, 0.4));
    // Or shut on what it carries (`sh`: the way a bow stands, the way a board faces, the way a thing hangs).
    n.fromArray(p.sh).normalize(), aim(g.haL, h, t.copy(h).add(fore), n), hold.copy(h).addScaledVector(fore, 0.03);
    if (holds === 'bow') holdBow(g, hold, fist, n, fore, line, this.bowed);
    else if (holds === 'board') holdBoard(g, hold, n, p.ch[2] * 0.6);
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
