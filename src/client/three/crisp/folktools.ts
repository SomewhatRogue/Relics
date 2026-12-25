/**
 * What the townsfolk work with, each a bone of its owner (folkshape.ts): in a hand (its +y goes the way the pose says that hand holds it:
 * `wR` for the right, `sh` for the left), on the chest or the hips, or stood on the ground by them (in the figure's own space). The pose
 * says which are out (folkwork.ts, folkacts.ts); the rest are shrunk to nothing.
 */
import { onChest, type Tailor } from './folkkit';
import { P } from './folkpaint';

const { WOOD, IRON, STEEL, GOLD, LEATHER, LINEN, OVER, BRIGHT, PATCH, STONE, BONE, BLACK, FIRE, LIGHT, HOT, CHALK, WET, STAIN, SKIN } = P;
export type Mount = 'R' | 'L' | 'ch' | 'pel' | 'root';
type Tool = { at: Mount; make: (t: Tailor, b: string) => void };
const stick = (t: Tailor, b: string, from: number, to: number, r = 0.016, p = WOOD): void => t.rod(b, p, [0, from, 0], [0, to, 0], r, 6);
const at = (m: Mount, make: Tool['make']): Tool => ({ at: m, make });

const HAND = {
  hammer: at('R', (t, b) => { stick(t, b, -0.08, 0.34); t.loft(b, IRON, [[-0.1, 0.045, 0.045], [-0.085, 0.052, 0.052], [0.06, 0.05, 0.05], [0.1, 0.03, 0.045]], 7, { at: [0, 0.34, 0], rot: [Math.PI / 2, 0, 0] }); }),
  tongs: at('L', (t, b) => { for (const x of [1, -1]) t.rod(b, IRON, [x * 0.03, -0.12, 0], [x * 0.008, 0.34, 0], 0.011, 4), t.rod(b, IRON, [x * 0.008, 0.34, 0], [x * 0.026, 0.44, 0], 0.012, 4); t.box(b, FIRE, 0.045, 0.2, 0.045, [0, 0.52, 0]), t.box(b, HOT, 0.05, 0.08, 0.05, [0, 0.58, 0]); }),
  axe: at('R', (t, b) => { stick(t, b, -0.12, 0.66, 0.018); t.cut(b, STEEL, [[0.0, 0.05], [0.15, 0.1], [0.165, -0.09], [0.0, -0.04]], 0.03, [0, 0.59, 0], [0, -Math.PI / 2, 0], 0.004), t.box(b, IRON, 0.05, 0.1, 0.07, [0, 0.59, -0.01]); }),
  broom: at('R', (t, b) => { stick(t, b, -0.62, 0.62), t.loft(b, BONE, [[0.58, 0.03, 0.03], [0.66, 0.06, 0.05], [0.9, 0.13, 0.06], [0.9, 0.02, 0.02]], 9), t.loft(b, LEATHER, [[0.64, 0.052, 0.046], [0.67, 0.064, 0.056]], 8); }),
  spade: at('R', (t, b) => { stick(t, b, -0.55, 0.5, 0.019), t.box(b, WOOD, 0.13, 0.03, 0.035, [0, -0.56, 0]), t.cut(b, STEEL, [[-0.095, 0], [0.095, 0], [0.1, 0.17], [0.05, 0.28], [0, 0.3], [-0.05, 0.28], [-0.1, 0.17]], 0.022, [0, 0.46, 0]), t.box(b, IRON, 0.05, 0.12, 0.05, [0, 0.45, 0]); }),
  bucket: at('R', (t, b) => { t.rod(b, IRON, [0, 0, 0], [0.11, 0.14, 0], 0.008, 3), t.rod(b, IRON, [0, 0, 0], [-0.11, 0.14, 0], 0.008, 3); t.loft(b, WOOD, [[0.13, 0.116, 0.116], [0.15, 0.118, 0.118], [0.35, 0.09, 0.09]], 10), t.loft(b, IRON, [[0.18, 0.118, 0.118], [0.21, 0.114, 0.114]], 10), t.loft(b, WET, [[0.126, 0.092, 0.092], [0.134, 0.092, 0.092]], 9); }),
  spear: at('R', (t, b) => { stick(t, b, -1.18, 1.0, 0.018), t.loft(b, STEEL, [[0.98, 0.022, 0.022], [1.04, 0.05, 0.016], [1.3, 0.003, 0.003]], 4, { flat: true }), t.loft(b, IRON, [[0.94, 0.026, 0.026], [1.0, 0.024, 0.024]], 6); }),
  pike: at('R', (t, b) => { stick(t, b, -1.18, 2.0, 0.018), t.loft(b, STEEL, [[1.98, 0.024, 0.024], [2.05, 0.055, 0.018], [2.4, 0.003, 0.003]], 4, { flat: true }), t.loft(b, BRIGHT, [[1.86, 0.045, 0.045], [1.93, 0.05, 0.05], [1.98, 0.024, 0.024]], 6); }),
  halberd: at('R', (t, b) => { stick(t, b, -1.18, 0.98, 0.021), t.cut(b, STEEL, [[0.02, 0.12], [0.2, 0.2], [0.24, -0.02], [0.17, -0.2], [0.02, -0.1], [-0.02, -0.06], [-0.17, 0.0], [-0.02, 0.06]], 0.026, [0, 0.9, 0], [0, 0.5, 0], 0.004), t.loft(b, STEEL, [[0.98, 0.026, 0.02], [1.34, 0.003, 0.003]], 4, { flat: true }); }),
  /** A greatsword stood on its point, both hands on the pommel: its line goes down. */
  blade: at('R', (t, b) => { t.cut(b, STEEL, [[-0.036, 0.3], [0.036, 0.3], [0.03, 1.08], [0, 1.18], [-0.03, 1.08]], 0.02, [0, 0, 0], [0, 0, 0], 0.005), t.rod(b, IRON, [-0.17, 0.29, 0], [0.17, 0.29, 0], 0.022, 5), stick(t, b, 0.02, 0.29, 0.022, LEATHER), t.ball(b, GOLD, [0.04, 0.04, 0.04], [0, 0, 0], [0, 0, 0], undefined, 7, 5); }),
  knife: at('R', (t, b) => { stick(t, b, -0.05, 0.05, 0.018, LEATHER), t.cut(b, STEEL, [[-0.02, 0.05], [0.02, 0.05], [0.02, 0.2], [-0.012, 0.29]], 0.014, [0, 0, 0], [0, 0.6, 0]); }),
  /** A knobbed thorn stick. */
  cane: at('R', (t, b) => { stick(t, b, -0.98, 0.02, 0.018), t.ball(b, WOOD, [0.038, 0.04, 0.04], [0, 0.03, 0], [0, 0, 0], undefined, 6, 5); }),
  lantern: at('L', (t, b) => { t.rod(b, IRON, [0, 0, 0], [0, 0.07, 0], 0.009, 4), t.loft(b, IRON, [[0.05, 0.012, 0.012], [0.1, 0.07, 0.07], [0.12, 0.066, 0.066]], 6, { flat: true }), t.loft(b, LIGHT, [[0.12, 0.05, 0.05], [0.26, 0.055, 0.055]], 6, { flat: true }), t.loft(b, IRON, [[0.26, 0.07, 0.07], [0.29, 0.07, 0.07]], 6), t.fine(() => { for (let i = 0; i < 3; i++) t.rod(b, IRON, [Math.sin(i * 2.1 + 0.5) * 0.06, 0.12, Math.cos(i * 2.1 + 0.5) * 0.06], [Math.sin(i * 2.1 + 0.5) * 0.064, 0.27, Math.cos(i * 2.1 + 0.5) * 0.064], 0.009, 3); }); }),
  rod: at('R', (t, b) => { t.rod(b, WOOD, [0, -0.3, 0], [0, 0.6, 0], 0.017, 5, 0.013), t.rod(b, WOOD, [0, 0.6, 0], [0, 1.4, -0.06], 0.013, 5, 0.009), t.rod(b, WOOD, [0, 1.4, -0.06], [0, 1.95, -0.2], 0.01, 4, 0.008), t.rod(b, LINEN, [0, 1.95, -0.2], [0, 1.72, -1.28], 0.008, 3); }),
  /** A pawnbroker's balance, the pans hung from its beam: its line goes up. */
  scales: at('R', (t, b) => { t.rod(b, GOLD, [0, -0.04, 0], [0, 0.17, 0], 0.013, 5), t.rod(b, GOLD, [-0.17, 0.15, 0], [0.17, 0.17, 0], 0.016, 4); for (const [x, y] of [[-0.17, -0.12], [0.17, -0.08]]) t.rod(b, GOLD, [x, 0.16, 0], [x, y, 0], 0.011, 4), t.loft(b, GOLD, [[y + 0.015, 0.086, 0.086], [y - 0.03, 0.05, 0.05]], 8); }),
  quill: at('R', (t, b) => t.sheet(b, CHALK, 4, 1, (u, k, o) => void o.set((k - 0.5) * 0.06 * Math.sin(Math.min(1, u + 0.25) * 3), -0.03 + 0.3 * u, -0.08 * u * u), { two: true })),
  mug: at('R', (t, b) => { t.loft(b, WOOD, [[-0.06, 0.058, 0.058], [0.09, 0.052, 0.052]], 9), t.loft(b, IRON, [[0.05, 0.057, 0.057], [0.075, 0.056, 0.056]], 9), t.loft(b, CHALK, [[0.088, 0.05, 0.05], [0.115, 0.036, 0.036]], 7); }),
  cudgel: at('R', (t, b) => t.loft(b, WOOD, [[-0.1, 0.02, 0.02], [0.2, 0.03, 0.03], [0.46, 0.052, 0.052], [0.5, 0.03, 0.03]], 7)),
  cup: at('R', (t, b) => { t.loft(b, LEATHER, [[-0.06, 0.046, 0.046], [0.1, 0.06, 0.06]], 9), t.loft(b, BRIGHT, [[0.075, 0.059, 0.059], [0.105, 0.062, 0.062]], 9); for (const [x, y] of [[-0.02, 0.13], [0.03, 0.12]]) t.box(b, BONE, 0.034, 0.034, 0.034, [x, y, 0.01], [x * 20, 0.6, 0.3]); }),
  coin: at('R', (t, b) => t.loft(b, GOLD, [[0, 0.03, 0.03], [0.01, 0.03, 0.03]], 8, { at: [0, 0.07, 0.02], rot: [0.9, 0, 0] })),
  /** Tam's sword: two laths and some twine. */
  lath: at('R', (t, b) => { t.box(b, WOOD, 0.05, 0.66, 0.026, [0, 0.27, 0]), t.box(b, WOOD, 0.2, 0.045, 0.03, [0, 0.07, 0.01], [0, 0, 0.08]), t.box(b, LINEN, 0.062, 0.05, 0.05, [0, 0.07, 0.01]); }),
  switch: at('R', (t, b) => stick(t, b, -0.04, 0.46, 0.012)),
  stave: at('L', (t, b) => { const p = (k: number): [number, number, number] => [0.24 * Math.cos((k - 0.5) * Math.PI) - 0.24, (k - 0.5) * 1.78, 0]; for (let i = 0; i < 8; i++) t.rod(b, i > 2 && i < 5 ? LEATHER : WOOD, p(i / 8), p((i + 1) / 8), 0.013 + 0.012 * Math.sin(((i + 0.5) / 8) * Math.PI), 5); t.rod(b, BONE, p(0), p(1), 0.008, 3); }),
  /** One not strung yet: Tems has his knife to it. */
  blank: at('L', (t, b) => { t.rod(b, WOOD, [0, -0.88, 0], [0, 0.05, 0], 0.013, 5, 0.026), t.rod(b, PATCH, [0, 0.05, 0], [0, 0.88, 0], 0.026, 5, 0.015); }),
  scroll: at('L', (t, b) => { t.loft(b, CHALK, [[-0.18, 0.034, 0.034], [0.18, 0.034, 0.034]], 7), t.loft(b, BRIGHT, [[-0.03, 0.038, 0.038], [0.03, 0.038, 0.038]], 7); }),
  snuffer: at('R', (t, b) => { stick(t, b, -1.16, 0.95, 0.014), t.loft(b, GOLD, [[0.93, 0.02, 0.02], [0.98, 0.05, 0.05], [1.09, 0.01, 0.01]], 7), t.rod(b, GOLD, [0, 0.95, 0], [0.1, 1.04, 0], 0.01, 4); }),
  candle: at('L', (t, b) => { t.loft(b, IRON, [[-0.02, 0.05, 0.05], [0, 0.06, 0.06]], 8), t.loft(b, CHALK, [[0, 0.022, 0.022], [0.13, 0.02, 0.02]], 6), t.loft(b, FIRE, [[0.13, 0.008, 0.008], [0.155, 0.018, 0.018], [0.21, 0.003, 0.003]], 5), t.loft(b, HOT, [[0.14, 0.01, 0.01], [0.17, 0.004, 0.004]], 4); }),
  /** Merren's work: a blade with the fire just put on it. */
  edge: at('L', (t, b) => { stick(t, b, -0.08, 0.08, 0.02, LEATHER), t.rod(b, IRON, [-0.09, 0.09, 0], [0.09, 0.09, 0], 0.016, 4), t.cut(b, STEEL, [[-0.045, 0.1], [0.03, 0.1], [0.03, 0.7], [-0.015, 0.84]], 0.02), t.cut(b, FIRE, [[0.02, 0.14], [0.075, 0.2], [0.055, 0.32], [0.1, 0.42], [0.06, 0.54], [0.085, 0.66], [0.02, 0.92], [0.02, 0.6]], 0.03), t.cut(b, HOT, [[0.016, 0.18], [0.045, 0.28], [0.04, 0.56], [0.014, 0.76]], 0.036); }),
  stonebit: at('R', (t, b) => t.box(b, STONE, 0.05, 0.05, 0.15, [0, 0.03, 0.02])),
  /** A shirt in the wash; a sheet for the line. */
  sheet: at('L', (t, b) => t.sheet(b, CHALK, 4, 5, (u, k, o) => void o.set(-0.62 * k + 0.02, 0.04 - 0.72 * u - 0.03 * Math.sin(k * 3.14), 0.03 * Math.sin(k * 12) * (0.3 + u)), { two: true })),
  bowl: at('L', (t, b) => { t.loft(b, WOOD, [[0.02, 0.04, 0.04], [0.08, 0.1, 0.1], [0.095, 0.104, 0.104]], 10), t.loft(b, WET, [[0.09, 0.088, 0.088], [0.098, 0.088, 0.088]], 9); t.cut(b, LINEN, [[-0.05, 0], [0.05, 0], [0.04, -0.15], [-0.045, -0.12]], 0.014, [0.06, 0.1, 0.09], [-0.1, 0.4, 0]); }),
  relic: at('L', (t, b) => { t.loft(b, WET, [[-0.02, 0.02, 0.02], [0.05, 0.055, 0.05], [0.15, 0.004, 0.004]], 5, { flat: true }), t.loft(b, HOT, [[0.03, 0.026, 0.056], [0.06, 0.02, 0.056]], 4, { flat: true }); }),
  sickle: at('R', (t, b) => { stick(t, b, -0.06, 0.12, 0.018); for (let i = 0; i < 5; i++) { const a = (k: number): [number, number, number] => [0.14 - 0.14 * Math.cos(k * 0.62), 0.12 + 0.15 * Math.sin(k * 0.62), 0]; t.rod(b, STEEL, a(i), a(i + 1), 0.016 - i * 0.002, 4); } }),
} satisfies Record<string, Tool>;

