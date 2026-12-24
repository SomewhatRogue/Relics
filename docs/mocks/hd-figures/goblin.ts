// The knife goblin, HD mock: today's one (skinny, hunched, evil, red eyes, jerkin and bone) with a real head, hands and gait.
import * as THREE from 'three';
import { V, type Ramp, loft, blob, cut, horn, glow, Cloth, aim, joint, lerp, clamp, smooth } from './kit';
import { keyed, runFoot } from './knight';

export const GFL = { value: 0 };
const SKIN: Ramp = { fl: GFL, t: [0x141a10, 0x26331b, 0x43562b, 0x66803c, 0x8ea655], rim: 0x3f5a3c };
const SKIND: Ramp = { fl: GFL, t: [0x0f150d, 0x1c2716, 0x314021, 0x4c602e, 0x66803c], rim: 0x344b33 };
const BONE: Ramp = { fl: GFL, t: [0x2e271b, 0x5c5038, 0x968559, 0xcabb87, 0xf0e8c4], rim: 0x7d745c };
const HIDE: Ramp = { fl: GFL, t: [0x120c08, 0x23170e, 0x3b2818, 0x563c22, 0x6e5130], rim: 0x3a3430 };
const RAG: Ramp = { fl: GFL, t: [0x170d0a, 0x2c1a12, 0x47291a, 0x633c24, 0x7a4c2e], rim: 0x453630 };
const RUST: Ramp = { fl: GFL, t: [0x1c1310, 0x3a2a24, 0x64544c, 0x98897c, 0xdcd0c0], metal: true, rim: 0x6c6e78 };
const IRON: Ramp = { fl: GFL, t: [0x121216, 0x25262c, 0x41434b, 0x666a74, 0x9da2ac], metal: true, rim: 0x4c5464 };
const MAW = glow(0x14060a), PIT = glow(0x080506), EYE = glow(0xff4422), HOT = glow(0xffc070);

export interface GP { pel: number[]; pr: number[]; ch: number[]; hd: number[]; jaw: number[]; hR: number[]; hL: number[]; kn: number[]; fL: number[]; fR: number[]; ear: number[]; eye: number[]; eR: number[]; eL: number[] }
export const mixG = (a: GP, b: GP, k: number): GP => {
  const o = {} as Record<string, number[]>;
  for (const key of Object.keys(a)) o[key] = (a as never as Record<string, number[]>)[key].map((v, i) => v + ((b as never as Record<string, number[]>)[key][i] - v) * k);
  return o as unknown as GP;
};
const TH = 0.27, SN = 0.27, UA = 0.27, FA = 0.29, HX = 0.075, SX = 0.145, SY = 0.31;

