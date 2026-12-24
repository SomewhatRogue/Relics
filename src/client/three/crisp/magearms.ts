/**
 * What the crisp Mage casts with: the spark wand (thin and black, a point of light at its end), the focus staff (taller than
 * he is, a crystal held in a forked head) and the spellblade (a slim sword, a line of light down it, its scabbard at his
 * left hip). Each hangs from the right fist: the wand's and the blade's -y the end that matters; the staff's -y its foot, its crystal up its +y,
 * as today's figure holds it (mage3d.ts). `gl` is the light: a bone of its own, so it can swell as a spell gathers.
 */
import type { MageKit } from '../../../shared/spellbook';
import { blob, cut, loft, type Part } from './kit';
import { BLADE, GOLD, LEATHER, STEEL } from './paint';
import { M } from './magepaint';

/** The end a spell leaves by, along the weapon from the fist (a staff's is up, the others' down); where the light is; the staff's foot; the blade's edge. */
export const ENDS: Record<MageKit, { tip: number; light: number }> = { wand: { tip: -0.46, light: -0.45 }, staff: { tip: 0.86, light: 0.84 }, spellblade: { tip: -0.98, light: -0.045 } };
export const STAFF_FOOT = 1.16;
export const EDGE = { base: 0.2, tip: 0.98 };

const side: [number, number, number] = [0, Math.PI / 2, 0];

function wand(w: Part, g: Part): void {
  loft(w, M.INK, [[0.075, 0.012, 0.012], [0.05, 0.022, 0.022], [-0.05, 0.02, 0.02], [-0.07, 0.015, 0.015], [-0.24, 0.0165, 0.0165, 0.006, 0], [-0.42, 0.012, 0.012]], { seg: 6 });
  loft(w, GOLD, [[-0.045, 0.026, 0.026], [-0.075, 0.026, 0.026]], { seg: 6 }), loft(w, GOLD, [[-0.375, 0.02, 0.02], [-0.42, 0.024, 0.024]], { seg: 6 });
  blob(g, M.GEM, [0.034, 0.046, 0.034], [0, 0, 0], [0, 0, 0], undefined, true, 6, 4), blob(g, M.HEART, [0.018, 0.024, 0.018], [-0.012, 0.012, 0.022], [0, 0, 0], undefined, true, 5, 4);
}

function staff(w: Part, g: Part): void {
  // (Cut from a branch: never quite straight.)
  loft(w, M.WOOD, [[0.7, 0.03, 0.03], [0.4, 0.025, 0.025, 0.007, 0], [0.12, 0.027, 0.027, -0.004, 0.004], [-0.3, 0.025, 0.025, 0.005, 0], [-0.75, 0.023, 0.023, -0.005, 0.003], [-STAFF_FOOT, 0.019, 0.019]], { seg: 7 });
  for (const y of [0.13, -0.42]) loft(w, LEATHER, [[y, 0.032, 0.032], [y - 0.26, 0.031, 0.031]], { seg: 7 });
  loft(w, GOLD, [[-STAFF_FOOT + 0.09, 0.027, 0.027], [-STAFF_FOOT, 0.024, 0.024]], { seg: 7 }), loft(w, GOLD, [[0.7, 0.042, 0.042], [0.655, 0.044, 0.044], [0.63, 0.032, 0.032]], { seg: 8 });
  // The fork: two arms out and round the crystal, a knuckle behind.
  for (const s of [1, -1]) {
    loft(w, M.WOOD, [[0, 0.03, 0.03], [0.09, 0.026, 0.026], [0.17, 0.021, 0.021]], { seg: 6, at: [s * 0.01, 0.68, 0], rot: [0, 0, -s * 0.72] });
    loft(w, M.WOOD, [[0, 0.023, 0.023], [0.08, 0.023, 0.023, s * 0.006, 0], [0.155, 0.02, 0.02, -s * 0.016, 0], [0.215, 0.014, 0.014, -s * 0.05, 0]], { seg: 6, at: [s * 0.118, 0.79, 0] });
  }
  blob(g, M.GEM, [0.062, 0.094, 0.062], [0, 0, 0], [0, 0.4, 0], undefined, true, 6, 4), blob(g, M.HEART, [0.03, 0.045, 0.03], [-0.02, 0.022, -0.036], [0, 0, 0], undefined, true, 5, 4), blob(g, M.HEART, [0.03, 0.045, 0.03], [-0.02, 0.022, 0.036], [0, 0, 0], undefined, true, 5, 4);
}

function blade(w: Part, b: Part, g: Part, pel: Part): void {
  loft(w, LEATHER, [[0.1, 0.018, 0.02], [0.02, 0.021, 0.024], [-0.05, 0.018, 0.02]], { seg: 6 }), blob(w, GOLD, [0.03, 0.034, 0.03], [0, 0.12, 0], [0, 0, 0], undefined, false, 7, 5);
  cut(w, GOLD, [[-0.15, -0.095], [-0.12, -0.05], [0, -0.028], [0.12, -0.05], [0.15, -0.095], [0.1, -0.075], [0, -0.066], [-0.1, -0.075]], 0.036, [0, 0, 0], side, 0.005);
  for (const s of [1, -1]) cut(b, BLADE, [[0, -0.07], [0.04 * s, -0.07], [0.043 * s, -0.78], [0, -0.99]], 0.012, [0, 0, 0], side, 0.004);
  cut(b, M.GEM, [[-0.011, -0.09], [0.011, -0.09], [0.009, -0.74], [0, -0.82], [-0.009, -0.74]], 0.032, [0, 0, 0], side);
  blob(g, M.GEM, [0.034, 0.034, 0.034], [0, 0, 0], [0, 0, 0], undefined, true, 6, 4);
  loft(pel, M.INK, [[0, 0.02, 0.05], [-0.78, 0.016, 0.036]], { seg: 6, ...SHEATH });
  for (const [y, l] of [[0.012, 0.07], [-0.4, 0.05]]) loft(pel, GOLD, [[y, 0.027, 0.056], [y - l, 0.025, 0.053]], { seg: 6, ...SHEATH });
  loft(pel, GOLD, [[-0.72, 0.022, 0.044], [-0.84, 0.006, 0.01]], { seg: 6, ...SHEATH });
  void STEEL;
}
/** The scabbard on the hips: its mouth, and how it slants down behind him. */
export const SHEATH: { at: [number, number, number]; rot: [number, number, number] } = { at: [0.185, 0.07, 0.05], rot: [0.62, 0, 0.34] };

export function makeMageArms(g: Record<string, Part>, kit: MageKit): void {
  if (kit === 'wand') wand(g.sw, g.gl);
  else if (kit === 'staff') staff(g.sw, g.gl);
  else blade(g.sw, g.bl, g.gl, g.pel);
}
