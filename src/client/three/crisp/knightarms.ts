/**
 * What the crisp Warrior fights with, by kit: the broad sword and kite shield, the greatsword, the spear and the same
 * shield. Each weapon hangs from the right fist, its -y the point, its breadth along z. crispknight.ts is the man.
 */
import * as THREE from 'three';
import { blob, cut, horn, loft, type Part } from './kit';
import { BLADE, CRIMSON, GOLD, LEATHER, STEEL, TRIM, WOOD, type Ramp } from './paint';

const across: [number, number, number] = [0, Math.PI / 2, 0];
/** A blade ground to a ridge down the middle, through [height, half breadth] from the guard to the point; `d` half its thickness at the ridge. */
function edge(w: Part, at: [y: number, half: number][], d: number): void {
  const n = at.length - 1;
  for (const [s, z] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) {
    const v = at.flatMap(([y, r], i) => (i < n ? [[0, y, d * z], [r * s, y, 0]] : [[0, y, 0]])), g = new THREE.BufferGeometry(), t: number[][] = [];
    for (let i = 0; i < n; i++) t.push(...(i < n - 1 ? [[i * 2, i * 2 + 2, i * 2 + 1], [i * 2 + 1, i * 2 + 2, i * 2 + 3]] : [[i * 2, i * 2 + 2, i * 2 + 1]]));
    g.setAttribute('position', new THREE.Float32BufferAttribute(t.flatMap((f) => (s * z > 0 ? f : [f[0], f[2], f[1]])).flatMap((i) => v[i]), 3));
    w.s.add(w, BLADE, g, { flat: true, rot: across });
  }
}

/** The sword (its -y the point): a broad bevelled blade, a dark fuller, a swept gold guard. */
function sword(w: Part): void {
  loft(w, LEATHER, [[0.12, 0.019, 0.022], [0.04, 0.024, 0.027], [-0.06, 0.02, 0.023]], { seg: 8 });
  blob(w, GOLD, [0.036, 0.036, 0.036], [0, 0.145, 0]);
  cut(w, GOLD, [[-0.18, 0.045], [-0.15, 0.0], [-0.05, -0.012], [0.05, -0.012], [0.15, 0.0], [0.18, 0.045], [0.16, -0.035], [0.04, -0.05], [-0.04, -0.05], [-0.16, -0.035]], 0.04, [0, -0.075, 0], across, 0.006);
  edge(w, [[-0.12, 0.052], [-1.1, 0.043], [-1.3, 0]], 0.016);
  cut(w, STEEL, [[-0.009, -0.12], [0.009, -0.12], [0.006, -0.8], [-0.006, -0.8]], 0.036, [0, 0, 0], across);
}

/** How far out the back of the shield is at (x, y) on it: as it is bowed below. */
export const shieldBack = (x: number, y: number): number => 0.045 - x * x * 1.5 - (y + 0.05) ** 2 * 0.1;
/** The kite shield, bowed: a steel rim, a crimson field, a gold bar and spear-head. */
function shield(p: Part): void {
  const kite = (k: number, z: number, r: Ramp): void => {
    const g = new THREE.BufferGeometry(), pos: number[] = [], idx: number[] = [], nx = 8, ny = 12;
    for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) {
      const t = j / ny, y = 0.36 - t * 0.98, w = 0.235 * (t < 0.28 ? 0.94 + 0.06 * Math.sin((t / 0.28) * 1.57) : Math.cos(((t - 0.28) / 0.72) * 1.5) ** 0.85), u = (i / nx) * 2 - 1, x = u * w * k;
      pos.push(x, (y + 0.035 * (1 - u * u) * (1 - t) ** 6) * (k * 0.5 + 0.5) - (1 - k) * 0.06, z - x * x * 1.5 - (y + 0.05) ** 2 * 0.1);
    }
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const a = j * (nx + 1) + i; idx.push(a, a + nx + 1, a + 1, a + 1, a + nx + 1, a + nx + 2); }
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)), g.setIndex(idx), g.computeVertexNormals();
    p.s.add(p, r, g, { two: true });
  };
  kite(1.08, 0.05, TRIM), kite(0.9, 0.066, CRIMSON);
  cut(p, GOLD, [[-0.02, 0.25], [0, 0.29], [0.02, 0.25], [0.018, -0.36], [0, -0.44], [-0.018, -0.36]], 0.012, [0, 0, 0.076]);
  cut(p, GOLD, [[-0.17, 0.13], [0.17, 0.13], [0.165, 0.09], [-0.165, 0.09]], 0.012, [0, 0, 0.06]);
  blob(p, GOLD, [0.05, 0.05, 0.03], [0, 0.11, 0.08]);
}

