// Shapes and the pixel ramp material for the HD figures (a mock: nothing here is in the game).
import * as THREE from 'three';
export const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);

/** A material is five hand-picked tones, deep to glint, not a colour times a light. */
export interface Ramp { t: [number, number, number, number, number]; metal?: boolean; rim?: number; fl?: { value: number } }
const mats = new Map<Ramp, THREE.Material>();
export const KEY = V(-0.5, 0.78, 0.5).normalize();
export function mat(r: Ramp, flat = false, two = false): THREE.Material {
  const k = r as Ramp & { f?: THREE.Material; s?: THREE.Material };
  const slot = flat ? 'f' : 's';
  if (k[slot]) return k[slot]!;
  const m = new THREE.MeshLambertMaterial({ color: 0xffffff, flatShading: flat, side: two ? THREE.DoubleSide : THREE.FrontSide });
  const cols = r.t.map((h) => new THREE.Color(h));
  m.onBeforeCompile = (sh) => {
    sh.uniforms.ramp = { value: cols };
    sh.uniforms.uFl = r.fl ?? { value: 0 };
    sh.uniforms.metal = { value: r.metal ? 1 : 0 };
    sh.uniforms.rimC = { value: new THREE.Color(r.rim ?? r.t[3]) };
    sh.fragmentShader = 'uniform vec3 ramp[5]; uniform float metal; uniform float uFl; uniform vec3 rimC;\n' + sh.fragmentShader.replace('#include <opaque_fragment>', `
      vec3 N = normalize(normal);
      vec3 K = normalize(vec3(-0.5, 0.62, 0.6));
      float nl = dot(N, K);
      float d = reflectedLight.directDiffuse.r;                 // key light with its shadow
      float sh = nl > 0.12 ? smoothstep(0.25, 0.6, d / max(nl, 0.05)) : 1.0;
      float v = nl * 0.5 + 0.5;
      if (sh < 0.5) v = min(v, 0.5);
      // (Down-facing planes fall away faster: weight sits low on the figure.)
      v -= max(0.0, -N.y) * 0.16;
      vec3 c = v > 0.80 ? ramp[3] : v > 0.575 ? ramp[2] : v > 0.36 ? ramp[1] : ramp[0];
      float sp = dot(reflect(-K, N), vec3(0.0, 0.0, 1.0));
      if (sh > 0.5 && metal > 0.5 && sp > 0.90) c = ramp[4];
      if (sh > 0.5 && metal < 0.5 && v > 0.955) c = ramp[4];
      // A cool edge from behind on the shadow side.
      if (N.x > 0.5 && N.z < 0.62 && N.y > -0.35 && v <= 0.575) c = rimC;
      if (uFl > 0.5) c = v > 0.575 ? vec3(1.0) : v > 0.36 ? vec3(0.95, 0.92, 0.82) : vec3(0.62, 0.64, 0.74);
      gl_FragColor = vec4(c, 1.0);`);
  };
  m.customProgramCacheKey = () => 'hdramp';
  return (k[slot] = m);
}
export const glow = (hex: number) => new THREE.MeshBasicMaterial({ color: hex });

function add(p: THREE.Object3D, g: THREE.BufferGeometry, m: THREE.Material): THREE.Mesh {
  const o = new THREE.Mesh(g, m);
  o.castShadow = !(m as THREE.MeshBasicMaterial).isMeshBasicMaterial;
  o.receiveShadow = true;
  p.add(o);
  return o;
}

