/**
 * The loose pieces of a dead goblin (gobdeaths.ts): a head, an arm with the knife still in it, a board, a bow. Each is some of the
 * body's own bones let go together: thrown on a true arc, turning, down with a hop, and at rest on its flattest side ON the
 * ground, whatever its shape: how low it reaches is measured off its own points, so nothing lies in the air or stands on end.
 */
import * as THREE from 'three';
import { V, type Shape } from './kit';

/** How fast things fall, in the goblin's own units a second a second; how much of a landing's speed comes back up; how far it skids. */
export const FALLS = 13;
const HOP = 0.24, SKID = 0.12;
/** Bones too soft or too small to hold a piece up off the ground. */
const SOFT = new Set(['erR', 'erL', 'eyR', 'eyL', 'cu0', 'cu1', 'cu2', 'sU', 'sL']);

/** Every bone's outermost points: enough of them to say how low it reaches, turned any way. Worked out once a shape. */
type Hull = Map<string, Float32Array>;
const hulls = new WeakMap<Shape, Hull>();
const WAYS = (() => { const o: number[][] = []; for (const x of [-1, 0, 1]) for (const y of [-1, 0, 1]) for (const z of [-1, 0, 1]) if (x || y || z) o.push([x, y, z]); return o; })();
export function hullOf(s: Shape): Hull {
  let h = hulls.get(s);
  if (h) return h;
  const P = s.geo.getAttribute('position'), B = s.geo.getAttribute('skinIndex'), n = s.bones.length, far = new Float32Array(n * 26).fill(-1e9), at = new Int32Array(n * 26).fill(-1);
  for (let i = 0; i < P.count; i++) {
    const b = B.getX(i) * 26, x = P.getX(i), y = P.getY(i), z = P.getZ(i);
    for (let k = 0; k < 26; k++) { const w = WAYS[k], d = x * w[0] + y * w[1] + z * w[2]; if (d > far[b + k]) (far[b + k] = d), (at[b + k] = i); }
  }
  hulls.set(s, (h = new Map()));
  s.bones.forEach((name, b) => {
    if (at[b * 26] < 0 || SOFT.has(name)) return;
    const one = [...new Set(at.subarray(b * 26, b * 26 + 26))];
    h!.set(name, new Float32Array(one.flatMap((i) => [P.getX(i), P.getY(i), P.getZ(i)])));
  });
  return h;
}
type Bones = Record<string, THREE.Bone>;
const m = new THREE.Matrix4(), v = V();
/** The points of `names` (and whatever rides on them), each where it now stands, handed to `fn`. */
export function points(g: Bones, h: Hull, names: readonly string[], fn: (v: THREE.Vector3) => void): void {
  const one = (o: THREE.Object3D, name: string, up: THREE.Matrix4 | null): void => {
    o.updateMatrix();
    const mine = up ? new THREE.Matrix4().multiplyMatrices(up, o.matrix) : m.copy(o.matrix).clone(), p = h.get(name);
    if (p) for (let i = 0; i < p.length; i += 3) fn(v.set(p[i], p[i + 1], p[i + 2]).applyMatrix4(mine));
    for (const c of o.children) { const k = Object.keys(g).find((q) => g[q] === c); if (k && !SOFT.has(k)) one(c, k, mine); }
  };
  for (const n of names) if (g[n]) one(g[n], n, null);
}

/** How low these reach as they stand (none of what rides on them): the body's own weight on the ground. */
export function lowest(g: Bones, h: Hull, names: readonly string[]): number {
  let y = 1e9;
  for (const n of names) {
    const p = h.get(n), o = g[n];
    if (!p || !o || !o.scale.x) continue;
    o.updateMatrix();
    const [, a, , , , b, , , , c, , , , e] = o.matrix.elements;
    for (let i = 0; i < p.length; i += 3) y = Math.min(y, p[i] * a + p[i + 1] * b + p[i + 2] * c + e);
  }
  return y;
}

/** How a piece goes: its way (the goblin's space, a second), how many whole turns over it makes on top of coming to lie, about which axis, and which of its own axes ends upright if not its thinnest. */
export interface Toss { v: [number, number, number]; turns: number; axis?: [number, number, number]; up?: [number, number, number]; /** Later than the blow (s). */ wait?: number }
const Y = V(0, 1, 0), q = new THREE.Quaternion(), qs = new THREE.Quaternion(), d = V(), e = V();
const DIRS = (() => { const o: THREE.Vector3[] = []; for (let i = 0; i < 48; i++) { const y = (i + 0.5) / 48, a = i * 2.399963, r = Math.sqrt(1 - y * y); o.push(V(Math.cos(a) * r, y, Math.sin(a) * r)); } o.push(V(1), V(0, 0, 1), V(0, 1)); return o; })();

