/**
 * The crisp Cleric's head, by look (looks3d.ts): a mail coif round an open face with a gold band on it; the friar, bald on top with a
 * ring of hair and his cowl down behind; cropped hair under a red cap. And what lies on his shoulders under it: the coif's
 * skirt of mail, or the cowl.
 */
import { blob, cut, loft, type Part } from './kit';
import { C } from './clericpaint';
import { mail } from './clericmail';
import { BLACK, GOLD } from './paint';
import { wrap } from './wrap';

const { VEST, HEM, MAIL, DEEP, SKIN, HAIR } = C;
type P3 = { set(x: number, y: number, z: number): unknown };

/** A broad, plain, weathered face: a square jaw, a big nose, eyes deep under the brow. */
function face(h: Part): void {
  blob(h, SKIN, [0.1, 0.128, 0.104], [0, 0.118, 0.022], [0, 0, 0], (v) => { if (v.y < -0.1) (v.x *= 1 + (v.y + 0.1) * 0.12), (v.z += (v.y + 0.1) * -0.08); });
  loft(h, SKIN, [[0.06, 0.062, 0.058], [-0.07, 0.068, 0.064]], { seg: 9 });
  loft(h, SKIN, [[0.028, 0.012, 0.012], [-0.018, 0.019, 0.03], [-0.04, 0.018, 0.022]], { seg: 5, at: [0, 0.122, 0.124], rot: [-0.18, 0, 0] });
  for (const s of [1, -1]) {
    cut(h, BLACK, [[-0.014, 0.012], [0.014, 0.012], [0.013, -0.012], [-0.013, -0.012]], 0.012, [s * 0.044, 0.136, 0.118], [0, s * 0.35, 0]);
    loft(h, HAIR, [[0.032, 0.006, 0.007], [0, 0.013, 0.013], [-0.032, 0.007, 0.01]], { seg: 5, at: [s * 0.045, 0.162, 0.116], rot: [0, 0, Math.PI / 2 - s * 0.12] });
  }
}
const ears = (h: Part): void => { for (const s of [1, -1]) blob(h, SKIN, [0.016, 0.032, 0.022], [s * 0.103, 0.12, 0.006], [0, 0, 0], undefined, false, 6, 5); };

export function head(g: Record<string, Part>, look: number): void {
  const h = g.hd;
  face(h);
  if (look === 1) {
    // Tonsured: a thick ring of hair, low at the nape, the crown bare and shining.
    ears(h);
    loft(h, HAIR, [[0.196, 0.086, 0.088, 0, -0.004], [0.19, 0.108, 0.112, 0, -0.006], [0.15, 0.119, 0.124, 0, -0.008], [0.122, 0.112, 0.116, 0, -0.01]], { seg: 15 });
    blob(h, HAIR, [0.108, 0.082, 0.07], [0, 0.1, -0.056], [0, 0, 0], undefined, false, 11, 7);
    for (const s of [1, -1]) blob(h, HAIR, [0.02, 0.045, 0.04], [s * 0.102, 0.12, 0.022], [0, 0, 0], undefined, false, 6, 5);
    blob(h, SKIN, [0.084, 0.05, 0.088], [0, 0.198, -0.002], [0, 0, 0], undefined, false, 12, 6);
    return;
  }
  if (look === 2) {
    // Cropped hair, a round cap set back on it with a turned edge.
    ears(h);
    blob(h, HAIR, [0.112, 0.112, 0.116], [0, 0.126, -0.014], [0, 0, 0], (v) => { if (v.z > 0.35 && v.y < 0.55) v.z = 0.35; }, false, 13, 9);
    loft(h, VEST, [[0.268, 0.034, 0.036, 0, -0.018], [0.258, 0.074, 0.078, 0, -0.018], [0.224, 0.108, 0.112, 0, -0.016], [0.186, 0.12, 0.125, 0, -0.012]], { seg: 14 });
    loft(h, HEM, [[0.2, 0.121, 0.126, 0, -0.012], [0.194, 0.13, 0.135, 0, -0.012], [0.166, 0.129, 0.134, 0, -0.012], [0.16, 0.118, 0.122, 0, -0.012]], { seg: 14 });
    return;
  }
  // The coif: mail close over the skull and under the jaw, a dark edge round the face, a gold band about the brow.
  blob(h, MAIL, [0.13, 0.15, 0.137], [0, 0.128, -0.014], [0, 0, 0], (v) => { if (v.z > 0.42 && v.y < 0.52) v.z = 0.42; if (v.y < -0.4) v.x *= 0.96; }, false, 16, 11);
  loft(h, DEEP, [[0, 0.084, 0.108], [0.022, 0.092, 0.118], [0.03, 0.108, 0.13], [0.004, 0.118, 0.14]], { seg: 14, open: true, at: [0, 0.112, 0.058], rot: [Math.PI / 2 + 0.06, 0, 0] });
  mail(h, MAIL, [[0.02, 0.118, 0.112, 0, -0.008], [-0.03, 0.12, 0.114, 0, -0.008], [-0.08, 0.13, 0.12, 0, -0.01]], 14);
  loft(h, GOLD, [[0.2, 0.127, 0.134, 0, -0.012], [0.194, 0.135, 0.142, 0, -0.012], [0.168, 0.137, 0.145, 0, -0.012], [0.162, 0.129, 0.136, 0, -0.012]], { seg: 16 });
}

/** On his shoulders: the coif's skirt, dagged; or a cowl let down, its hood hanging behind. */
export function shoulders(c: Part, look: number): void {
  const cowl = look === 1;
  const at = (u: number, a: number, o: P3, out = 0): void => {
    const k = Math.sin(Math.min(1, u * 1.2) * Math.PI * 0.5), dag = cowl ? 0.01 * Math.cos(5 * a) : 0.03 * Math.abs(Math.cos(4 * a)) - 0.015, ridge = cowl ? 0 : Math.round(u * 8) % 2 ? 0.011 : -0.005, r = ridge + out;
    o.set(Math.sin(a) * (0.082 + 0.2 * k + r), 0.5 - 0.165 * u ** 1.3 + dag * u ** 4, Math.cos(a) * (0.08 + 0.12 * k + r) - 0.01);
  };
  wrap(c, cowl ? HEM : MAIL, 8, 22, (u, a, o) => at(u, a, o), { two: true, flat: !cowl });
  if (!cowl) return;
  // The roll of it round his neck, and the hood fallen open down his back.
  loft(c, HEM, [[0.545, 0.098, 0.094, 0, -0.012], [0.53, 0.126, 0.122, 0, -0.018], [0.485, 0.14, 0.134, 0, -0.02], [0.45, 0.12, 0.116, 0, -0.016]], { seg: 14 });
  loft(c, HEM, [[0.1, 0.075, 0.05], [0.06, 0.112, 0.075], [-0.04, 0.108, 0.07], [-0.13, 0.066, 0.05], [-0.2, 0.012, 0.014]], { seg: 11, at: [0, 0.44, -0.16], rot: [0.16, 0, 0] });
  loft(c, VEST, [[0.105, 0.05, 0.028], [0.09, 0.078, 0.05], [0.07, 0.07, 0.04]], { seg: 10, at: [0, 0.44, -0.16], rot: [0.16, 0, 0] });
}
