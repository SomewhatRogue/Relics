/** What is thrown and shot, true size (a tile is 0.8 m): the knife, the crossbow's bolt, the blowpipe's dart, the javelin. Each about its middle, the way `face` or `tip` (turned.ts) has just set it. */
import { type Kit, roll } from './kit';
import { ASH, BLADE, BRASS, GRIP, ICE, FIRE, STORM, VENOM } from './ramps';
import { A, leaf, turned } from './turned';
import type { Augment } from '../../../shared/tuning';

/** Half their lengths, middle to point. */
export const HALF = { arrow: 0.475, heart: 0.64, bolt: 0.31, knife: 0.23, dart: 0.17, javelin: 1.05 } as const;

const K_BLADE = [-0.05, 0.045, 0.02, 0.058, 0.13, 0.048, 0.23, 0], K_GRIP = [-0.21, 0.026, -0.06, 0.02], K_KNOB = [-0.24, 0, -0.215, 0.034, -0.19, 0], K_GUARD = [-0.065, 0.062, -0.04, 0.062];
/** A throwing knife, 37 cm: a leaf of steel, a brass guard and end, the grip bound in leather. */
export function knife(k: Kit, x: number, y: number, z: number): void {
  turned(k, x, y, z, K_BLADE, 4, BLADE, 0.3, 0.75), turned(k, x, y, z, K_GRIP, 4, GRIP, 0.8, 0.5);
  turned(k, x, y, z, K_GUARD, 4, BRASS, 0.45, 0.6);
  if (k.at(x, y, z) < 0.03) turned(k, x, y, z, K_KNOB, 4, BRASS, 1, 0.5);
}

const Q_SHAFT = [-0.3, 0.026, 0.16, 0.03], Q_HEAD = [0.13, 0.042, 0.18, 0.062, 0.31, 0];
/** A crossbow bolt, half a metre and thick as a thumb: a square head, two stiff vanes of leather. */
export function quarrel(k: Kit, x: number, y: number, z: number): void {
  const w = Math.max(0.07, k.at(x, y, z) * 2);
  turned(k, x, y, z, Q_SHAFT, 4, ASH, 1, 0.7), turned(k, x, y, z, Q_HEAD, 4, BLADE, 1, 1.3);
  leaf(k, x, y, z, -0.29, -0.08, w, 1, 0.25, 0xb8332a), leaf(k, x, y, z, -0.29, -0.08, w, -1, 0.25, 0x8e231d);
}

const D_PIN = [-0.1, 0.01, 0.17, 0.004], D_TUFT = [-0.17, 0.045, -0.06, 0.012], D_WET = [0.08, 0.013, 0.17, 0];
/** The blowpipe's dart, a hand long: a needle wet with venom, a tuft of down to fly by. */
export function dart(k: Kit, x: number, y: number, z: number): void {
  turned(k, x, y, z, D_PIN, 3, ASH, 1, 0.5), turned(k, x, y, z, D_TUFT, 4, [0x8f8468, 0xc8bd9c, 0xf2ead0], 1, 1), turned(k, x, y, z, D_WET, 3, VENOM, 1, 0.6);
}

const J_SHAFT = [-1.05, 0.016, -0.55, 0.032, 0.62, 0.038], J_HEAD = [0.6, 0.03, 0.72, 0.085, 0.86, 0.06, 1.05, 0], J_RING = [0.56, 0.05, 0.64, 0.05], J_GRIP = [-0.16, 0.047, 0.1, 0.047], J_BUTT = [-1.08, 0, -1.03, 0.032, -0.95, 0.022];
/** The relic javelin, as long as a man: ash, a grip of cord at its balance, a long pale head on a gold collar, and its element alight on the head. */
export function javelin(k: Kit, x: number, y: number, z: number, el: Augment, step: number, seed: number): void {
  turned(k, x, y, z, J_SHAFT, 5, ASH, 1, 0.8), turned(k, x, y, z, J_GRIP, 5, GRIP, 1, 1);
  turned(k, x, y, z, J_HEAD, 4, el === 'frost' ? ICE : BLADE, 0.35, 1.2), turned(k, x, y, z, J_RING, 5, BRASS, 1, 1.1), turned(k, x, y, z, J_BUTT, 4, BRASS, 1, 0.9);
  if (!el || el === 'frost') return;
  // (Licks blown back off the head, or short breaks of lightning about it.)
  const { fx, fy, fz, sx, sy, sz, ux, uy, uz } = A, tones = el === 'fire' ? [FIRE[1], FIRE[2], FIRE[3]] : [STORM[1], STORM[2]];
  for (let i = 0; i < 4; i++) {
    const g = roll(seed + step, i) * 6.28, c = Math.cos(g), q = Math.sin(g), a = 0.95 - i * 0.12, r = 0.1 + 0.12 * roll(seed + step, i + 5), b = a - (el === 'fire' ? 0.3 : 0.12);
    const x0 = x + fx * a + (sx * c + ux * q) * 0.05, y0 = y + fy * a + (sy * c + uy * q) * 0.05, z0 = z + fz * a + (sz * c + uz * q) * 0.05;
    k.stroke(x0, y0, z0, x + fx * b + (sx * c + ux * q) * r, y + fy * b + (sy * c + uy * q) * r + 0.04, z + fz * b + (sz * c + uz * q) * r, el === 'fire' ? 0.05 : 0.022, tones, 0.6, 0);
  }
}
