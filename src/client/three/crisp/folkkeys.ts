/**
 * How the townsfolk stand (docs/design/crisp-figures.md): nobody like a post. Each way of standing (`STANDS`) is a pose, what is in the
 * hands, and a small thing the hands keep doing; over it everyone shifts from foot to foot, breathes and looks about, each on a clock of
 * their own (`alive`). A pose of theirs is a pose.ts one: `wR` the way what the right hand holds goes, `sh` the left.
 */
import * as THREE from 'three';
import { WAIST } from './folkkit';
import type { ToolName } from './folktools';
import { V, clamp, smooth } from './kit';
import type { KP } from './pose';

const none = [0, 0, 0, 0, 0];
/** At rest: the weight on the left leg, the arms hung. */
export const REST: KP = {
  pel: [0.032, 0.962, 0], pr: [0, -0.05, 0.05], ch: [0.03, -0.08, -0.035], hd: [0.03, 0.05, 0.02], hR: [-0.3, 0.92, 0.1], wR: [0, -1, 0.1], hL: [0.33, 0.91, 0.08], sh: [0, -1, 0.1],
  fL: [0.115, 0, 0.05, 0, 0.28], fR: [-0.14, 0, 0.02, 0, -0.42], eR: [-0.6, 0, -0.8], eL: [0.6, 0, -0.8], face: none,
};
export interface Stand {
  p: Partial<KP>; out?: readonly ToolName[];
  /** Held to the body, so the hands go where the chest goes; else to the ground (a stick, a spear). */ held?: boolean;
  /** What the hands keep doing: `t` his own clock (s). */ busy?: (p: KP, t: number) => void;
  /** Nobody turns them from it (the yard's two on their ropes). */ fixed?: boolean;
  /** What he still has out, walking (else `out`), and where his hands are then. */ walks?: { out: readonly ToolName[]; p: Partial<KP> };
}
/** Now and then: 0, then up to 1 and back over `long` seconds, every `every`. */
export const spell = (t: number, every: number, long: number, from = 0): number => { const k = ((((t - from) % every) + every) % every) / long; return k >= 1 ? 0 : smooth(clamp(Math.min(k, 1 - k) / 0.25)); };
const to = (o: number[], q: number[], k: number): void => { for (let i = 0; i < 3; i++) o[i] += (q[i] - o[i]) * k; };
const FIST = { hR: [-0.255, 1.02, 0.05], eR: [-1, 0.1, -0.35] }, FISTL = { hL: [0.255, 1.02, 0.05], eL: [1, 0.1, -0.35] };
const PLANTED: Partial<KP> = { hR: [-0.4, 1.18, 0.2], wR: [-0.02, 1, 0.0], eR: [-0.8, -0.5, -0.3] };
const SHOULDER: Partial<KP> = { hR: [-0.3, 1.21, 0.24], wR: [-0.06, 0.97, -0.24], eR: [-0.8, -0.4, -0.3] };

