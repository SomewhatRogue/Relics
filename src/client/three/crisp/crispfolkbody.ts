/**
 * A townsperson in a pose: the bones of folkshape.ts put where a plain pose (pose.ts) has them, their build seen to (wide shoulders, a belly
 * the hands go round, a stoop), the cloth hung (folkhang.ts), and what they are at work with put in their hands (folktools.ts): `gear.out`
 * says which things show. In their poses `wR` is the way what the right hand holds goes, `sh` the left.
 */
import * as THREE from 'three';
import { CrispBody } from './body';
import { BUILDS, FA, NKY, SN, SOLE, TH, UA, WAIST, type Build } from './folkkit';
import { Hang } from './folkhang';
import { folkPaints } from './folkpaint';
import { folkShape, reachOf, type Dress } from './folkshape';
import { mountOf, type Mount, type ToolName } from './folktools';
import { V, aim, joint, type Shape } from './kit';
import { TAG } from './paint';
import type { KP } from './pose';

const S = V(), h = V(), e = V(), t = V(), n = V(), k = V(), pole = V(), fwd = V(), fore = V(), hip = V(), foot = V(), q = new THREE.Quaternion(), q2 = new THREE.Quaternion(), eu = new THREE.Euler(), X = V(1, 0, 0);
const NONE = 0.0001, HAND = 0.035;
/** What is out now, and where a thing stood on the ground by them has been moved to (in their own space). */
export interface FolkGear { out: Set<ToolName>; lift: number }

/** Each one's two cuts, sculpted the first time they are wanted. (Those with a name are kept; a passer-by's goes when they do.) */
const shapes = new Map<string, Shape>();
const shapeOf = (key: string, d: Dress, far: boolean): Shape => {
  const id = key + (far ? ':far' : '');
  let s = shapes.get(id);
  if (!s) shapes.set(id, (s = folkShape(d, far)));
  return s;
};

export class CrispFolk extends CrispBody {
  readonly hang: Hang;
  readonly gear: FolkGear = { out: new Set(), lift: 0 };
  readonly w: Build;
  private readonly at: ReturnType<typeof reachOf>;
  private readonly tools: [ToolName, Mount, THREE.Bone][];
  private readonly body: THREE.SkinnedMesh;
  constructor(readonly key: string, readonly d: Dress, private far = false) {
    super(shapeOf(key, d, far), folkPaints(d.colours), TAG.foe);
    (this.w = BUILDS[d.build]), (this.at = reachOf(this.w)), (this.hang = new Hang(this.g)), (this.tools = (d.tools ?? []).map((x) => [x, mountOf(x), this.g[x]]));
    this.body = this.root.children.find((o) => (o as THREE.SkinnedMesh).isSkinnedMesh) as THREE.SkinnedMesh;
    // (No shadow of their own: a dark patch under them does, crispfolk.ts. And their bones are put by hand, once a pose.)
    this.body.castShadow = false, (this.trail.mesh.visible = false);
    for (const b of Object.values(this.g)) b.matrixAutoUpdate = false;
  }
  /** Drawn from a long way off: the same clothes with fewer sides and the small parts left off. */
  set distant(on: boolean) { if (on !== this.far) (this.far = on), (this.body.geometry = shapeOf(this.key, this.d, on).geo); }
  get distant(): boolean { return this.far; }

