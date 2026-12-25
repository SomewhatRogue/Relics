/**
 * What the townsfolk are cut from (docs/design/crisp-figures.md, "One body, many wearers"): the builds a body comes in, a tailor who
 * makes each shape near (whole) and far (fewer sides, the small parts left off), and hanging cloth with no sums of its own: a skirt or a
 * cloak is part of the one mesh, each of its points shared between bones that folkhang.ts moves, so a person still draws once.
 */
import * as THREE from 'three';
import { V, blob, clamp, cut, loft, smooth, thorn, type Part, type Ring } from './kit';
import type { Ramp } from './paint';

/** Thigh, shin, upper arm, forearm, sole; the shoulders' height on the chest, the neck's, the chest's over the hips. One size for all: a child is small all over. */
export const TH = 0.475, SN = 0.445, UA = 0.29, FA = 0.275, SOLE = 0.076, SHY = 0.395, NKY = 0.47, WAIST = 0.1;
export interface Build {
  /** The whole figure's size (a man's 1.85 units stand 2.1 tiles). */ tall: number;
  /** Against a plain man's: the shoulders, the chest's depth, the hips, the limbs' thickness, the head. */ wide: number; deep: number; hip: number; limb: number; head: number;
  /** How far the belly stands out; how far bent over (radians). */ belly: number; stoop: number;
  woman?: boolean;
}
const MAN: Build = { tall: 1.14, wide: 1, deep: 1, hip: 1, limb: 1, head: 1, belly: 0, stoop: 0.02 };
const b = (o: Partial<Build>): Build => ({ ...MAN, ...o });
export const BUILDS = {
  man: MAN, broad: b({ tall: 1.18, wide: 1.24, deep: 1.16, hip: 1.12, limb: 1.32, head: 1.03, belly: 0.012 }), stout: b({ tall: 1.1, wide: 1.1, deep: 1.2, hip: 1.24, limb: 1.14, head: 1.05, belly: 0.085 }),
  thin: b({ tall: 1.17, wide: 0.88, deep: 0.84, hip: 0.9, limb: 0.82, head: 0.98 }), lad: b({ tall: 1.04, wide: 0.88, deep: 0.88, hip: 0.92, limb: 0.86, head: 1.06 }),
  woman: b({ tall: 1.08, wide: 0.86, deep: 0.94, hip: 1.06, limb: 0.84, head: 0.98, woman: true }), matron: b({ tall: 1.07, wide: 1.02, deep: 1.18, hip: 1.32, limb: 1.08, head: 1.02, belly: 0.03, woman: true }),
  bent: b({ tall: 1.06, wide: 0.9, deep: 0.96, hip: 0.98, limb: 0.82, head: 1.05, stoop: 0.34 }), crone: b({ tall: 1.02, wide: 0.88, deep: 1, hip: 1.12, limb: 0.82, head: 1.06, stoop: 0.36, woman: true }),
  child: b({ tall: 0.76, wide: 0.86, deep: 0.95, hip: 0.92, limb: 0.95, head: 1.34 }), small: b({ tall: 0.68, wide: 0.84, deep: 0.95, hip: 0.96, limb: 0.95, head: 1.42 }),
} satisfies Record<string, Build>;
export type BuildName = keyof typeof BUILDS;
/** The chest's own rings for a build (kit.ts Ring), neck to belt; and where a point of it is: at height `y`, `a` round it from the front, `up` off it. */
export const chestRings = ({ wide: w, deep: z, belly: b, woman }: Build): [y: number, x: number, z: number, cx: number, cz: number][] => (woman
  ? [[0.46, 0.075, 0.07, 0, 0], [0.41, 0.17 * w, 0.1 * z, 0, 0], [0.31, 0.188 * w, 0.146 * z, 0, 0.012], [0.24, 0.176 * w, 0.146 * z, 0, 0.012], [0.12, 0.148 * w, 0.118 * z + b, 0, 0], [0.02, 0.152 * w, 0.126 * z + b, 0, 0]]
  : [[0.465, 0.085, 0.078, 0, 0], [0.415, 0.19 * w, 0.115 * z, 0, 0], [0.32, 0.212 * w, 0.146 * z, 0, 0], [0.2, 0.192 * w, 0.146 * z + b * 0.7, 0, 0], [0.1, 0.17 * w, 0.136 * z + b, 0, 0], [0.02, 0.158 * w, 0.128 * z + b, 0, 0]]);
export function onChest(w: Build, y: number, a: number, up: number): [number, number, number] {
  const r = chestRings(w);
  let i = 0;
  while (i < r.length - 2 && r[i + 1][0] > y) i++;
  const k = clamp((r[i][0] - y) / (r[i][0] - r[i + 1][0])), at = (j: 1 | 2 | 4) => r[i][j] + (r[i + 1][j] - r[i][j]) * k;
  return [Math.sin(a) * (at(1) + up), y, Math.cos(a) * (at(2) + up) + at(4)];
}
export const shx = (w: Build) => 0.205 * w.wide, hipx = (w: Build) => 0.095 * w.hip;

