/** What the townsfolk have on their heads. Each a shape you know from behind at a street's length: that is most of how one is told from another. */
import type { Tailor } from './folkkit';
import { P } from './folkpaint';

const { HAT, LINEN, STEEL, IRON, GOLD, LEATHER, BRIGHT, OVER, BLACK, STAIN } = P;
/** A brim, `r` wide, its edge let down (or up) by `drop`, waved a little. */
const brim = (t: Tailor, r: typeof HAT, y: number, wide: number, drop: number, wave: number, inner = 0.09, z = -0.01): void => {
  const at = (lift: number) => (u: number, k: number, o: { set(x: number, y: number, z: number): unknown }): void => { const a = k * Math.PI * 2, q = inner + (wide - inner) * u; o.set(Math.sin(a) * q, y + lift - drop * u * u + wave * u * u * Math.cos(2 * a + 0.5), Math.cos(a) * q * 1.04 + z); };
  t.sheet('hd', r, 2, 16, at(0.008), { round: true, two: true });
};

/** A linen coif round the face, let down on the shoulders. */
const wimple = (t: Tailor): void => {
    t.ball('hd', HAT, [0.124, 0.146, 0.132], [0, 0.126, -0.016], [0, 0, 0], (v) => { if (v.z > 0.42 && v.y < 0.5) v.z = 0.42; }, 13, 9);
    t.loft('hd', HAT, [[0.03, 0.11, 0.106, 0, -0.008], [-0.03, 0.115, 0.11, 0, -0.006], [-0.1, 0.17, 0.135, 0, -0.012], [-0.14, 0.165, 0.13, 0, -0.012]], 12);
  };
/** A hood up, deep over the brow. */
const hood = (t: Tailor): void => {
    t.ball('hd', HAT, [0.134, 0.156, 0.146], [0, 0.138, -0.034], [0, 0, 0], (v) => { if (v.y > 0 && v.z < 0.3) (v.y += (0.3 - v.z) * 0.14 * v.y), (v.x *= 1 - 0.12 * v.y); }, 13, 9);
    t.loft('hd', HAT, [[0, 0.132, 0.15], [0.055, 0.128, 0.15], [0.09, 0.12, 0.142], [0.086, 0.106, 0.128], [0.03, 0.104, 0.126]], 13, { open: true, at: [0, 0.138, 0], rot: [Math.PI / 2 + 0.24, 0, 0] });
    t.loft('hd', HAT, [[0.03, 0.12, 0.118, 0, -0.02], [-0.04, 0.13, 0.125, 0, -0.016], [-0.12, 0.2, 0.15, 0, -0.012], [-0.15, 0.195, 0.146, 0, -0.012]], 12);
    if (!t.far) t.thorn('hd', HAT, 0.07, 0.2, [0, 0.24, -0.1], [-2.2, 0, 0], -0.03, 6);
  };