export class HDGoblin {
  root = new THREE.Group();
  private g = Object.fromEntries(['pel', 'ch', 'hd', 'jw', 'erR', 'erL', 'thR', 'thL', 'snR', 'snL', 'ftR', 'ftL', 'uaR', 'uaL', 'faR', 'faL', 'haR', 'haL', 'kn'].map((k) => [k, new THREE.Group()])) as Record<string, THREE.Group>;
  private eyes: THREE.Object3D[] = [];
  cloths: Cloth[] = [];
  tip = V(); base = V();
  constructor() {
    const g = this.g, root = this.root;
    for (const [k, o] of Object.entries(g)) if (!['jw', 'erR', 'erL'].includes(k)) root.add(o);
    g.hd.add(g.jw, g.erR, g.erL);
    // --- body: bony hips, a hollow belly, a barrel of ribs bent over it, the spine standing out behind.
    loft(g.pel, SKIND, [[0.06, 0.07, 0.06], [0, 0.092, 0.07], [-0.05, 0.07, 0.06]], {});
    loft(g.pel, HIDE, [[0.045, 0.092, 0.075], [0.005, 0.104, 0.086]], {});
    loft(g.ch, SKIN, [[0.1, 0.066, 0.056, 0, 0], [0.0, 0.058, 0.052, 0, 0]], {});
    loft(g.ch, SKIN, [[0.36, 0.06, 0.05, 0, 0.01], [0.32, 0.125, 0.082, 0, -0.005], [0.25, 0.14, 0.108, 0, -0.012], [0.16, 0.12, 0.104, 0, -0.004], [0.09, 0.08, 0.066, 0, 0]], { seg: 18 });
    for (const [y, r] of [[0.225, 0.143], [0.18, 0.135], [0.135, 0.116]]) for (const s of [1, -1]) cut(g.ch, SKIND, [[0.012, 0.0], [r * 0.8, 0.028], [r * 0.8, 0.014], [0.012, -0.014]].map(([a, b]) => [a * s, b] as [number, number]), 0.01, [0, y - 0.01, r * 0.72], [0.1, s * 0.5, 0]);
    // a scrap jerkin open at the front, held by a strap with teeth on it; a plate of scrap iron and two nails for a shoulder
    loft(g.ch, HIDE, [[0.33, 0.118, 0.084, 0, -0.014], [0.25, 0.15, 0.118, 0, -0.018], [0.13, 0.124, 0.11, 0, -0.012], [0.06, 0.1, 0.088, 0, -0.006], [0.02, 0.112, 0.094, 0, -0.006]], { from: 0.62, to: Math.PI * 2 - 0.62, open: true, seg: 18 });
    cut(g.ch, RAG, [[-0.13, 0.31], [-0.1, 0.33], [0.1, 0.09], [0.075, 0.07]], 0.014, [0, 0, 0.112], [0.02, 0, 0]);
    for (const [x, y] of [[-0.055, 0.25], [-0.005, 0.19], [0.042, 0.135]]) horn(g.ch, BONE, 0.013, 0.05, [x, y, 0.122], [Math.PI, 0, 0.15]);
    for (const [y, z, h] of [[0.33, -0.09, 0.06], [0.27, -0.125, 0.07], [0.2, -0.13, 0.065], [0.13, -0.11, 0.05]]) horn(g.ch, BONE, 0.022, h, [0, y, z], [-1.9, 0, 0]);
    blob(g.ch, IRON, [0.088, 0.062, 0.09], [0.155, 0.335, 0], [0, 0, -0.5]);
    for (const [x, z, a] of [[0.17, 0.03, -0.4], [0.2, -0.02, -0.8]]) horn(g.ch, RUST, 0.018, 0.13, [x, 0.375, z], [0.1, 0, a]);
    // --- the head, half his menace: a wedge of a skull, a hard brow, a hooked nose, sunk eyes, a wide jaw of teeth.
    blob(g.hd, SKIN, [0.142, 0.118, 0.172], [0, 0.07, 0.03], [0, 0, 0], (v) => {
      if (v.z > 0) v.x *= 1 - v.z * 0.22, (v.y *= 1 - v.z * 0.18);
      if (v.y < 0) v.y *= 0.72;
      if (v.y > 0.3 && v.z < 0.2) v.z -= 0.16 * v.y;
    });
    for (const s of [1, -1]) {
      blob(g.hd, SKIN, [0.05, 0.036, 0.05], [s * 0.088, 0.014, 0.12], [0, 0, s * 0.4]);
      const pit = blob(g.hd, SKIND, [0.05, 0.036, 0.03], [s * 0.066, 0.066, 0.172], [0, s * 0.3, s * 0.35]);
      pit.material = PIT, (pit.castShadow = false);
      cut(g.hd, SKIN, [[-0.006, -0.016], [0.0, 0.034], [0.085, 0.066], [0.128, 0.05], [0.094, 0.022]].map(([a, b]) => [a * s, b] as [number, number]), 0.045, [0, 0.082, 0.182], [0.32, s * 0.42, 0], 0.006);
      const e = new THREE.Group(); e.position.set(s * 0.062, 0.062, 0.198), (e.rotation.z = s * 0.42), g.hd.add(e);
      cut(e, EYE, [[-0.028, 0], [-0.012, 0.013], [0.02, 0.013], [0.03, 0.002], [0.012, -0.013], [-0.014, -0.012]], 0.014).castShadow = false;
      cut(e, HOT, [[-0.009, 0.008], [0.009, 0.008], [0.009, -0.007], [-0.009, -0.007]], 0.018).castShadow = false;
      this.eyes.push(e);
      // ears: long blades of ear, notched, dark inside, a bone ring's worth of scrap in one
      const E = g['er' + (s > 0 ? 'L' : 'R')];
      E.position.set(s * 0.118, 0.072, 0.0);
      cut(E, SKIN, [[0, -0.045], [0.08, -0.05], [0.17, -0.012], [0.33, 0.075], [0.2, 0.066], [0.165, 0.046], [0.13, 0.076], [0.05, 0.062], [0, 0.04]].map(([a, b]) => [a * s, b] as [number, number]), 0.018, [0, 0, 0], [0, 0, 0], 0.005);
      cut(E, RAG, [[0.02, -0.024], [0.09, -0.028], [0.2, 0.016], [0.12, 0.042], [0.04, 0.034]].map(([a, b]) => [a * s, b] as [number, number]), 0.008, [0, 0, 0.018]);
      if (s > 0) cut(E, BONE, [[-0.012, 0.0], [0.012, 0], [0.006, -0.07], [-0.004, -0.072]], 0.012, [0.12, -0.04, 0.016]);
    }
    loft(g.hd, SKIN, [[0.0, 0.03, 0.026], [0.05, 0.036, 0.034, 0, 0.004], [0.095, 0.03, 0.028, 0, -0.012], [0.135, 0.016, 0.018, 0, -0.045], [0.155, 0.004, 0.005, 0, -0.075]], { at: [0, 0.066, 0.185], rot: [1.75, 0, 0], seg: 10 });
    // a crest of greasy black hair, tied back with bone
    for (const [y, z, l, a] of [[0.17, 0.02, 0.1, -0.5], [0.175, -0.05, 0.14, -0.95], [0.15, -0.11, 0.17, -1.35], [0.1, -0.14, 0.14, -1.8]]) horn(g.hd, { t: [0x08070a, 0x100e13, 0x1d1920, 0x322b33, 0x4a414a], rim: 0x2c3040 } as Ramp, 0.034, l, [0, y - 0.01, z], [a, 0, 0], -0.03, 6);
    // the mouth: a black gape between the lip and the jaw, teeth both ways
    const maw = blob(g.hd, SKIND, [0.086, 0.034, 0.1], [0, -0.02, 0.088]); maw.material = MAW, (maw.castShadow = false);
    g.hd.scale.setScalar(1.2);
    const teeth = (p: THREE.Object3D, y: number, z: number, up: boolean, r: number) => { for (let i = -2; i <= 2; i++) { const a = i * 0.42, big = Math.abs(i) === 1 ? 1.75 : 1; horn(p, BONE, 0.017, 0.042 * big, [Math.sin(a) * r, y, z + Math.cos(a) * r * 1.05], [up ? 0.1 : Math.PI - 0.1, 0, 0], 0, 5); } };
    teeth(g.hd, -0.004, 0.082, false, 0.092);
    g.jw.position.set(0, -0.012, 0.02);
    loft(g.jw, SKIND, [[0.0, 0.098, 0.05, 0, 0.0, 2.4], [0.09, 0.096, 0.04, 0, 0.004, 2.4], [0.15, 0.07, 0.034, 0, 0.004, 2.3], [0.19, 0.034, 0.028, 0, 0.012]], { rot: [Math.PI / 2, 0, 0], at: [0, -0.04, -0.01], seg: 14 });
    horn(g.jw, SKIND, 0.026, 0.06, [0, -0.045, 0.165], [2.5, 0, 0]);
    teeth(g.jw, -0.012, 0.058, true, 0.086);
    // --- limbs: rope and knuckle. Big hands and feet, claws.
    for (const s of ['R', 'L'] as const) {
      const x = s === 'R' ? -1 : 1;
      loft(g['th' + s], SKIN, [[0.02, 0.044, 0.048], [-0.08, 0.058, 0.064, 0, 0.006], [-0.2, 0.036, 0.04], [-TH, 0.034, 0.036]], { seg: 12 });
      const S = g['sn' + s];
      blob(S, SKIN, [0.038, 0.042, 0.042], [0, 0, 0.014]);
      loft(S, SKIND, [[0, 0.032, 0.034], [-0.08, 0.043, 0.05, 0, -0.014], [-0.18, 0.026, 0.028], [-SN, 0.028, 0.03]], { seg: 12 });
      loft(S, RAG, [[-0.13, 0.042, 0.046, 0, -0.004], [-0.16, 0.036, 0.04], [-0.17, 0.04, 0.043], [-0.215, 0.033, 0.036]], { seg: 10 });
      const F = g['ft' + s];
      loft(F, SKIND, [[-0.05, 0.03, 0.026], [0.02, 0.04, 0.036, 0, 0.004], [0.1, 0.056, 0.024, 0, 0.018], [0.135, 0.05, 0.016, 0, 0.026]], { rot: [Math.PI / 2, 0, 0], at: [0, -0.004, 0], seg: 12 });
      for (const t of [-1, 0, 1]) horn(F, SKIND, 0.02, 0.06, [t * 0.036, -0.024, 0.125], [1.62, 0, -t * 0.3]), horn(F, BONE, 0.012, 0.045, [t * 0.05, -0.02, 0.17], [1.9, 0, -t * 0.3]);
      const U = g['ua' + s], A = g['fa' + s];
      blob(U, SKIN, [0.054, 0.05, 0.054], [0, -0.005, 0]);
      loft(U, SKIN, [[0.0, 0.038, 0.04], [-0.1, 0.044, 0.05, 0, 0.008], [-0.2, 0.028, 0.03], [-UA, 0.029, 0.03]], { seg: 12 });
      blob(A, SKIN, [0.034, 0.036, 0.036], [0, 0, 0]);
      horn(A, BONE, 0.02, 0.05, [0, 0.005, -0.02], [-1.7, 0, 0]);
      loft(A, SKIN, [[0, 0.03, 0.03], [-0.08, 0.044, 0.046, 0, 0.004], [-0.2, 0.027, 0.028], [-FA, 0.024, 0.026]], { seg: 12 });
      loft(A, s === 'L' ? HIDE : RAG, [[-0.1, 0.047, 0.05], [-0.13, 0.043, 0.045], [-0.14, 0.046, 0.048], [-0.2, 0.034, 0.036]], { seg: 10 });
      const H = g['ha' + s];
      blob(H, SKIND, [0.042, 0.05, 0.03], [0, -0.03, 0]);
      if (s === 'L') { for (const t of [-1, 0, 1]) loft(H, SKIN, [[0, 0.017, 0.017], [-0.045, 0.015, 0.016, t * 0.012, 0.008], [-0.085, 0.011, 0.012, t * 0.018, 0.03]], { at: [t * 0.03, -0.06, 0], seg: 7 }), horn(H, BONE, 0.013, 0.075, [t * 0.047, -0.135, 0.03], [2.6, 0, -t * 0.16], 0.02, 5); horn(H, SKIN, 0.018, 0.07, [-x * 0.036, -0.02, 0.01], [2.1, 0, x * 0.9]); }
      else { loft(H, SKIN, [[0.0, 0.03, 0.036, 0, 0, 3], [-0.03, 0.044, 0.05, 0, 0.004, 3], [-0.068, 0.036, 0.042, 0, 0.004, 3]], { seg: 10 }); }
    }
    // --- the knife: a long notched cleaver of a thing, bound in hide, rust up the back, a bright filed edge.
    const W = g.kn;
    loft(W, HIDE, [[0.07, 0.018, 0.02], [0.03, 0.016, 0.018], [-0.05, 0.019, 0.021]], { seg: 8 });
    horn(W, BONE, 0.02, 0.05, [0, 0.065, 0], [0, 0, 0]);
    cut(W, IRON, [[-0.05, 0.012], [0.05, 0.02], [0.055, -0.008], [-0.05, -0.016]], 0.036, [0, -0.06, 0], [0, Math.PI / 2, 0]);
    const blade: [number, number][] = [[-0.028, -0.06], [0.03, -0.06], [0.046, -0.2], [0.028, -0.215], [0.05, -0.25], [0.05, -0.36], [0.034, -0.375], [0.05, -0.405], [0.03, -0.5], [-0.034, -0.6], [-0.03, -0.42], [-0.012, -0.4], [-0.034, -0.36]];
    cut(W, RUST, blade, 0.012, [0, 0, 0], [0, -Math.PI / 2, 0], 0.004);
    cut(W, BONE, [[0.034, -0.08], [0.048, -0.2], [0.03, -0.212], [0.054, -0.25], [0.054, -0.36], [0.037, -0.374], [0.053, -0.405], [0.032, -0.5], [-0.03, -0.6], [0.018, -0.49], [0.034, -0.4], [0.034, -0.26]], 0.024, [0, 0, 0], [0, -Math.PI / 2, 0]);
    // --- rags: a torn loincloth, a scrap of cloak off one shoulder
    const back = V(), nrm = V();
    const rag = (z: number, s: number, l: number) => new Cloth(root, 5, 5, (i, o) => { g.pel.localToWorld(o.set((i / 4 - 0.5) * 0.15, 0.01, z)); root.worldToLocal(o); }, (i) => l + [-0.05, 0.04, -0.03, 0.06, -0.06][i], RAG, () => 0.15, 0.01, 0.93, (v) => {
      nrm.set(0, 0, s).applyQuaternion(g.pel.quaternion), back.copy(g.pel.position);
      const k = v.clone().sub(back).dot(nrm); if (k < 0.08) v.addScaledVector(nrm, (0.08 - k) * 0.6);
    });
    this.cloths.push(rag(0.085, 1, 0.27), rag(-0.08, -1, 0.24));
    this.cloths.push(new Cloth(root, 7, 6, (i, o) => { const u = i / 6; g.ch.localToWorld(o.set(lerp(-0.13, 0.15, u), 0.33 - Math.abs(u - 0.5) * 0.03, -0.075)); root.worldToLocal(o); }, (i) => 0.44 + [-0.08, 0.05, -0.03, 0.09, -0.04, 0.05, -0.1][i], HIDE, (j) => 0.28 + j * 0.12, 0.018, 0.95, (v) => {
      nrm.set(0, 0, -1).applyQuaternion(g.ch.quaternion), back.set(0, 0.15, 0).applyQuaternion(g.ch.quaternion).add(g.ch.position);
      const k = v.clone().sub(back).dot(nrm); if (k < 0.15 && v.distanceTo(back) < 0.34) v.addScaledVector(nrm, (0.15 - k) * 0.6);
    }));
    root.scale.setScalar(1.45);
  }
  pose(p: GP): void {
    const g = this.g;
    g.pel.position.set(p.pel[0], p.pel[1], p.pel[2]), g.pel.rotation.set(p.pr[0], p.pr[1], p.pr[2], 'YXZ'), g.pel.updateMatrix();
    g.ch.position.copy(V(0, 0.04, 0).applyMatrix4(g.pel.matrix)), g.ch.rotation.set(p.ch[0], p.ch[1], p.ch[2], 'YXZ'), g.ch.updateMatrix();
    g.hd.position.copy(V(0, 0.37, 0.05).applyMatrix4(g.ch.matrix)), g.hd.rotation.set(p.hd[0], p.hd[1], p.hd[2], 'YXZ');
    g.jw.rotation.x = p.jaw[0];
    g.erL.rotation.set(0, 0.45 - p.ear[0] * 0.5, 0.12 + p.ear[1]), g.erR.rotation.set(0, -0.45 + p.ear[0] * 0.5, -0.12 - p.ear[1]);
    for (const e of this.eyes) e.scale.set(p.eye[0], p.eye[1], 1);
    const k = V(), ft = V();
    for (const s of ['R', 'L'] as const) {
      const x = s === 'R' ? -1 : 1, hip = V(x * HX, 0, 0).applyMatrix4(g.pel.matrix), f = s === 'R' ? p.fR : p.fL, F = g['ft' + s];
      F.rotation.set(f[3], f[4], 0, 'YXZ'), F.position.set(f[0], f[1] + 0.045 + Math.max(0, Math.sin(f[3])) * 0.09, f[2]);
      ft.copy(F.position);
      const want = ft.clone();
      joint(hip, ft, TH, SN, V(Math.sin(f[4]) + x * 0.5, 0.15, Math.cos(f[4])), k);
      F.position.add(ft.sub(want));
      const fr = V(Math.sin(f[4]), 0.05, Math.cos(f[4]));
      aim(g['th' + s], hip, k, fr), aim(g['sn' + s], k, F.position, fr);
      const S = V(x * SX, SY, 0).applyMatrix4(g.ch.matrix), h = V().fromArray(s === 'R' ? p.hR : p.hL), e = V(), pole = V().fromArray(s === 'R' ? p.eR : p.eL);
      joint(S, h, UA, FA, pole, e);
      aim(g['ua' + s], S, e, V(0, 0, 1)), aim(g['fa' + s], e, h, pole.clone().negate());
      const d = h.clone().sub(e).normalize();
      if (s === 'R') {
        const w = V().fromArray(p.kn).normalize(), at = h.clone().addScaledVector(d, 0.03);
        aim(g.haR, h, h.clone().add(d), w), aim(g.kn, at, at.clone().add(w), V(0, 0, 1).addScaledVector(d, 0.5));
        this.base.copy(at).addScaledVector(w, 0.12), this.tip.copy(at).addScaledVector(w, 0.58);
      } else aim(g.haL, h, h.clone().add(d.clone().lerp(V(0, -0.2, 1), 0.4)), V(0, -1, 0.4));
    }
    this.root.updateMatrixWorld(true);
  }
}