export const STANDS = {
  rest: { p: {}, busy: (p, t) => { const k = spell(t, 11, 2.2, 3); to(p.hR, [-0.06, 1.5, 0.16], k), to(p.eR, [-1, -0.2, 0.3], k), (p.hd[0] += 0.12 * k), (p.hR[0] += Math.sin(t * 9) * 0.02 * k); } },
  hips: { p: { ...FIST, ...FISTL, pr: [-0.02, -0.05, 0.06] }, busy: (p, t) => { p.ch[0] -= 0.05 * spell(t, 7, 2); } },
  /** One fist on the hip, the other hand saying something. */
  hip: { p: { ...FISTL, hR: [-0.27, 0.95, 0.2], eR: [-0.8, 0, -0.6] }, busy: (p, t) => { const k = spell(t, 6, 2.4); to(p.hR, [-0.3, 1.22, 0.36], k), (p.hR[1] += Math.sin(t * 5) * 0.05 * k); } },
  folded: { held: true, p: { hR: [0.13, 1.23, 0.25], eR: [-0.9, -0.35, 0.1], hL: [-0.12, 1.17, 0.27], eL: [0.9, -0.45, 0.1], ch: [-0.03, -0.08, -0.03] } },
  clasped: { held: true, p: { hR: [-0.035, 0.98, 0.25], eR: [-0.9, -0.2, -0.3], hL: [0.045, 0.99, 0.25], eL: [0.9, -0.2, -0.3] }, busy: (p, t) => { const w = Math.sin(t * 2.2) * 0.02 * (0.3 + spell(t, 8, 3)); (p.hR[1] += w), (p.hL[1] -= w); } },
  /** At prayers. */
  prays: { held: true, p: { hR: [-0.025, 1.24, 0.24], eR: [-0.9, -0.5, -0.1], hL: [0.03, 1.24, 0.24], eL: [0.9, -0.5, -0.1], hd: [0.34, 0, 0], ch: [0.12, 0, 0] }, busy: (p, t) => { p.ch[0] += 0.04 * Math.sin(t * 1.1); } },
  /** Both hands on the knob of a stick. */
  cane: { out: ['cane'], p: { hR: [-0.03, 0.95, 0.38], wR: [0, 1, -0.02], eR: [-0.9, -0.2, -0.3], hL: [0.04, 1.0, 0.37], eL: [0.9, -0.2, -0.3], pel: [0.03, 0.935, -0.03] }, walks: { out: ['cane'], p: { hR: [-0.27, 0.95, 0.24], wR: [0, 1, -0.05] } }, busy: (p, t) => { const k = spell(t, 9, 2.2); to(p.hL, [0.3, 1.28, 0.36], k), (p.hL[0] += Math.sin(t * 7) * 0.05 * k); } },
  spear: { out: ['spear'], p: { ...PLANTED, hL: [0.25, 1.0, 0.1], eL: [1, 0.1, -0.35] }, walks: { out: ['spear'], p: { ...SHOULDER } }, busy: (p, t) => { p.wR[0] += 0.04 * Math.sin(t * 0.6); } },
  halberd: { out: ['halberd'], p: { ...PLANTED, hL: [0.25, 1.0, 0.1], eL: [1, 0.1, -0.35], fL: [0.17, 0, 0.05, 0, 0.35], fR: [-0.17, 0, 0.02, 0, -0.4] }, walks: { out: ['halberd'], p: { ...SHOULDER } } },
  pike: { out: ['pike'], p: { ...PLANTED, hL: [-0.34, 1.0, 0.24], eL: [0.8, -0.4, 0.1] }, walks: { out: ['pike'], p: { ...SHOULDER } } },
  /** Hob: his spear on his shoulder and the lantern held out to see by. */
  lantern: { out: ['spear', 'lantern'], p: { ...PLANTED, hL: [0.4, 1.28, 0.4], sh: [0, -1, 0], eL: [0.8, -0.6, -0.2] }, walks: { out: ['spear', 'lantern'], p: { ...SHOULDER, hL: [0.38, 1.22, 0.42], sh: [0, -1, 0], eL: [0.8, -0.6, -0.2] } }, busy: (p, t) => { p.sh[0] = 0.14 * Math.sin(t * 1.9), (p.hL[0] += 0.05 * Math.sin(t * 0.5)); } },
  /** A hand on the sword's pommel, the other thumb in the belt. */
  hilt: { p: { hL: [0.29, 1.06, 0.14], eL: [0.9, 0.1, -0.5], hR: [-0.18, 1.0, 0.17], eR: [-1, -0.05, -0.2] }, busy: (p, t) => { const k = spell(t, 10, 2.4, 2); to(p.hR, [-0.12, 1.52, 0.15], k), to(p.eR, [-1, -0.1, 0.2], k); } },
  blade: { out: ['blade'], p: { hR: [-0.035, 1.13, 0.31], wR: [0, -1, 0.02], eR: [-0.9, -0.3, -0.2], hL: [0.04, 1.15, 0.3], eL: [0.9, -0.3, -0.2], fL: [0.18, 0, 0.02, 0, 0.35], fR: [-0.18, 0, 0, 0, -0.35] } },
  /** The reeve: the book on his arm, the quill going down it. */
  ledger: { out: ['ledger', 'quill'], held: true, p: { hL: [0.16, 1.03, 0.27], eL: [0.9, -0.3, -0.4], hR: [-0.02, 1.2, 0.36], wR: [-0.35, 0.85, 0.1], eR: [-0.9, -0.3, -0.1], hd: [0.2, 0.2, 0] }, busy: (p, t) => { const k = 1 - spell(t, 7, 2.6); (p.hR[0] += 0.05 * Math.sin(t * 6) * k), (p.hR[1] -= (((t * 0.4) % 1) * 0.08 - 0.04) * k), (p.hd[0] -= 0.22 * (1 - k)), (p.hd[1] -= 0.3 * (1 - k)); } },
  scales: { out: ['scales'], held: true, p: { hR: [-0.3, 1.34, 0.36], wR: [0, 1, 0], eR: [-0.9, -0.4, -0.1], hL: [-0.08, 1.2, 0.4], eL: [0.9, -0.4, 0], hd: [0.06, -0.35, 0.05] }, busy: (p, t) => { p.wR[0] = 0.2 * Math.sin(t * 1.7) * Math.sin(t * 0.4), (p.hL[1] += 0.03 * Math.sin(t * 2.3)), (p.hd[0] += 0.05 * Math.sin(t * 0.7)); } },
  /** Hester: cloth over the arm, the needle through it and out. */
  sews: { out: ['bolt'], held: true, p: { hL: [0.24, 1.13, 0.34], eL: [0.9, -0.3, -0.3], hR: [0.0, 1.18, 0.4], eR: [-0.9, -0.3, -0.1], hd: [0.24, 0.18, 0] }, busy: (p, t) => { const k = (t * 0.7) % 1, a = Math.sin(Math.min(1, k * 1.6) * Math.PI); to(p.hR, [-0.3, 1.36, 0.36], a), (p.hd[0] -= 0.12 * a); } },
  /** A cup of dice, shaken; then over. */
  dice: { out: ['cup'], held: true, p: { hR: [-0.26, 1.25, 0.34], wR: [0.2, 0.95, 0.1], eR: [-0.9, -0.2, -0.3], ...FISTL, ch: [-0.04, -0.1, -0.05] }, busy: (p, t) => { const k = spell(t, 4, 2.2); (p.hR[1] += Math.sin(t * 19) * 0.045 * k), (p.wR[0] += Math.sin(t * 19 + 1) * 0.25 * k), (p.hd[2] += 0.12 * k); } },
  coin: { out: ['coin'], held: true, p: { hR: [-0.22, 1.18, 0.32], wR: [0, 1, 0], eR: [-0.9, 0.1, -0.4], hL: [0.18, 1.0, 0.15], eL: [1, 0, -0.3], pr: [-0.06, 0.1, 0.1], ch: [-0.06, 0.15, -0.07], fR: [-0.02, 0.02, 0.2, 0.7, -0.5] }, busy: (p, t) => { p.hR[1] += 0.08 * Math.max(0, Math.sin(t * 3.2)) ** 6; } },
  /** The barkeep: a mug and the corner of his apron. */
  mug: { out: ['mug'], held: true, p: { hR: [-0.1, 1.15, 0.36], wR: [0.3, 0.95, 0], eR: [-0.9, -0.1, -0.3], hL: [0.06, 1.17, 0.36], eL: [0.9, -0.1, -0.3], hd: [0.1, 0.1, 0] }, busy: (p, t) => { (p.hL[0] += 0.05 * Math.cos(t * 5)), (p.hL[1] += 0.05 * Math.sin(t * 5)); } },
  drinks: { out: ['mug'], p: { hR: [-0.28, 1.08, 0.3], wR: [0, 1, 0.1], eR: [-0.9, 0, -0.4], pr: [0, 0, 0.09], ch: [0.08, 0, -0.1], hd: [0.05, 0.1, 0.12] }, busy: (p, t) => { const k = spell(t, 7, 2.2); to(p.hR, [-0.06, 1.42, 0.24], k), to(p.wR, [0.2, 0.7, -0.7], k), (p.hd[0] -= 0.35 * k), (p.ch[2] += 0.05 * Math.sin(t * 1.1)), (p.pel[0] += 0.03 * Math.sin(t * 1.1)); } },
  baby: { out: ['baby'], held: true, p: { hR: [0.1, 1.05, 0.33], eR: [-0.9, -0.3, -0.2], hL: [0.0, 1.12, 0.33], eL: [1, -0.3, -0.2], hd: [0.26, 0.25, 0.1] }, busy: (p, t) => { p.pel[0] += 0.03 * Math.sin(t * 1.5), (p.ch[1] += 0.12 * Math.sin(t * 1.5)); } },
  bowl: { out: ['bowl'], held: true, p: { hL: [0.13, 1.0, 0.36], sh: [0, 1, 0], eL: [0.9, -0.2, -0.3], hR: [-0.02, 1.13, 0.4], eR: [-0.9, -0.2, -0.3], hd: [0.14, 0.1, 0] }, busy: (p, t) => { p.hR[1] += 0.06 * spell(t, 4, 1.4) * Math.sin(t * 6); } },
  scroll: { out: ['scroll'], held: true, p: { hL: [0.1, 1.13, 0.37], sh: [-1, 0.1, 0], eL: [0.9, -0.2, -0.2], hR: [-0.12, 1.13, 0.37], eR: [-0.9, -0.2, -0.2], hd: [0.2, 0, 0] }, busy: (p, t) => { p.hd[1] += 0.12 * Math.sin(t * 1.6); } },
  /** Vell: his hands never still. */
  frets: { held: true, p: { hR: [-0.24, 1.18, 0.34], eR: [-0.9, 0.1, -0.3], hL: [0.22, 1.12, 0.34], eL: [0.9, 0.1, -0.3], ch: [0.08, 0, 0] }, busy: (p, t) => { const k = spell(t, 5, 2.6); (p.hR[1] += 0.09 * Math.sin(t * 6.2) * (0.3 + k)), (p.hL[1] += 0.09 * Math.sin(t * 5.1 + 1) * (0.3 + k)), (p.hR[0] += 0.05 * Math.sin(t * 4)), (p.hd[1] += 0.45 * Math.sin(t * 0.9) * Math.sin(t * 2.1)); } },
  edge: { out: ['edge'], held: true, p: { hL: [0.24, 1.1, 0.32], sh: [-0.5, 0.86, 0.06], eL: [0.9, -0.1, -0.4], hR: [-0.02, 1.35, 0.36], eR: [-0.9, -0.2, -0.1], hd: [0.1, 0.15, 0] }, busy: (p, t) => { const k = 0.5 + 0.5 * Math.sin(t * 1.6); to(p.hR, [-0.1, 1.58, 0.36], k); } },
  relic: { out: ['relic'], held: true, p: { hL: [0.08, 1.36, 0.34], sh: [0, 1, 0], eL: [0.9, -0.4, -0.1], hR: [-0.14, 1.28, 0.34], eR: [-0.9, -0.4, -0.1], ch: [0.1, 0, 0], hd: [0.05, 0.1, 0.12] }, busy: (p, t) => { p.hd[2] += 0.16 * Math.sin(t * 0.8), (p.hd[1] += 0.2 * Math.sin(t * 0.55)); } },
  /** A bow stood by the foot, a hand on its top. */
  stave: { out: ['stave'], p: { hL: [0.34, 1.16, 0.22], sh: [0.03, 1, 0], eL: [0.8, -0.4, -0.3], ...FIST } },
  /** The bowyer taking a curl off a stave. */
  shaves: { out: ['blank', 'knife'], held: true, p: { hL: [0.26, 1.02, 0.36], sh: [0.72, 0.56, 0.3], eL: [0.9, 0, -0.4], hR: [-0.06, 1.0, 0.38], wR: [0.7, 0.2, 0.6], eR: [-0.9, 0, -0.3], hd: [0.22, 0.1, 0] }, busy: (p, t) => { const k = 0.5 + 0.5 * Math.sin(t * 2.4); (p.hR[0] -= 0.17 * k), (p.hR[1] -= 0.1 * k); } },
  snuffer: { out: ['snuffer'], p: { ...PLANTED, hL: [-0.36, 1.32, 0.22], eL: [0.6, -0.7, 0.2] } },
  candle: { out: ['candle'], held: true, p: { hL: [0.14, 1.16, 0.38], sh: [0, 1, 0], eL: [0.9, -0.2, -0.3], hR: [-0.02, 1.24, 0.42], eR: [-0.9, -0.2, -0.2] } },
  /** Tam, on guard over Lantern Square. */
  lath: { out: ['lath'], p: { hR: [-0.32, 1.12, 0.26], wR: [-0.2, 0.75, -0.62], eR: [-0.8, -0.3, -0.3], ...FISTL, fL: [0.17, 0, 0.08, 0, 0.35], fR: [-0.17, 0, -0.05, 0, -0.4] }, busy: (p, t) => { const k = spell(t, 6, 2); to(p.hR, [-0.2 + 0.3 * Math.sin(t * 7), 1.35, 0.42], k), to(p.wR, [0.7 * Math.sin(t * 7 + 0.6), 0.5, 0.8], k), (p.pel[1] -= 0.06 * k), (p.ch[1] += 0.3 * Math.sin(t * 7) * k); }, walks: { out: ['lath'], p: { hR: [-0.32, 1.12, 0.26], wR: [-0.2, 0.75, -0.62] } } },
  /** The foreman: the plan under his arm, and a finger for whoever has stopped. */
  points: { out: ['plan'], p: { hL: [0.2, 1.04, 0.2], eL: [1, 0, -0.4], hR: [-0.25, 1.0, 0.12], eR: [-1, 0, -0.4] }, held: true, busy: (p, t) => { const k = spell(t, 6, 2.4); to(p.hR, [-0.56, 1.42, 0.34], k), to(p.eR, [-0.6, -0.8, -0.2], k), (p.hd[1] -= 0.4 * k), (p.hR[0] += Math.sin(t * 8) * 0.03 * k); } },
  trug: { out: ['trug', 'sickle'], held: true, p: { hL: [0.26, 1.18, 0.12], eL: [0.9, -0.3, -0.5], hR: [-0.24, 0.96, 0.24], wR: [0.2, 0.3, 0.9], eR: [-0.9, 0, -0.5], hd: [0.2, 0, 0] }, busy: (p, t) => { const k = spell(t, 8, 3); (p.ch[0] += 0.45 * k), (p.pel[1] -= 0.1 * k), (p.pel[2] -= 0.12 * k), (p.hd[0] += 0.1 * k); to(p.hR, [-0.1, 0.62, 0.56], k); } },
  straps: { held: true, p: { hR: [-0.12, 1.24, 0.19], eR: [-0.9, -0.5, 0.1], hL: [0.12, 1.24, 0.19], eL: [0.9, -0.5, 0.1] }, busy: (p, t) => { const k = spell(t, 7, 2.4); to(p.hR, [-0.3, 1.2, 0.42], k), to(p.eR, [-0.9, 0, -0.4], k); } },
  /** One arm in its sling. */
  sling: { held: true, p: { hL: [-0.06, 1.13, 0.27], eL: [0.9, -0.5, -0.2] }, busy: (p, t) => { const k = spell(t, 9, 2.6); to(p.hR, [0.06, 1.16, 0.32], k), to(p.eR, [-0.9, -0.3, 0], k); } },
  /** Holding a blanket or a shawl shut. */
  huddled: { held: true, p: { hR: [-0.03, 1.2, 0.22], eR: [-0.8, -0.6, -0.1], hL: [0.05, 1.24, 0.21], eL: [0.8, -0.6, -0.1], ch: [0.12, 0, 0], hd: [0.12, 0, 0] }, busy: (p, t) => { p.ch[2] += 0.012 * Math.sin(t * 17) * spell(t, 6, 1.2); } },
  /** The yard's two, each on a rope to the rack's bar (people3d.ts draws those). */
  ropes: { fixed: true, p: { hR: [-0.05, 0.86, 0.29], eR: [-0.9, 0, -0.4], hL: [0.05, 0.94, 0.25], eL: [0.9, 0, -0.4], fL: [0.15, 0, 0.2, 0, 0.15], fR: [-0.16, 0, -0.14, 0, -0.5], pel: [0.01, 0.9, -0.05], ch: [-0.06, 0, 0] }, busy: (p, t) => { const k = spell(t, 5, 1.6); (p.pel[2] -= 0.05 * k), (p.ch[0] -= 0.08 * k); } },
  /** Fishing: the rod out over the water, and patience. */
  fishes: { out: ['rod'], p: { hR: [-0.13, 1.0, 0.36], wR: [0.08, 0.46, 0.88], eR: [-0.9, -0.1, -0.4], hL: [0.1, 1.08, 0.46], eL: [0.9, -0.1, -0.3], fL: [0.13, 0, 0.16, 0, 0.2], fR: [-0.13, 0, -0.08, 0, -0.4], hd: [0.16, 0, 0] }, busy: (p, t) => { const k = spell(t, 13, 1.6, 6); (p.wR[1] += 0.03 * Math.sin(t * 0.8) + 0.45 * k), (p.hR[1] += 0.12 * k), (p.hL[1] += 0.14 * k), (p.ch[0] -= 0.14 * k); } },
} satisfies Record<string, Stand>;
export type StandName = keyof typeof STANDS;