export class Piece {
  private rp: THREE.Vector3[] = [];
  private rq: THREE.Quaternion[] = [];
  private pts: Float32Array;
  private c0 = V();
  private q0 = new THREE.Quaternion();
  private q1 = new THREE.Quaternion();
  private spin: THREE.Vector3;
  private at = V();
  /** When it lands, how long it hops, and how high it then lies: worked out against the ground where it comes down. */
  private down = 0; private hop = 0; private lie = 0;
  /** Where it is now (the goblin's space), for its blood. */
  readonly now = V();
  constructor(g: Bones, hull: Hull, readonly names: readonly string[], private toss: Toss, seed: number, floor: (x: number, z: number) => number) {
    const list = names.filter((n) => g[n]), all: number[] = [], lo = V(1e9, 1e9, 1e9), hi = V(-1e9, -1e9, -1e9);
    points(g, hull, list, (p) => (all.push(p.x, p.y, p.z), lo.min(p), hi.max(p)));
    this.names = list;
    this.c0.addVectors(lo, hi).multiplyScalar(0.5), this.q0.copy(g[list[0]].quaternion);
    q.copy(this.q0).invert();
    for (const n of list) this.rp.push(g[n].position.clone().sub(this.c0).applyQuaternion(q)), this.rq.push(q.clone().multiply(g[n].quaternion));
    this.pts = new Float32Array(all.length);
    for (let i = 0; i < all.length; i += 3) d.set(all[i], all[i + 1], all[i + 2]).sub(this.c0).applyQuaternion(q).toArray(this.pts, i);
    // At rest: the way it is thinnest stood upright, the nearer way up of the two, turned a little as it fell.
    let up = toss.up ? V(...toss.up) : Y, thin = 1e9;
    if (!toss.up) for (const w of DIRS) { let a = 1e9, b = -1e9; for (let i = 0; i < this.pts.length; i += 3) { const k = this.pts[i] * w.x + this.pts[i + 1] * w.y + this.pts[i + 2] * w.z; k < a && (a = k), k > b && (b = k); } if (b - a < thin) (thin = b - a), (up = w); }
    d.copy(up).applyQuaternion(this.q0);
    qs.setFromUnitVectors(d, d.y < 0 ? e.set(0, -1, 0) : Y);
    this.q1.copy(qs).multiply(this.q0).premultiply(q.setFromAxisAngle(Y, ((seed * 0.37) % 1) * 2 - 1));
    this.spin = V(...(toss.axis ?? [-1, 0, 0.2])).normalize();
    // Down where the arc meets the ground there.
    const vy = toss.v[1], low = this.low(this.q1);
    for (let i = 0, t = 0.3; i < 3; i++) { this.lie = floor(this.c0.x + toss.v[0] * t, this.c0.z + toss.v[2] * t) - low; this.down = t = Math.max(0.05, (vy + Math.sqrt(Math.max(0, vy * vy + 2 * FALLS * (this.c0.y - this.lie)))) / FALLS); }
    this.hop = (2 * HOP * Math.max(0, FALLS * this.down - vy)) / FALLS;
  }
  /** Its lowest point under its middle, turned `r`. */
  private low(r: THREE.Quaternion): number {
    let y = 1e9;
    const { x, y: b, z, w } = r, X = 2 * (x * b + w * z), Yy = 1 - 2 * (x * x + z * z), Z = 2 * (b * z - w * x), p = this.pts;
    for (let i = 0; i < p.length; i += 3) y = Math.min(y, p[i] * X + p[i + 1] * Yy + p[i + 2] * Z);
    return y;
  }
  /** Still for good by this long after the blow. */
  get still(): number { return (this.toss.wait ?? 0) + this.down + this.hop + 0.1; }
  /** When it hits the ground. */
  get lands(): number { return (this.toss.wait ?? 0) + this.down; }
  /** Put its bones where it is `u` seconds after the blow; `floor` the ground's height at a spot. */
  put(g: Bones, u: number, floor: (x: number, z: number) => number): void {
    const { toss: { v: go, turns, wait = 0 }, at, down, hop } = this, t = Math.max(0, u - wait), k = Math.min(1, t / down), late = Math.max(0, t - down), h = Math.min(1, late / Math.max(0.01, hop));
    const on = Math.min(t, down) + (1 - (1 - h) ** 2) * SKID;
    at.set(this.c0.x + go[0] * on, 0, this.c0.z + go[2] * on);
    qs.copy(this.q0).slerp(this.q1, k), q.setFromAxisAngle(this.spin, turns * Math.PI * 2 * k + (late > 0 && h < 1 ? Math.sin(h * Math.PI) * 0.3 * Math.sign(turns || 1) : 0)), qs.premultiply(q);
    const low = floor(at.x, at.z) - this.low(qs);
    at.y = late > 0 ? low + hop * hop * FALLS * 0.5 * h * (1 - h) : Math.max(low, this.c0.y + go[1] * t - (FALLS * t * t) / 2);
    this.now.copy(at);
    this.names.forEach((n, i) => { const b = g[n]; b.quaternion.copy(qs).multiply(this.rq[i]), b.position.copy(this.rp[i]).applyQuaternion(qs).add(at); });
  }
}
