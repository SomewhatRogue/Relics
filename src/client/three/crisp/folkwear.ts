/** What the townsfolk wear over their bodies (folkshape.ts): skirts and coat tails, aprons, shawls, cloaks, what is slung and tied and carried about them. Pieces of cloth hang by bones they are shared between (folkkit.ts `share`). */
import type { Ring } from './kit';
import { onChest, shx, type Tailor } from './folkkit';
import { P, type Paint } from './folkpaint';

/** How far down from the belt (0.42 the knee, 0.86 the ankle), how wide at the hem, how many folds, whether it is open in front (a coat), a band at the hem. */
export interface SkirtCut { to: number; out: number; folds?: number; open?: number; hem?: Paint; of?: Paint; out2?: number; torn?: number }
const { APRON, LINEN, OVER, LEATHER, GOLD, IRON, STEEL, BRIGHT, PATCH, WOOD, BONE, STONE, HAIR } = P;
const TOP = 0.115;

/** Where a point of the skirt is: `u` down it, `a` round it from the front, `up` off it. */
export function onSkirt(t: Tailor, s: SkirtCut, u: number, a: number, up = 0): [number, number, number] {
  const w = t.w, r0 = 0.142 * w.hip, k = u ** 0.85, fold = 1 + (s.folds ? 0.115 * u * Math.cos(a * s.folds) : 0), r = (r0 + (s.out - r0) * k) * fold + up, dip = s.torn ? s.torn * u * (Math.sin(a * 5 + 1) + Math.sin(a * 9)) * 0.5 : 0;
  return [Math.sin(a) * r, TOP - (s.to + dip) * u, Math.cos(a) * (r * 0.88 + w.belly * (1 - k) * Math.max(0, Math.cos(a)))];
}
export function skirt(t: Tailor, s: SkirtCut): void {
  const of = P[s.of ?? 'SKIRT'], from = s.open ?? 0, at = (a0: number, a1: number, u0: number, u1: number, up: number) => (u: number, k: number, o: { set(x: number, y: number, z: number): unknown }): void => void o.set(...onSkirt(t, s, u0 + (u1 - u0) * u, a0 + (a1 - a0) * k, up));
  const band = s.hem ? 1 - 0.07 / s.to : 1, cols = s.folds ? s.folds * 4 : 14;
  t.sheet('sk', of, s.to > 0.5 ? 6 : 4, cols, at(from, Math.PI * 2 - from, 0, band, 0), { two: true, round: !from });
  if (s.hem) t.sheet('sk', P[s.hem], 1, cols, at(from, Math.PI * 2 - from, band, 1, 0.004), { two: true, round: !from });
}
/** A patch sewn on the skirt, near enough to see. */
export const patch = (t: Tailor, s: SkirtCut, u: number, a: number, w = 0.24, h = 0.13): void => t.fine(() => t.sheet('sk', PATCH, 1, 2, (v, k, o) => void o.set(...onSkirt(t, s, u + v * h, a + (k - 0.5) * w * 2, 0.012)), { flat: true }));

const apron = (t: Tailor, s: SkirtCut, r: typeof APRON, to: number, half: number): void => t.sheet('sk', r, 4, 5, (u, k, o) => void o.set(...onSkirt(t, { ...s, folds: 0, torn: 0 }, (u * to) / s.to, (k - 0.5) * 2 * half * (1 - 0.12 * u), 0.016)), { two: true });
/** Rings a little outside the chest's own. */
const round = (t: Tailor, rings: [number, number, number][], r: typeof APRON, seg = 12, o: Parameters<Tailor['loft']>[4] = {}): void => t.loft('ch', r, rings.map(([y, x, z]): Ring => [y, x * t.w.wide, z * t.w.deep, 0, -0.004]), seg, o);
const strap = (t: Tailor, r: typeof APRON, a = 0.75, y = 0.22): void => t.loft('ch', r, [[0.024, 0.208 * t.w.wide, 0.15 * t.w.deep + t.w.belly * 0.6], [-0.024, 0.208 * t.w.wide, 0.15 * t.w.deep + t.w.belly * 0.6]], 13, { at: [0, y, 0.004], rot: [0, 0, a] });

