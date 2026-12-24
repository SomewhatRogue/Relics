// The Warrior, HD mock: same kit as today's (black steel, crimson, gold; great helm, plume, sword, kite shield).
import * as THREE from 'three';
import { V, type Ramp, loft, blob, cut, horn, glow, Cloth, aim, joint, lerp, clamp, smooth, mat } from './kit';

const STEEL: Ramp = { t: [0x0e0e15, 0x1d1e28, 0x30333f, 0x545969, 0xa4adbf], metal: true, rim: 0x4a5570 };
const TRIM: Ramp = { t: [0x24262f, 0x3f4350, 0x676d7e, 0x99a1b3, 0xdfe6f0], metal: true, rim: 0x707c96 };
const GOLD: Ramp = { t: [0x2f1c0e, 0x65401a, 0xa06f26, 0xd2a043, 0xf6dc8c], metal: true, rim: 0xa87a3a };
const CRIM: Ramp = { t: [0x25080f, 0x4a0d16, 0x7c151d, 0xa82626, 0xc94a36], rim: 0x7a2030 };
const CLOAK: Ramp = { t: [0x1c070d, 0x380b13, 0x5c1119, 0x831b20, 0xa02a28], rim: 0x5e1c2a };
const CLOTH: Ramp = { t: [0x0b0a0f, 0x17151c, 0x26232c, 0x3a3640, 0x4c4752], rim: 0x333645 };
const LEATH: Ramp = { t: [0x170e0a, 0x2c1b12, 0x49301e, 0x6c4a2c, 0x8c6740], rim: 0x4a3a34 };
const BLADE: Ramp = { t: [0x4a5162, 0x6d7688, 0xa0aaba, 0xd3dae4, 0xffffff], metal: true, rim: 0x93a4c0 };
const BLACK = glow(0x050407), EMBER = glow(0xff9a3c);

export interface KP {
  pel: number[]; pr: number[]; ch: number[]; hd: number[];
  hR: number[]; wR: number[]; hL: number[]; sh: number[];
  fL: number[]; fR: number[]; // x, y, z, pitch, yaw
  eR: number[]; eL: number[];
}
const mixA = (a: number[], b: number[], k: number) => a.map((v, i) => v + (b[i] - v) * k);
export const mixP = (a: KP, b: KP, k: number): KP => {
  const o = {} as Record<string, number[]>;
  for (const key of Object.keys(a)) o[key] = mixA((a as never)[key], (b as never)[key], k);
  return o as unknown as KP;
};

const TH = 0.45, SN = 0.43, UA = 0.31, FA = 0.29, HIPX = 0.115, SHX = 0.255, SHY = 0.42, NKY = 0.5;