  pose(p: KP): void {
    const g = this.g, w = this.w, lie = Math.abs(p.pr[0]) > 0.9 || Math.abs(p.pr[2]) > 0.9;
    g.pel.position.fromArray(p.pel), g.pel.rotation.set(p.pr[0], p.pr[1], p.pr[2], 'YXZ');
    g.ch.position.set(0, WAIST, 0).applyQuaternion(g.pel.quaternion).add(g.pel.position), g.ch.rotation.set(p.ch[0], p.ch[1], p.ch[2], 'YXZ'), g.ch.updateMatrix();
    g.hd.position.set(0, NKY, 0.012).applyMatrix4(g.ch.matrix), g.hd.rotation.set(p.hd[0], p.hd[1], p.hd[2], 'YXZ'), g.hd.scale.setScalar(this.gear.out.has('stump') ? NONE : w.head);
    this.leg(p, 'R', lie), this.leg(p, 'L', lie);
    this.arm(p, 'R'), this.mount('R', p.wR);
    this.arm(p, 'L'), this.mount('L', p.sh);
    this.hang.set(lie);
    for (const [name, at, b] of this.tools) {
      const on = this.gear.out.has(name);
      if (at === 'ch' || at === 'pel') b.position.copy(g[at].position), b.quaternion.copy(g[at].quaternion);
      else if (at === 'root') b.position.set(0, name === 'drawn' ? this.gear.lift : 0, 0);
      b.scale.setScalar(on ? 1 : NONE);
    }
    for (const [b, o] of Object.entries(g)) if (b !== 'sk') o.updateMatrix();
  }
  /** Whatever that hand holds, laid along the way the pose says. */
  private mount(s: 'R' | 'L', way: number[]): void {
    n.fromArray(way);
    if (n.lengthSq() < 1e-6) n.set(0, 1, 0);
    n.normalize();
    for (const [, at, b] of this.tools) if (at === s) aim(b, h, t.copy(h).sub(n), k.set(0, 0, 1).addScaledVector(fore, 0.3));
  }
  private leg(p: KP, s: 'R' | 'L', lie: boolean): void {
    const g = this.g, x = s === 'R' ? -1 : 1, f = s === 'R' ? p.fR : p.fL, F = g['ft' + s];
    hip.set(x * this.at.hx, 0, 0).applyQuaternion(g.pel.quaternion).add(g.pel.position);
    foot.set(f[0], f[1] + SOLE + (f[3] > 0 ? Math.sin(f[3]) * 0.12 : 0), f[2]);
    lie ? q.copy(g.pel.quaternion) : q.setFromEuler(eu.set(p.pr[0] * 0.5, 0, 0));
    const a = lie ? 0 : f[4];
    fwd.set(Math.sin(a), 0, Math.cos(a)).applyQuaternion(q);
    joint(hip, foot, TH, SN, t.set(Math.sin(a) + x * 0.12, 0.1, Math.cos(a)).applyQuaternion(q), k);
    aim(g['th' + s], hip, k, fwd), aim(g['sn' + s], k, foot, fwd);
    F.position.copy(foot);
    if (lie) F.quaternion.copy(g['sn' + s].quaternion).multiply(q2.setFromAxisAngle(X, 0.5));
    else F.rotation.set(f[3], f[4], 0, 'YXZ');
  }
  /** One arm to its hand, out past his own breadth and belly. Leaves the fist in `h`. */
  private arm(p: KP, s: 'R' | 'L'): void {
    const g = this.g, R = s === 'R', w = this.w, o = R ? p.hR : p.hL;
    S.set((R ? -1 : 1) * this.at.sx, this.at.sy, -0.005).applyMatrix4(g.ch.matrix);
    h.fromArray(o), (h.x *= 1 + (w.wide - 1) * 0.75), (h.z += h.z > 0.08 ? w.belly * 1.1 + (w.deep - 1) * 0.1 : 0);
    joint(S, h, UA, FA, pole.fromArray(R ? p.eR : p.eL), e);
    fore.copy(h).sub(e).normalize();
    t.copy(S).add(h).multiplyScalar(0.5).sub(e);
    if (t.lengthSq() < 1e-4) t.copy(pole).negate();
    aim(g['ua' + s], S, e, t), aim(g['fa' + s], e, h, t);
    h.addScaledVector(fore, HAND);
  }
  dispose(): void {
    super.dispose();
    if (this.key[0] === '~') for (const id of [this.key, this.key + ':far']) shapes.get(id)?.geo.dispose(), shapes.delete(id);
  }
  blade(): void { /* (nobody here swings one.) */ }
}
