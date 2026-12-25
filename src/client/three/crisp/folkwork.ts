/**
 * The town's trades at their work (what trade3d.ts and work3d.ts pose today's figures in), as keys of their own on the crisp body. Each is
 * given its pose at rest and the moment (`Do`): which stop of the round, whether walking between two, and says what is in the hands. Heights
 * are what stands there (vale/wickhold/street.ts): the anvil's face at 1.0, the block's top at 0.7, the tub's rim at 0.8.
 */
import type { Npc } from '../../../shared/arena';
import type { ToolName } from './folktools';
import { spell } from './folkkeys';
import { clamp, lerp, smooth } from './kit';
import type { KP } from './pose';

export interface Do {
  /** His own clock (s); which working stop he stands at (-1: none); on his way between two, and whether it is the way out (from the first stop to the next). */
  t: number; stop: number; walking: boolean; out: boolean;
  tools: Set<ToolName>; /** How high the pail in the well hangs. */ lift: number;
}
type Work = (p: KP, d: Do) => void;
const put = (p: KP, o: Partial<KP>): void => { for (const k of Object.keys(o) as (keyof KP)[]) for (let i = 0; i < o[k]!.length; i++) p[k][i] = o[k]![i]; };
/** The left hand on the same haft as the right, `far` along it. */
const both = (p: KP, far: number, side = 0.02): void => { const [x, y, z] = p.wR, l = Math.hypot(x, y, z) || 1; for (let i = 0; i < 3; i++) p.hL[i] = p.hR[i] + ([x, y, z][i] / l) * far; p.hL[0] += side; };
/** Up slow, down quick, and a moment where it lands: 1 at the top, 0 on the work. */
export const swing = (k: number, up = 0.62): number => (k < up ? smooth(k / up) : k < up + 0.09 ? 1 - ((k - up) / 0.09) ** 2 : 0);
const mix3 = (a: number[], b: number[], k: number): number[] => a.map((v, i) => lerp(v, b[i], k));
/** Feet set wide to work. */
const BRACED: Partial<KP> = { fL: [0.16, 0, 0.2, 0, 0.15], fR: [-0.18, 0, -0.16, 0, -0.55], pel: [0.01, 0.86, 0.02], pr: [0.04, -0.12, 0] };