export class HDKnight {
  root = new THREE.Group();
  private g = Object.fromEntries(['pel', 'ch', 'hd', 'thR', 'thL', 'snR', 'snL', 'ftR', 'ftL', 'uaR', 'uaL', 'faR', 'faL', 'paR', 'paL', 'sw', 'sh'].map((k) => [k, new THREE.Group()])) as Record<string, THREE.Group>;
  cloths: Cloth[] = [];
  tip = V(); base = V();
  constructor() {
    const g = this.g, root = this.root;
    for (const o of Object.values(g)) root.add(o);
    // --- hips: a mail-dark skirt, three plate lames, the belt.
    loft(g.pel, CLOTH, [[0.1, 0.13, 0.1], [0, 0.17, 0.13], [-0.16, 0.2, 0.155], [-0.24, 0.205, 0.16]], {});
    for (const [y, r] of [[0.07, 0.158], [0.0, 0.186], [-0.075, 0.212]] as const) loft(g.pel, STEEL, [[y, r - 0.03, (r - 0.03) * 0.8, 0, 0, 2.3], [y - 0.075, r + 0.012, (r + 0.012) * 0.8, 0, 0, 2.3], [y - 0.09, r + 0.004, r * 0.8, 0, 0, 2.3]], {});
    loft(g.pel, LEATH, [[0.125, 0.15, 0.118], [0.075, 0.162, 0.128]], {});
    cut(g.pel, GOLD, [[-0.036, 0.03], [0.036, 0.03], [0.036, -0.03], [-0.036, -0.03]], 0.02, [0, 0.1, 0.13], [0, 0, 0], 0.006);
    blob(g.pel, LEATH, [0.05, 0.06, 0.035], [-0.15, 0.03, 0.07]);
    // --- chest: a deep breastplate with a keel, a waist, back plate; a gorget; the scarf.
    loft(g.ch, CLOTH, [[0.12, 0.15, 0.115], [-0.02, 0.135, 0.105]], {});
    loft(g.ch, STEEL, [[0.47, 0.12, 0.1, 0, -0.01], [0.43, 0.2, 0.135, 0, 0, 2.3, 0.0], [0.34, 0.242, 0.158, 0, 0.012, 2.4, 0.012], [0.22, 0.232, 0.162, 0, 0.02, 2.4, 0.03], [0.1, 0.178, 0.135, 0, 0.012, 2.2, 0.026], [0.05, 0.16, 0.122, 0, 0.004, 2.1, 0.01]], { seg: 24 });
    loft(g.ch, GOLD, [[0.07, 0.172, 0.13, 0, 0.004], [0.045, 0.172, 0.13, 0, 0.004]], {});
    for (const s of [1, -1]) cut(g.ch, TRIM, [[0, 0.09], [0.02, 0.085], [0.13, 0.0], [0.12, -0.02], [0, 0.06]].map(([a, b]) => [a * s, b] as [number, number]).sort(() => 0), 0.012, [0, 0.245, 0.178], [-0.1, s * 0.42, 0]);
    loft(g.ch, CRIM, [[0.535, 0.1, 0.09, 0, 0.0], [0.5, 0.138, 0.118, 0, 0.006], [0.455, 0.152, 0.128, 0, 0.01], [0.42, 0.12, 0.1, 0, 0.01]], { seg: 12 });
    // --- the great helm: narrow, keeled, a brow band and a face bar in gold, a black slit with two embers far back.
    loft(g.hd, STEEL, [[0.315, 0.05, 0.06, 0, -0.01], [0.295, 0.098, 0.112, 0, -0.005, 2.3], [0.23, 0.124, 0.138, 0, 0, 2.5, 0.012], [0.12, 0.128, 0.142, 0, 0, 2.5, 0.024], [0.03, 0.118, 0.13, 0, 0.004, 2.4, 0.026], [-0.025, 0.098, 0.11, 0, 0.012, 2.3, 0.03]], { seg: 24 });
    loft(g.hd, TRIM, [[0.222, 0.13, 0.145, 0, 0, 2.5, 0.014], [0.196, 0.132, 0.148, 0, 0, 2.5, 0.016]], { seg: 24 });
    for (const s of [1, -1]) {
      const v = cut(g.hd, BLACK, [[0.012, 0.016], [0.118, 0.032], [0.122, 0.002], [0.012, -0.018]].map(([a, b]) => [a * s, b] as [number, number]), 0.02, [0, 0.16, 0.176], [0, s * 0.4, 0]);
      v.castShadow = false;
      const e = cut(g.hd, EMBER, [[0.042, 0.012], [0.074, 0.015], [0.074, -0.004], [0.042, -0.007]].map(([a, b]) => [a * s, b] as [number, number]), 0.02, [0, 0.161, 0.183], [0, s * 0.4, 0]);
      e.castShadow = false;
      for (const [x, y] of [[0.04, 0.07], [0.068, 0.085], [0.045, 0.03]]) cut(g.hd, BLACK, [[-0.009, 0.007], [0.009, 0.007], [0.009, -0.007], [-0.009, -0.007]], 0.02, [x * s, y, 0.168 - x * 0.3], [0, s * 0.4, 0]).castShadow = false;
    }
    cut(g.hd, GOLD, [[-0.013, 0.13], [0.013, 0.13], [0.011, -0.15], [-0.011, -0.15]], 0.022, [0, 0.13, 0.166]);
    horn(g.hd, TRIM, 0.022, 0.07, [0, 0.3, -0.005], [0, 0, 0]);
    // --- limbs.
    for (const s of ['R', 'L'] as const) {
      const x = s === 'R' ? -1 : 1;
      loft(g['th' + s], CLOTH, [[0.03, 0.08, 0.08], [-0.2, 0.085, 0.088], [-TH, 0.06, 0.062]], {});
      loft(g['th' + s], STEEL, [[-0.07, 0.092, 0.1, 0, 0.004], [-0.2, 0.1, 0.108, 0, 0.008, 2.2, 0.012], [-0.34, 0.084, 0.09, 0, 0.008, 2.2, 0.012], [-0.37, 0.074, 0.08, 0, 0.004]], {});
      // knee, greave, spur of steel at the side
      const S = g['sn' + s];
      blob(S, TRIM, [0.076, 0.084, 0.078], [0, 0.0, 0.028]);
      cut(S, STEEL, [[-0.05, 0.06], [0.02, 0.07], [0.05, 0], [0.0, -0.07], [-0.05, -0.05]], 0.016, [x * 0.08, 0, 0.0], [0, Math.PI / 2, 0], 0.004);
      loft(S, STEEL, [[-0.06, 0.07, 0.074, 0, 0.0], [-0.13, 0.084, 0.09, 0, -0.012, 2.1, 0.018], [-0.28, 0.066, 0.07, 0, 0, 2.1, 0.018], [-0.37, 0.062, 0.07, 0, 0.004, 2.1, 0.008], [-0.42, 0.078, 0.086, 0, 0.008]], {});
      loft(S, GOLD, [[-0.05, 0.082, 0.086, 0, 0.004], [-0.072, 0.084, 0.088, 0, 0.004]], {});
      // a big plated boot, pointed, the sole flat
      const F = g['ft' + s];
      loft(F, STEEL, [[-0.1, 0.066, 0.075, 0, 0, 2.5], [-0.02, 0.076, 0.082, 0, 0, 2.5], [0.08, 0.072, 0.066, 0, 0.016, 2.4], [0.17, 0.056, 0.044, 0, 0.038, 2.3], [0.235, 0.018, 0.02, 0, 0.06]], { rot: [Math.PI / 2, 0, 0], at: [0, -0.006, 0], seg: 14 });
      loft(F, TRIM, [[0.055, 0.079, 0.076, 0, 0.01, 2.4], [0.078, 0.077, 0.071, 0, 0.014, 2.4]], { rot: [Math.PI / 2, 0, 0], at: [0, -0.006, 0], seg: 14 });
      // shoulder: a great rounded cap over two lames, gold at the edge (the shield side the bigger)
      const P = g['pa' + s], k = s === 'L' ? 1.1 : 1;
      for (const [y, r] of [[-0.1, 0.112], [-0.045, 0.126]] as const) loft(P, STEEL, [[y + 0.035, r * k * 0.86, r * k * 0.92], [y - 0.045, r * k * 1.02, r * k * 1.08], [y - 0.058, r * k * 0.98, r * k * 1.03]], {});
      loft(P, GOLD, [[-0.003, 0.142 * k, 0.15 * k], [-0.026, 0.146 * k, 0.154 * k], [-0.03, 0.12 * k, 0.13 * k]], {});
      loft(P, STEEL, [[0.118 * k, 0.03, 0.035], [0.1 * k, 0.085 * k, 0.09 * k], [0.058 * k, 0.126 * k, 0.133 * k], [-0.005, 0.14 * k, 0.148 * k]], {});
      loft(P, TRIM, [[0.066 * k, 0.123 * k, 0.13 * k], [0.05 * k, 0.133 * k, 0.14 * k]], {});
      loft(g['ua' + s], CLOTH, [[0.03, 0.07, 0.075], [-0.15, 0.07, 0.076], [-UA, 0.056, 0.058]], {});
      loft(g['ua' + s], STEEL, [[-0.12, 0.076, 0.082], [-0.24, 0.07, 0.076], [-0.26, 0.062, 0.066]], {});
      const A = g['fa' + s];
      blob(A, TRIM, [0.068, 0.066, 0.07], [0, 0, -0.012]);
      horn(A, TRIM, 0.03, 0.07, [0, 0.0, -0.06], [-Math.PI / 2, 0, 0]);
      loft(A, STEEL, [[-0.04, 0.062, 0.064], [-0.1, 0.07, 0.072], [-0.17, 0.058, 0.06], [-0.185, 0.062, 0.064], [-0.235, 0.086, 0.088], [-0.245, 0.07, 0.07]], {});
      loft(A, GOLD, [[-0.224, 0.083, 0.085], [-0.242, 0.089, 0.091]], {});
      // the gauntlet: a square mailed fist, knuckles in bright steel
      loft(A, CLOTH, [[-0.23, 0.05, 0.05, 0, 0, 3], [-0.3, 0.062, 0.066, 0, 0.004, 3.2], [-0.345, 0.052, 0.058, 0, 0.006, 3]], {});
      loft(A, TRIM, [[-0.262, 0.056, 0.062, 0, 0.006, 3], [-0.3, 0.068, 0.073, 0, 0.007, 3.2], [-0.318, 0.06, 0.066, 0, 0.007, 3]], {});
    }
    // --- the sword (its -y the point): a broad bevelled blade, dark fuller, a swept gold guard.
    const W = g.sw;
    loft(W, LEATH, [[0.12, 0.019, 0.022], [0.04, 0.024, 0.027], [-0.06, 0.02, 0.023]], { seg: 8 });
    blob(W, GOLD, [0.036, 0.036, 0.036], [0, 0.145, 0]);
    cut(W, GOLD, [[-0.18, 0.045], [-0.15, 0.0], [-0.05, -0.012], [0.05, -0.012], [0.15, 0.0], [0.18, 0.045], [0.16, -0.035], [0.04, -0.05], [-0.04, -0.05], [-0.16, -0.035]], 0.04, [0, -0.075, 0], [0, Math.PI / 2, 0], 0.006);
    const bl = (s: number, z: number) => {
      const G = new THREE.BufferGeometry(), w0 = 0.052, w1 = 0.043, L0 = -0.12, L1 = -1.1, T = -1.3, h = 0.016 * z;
      const v = [[0, L0, h], [w0 * s, L0, 0], [0, L1, h], [w1 * s, L1, 0], [0, T, 0]];
      const f = [[0, 2, 1], [1, 2, 3], [2, 4, 3]].flatMap((t) => (s * z > 0 ? t : [t[0], t[2], t[1]]));
      G.setAttribute('position', new THREE.Float32BufferAttribute(f.flatMap((i) => v[i]), 3)), G.computeVertexNormals();
      const m = new THREE.Mesh(G, mat(BLADE, true)); m.castShadow = true; m.rotation.y = Math.PI / 2; W.add(m);
    };
    bl(1, 1), bl(-1, 1), bl(1, -1), bl(-1, -1);
    cut(W, STEEL, [[-0.009, -0.12], [0.009, -0.12], [0.006, -0.8], [-0.006, -0.8]], 0.036, [0, 0, 0], [0, Math.PI / 2, 0]);
    // --- the kite shield, bowed: steel rim, crimson field, a gold spear-head and bar, old cuts in it.
    const kite = (k: number, z: number, r: Ramp, dz = 0) => {
      const G = new THREE.BufferGeometry(), pos: number[] = [], idx: number[] = [], nx = 8, ny = 12;
      for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) {
        const t = j / ny, y = 0.36 - t * 0.98, w = 0.235 * (t < 0.28 ? 0.94 + 0.06 * Math.sin((t / 0.28) * 1.57) : Math.cos(((t - 0.28) / 0.72) * 1.5) ** 0.85), u = (i / nx) * 2 - 1;
        const x = u * w * k, top = 0.035 * (1 - u * u) * (1 - t) ** 6;
        pos.push(x, (y + top) * (k * 0.5 + 0.5) - (1 - k) * 0.06, z + dz - x * x * 1.5 - (y + 0.05) ** 2 * 0.1);
      }
      for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const a = j * (nx + 1) + i; idx.push(a, a + nx + 1, a + 1, a + 1, a + nx + 1, a + nx + 2); }
      G.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)), G.setIndex(idx), G.computeVertexNormals();
      const m = new THREE.Mesh(G, mat(r, false, true)); m.castShadow = m.receiveShadow = true; g.sh.add(m);
    };
    kite(1.08, 0.05, TRIM), kite(0.9, 0.066, CRIM);
    cut(g.sh, GOLD, [[-0.02, 0.25], [0, 0.29], [0.02, 0.25], [0.018, -0.36], [0, -0.44], [-0.018, -0.36]], 0.012, [0, 0, 0.076]);
    cut(g.sh, GOLD, [[-0.17, 0.13], [0.17, 0.13], [0.165, 0.09], [-0.165, 0.09]], 0.012, [0, 0, 0.06]);
    blob(g.sh, GOLD, [0.05, 0.05, 0.03], [0, 0.11, 0.08]);
    // --- cloth: the cloak, the tabard front and back, the plume, the scarf's tail.
    const chest = (x: number, y: number, z: number, o: THREE.Vector3) => g.ch.localToWorld(o.set(x, y, z)), W2 = (o: THREE.Vector3) => root.worldToLocal(o);
    const cols = 11;
    const back = V(), nrm = V();
    this.cloths.push(new Cloth(root, cols, 10, (i, o) => { const u = (i / (cols - 1)) * 2 - 1; W2(chest(u * 0.29, 0.455 - u * u * 0.05, -0.14 + u * u * 0.08, o)); }, (i) => 1.06 + [0, -0.12, 0.05, -0.05, 0.09, -0.09, 0.03, 0.08, -0.07, 0.04, -0.13][i], CLOAK, (j) => 0.6 + j * 0.5, 0.036, 0.93, (v) => {
      // (Kept behind the back plate and the hips.)
      for (const [G, y, d] of [[g.ch, 0.2, 0.2], [g.pel, -0.1, 0.23]] as const) {
        nrm.set(0, 0, -1).applyQuaternion(G.quaternion), back.set(0, y, 0).applyQuaternion(G.quaternion).add(G.position);
        const k = v.clone().sub(back).dot(nrm);
        if (k < d && Math.abs(v.y - back.y) < 0.5) v.addScaledVector(nrm, (d - k) * 0.6);
      }
    }));
    const tab = (z: number, s: number) => new Cloth(root, 5, 7, (i, o) => { W2(g.pel.localToWorld(o.set((i / 4 - 0.5) * 0.19, 0.075, z))); }, (i) => 0.62 + [0, -0.07, 0.06, -0.03, -0.09][i], CRIM, () => 0.2, 0.014, 0.93, (v) => {
      nrm.set(0, 0, s).applyQuaternion(g.pel.quaternion), back.copy(g.pel.position);
      const k = v.clone().sub(back).dot(nrm); if (k < 0.17) v.addScaledVector(nrm, (0.17 - k) * 0.7);
      for (const L of ['L', 'R']) { const kn = g['sn' + L].position, dx = v.x - kn.x, dz = (v.z - kn.z) * s; if (Math.abs(dx) < 0.13 && Math.abs(v.y - kn.y) < 0.16 && dz < 0.12 && dz > -0.2) v.z += s * (0.12 - dz) * 0.5; }
    });
    this.cloths.push(tab(0.145, 1), tab(-0.15, -1));
    for (const [y, z, l, a, r] of [[0.3, 0.03, 0.2, -0.25, 0.056], [0.3, -0.02, 0.25, -0.75, 0.064], [0.285, -0.07, 0.27, -1.2, 0.062], [0.25, -0.11, 0.26, -1.65, 0.05]]) horn(g.hd, CRIM, r, l, [0, y, z], [a, 0, 0], -0.06, 7);
    this.cloths.push(new Cloth(root, 3, 7, (i, o) => { W2(g.hd.localToWorld(o.set((i - 1) * 0.035, 0.3, -0.24))); }, (i) => 0.4 - Math.abs(i - 1) * 0.08, CRIM, () => 0.07, 0.012, 0.95, (v) => { back.set(0, 0.0, -0.02).applyQuaternion(g.hd.quaternion).add(g.hd.position); const d = v.distanceTo(back); if (d < 0.2) v.sub(back).multiplyScalar(0.2 / d).add(back); }));
  }
  pose(p: KP): void {
    const g = this.g;
    g.pel.position.set(p.pel[0], p.pel[1], p.pel[2]), g.pel.rotation.set(p.pr[0], p.pr[1], p.pr[2], 'YXZ'), g.pel.updateMatrix();
    g.ch.position.copy(V(0, 0.1, 0).applyMatrix4(g.pel.matrix)), g.ch.rotation.set(p.ch[0], p.ch[1], p.ch[2], 'YXZ'), g.ch.updateMatrix();
    g.hd.position.copy(V(0, NKY, 0.015).applyMatrix4(g.ch.matrix)), g.hd.rotation.set(p.hd[0], p.hd[1], p.hd[2], 'YXZ');
    const k = V(), ft = V();
    for (const s of ['R', 'L'] as const) {
      const x = s === 'R' ? -1 : 1, hip = V(x * HIPX, 0, 0).applyMatrix4(g.pel.matrix), f = s === 'R' ? p.fR : p.fL;
      const F = g['ft' + s];
      F.rotation.set(f[3], f[4], 0, 'YXZ'), F.position.set(f[0], f[1] + 0.09, f[2]);
      // (The foot turns about its ball when the heel lifts.)
      if (f[3] > 0) F.position.y += Math.sin(f[3]) * 0.12, (F.position.z += 0);
      ft.copy(F.position);
      const want = ft.clone();
      joint(hip, ft, TH, SN, V(Math.sin(f[4]) * 1 + x * 0.12, 0.1, Math.cos(f[4])), k);
      F.position.add(ft.sub(want));
      const fr = V(Math.sin(f[4]), 0, Math.cos(f[4]));
      aim(g['th' + s], hip, k, fr), aim(g['sn' + s], k, F.position, fr);
      const S = V(x * SHX, SHY, -0.005).applyMatrix4(g.ch.matrix), h = V().fromArray(s === 'R' ? p.hR : p.hL), e = V(), pole = V().fromArray(s === 'R' ? p.eR : p.eL);
      joint(S, h, UA, FA, pole, e);
      const fwd = V(0, 0, 1).applyQuaternion(g.ch.quaternion);
      aim(g['ua' + s], S, e, fwd), aim(g['fa' + s], e, h, pole.clone().negate());
      // the shoulder cap rides the arm part way
      const P = g['pa' + s], dir = e.clone().sub(S).normalize().lerp(V(x * 0.62, -0.8, 0).applyQuaternion(g.ch.quaternion), 0.55).normalize();
      aim(P, S.clone().addScaledVector(V(x, 0.25, 0).applyQuaternion(g.ch.quaternion), 0.035), S.clone().add(dir), fwd);
      if (s === 'R') {
        const d = V().fromArray(p.wR).normalize(), at = h.clone().addScaledVector(h.clone().sub(e).normalize(), 0.03);
        aim(g.sw, at, at.clone().add(d), h.clone().sub(e).normalize());
        this.base.copy(at).addScaledVector(d, 0.3), this.tip.copy(at).addScaledVector(d, 1.28);
      } else {
        const n = V().fromArray(p.sh).normalize();
        g.sh.position.copy(h).lerp(e, 0.3).addScaledVector(n, 0.05);
        const z = n, y = V(0, 1, 0).addScaledVector(n, -n.y).normalize(), xx = V().crossVectors(y, z);
        g.sh.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(xx, y, z));
      }
    }
    for (const o of Object.values(g)) o.updateMatrix();
    this.root.updateMatrixWorld(true);
  }
}

