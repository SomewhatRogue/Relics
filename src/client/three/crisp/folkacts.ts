/** What else the game asks of its people (work3d.ts, survivor3d.ts): sat at the whetstone or over the Deep's ladder, playing, down on a knee, creeping, led on a rope, thankful, dead. And how they walk. */
import { spell } from './folkkeys';
import type { Do } from './folkwork';
import { feet, type Gait, type Walker } from './gait';
import { smooth } from './kit';
import type { KP } from './pose';

const put = (p: KP, o: Partial<KP>): void => { for (const k of Object.keys(o) as (keyof KP)[]) for (let i = 0; i < o[k]!.length; i++) p[k][i] = o[k]![i]; };
/** Sat on something knee high. */
const SAT: Partial<KP> = { pel: [0, 0.5, -0.12], pr: [-0.08, 0, 0], ch: [0.24, 0, 0], hd: [0.3, 0, 0], fL: [0.19, 0, 0.36, 0, 0.3], fR: [-0.2, 0, 0.3, 0, -0.35] };

/** Wat: a sword over his knees, the stone down the length of it, and his thumb to the edge. */
export function whets(p: KP, d: Do): void {
  const t = d.t * 2.9, k = spell(d.t, 9, 2.2), s = Math.sin(t);
  d.tools.add('block').add('whetted').add('stonebit');
  put(p, { ...SAT, hL: [-0.3, 0.66, 0.36], eL: [0.4, 0.2, -0.9], hR: [0.1 + 0.3 * s * (1 - k), 0.7, 0.37], wR: [0.2, -0.3, 1], eR: [-0.9, 0.3, 0.1] });
  (p.hL[0] = -0.34), (p.ch[1] = 0.12 * s * (1 - k)), (p.hd[1] = 0.1 * s), (p.hR[1] += 0.12 * k), (p.hd[0] += 0.08 * k);
}
/** Cobb on his crate over the ladder, his lamp by him, the names on his knee. */
export function sits(p: KP, d: Do): void {
  const k = 1 - spell(d.t, 8, 4.2), w = Math.sin(d.t * 7);
  d.tools.add('crate').add('lamp').add('tablet');
  put(p, { ...SAT, ch: [0.34, 0, 0], hd: [0.34 - 0.36 * (1 - k), 0, 0], hL: [0.2, 0.7, 0.36], eL: [0.9, 0.1, -0.2], hR: [-0.02 + 0.03 * w * k, 0.76 + 0.02 * k, 0.38], eR: [-0.9, 0.2, -0.1] });
}
/** Rowan, to the square: the right hand across the strings, the left up and down the neck. */
export function plays(p: KP, d: Do): void {
  const t = d.t, beat = Math.sin(t * 3.1), k = Math.floor(t * 0.8) % 3;
  d.tools.add('lute');
  put(p, { hR: [0.02, 1.08 + 0.045 * Math.sin(t * 9.4), 0.34], eR: [-1, 0.0, -0.1], hL: [0.36 + k * 0.035, 1.26 + k * 0.03, 0.27], eL: [0.9, -0.6, -0.1], ch: [0.0, 0.1 * Math.sin(t * 0.8), 0.04 * beat], hd: [0.04 + 0.05 * beat, 0.22 + 0.2 * Math.sin(t * 0.8), 0.12], fR: [-0.14, 0, 0.1, -0.22 * Math.max(0, beat), -0.35] });
  p.pel[1] += 0.012 * beat;
}
/** Hew, with the arrow in his leg. */
export const kneels = (p: KP, t: number): void => { put(p, { pel: [0, 0.5, -0.04], pr: [0.12, 0, 0], ch: [0.42 + 0.03 * Math.sin(t * 2.6), 0, 0.06], hd: [0.3, 0.1, 0], fL: [0.16, 0, 0.32, 0, 0.15], fR: [-0.15, 0.02, -0.3, 1, -0.1], hR: [-0.34, 0.12, 0.34], eR: [-0.9, 0.2, -0.3], hL: [0.16, 0.6, 0.34], eL: [0.9, 0, -0.3] }); };
export const creeps = (p: KP): void => { (p.pel[1] -= 0.2), (p.pel[2] -= 0.06), (p.ch[0] += 0.5), (p.hd[0] -= 0.1), (p.hR = [-0.24, 0.8, 0.34]), (p.hL = [0.24, 0.84, 0.36]); };
/** Hands tied before them, the head down. */
export const led = (p: KP): void => { put(p, { hR: [-0.04, 0.96, 0.3], eR: [-0.9, 0, -0.4], hL: [0.04, 0.97, 0.3], eL: [0.9, 0, -0.4] }), (p.hd[0] += 0.34), (p.ch[0] += 0.12); };
export const thanks = (p: KP, t: number, k: number): void => { const w = 0.05 * Math.sin(t * 12); for (const [h, to] of [[p.hR, [-0.34, 1.84 + w, 0.18]], [p.hL, [0.34, 1.84 - w, 0.18]]] as const) for (let i = 0; i < 3; i++) h[i] += (to[i] - h[i]) * k; (p.eR = [-1, 0, 0.2]), (p.eL = [1, 0, 0.2]), (p.hd[0] -= 0.3 * k), (p.ch[0] -= 0.1 * k); };
/** On their backs where they fell, each their own way; `k` how far over they have gone. */
export function dead(p: KP, seed: number, k = 1): void {
  const a = smooth(k), s = (n: number) => { const x = Math.sin(seed * 12.9 + n * 41.7) * 4375.5; return x - Math.floor(x) - 0.5; };
  const y = 0.15, lie: Partial<KP> = { pel: [0, y, 0], pr: [-1.5, 0, s(1) * 0.3], ch: [-1.52, 0, s(2) * 0.4], hd: [-1.45, s(3) * 1.4, 0], hR: [-0.62 - s(4) * 0.2, 0.07, -0.3 + s(5) * 0.7], eR: [-0.5, 0.3, 0], hL: [0.3 + s(6) * 0.5, 0.09 + (s(6) < 0 ? 0.16 : 0), -0.2 + s(7) * 0.3], eL: [0.6, 0.4, 0], fL: [0.2 + s(8) * 0.2, 0.0, 0.78, -1.2, 0.3], fR: [-0.18, 0.0, 0.62 + s(9) * 0.3, -1.2, -0.4] };
  for (const key of Object.keys(lie) as (keyof KP)[]) for (let i = 0; i < p[key].length; i++) p[key][i] += ((lie[key]![i] ?? 0) - p[key][i]) * a;
  p.pel[1] += Math.sin(a * Math.PI) * 0.05;
}
/** Held up by what has him. */
export const hangs = (p: KP): void => put(p, { hR: [-0.27, 0.84, 0.04], hL: [0.27, 0.84, 0.04], ch: [0.12, 0, 0.05], fL: [0.1, 0.06, 0.02, 0.8, 0.2], fR: [-0.1, 0.04, -0.03, 0.8, -0.2] });

