/**
 * The crisp Mage's head: the tall hat, which is most of what you know him by from behind (a wide waved brim, a gold band, the cone gone
 * over to one side in two folds, each a bone, so it follows him late), a lean face in its shade, and his hair: a long grey beard,
 * the ember's short black one, or the frost's white hair down his back (looks3d.ts). Bare under the hat: when he falls, it falls off.
 */
import { blob, cut, loft, thorn, type Part } from './kit';
import { BLACK, GOLD } from './paint';
import { M } from './magepaint';
import { wrap } from './wrap';

const { ROBE, DARK, INNER, HAIR, SKIN } = M;
/** Where the hat sits on the head, and each fold on the one under it. */
export const HAT = { y: 0.205, z: -0.012, h1: 0.2, h2: 0.17 };
/** The long hair: how long each of its two lengths is, by look (the beard, the short beard, the hair down his back). */
export const STRANDS: readonly [number, number][] = [[0.24, 0.3], [0.15, 0.04], [0.24, 0.26]];
export const BRIM = 0.315;

export function hat(g: Record<string, Part>): void {
  // The brim: dipped behind, lifted at the sides, shorter and turned up in front so there is a face under it, one edge let go.
  const brim = (u: number, a: number, o: { set(x: number, y: number, z: number): unknown }, lift = 0): void => {
    const ahead = Math.max(0, Math.cos(a)) ** 2, r = 0.1 + (BRIM - 0.1) * u * (1 + 0.035 * Math.sin(3 * a + 1) - 0.26 * ahead), q = u * u;
    o.set(Math.sin(a) * r, lift - 0.045 * q - 0.032 * q * Math.cos(2 * a + 0.35) + 0.085 * q * ahead + 0.014 * q * Math.sin(3 * a), Math.cos(a) * r * 1.03);
  };
  wrap(g.br, DARK, 4, 22, (u, a, o) => brim(u, a, o, 0.008)), wrap(g.br, INNER, 3, 22, (u, a, o) => brim(u, -a, o, -0.01));
  wrap(g.br, ROBE, 1, 22, (u, a, o) => brim(0.985 + u * 0.03, a, o, 0.01 - u * 0.024));
  loft(g.ht, GOLD, [[0.078, 0.121, 0.123], [0.07, 0.127, 0.129], [0.024, 0.135, 0.137], [0.014, 0.13, 0.132]], { seg: 14 });
  loft(g.ht, ROBE, [[HAT.h1 + 0.03, 0.062, 0.062], [HAT.h1, 0.088, 0.09], [0.16, 0.094, 0.095, 0.004, 0], [0.11, 0.11, 0.111], [0.0, 0.131, 0.133]], { seg: 12 });
  loft(g.h1, ROBE, [[HAT.h2 + 0.025, 0.036, 0.036], [HAT.h2, 0.06, 0.061], [0.12, 0.063, 0.064, -0.004, 0], [0.045, 0.086, 0.088], [-0.02, 0.1, 0.102], [-0.045, 0.082, 0.084]], { seg: 11 });
  loft(g.h2, ROBE, [[0.26, 0.011, 0.011, 0.02, 0], [0.19, 0.022, 0.022, 0.012, 0], [0.09, 0.042, 0.043], [-0.012, 0.069, 0.07], [-0.032, 0.054, 0.055]], { seg: 9 });
}

export function head(g: Record<string, Part>, look: number): void {
  const h = g.hd;
  blob(h, SKIN, [0.092, 0.126, 0.098], [0, 0.125, 0.022], [0, 0, 0], (v) => { if (v.y < 0) (v.x *= 1 + v.y * 0.3), (v.z += v.y * -0.05); });
  loft(h, SKIN, [[0.06, 0.045, 0.045], [-0.06, 0.05, 0.048]], { seg: 8 });
  // A long nose, eyes deep under heavy brows.
  loft(h, SKIN, [[0.03, 0.01, 0.01], [-0.02, 0.016, 0.03], [-0.045, 0.016, 0.022]], { seg: 5, at: [0, 0.13, 0.118], rot: [-0.18, 0, 0] });
  for (const s of [1, -1]) {
    cut(h, BLACK, [[-0.013, 0.012], [0.013, 0.012], [0.012, -0.012], [-0.012, -0.012]], 0.012, [s * 0.04, 0.137, 0.112], [0, s * 0.35, 0]);
    loft(h, HAIR, [[0.03, 0.006, 0.008], [0, 0.015, 0.016], [-0.03, 0.008, 0.012]], { seg: 5, at: [s * 0.042, 0.166, 0.112], rot: [0, 0, Math.PI / 2 + s * 0.3] });
    blob(h, SKIN, [0.014, 0.03, 0.02], [s * 0.094, 0.125, 0.01], [0, 0, 0], undefined, false, 6, 5);
  }
  // Hair round the sides and back, bald on top; locks out from under the hat to his collar.
  blob(h, HAIR, [0.108, 0.104, 0.112], [0, 0.118, -0.014], [0, 0, 0], (v) => { if (v.z > 0.05) (v.z = 0.05), (v.x *= 0.94); if (v.y > 0.72) v.y = 0.72; }, false, 12, 8);
  const long = look === 1 ? 0.7 : 1;
  for (const [a, l, r] of [[0, 0.24, 0.05], [0.5, 0.2, 0.046], [-0.5, 0.22, 0.046], [1.05, 0.18, 0.04], [-1.05, 0.16, 0.04]])
    thorn(h, HAIR, r, l * long, [Math.sin(a) * 0.082, 0.085, -Math.cos(a) * 0.082 - 0.012], [Math.PI + 0.16 * Math.cos(a), 0, Math.sin(a) * 0.16], -0.02, 6);
  if (look === 2) return strands(g, look);
  // The moustache over the beard.
  for (const s of [1, -1]) thorn(h, HAIR, 0.02, 0.1, [s * 0.008, 0.088, 0.122], [Math.PI - 0.25, 0, -s * -0.75], 0.012, 5);
  blob(h, HAIR, [0.08, 0.06, 0.062], [0, 0.034, 0.062], [0, 0, 0], undefined, false, 9, 6);
  strands(g, look);
}

/** The beard, or the hair, in two lengths that swing: broad where it starts, parted in locks at the end. */
function strands(g: Record<string, Part>, look: number): void {
  const [a, b] = STRANDS[look], w = look === 1 ? 0.8 : look === 2 ? 1.25 : 1, z = look === 2 ? 0.7 : 0.62;
  loft(g.b1, HAIR, [[0.03, 0.05 * w, 0.04 * w], [-0.03, 0.074 * w, 0.074 * w * z], [-a * 0.7, 0.068 * w, 0.068 * w * z], [-a - 0.02, 0.052 * w, 0.052 * w * z]], { seg: 9 });
  if (b < 0.1) for (const x of [-0.026, 0.004, 0.03]) thorn(g.b1, HAIR, 0.026, 0.07 - Math.abs(x), [x, -a - 0.005, 0], [Math.PI, 0, x * 5], 0, 5);
  else {
    loft(g.b2, HAIR, [[0.02, 0.05 * w, 0.05 * w * z], [-b * 0.35, 0.052 * w, 0.052 * w * z], [-b * 0.62, 0.034 * w, 0.036 * w * z]], { seg: 8 });
    for (const [x, l, s] of [[0, 0.5, 0.034], [0.028, 0.34, 0.026], [-0.03, 0.28, 0.026]]) thorn(g.b2, HAIR, s * w, b * l, [x * w, -b * 0.52, x * 0.2], [Math.PI, 0, x * 6], 0, 5);
  }
}