// ---------------------------------------------------------------- poses
export const GUARD: KP = {
  pel: [0, 0.83, -0.02], pr: [0.04, -0.3, 0], ch: [0.1, -0.5, 0.02], hd: [0.02, -0.08, 0],
  hR: [-0.44, 1.0, 0.1], wR: [-0.34, 0.86, 0.36], hL: [0.24, 1.1, 0.36], sh: [0.22, 0.1, 1],
  fL: [0.17, 0, 0.26, 0, 0.12], fR: [-0.2, 0, -0.27, 0, -0.75], eR: [-0.7, -0.4, -0.7], eL: [0.8, -0.7, 0],
};
const K = (o: Partial<KP>, b: KP = GUARD): KP => ({ ...b, ...o });
const C1 = K({ pel: [-0.03, 0.77, -0.14], pr: [0, -0.7, 0], ch: [-0.06, -1.05, 0.06], hd: [0.05, -0.15, 0], hR: [-0.38, 1.58, -0.22], wR: [-0.15, 0.5, -0.9], hL: [0.2, 1.1, 0.42], eR: [-0.9, -0.1, -0.6] });
const S1a = K({ pel: [0, 0.76, 0.1], pr: [0, -0.1, 0], ch: [0.14, -0.2, 0], hR: [-0.26, 1.52, 0.4], wR: [-0.5, 0.75, 0.5], hL: [0.36, 1.0, 0.2], sh: [0.7, 0.1, 0.7], fR: [-0.18, 0.09, 0.12, 0.1, -0.2], fL: [0.17, 0, 0.2, 0, 0.12] });
const S1b = K({ pel: [0.02, 0.72, 0.24], pr: [0.05, 0.35, 0], ch: [0.32, 0.5, -0.04], hd: [0.06, 0.12, 0], hR: [0.1, 1.05, 0.72], wR: [0.35, -0.22, 0.92], hL: [0.46, 0.98, 0.0], sh: [0.95, 0.1, 0.35], fR: [-0.16, 0, 0.46, 0, -0.05], fL: [0.18, 0.02, -0.12, 0.5, 0.35], eR: [-0.7, -0.3, 0.2] });
const S1c = K({ pel: [0.03, 0.7, 0.25], pr: [0.05, 0.55, 0], ch: [0.36, 0.85, -0.05], hd: [0.02, 0.16, 0], hR: [0.36, 0.78, 0.5], wR: [0.84, -0.5, -0.1], hL: [0.42, 1.0, -0.14], sh: [1, 0.1, 0], fR: [-0.16, 0, 0.46, 0, -0.05], fL: [0.18, 0.03, -0.14, 0.6, 0.35], eR: [-0.5, -0.2, 0.7] });
const C2 = K({ pel: [0.02, 0.72, 0.18], pr: [0, 0.6, 0], ch: [0.2, 1.05, -0.05], hR: [0.3, 1.08, 0.3], wR: [0.72, 0.05, -0.7], hL: [0.4, 1.1, -0.12], sh: [1, 0.1, 0.1], fR: S1b.fR, fL: S1b.fL, eR: [-0.4, 0.1, 0.8] });
const S2a = K({ pel: [0, 0.76, 0.3], pr: [0, 0.1, 0], ch: [0.12, 0.35, 0], hR: [0.0, 1.22, 0.62], wR: [0.6, 0.1, 0.8], hL: [0.4, 1.06, 0.06], sh: [0.8, 0.1, 0.6], fR: [-0.18, 0, 0.42, 0, -0.1], fL: [0.18, 0.1, 0.25, 0.1, 0.2], eR: [-0.7, -0.4, 0.1] });
const S2b = K({ pel: [-0.02, 0.77, 0.38], pr: [0, -0.3, 0], ch: [0.06, -0.35, 0.05], hR: [-0.38, 1.38, 0.52], wR: [-0.55, 0.3, 0.78], hL: [0.3, 1.05, 0.44], sh: [0.4, 0.1, 0.9], fR: [-0.2, 0, 0.24, 0.35, -0.5], fL: [0.17, 0, 0.62, 0, 0.1] });
const S2c = K({ pel: [-0.04, 0.78, 0.38], pr: [0, -0.5, 0], ch: [-0.02, -0.75, 0.08], hR: [-0.56, 1.5, 0.2], wR: [-0.75, 0.62, -0.25], hL: [0.24, 1.05, 0.62], sh: [0.3, 0.1, 1], fR: [-0.2, 0, 0.18, 0.3, -0.6], fL: [0.17, 0, 0.64, 0, 0.1] });
const C3 = K({ pel: [0, 0.9, 0.3], pr: [-0.12, -0.25, 0], ch: [-0.26, -0.3, 0], hd: [0.16, -0.05, 0], hR: [-0.13, 1.93, 0.1], wR: [0.1, 0.3, -0.95], hL: [0.14, 1.5, 0.62], sh: [0.25, 0.5, 0.85], fR: [-0.18, 0, 0.12, 0.6, -0.4], fL: [0.17, 0.1, 0.72, -0.25, 0.05], eR: [-0.9, 0.2, 0.3] });
const S3a = K({ pel: [0, 0.82, 0.55], pr: [0.05, 0, 0], ch: [0.18, 0, 0], hR: [-0.1, 1.72, 0.92], wR: [-0.05, 0.72, 0.7], hL: [0.42, 1.15, 0.6], sh: [0.8, 0.1, 0.6], fR: [-0.18, 0.02, 0.1, 0.7, -0.4], fL: [0.17, 0.06, 0.98, -0.1, 0.05], eR: [-0.9, 0.0, 0.2] });
const S3b = K({ pel: [0, 0.6, 0.64], pr: [0.25, 0.15, 0], ch: [0.62, 0.25, 0], hd: [0.1, 0.05, 0], hR: [-0.02, 0.98, 1.16], wR: [0.05, -0.42, 0.9], hL: [0.5, 0.95, 0.42], sh: [0.95, 0.1, 0.3], fR: [-0.2, 0.02, 0.06, 0.85, -0.45], fL: [0.17, 0, 1.06, 0, 0.05], eR: [-0.8, 0.2, 0.0] });
const S3c = K({ pel: [0, 0.55, 0.64], pr: [0.3, 0.2, 0], ch: [0.72, 0.3, 0], hd: [0.0, 0.05, 0], hR: [0.0, 0.72, 1.08], wR: [0.08, -0.56, 0.82], hL: [0.52, 0.88, 0.36], sh: [0.98, 0.1, 0.2], fR: [-0.2, 0.02, 0.05, 0.9, -0.45], fL: [0.17, 0, 1.06, 0, 0.05], eR: [-0.8, 0.2, 0.0] });
const BLOCK = K({ pel: [0, 0.74, -0.06], pr: [0.05, -0.15, 0], ch: [0.18, -0.25, 0], hd: [0.12, 0, 0], hR: [-0.48, 0.98, -0.12], wR: [-0.5, 0.7, -0.5], hL: [0.06, 1.24, 0.5], sh: [0.04, 0.12, 1], fL: [0.18, 0, 0.32, 0, 0.1], fR: [-0.22, 0, -0.34, 0.1, -0.8] });
const JOLT = K({ pel: [0, 0.72, -0.2], pr: [0, -0.1, 0], ch: [-0.02, -0.15, 0], hd: [0.2, 0, 0], hR: [-0.52, 0.94, -0.24], wR: [-0.6, 0.55, -0.6], hL: [0.06, 1.22, 0.3], sh: [0.0, 0.3, 1], fL: [0.18, 0, 0.3, -0.1, 0.1], fR: [-0.22, 0, -0.44, 0.2, -0.8] });
const SHOVE = K({ pel: [0, 0.78, 0.12], pr: [0.05, -0.35, 0], ch: [0.22, -0.55, 0], hd: [0.05, 0.05, 0], hR: [-0.46, 0.96, -0.2], wR: [-0.5, 0.6, -0.6], hL: [0.02, 1.26, 0.8], sh: [0, 0.05, 1], fL: [0.18, 0, 0.5, 0, 0.1], fR: [-0.22, 0, -0.3, 0.4, -0.7] });