/** One ring of a lofted form: height, half width, half depth, centre, squareness, and a ridge pushed out in front. */
export type Ring = [y: number, rx: number, rz: number, cx?: number, cz?: number, sq?: number, ridge?: number];
/** A form drawn through rings along y: limbs, plates, boots, heads. Smooth round, creased where a new loft starts. */
export function loft(p: THREE.Object3D, r: Ramp, rings: Ring[], o: { seg?: number; flat?: boolean; open?: boolean; at?: [number, number, number]; rot?: [number, number, number]; from?: number; to?: number } = {}): THREE.Mesh {
  const seg = o.seg ?? 16, pos: number[] = [], idx: number[] = [], a0 = o.from ?? 0, a1 = o.to ?? Math.PI * 2;
  rings.forEach(([y, rx, rz, cx = 0, cz = 0, sq = 2, ridge = 0]) => {
    for (let i = 0; i <= seg; i++) {
      const a = a0 + ((a1 - a0) * i) / seg, c = Math.cos(a), s = Math.sin(a), e = 2 / sq;
      const x = Math.sign(s) * Math.abs(s) ** e * rx, z = Math.sign(c) * Math.abs(c) ** e * rz;
      pos.push(x + cx, y, z + cz + ridge * Math.max(0, c) ** 10);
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
  // (Close the seam: the first and last points of a ring share a normal.)
  if (a1 - a0 > 6.2) {
    const n = g.getAttribute('normal');
    for (let j = 0; j < rings.length; j++) {
      const a = j * w, b = a + seg, v = V(n.getX(a) + n.getX(b), n.getY(a) + n.getY(b), n.getZ(a) + n.getZ(b)).normalize();
      n.setXYZ(a, v.x, v.y, v.z), n.setXYZ(b, v.x, v.y, v.z);
    }
  }
  const m = add(p, g, mat(r, o.flat));
  if (o.at) m.position.set(...o.at);
  if (o.rot) m.rotation.set(...o.rot);
  return m;
}
/** A ball pushed into shape by `f`. */
export function blob(p: THREE.Object3D, r: Ramp, s: [number, number, number], at: [number, number, number], rot: [number, number, number] = [0, 0, 0], f?: (v: THREE.Vector3) => void, flat = false): THREE.Mesh {
  const g = new THREE.SphereGeometry(1, 16, 12), q = g.getAttribute('position'), v = V();
  for (let i = 0; i < q.count; i++) {
    v.fromBufferAttribute(q, i);
    f?.(v);
    q.setXYZ(i, v.x * s[0], v.y * s[1], v.z * s[2]);
  }
  g.computeVertexNormals();
  const m = add(p, g, mat(r, flat));
  m.position.set(...at), m.rotation.set(...rot);
  return m;
}
/** A flat cut shape with a bevel: blades, guards, trims, teeth. */
export function cut(p: THREE.Object3D, r: Ramp | THREE.Material, pts: [number, number][], d: number, at: [number, number, number] = [0, 0, 0], rot: [number, number, number] = [0, 0, 0], bevel = 0): THREE.Mesh {
  const g = new THREE.ExtrudeGeometry(new THREE.Shape(pts.map(([a, b]) => new THREE.Vector2(a, b))), { depth: d, bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 1 });
  g.translate(0, 0, -d / 2);
  const m = add(p, g, r instanceof THREE.Material ? r : mat(r, true));
  m.position.set(...at), m.rotation.set(...rot);
  return m;
}
export function horn(p: THREE.Object3D, r: Ramp, rad: number, h: number, at: [number, number, number], rot: [number, number, number], bend = 0, seg = 8): THREE.Mesh {
  const rings: Ring[] = [];
  for (let i = 0; i <= 5; i++) { const k = i / 5; rings.push([h * k, Math.max(0.002, rad * (1 - k)), Math.max(0.002, rad * (1 - k)), 0, bend * k * k]); }
  return loft(p, r, rings, { seg, at, rot });
}

/** A cloth of points that hangs, drags and is blown about: cloaks, tabards, plumes, rags. */
export class Cloth {
  p: THREE.Vector3[] = [];
  q: THREE.Vector3[] = [];
  mesh: THREE.Mesh;
  private g = new THREE.BufferGeometry();
  private tmp = V();
  /** `pin(i)` gives where the i-th point of the top edge is; `len(i)` how long each strip hangs. */
  constructor(public root: THREE.Object3D, public cols: number, public rows: number, public pin: (i: number, out: THREE.Vector3) => void, public len: (i: number) => number, r: Ramp, public width: (j: number) => number, public pleat = 0.02, public drag = 0.965, public out: (v: THREE.Vector3) => void = () => {}) {
    const n = cols * rows;
    for (let i = 0; i < n; i++) this.p.push(V()), this.q.push(V());
    this.g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3));
    const idx: number[] = [];
    for (let j = 0; j < rows - 1; j++) for (let i = 0; i < cols - 1; i++) {
      const a = j * cols + i;
      idx.push(a, a + cols, a + 1, a + 1, a + cols, a + cols + 1);
    }
    this.g.setIndex(idx);
    this.mesh = add(root, this.g, mat(r, false, true));
    this.mesh.frustumCulled = false;
    this.reset();
  }
  reset(): void {
    for (let i = 0; i < this.cols; i++) {
      this.pin(i, this.tmp);
      for (let j = 0; j < this.rows; j++) this.p[j * this.cols + i].copy(this.tmp).add(V(0, (-this.len(i) * j) / (this.rows - 1), -0.02 * j)), this.q[j * this.cols + i].copy(this.p[j * this.cols + i]);
    }
  }
  step(dt: number, wind: THREE.Vector3): void {
    const { cols, rows, p, q, tmp } = this, d = V();
    for (let i = 0; i < p.length; i++) {
      tmp.copy(p[i]).sub(q[i]).multiplyScalar(this.drag).clampLength(0, 0.045);
      q[i].copy(p[i]);
      p[i].add(tmp).addScaledVector(wind, dt * dt);
      p[i].y -= 13 * dt * dt;
    }
    for (let it = 0; it < 6; it++) {
      for (let i = 0; i < cols; i++) this.pin(i, p[i]);
      for (let j = 1; j < rows; j++) for (let i = 0; i < cols; i++) {
        const b = p[j * cols + i], a = p[(j - 1) * cols + i], L = this.len(i) / (rows - 1);
        d.copy(b).sub(a); const l = d.length() || 1e-4;
        const k = (l - L) / l;
        j === 1 ? b.addScaledVector(d, -k) : (b.addScaledVector(d, -k * 0.6), a.addScaledVector(d, k * 0.4));
      }
      for (let j = 1; j < rows; j++) for (let i = 0; i < cols - 1; i++) {
        const a = p[j * cols + i], b = p[j * cols + i + 1], W = this.width(j / (rows - 1)) / (cols - 1);
        d.copy(b).sub(a); const l = d.length() || 1e-4, k = ((l - W) / l) * 0.45;
        a.addScaledVector(d, k), b.addScaledVector(d, -k);
      }
      for (let i = cols; i < p.length; i++) { this.out(p[i]); if (p[i].y < 0.02) p[i].y = 0.02; }
    }
  }
  draw(): void {
    const a = this.g.getAttribute('position') as THREE.BufferAttribute, n = V(), u = V(), w = V();
    for (let j = 0; j < this.rows; j++) for (let i = 0; i < this.cols; i++) {
      const c = this.p[j * this.cols + i];
      const l = this.p[j * this.cols + Math.max(0, i - 1)], r = this.p[j * this.cols + Math.min(this.cols - 1, i + 1)], up = this.p[Math.max(0, j - 1) * this.cols + i], dn = this.p[Math.min(this.rows - 1, j + 1) * this.cols + i];
      n.crossVectors(u.copy(r).sub(l), w.copy(up).sub(dn)).normalize();
      const f = (i % 2 ? 1 : -1) * this.pleat * (0.35 + (0.9 * j) / (this.rows - 1));
      a.setXYZ(j * this.cols + i, c.x + n.x * f, c.y + n.y * f, c.z + n.z * f);
    }
    a.needsUpdate = true;
    this.g.computeVertexNormals();
  }
}

const A = V(), B = V(), C = V(), M4 = new THREE.Matrix4();
/** Stand a part at `from` with its -y toward `to` and its front (+z) as near `front` as it goes. */
export function aim(o: THREE.Object3D, from: THREE.Vector3, to: THREE.Vector3, front: THREE.Vector3): void {
  A.copy(from).sub(to).normalize();
  B.crossVectors(A, front);
  if (B.lengthSq() < 1e-6) B.set(1, 0, 0);
  B.normalize();
  C.crossVectors(B, A).normalize();
  o.position.copy(from);
  o.quaternion.setFromRotationMatrix(M4.makeBasis(B, A, C));
}
/** The elbow or knee between `a` and `b`, bent toward `pole`; `b` pulled in if it is out of reach. */
export function joint(a: THREE.Vector3, b: THREE.Vector3, l1: number, l2: number, pole: THREE.Vector3, out: THREE.Vector3): THREE.Vector3 {
  const d = b.clone().sub(a);
  let D = d.length();
  const max = (l1 + l2) * 0.995;
  if (D > max) b.copy(a).addScaledVector(d, max / D), d.copy(b).sub(a), (D = max);
  d.normalize();
  const x = (l1 * l1 - l2 * l2 + D * D) / (2 * D), h = Math.sqrt(Math.max(0, l1 * l1 - x * x));
  const pl = pole.clone().addScaledVector(d, -pole.dot(d)).normalize();
  return out.copy(a).addScaledVector(d, x).addScaledVector(pl, h);
}

export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
export const clamp = (k: number, a = 0, b = 1) => Math.min(b, Math.max(a, k));
export const smooth = (k: number) => k * k * (3 - 2 * k);
