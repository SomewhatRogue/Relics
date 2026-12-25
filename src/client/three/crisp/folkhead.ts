/** A townsperson's head under whatever is on it (folkhats.ts): the face, old or young, the hair as they wear it, the beard. */
import type { Tailor } from './folkkit';
import { P } from './folkpaint';

export type HairDo = 'none' | 'crop' | 'mop' | 'ring' | 'long' | 'bun' | 'plait' | 'curls' | 'lank' | 'topknot';
export type Beard = 'tash' | 'short' | 'long' | 'full' | 'chops' | 'goatee';
export interface Face { old?: boolean; soft?: boolean; big?: boolean; ears?: boolean; patch?: boolean; burnt?: boolean; specs?: boolean }
const { SKIN, HAIR, BLACK, LEATHER, STAIN, GOLD } = P;

export function face(t: Tailor, o: Face): void {
  const jaw = o.soft ? 0.3 : o.big ? 0.02 : o.old ? 0.26 : 0.16, nose = o.old || o.big ? 1.35 : o.soft ? 0.72 : 1;
  t.ball('hd', SKIN, [0.097, 0.126, 0.101], [0, 0.118, 0.022], [0, 0, 0], (v) => { if (v.y < 0) (v.x *= 1 + v.y * jaw), (v.z += v.y * -0.06); if (o.old && Math.abs(v.y + 0.3) < 0.3) v.x *= 0.95; }, 11, 8);
  t.loft('hd', SKIN, [[0.06, 0.052, 0.05], [-0.07, 0.058, 0.055]], 7);
  t.loft('hd', SKIN, [[0.028, 0.011, 0.011], [-0.018, 0.016 * nose, 0.026 * nose], [-0.038, 0.015 * nose, 0.018]], 5, { at: [0, 0.122, 0.12], rot: [-0.18, 0, 0] });
  for (const s of [1, -1]) {
    if (o.patch && s > 0) { t.ball('hd', LEATHER, [0.032, 0.03, 0.014], [0.043, 0.136, 0.112], [0, 0.35, 0], undefined, 7, 4); continue; }
    t.cut('hd', BLACK, [[-0.013, 0.012], [0.013, 0.012], [0.012, -0.012], [-0.012, -0.012]], 0.012, [s * 0.042, 0.134, 0.116], [0, s * 0.35, 0]);
    t.fine(() => t.loft('hd', HAIR, [[0.03, 0.005, 0.006], [0, o.soft ? 0.008 : 0.012, 0.011], [-0.03, 0.006, 0.009]], 5, { at: [s * 0.044, 0.161, 0.113], rot: [0, 0, Math.PI / 2 - s * (o.old ? -0.2 : 0.1)] }));
  }
  if (o.ears !== false) for (const s of [1, -1]) if (!(o.burnt && s > 0)) t.ball('hd', SKIN, [0.016, 0.034, 0.022], [s * 0.1, 0.118, 0.004], [0, 0, 0], undefined, 6, 4);
  // (Dunn's burnt ear: a stub, and the scar round it down to his jaw.)
  if (o.burnt) t.ball('hd', STAIN, [0.02, 0.06, 0.05], [0.09, 0.11, 0.01], [0, 0, 0.1], undefined, 7, 5);
  if (o.specs) t.fine(() => { for (const s of [1, -1]) t.loft('hd', GOLD, [[0, 0.026, 0.026], [0.008, 0.026, 0.026], [0.008, 0.019, 0.019], [0, 0.019, 0.019]], 8, { open: true, at: [s * 0.044, 0.13, 0.128], rot: [Math.PI / 2, 0, 0] }); });
}

