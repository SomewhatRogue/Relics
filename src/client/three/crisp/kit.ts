/**
 * The shapes a crisp body is built from (ported from docs/mocks/hd-figures/kit.ts): lofts, pushed balls, bevelled cuts
 * and horns, each put on a bone and given a paint. A whole body is one geometry (`Sculpt.geometry`): the bone and the
 * paint ride in the vertices, so it draws once. Also the posing sums: `aim` and `joint`.
 */
import * as THREE from 'three';
import type { Ramp } from './paint';

export const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
export const clamp = (k: number, a = 0, b = 1) => Math.min(b, Math.max(a, k));
export const smooth = (k: number) => k * k * (3 - 2 * k);
type N3 = [number, number, number];

/** Where a shape goes: a bone of a body being sculpted. */
export interface Part { s: Sculpt; bone: number }

/** A body in the making. `paints` is its palette, in the order the paint numbers in the vertices mean. */
export class Sculpt {
  private pos: number[] = [];
  private nor: number[] = [];
  private pai: number[] = [];
  private bon: number[] = [];
  private idx: number[] = [];
  constructor(private paints: readonly Ramp[]) {}

  /** `flat`: faces keep hard edges. `two`: seen from behind as well. */
  add(p: Part, r: Ramp, g0: THREE.BufferGeometry, o: { flat?: boolean; two?: boolean; at?: N3; rot?: N3 } = {}): void {
    const g = o.flat && g0.index ? g0.toNonIndexed() : g0, paint = this.paints.indexOf(r);
    if (paint < 0) throw new Error('crisp: a paint not in this body\'s palette');
    if (o.flat || !g.getAttribute('normal')) g.computeVertexNormals();
    g.applyMatrix4(new THREE.Matrix4().compose(V(...(o.at ?? [0, 0, 0])), new THREE.Quaternion().setFromEuler(new THREE.Euler(...(o.rot ?? [0, 0, 0]))), V(1, 1, 1)));
    const a = g.getAttribute('position'), n = g.getAttribute('normal'), ix = g.index ? [...(g.index.array as Uint16Array)] : Array.from({ length: a.count }, (_, i) => i);
    for (const s of o.two ? [1, -1] : [1]) {
      const b = this.pai.length;
      for (let i = 0; i < a.count; i++) {
        this.pos.push(a.getX(i), a.getY(i), a.getZ(i)), this.nor.push(n.getX(i) * s, n.getY(i) * s, n.getZ(i) * s);
        this.pai.push(paint), this.bon.push(p.bone, 0, 0, 0);
      }
      for (let i = 0; i < ix.length; i += 3) this.idx.push(b + ix[i], b + ix[i + (s > 0 ? 1 : 2)], b + ix[i + (s > 0 ? 2 : 1)]);
    }
  }

  geometry(): THREE.BufferGeometry {
    const g = new THREE.BufferGeometry(), n = this.pai.length, w = new Float32Array(n * 4);
    for (let i = 0; i < n; i++) w[i * 4] = 1;
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.pos, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(this.nor, 3));
    g.setAttribute('paint', new THREE.Float32BufferAttribute(this.pai, 1));
    g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(this.bon, 4));
    g.setAttribute('skinWeight', new THREE.BufferAttribute(w, 4));
    g.setIndex(this.idx);
    return g;
  }
}

/** A body's shape: its bones' names and its sculpted geometry. Made once and kept. */
export interface Shape { bones: readonly string[]; geo: THREE.BufferGeometry }
export function sculpt(bones: readonly string[], paints: readonly Ramp[], make: (p: Record<string, Part>) => void): Shape {
  const s = new Sculpt(paints);
  make(Object.fromEntries(bones.map((b, bone) => [b, { s, bone }])));
  return { bones, geo: s.geometry() };
}