/** The greatsword: a grip for two hands, a long straight cross, a bare stretch with two lugs, and a blade near his own height. */
function greatsword(w: Part): void {
  loft(w, LEATHER, [[0.36, 0.021, 0.024], [0.2, 0.026, 0.029], [0.17, 0.022, 0.025], [-0.07, 0.026, 0.029]], { seg: 8 });
  for (const y of [0.165, 0.185]) loft(w, GOLD, [[y + 0.012, 0.029, 0.032], [y - 0.006, 0.029, 0.032]], { seg: 8 });
  blob(w, GOLD, [0.04, 0.05, 0.046], [0, 0.4, 0]);
  cut(w, GOLD, [[-0.27, 0.02], [-0.245, 0.028], [-0.05, 0.016], [0.05, 0.016], [0.245, 0.028], [0.27, 0.02], [0.262, -0.026], [0.05, -0.03], [-0.05, -0.03], [-0.262, -0.026]], 0.044, [0, -0.1, 0], across, 0.006);
  // (The bare stretch over the cross, and the lugs that keep a blade off the fingers there.)
  cut(w, STEEL, [[-0.042, -0.12], [0.042, -0.12], [0.046, -0.31], [-0.046, -0.31]], 0.03, [0, 0, 0], across, 0.004);
  for (const s of [1, -1]) cut(w, TRIM, [[0.03 * s, -0.285], [0.115 * s, -0.33], [0.045 * s, -0.36]].map(([a, b]) => [a, b] as [number, number]), 0.026, [0, 0, 0], across, 0.004);
  edge(w, [[-0.31, 0.074], [-1.36, 0.06], [-1.62, 0]], 0.02);
  cut(w, STEEL, [[-0.012, -0.32], [0.012, -0.32], [0.007, -1.1], [-0.007, -1.1]], 0.044, [0, 0, 0], across);
}

/** The spear: an ash shaft held at its balance, a long leaf of a head with two wings under it, a crimson tuft, an iron foot. */
function spear(w: Part): void {
  loft(w, WOOD, [[0.6, 0.022, 0.022], [0, 0.027, 0.027], [-1.42, 0.022, 0.022]], { seg: 8 });
  loft(w, LEATHER, [[0.13, 0.03, 0.03], [-0.13, 0.031, 0.031]], { seg: 8 });
  horn(w, TRIM, 0.03, 0.13, [0, 0.58, 0], [0, 0, 0]);
  for (const a of [0.4, 1.9, 3.5, 5.0]) horn(w, CRIMSON, 0.026, 0.15, [Math.sin(a) * 0.022, -1.3, Math.cos(a) * 0.022], [Math.cos(a) * 0.5, 0, -Math.sin(a) * 0.5], 0, 5);
  loft(w, GOLD, [[-1.29, 0.031, 0.031], [-1.34, 0.036, 0.036], [-1.36, 0.028, 0.028]], { seg: 8 });
  loft(w, TRIM, [[-1.35, 0.029, 0.029], [-1.47, 0.02, 0.02]], { seg: 8 });
  cut(w, TRIM, [[-0.1, -1.375], [-0.03, -1.405], [0.03, -1.405], [0.1, -1.375], [0.035, -1.445], [-0.035, -1.445]], 0.022, [0, 0, 0], across, 0.004);
  edge(w, [[-1.45, 0.02], [-1.55, 0.064], [-1.7, 0.042], [-1.86, 0]], 0.02);
}

/** A kit in his hands: what is made of it, where its trail runs (from the fist along the weapon) and for how long, and how it is held. */
export interface KnightArms {
  make: (g: Record<string, Part>) => void;
  shield: boolean;
  /** The left hand's room on the grip behind the right (both hands on it), nearest and furthest. */
  grip?: [number, number];
  base: number; tip: number; trail: number; hang: number;
  /** Its blows go in straight: the trail is a streak behind the point, not a crescent. */
  thrust?: boolean;
}
export type KnightKit = 'sword' | 'greatsword' | 'spear';
export const ARMS: Record<KnightKit, KnightArms> = {
  sword: { make: (g) => { sword(g.sw), shield(g.sh); }, shield: true, base: 0.3, tip: 1.28, trail: 0.085, hang: 0.03 },
  greatsword: { make: (g) => greatsword(g.sw), shield: false, grip: [0.13, 0.32], base: 0.5, tip: 1.6, trail: 0.12, hang: 0.05 },
  spear: { make: (g) => { spear(g.sw), shield(g.sh); }, shield: true, base: 1.45, tip: 1.86, trail: 0.06, hang: 0.03, thrust: true },
};