type N3 = [number, number, number];
type Pts = [number, number][];
/** Makes the shapes of one body onto its bones: `far`, as it is drawn from a long way off. */
export class Tailor {
  constructor(readonly g: Record<string, Part>, readonly far: boolean, readonly w: Build) {}
  private n = (seg: number, least = 5) => (this.far ? Math.max(least, Math.round(seg * 0.5)) : seg);
  loft(p: string, r: Ramp, rings: Ring[], seg = 10, o: Omit<Parameters<typeof loft>[3] & object, 'seg'> = {}): void {
    // (Every other ring of a long form is enough from far off.)
    loft(this.g[p], r, this.far && rings.length > 4 ? rings.filter((_, i) => i % 2 === 0 || i === rings.length - 1) : rings, { ...o, seg: this.n(seg) });
  }
  ball(p: string, r: Ramp, s: N3, at: N3, rot: N3 = [0, 0, 0], f?: (v: THREE.Vector3) => void, seg = 9, rows = 6): void { blob(this.g[p], r, s, at, rot, f, false, this.n(seg), this.n(rows, 4)); }
  cut(p: string, r: Ramp, pts: Pts, d: number, at?: N3, rot?: N3, bevel = 0): void { cut(this.g[p], r, pts, d, at, rot, this.far ? 0 : bevel); }
  thorn(p: string, r: Ramp, rad: number, h: number, at: N3, rot: N3, bend = 0, seg = 5): void { thorn(this.g[p], r, rad, h, at, rot, bend, seg); }
  /** A stick from `a` to `b`. */
  rod(p: string, r: Ramp, a: N3, to: N3, rad: number, seg = 5, end = rad): void {
    const d = V(...to).sub(V(...a)), l = d.length(), e = new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d.normalize()));
    loft(this.g[p], r, [[0, rad, rad], [l, end, end]], { seg, at: a, rot: [e.x, e.y, e.z] });
  }
  box(p: string, r: Ramp, w: number, h: number, d: number, at: N3, rot?: N3, bevel = 0): void { this.cut(p, r, [[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]], d, at, rot, bevel); }
  /** Only near enough to be seen. */
  fine(f: () => void): void { if (!this.far) f(); }
  /** A sheet of cloth by a rule: `u` down it, `k` along it (0 to 1, `round`: closed on itself). Seen from both sides if `two`. */
  sheet(p: string, r: Ramp, rows: number, cols: number, at: (u: number, k: number, o: THREE.Vector3) => void, o: { two?: boolean; round?: boolean; flat?: boolean } = {}): void {
    rows = this.far ? Math.max(2, Math.ceil(rows * 0.6)) : rows, cols = this.n(cols, 3);
    const pos: number[] = [], idx: number[] = [], n = cols + 1, v = V(), q = V();
    for (let j = 0; j <= rows; j++) for (let i = 0; i <= cols; i++) at(j / rows, o.round && i === cols ? 0 : i / cols, v), pos.push(v.x, v.y, v.z);
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) { const a = j * n + i; idx.push(a, a + n, a + 1, a + 1, a + n, a + n + 1); }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)), g.setIndex(idx), g.computeVertexNormals();
    const m = g.getAttribute('normal');
    if (o.round && !o.flat) for (let j = 0; j <= rows; j++) { const a = j * n, e = a + cols; v.fromBufferAttribute(m, a).add(q.fromBufferAttribute(m, e)).normalize(), m.setXYZ(a, v.x, v.y, v.z), m.setXYZ(e, v.x, v.y, v.z); }
    // (From far off a skirt's inside is never seen; a cloak's and a hat brim's are.)
    this.g[p].s.add(this.g[p], r, g, { two: o.two && !(this.far && p === 'sk'), flat: o.flat });
  }
}

/** The bones a skirt is shared between: before, behind and at either side of him, over the knee and under it; and a cloak's. `sk` and `ck` are only where such cloth is sculpted, in the hips' and the chest's own space. */
export const SKIRT = ['uF', 'uB', 'uR', 'uL', 'lF', 'lB', 'lR', 'lL'] as const;
/** Down from here the skirt goes with the legs, and from the knee with the shins; the cloak falls free from the shoulders. */
const FROM = 0.08, OVER = 0.24, KNEE = -0.36, UNDER = 0.16, CAPE = [0.34, 0.3];
/** Share the cloth's points out between the bones that carry them. */
export function share(geo: THREE.BufferGeometry, bones: readonly string[]): void {
  const no = (n: string) => bones.indexOf(n), P = geo.getAttribute('position'), I = geo.getAttribute('skinIndex'), W = geo.getAttribute('skinWeight'), sk = no('sk'), ck = no('ck');
  for (let i = 0; i < P.count; i++) {
    const on = I.getX(i), x = P.getX(i), y = P.getY(i), z = P.getZ(i), all: [number, number][] = [];
    if (on === ck && ck >= 0) { const k = smooth(clamp((CAPE[0] - y) / CAPE[1])); all.push([no('ch'), 1 - k], [ck, k]); }
    else if (on === sk && sk >= 0) {
      const a = Math.atan2(x, z * 1.2), c = Math.cos(a) ** 2, k = smooth(clamp((FROM - y) / OVER)), low = smooth(clamp((KNEE - y) / UNDER)), fb = z > 0 ? 'F' : 'B', rl = x < 0 ? 'R' : 'L';
      if (k < 1) all.push([no('pel'), 1 - k]);
      for (const [d, s] of [[fb, c], [rl, 1 - c]] as const) { if (low < 1) all.push([no('u' + d), k * s * (1 - low)]); if (low > 0) all.push([no('l' + d), k * s * low]); }
    } else continue;
    all.sort((p, q) => q[1] - p[1]).splice(4);
    const sum = all.reduce((s, q) => s + q[1], 0);
    I.setXYZW(i, all[0][0], all[1]?.[0] ?? 0, all[2]?.[0] ?? 0, all[3]?.[0] ?? 0);
    W.setXYZW(i, all[0][1] / sum, (all[1]?.[1] ?? 0) / sum, (all[2]?.[1] ?? 0) / sum, (all[3]?.[1] ?? 0) / sum);
  }
}