const CARRIED = {
  logs: at('ch', (t, b) => { for (const [y, z] of [[0.04, 0.24], [0.04, 0.36], [0.13, 0.3]]) t.rod(b, WOOD, [-0.27, y, z], [0.27, y + 0.01, z], 0.056, 7), t.loft(b, PATCH, [[-0.28, 0.044, 0.044], [0.28, 0.044, 0.044]], 7, { at: [0, y, z], rot: [0, 0, Math.PI / 2] }); }),
  plank: at('ch', (t, b) => { t.box(b, WOOD, 0.17, 0.045, 2.0, [-0.21, 0.485, -0.05], [0.06, 0.06, 0]), t.box(b, PATCH, 0.15, 0.045, 1.8, [-0.2, 0.532, -0.1], [0.07, 0.03, 0]); }),
  sack: at('ch', (t, b) => { t.ball(b, LINEN, [0.19, 0.15, 0.13], [0, 0.12, 0.31], [0, 0, 0.1], undefined, 9, 6), t.loft(b, LINEN, [[0, 0.04, 0.04], [0.05, 0.06, 0.06]], 7, { at: [0.17, 0.2, 0.31], rot: [0, 0, -1.0] }); }),
  basket: at('ch', (t, b) => { t.loft(b, WOOD, [[0.08, 0.26, 0.17, 0, 0.31], [0.06, 0.27, 0.18, 0, 0.31], [-0.1, 0.21, 0.13, 0, 0.31]], 11), t.fine(() => t.loft(b, LEATHER, [[0.0, 0.256, 0.165, 0, 0.31], [-0.03, 0.246, 0.156, 0, 0.31]], 11)), t.ball(b, CHALK, [0.19, 0.075, 0.12], [-0.02, 0.09, 0.31], [0, 0, 0.08], undefined, 8, 5); }),
  lute: at('ch', (t, b) => { const r: [number, number, number] = [0.05, 0, -0.98], p: [number, number, number] = [0.02, 0.1, 0.2]; t.loft(b, WOOD, [[-0.2, 0.04, 0.03], [-0.15, 0.12, 0.06], [-0.05, 0.145, 0.07], [0.07, 0.1, 0.055], [0.17, 0.03, 0.025]], 11, { at: p, rot: r }), t.box(b, LEATHER, 0.036, 0.44, 0.03, [0.35, 0.33, 0.215], r), t.box(b, LEATHER, 0.06, 0.13, 0.03, [0.57, 0.48, 0.195], [0.5, 0, -0.98]), t.ball(b, BLACK, [0.034, 0.034, 0.01], [0.055, 0.125, 0.264], [0, 0, 0], undefined, 7, 3), t.loft(b, GOLD, [[-0.19, 0.03, 0.074], [-0.17, 0.05, 0.072]], 8, { at: p, rot: r }); }),
  /** One of the dead in sacking, over his shoulder. */
  dead: at('ch', (t, b) => { t.loft(b, LINEN, [[-0.62, 0.05, 0.07], [-0.5, 0.09, 0.1], [-0.1, 0.13, 0.13], [0.2, 0.165, 0.15], [0.42, 0.15, 0.13], [0.52, 0.09, 0.09], [0.68, 0.1, 0.1], [0.74, 0.03, 0.03]], 10, { at: [-0.14, 0.52, -0.02], rot: [1.42, 0, 0.1] }); for (const y of [-0.42, 0.02, 0.46]) t.loft(b, LEATHER, [[y, 0.13 + (y > 0.4 ? -0.01 : y < 0 ? -0.02 : 0.03), 0.13 + (y < 0 ? -0.01 : 0.02)], [y + 0.03, 0.13 + (y > 0.4 ? -0.01 : y < 0 ? -0.02 : 0.03), 0.13 + (y < 0 ? -0.01 : 0.02)]], 10, { at: [-0.14, 0.52, -0.02], rot: [1.42, 0, 0.1] }); }),
  ledger: at('ch', (t, b) => { t.box(b, BRIGHT, 0.2, 0.27, 0.06, [0.17, 0.12, 0.2], [0.1, 0.5, 0.18], 0.004), t.box(b, CHALK, 0.17, 0.25, 0.05, [0.178, 0.125, 0.206], [0.1, 0.5, 0.18]); }),
  /** A length of cloth over the forearm, being looked at. */
  bolt: at('ch', (t, b) => { t.sheet(b, BRIGHT, 5, 4, (u, k, o) => void o.set(0.1 + 0.3 * k, 0.09 - 0.52 * Math.max(0, u - 0.18), 0.4 - 0.12 * Math.cos(Math.min(1, u / 0.18) * 3.14) + 0.02 * Math.sin(k * 9) * u), { two: true }), t.loft(b, GOLD, [[-0.15, 0.03, 0.03], [0.15, 0.03, 0.03]], 6, { at: [0.25, 0.1, 0.36], rot: [0, 0, Math.PI / 2] }); }),
  baby: at('ch', (t, b) => { t.loft(b, LINEN, [[-0.2, 0.04, 0.04], [-0.12, 0.08, 0.075], [0.08, 0.1, 0.09], [0.17, 0.08, 0.08], [0.2, 0.04, 0.05]], 9, { at: [0.03, 0.13, 0.22], rot: [0.2, 0, -1.15] }), t.ball(b, SKIN, [0.05, 0.055, 0.05], [0.18, 0.21, 0.27], [0, 0, 0], undefined, 7, 5); }),
  trug: at('ch', (t, b) => { t.loft(b, WOOD, [[0.02, 0.17, 0.1, 0.3, 0.1], [-0.08, 0.12, 0.07, 0.3, 0.1]], 9), t.rod(b, WOOD, [0.16, 0.0, 0.1], [0.27, 0.16, 0.1], 0.012, 4), t.rod(b, WOOD, [0.27, 0.16, 0.1], [0.44, 0.0, 0.1], 0.012, 4); for (const [x, z, p] of [[0.22, 0.12, BRIGHT], [0.3, 0.06, OVER], [0.36, 0.13, BRIGHT], [0.27, 0.16, OVER]] as const) t.ball(b, p, [0.045, 0.045, 0.045], [x, 0.045, z], [0, 0, 0], undefined, 6, 4); }),
  /** What is left where a head was. */
  stump: at('ch', (t, b) => { t.ball(b, STAIN, [0.075, 0.04, 0.072], [0, 0.48, 0.005], [0, 0, 0], undefined, 8, 4), t.sheet(b, STAIN, 3, 3, (u, k, o) => void o.set(...onChest(t.w, 0.46 - 0.2 * u, (k - 0.5) * (1.4 - u), 0.012))); }),
  plan: at('ch', (t, b) => { t.loft(b, CHALK, [[-0.3, 0.05, 0.05], [0.38, 0.05, 0.05]], 8, { at: [0.25, 0.16, 0.1], rot: [0.62, 0, -0.42] }), t.loft(b, LEATHER, [[0.05, 0.054, 0.054], [0.09, 0.054, 0.054]], 8, { at: [0.25, 0.16, 0.1], rot: [0.62, 0, -0.42] }); }),
} satisfies Record<string, Tool>;