export const HATS = {
  /** A cloth tied over the hair, the knot behind. */
  kerchief: (t) => {
    t.loft('hd', HAT, [[0.258, 0.03, 0.034, 0, -0.03], [0.24, 0.08, 0.086, 0, -0.022], [0.19, 0.115, 0.122, 0, -0.012], [0.155, 0.118, 0.125, 0, -0.012]], 12);
    t.loft('hd', HAT, [[0.16, 0.11, 0.08, 0, -0.05], [0.06, 0.1, 0.07, 0, -0.07], [-0.03, 0.03, 0.03, 0, -0.12]], 9), t.thorn('hd', HAT, 0.03, 0.1, [0.02, 0.03, -0.14], [Math.PI + 0.5, 0, -0.4]);
  },
  wimple,
  /** The same under a longer dark veil. */
  veil: (t) => {
    wimple(t);
    t.ball('hd', OVER, [0.134, 0.15, 0.142], [0, 0.136, -0.028], [0, 0, 0], (v) => { if (v.z > 0.3) v.z = 0.3; }, 12, 8);
    t.sheet('hd', OVER, 4, 9, (u, k, o) => { const a = Math.PI + (k - 0.5) * 2.5, r = 0.128 + 0.05 * u; o.set(Math.sin(a) * r, 0.14 - 0.44 * u, Math.cos(a) * r * (1 - 0.1 * u) - 0.03 - 0.02 * u); }, { two: true });
  },
  /** A flat cap, its peak pulled down. */
  flat: (t) => { t.loft('hd', HAT, [[0.262, 0.06, 0.062, 0, -0.03], [0.245, 0.125, 0.132, 0, -0.018], [0.205, 0.146, 0.156, 0, -0.008], [0.178, 0.12, 0.126, 0, -0.012]], 13), t.loft('hd', HAT, [[0, 0.09, 0.028], [0.05, 0.07, 0.014]], 9, { at: [0, 0.19, 0.12], rot: [Math.PI / 2 + 0.35, 0, 0] }); },
  /** A close skullcap. */
  skull: (t) => t.loft('hd', HAT, [[0.262, 0.022, 0.024, 0, -0.018], [0.246, 0.072, 0.076, 0, -0.018], [0.2, 0.113, 0.118, 0, -0.014], [0.17, 0.12, 0.125, 0, -0.012], [0.155, 0.114, 0.118, 0, -0.012]], 12),
  /** A knitted cap pulled down over the ears. */
  knit: (t) => { t.loft('hd', HAT, [[0.29, 0.03, 0.032, 0, -0.035], [0.275, 0.075, 0.08, 0, -0.03], [0.235, 0.112, 0.118, 0, -0.018], [0.17, 0.126, 0.132, 0, -0.012]], 11), t.loft('hd', HAT, [[0.185, 0.128, 0.134, 0, -0.012], [0.18, 0.136, 0.142, 0, -0.012], [0.12, 0.134, 0.14, 0, -0.02], [0.112, 0.122, 0.128, 0, -0.02]], 12); },
  straw: (t) => { brim(t, HAT, 0.195, 0.32, 0.035, 0.012), t.loft('hd', HAT, [[0.29, 0.07, 0.074, 0, -0.014], [0.275, 0.096, 0.1, 0, -0.012], [0.19, 0.115, 0.12, 0, -0.012]], 12), t.loft('hd', BRIGHT, [[0.228, 0.114, 0.119, 0, -0.012], [0.2, 0.12, 0.125, 0, -0.012]], 12); },
  /** An old felt gone soft, its brim hung down all round. */
  floppy: (t) => { brim(t, HAT, 0.2, 0.27, 0.1, 0.03), t.loft('hd', HAT, [[0.33, 0.04, 0.05, 0.02, -0.05], [0.29, 0.085, 0.09, 0.008, -0.026], [0.19, 0.117, 0.122, 0, -0.012]], 11), t.loft('hd', LEATHER, [[0.23, 0.112, 0.117, 0, -0.014], [0.205, 0.12, 0.125, 0, -0.012]], 11); },
  /** The watch's kettle hat: a steel brim that keeps the rain off. */
  kettle: (t) => { brim(t, STEEL, 0.185, 0.235, 0.05, 0), t.loft('hd', STEEL, [[0.315, 0.016, 0.018, 0, -0.012], [0.295, 0.062, 0.066, 0, -0.012], [0.24, 0.108, 0.113, 0, -0.012], [0.185, 0.126, 0.131, 0, -0.012]], 13), t.loft('hd', IRON, [[0.205, 0.127, 0.132, 0, -0.012], [0.186, 0.132, 0.137, 0, -0.012]], 13); },
  /** The watch's helm, with its nasal and a gilt rim. */
  helm: (t) => { t.loft('hd', STEEL, [[0.33, 0.01, 0.01, 0, -0.012], [0.29, 0.056, 0.06, 0, -0.012], [0.235, 0.106, 0.112, 0, -0.012], [0.165, 0.128, 0.134, 0, -0.012]], 13), t.loft('hd', GOLD, [[0.176, 0.13, 0.136, 0, -0.012], [0.15, 0.131, 0.137, 0, -0.012]], 13), t.box('hd', STEEL, 0.022, 0.09, 0.016, [0, 0.125, 0.132]); t.loft('hd', IRON, [[0.15, 0.124, 0.126, 0, -0.03], [0.04, 0.118, 0.1, 0, -0.05]], 10, { from: 1.4, to: Math.PI * 2 - 1.4, open: true }); },
  /** Tam's: a man's pot helm, dented, down to his eyebrows. */
  pot: (t) => { t.loft('hd', IRON, [[0.31, 0.03, 0.032, 0.012, -0.02], [0.285, 0.105, 0.11, 0.008, -0.016], [0.22, 0.138, 0.144, 0, -0.014], [0.16, 0.144, 0.15, 0, -0.012]], 11, { rot: [0.1, 0, 0.1] }), t.loft('hd', STEEL, [[0.182, 0.147, 0.153, 0, -0.012], [0.158, 0.149, 0.155, 0, -0.012]], 11, { rot: [0.1, 0, 0.1] }); },
  /** The bard's: plum felt cocked over one ear, a goose feather longer than his arm. */
  feather: (t) => {
    t.sheet('hd', HAT, 2, 16, (u, k, o) => { const a = k * Math.PI * 2, q = 0.09 + 0.16 * u; o.set(Math.sin(a) * q, 0.205 + 0.07 * u * u * Math.sin(a), Math.cos(a) * q * 1.05 - 0.01); }, { round: true, two: true });
    t.loft('hd', HAT, [[0.31, 0.06, 0.07, -0.03, -0.03], [0.285, 0.1, 0.106, -0.012, -0.018], [0.2, 0.115, 0.12, 0, -0.012]], 12), t.loft('hd', GOLD, [[0.232, 0.112, 0.117, 0, -0.014], [0.21, 0.119, 0.124, 0, -0.012]], 12);
    t.sheet('hd', LINEN, 7, 2, (u, k, o) => { const w = (k - 0.5) * 0.1 * Math.sin(Math.min(1, u * 1.15 + 0.12) * Math.PI) ** 0.6; o.set(0.115 + 0.12 * u + w * 0.4, 0.23 + 0.32 * Math.sin(u * 2.1) * 0.95 + w * 0.5, 0.02 - 0.46 * u * u + w); }, { two: true });
  },
  /** Dessa's wrapped cloth, wound high, the end let fall. */
  wrap: (t) => { for (const [y, r, z, a] of [[0.19, 0.122, -0.01, 0.16], [0.235, 0.116, -0.025, -0.14], [0.275, 0.09, -0.045, 0.1]]) t.loft('hd', HAT, [[-0.03, r * 0.9, r * 0.94], [-0.012, r * 1.08, r * 1.12], [0.016, r * 1.06, r * 1.1], [0.034, r * 0.8, r * 0.84]], 12, { at: [0, y, z], rot: [-0.25, 0, a] }); t.loft('hd', HAT, [[0.16, 0.05, 0.022, 0.05, -0.12], [0.0, 0.052, 0.02, 0.07, -0.15], [-0.16, 0.036, 0.012, 0.085, -0.15]], 7); t.ball('hd', GOLD, [0.02, 0.024, 0.014], [0, 0.215, 0.118], [0, 0, 0], undefined, 6, 4); },
  /** Vell's: tall, starred with nothing, gone soft at the point. */
  tall: (t) => { brim(t, HAT, 0.2, 0.3, 0.05, 0.03), t.loft('hd', HAT, [[0.42, 0.058, 0.06, 0.02, -0.03], [0.3, 0.092, 0.094, 0.004, -0.018], [0.2, 0.122, 0.126, 0, -0.012]], 12), t.loft('hd', STEEL, [[0.24, 0.113, 0.117, 0, -0.012], [0.21, 0.121, 0.125, 0, -0.012]], 12), t.loft('hd', HAT, [[0.25, 0.008, 0.008, 0.04, 0], [0.12, 0.034, 0.034, 0.01, 0], [0, 0.066, 0.068], [-0.03, 0.05, 0.05]], 9, { at: [0.02, 0.42, -0.03], rot: [-0.35, 0, -0.75] }); },
  /** The reeve's, and the reeve's before: a roll of black felt, the crown fallen over it to one side and its tail down to his breast. */
  reeve: (t) => { t.loft('hd', HAT, [[-0.045, 0.1, 0.105], [-0.03, 0.142, 0.148], [0.005, 0.156, 0.162], [0.04, 0.138, 0.144], [0.05, 0.1, 0.105]], 13, { at: [0, 0.205, -0.012], rot: [-0.08, 0, 0.06] }), t.ball('hd', HAT, [0.12, 0.062, 0.115], [0.05, 0.262, -0.03], [0, 0, -0.5], undefined, 9, 6), t.loft('hd', HAT, [[0.0, 0.05, 0.03], [-0.14, 0.055, 0.024, 0.02, 0.01], [-0.3, 0.05, 0.02, 0.02, 0.05], [-0.46, 0.03, 0.012, 0.01, 0.08]], 7, { at: [0.135, 0.23, 0.0] }), t.ball('hd', GOLD, [0.026, 0.03, 0.014], [-0.06, 0.212, 0.138], [0, -0.4, 0], undefined, 6, 4); },
  /** The gravedigger's: a shapeless thing pulled down to his eyes. */
  slouch: (t) => { t.loft('hd', HAT, [[0.275, 0.05, 0.055, 0.05, -0.05], [0.262, 0.115, 0.122, 0.026, -0.034], [0.215, 0.142, 0.15, 0.01, -0.02], [0.17, 0.128, 0.134, 0, -0.012]], 12), t.loft('hd', HAT, [[0.185, 0.128, 0.134, 0, -0.012], [0.178, 0.137, 0.143, 0, -0.012], [0.148, 0.135, 0.141, 0, -0.012], [0.142, 0.122, 0.128, 0, -0.012]], 12, { rot: [0.05, 0, 0] }); },
  hood,
  /** Night in the hood: nothing under it but a chin (Whisper; Dorcas). */
  deep: (t) => { hood(t), t.ball('hd', BLACK, [0.098, 0.07, 0.03], [0, 0.168, 0.1], [0, 0, 0], undefined, 9, 5); },
  /** A strip of linen round a hurt head, and where it came through. */
  bandage: (t) => { t.loft('hd', LINEN, [[0.226, 0.1, 0.106, 0, -0.012], [0.22, 0.114, 0.12, 0, -0.012], [0.182, 0.122, 0.127, 0, -0.012], [0.176, 0.108, 0.114, 0, -0.012]], 12, { rot: [0, 0, -0.1] }), t.fine(() => t.ball('hd', STAIN, [0.03, 0.018, 0.012], [0.07, 0.196, 0.092], [0, 0.6, 0], undefined, 6, 4)); },
} satisfies Record<string, (t: Tailor) => void>;
export type Hat = keyof typeof HATS;