/** One ring of a lofted form: height, half width, half depth, centre, squareness, and a ridge pushed out in front. */
export type Ring = [y: number, rx: number, rz: number, cx?: number, cz?: number, sq?: number, ridge?: number];
/** A form drawn through rings along y: limbs, plates, boots, heads. Smooth round, creased where a new loft starts. */
export function loft(p: Part, r: Ramp, rings: Ring[], o: { seg?: number; flat?: boolean; open?: boolean; at?: N3; rot?: N3; /** Only part of the way round (a waistcoat open in front). */ from?: number; to?: number } = {}): void {
  const seg = o.seg ?? 16, pos: number[] = [], idx: number[] = [], a0 = o.from ?? 0, a1 = o.to ?? Math.PI * 2;
  rings.forEach(([y, rx, rz, cx = 0, cz = 0, sq = 2, ridge = 0]) => {
    for (let i = 0; i <= seg; i++) {
      const a = a0 + ((a1 - a0) * i) / seg, c = Math.cos(a), s = Math.sin(a), e = 2 / sq;
      pos.push(Math.sign(s) * Math.abs(s) ** e * rx + cx, y, Math.sign(c) * Math.abs(c) ** e * rz + cz + ridge * Math.max(0, c) ** 10);
    }
  });
  const w = seg + 1, up = rings.length > 1 && rings[1][0] > rings[0][0];
  for (let j = 0; j < rings.length - 1; j++) for (let i = 0; i < seg; i++) {
    const a = j * w + i, b = a + 1, c = a + w, d = c + 1;
    up ? idx.push(a, b, c, b, d, c) : idx.push(a, c, b, b, c, d);
  }
  if (!o.open) for (const [j, flip] of [[0, up], [rings.length - 1, !up]] as const) {
    const b = pos.length / 3, [y, , , cx = 0, cz = 0] = rings[j];
    pos.push(cx, y, cz);
    const f = pos.length / 3;
    for (let i = 0; i <= seg; i++) pos.push(pos[(j * w + i) * 3], y, pos[(j * w + i) * 3 + 2]);
    for (let i = 0; i < seg; i++) flip ? idx.push(b, f + i + 1, f + i) : idx.push(b, f + i, f + i + 1);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  // (The seam closed: the first and last points of a ring share a normal.)
  const n = g.getAttribute('normal');
  if (a1 - a0 > 6.2) for (let j = 0; j < rings.length; j++) {
    const a = j * w, b = a + seg, v = V(n.getX(a) + n.getX(b), n.getY(a) + n.getY(b), n.getZ(a) + n.getZ(b)).normalize();
    n.setXYZ(a, v.x, v.y, v.z), n.setXYZ(b, v.x, v.y, v.z);
  }
  p.s.add(p, r, g, o);
}
/** A ball pushed into shape by `f`. */
export function blob(p: Part, r: Ramp, s: N3, at: N3, rot: N3 = [0, 0, 0], f?: (v: THREE.Vector3) => void, flat = false, seg = 14, rows = 10): void {
  const g = new THREE.SphereGeometry(1, seg, rows), q = g.getAttribute('position'), v = V();
  for (let i = 0; i < q.count; i++) {
    v.fromBufferAttribute(q, i);
    f?.(v);
    q.setXYZ(i, v.x * s[0], v.y * s[1], v.z * s[2]);
  }
  g.computeVertexNormals();
  p.s.add(p, r, g, { at, rot, flat });
}
/** A flat cut shape with a bevel: blades, guards, trims, teeth. `thin`: how much of its thickness it loses for each unit out along x. */
export function cut(p: Part, r: Ramp, pts: [number, number][], d: number, at: N3 = [0, 0, 0], rot: N3 = [0, 0, 0], bevel = 0, thin = 0): void {
  const g = new THREE.ExtrudeGeometry(new THREE.Shape(pts.map(([a, b]) => new THREE.Vector2(a, b))), { depth: d, bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 1 });
  g.translate(0, 0, -d / 2);
  const q = g.getAttribute('position');
  if (thin) for (let i = 0; i < q.count; i++) q.setZ(i, q.getZ(i) * Math.max(0, 1 - thin * Math.abs(q.getX(i))));
  p.s.add(p, r, g, { at, rot, flat: true });
}
export function horn(p: Part, r: Ramp, rad: number, h: number, at: N3, rot: N3, bend = 0, seg = 8): void {
  loft(p, r, Array.from({ length: 6 }, (_, i): Ring => { const k = i / 5, w = Math.max(0.002, rad * (1 - k)); return [h * k, w, w, 0, bend * k * k]; }), { seg, at, rot });
}

/** A small sharp point, no more than it needs: teeth, claws, spurs, where a horn's rounding would never show. */
export function thorn(p: Part, r: Ramp, rad: number, h: number, at: N3, rot: N3, bend = 0, seg = 4): void {
  loft(p, r, bend ? [[0, rad, rad], [h * 0.5, rad * 0.6, rad * 0.6, 0, bend * 0.25], [h, 0.002, 0.002, 0, bend]] : [[0, rad, rad], [h, 0.002, 0.002]], { seg, at, rot, open: true });
}

const A = V(), B = V(), C = V(), M4 = new THREE.Matrix4();
/** Stand a bone at `from` with its -y toward `to` and its front (+z) as near `front` as it goes. */
export function aim(o: THREE.Object3D, from: THREE.Vector3, to: THREE.Vector3, front: THREE.Vector3): void {
  A.copy(from).sub(to).normalize();
  B.crossVectors(A, front);
  if (B.lengthSq() < 1e-6) B.set(1, 0, 0);
  B.normalize();
  C.crossVectors(B, A).normalize();
  o.position.copy(from);
  o.quaternion.setFromRotationMatrix(M4.makeBasis(B, A, C));
}
const D3 = V(), PL = V();
/** The elbow or knee between `a` and `b`, bent toward `pole`; `b` pulled in if it is out of reach. */
export function joint(a: THREE.Vector3, b: THREE.Vector3, l1: number, l2: number, pole: THREE.Vector3, out: THREE.Vector3): THREE.Vector3 {
  const d = D3.copy(b).sub(a), max = (l1 + l2) * 0.995;
  let D = d.length() || 1e-4;
  if (D > max) b.copy(a).addScaledVector(d, max / D), d.copy(b).sub(a), (D = max);
  // (Folded tighter than the two bones can: the hand held off by as much as they need.)
  else if (D < Math.abs(l1 - l2) + 0.02) D = Math.abs(l1 - l2) + 0.02;
  d.normalize();
  const x = (l1 * l1 - l2 * l2 + D * D) / (2 * D), h = Math.sqrt(Math.max(0, l1 * l1 - x * x));
  PL.copy(pole).addScaledVector(d, -pole.dot(d)).normalize();
  return out.copy(a).addScaledVector(d, x).addScaledVector(PL, h);
}