/** Key poses with how each is arrived at: `e` >1 snaps in and settles, <1 winds up slowly, 1 straight through. */
type Key = [t: number, p: KP, e?: number];
export const T_LOOP = 5.0;
const FIGHT: Key[] = [
  [0, GUARD], [0.42, GUARD],
  [0.6, C1, 3], [0.74, K({ ...C1, hR: [-0.36, 1.6, -0.27], pel: [-0.03, 0.75, -0.16] })], [0.775, S1a], [0.81, S1b], [0.87, S1c, 2], [1.0, K({ ...S1c, pel: [0.03, 0.69, 0.27] })],
  [1.1, C2, 2], [1.17, C2], [1.205, S2a], [1.24, S2b], [1.3, S2c, 2], [1.4, K({ ...S2c, pel: [-0.04, 0.76, 0.4] })],
  [1.62, C3, 2.4], [1.8, K({ ...C3, hR: [-0.13, 1.95, 0.04], pel: [0, 0.92, 0.31] })], [1.84, S3a], [1.875, S3b], [1.92, S3c, 2], [2.25, K({ ...S3c, pel: [0, 0.57, 0.63] })],
  [2.62, K({ pel: [0, 0.8, 0.34], fL: [0.17, 0, 0.62, 0, 0.12], fR: [-0.2, 0, 0.06, 0.2, -0.75] }), 1.6], [2.95, GUARD, 1.4],
  [3.12, BLOCK, 3], [3.54, BLOCK], [3.58, JOLT, 2], [3.7, JOLT], [3.82, SHOVE, 2.6], [3.98, SHOVE], [4.45, GUARD, 1.6], [T_LOOP, GUARD],
];
/** Where he stands along the line, so steps carry him on. */
export const FIGHT_X: [number, number][] = [[0, 0], [2.62, 0], [2.95, 0.34], [3.98, 0.34], [4.5, 0], [T_LOOP, 0]];
export function track(xs: [number, number][], t: number): number {
  let i = 0; while (i < xs.length - 2 && xs[i + 1][0] <= t) i++;
  const [a, b] = [xs[i], xs[i + 1]];
  return lerp(a[1], b[1], smooth(clamp((t - a[0]) / (b[0] - a[0]))));
}
export function keyed<P>(keys: [number, P, number?][], t: number, mix: (a: P, b: P, k: number) => P): P {
  let i = 0; while (i < keys.length - 2 && keys[i + 1][0] <= t) i++;
  const [a, pa] = keys[i], [b, pb, e = 1] = keys[i + 1];
  const k = clamp((t - a) / (b - a));
  return mix(pa, pb, e > 1 ? 1 - (1 - k) ** e : k);
}
const breathe = (p: KP, t: number, a: number): KP => {
  const b = Math.sin(t * 2.1), s = Math.sin(t * 1.05 + 0.6);
  return { ...p, pel: [p.pel[0] + s * 0.012 * a, p.pel[1] - (0.5 + 0.5 * b) * 0.012 * a, p.pel[2]], ch: [p.ch[0] + b * 0.022 * a, p.ch[1] + s * 0.03 * a, p.ch[2]], hd: [p.hd[0] - b * 0.015 * a, p.hd[1] + s * 0.05 * a, 0],
    hR: [p.hR[0], p.hR[1] + b * 0.014 * a, p.hR[2] + s * 0.012 * a], hL: [p.hL[0], p.hL[1] + b * 0.018 * a, p.hL[2]], wR: [p.wR[0] + s * 0.05 * a, p.wR[1], p.wR[2] + b * 0.05 * a] };
};
export const knightFight = (t: number): KP => breathe(keyed(FIGHT, t % T_LOOP, mixP), t, t % T_LOOP < 0.5 || t % T_LOOP > 4.4 ? 1 : 0.2);
/** Standing: at ease, the blade grounded at his side; every so often it comes up and he rolls the shoulder. */
const EASE = K({ pel: [0.03, 0.87, 0], pr: [0, -0.12, 0.03], ch: [0.04, -0.22, -0.02], hd: [0.05, 0.05, 0], hR: [-0.4, 0.95, 0.17], wR: [-0.32, -0.8, 0.5], hL: [0.36, 1.02, 0.2], sh: [0.45, 0.08, 0.9], fL: [0.15, 0, 0.13, 0, 0.3], fR: [-0.18, 0, -0.1, 0, -0.55] });
const IDLE: Key[] = [[0, EASE], [1.9, EASE], [2.4, K({ ...GUARD, wR: [-0.5, 0.7, 0.5] }), 2.2], [2.75, GUARD, 2], [4.7, GUARD], [5.3, EASE, 1.8], [6, EASE]];
export const knightIdle = (t: number): KP => breathe(keyed(IDLE, t % 6, mixP), t, 1);