/** `under`: there is something on it, so nothing stands up off the crown. */
export function hair(t: Tailor, how: HairDo, under: boolean): void {
  if (how === 'none') return;
  if (how === 'ring') {
    // (Open at the brow, or it is a headband.)
    t.loft('hd', HAIR, [[0.196, 0.088, 0.09, 0, -0.006], [0.186, 0.11, 0.114, 0, -0.008], [0.145, 0.118, 0.122, 0, -0.01], [0.09, 0.108, 0.112, 0, -0.012]], 12, { from: 1.0, to: Math.PI * 2 - 1.0 });
    return t.ball('hd', HAIR, [0.106, 0.08, 0.07], [0, 0.1, -0.055], [0, 0, 0], undefined, 9, 6);
  }
  const big = how === 'curls' ? 1.14 : how === 'mop' ? 1.06 : 1;
  t.ball('hd', HAIR, [0.112 * big, 0.115 * big, 0.118 * big], [0, 0.13, -0.014], [0, 0, 0], (v) => { if (v.z > 0.36 && v.y < 0.5) v.z = 0.36; if (under && v.y > 0.7) v.y = 0.7; }, 12, 8);
  // A lock or two over the brow, so it is hair and not a cap.
  if (!under && how !== 'curls') for (const [x, l, a] of how === 'mop' ? [[-0.06, 0.09, 0.3], [-0.015, 0.075, 0.1], [0.035, 0.09, -0.3], [0.075, 0.08, -0.2]] : [[-0.05, 0.06, 0.5], [0.0, 0.045, 0.7], [0.055, 0.05, -0.3]]) t.thorn('hd', HAIR, 0.034, l, [x, 0.205, 0.095 - Math.abs(x) * 0.4], [Math.PI - 0.5, 0, a], 0.01);
  if (how === 'mop' && !under) for (const [x, z, a, c] of [[0.03, 0.02, 0.9, -0.5], [-0.05, 0, 0.8, 0.9], [0.06, -0.05, -0.4, 1.2], [-0.03, -0.06, -1.1, -0.4], [0.02, -0.1, -1.6, 0.3], [-0.08, -0.05, -0.9, -1.1]]) t.thorn('hd', HAIR, 0.045, 0.075, [x, 0.205, z], [a, 0, c]);
  if (how === 'long' || how === 'lank') {
    const l = how === 'long' ? 0.23 : 0.17;
    t.loft('hd', HAIR, [[0.14, 0.104, 0.07, 0, -0.055], [0.02, 0.112, 0.075, 0, -0.06], [-l * 0.7, 0.098, 0.05, 0, -0.075], [-l, 0.06, 0.02, 0, -0.08]], 10);
    for (const s of [1, -1]) t.thorn('hd', HAIR, 0.03, how === 'long' ? 0.2 : 0.17, [s * 0.092, 0.165, 0.055], [Math.PI - 0.06, 0, s * -0.06], 0.01);
  }
  if (how === 'bun') t.ball('hd', HAIR, [0.062, 0.056, 0.058], [0, under ? 0.1 : 0.21, under ? -0.14 : -0.115], [0.3, 0, 0], undefined, 8, 6);
  if (how === 'topknot') t.ball('hd', HAIR, [0.05, 0.058, 0.05], [0, 0.262, -0.03], [0, 0, 0], undefined, 8, 6), t.loft('hd', LEATHER, [[0.235, 0.03, 0.03, 0, -0.028], [0.215, 0.034, 0.034, 0, -0.026]], 7);
  if (how === 'curls') for (const [x, y, z, r] of [[0.1, 0.17, 0, 0.066], [-0.1, 0.17, 0, 0.066], [0.115, 0.08, -0.02, 0.062], [-0.115, 0.08, -0.02, 0.062], [0.05, 0.235, 0.02, 0.062], [-0.05, 0.235, 0.015, 0.062], [0, 0.22, -0.08, 0.07], [0.06, 0.1, -0.11, 0.07], [-0.06, 0.1, -0.11, 0.07], [0.1, 0.0, -0.04, 0.055], [-0.1, 0.0, -0.04, 0.055], [0, 0.0, -0.1, 0.066]])
    t.ball('hd', HAIR, [r, r, r], [x, y, z], [0, 0, 0], undefined, 6, 5);
  // A plait, a bone of its own, so it swings (folkhang.ts).
  if (how === 'plait') {
    if (t.far) t.loft('tl', HAIR, [[0.02, 0.04, 0.036], [-0.18, 0.044, 0.04], [-0.36, 0.026, 0.026]], 9);
    else for (let i = 0; i < 5; i++) { const r = 0.046 - i * 0.0045; t.ball('tl', HAIR, [r, 0.056, r * 0.9], [i % 2 ? 0.01 : -0.01, -0.03 - i * 0.075, 0], [0, 0, i % 2 ? 0.5 : -0.5], undefined, 6, 5); }
    t.loft('tl', P.BRIGHT, [[-0.36, 0.024, 0.024], [-0.385, 0.024, 0.024]], 6), t.thorn('tl', HAIR, 0.028, 0.08, [0, -0.385, 0], [Math.PI, 0, 0]);
  }
}

export function beard(t: Tailor, how: Beard): void {
  const locks = (r: number, l: number, all: number[]): void => { for (const x of all) t.thorn('hd', HAIR, r, l * (1 - Math.abs(x) * 5), [x, 0.03, 0.082 - Math.abs(x) * 0.35], [Math.PI - 0.22, 0, x * -3], 0.01, 6); };
  if (how !== 'goatee' && how !== 'chops') for (const s of [1, -1]) t.thorn('hd', HAIR, 0.021, how === 'tash' ? 0.1 : 0.08, [s * 0.006, 0.084, 0.118], [Math.PI - 0.25, 0, s * 0.95], 0.01);
  if (how === 'tash') return;
  if (how === 'chops') { for (const s of [1, -1]) t.ball('hd', HAIR, [0.028, 0.07, 0.05], [s * 0.088, 0.062, 0.03], [0, 0, s * 0.2], undefined, 7, 5); return; }
  if (how === 'goatee') return locks(0.028, 0.09, [0]);
  t.ball('hd', HAIR, [0.088, how === 'short' ? 0.058 : 0.07, 0.07], [0, 0.036, 0.046], [0, 0, 0], undefined, 9, 6);
  if (how === 'full') locks(0.05, 0.15, [0, 0.036, -0.036]);
  if (how === 'long') t.loft('hd', HAIR, [[0.03, 0.074, 0.052, 0, 0.066], [-0.08, 0.072, 0.05, 0, 0.09], [-0.18, 0.05, 0.036, 0, 0.1], [-0.27, 0.008, 0.008, 0, 0.1]], 8);
}