const GROUND = {
  /** His handcart, out before him: two wheels, sacks, the shafts back to his hands. */
  cart: at('root', (t, b) => {
    t.box(b, WOOD, 0.66, 0.05, 0.8, [0, 0.56, 1.06]), t.box(b, WOOD, 0.66, 0.2, 0.04, [0, 0.68, 1.45]);
    for (const x of [1, -1]) t.box(b, WOOD, 0.04, 0.2, 0.8, [x * 0.33, 0.68, 1.06]), t.rod(b, WOOD, [x * 0.29, 0.58, 0.72], [x * 0.27, 0.9, 0.2], 0.022, 5), t.loft(b, IRON, [[-0.03, 0.34, 0.34], [0.03, 0.34, 0.34], [0.03, 0.28, 0.28], [-0.03, 0.28, 0.28]], 13, { open: true, at: [x * 0.4, 0.34, 1.1], rot: [0, 0, Math.PI / 2] }), t.box(b, WOOD, 0.03, 0.58, 0.05, [x * 0.4, 0.34, 1.1]), t.box(b, WOOD, 0.03, 0.05, 0.58, [x * 0.4, 0.34, 1.1]);
    for (const [x, z, r] of [[-0.14, 0.86, 0.17], [0.15, 0.98, 0.18], [-0.06, 1.2, 0.19]]) t.ball(b, LINEN, [r, 0.14, r * 0.9], [x, 0.72, z], [0, x * 9, 0.1], undefined, 8, 5);
  }),
  hoop: at('root', (t, b) => t.loft(b, WOOD, [[-0.018, 0.36, 0.36], [0.018, 0.36, 0.36], [0.018, 0.325, 0.325], [-0.018, 0.325, 0.325]], 15, { open: true, at: [-0.18, 0.36, 0.72], rot: [0, 0, Math.PI / 2] })),
  /** The well's rope and pail, a tile before her: the pose lifts it. */
  drawn: at('root', (t, b) => { t.rod(b, LINEN, [0, 0, 1], [0, 1.9, 1], 0.011, 4), pailAt(t, b); }),
  /** The other end of that rope, over the beam and down to her hands. */
  hauled: at('root', (t, b) => t.rod(b, LINEN, [0.03, 2.3, 0.94], [0.02, 1.18, 0.44], 0.011, 4)),
  crate: at('root', (t, b) => { t.box(b, WOOD, 0.5, 0.4, 0.42, [0, 0.21, -0.1], [0, 0.08, 0], 0.01); for (const y of [0.07, 0.21, 0.35]) t.box(b, PATCH, 0.52, 0.1, 0.43, [0, y, -0.1], [0, 0.08, 0]); }),
  lamp: at('root', (t, b) => { const o = { at: [0.42, 0, 0.12] as [number, number, number], flat: true }; t.loft(b, IRON, [[0, 0.09, 0.09], [0.04, 0.09, 0.09]], 6, o), t.loft(b, FIRE, [[0.04, 0.065, 0.065], [0.21, 0.065, 0.065]], 6, o), t.loft(b, HOT, [[0.06, 0.068, 0.068], [0.14, 0.068, 0.068]], 5, o), t.loft(b, IRON, [[0.21, 0.09, 0.09], [0.27, 0.03, 0.03], [0.34, 0.012, 0.012]], 6, o); for (let i = 0; i < 4; i++) t.rod(b, IRON, [0.42 + Math.sin(i * 1.57 + 0.6) * 0.078, 0.03, 0.12 + Math.cos(i * 1.57 + 0.6) * 0.078], [0.42 + Math.sin(i * 1.57 + 0.6) * 0.078, 0.22, 0.12 + Math.cos(i * 1.57 + 0.6) * 0.078], 0.011, 3); }),
  /** The names on his knee. */
  tablet: at('root', (t, b) => { const o: [number, number, number] = [-0.42, 0, 0], p = (x: number, y: number): [number, number, number] => [0.04 + x, 0.66 + y * 0.91, 0.36 - y * 0.4]; t.box(b, WOOD, 0.32, 0.25, 0.024, p(0, 0), o), t.box(b, BLACK, 0.27, 0.2, 0.032, p(0, 0), o); for (const [y, w] of [[0.055, 0.18], [0.01, 0.13], [-0.035, 0.2]]) t.box(b, CHALK, w, 0.018, 0.04, p(-(0.22 - w) / 2, y), o); }),
  block: at('root', (t, b) => t.loft(b, WOOD, [[0, 0.21, 0.21], [0.4, 0.19, 0.19]], 9, { at: [0, 0, -0.1] })),
  /** A sword laid over his knees, its edge to the stone. */
  whetted: at('root', (t, b) => { t.box(b, STEEL, 0.78, 0.022, 0.056, [0.14, 0.61, 0.34], [0.3, 0.06, 0.03]), t.box(b, IRON, 0.03, 0.05, 0.2, [-0.26, 0.6, 0.34], [0, 0.06, 0]), t.rod(b, LEATHER, [-0.44, 0.59, 0.36], [-0.26, 0.6, 0.35], 0.02, 5); }),
  /** What they bled. */
  pool: at('root', (t, b) => { for (const [w, d, x, z] of [[0.42, 0.3, 0.1, 0.05], [0.25, 0.18, -0.3, -0.12], [0.2, 0.16, 0.42, 0.22]]) t.loft(b, STAIN, [[0.004, w, d], [0.01, w * 0.97, d * 0.96]], 11, { at: [x, 0, z] }); }),
} satisfies Record<string, Tool>;
function pailAt(t: Tailor, b: string): void { const y = -0.02; t.loft(b, WOOD, [[y, 0.13, 0.13, 0, 1], [y - 0.02, 0.134, 0.134, 0, 1], [y - 0.24, 0.1, 0.1, 0, 1]], 10), t.loft(b, IRON, [[y - 0.06, 0.13, 0.13, 0, 1], [y - 0.09, 0.126, 0.126, 0, 1]], 10), t.loft(b, WET, [[y + 0.004, 0.1, 0.1, 0, 1], [y - 0.004, 0.1, 0.1, 0, 1]], 9); }

export const TOOLS = { ...HAND, ...CARRIED, ...GROUND };
export type ToolName = keyof typeof TOOLS;
export const mountOf = (n: ToolName): Mount => TOOLS[n].at;