export const PROWL: GP = {
  pel: [0, 0.43, -0.06], pr: [0.3, 0.15, 0], ch: [0.62, 0.1, 0], hd: [-0.16, 0.05, 0], jaw: [0.3], ear: [0, 0.15], eye: [1.15, 1.05],
  hR: [-0.4, 0.5, 0.34], kn: [-0.3, 0.75, 0.6], hL: [0.52, 0.5, 0.26], fL: [0.17, 0, 0.18, 0, 0.3], fR: [-0.15, 0, -0.17, 0.15, -0.45], eR: [-0.9, 0.35, -0.5], eL: [0.9, 0.4, -0.5],
};
const K = (o: Partial<GP>, b: GP = PROWL): GP => ({ ...b, ...o });
const HIT = (k: number, s: number): GP => K({ pel: [s * 0.04 * k, 0.4 - 0.02 * k, -0.06 - 0.12 * k], pr: [-0.35 * k, 0.15 + s * 0.4 * k, s * 0.12 * k], ch: [0.72 - 1.05 * k, 0.1 + s * 0.6 * k, s * 0.2 * k], hd: [-0.75 * k, s * 0.45 * k, s * 0.35 * k], jaw: [0.6 * k], ear: [-0.6 * k, 0.7 * k], eye: [1.2, 0.25],
  hR: [-0.5, 0.75, -0.1], kn: [-0.6, 0.7, -0.3], hL: [0.55, 0.85, 0.12], fL: [0.17, 0.12 * k, 0.26, -0.3 * k, 0.3], fR: [-0.15, 0, -0.3, 0.2, -0.45], eR: [-0.7, -0.5, -0.5], eL: [0.7, -0.5, -0.5] });