/** A cloak from the shoulders: `to` how far down from the neck, `half` how far round him it comes. */
const cloak = (t: Tailor, r: typeof OVER, to: number, half: number, torn = 0): void => t.sheet('ck', r, 6, 12, (u, k, o) => {
  const a = Math.PI + (k - 0.5) * 2 * half, e = Math.min(1, u * 5), out = 0.075 + (0.15 * t.w.wide) * Math.sin((e * Math.PI) / 2) + 0.075 * u + 0.018 * u * Math.cos(a * 7);
  o.set(Math.sin(a) * out, 0.48 - to * u - 0.02 * e + torn * u * (Math.sin(k * 23) + Math.sin(k * 41)) * 0.5, Math.cos(a) * out * (0.72 + 0.1 * u) * t.w.deep - 0.018);
}, { two: true });

type Piece = (t: Tailor, s: SkirtCut) => void;
export const WORN = {
  apron: (t, s) => (apron(t, s, APRON, Math.min(s.to * 0.92, 0.6), 0.85), t.loft('pel', APRON, [[0.13, 0.15 * t.w.hip, 0.128 * t.w.hip + t.w.belly], [0.1, 0.152 * t.w.hip, 0.13 * t.w.hip + t.w.belly]], 12)),
  /** With a bib to the breast: the smith's, the barkeep's. */
  bib: (t, s) => { WORN.apron(t, s); t.sheet('ch', APRON, 4, 4, (u, k, o) => void o.set(...onChest(t.w, 0.36 - 0.35 * u, (k - 0.5) * (1.1 + 0.6 * u), 0.014))); for (const x of [1, -1]) t.rod('ch', APRON, [x * 0.1, 0.35, 0.145 * t.w.deep], [x * 0.07, 0.47, 0.02], 0.014, 4); },
  shawl: (t) => {
    round(t, [[0.5, 0.075, 0.085], [0.455, 0.14, 0.12], [0.4, 0.238, 0.15], [0.3, 0.27, 0.178], [0.27, 0.262, 0.172]], OVER, 13);
    t.cut('ch', OVER, [[-0.21, 0.02], [0.21, 0.02], [0.02, -0.27], [-0.02, -0.27]], 0.022, [0, 0.29, -0.158 * t.w.deep], [-0.06, 0, 0]);
    t.cut('ch', OVER, [[-0.075, 0.1], [0.075, 0.1], [0.05, -0.12], [0.012, -0.15], [-0.03, -0.1]], 0.024, [0.015, 0.27, 0.172 * t.w.deep], [0, 0, 0.1]);
    t.fine(() => { for (let i = 0; i < 5; i++) t.thorn('ch', OVER, 0.013, 0.05, [(i - 2) * 0.05, 0.075 + Math.abs(i - 2) * 0.062, -0.16 * t.w.deep], [Math.PI, 0, 0], 0, 3); });
  },
  cloak: (t) => (cloak(t, OVER, 1.08, 1.85), t.ball('ch', GOLD, [0.02, 0.022, 0.014], [0.05, 0.43, 0.115], [0, 0, 0], undefined, 6, 4)),
  cape: (t) => cloak(t, OVER, 0.62, 1.7),
  rags: (t) => cloak(t, OVER, 0.8, 1.6, 0.07),
  /** A blanket held round the shoulders. */
  blanket: (t) => (cloak(t, OVER, 0.86, 2.3, 0.02), round(t, [[0.5, 0.09, 0.09], [0.47, 0.15, 0.125], [0.41, 0.235, 0.158], [0.36, 0.245, 0.166]], OVER, 12), t.fine(() => t.sheet('ck', PATCH, 1, 12, (u, k, o) => { const a = Math.PI + (k - 0.5) * 4.6, r = 0.31 * t.w.wide; o.set(Math.sin(a) * r, -0.27 - 0.05 * u, Math.cos(a) * r * 0.82 * t.w.deep - 0.018); }))),
  /** Wolf or worse, over both shoulders. */
  fur: (t) => { round(t, [[0.5, 0.08, 0.085], [0.46, 0.16, 0.125], [0.41, 0.236, 0.152], [0.33, 0.262, 0.17], [0.3, 0.25, 0.16]], PATCH, 12); for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2, r = i % 2 ? 0.1 : 0; t.thorn('ch', i % 3 ? PATCH : HAIR, 0.05, 0.13, [Math.sin(a) * (0.235 - r * 0.6) * t.w.wide, 0.35 + r, Math.cos(a) * (0.15 - r * 0.3)], [Math.PI - Math.cos(a) * 0.35, 0, Math.sin(a) * 0.35], 0, 4); } },
  scarf: (t) => (t.loft('ch', BRIGHT, [[0.53, 0.075, 0.08], [0.515, 0.1, 0.105], [0.455, 0.112, 0.112], [0.43, 0.09, 0.09]], 11, { rot: [0.08, 0, 0.06] }), t.cut('ch', BRIGHT, [[-0.035, 0], [0.035, 0], [0.045, -0.24], [-0.03, -0.25]], 0.02, [0.06, 0.45, 0.13 * t.w.deep], [-0.1, 0, 0.12])),
  /** The watch's red coat front, and its gilt edge. */
  tabard: (t, s) => { for (const z of [1, -1]) t.sheet('ch', BRIGHT, 6, 4, (u, k, o) => void o.set(...onChest(t.w, 0.455 - 0.44 * u, (z > 0 ? 0 : Math.PI) + (k - 0.5) * 1.5, 0.012))); for (const m of [0, Math.PI]) for (const [r, u0, u1, up] of [[BRIGHT, 0, 0.88, 0.014], [GOLD, 0.88, 1, 0.016]] as const) t.sheet('sk', r, u0 ? 1 : 3, 4, (u, k, o) => void o.set(...onSkirt(t, { ...s, folds: 0 }, (u0 + (u1 - u0) * u) * Math.min(1, 0.5 / s.to), m + (k - 0.5) * 1.3, up)), { two: true }); t.fine(() => t.cut('ch', GOLD, [[-0.03, 0.05], [0.03, 0.05], [0.042, -0.03], [0, -0.06], [-0.042, -0.03]], 0.014, [0, 0.27, onChest(t.w, 0.27, 0, 0.016)[2]])); },
  stole: (t, s) => { for (const x of [1, -1]) for (const z of [0, Math.PI]) t.sheet('ch', BRIGHT, 6, 1, (u, k, o) => void o.set(...onChest(t.w, 0.455 - 0.45 * u, z + x * (0.62 - 0.14 * u) + (k - 0.5) * 0.36, 0.012))); for (const x of [0.42, -0.42]) t.sheet('sk', BRIGHT, 3, 1, (u, k, o) => void o.set(...onSkirt(t, { ...s, folds: 0 }, u * 0.72, x + (k - 0.5) * 0.36, 0.014)), { two: true }), t.sheet('sk', GOLD, 1, 1, (u, k, o) => void o.set(...onSkirt(t, { ...s, folds: 0 }, 0.72 + u * 0.06, x + (k - 0.5) * 0.36, 0.016)), { two: true }); },
  belt: (t) => (t.loft('pel', LEATHER, [[0.142, 0.15 * t.w.hip, 0.13 * t.w.hip + t.w.belly], [0.13, 0.158 * t.w.hip, 0.138 * t.w.hip + t.w.belly], [0.085, 0.16 * t.w.hip, 0.14 * t.w.hip + t.w.belly], [0.075, 0.15 * t.w.hip, 0.132 * t.w.hip + t.w.belly]], 13), t.fine(() => t.box('pel', GOLD, 0.05, 0.05, 0.02, [0, 0.108, 0.144 * t.w.hip + t.w.belly]))),
  pouch: (t) => (t.ball('pel', LEATHER, [0.048, 0.06, 0.042], [0.15 * t.w.hip, 0.03, 0.05], [0, 0, 0], undefined, 8, 5)),
  keys: (t) => { t.loft('pel', IRON, [[0, 0.036, 0.036], [0.01, 0.036, 0.036], [0.01, 0.026, 0.026], [0, 0.026, 0.026]], 9, { open: true, at: [-0.155 * t.w.hip, 0.02, 0.05], rot: [0, 0, Math.PI / 2] }); for (const a of [-0.35, 0, 0.35]) t.box('pel', GOLD, 0.016, 0.1, 0.014, [-0.16 * t.w.hip, -0.055, 0.05 + a * 0.12], [a, 0, 0]); },
  /** A chain of office. */
  chain: (t) => { for (let i = 0; i < 9; i++) { const a = (i - 4) * 0.26; t.ball('ch', GOLD, [0.02, 0.02, 0.012], [Math.sin(a) * 0.14 * t.w.wide, 0.27 + 0.15 * (Math.abs(i - 4) / 4) ** 1.6, 0.15 * t.w.deep - Math.abs(i - 4) * 0.013], [0, 0, 0], undefined, 5, 3); } t.ball('ch', GOLD, [0.036, 0.04, 0.016], [0, 0.23, 0.158 * t.w.deep], [0, 0, 0], undefined, 7, 4); },
  satchel: (t) => (strap(t, LEATHER, -0.78), t.box('pel', LEATHER, 0.06, 0.17, 0.2, [0.19 * t.w.hip, -0.02, 0], [0, 0, 0.06], 0.01), t.fine(() => t.box('pel', LINEN, 0.075, 0.05, 0.05, [0.195 * t.w.hip, 0.02, 0]))),
  /** A trader's whole house on her back. */
  pack: (t) => {
    t.box('ch', LEATHER, 0.36, 0.48, 0.2, [0, 0.26, -0.27], [0.04, 0, 0], 0.02), t.loft('ch', OVER, [[-0.24, 0.05, 0.05], [-0.235, 0.075, 0.075], [0.235, 0.075, 0.075], [0.24, 0.05, 0.05]], 9, { at: [0, 0.575, -0.26], rot: [0, 0, Math.PI / 2] }), t.loft('ch', BRIGHT, [[-0.2, 0.055, 0.055], [0.2, 0.055, 0.055]], 8, { at: [0, -0.02, -0.29], rot: [0, 0, Math.PI / 2] });
    for (const x of [1, -1]) t.rod('ch', WOOD, [x * 0.14, 0.02, -0.17], [x * 0.14, 0.44, -0.1], 0.018, 4), t.loft('ch', LEATHER, [[0.27, 0.03, 0.158 * t.w.deep], [0.255, 0.03, 0.16 * t.w.deep]], 6, { at: [x * 0.12, 0.17, 0] });
    t.ball('ch', IRON, [0.07, 0.075, 0.05], [0.23, 0.12, -0.27], [0, 0, 0], undefined, 8, 5), t.fine(() => { for (const x of [-0.12, 0.12]) t.box('ch', PATCH, 0.03, 0.5, 0.21, [x, 0.26, -0.272], [0.04, 0, 0]); });
  },
  quiver: (t) => { t.loft('ch', LEATHER, [[-0.26, 0.036, 0.034], [-0.24, 0.05, 0.046], [0.2, 0.064, 0.056], [0.2, 0.045, 0.04]], 9, { at: [-0.05, 0.18, -0.2], rot: [0.06, 0, 0.42] }); for (const [x, h] of [[-0.19, 0.44], [-0.15, 0.48], [-0.12, 0.43]]) t.loft('ch', BONE, [[0, 0.006, 0.006], [0.04, 0.024, 0.016], [0.1, 0.026, 0.016], [0.13, 0.006, 0.006]], 4, { at: [x, h, -0.2], rot: [0, 0, 0.42] }); },
  /** A tall bow across the back, its tips over the shoulder and by the knee. */
  bow: (t) => { const p = (k: number): [number, number, number] => { const l = (k - 0.5) * 1.7, c = 0.17 * Math.cos((k - 0.5) * Math.PI); return [0.5 * l - c * 0.6, 0.2 + 0.86 * l + c * 0.35, -0.24]; }; for (let i = 0; i < 8; i++) t.rod('ch', WOOD, p(i / 8), p((i + 1) / 8), 0.012 + 0.01 * Math.sin(((i + 0.5) / 8) * Math.PI), 5); t.rod('ch', BONE, p(0), p(1), 0.008, 3); },
  /** One arm bound up. (The pose keeps it there: folkkeys.ts.) */
  sling: (t) => { t.ball('ch', LINEN, [0.17, 0.075, 0.085], [0.09, 0.115, 0.2 * t.w.deep + t.w.belly], [0, 0.25, 0.14], undefined, 9, 6); for (const [x, y] of [[0.2, 0.17], [-0.03, 0.15]]) t.rod('ch', LINEN, [x, y, 0.21 * t.w.deep + t.w.belly], [x > 0 ? 0.13 : 0.03, 0.44, 0.1 * t.w.deep], 0.026, 4); t.rod('ch', LINEN, [0.13, 0.44, 0.1 * t.w.deep], [-0.06, 0.47, -0.07], 0.026, 4); },
  /** A plate on each shoulder, and one at the throat. */
  plates: (t) => { for (const x of [1, -1]) t.ball('ch', STEEL, [0.092, 0.062, 0.098], [x * shx(t.w), 0.415, 0], [0, 0, x * -0.45], undefined, 9, 6); round(t, [[0.5, 0.078, 0.078], [0.47, 0.105, 0.1], [0.4, 0.13, 0.13]], STEEL, 11); },
  /** Straps and a short sword at the left hip. */
  sword: (t) => { t.loft('pel', LEATHER, [[0, 0.022, 0.034], [-0.52, 0.014, 0.026]], 6, { at: [0.175 * t.w.hip, 0.08, 0.02], rot: [0.5, 0, 0.12] }), t.loft('pel', IRON, [[0.02, 0.016, 0.075], [0.0, 0.018, 0.08]], 6, { at: [0.172 * t.w.hip, 0.09, 0.018], rot: [0.5, 0, 0.12] }), t.loft('pel', GOLD, [[0.17, 0.02, 0.02], [0.13, 0.026, 0.026], [0.12, 0.014, 0.014], [0.02, 0.014, 0.014]], 6, { at: [0.172 * t.w.hip, 0.09, 0.018], rot: [0.5, 0, 0.12] }); },
  mallet: (t) => (t.rod('pel', WOOD, [-0.17 * t.w.hip, -0.2, 0.04], [-0.165 * t.w.hip, 0.14, 0.02], 0.014), t.box('pel', WOOD, 0.08, 0.075, 0.14, [-0.165 * t.w.hip, 0.17, 0.02], [0, 0.2, 0])),
  /** A cloth tape hung round the neck, pins in the bodice. */
  tape: (t) => { for (const x of [1, -1]) t.cut('ch', GOLD, [[-0.012, 0], [0.012, 0], [0.012, -0.36], [-0.012, -0.34]], 0.012, [x * 0.075, 0.45, 0.115 * t.w.deep], [-0.17, 0, x * -0.04]); },
  /** A gown's wide collar let down, or a mantle to the elbow. */
  mantle: (t) => round(t, [[0.5, 0.075, 0.08], [0.46, 0.13, 0.115], [0.41, 0.225, 0.148], [0.3, 0.272, 0.18], [0.24, 0.285, 0.19], [0.235, 0.265, 0.175]], OVER, 13),
  jerkin: (t) => (t.loft('ch', LEATHER, [[0.41, 0.17 * t.w.wide, 0.118 * t.w.deep], [0.32, 0.205 * t.w.wide, 0.15 * t.w.deep], [0.18, 0.196 * t.w.wide, 0.152 * t.w.deep + t.w.belly, 0, 0], [0.02, 0.18 * t.w.wide, 0.146 * t.w.deep + t.w.belly]], 13, { from: 0.4, to: Math.PI * 2 - 0.4, open: true })),
  sash: (t) => (t.loft('pel', BRIGHT, [[0.16, 0.148 * t.w.hip, 0.13 * t.w.hip + t.w.belly], [0.145, 0.16 * t.w.hip, 0.142 * t.w.hip + t.w.belly], [0.075, 0.164 * t.w.hip, 0.145 * t.w.hip + t.w.belly], [0.06, 0.15 * t.w.hip, 0.132 * t.w.hip + t.w.belly]], 13), t.cut('pel', BRIGHT, [[-0.04, 0], [0.04, 0], [0.05, -0.3], [-0.02, -0.33]], 0.02, [0.13 * t.w.hip, 0.09, 0.09 * t.w.hip], [0, 0.9, 0.08])),
  /** A string of small bones, or dice. */
  beads: (t) => { for (let i = 0; i < 8; i++) { const a = (i - 3.5) * 0.3; t.ball('ch', BONE, [0.018, 0.018, 0.014], [Math.sin(a) * 0.12, 0.3 + 0.13 * (Math.abs(i - 3.5) / 3.5) ** 1.5, 0.14 * t.w.deep - Math.abs(i - 3.5) * 0.012], [0, 0, 0], undefined, 5, 3); } },
  /** Loops at the ears. */
  hoops: (t) => { for (const x of [1, -1]) t.loft('hd', GOLD, [[0, 0.028, 0.028], [0.01, 0.028, 0.028], [0.01, 0.018, 0.018], [0, 0.018, 0.018]], 8, { open: true, at: [x * 0.112, 0.055, 0.0], rot: [0, 0, Math.PI / 2] }); },
  /** The slate and chalk at Cobb's belt; the spade is in his hand. */
  slate: (t) => (t.box('pel', WOOD, 0.13, 0.16, 0.02, [-0.15 * t.w.hip, -0.04, 0.06], [0, 0.9, 0]), t.box('pel', STONE, 0.1, 0.13, 0.026, [-0.15 * t.w.hip, -0.04, 0.06], [0, 0.9, 0])),
} satisfies Record<string, Piece>;
export type Wearing = keyof typeof WORN;
/** Too small to see from far off. */
export const SMALL: ReadonlySet<string> = new Set<Wearing>(['pouch', 'keys', 'chain', 'beads', 'hoops', 'tape', 'slate', 'mallet']);