const c = V(), v = V(), e = new THREE.Euler(), q = new THREE.Quaternion(), up = V(0, 1.02, 0);
/** The hands (and what they hold) taken with the chest from where it is at rest to where it now is. */
export function carried(p: KP, lean = true): void {
  c.set(0, WAIST, 0).applyQuaternion(q.setFromEuler(e.set(p.pr[0], p.pr[1], p.pr[2], 'YXZ'))).add(v.fromArray(p.pel));
  q.setFromEuler(e.set(p.ch[0], p.ch[1], p.ch[2], 'YXZ'));
  for (const h of [p.hR, p.hL]) v.fromArray(h).sub(up).applyQuaternion(q).add(c), (h[0] = v.x), (h[1] = v.y), (h[2] = v.z);
  if (lean) for (const h of [p.wR, p.sh, p.eR, p.eL]) v.fromArray(h).applyQuaternion(q), (h[0] = v.x), (h[1] = v.y), (h[2] = v.z);
}
/** Bent with age, but looking where they look. */
export function stooped(p: KP, a: number): void { (p.ch[0] += a), (p.hd[0] += a * 0.12), (p.pel[2] -= a * 0.16), (p.pel[1] -= a * 0.07), (p.pr[0] += a * 0.25); }

/** Alive: the weight goes over to the other leg and back, the chest fills, the head finds something to look at. `look` where the head is wanted (0: nowhere). */
export function alive(p: KP, t: number, seed: number, much = 1): void {
  const beat = t / (7.5 + (seed % 3)) + seed, i = Math.floor(beat), over = smooth(clamp((beat - i) * 7)), side = (n: number) => (n % 2 ? -1 : 1), k = (side(i - 1) + (side(i) - side(i - 1)) * over) * 0.5 - 0.5, br = Math.sin(t * 1.75 + seed);
  // (`k` 0 as the pose has it, -1 the other way about.)
  (p.pel[0] += 0.064 * k * much), (p.pr[2] += 0.1 * k * much), (p.ch[2] -= 0.07 * k * much), (p.fL[3] += -k * 0.18 * much), (p.fL[2] += -k * 0.05 * much), (p.pel[1] -= Math.sin(over * Math.PI) * 0.012);
  (p.ch[0] -= br * 0.014), (p.pel[1] += br * 0.004), (p.hR[1] += br * 0.008), (p.hL[1] += br * 0.008);
  const r = (n: number) => { const x = Math.sin(n * 12.9898 + seed * 78.233) * 43758.5453; return x - Math.floor(x); }, g = t / 3.4 + seed * 3, j = Math.floor(g), w = smooth(clamp((g - j) * 6)), at = (n: number) => (r(n) - 0.5) * (r(n + 7) > 0.35 ? 1.1 : 0.2), y = at(j - 1) + (at(j) - at(j - 1)) * w;
  (p.hd[1] += y * much), (p.ch[1] += y * 0.18 * much), (p.hd[0] += (r(j + 3) - 0.5) * 0.12 * w);
}