const DOWN = K({ pel: [0, 0.24, -0.16], pr: [0.1, 0.3, 0.1], ch: [0.95, 0.2, 0.15], hd: [0.45, 0.1, 0.2], jaw: [0.3], ear: [-0.5, -0.5], eye: [1, 0.3], hR: [-0.32, 0.06, 0.2], kn: [-0.5, -0.02, 0.85], hL: [0.3, 0.05, 0.28], fL: [0.17, 0, 0.12, 0, 0.5], fR: [-0.14, 0.02, -0.36, 0.9, -0.3], eR: [-0.9, 0.4, -0.3] });
const THREAT = K({ pel: [0, 0.3, -0.2], pr: [0.1, -0.5, 0], ch: [0.42, -0.55, 0.05], hd: [0.14, 0.1, 0.06], jaw: [0.5], ear: [-0.7, 0.35], eye: [1.25, 0.5], hR: [-0.32, 0.98, -0.22], kn: [0.2, 0.35, -0.95], hL: [0.24, 0.5, 0.52], fL: [0.16, 0, 0.2, 0, 0.2], fR: [-0.17, 0, -0.36, 0.3, -0.6], eR: [-0.9, 0.2, -0.3] });
const LEAP = K({ pel: [0, 0.68, 0.1], pr: [0.5, -0.1, 0], ch: [0.5, -0.1, 0], hd: [-0.2, 0, 0], jaw: [0.8], ear: [-1, 0.5], eye: [1.6, 1.5], hR: [-0.22, 1.22, 0.32], kn: [0.05, 0.75, 0.5], hL: [0.34, 0.85, 0.55], fL: [0.13, 0.42, 0.18, 0.6, 0.2], fR: [-0.13, 0.26, -0.42, 1.3, -0.2], eR: [-0.9, 0.3, 0] });
const STAB = K({ pel: [0, 0.5, 0.26], pr: [0.7, 0.35, 0], ch: [0.95, 0.4, 0], hd: [-0.1, -0.1, 0], jaw: [0.7], ear: [-1, 0.4], eye: [1.6, 1.4], hR: [-0.08, 0.72, 0.78], kn: [0.05, -0.25, 0.95], hL: [0.42, 0.62, 0.06], fL: [0.14, 0.14, 0.36, 0, 0.2], fR: [-0.13, 0.22, -0.4, 1.2, -0.2], eR: [-0.9, 0.3, 0] });
const SKID = K({ pel: [0, 0.27, -0.12], pr: [0.2, 0.2, 0], ch: [0.75, 0.1, 0], hd: [-0.05, 0, 0], jaw: [0.35], ear: [-0.4, 0.1], eye: [1.1, 0.6], hR: [-0.45, 0.5, -0.05], kn: [-0.7, 0.4, 0.4], hL: [0.24, 0.05, 0.42], fL: [0.2, 0, 0.3, -0.2, 0.4], fR: [-0.18, 0, -0.3, 0.4, -0.6] });
type Key = [t: number, p: GP, e?: number];
const FIGHT: Key[] = [
  [0, PROWL], [0.6, K({ pel: [0, 0.37, -0.1], hR: [-0.38, 0.5, 0.2] })], [0.78, K({ pel: [0, 0.36, -0.12], ear: [-0.3, 0.2] })],
  [0.81, HIT(0.75, 1), 3], [0.9, HIT(0.75, 1)], [1.1, K({ pel: [0, 0.36, -0.12], pr: [0.2, 0.2, 0] }), 1.4], [1.2, K({ pel: [0, 0.36, -0.12] })],
  [1.23, HIT(0.85, -1), 3], [1.33, HIT(0.85, -1)], [1.6, K({ pel: [0, 0.34, -0.14], ch: [0.6, 0, 0.1], hd: [0.2, 0, 0.1], ear: [-0.5, -0.2] }), 1.4], [1.84, K({ pel: [0, 0.33, -0.16], hL: [0.2, 0.75, 0.4], hd: [-0.2, 0, 0], eye: [1.4, 1.3] })],
  [1.87, HIT(1.25, 1), 3], [2.0, HIT(1.25, 1)], [2.22, DOWN, 2.4], [2.6, K({ ...DOWN, hd: [0.3, 0, -0.1] })], [2.9, K({ pel: [0, 0.34, -0.1], hd: [-0.1, 0, 0], jaw: [0.3] }), 1.6], [3.0, PROWL],
  [3.14, THREAT, 3], [3.4, K({ ...THREAT, pel: [0, 0.27, -0.23] })], [3.48, LEAP, 1.6], [3.52, LEAP], [3.56, STAB, 2], [3.66, STAB], [3.86, SKID, 2.4], [4.15, K({ ...SKID, pel: [0, 0.29, -0.1] })], [4.6, PROWL, 1.6], [5, PROWL],
];
export const GOB_X: [number, number][] = [[0, 0], [0.8, 0], [0.88, -0.12], [1.21, -0.12], [1.3, -0.3], [1.86, -0.3], [2.2, -1.1], [2.95, -1.1], [3.0, -0.95], [3.4, -0.95], [3.57, 0.12], [3.68, 0.12], [3.95, -0.45], [4.2, -0.45], [4.75, 0], [5, 0]];
const twitch = (p: GP, t: number, a: number): GP => {
  const b = Math.sin(t * 4.2), s = Math.sin(t * 2.1), j = Math.max(0, Math.sin(t * 1.3 + 1)) ** 12;
  return { ...p, pel: [p.pel[0] + s * 0.022 * a, p.pel[1] + b * 0.012 * a, p.pel[2]], pr: [p.pr[0], p.pr[1], p.pr[2] + s * 0.06 * a], ch: [p.ch[0] + b * 0.035 * a, p.ch[1] + s * 0.08 * a, p.ch[2]], hd: [p.hd[0] - b * 0.03 * a, p.hd[1] - s * 0.12 * a, p.hd[2] + (j * 0.5 + s * 0.05) * a], ear: [p.ear[0] + j * a, p.ear[1] + b * 0.05 * a],
    hR: [p.hR[0], p.hR[1] + s * 0.03 * a, p.hR[2] + b * 0.018 * a], kn: [p.kn[0] + s * 0.22 * a, p.kn[1] + b * 0.1 * a, p.kn[2]], hL: [p.hL[0], p.hL[1] - s * 0.03 * a, p.hL[2] - b * 0.02 * a] };
};
export const gobFight = (t: number): GP => twitch(keyed(FIGHT, t % 5, mixG), t, t % 5 < 0.7 || t % 5 > 4.4 ? 1 : 0.15);
const SNARL = K({ pel: [0, 0.44, 0], ch: [0.5, -0.25, 0], hd: [-0.15, 0.1, 0.12], jaw: [0.62], ear: [-0.9, 0.35], eye: [1.4, 1.2], hR: [-0.42, 0.72, 0.22], kn: [-0.4, 0.8, 0.4], hL: [0.4, 0.62, 0.42] });
export const gobIdle = (t: number): GP => twitch(keyed([[0, PROWL], [3.1, PROWL], [3.4, SNARL, 3], [4.2, K({ ...SNARL, hd: [-0.15, 0.1, -0.05] })], [4.7, PROWL, 2], [6, PROWL]] as Key[], t % 6, mixG), t, 1);
export function gobRun(t: number): GP {
  const T = 0.476, p = t / T + 0.2, a = p * Math.PI * 2, L = runFoot(p, 0.24, 0.66), R = runFoot(p + 0.5, 0.24, 0.66), s = Math.sin(a + 0.9), two = Math.cos(a * 2 - 1.6);
  return { pel: [0, 0.42 + two * 0.035, 0], pr: [0.6, s * 0.35, 0], ch: [1.0 + two * 0.07, -s * 0.4, 0], hd: [-0.12 - two * 0.06, s * 0.1, s * 0.08], jaw: [0.35 + two * 0.12], ear: [-1.1, 0.25 + two * 0.22], eye: [1.1, 0.9],
    hR: [-0.36, 0.52 + two * 0.02, -0.02 - s * 0.24], kn: [-0.45, 0.12, -0.85], hL: [0.3, 0.4 - s * 0.1, 0.36 + s * 0.24], fL: [0.08, L[1], L[0], L[2], 0.1], fR: [-0.08, R[1], R[0], R[2], -0.1], eR: [-0.9, 0.5, -0.4], eL: [0.9, 0.5, -0.4] };
}
void clamp; void smooth;