/** How they go: a townsman's stroll, the old one's shuffle, the watch's tramp, a child's scamper (gait.ts keeps every foot where it is put). */
export const GAITS = {
  stroll: { slow: { stance: 0.62, reach: 0.66, lift: 0.1 }, wide: 0.1, full: 3, swing: 1, bob: 1 },
  old: { slow: { stance: 0.68, reach: 0.4, lift: 0.055 }, wide: 0.115, full: 4, swing: 0.45, bob: 0.6 },
  march: { slow: { stance: 0.6, reach: 0.78, lift: 0.13 }, wide: 0.125, full: 3.2, swing: 1.1, bob: 1.3 },
  scamper: { slow: { stance: 0.56, reach: 0.72, lift: 0.18 }, wide: 0.09, full: 2.7, swing: 1.4, bob: 1.8 },
} satisfies Record<string, { slow: Gait; wide: number; full: number; swing: number; bob: number }>;
export type GaitName = keyof typeof GAITS;
/** Over whatever the hands are given to do after: the hips, the feet, the arms against them. */
export function walks(p: KP, w: Walker, how: GaitName): void {
  const g = GAITS[how], a = w.phase * Math.PI * 2, c = Math.cos(a - 0.3), s = Math.sin(a + 0.9), two = Math.cos(a * 2 - 1.6), sway = Math.cos(a + 0.6), run = w.run(g.full), b = 0.16 * g.swing * (1 + run * 0.6);
  put(p, { pel: [sway * 0.028, 0.9 + two * 0.013 * g.bob - 0.02 * run, 0], pr: [0.03 + 0.08 * run, s * 0.12, sway * 0.045], ch: [0.07 + 0.16 * run, -s * 0.1, -sway * 0.03], hd: [0.03, 0, 0], hR: [-0.32, 0.88 + Math.max(0, c) * 0.06 + 0.12 * run, 0.06 + c * b], hL: [0.32, 0.88 + Math.max(0, -c) * 0.06 + 0.12 * run, 0.06 - c * b], eR: [-0.5, 0, -0.9], eL: [0.5, 0, -0.9] });
  feet(p, w, g.full, g.wide);
}