export const RUN_T = 0.62, STANCE = 0.36, FRONT = 0.36, BACK = -0.46;
/** A foot through the run: down in front of him, back under him with the ground, heel up behind, knee through. */
export function runFoot(p: number, lift: number, reach = 1): [number, number, number] {
  p = ((p % 1) + 1) % 1;
  if (p < STANCE) { const k = p / STANCE; return [lerp(FRONT, BACK, k) * reach, 0, k < 0.12 ? lerp(-0.35, 0, k / 0.12) : k > 0.55 ? ((k - 0.55) / 0.45) * 0.95 : 0]; }
  const k = (p - STANCE) / (1 - STANCE);
  const z = lerp(BACK, FRONT, smooth(clamp(k * 1.06))) * reach, y = Math.sin(Math.PI * Math.min(1, k ** 0.7)) * lift;
  return [z, y, k < 0.5 ? lerp(0.95, 1.1, k * 2) : lerp(1.1, -0.35, (k - 0.5) * 2)];
}
export function knightRun(t: number): KP {
  const p = t / RUN_T, a = p * Math.PI * 2, L = runFoot(p, 0.42), R = runFoot(p + 0.5, 0.42), s = Math.sin(a + 0.9), two = Math.cos(a * 2 - 1.6);
  return {
    pel: [Math.cos(a + 0.6) * 0.02, 0.83 + two * 0.045, 0], pr: [0.18, s * 0.28, Math.cos(a + 0.6) * 0.06], ch: [0.42 + two * 0.03, -0.18 - s * 0.32, 0], hd: [0.06 - two * 0.03, -s * 0.05, 0],
    hR: [-0.45, 0.98 + two * 0.03, -0.16 - s * 0.13], wR: [-0.3, -0.12 + s * 0.06, -0.95], hL: [0.2, 1.14 + two * 0.035, 0.46 + s * 0.09], sh: [0.35 + s * 0.12, 0.12, 0.9],
    fL: [0.09, L[1], L[0], L[2], 0.05], fR: [-0.09, R[1], R[0], R[2], -0.05], eR: [-0.6, 0.2, -0.9], eL: [0.9, -0.5, -0.1],
  };
}