export const smith: Work = (p, d) => {
  if (d.walking) return d.tools.add('hammer'), d.tools.add('tongs'), put(p, { wR: [0.1, -0.7, 0.6], sh: [0, -0.7, 0.7] });
  d.tools.add('tongs').add('hammer');
  if (d.stop === 1) return put(p, { ...BRACED, ch: [0.24, 0.1, 0], hd: [0.16, 0, 0], hL: [0.14, 1.06, 0.46], sh: [-0.05, -0.12, 1], eL: [0.9, -0.3, -0.2], hR: [-0.34, 0.92, 0.12], wR: [0.05, -0.8, 0.5] });
  // Three blows and a look at it.
  const beat = (d.t * 1.15) % 4, a = beat < 3 ? swing(beat % 1) : 0.3;
  put(p, { ...BRACED, ch: [0.26 - a * 0.22, -0.1 - a * 0.25, a * 0.06], hd: [0.24, -0.08, 0], hL: [0.24, 1.0, 0.36], sh: [-0.42, 0.02, 0.62], eL: [0.9, -0.2, -0.4], hR: mix3([-0.14, 1.06, 0.4], [-0.34, 1.62, 0.02], a), wR: mix3([0.12, -0.08, 1], [-0.1, 0.8, -0.62], a), eR: [-0.9, -0.2, -0.3] });
};
export const chop: Work = (p, d) => {
  if (d.walking) return d.out ? (d.tools.add('logs'), put(p, { hR: [-0.17, 1.02, 0.3], hL: [0.17, 1.02, 0.3], eR: [-0.9, 0, -0.5], eL: [0.9, 0, -0.5], ch: [-0.04, 0, 0] })) : (d.tools.add('axe'), put(p, { wR: [0, -0.3, 1], hR: [-0.34, 0.9, 0.06] }));
  if (d.stop === 1) {
    const k = Math.sin(clamp(((d.t * 0.8) % 1) / 0.6) * Math.PI);
    if ((d.t * 0.8) % 1 < 0.55) d.tools.add('logs');
    return put(p, { ch: [0.1 + 0.7 * k, 0, 0], pel: [0, 0.9 - 0.16 * k, -0.1 * k], hd: [0.3, 0, 0], hR: [-0.19, 1.0 - 0.36 * k, 0.32 + 0.2 * k], hL: [0.19, 1.0 - 0.36 * k, 0.32 + 0.2 * k], fL: [0.15, 0, 0.12, 0, 0.2], fR: [-0.15, 0, -0.1, 0.2 * k, -0.3] });
  }
  d.tools.add('axe');
  const a = swing((d.t * 0.42) % 1, 0.7), s = Math.sin(clamp((((d.t * 0.42) % 1) - 0.06) / 0.6) * Math.PI);
  put(p, { ...BRACED, pel: [0, 0.82 + 0.08 * a, 0.04 - 0.06 * a], ch: [0.46 - 0.6 * a, -0.06, 0], hd: [0.26 - 0.1 * a, 0, 0], hR: mix3([-0.02, 0.84, 0.42], [-0.08, 1.86, -0.06], a), wR: mix3([0.02, -0.06, 1], [0, 0.35, -0.94], a), eR: [-0.9, 0.1, -0.1], eL: [0.9, 0.1, -0.1] });
  both(p, -0.1 + 0.32 * s * a, 0.04);
};
/** The broom, and the shovel under it. */
export const sweep: Work = (p, d) => {
  d.tools.add('broom');
  const t = d.t * 2.6, s = Math.sin(t), c = Math.cos(t);
  if (d.walking) return put(p, { ch: [0.14, -0.1, 0], hd: [0.22, 0, 0], hR: [-0.1, 0.92, 0.32], wR: [0.18 + 0.2 * Math.sin(d.t * 3), -0.86, 0.5], eR: [-0.9, 0, -0.3], eL: [0.9, -0.3, 0] }), both(p, -0.44, 0.03);
  put(p, { ch: [0.2, 0.18 * s, -0.03 * s], hd: [0.26, 0.1 * s, 0], pel: [0.03 * s, 0.89, 0], fL: [0.13, 0, 0.14, 0, 0.2], fR: [-0.14, 0, -0.1, 0.25, -0.45], hR: [-0.08 + 0.1 * s, 0.93 + 0.03 * Math.max(0, c), 0.34], wR: [0.62 * s, -0.84 + 0.1 * Math.max(0, c), 0.5], eR: [-0.9, 0, -0.3], eL: [0.9, -0.3, 0] });
  both(p, -0.44, 0.03);
};
export const shovel: Work = (p, d) => {
  d.tools.add('spade');
  if (d.walking) return put(p, { hR: [-0.3, 1.18, 0.24], wR: [-0.08, 0.72, -0.72], eR: [-0.8, -0.4, -0.3] });
  // In with a foot on it, up, and over to the side.
  const k = (d.t * 0.46) % 1, dig = k < 0.35 ? smooth(k / 0.35) : 1, up = smooth(clamp((k - 0.4) / 0.25)), back = smooth(clamp((k - 0.82) / 0.18)), u = up * (1 - back), g = dig * (1 - up);
  put(p, { ...BRACED, pel: [0.02, 0.88 - 0.12 * g, 0.02 + 0.05 * g], ch: [0.36 + 0.26 * g - 0.3 * u, -0.1 + 0.75 * u, 0], hd: [0.34 - 0.2 * u, 0.4 * u, 0], hR: mix3([-0.1, 0.84 - 0.14 * g, 0.4], [0.18, 1.06, 0.42], u), wR: mix3([0.06, -0.82, 0.5], [0.84, 0.18, 0.5], u), fR: [-0.15, 0.16 * (1 - Math.abs(g * 2 - 1)) * (1 - up), 0.02 + 0.2 * g * (1 - up), 0, -0.2], eR: [-0.9, 0, -0.2], eL: [0.9, -0.2, -0.2] });
  both(p, -0.5, 0.04);
};
/** A plank on the shoulder and a hand up to it. */
export const haul: Work = (p, d) => {
  d.tools.add('plank');
  put(p, { hR: [-0.27, 1.56, 0.2], eR: [-1, 0.1, 0], ch: [0.06, 0, 0.09], hd: [0.02, 0.06, 0.16] });
  if (!d.walking) put(p, { hL: [0.255, 1.02, 0.05], eL: [1, 0.1, -0.35] });
};
export const wash: Work = (p, d) => {
  if (d.walking) return d.out ? (d.tools.add('bucket'), put(p, { hR: [-0.4, 0.86, 0.04], wR: [0, -1, 0], hL: [0.42, 1.0, 0.0], eL: [0.9, 0.1, -0.4], ch: [0.05, 0, -0.12], pr: [0, 0, -0.04] })) : (d.tools.add('basket'), put(p, { hR: [-0.25, 1.02, 0.3], hL: [0.25, 1.02, 0.3], eR: [-0.9, 0, -0.4], eL: [0.9, 0, -0.4], ch: [-0.05, 0, 0] }));
  if (d.stop === 0) {
    const k = Math.sin(((d.t * 0.36) % 1) * Math.PI);
    d.tools.add('bucket');
    return put(p, { pel: [0, 0.88 - 0.26 * k, -0.08 * k], ch: [0.2 + 0.62 * k, -0.1, 0], hd: [0.32, 0, 0], hR: [-0.14, 0.86 - 0.42 * k, 0.34 + 0.2 * k], wR: [0, -1, 0.25 * k], eR: [-0.9, 0, -0.3], hL: [0.2, 0.8 - 0.1 * k, 0.24], eL: [0.9, 0.1, -0.2], fL: [0.15, 0, 0.18, 0, 0.15], fR: [-0.15, 0, -0.16, 0.5 * k, -0.3] });
  }
  if (d.stop === 1) {
    const k = Math.sin(d.t * 5.2);
    return put(p, { ...BRACED, ch: [0.52 + 0.05 * k, 0.03 * k, 0], hd: [0.42, 0, 0], hR: [-0.1, 0.9 + 0.08 * k, 0.56 - 0.03 * k], hL: [0.1, 0.9 - 0.08 * k, 0.56 + 0.03 * k], eR: [-0.9, 0.2, -0.3], eL: [0.9, 0.2, -0.3] });
  }
  // At the line: a sheet up to it, a peg, along to the next.
  const k = (d.t * 0.3) % 1, a = smooth(clamp(k / 0.16)) * (1 - smooth(clamp((k - 0.8) / 0.2)));
  if (k < 0.8) d.tools.add('sheet');
  put(p, { ch: [0.3 - 0.42 * a, -0.05, 0], hd: [0.2 - 0.6 * a, 0, 0], hR: mix3([-0.16, 0.96, 0.4], [-0.24, 1.88, 0.24], a), hL: mix3([0.2, 0.96, 0.4], [0.3, 1.9, 0.24], a), sh: [0, 1, 0], eR: [-0.9, 0.1, 0.1], eL: [0.9, 0.1, 0.1], fL: [0.12, 0, 0.05, 0.5 * a, 0.2], fR: [-0.12, 0, 0, 0.5 * a, -0.2], pel: [0, 0.9 + 0.05 * a, 0] });
};
/** The shafts in his hands; stopped, a sack heaved on. */
export const cart: Work = (p, d) => {
  d.tools.add('cart');
  if (d.walking) return put(p, { ch: [0.3, 0, 0], hd: [0.04, 0, 0], pr: [0.1, 0, 0], hR: [-0.27, 0.93, 0.17], hL: [0.27, 0.93, 0.17], eR: [-0.7, 0.2, -0.9], eL: [0.7, 0.2, -0.9] });
  const k = (d.t * 0.36) % 1, a = Math.sin(clamp(k / 0.7) * Math.PI);
  if (k < 0.62) d.tools.add('sack');
  put(p, { ...BRACED, ch: [0.34 - 0.3 * a, 0.1, 0], hd: [0.12, 0, 0], hR: [-0.18, 1.02 + 0.14 * a, 0.36], hL: [0.18, 1.0 + 0.14 * a, 0.36], eR: [-0.9, 0.1, -0.4], eL: [0.9, 0.1, -0.4] });
};
/** Mab: the rope hand over hand, the pail to the lip, and down it goes again. */
export const well: Work = (p, d) => {
  const k = (d.t / 7) % 1, up = clamp(k / 0.7), s = Math.sin(d.t * 3.4), c = Math.cos(d.t * 3.4), hauls = k < 0.7;
  d.tools.add('drawn').add('hauled');
  d.lift = k < 0.85 ? 0.55 + 0.72 * up : 1.27 - 0.72 * ((k - 0.85) / 0.15);
  if (hauls) put(p, { ...BRACED, pel: [0.02 * s, 0.87, -0.03], ch: [0.06 + 0.07 * s, 0.14 * s, 0], hd: [0.18, 0, 0], hR: [-0.02, 1.3 + 0.2 * s, 0.42 - 0.03 * c], hL: [0.05, 1.3 - 0.2 * s, 0.42 + 0.03 * c], eR: [-0.9, 0, -0.2], eL: [0.9, 0, -0.2] });
  else put(p, { ...BRACED, ch: [0.36, 0.06, 0], hd: [0.32, 0, 0], hR: [-0.12, 1.12, 0.56], hL: [0.05, 1.26, 0.42], eR: [-0.9, 0, -0.2], eL: [0.9, 0, -0.2] });
};
/** The dead from the cart; and the spade. `out`: with one of them on his shoulder. */
export const bury: Work = (p, d) => {
  if (!d.walking) return shovel(p, d);
  if (!d.out) return shovel(p, d);
  d.tools.add('dead');
  put(p, { ch: [0.2, 0, 0.12], hd: [0.12, 0.05, 0.1], hR: [-0.24, 1.46, 0.3], eR: [-1, -0.1, 0.1], pr: [0.05, 0, 0.03] });
};
/** A hoop a step ahead of him, tapped along. */
export const hoop: Work = (p, d) => { d.tools.add('hoop').add('switch'), put(p, { hR: [-0.24, 1.0 + 0.05 * Math.sin(d.t * 9), 0.34], wR: [0.1, -0.45 + 0.2 * Math.sin(d.t * 9), 0.85], eR: [-0.9, 0, -0.4], ch: [0.16, 0, 0] }); };
/** Hands out to the fire, and turned over. */
export const warm: Work = (p, d) => { const r = 0.04 * Math.sin(d.t * 0.9), k = spell(d.t, 7, 2.2); put(p, { hR: [-0.17, 1.2 + r, 0.5], hL: [0.17, 1.2 - r, 0.5], eR: [-0.9, 0.1, -0.2], eL: [0.9, 0.1, -0.2], ch: [0.14, 0, 0], hd: [0.18, 0.05, 0] }); (p.hR[0] += 0.11 * k), (p.hL[0] -= 0.11 * k), (p.hR[2] -= 0.12 * k), (p.hL[2] -= 0.12 * k), (p.hR[0] += Math.sin(d.t * 15) * 0.02 * k); };

export const WORK: Partial<Record<NonNullable<Npc['work']>, Work>> = { smith, chop, sweep, shovel, haul, wash, cart, well, hoop, warm, bury, dig: bury };
